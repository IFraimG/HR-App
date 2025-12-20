from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional, List
from api.models.vacancy import Vacancy
from api.schemas.vacancy import VacancyCreate, VacancyUpdate


class VacancyRepository:
    """Репозиторий для работы с вакансиями"""

    @staticmethod
    async def get_by_id(session: AsyncSession, vacancy_id: int) -> Optional[Vacancy]:
        """Получить вакансию по ID"""
        result = await session.execute(select(Vacancy).where(Vacancy.id == vacancy_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_all(
        session: AsyncSession,
        company_id: Optional[int] = None,
        status: Optional[str] = None,
        user_role: Optional[str] = None
    ) -> List[Vacancy]:
        """Получить список вакансий с фильтрами"""
        query = select(Vacancy)

        if company_id:
            query = query.where(Vacancy.company_id == company_id)

        if status:
            query = query.where(Vacancy.status == status)

        # Кандидаты видят только активные вакансии
        if user_role == "candidate":
            query = query.where(Vacancy.status == "Активно")

        result = await session.execute(query)
        return list(result.scalars().all())

    @staticmethod
    async def create(
        session: AsyncSession,
        company_id: int,
        created_by_user_id: int,
        vacancy_data: VacancyCreate
    ) -> Vacancy:
        """Создать новую вакансию"""
        # Получаем данные вакансии
        vacancy_dict = vacancy_data.dict(exclude_none=True)
        
        # Если test_id равен 0, устанавливаем его в None (NULL в БД)
        if vacancy_dict.get("test_id") == 0:
            vacancy_dict["test_id"] = None
        
        new_vacancy = Vacancy(
            company_id=company_id,
            created_by_user_id=created_by_user_id,
            **vacancy_dict
        )
        session.add(new_vacancy)
        await session.commit()
        await session.refresh(new_vacancy)
        return new_vacancy

    @staticmethod
    async def update(
        session: AsyncSession,
        vacancy: Vacancy,
        vacancy_update: VacancyUpdate
    ) -> Vacancy:
        """Обновить вакансию"""
        update_data = vacancy_update.dict(exclude_unset=True)
        
        # Если test_id равен 0, устанавливаем его в None (NULL в БД)
        if "test_id" in update_data and update_data["test_id"] == 0:
            update_data["test_id"] = None
        
        for field, value in update_data.items():
            setattr(vacancy, field, value)
        await session.commit()
        await session.refresh(vacancy)
        return vacancy

    @staticmethod
    async def delete(session: AsyncSession, vacancy: Vacancy) -> None:
        """Удалить вакансию"""
        await session.delete(vacancy)
        await session.commit()

    @staticmethod
    async def increment_views(session: AsyncSession, vacancy: Vacancy) -> None:
        """Увеличить счетчик просмотров"""
        vacancy.views_count += 1
        await session.commit()

    @staticmethod
    async def increment_applications_count(session: AsyncSession, vacancy: Vacancy) -> None:
        """Увеличить счетчик заявок"""
        vacancy.applications_count += 1
        await session.commit()

