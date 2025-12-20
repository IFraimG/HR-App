from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import update
from api.core.database import get_async_session
from api.core.auth import get_current_active_user, require_role
from api.models.user import User
from api.models.test import Test
from api.models.vacancy import Vacancy
from api.schemas.test import TestCreate, TestUpdate, TestResponse, TestSubmission, TestAnswer
from api.repositories.test import TestRepository
from api.repositories.vacancy import VacancyRepository

router = APIRouter(prefix="/tests", tags=["tests"])


def calculate_test_score(test: Test, answers: dict) -> float:
    """Вычисляет балл за тест на основе ответов"""
    total_score = 0
    max_score = 0
    
    questions_dict = {q["id"]: q for q in test.questions}
    
    for answer in answers:
        question_id = answer.question_id
        if question_id not in questions_dict:
            continue
        
        question = questions_dict[question_id]
        max_score += question.get("score", 0)
        
        # Если score = 0, вопрос не участвует в подсчете
        if question.get("score", 0) == 0:
            continue
        
        user_answer = answer.answer
        correct_answers = question.get("correct_answers", [])
        
        if question["type"] == "single_choice":
            if user_answer in correct_answers:
                total_score += question["score"]
        elif question["type"] == "multiple_choice":
            if isinstance(user_answer, list):
                if set(user_answer) == set(correct_answers):
                    total_score += question["score"]
        elif question["type"] == "boolean":
            if user_answer == correct_answers[0] if correct_answers else False:
                total_score += question["score"]
        elif question["type"] == "number":
            if user_answer == correct_answers[0] if correct_answers else None:
                total_score += question["score"]
        # text вопросы не оцениваются автоматически (score = 0)
    
    return total_score if max_score == 0 else (total_score / max_score) * 100


