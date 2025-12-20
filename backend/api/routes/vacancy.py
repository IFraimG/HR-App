from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional, List
from api.core.database import get_async_session
from api.core.auth import get_current_active_user, get_current_user, require_role
from api.models.user import User
from api.schemas.vacancy import VacancyCreate, VacancyUpdate, VacancyResponse
from api.repositories.vacancy import VacancyRepository

router = APIRouter(prefix="/vacancies", tags=["vacancies"])


@router.post(
    "",
    response_model=VacancyResponse,
    status_code=201,
    summary="Создать вакансию",
    description="""
    Создает новую вакансию.
    
    **Доступ:** Только для HR Manager
    
    **Параметры:**
    - `title` - Заголовок вакансии (обязательно, 1-200 символов)
    - `description` - Описание вакансии (обязательно, минимум 1 символ)
    - `tasks_description` - Описание задач на рабочем месте (опционально)
    - `location` - Локация работы (опционально, максимум 200 символов)
    - `work_type` - Тип работы: `full-time`, `part-time`, `contract`, `remote`, `hybrid` (опционально)
    - `is_fixed_salary` - Фиксированная зарплата (bool, по умолчанию false)
    - `salary_fixed` - Фиксированная зарплата (опционально, неотрицательное число, если is_fixed_salary = true)
    - `salary_min` - Минимальная зарплата (опционально, неотрицательное число)
    - `salary_max` - Максимальная зарплата (опционально, неотрицательное число, должен быть >= salary_min)
    - `currency` - Валюта (по умолчанию "RUB", максимум 3 символа)
    - `grade_level` - Уровень: `junior`, `middle`, `senior`, `lead` (опционально)
    - `required_education` - Требуемое образование (опционально, максимум 200 символов)
    - `required_skills` - Массив требуемых навыков/тегов (опционально, по умолчанию пустой массив)
    - `required_language_level` - Требуемый уровень языка (опционально, максимум 50 символов)
    - `test_id` - ID теста (опционально, можно добавить позже)
    - `status` - Статус: `Активно`, `В архиве`, `Закрыта` (по умолчанию "Активно")
    - `tags` - Массив тегов для фильтрации (опционально, по умолчанию пустой массив)
    
    **Возвращает:**
    - Созданную вакансию
    
    **Примечание:** Вакансия автоматически привязывается к компании HR менеджера.
    """
)
async def create_vacancy(
    vacancy_data: VacancyCreate,
    current_user: User = Depends(require_role(["hr_manager"])),
    session: AsyncSession = Depends(get_async_session)
):
    company_id = current_user.company_id or 1  # Временно, если нет company_id
    new_vacancy = await VacancyRepository.create(
        session, company_id, current_user.id, vacancy_data
    )
    return new_vacancy


@router.get(
    "",
    response_model=List[VacancyResponse],
    summary="Получить список вакансий",
    description="""
    Возвращает список вакансий с фильтрацией.
    
    **Query параметры:**
    - `status` - Фильтр по статусу: `Активно`, `В архиве`, `Закрыта` (опционально)
    - `company_id` - Фильтр по компании (только для Admin, опционально)
    
    **Поведение по ролям:**
    - **Кандидаты** - видят только активные вакансии (`status=Активно`)
    - **HR Manager** - видят только вакансии своей компании
    - **Admin** - видят все вакансии или фильтруют по `company_id`
    
    **Возвращает:**
    - Массив вакансий, соответствующих фильтрам и правам доступа
    """
)
async def get_vacancies(
    status_filter: Optional[str] = Query(None, alias="status", description="Фильтр по статусу: Активно, В архиве, Закрыта"),
    company_id: Optional[int] = Query(None, description="ID компании (только для Admin)"),
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_async_session)
):
    # HR Manager видит только вакансии своей компании
    if current_user.role == "hr_manager":
        company_id = current_user.company_id
    
    vacancies = await VacancyRepository.get_all(
        session,
        company_id=company_id,
        status=status_filter,
        user_role=current_user.role
    )
    return vacancies


