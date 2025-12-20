from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional, List
from api.core.database import get_async_session
from api.core.auth import get_current_active_user, require_role
from api.models.user import User
from api.schemas.application import ApplicationCreate, ApplicationUpdate, ApplicationResponse, ApplicationResponseForCandidate
from api.schemas.test import TestAnswer
from api.services.ml_ranking import calculate_ml_score, calculate_matched_skills, calculate_experience_months
from api.repositories.application import ApplicationRepository
from api.repositories.vacancy import VacancyRepository
from api.repositories.test import TestRepository
from api.repositories.resume import ResumeRepository

router = APIRouter(prefix="/applications", tags=["applications"])


async def calculate_and_update_ml_score(application_id: int, session: AsyncSession):
    """Вычисляет и обновляет ML score и детальные оценки для заявки"""
    import logging
    logging.info(f"Starting ML score calculation for application {application_id}")
    
    try:
        application = await ApplicationRepository.get_by_id(session, application_id, load_relations=True)
        
        if not application:
            logging.warning(f"Application {application_id} not found, skipping ML score calculation")
            return
        
        # Получаем данные для ML модели
        resume = application.resume
        vacancy = application.vacancy
        
        # Если нет резюме или вакансии, не вычисляем ML score
        if not resume:
            logging.warning(f"Resume not found for application {application_id}, skipping ML score calculation")
            return
        
        if not vacancy:
            logging.warning(f"Vacancy not found for application {application_id}, skipping ML score calculation")
            return
        
        logging.info(
            f"Calculating ML score for application {application_id}, "
            f"vacancy {vacancy.id}, resume {resume.id}"
        )
        
        # Получаем результаты теста (если есть)
        test_score = application.test_score
        test_answers = application.test_answers
        
        # Вычисляем experience_months и matched_skills БЕЗ ML модели
        experience_months = 0
        if resume.work_experience is not None and len(resume.work_experience) > 0:
            experience_months = calculate_experience_months(resume.work_experience)
        
        matched_skills = calculate_matched_skills(
            resume_skills=resume.skills,
            vacancy_skills=vacancy.skills
        )
        
        # Вычисляем ML score с учетом результатов теста
        ml_result = await calculate_ml_score(
            resume=resume,
            vacancy=vacancy,
            test_score=test_score,
            test_answers=test_answers
        )
        
        logging.info(
            f"ML scores calculated for application {application_id}: "
            f"score={ml_result.get('score')}, reason={ml_result.get('reason')}, "
            f"experience_months={experience_months}, matched_skills={matched_skills}"
        )
        
        # Обновляем score и reason от ML модели, а также experience_months и matched_skills
        await ApplicationRepository.update_ml_score(
            session,
            application,
            score=ml_result.get("score"),
            reason=ml_result.get("reason"),
            experience_months=experience_months,
            matched_skills=matched_skills
        )
        
        logging.info(f"ML scores updated successfully for application {application_id}")
        
    except Exception as e:
        # Логируем ошибку, но не прерываем выполнение
        logging.error(f"Error calculating ML score for application {application_id}: {e}", exc_info=True)
        # Не пробрасываем исключение, чтобы не прервать создание заявки


