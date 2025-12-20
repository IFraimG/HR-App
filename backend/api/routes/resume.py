from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from api.core.database import get_async_session
from api.core.auth import get_current_active_user, require_role
from api.models.user import User
from api.schemas.resume import ResumeCreate, ResumeUpdate, ResumeResponse
from api.repositories.resume import ResumeRepository
from api.repositories.user import UserRepository

router = APIRouter(prefix="/resumes", tags=["resumes"])


@router.post(
    "",
    response_model=ResumeResponse,
    status_code=201,
    summary="Создать резюме",
    description="""
    Создает новое резюме для текущего кандидата.
    
    **Доступ:** Только для кандидатов
    
    **Параметры (все опциональны):**
    - `city` - Город проживания (максимум 100 символов)
    - `citizenship` - Гражданство (максимум 100 символов)
    - `date_of_birth` - Дата рождения (не может быть в будущем, возраст не более 150 лет)
    - `position` - Желаемая должность (максимум 200 символов)
    - `employment_type` - Тип занятости: `full-time`, `part-time`, `contract`, `freelance`, `internship`
    - `salary` - Желаемая зарплата (неотрицательное число)
    - `work_experience` - Массив с опытом работы:
      - `duration_months` - Длительность в месяцах (0-1200)
      - `description` - Описание опыта (1-5000 символов)
    - `education_university` - Университет (максимум 200 символов)
    - `education_status` - Статус образования: `secondary`, `vocational`, `bachelor`, `master`, `phd`, `incomplete`
    - `languages` - Массив языков (например: ["Русский", "Английский"])
    - `skills` - Массив навыков (например: ["Python", "FastAPI"])
    - `driving_experience` - Опыт вождения: `no`, `category_b`, `category_c`, `category_d`, `all`
    - `about_me` - Текст "О себе" (максимум 5000 символов)
    
    **Возвращает:**
    - Созданное резюме
    
    **Ошибки:**
    - `400` - Резюме уже существует у пользователя
    - `403` - Недостаточно прав (только для кандидатов)
    """
)
async def create_resume(
    resume_data: ResumeCreate,
    current_user: User = Depends(require_role(["candidate"])),
    session: AsyncSession = Depends(get_async_session)
):
    # Проверяем, есть ли уже резюме у пользователя
    if current_user.resume_id:
        raise HTTPException(status_code=400, detail="Resume already exists")
    
    # Создаем резюме
    new_resume = await ResumeRepository.create(session, current_user.id, resume_data)
    
    # Привязываем резюме к пользователю
    current_user.resume_id = new_resume.id
    await session.commit()
    
    return new_resume


@router.get(
    "/me",
    response_model=List[ResumeResponse],
    summary="Получить свои резюме",
    description="""
    Возвращает список всех резюме текущего пользователя.
    
    **Требует авторизации:** Да
    
    **Возвращает:**
    - Список резюме пользователя (может быть пустым, если резюме нет)
    
    **Ошибки:**
    - Нет ошибок, возвращает пустой список, если резюме нет
    """
)
async def get_my_resumes(
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_async_session)
):
    resumes = await ResumeRepository.get_all_by_user_id(session, current_user.id)
    return resumes


@router.put(
    "/me",
    response_model=ResumeResponse,
    summary="Обновить свое резюме",
    description="""
    Обновляет резюме текущего кандидата.
    
    **Доступ:** Только для кандидатов
    
    **Параметры:** Все поля опциональны (см. создание резюме)
    
    **Возвращает:**
    - Обновленное резюме
    
    **Ошибки:**
    - `404` - Резюме не найдено
    """
)
async def update_my_resume(
    resume_update: ResumeUpdate,
    current_user: User = Depends(require_role(["candidate"])),
    session: AsyncSession = Depends(get_async_session)
):
    if not current_user.resume_id:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    resume = await ResumeRepository.get_by_id(session, current_user.resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    updated_resume = await ResumeRepository.update(session, resume, resume_update)
    return updated_resume


@router.get(
    "/{resume_id}",
    response_model=ResumeResponse,
    summary="Получить резюме по ID",
    description="""
    Возвращает резюме кандидата по ID.
    
    **Доступ:** Только для HR Manager и Admin
    
    **Параметры:**
    - `resume_id` - ID резюме
    
    **Возвращает:**
    - Полную информацию о резюме
    
    **Ошибки:**
    - `403` - Недостаточно прав
    - `404` - Резюме не найдено
    """
)
async def get_resume(
    resume_id: int,
    current_user: User = Depends(require_role(["hr_manager", "admin"])),
    session: AsyncSession = Depends(get_async_session)
):
    resume = await ResumeRepository.get_by_id(session, resume_id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    return resume

