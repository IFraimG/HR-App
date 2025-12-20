from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from pydantic import BaseModel
from typing import Optional, List, Literal
from api.core.database import get_async_session
from api.core.auth import get_current_active_user
from api.models.user import User
from api.models.resume import Resume

router = APIRouter(prefix="/candidates", tags=["candidates"])


class CandidateListItemResponse(BaseModel):
    id: str
    fullName: str
    position: str
    city: str
    workFormat: Literal["office", "remote", "hybrid"]
    workSchedule: Literal["full_time", "part_time", "flexible"]
    experienceLevel: Literal["junior", "middle", "senior", "lead"]
    skills: List[str]
    resumeUrl: Optional[str] = None


class CandidateListResponse(BaseModel):
    items: List[CandidateListItemResponse]
    total: int
    page: int
    pageSize: int


@router.get(
    "",
    response_model=CandidateListResponse,
    summary="Получить список кандидатов",
    description=""" 
    Возвращает список кандидатов с фильтрацией и пагинацией.
    
    **Доступ:** Только для HR Manager и Admin
    
    **Query параметры:**
    - `search` - Поиск по имени, фамилии или email (опционально)
    - `city` - Фильтр по городу (опционально)
    - `work_format` - Фильтр по формату работы: `office`, `remote`, `hybrid` (опционально)
    - `work_schedule` - Фильтр по графику работы: `full_time`, `part_time`, `flexible` (опционально)
    - `experience_level` - Фильтр по уровню опыта: `junior`, `middle`, `senior`, `lead` (опционально)
    - `skills` - Фильтр по навыкам (можно указать несколько раз) (опционально)
    - `page` - Номер страницы (по умолчанию 1)
    - `page_size` - Размер страницы (по умолчанию 10)
    
    **Возвращает:**
    - Список кандидатов с пагинацией
    """
)
async def get_candidates(
    search: Optional[str] = Query(None, description="Поиск по имени, фамилии или email"),
    city: Optional[str] = Query(None, description="Фильтр по городу"),
    work_format: Optional[str] = Query(None, alias="work_format", description="Фильтр по формату работы"),
    work_schedule: Optional[str] = Query(None, alias="work_schedule", description="Фильтр по графику работы"),
    experience_level: Optional[str] = Query(None, alias="experience_level", description="Фильтр по уровню опыта"),
    skills: Optional[List[str]] = Query(None, description="Фильтр по навыкам"),
    page: int = Query(1, ge=1, description="Номер страницы"),
    page_size: int = Query(10, ge=1, le=100, alias="page_size", description="Размер страницы"),
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_async_session)
):
    # Только HR Manager или Admin могут просматривать кандидатов
    if current_user.role not in ["hr_manager", "admin"]:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Базовый запрос: получаем только кандидатов с резюме
    query = (
        select(User, Resume)
        .join(Resume, User.id == Resume.user_id)
        .where(User.role == "candidate")
    )
    
    # Поиск по имени, фамилии или email
    if search:
        search_term = f"%{search.lower()}%"
        query = query.where(
            or_(
                func.lower(User.first_name).like(search_term),
                func.lower(User.last_name).like(search_term),
                func.lower(User.email).like(search_term),
                func.lower(User.first_name + " " + User.last_name).like(search_term)
            )
        )
    
    # Фильтр по городу
    if city:
        query = query.where(or_(Resume.city == city, User.city == city))
    
    # Фильтр по формату работы (из резюме employment_type)
    if work_format:
        # Маппинг: office -> Полная занятость, remote -> Удалёнка, hybrid -> Гибрид
        format_mapping = {
            "office": "Полная занятость",
            "remote": "Удалёнка",
            "hybrid": "Гибрид"
        }
        if work_format in format_mapping:
            query = query.where(Resume.employment_type == format_mapping[work_format])
    
    # Фильтр по графику работы (из резюме employment_type)
    if work_schedule:
        schedule_mapping = {
            "full_time": "Полная занятость",
            "part_time": "Частичная занятость",
            "flexible": "Гибкий график"
        }
        if work_schedule in schedule_mapping:
            query = query.where(Resume.employment_type == schedule_mapping[work_schedule])
    
    # Фильтр по навыкам
    if skills:
        # Проверяем, что в skills резюме есть хотя бы один из указанных навыков
        skill_conditions = []
        for skill in skills:
            skill_conditions.append(Resume.skills.contains([skill]))
        if skill_conditions:
            query = query.where(or_(*skill_conditions))
    
    # Подсчет общего количества (до пагинации)
    count_query = select(func.count()).select_from(
        query.subquery()
    )
    total_result = await session.execute(count_query)
    total = total_result.scalar() or 0
    
    # Пагинация
    offset = (page - 1) * page_size
    query = query.offset(offset).limit(page_size)
    
    # Выполняем запрос
    result = await session.execute(query)
    rows = result.all()
    
    # Преобразуем результаты
    items = []
    for user, resume in rows:
        # Определяем формат работы из employment_type
        work_format_value = "office"
        if resume.employment_type:
            emp_type_lower = resume.employment_type.lower()
            if "удалёнка" in emp_type_lower or "remote" in emp_type_lower:
                work_format_value = "remote"
            elif "гибрид" in emp_type_lower or "hybrid" in emp_type_lower:
                work_format_value = "hybrid"
        
        # Определяем график работы
        work_schedule_value = "full_time"
        if resume.employment_type:
            emp_type_lower = resume.employment_type.lower()
            if "частичная" in emp_type_lower or "part" in emp_type_lower:
                work_schedule_value = "part_time"
            elif "гибкий" in emp_type_lower or "flexible" in emp_type_lower:
                work_schedule_value = "flexible"
        
        # Определяем уровень опыта (упрощенно на основе work_experience)
        experience_level_value = "middle"
        if resume.work_experience and isinstance(resume.work_experience, list):
            total_months = 0
            for exp in resume.work_experience:
                if isinstance(exp, dict):
                    # Подсчитываем месяцы опыта
                    start_date = exp.get("Дата начала", "")
                    end_date = exp.get("Дата окончания", "")
                    still_working = exp.get("Еще работаю", False)
                    
                    if start_date:
                        try:
                            start_year, start_month = map(int, start_date.split("-"))
                            if still_working or not end_date:
                                from datetime import datetime
                                now = datetime.now()
                                end_year, end_month = now.year, now.month
                            else:
                                end_year, end_month = map(int, end_date.split("-"))
                            
                            months = (end_year - start_year) * 12 + (end_month - start_month)
                            total_months += max(0, months)
                        except:
                            pass
            
            # Определяем уровень на основе опыта
            if total_months < 12:
                experience_level_value = "junior"
            elif total_months < 36:
                experience_level_value = "middle"
            elif total_months < 60:
                experience_level_value = "senior"
            else:
                experience_level_value = "lead"
        
        # Применяем фильтр по уровню опыта, если указан (фильтруем после вычисления)
        if experience_level and experience_level_value != experience_level:
            continue
        
        # Получаем навыки из резюме
        resume_skills = []
        if resume.skills and isinstance(resume.skills, list):
            resume_skills = resume.skills
        
        items.append(CandidateListItemResponse(
            id=str(user.id),
            fullName=f"{user.first_name} {user.last_name}".strip(),
            position=resume.position or "Не указано",
            city=resume.city or user.city or "Не указано",
            workFormat=work_format_value,
            workSchedule=work_schedule_value,
            experienceLevel=experience_level_value,
            skills=resume_skills,
            resumeUrl=f"/resumes/{resume.id}" if resume.id else None
        ))
    
    return CandidateListResponse(
        items=items,
        total=total,
        page=page,
        pageSize=page_size
    )