@router.get(
    "/{vacancy_id}",
    response_model=VacancyResponse,
    summary="Получить вакансию по ID",
    description="""
    Возвращает детальную информацию о вакансии.
    
    **Параметры:**
    - `vacancy_id` - ID вакансии
    
    **Поведение:**
    - Автоматически увеличивает счетчик просмотров (`views_count`)
    - Кандидаты могут видеть только активные вакансии
    - HR Manager может видеть только вакансии своей компании
    
    **Возвращает:**
    - Полную информацию о вакансии
    
    **Ошибки:**
    - `403` - Недостаточно прав или вакансия недоступна
    - `404` - Вакансия не найдена
    """
)
async def get_vacancy(
    vacancy_id: int,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_async_session)
):
    try:
        vacancy = await VacancyRepository.get_by_id(session, vacancy_id)
        
        if not vacancy:
            raise HTTPException(status_code=404, detail="Vacancy not found")
        
        # Проверка доступа
        if current_user.role == "candidate" and vacancy.status != "Активно":
            raise HTTPException(status_code=403, detail="Vacancy not available")
        
        if current_user.role == "hr_manager" and vacancy.company_id != current_user.company_id:
            import logging
            logger = logging.getLogger(__name__)
            logger.warning(
                f"Access denied: User {current_user.id} (company_id={current_user.company_id}) "
                f"tried to access vacancy {vacancy_id} (company_id={vacancy.company_id})"
            )
            raise HTTPException(
                status_code=403,
                detail=f"Not enough permissions. Vacancy belongs to company {vacancy.company_id}, "
                       f"but your company is {current_user.company_id}"
            )
        
        # Увеличиваем счетчик просмотров
        await VacancyRepository.increment_views(session, vacancy)
        
        # Обновляем объект после increment_views
        await session.refresh(vacancy)
        
        return vacancy
    except HTTPException:
        # Пробрасываем HTTP исключения как есть
        raise
    except Exception as e:
        # Логируем другие ошибки и возвращаем 500
        import logging
        logging.error(f"Error getting vacancy {vacancy_id}: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


@router.put(
    "/{vacancy_id}",
    response_model=VacancyResponse,
    summary="Обновить вакансию",
    description="""
    Обновляет информацию о вакансии.
    
    **Доступ:** Только для HR Manager (только свои вакансии)
    
    **Параметры:** Все поля опциональны (см. создание вакансии)
    
    **Возвращает:**
    - Обновленную вакансию
    
    **Ошибки:**
    - `403` - Недостаточно прав (не ваша компания)
    - `404` - Вакансия не найдена
    """
)
async def update_vacancy(
    vacancy_id: int,
    vacancy_update: VacancyUpdate,
    current_user: User = Depends(require_role(["hr_manager"])),
    session: AsyncSession = Depends(get_async_session)
):
    vacancy = await VacancyRepository.get_by_id(session, vacancy_id)
    
    if not vacancy:
        raise HTTPException(status_code=404, detail="Vacancy not found")
    
    if vacancy.company_id != current_user.company_id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    updated_vacancy = await VacancyRepository.update(session, vacancy, vacancy_update)
    return updated_vacancy


@router.delete(
    "/{vacancy_id}",
    status_code=204,
    summary="Удалить вакансию",
    description="""
    Удаляет вакансию из системы.
    
    **Доступ:** Только для HR Manager (только свои вакансии)
    
    **Параметры:**
    - `vacancy_id` - ID вакансии для удаления
    
    **Возвращает:**
    - `204 No Content` при успешном удалении
    
    **Ошибки:**
    - `403` - Недостаточно прав (не ваша компания)
    - `404` - Вакансия не найдена
    
    **Внимание:** Удаление вакансии также удалит все связанные заявки!
    """
)
async def delete_vacancy(
    vacancy_id: int,
    current_user: User = Depends(require_role(["hr_manager"])),
    session: AsyncSession = Depends(get_async_session)
):
    vacancy = await VacancyRepository.get_by_id(session, vacancy_id)
    
    if not vacancy:
        raise HTTPException(status_code=404, detail="Vacancy not found")
    
    if vacancy.company_id != current_user.company_id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    await VacancyRepository.delete(session, vacancy)
    return None

