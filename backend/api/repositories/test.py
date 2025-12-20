from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional
from api.models.test import Test
from api.schemas.test import TestCreate, TestUpdate


class TestRepository:
    """Репозиторий для работы с тестами"""

    @staticmethod
    async def get_by_id(session: AsyncSession, test_id: int) -> Optional[Test]:
        """Получить тест по ID"""
        result = await session.execute(select(Test).where(Test.id == test_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_vacancy_id(session: AsyncSession, vacancy_id: int) -> Optional[Test]:
        """Получить тест по ID вакансии"""
        result = await session.execute(select(Test).where(Test.vacancy_id == vacancy_id))
        return result.scalar_one_or_none()

    @staticmethod
    async def create(
        session: AsyncSession,
        created_by_user_id: int,
        test_data: TestCreate,
        commit: bool = True
    ) -> Test:
        """Создать новый тест"""
        # Конвертируем вопросы в JSON формат
        questions_json = [q.dict() for q in test_data.questions]

        new_test = Test(
            vacancy_id=test_data.vacancy_id,
            created_by_user_id=created_by_user_id,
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
        if commit:
            await session.commit()
            await session.refresh(new_test)
        else:
            await session.flush()  # Получаем ID без commit
            # После flush ID должен быть доступен, но refresh может быть не нужен
            # Однако refresh гарантирует, что все поля загружены из БД
            if new_test.id is None:
                await session.refresh(new_test)
        return new_test

    @staticmethod
    async def update(
        session: AsyncSession,
        test: Test,
        test_update: TestUpdate
    ) -> Test:
        """Обновить тест"""
        update_data = test_update.dict(exclude_unset=True)

        # Конвертируем вопросы в JSON если они обновляются
        if "questions" in update_data:
            update_data["questions"] = [
                q.dict() if hasattr(q, "dict") else q
                for q in update_data["questions"]
            ]

        for field, value in update_data.items():
            setattr(test, field, value)

        await session.commit()
        await session.refresh(test)
        return test