@router.post(
    "",
    response_model=TestResponse,
    status_code=201,
    summary="Создать тест для вакансии",
    description="""
    Создает тест (опросник) для вакансии.
    
    **Доступ:** Только для HR Manager
    
    **Параметры:**
    - `vacancy_id` - ID вакансии (опционально, можно создать без привязки, должен быть > 0)
    - `title` - Название теста (обязательно, 1-200 символов)
    - `description` - Описание или инструкции к тесту (опционально, максимум 2000 символов)
    - `questions` - Массив вопросов (обязательно, минимум 1 вопрос):
      - `id` - Уникальный идентификатор вопроса (обязательно, минимум 1 символ)
      - `title` - Текст вопроса (обязательно, 1-1000 символов)
      - `type` - Тип вопроса: `single_choice`, `boolean`, `multiple_choice`, `text`, `number` (обязательно)
      - `options` - Варианты ответов (обязательно для single_choice, multiple_choice, boolean)
      - `correct_answers` - Правильные ответы (опционально)
      - `score` - Баллы за правильный ответ (обязательно, >= 0)
      - `max_length` - Максимальная длина ответа (обязательно для типа text, 1-10000 символов)
    - `time_limit_minutes` - Лимит времени на прохождение в минутах (опционально, 1-1440)
    - `is_active` - Активен ли тест (по умолчанию true)
    - `passing_score` - Проходной балл в процентах (опционально, 0-100)
    - `expires_at` - Дата окончания действия теста (опционально, не может быть в прошлом)
    - `max_applications` - Максимальное количество прохождений (опционально, должен быть > 0)
    
    **Типы вопросов:**
    - `single_choice` - Один правильный ответ из списка
    - `multiple_choice` - Несколько правильных ответов
    - `boolean` - Да/Нет
    - `text` - Текстовый ответ (не оценивается автоматически, score=0)
    - `number` - Числовой ответ
    
    **Формат вопроса:**
    ```json
    {
      "id": "q1",
      "title": "Текст вопроса",
      "type": "single_choice",
      "options": ["Вариант 1", "Вариант 2"],
      "correct_answers": ["Вариант 1"],
      "score": 1
    }
    ```
    
    **Примечание:** Если `score=0`, вопрос не участвует в автоматической оценке (например, текстовые вопросы для ручной проверки).
    
    **Возвращает:**
    - Созданный тест
    
    **Ошибки:**
    - `403` - Недостаточно прав (вакансия не вашей компании)
    - `404` - Вакансия не найдена
    """
)
async def create_test(
    test_data: TestCreate,
    current_user: User = Depends(require_role(["hr_manager"])),
    session: AsyncSession = Depends(get_async_session)
):
    try:
        # Проверяем, что вакансия существует и принадлежит компании пользователя
        if test_data.vacancy_id:
            vacancy = await VacancyRepository.get_by_id(session, test_data.vacancy_id)
            if not vacancy:
                raise HTTPException(status_code=404, detail="Vacancy not found")
            if vacancy.company_id != current_user.company_id:
                raise HTTPException(status_code=403, detail="Not enough permissions")
        
        # Конвертируем вопросы в JSON формат
        questions_json = [q.dict() for q in test_data.questions]
        
        # Создаем тест напрямую БЕЗ commit, чтобы обновить vacancy в той же транзакции
        new_test = Test(
            vacancy_id=test_data.vacancy_id,
            created_by_user_id=current_user.id,
            title=test_data.title,
            description=test_data.description,
            questions=questions_json,
            time_limit_minutes=test_data.time_limit_minutes,
            is_active=test_data.is_active,
            passing_score=test_data.passing_score,
            expires_at=test_data.expires_at,
            max_applications=test_data.max_applications
        )
        session.add(new_test)
        
        # Делаем flush чтобы получить ID
        await session.flush()
        
        # Проверяем, что ID получен
        if new_test.id is None:
            import logging
            logging.error("Test ID is None after flush")
            await session.rollback()
            raise HTTPException(status_code=500, detail="Failed to get test ID after flush")
        
        # Если тест привязан к вакансии, обновляем vacancy в той же транзакции
        if test_data.vacancy_id:
            # Обновляем test_id напрямую через SQL, чтобы избежать проблем с объектом в сессии
            stmt = update(Vacancy).where(Vacancy.id == test_data.vacancy_id).values(test_id=new_test.id)
            await session.execute(stmt)
        
        # Логируем перед commit
        import logging
        logging.info(f"About to commit test. Test ID: {new_test.id}, Vacancy ID: {test_data.vacancy_id}, Questions count: {len(questions_json)}")
        
        # Делаем commit для обоих изменений одновременно
        try:
            await session.commit()
            logging.info(f"Test committed successfully. Test ID: {new_test.id}, Vacancy ID: {test_data.vacancy_id}")
        except Exception as commit_error:
            logging.error(f"Error during commit: {commit_error}", exc_info=True)
            await session.rollback()
            raise HTTPException(status_code=500, detail=f"Failed to commit test to database: {str(commit_error)}")
        
        # Обновляем объекты после commit
        try:
            await session.refresh(new_test)
        except Exception as refresh_error:
            logging.error(f"Error during refresh: {refresh_error}", exc_info=True)
            # Не выбрасываем ошибку здесь, так как commit уже прошел успешно
        
        # Проверяем, что тест действительно сохранен в БД
        if new_test.id is None:
            logging.error("Test ID is None after commit and refresh")
            raise HTTPException(status_code=500, detail="Failed to save test to database")
        
        # Дополнительная проверка: запрашиваем тест из БД чтобы убедиться, что он сохранен
        from api.repositories.test import TestRepository
        try:
            saved_test = await TestRepository.get_by_id(session, new_test.id)
            if saved_test is None:
                logging.error(f"Test with ID {new_test.id} not found in database after commit")
                raise HTTPException(status_code=500, detail="Test was not saved to database")
            logging.info(f"Test verified in database. Test ID: {new_test.id}")
        except HTTPException:
            raise
        except Exception as verify_error:
            logging.error(f"Error verifying test in database: {verify_error}", exc_info=True)
            # Не выбрасываем ошибку здесь, так как commit уже прошел успешно
        
        return new_test
    except HTTPException:
        # Пробрасываем HTTP исключения как есть, но делаем rollback если нужно
        await session.rollback()
        raise
    except Exception as e:
        # Логируем другие ошибки и возвращаем 500
        import logging
        import traceback
        error_details = traceback.format_exc()
        logging.error(f"Error creating test: {e}\n{error_details}")
        # Откатываем транзакцию при любой ошибке
        await session.rollback()
        # Возвращаем более детальную ошибку для отладки
        error_msg = str(e)
        if len(error_msg) > 200:
            error_msg = error_msg[:200] + "..."
        raise HTTPException(status_code=500, detail=f"Internal server error: {error_msg}")