@router.post(
    "",
    response_model=ApplicationResponseForCandidate,
    status_code=201,
    summary="Откликнуться на вакансию",
    description="""
    Создает заявку (отклик) на вакансию от текущего кандидата.
    
    **Доступ:** Только для кандидатов
    
    **Требования:**
    - У кандидата должно быть создано резюме
    - Вакансия должна быть активной (`status=Активно`)
    - Кандидат не должен был уже откликаться на эту вакансию
    
    **Параметры:**
    - `vacancy_id` - ID вакансии (обязательно, должен быть > 0)
    - `cover_letter` - Сопроводительное письмо (опционально, максимум 5000 символов)
    - `test_id` - ID теста (опционально, должен быть > 0, если не указан, используется тест из вакансии)
    
    **Процесс:**
    1. Создается заявка со статусом `applied`
    2. Если у вакансии есть тест, он привязывается к заявке
    3. Автоматически вычисляется score от ML модели (релевантность кандидата)
    4. Увеличивается счетчик заявок на вакансию
    
    **Возвращает:**
    - Созданную заявку с experience_months и matched_skills (score и reason скрыты от кандидата)
    
    **Ошибки:**
    - `400` - Резюме не найдено / Вакансия неактивна / Заявка уже существует
    - `404` - Вакансия не найдена
    """
)
async def create_application(
    application_data: ApplicationCreate,
    current_user: User = Depends(require_role(["candidate"])),
    session: AsyncSession = Depends(get_async_session)
):
    try:
        # Проверяем, что у пользователя есть резюме
        if not current_user.resume_id:
            raise HTTPException(status_code=400, detail="Resume not found. Please create a resume first.")
        
        # Проверяем вакансию
        vacancy = await VacancyRepository.get_by_id(session, application_data.vacancy_id)
        if not vacancy:
            raise HTTPException(status_code=404, detail="Vacancy not found")
        
        if vacancy.status != "Активно":
            raise HTTPException(status_code=400, detail="Vacancy is not active")
        
        # Проверяем, не откликался ли уже пользователь
        existing_application = await ApplicationRepository.check_existing(
            session, application_data.vacancy_id, current_user.id
        )
        if existing_application:
            raise HTTPException(
                status_code=400, 
                detail="Вы уже отправили отклик. Повторный отклик не требуется. Если возникли вопросы — напишите в поддержку."
            )
        
        # Если есть тест, используем его из вакансии
        test_id = application_data.test_id or vacancy.test_id
        
        # Создаем заявку
        new_application = await ApplicationRepository.create(
            session,
            application_data.vacancy_id,
            current_user.id,
            current_user.resume_id,
            application_data,
            test_id
        )
        
        # Увеличиваем счетчик заявок на вакансию
        await VacancyRepository.increment_applications_count(session, vacancy)
        
        # Вычисляем ML score сразу при отклике, если тест не требуется
        # Если тест требуется, score будет вычислен после прохождения теста
        import logging
        if not test_id:
            # Тест не требуется - вычисляем score сразу
            logging.info(f"No test required for application {new_application.id}, calculating ML score immediately")
            await calculate_and_update_ml_score(new_application.id, session)
            # ВАЖНО: Перезагружаем application из базы данных после вычисления ML score
            new_application = await ApplicationRepository.get_by_id(
                session, new_application.id, load_relations=True
            )
        else:
            # Проверяем, есть ли у теста проходной балл
            test = await TestRepository.get_by_id(session, test_id)
            if test and test.passing_score is None:
                # Тест есть, но проходного балла нет - можно вычислить score сразу
                logging.info(f"Test {test_id} has no passing score for application {new_application.id}, calculating ML score immediately")
                await calculate_and_update_ml_score(new_application.id, session)
                # ВАЖНО: Перезагружаем application из базы данных после вычисления ML score
                new_application = await ApplicationRepository.get_by_id(
                    session, new_application.id, load_relations=True
                )
            else:
                logging.info(f"Test {test_id} requires passing score for application {new_application.id}, ML score will be calculated after test completion")
            # Если тест требует проходного балла, score будет вычислен после прохождения теста
        
        return new_application
    except HTTPException:
        # Пробрасываем HTTP исключения как есть
        raise
    except Exception as e:
        # Логируем другие ошибки и возвращаем 500
        import logging
        logging.error(f"Error creating application: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.get(
    "/me",
    response_model=List[ApplicationResponseForCandidate],
    summary="Получить мои заявки",
    description="""
    Возвращает все заявки текущего кандидата.
    
    **Доступ:** Только для кандидатов
    
    **Возвращает:**
    - Массив заявок кандидата, отсортированных по дате отклика (новые первые)
    
    **Каждая заявка содержит:**
    - Информацию о вакансии
    - Статус заявки (`applied` - Отправленные, `rejected` - Отказ, `interview` - Приглашение, `offer`, `hired`)
    - Результаты теста (`test_passed`, `test_score`, `test_answers` - сохраненные ответы на вопросы)
    - Experience months (количество месяцев опыта работы)
    - Matched skills (список совпавших навыков)
    - Сопроводительное письмо
    
    **Примечание:** Score и reason от ML модели скрыты от кандидатов и доступны только HR менеджерам.
    """
)
async def get_my_applications(
    current_user: User = Depends(require_role(["candidate"])),
    session: AsyncSession = Depends(get_async_session)
):
    applications = await ApplicationRepository.get_by_user_id(session, current_user.id)
    return applications


