from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
from api.models.user import User
from api.schemas.user import UserCreate, UserUpdate


class UserRepository:
    """Репозиторий для работы с пользователями"""

    @staticmethod
    async def get_by_email(session: AsyncSession, email: str) -> Optional[User]:
        """Получить пользователя по email"""
        result = await session.execute(select(User).where(User.email == email))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_id(session: AsyncSession, user_id: int) -> Optional[User]:
        """Получить пользователя по ID"""
        result = await session.execute(select(User).where(User.id == user_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def create(session: AsyncSession, user_data: UserCreate, hashed_password: str) -> User:
        """Создать нового пользователя"""
        new_user = User(
            email=user_data.email,
            first_name=user_data.first_name,
            last_name=user_data.last_name,
            role=user_data.role,
            phone=user_data.phone,
            company_id=user_data.company_id,
            hh_link=user_data.hh_link,
            hashed_password=hashed_password,
            # Поля для кандидата
            country=user_data.country,
            city=user_data.city,
            github=user_data.github,
            whatsapp=user_data.whatsapp,
            notifications_enabled=user_data.notifications_enabled if user_data.notifications_enabled is not None else True
        )
        session.add(new_user)
        await session.commit()
        await session.refresh(new_user)
        return new_user

    @staticmethod
    async def update(session: AsyncSession, user: User, user_update: UserUpdate) -> User:
        """Обновить пользователя"""
        update_data = user_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(user, field, value)
        await session.commit()
        await session.refresh(user)
        return user

    @staticmethod
    async def update_last_login(session: AsyncSession, user: User) -> None:
        """Обновить время последнего входа"""
        from datetime import datetime
        user.last_login_at = datetime.utcnow()
        await session.commit()

