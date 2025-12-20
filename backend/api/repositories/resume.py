from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional, List
from api.models.resume import Resume
from api.schemas.resume import ResumeCreate, ResumeUpdate


class ResumeRepository:
    """Репозиторий для работы с резюме"""

    @staticmethod
    async def get_by_id(session: AsyncSession, resume_id: int) -> Optional[Resume]:
        """Получить резюме по ID"""
        result = await session.execute(select(Resume).where(Resume.id == resume_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_user_id(session: AsyncSession, user_id: int) -> Optional[Resume]:
        """Получить резюме по ID пользователя"""
        result = await session.execute(select(Resume).where(Resume.user_id == user_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_all_by_user_id(session: AsyncSession, user_id: int) -> List[Resume]:
        """Получить все резюме пользователя"""
        result = await session.execute(select(Resume).where(Resume.user_id == user_id))
        return list(result.scalars().all())

    @staticmethod
    async def create(session: AsyncSession, user_id: int, resume_data: ResumeCreate) -> Resume:
        """Создать новое резюме"""
        new_resume = Resume(
            user_id=user_id,
            **resume_data.dict(exclude_none=True)
        )
        session.add(new_resume)
        await session.commit()
        await session.refresh(new_resume)
        return new_resume

    @staticmethod
    async def update(session: AsyncSession, resume: Resume, resume_update: ResumeUpdate) -> Resume:
        """Обновить резюме"""
        update_data = resume_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(resume, field, value)
        await session.commit()
        await session.refresh(resume)
        return resume

