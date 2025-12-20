from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Dict, Any, Optional, List
from api.models.user import User
from api.models.vacancy import Vacancy
from api.models.application import Application


class StatisticsRepository:
    """Репозиторий для работы со статистикой"""

    @staticmethod
    async def get_total_vacancies(
        session: AsyncSession,
        company_id: Optional[int] = None
    ) -> int:
        """Получить общее количество вакансий"""
        query = select(func.count(Vacancy.id))
        if company_id:
            query = query.where(Vacancy.company_id == company_id)
        result = await session.execute(query)
        return result.scalar() or 0

    @staticmethod
    async def get_active_vacancies(
        session: AsyncSession,
        company_id: Optional[int] = None
    ) -> int:
        """Получить количество активных вакансий"""
        query = select(func.count(Vacancy.id)).where(Vacancy.status == "Активно")
        if company_id:
            query = query.where(Vacancy.company_id == company_id)
        result = await session.execute(query)
        return result.scalar() or 0

    @staticmethod
    async def get_total_applications(
        session: AsyncSession,
        company_id: Optional[int] = None
    ) -> int:
        """Получить общее количество заявок"""
        query = select(func.count(Application.id))
        if company_id:
            query = query.join(Vacancy).where(Vacancy.company_id == company_id)
        result = await session.execute(query)
        return result.scalar() or 0

    @staticmethod
    async def get_applications_by_status(
        session: AsyncSession,
        status: str,
        company_id: Optional[int] = None
    ) -> int:
        """Получить количество заявок по статусу"""
        query = select(func.count(Application.id)).where(Application.status == status)
        if company_id:
            query = query.join(Vacancy).where(Vacancy.company_id == company_id)
        result = await session.execute(query)
        return result.scalar() or 0

    @staticmethod
    async def get_total_candidates(session: AsyncSession) -> int:
        """Получить общее количество кандидатов"""
        query = select(func.count(User.id)).where(User.role == "candidate")
        result = await session.execute(query)
        return result.scalar() or 0

    @staticmethod
    async def get_total_hr_managers(
        session: AsyncSession,
        company_id: Optional[int] = None
    ) -> int:
        """Получить количество HR менеджеров"""
        query = select(func.count(User.id)).where(User.role == "hr_manager")
        if company_id:
            query = query.where(User.company_id == company_id)
        result = await session.execute(query)
        return result.scalar() or 0

    @staticmethod
    async def get_top_vacancies(
        session: AsyncSession,
        company_id: Optional[int] = None,
        limit: int = 10
    ) -> List[Dict[str, Any]]:
        """Получить топ вакансии по количеству заявок"""
        query = (
            select(Vacancy.id, Vacancy.title, func.count(Application.id).label("applications_count"))
            .join(Application, Vacancy.id == Application.vacancy_id, isouter=True)
        )
        if company_id:
            query = query.where(Vacancy.company_id == company_id)

        query = (
            query
            .group_by(Vacancy.id, Vacancy.title)
            .order_by(func.count(Application.id).desc())
            .limit(limit)
        )

        result = await session.execute(query)
        return [
            {"id": row[0], "title": row[1], "applications_count": row[2]}
            for row in result.all()
        ]

    @staticmethod
    async def get_average_ml_score(
        session: AsyncSession,
        company_id: Optional[int] = None
    ) -> float:
        """Получить средний score от ML модели"""
        query = select(func.avg(Application.score)).where(Application.score.isnot(None))
        if company_id:
            query = query.join(Vacancy).where(Vacancy.company_id == company_id)
        result = await session.execute(query)
        score = result.scalar()
        return round(score or 0.0, 2)

