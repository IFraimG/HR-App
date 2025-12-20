from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Dict, Any, Optional
from api.core.database import get_async_session
from api.core.auth import require_role
from api.models.user import User
from api.repositories.statistics import StatisticsRepository

router = APIRouter(prefix="/statistics", tags=["statistics"])


@router.get(
    "",
    response_model=Dict[str, Any],
    summary="Получить статистику",
    description="""
    Возвращает общую статистику по системе или компании.
    
    **Доступ:** Admin и HR Manager
    
    **Параметры:**
    - `company_id` - ID компании (только для Admin, опционально)
    
    **Поведение:**
    - **HR Manager** - получает статистику только по своей компании
    - **Admin** - может получить статистику по всем компаниям или конкретной (через `company_id`)
    
    **Возвращает:**
    ```json
    {
      "total_vacancies": 10,
      "active_vacancies": 5,
      "total_applications": 50,
      "applications_by_status": {
        "applied": 30,
        "interview": 10,
        "offer": 5,
        "rejected": 3,
        "hired": 2
      },
      "total_candidates": 100,
      "total_hr_managers": 5,
      "top_vacancies": [
        {
          "id": 1,
          "title": "Python Developer",
          "applications_count": 15
        }
      ],
      "average_score": 75.5
    }
    ```
    
    **Статистика включает:**
    - Общее количество вакансий
    - Количество активных вакансий
    - Общее количество заявок
    - Распределение заявок по статусам
    - Количество кандидатов и HR менеджеров
    - Топ-10 вакансий по количеству заявок
    - Средний score от ML модели по всем заявкам
    """
)
async def get_statistics(
    company_id: Optional[int] = Query(None, description="ID компании (только для Admin)"),
    current_user: User = Depends(require_role(["admin", "hr_manager"])),
    session: AsyncSession = Depends(get_async_session)
):
    # Определяем company_id
    if current_user.role == "hr_manager":
        company_id = current_user.company_id
    
    stats = {}
    
    # Общая статистика по вакансиям
    stats["total_vacancies"] = await StatisticsRepository.get_total_vacancies(session, company_id)
    
    # Активные вакансии
    stats["active_vacancies"] = await StatisticsRepository.get_active_vacancies(session, company_id)
    
    # Общая статистика по заявкам
    stats["total_applications"] = await StatisticsRepository.get_total_applications(session, company_id)
    
    # Заявки по статусам
    statuses = ["applied", "interview", "offer", "rejected", "hired"]
    stats["applications_by_status"] = {}
    for status in statuses:
        stats["applications_by_status"][status] = await StatisticsRepository.get_applications_by_status(
            session, status, company_id
        )
    
    # Статистика по кандидатам
    stats["total_candidates"] = await StatisticsRepository.get_total_candidates(session)
    
    # Статистика по HR менеджерам
    stats["total_hr_managers"] = await StatisticsRepository.get_total_hr_managers(session, company_id)
    
    # Топ вакансии по количеству заявок
    stats["top_vacancies"] = await StatisticsRepository.get_top_vacancies(session, company_id)
    
    # Средний score от ML модели по заявкам
    stats["average_score"] = await StatisticsRepository.get_average_ml_score(session, company_id)
    
    return stats


@router.get(
    "/company/{company_id}",
    response_model=Dict[str, Any],
    summary="Получить статистику по компании",
    description="""
    Возвращает статистику по конкретной компании.
    
    **Доступ:** Только для Admin
    
    **Параметры:**
    - `company_id` - ID компании
    
    **Возвращает:**
    - Статистику по указанной компании (см. общую статистику)
    
    **Ошибки:**
    - `403` - Недостаточно прав (только Admin)
    """
)
async def get_company_statistics(
    company_id: int,
    current_user: User = Depends(require_role(["admin"])),
    session: AsyncSession = Depends(get_async_session)
):
    return await get_statistics(company_id=company_id, current_user=current_user, session=session)