@router.get(
    "/{test_id}",
    response_model=TestResponse,
    summary="Получить тест по ID",
    description="""
    Возвращает информацию о тесте, включая все вопросы.
    
    **Доступ:**
    - Все авторизованные пользователи могут просматривать тесты
    - HR Manager может видеть только тесты своих вакансий
    
    **Параметры:**
    - `test_id` - ID теста
    
    **Возвращает:**
    - Полную информацию о тесте, включая все вопросы и правильные ответы
    
    **Внимание:** Правильные ответы видны всем (для демонстрации). В продакшене их можно скрыть для кандидатов.
    
    **Ошибки:**
    - `403` - Недостаточно прав
    - `404` - Тест не найден
    """
)
async def get_test(
    test_id: int,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_async_session)
):
    test = await TestRepository.get_by_id(session, test_id)
    
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    
    # Проверка доступа
    if test.vacancy_id:
        vacancy = await VacancyRepository.get_by_id(session, test.vacancy_id)
        if vacancy and current_user.role == "hr_manager" and vacancy.company_id != current_user.company_id:
            raise HTTPException(status_code=403, detail="Not enough permissions")
    
    return test


@router.put(
    "/{test_id}",
    response_model=TestResponse,
    summary="Обновить тест",
    description="""
    Обновляет информацию о тесте или его вопросы.
    
    **Доступ:** Только для HR Manager (только свои тесты)
    
    **Параметры:** Все поля опциональны (см. создание теста)
    
    **Возвращает:**
    - Обновленный тест
    
    **Ошибки:**
    - `403` - Недостаточно прав (не ваш тест)
    - `404` - Тест не найден
    """
)
async def update_test(
    test_id: int,
    test_update: TestUpdate,
    current_user: User = Depends(require_role(["hr_manager"])),
    session: AsyncSession = Depends(get_async_session)
):
    test = await TestRepository.get_by_id(session, test_id)
    
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    
    if test.created_by_user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    updated_test = await TestRepository.update(session, test, test_update)
    return updated_test


@router.post(
    "/{test_id}/submit",
    response_model=dict,
    summary="Пройти тест",
    description="""
    Позволяет кандидату пройти тест и получить результат.
    
    **Доступ:** Только для кандидатов
    
    **Параметры:**
    - `test_id` - ID теста
    - `answers` - Массив ответов на вопросы
    
    **Формат ответов:**
    ```json
    {
      "test_id": 1,
      "answers": [
        {
          "question_id": "q1",
          "answer": "ответ"
        }
      ]
    }
    ```
    
    **Процесс оценки:**
    - Автоматически оцениваются вопросы с `score > 0`
    - Текстовые вопросы (`score=0`) не оцениваются автоматически
    - Результат возвращается в процентах от максимального балла
    
    **Возвращает:**
    ```json
    {
      "test_id": 1,
      "score": 85.5,
      "passed": true,
      "passing_score": 50
    }
    ```
    
    **Ошибки:**
    - `400` - Тест неактивен / Тест истек / Достигнуто максимальное количество прохождений
    - `404` - Тест не найден
    """
)
async def submit_test(
    test_id: int,
    submission: TestSubmission,
    current_user: User = Depends(require_role(["candidate"])),
    session: AsyncSession = Depends(get_async_session)
):
    test = await TestRepository.get_by_id(session, test_id)
    
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    
    if not test.is_active:
        raise HTTPException(status_code=400, detail="Test is not active")
    
    # Проверяем время на существование (expires_at)
    if test.expires_at:
        from datetime import datetime, timezone
        if datetime.now(timezone.utc) > test.expires_at:
            raise HTTPException(status_code=400, detail="Test has expired")
    
    # Проверяем максимальное количество прохождений (max_applications)
    if test.max_applications is not None:
        from sqlalchemy import func, select
        from api.models.application import Application
        result = await session.execute(
            select(func.count(Application.id))
            .where(Application.test_id == test.id)
            .where(Application.test_passed == True)
        )
        passed_count = result.scalar() or 0
        if passed_count >= test.max_applications:
            raise HTTPException(
                status_code=400, 
                detail=f"Maximum number of test passes ({test.max_applications}) has been reached"
            )
    
    # Вычисляем балл
    score = calculate_test_score(test, submission.answers)
    
    # Проверяем проходной балл
    passed = True
    if test.passing_score is not None:
        passed = score >= test.passing_score
    
    return {
        "test_id": test_id,
        "score": score,
        "passed": passed,
        "passing_score": test.passing_score
    }