@router.get(
    "/vacancy/{vacancy_id}",
    response_model=List[ApplicationResponse],
    summary="Получить заявки по вакансии (ранжированный список)",
    description="""
    Возвращает список всех заявок на вакансию с возможностью фильтрации и сортировки.
    
    **Доступ:** Только для HR Manager (только свои вакансии)
    
    **Параметры:**
    - `vacancy_id` - ID вакансии
    - `sort_by` - Сортировка: `relevance` (по score от ML модели), `experience` (по опыту в месяцах), или по дате отклика
    - `city` - Фильтр по городу кандидата
    - `min_salary` - Минимальная желаемая зарплата
    - `max_salary` - Максимальная желаемая зарплата
    - `min_age` / `max_age` - Фильтр по возрасту кандидата (требует наличие date_of_birth в резюме)
    
    **Особенности:**
    - Кандидаты автоматически ранжируются по релевантности (score от ML модели)
    - Если у заявки нет score, он вычисляется автоматически
    - Experience months и matched skills вычисляются автоматически БЕЗ ML модели
    - Показываются только кандидаты, прошедшие тест (если тест требуется)
    
    **Возвращает:**
    - Массив заявок с информацией о кандидатах и их резюме
    
    **Ошибки:**
    - `403` - Недостаточно прав (не ваша вакансия)
    - `404` - Вакансия не найдена
    """
)
async def get_vacancy_applications(
    vacancy_id: int,
    sort_by: Optional[str] = Query(None, description="Сортировка: relevance (по score от ML модели), experience (по опыту в месяцах), или по дате"),
    min_age: Optional[int] = Query(None, description="Минимальный возраст кандидата"),
    max_age: Optional[int] = Query(None, description="Максимальный возраст кандидата"),
    city: Optional[str] = Query(None, description="Фильтр по городу"),
    min_salary: Optional[int] = Query(None, description="Минимальная желаемая зарплата"),
    max_salary: Optional[int] = Query(None, description="Максимальная желаемая зарплата"),
    current_user: User = Depends(require_role(["hr_manager"])),
    session: AsyncSession = Depends(get_async_session)
):
    # Проверяем вакансию
    vacancy = await VacancyRepository.get_by_id(session, vacancy_id)
    if not vacancy:
        raise HTTPException(status_code=404, detail="Vacancy not found")
    
    if vacancy.company_id != current_user.company_id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Получаем заявки с фильтрами
    applications = await ApplicationRepository.get_by_vacancy_id(
        session,
        vacancy_id,
        city=city,
        min_salary=min_salary,
        max_salary=max_salary,
        min_age=min_age,
        max_age=max_age,
        sort_by=sort_by
    )
    
    # Fallback: вычисляем ML score для заявок, у которых его нет
    # ВСЕГДА вычисляем оценки, если они отсутствуют или равны None
    for app in applications:
        # Проверяем, что хотя бы одна оценка или данные отсутствуют
        if app.score is None or app.experience_months is None or app.matched_skills is None:
            import logging
            logging.info(f"Computing missing scores for application {app.id}")
            try:
                # ВСЕГДА вычисляем оценки, даже если тест не пройден
                await calculate_and_update_ml_score(app.id, session)
            except Exception as e:
                logging.error(f"Error computing scores for application {app.id}: {e}", exc_info=True)
    
    # Перезагружаем данные
    applications = await ApplicationRepository.get_by_vacancy_id(
        session,
        vacancy_id,
        city=city,
        min_salary=min_salary,
        max_salary=max_salary,
        sort_by=sort_by
    )
    
    return applications


@router.get(
    "/{application_id}",
    summary="Получить заявку по ID",
    description="""
    Возвращает детальную информацию о заявке.
    
    **Доступ:**
    - Кандидаты могут видеть только свои заявки (без score и reason от ML модели)
    - HR Manager может видеть заявки на вакансии своей компании (с score и reason)
    - Admin может видеть все заявки (с score и reason)
    
    **Параметры:**
    - `application_id` - ID заявки
    
    **Возвращает:**
    - Полную информацию о заявке, включая данные кандидата и вакансии
    - Кандидаты НЕ видят score и reason от ML модели
    - HR менеджеры и Admin видят score и reason от ML модели
    
    **Ошибки:**
    - `403` - Недостаточно прав
    - `404` - Заявка не найдена
    """
)
async def get_application(
    application_id: int,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_async_session)
):
    application = await ApplicationRepository.get_by_id(
        session, application_id, load_relations=True
    )
    
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    # Проверка доступа
    if current_user.role == "candidate" and application.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    if current_user.role == "hr_manager":
        if application.vacancy.company_id != current_user.company_id:
            raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Возвращаем разные схемы в зависимости от роли
    if current_user.role == "candidate":
        return ApplicationResponseForCandidate.model_validate(application)
    else:
        return ApplicationResponse.model_validate(application)


@router.put(
    "/{application_id}",
    response_model=ApplicationResponse,
    summary="Обновить заявку (изменить статус)",
    description="""
    Обновляет статус заявки или отмечает кандидата как подходящего/неподходящего.
    
    **Доступ:** Только для HR Manager (только свои вакансии)
    
    **Параметры (все опциональны):**
    - `status` - Новый статус: `applied` (Отправленные), `rejected` (Отказ), `interview` (Приглашение), `offer`, `hired`
    - `is_suitable` - Отметка "подходит" / "не подходит" (bool, используется для улучшения ML модели)
    - `archived` - Архивировать заявку (bool)
    
    **Возвращает:**
    - Обновленную заявку
    
    **Ошибки:**
    - `403` - Недостаточно прав (не ваша вакансия)
    - `404` - Заявка не найдена
    """
)
async def update_application(
    application_id: int,
    application_update: ApplicationUpdate,
    current_user: User = Depends(require_role(["hr_manager"])),
    session: AsyncSession = Depends(get_async_session)
):
    application = await ApplicationRepository.get_by_id(
        session, application_id, load_relations=True
    )
    
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    if application.vacancy.company_id != current_user.company_id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    updated_application = await ApplicationRepository.update(
        session, application, application_update
    )
    return updated_application


@router.post(
    "/{application_id}/submit-test",
    response_model=ApplicationResponseForCandidate,
    summary="Пройти тест для заявки",
    description="""
    Позволяет кандидату пройти тест, привязанный к заявке.
    
    **Доступ:** Только для кандидатов (только свои заявки)
    
    **Параметры:**
    - `application_id` - ID заявки
    - `answers` - Массив ответов на вопросы теста
    
    **Формат запроса:**
    ```json
    {
      "answers": [
        {
          "question_id": "q1",
          "answer": "ответ пользователя"
        }
      ]
    }
    ```
    
    **Процесс:**
    1. Проверяется, что тест активен
    2. Вычисляется балл за тест
    3. Проверяется проходной балл
    4. Если тест пройден, автоматически вычисляется score от ML модели
    
    **Возвращает:**
    - Обновленную заявку с результатами теста (`test_passed`, `test_score`, `test_answers` - сохраненные ответы)
    - Score и reason от ML модели скрыты от кандидата (доступны только HR менеджерам)
    
    **Ошибки:**
    - `400` - Тест не назначен / Тест неактивен
    - `403` - Недостаточно прав (не ваша заявка)
    - `404` - Заявка не найдена
    """
)
async def submit_test_for_application(
    application_id: int,
    test_submission: dict,
    current_user: User = Depends(require_role(["candidate"])),
    session: AsyncSession = Depends(get_async_session)
):
    application = await ApplicationRepository.get_by_id(
        session, application_id, load_relations=True
    )
    
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    
    if application.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    if not application.test_id:
        raise HTTPException(status_code=400, detail="No test assigned to this application")
    
    # Получаем тест
    test = await TestRepository.get_by_id(session, application.test_id)
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    
    # Проверяем ограничения теста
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
    
    # Импортируем функцию из routes/test.py
    from api.routes.test import calculate_test_score
    
    # Конвертируем ответы
    answers = [TestAnswer(**ans) for ans in test_submission.get("answers", [])]
    
    # Вычисляем балл
    score = calculate_test_score(test, answers)
    
    # Проверяем проходной балл
    passed = True
    if test.passing_score is not None:
        passed = score >= test.passing_score
    
    # Сохраняем ответы на тест
    test_answers_data = [ans.dict() for ans in answers]
    
    await ApplicationRepository.update_test_results(
        session, 
        application, 
        passed, 
        score,
        test_answers=test_answers_data
    )
    
    # Перезагружаем application после сохранения результатов теста
    await session.refresh(application)
    
    # Если тест пройден, вычисляем ML score
    if passed:
        import logging
        logging.info(f"Test passed for application {application.id}, calling calculate_and_update_ml_score")
        try:
            await calculate_and_update_ml_score(application.id, session)
            logging.info(f"calculate_and_update_ml_score completed for application {application.id}")
            
            # ВАЖНО: Перезагружаем application из базы данных после вычисления ML score
            # чтобы получить обновленные значения оценок
            application = await ApplicationRepository.get_by_id(
                session, application_id, load_relations=True
            )
        except Exception as e:
            logging.error(f"Error in calculate_and_update_ml_score: {e}", exc_info=True)
    else:
        import logging
        logging.info(f"Test not passed for application {application.id}, skipping ML score calculation")
    
    return application
