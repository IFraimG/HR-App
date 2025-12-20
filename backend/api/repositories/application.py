from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, desc, func
from sqlalchemy.orm import selectinload
from typing import Optional, List, Dict
from datetime import datetime
from api.models.application import Application
from api.models.vacancy import Vacancy
from api.models.resume import Resume
from api.schemas.application import ApplicationCreate, ApplicationUpdate


class ApplicationRepository:
    """Репозиторий для работы с заявками"""

    @staticmethod
    async def get_by_id(
        session: AsyncSession,
        application_id: int,
        load_relations: bool = False
    ) -> Optional[Application]:
        """Получить заявку по ID"""
        query = select(Application)
        if load_relations:
            query = query.options(
                selectinload(Application.vacancy),
                selectinload(Application.resume),
                selectinload(Application.candidate)
            )
        query = query.where(Application.id == application_id)
        result = await session.execute(query)
        return result.scalar_one_or_none()

    @staticmethod
    async def get_by_user_id(session: AsyncSession, user_id: int) -> List[Application]:
        """Получить все заявки пользователя"""
        result = await session.execute(
            select(Application)
            .where(Application.user_id == user_id)
            .order_by(desc(Application.applied_at))
        )
        return list(result.scalars().all())

    @staticmethod
    async def get_by_vacancy_id(
        session: AsyncSession,
        vacancy_id: int,
        city: Optional[str] = None,
        min_salary: Optional[int] = None,
        max_salary: Optional[int] = None,
        min_age: Optional[int] = None,
        max_age: Optional[int] = None,
        sort_by: Optional[str] = None
    ) -> List[Application]:
        """Получить заявки по вакансии с фильтрами"""
        query = (
            select(Application)
            .options(selectinload(Application.resume), selectinload(Application.candidate))
            .where(Application.vacancy_id == vacancy_id)
        )

        # Фильтры
        query = query.join(Resume)
        
        if city:
            query = query.where(Resume.city == city)

        if min_salary or max_salary:
            if min_salary:
                query = query.where(Resume.salary >= min_salary)
            if max_salary:
                query = query.where(Resume.salary <= max_salary)

        # Фильтр по возрасту
        if min_age or max_age:
            from datetime import datetime, timezone
            today = datetime.now(timezone.utc)
            
            # Фильтруем только тех, у кого есть дата рождения
            query = query.where(Resume.date_of_birth.isnot(None))
            
            if max_age:
                # Минимальная дата рождения для максимального возраста
                min_birth_date = datetime(
                    today.year - max_age - 1,
                    today.month,
                    today.day,
                    tzinfo=timezone.utc
                )
                query = query.where(Resume.date_of_birth >= min_birth_date)
            
            if min_age:
                # Максимальная дата рождения для минимального возраста
                max_birth_date = datetime(
                    today.year - min_age,
                    today.month,
                    today.day,
                    tzinfo=timezone.utc
                )
                query = query.where(Resume.date_of_birth <= max_birth_date)

        # Сортировка
        # По умолчанию сортируем по score (от ML модели), затем по дате отклика
        if sort_by == "relevance":
            query = query.order_by(desc(Application.score).nulls_last(), desc(Application.applied_at))
        elif sort_by == "experience":
            # Сортировка по опыту работы (по experience_months)
            query = query.order_by(desc(Application.experience_months).nulls_last(), desc(Application.score).nulls_last(), desc(Application.applied_at))
        else:
            # По умолчанию сортируем по score (от ML модели), затем по дате отклика
            query = query.order_by(desc(Application.score).nulls_last(), desc(Application.applied_at))

        result = await session.execute(query)
        return list(result.scalars().all())

    @staticmethod
    async def check_existing(
        session: AsyncSession,
        vacancy_id: int,
        user_id: int
    ) -> Optional[Application]:
        """Проверить, существует ли уже заявка от пользователя на вакансию"""
        result = await session.execute(
            select(Application).where(
                and_(
                    Application.vacancy_id == vacancy_id,
                    Application.user_id == user_id
                )
            )
        )
        return result.scalar_one_or_none()

    @staticmethod
    async def create(
        session: AsyncSession,
        vacancy_id: int,
        user_id: int,
        resume_id: int,
        application_data: ApplicationCreate,
        test_id: Optional[int] = None
    ) -> Application:
        """Создать новую заявку"""
        from datetime import date
        new_application = Application(
            vacancy_id=vacancy_id,
            user_id=user_id,
            resume_id=resume_id,
            cover_letter=application_data.cover_letter,
            applied_at=date.today(),
            test_id=test_id or application_data.test_id,
            status="applied"
        )
        session.add(new_application)
        await session.commit()
        await session.refresh(new_application)
        return new_application

    @staticmethod
    async def update(
        session: AsyncSession,
        application: Application,
        application_update: ApplicationUpdate
    ) -> Application:
        """Обновить заявку"""
        update_data = application_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(application, field, value)
        await session.commit()
        await session.refresh(application)
        return application

    @staticmethod
    async def update_test_results(
        session: AsyncSession,
        application: Application,
        test_passed: bool,
        test_score: Optional[float],
        test_answers: Optional[List[Dict]] = None
    ) -> None:
        """Обновить результаты теста"""
        application.test_passed = test_passed
        application.test_score = test_score
        if test_answers is not None:
            application.test_answers = test_answers
        await session.commit()

    @staticmethod
    async def update_ml_score(
        session: AsyncSession,
        application: Application,
        score: Optional[float] = None,
        reason: Optional[str] = None,
        experience_months: Optional[int] = None,
        matched_skills: Optional[List[str]] = None
    ) -> None:
        """Обновить score и reason от ML модели, а также experience_months и matched_skills"""
        import logging
        logging.info(
            f"Updating ML scores for application {application.id}: "
            f"score={score}, reason={reason}, experience_months={experience_months}, "
            f"matched_skills={matched_skills}"
        )
        
        # Обновляем score и reason от ML модели
        if score is not None:
            application.score = float(score)
        if reason is not None:
            application.reason = str(reason)
        
        # Обновляем experience_months и matched_skills (вычисляются БЕЗ ML модели)
        if experience_months is not None:
            application.experience_months = int(experience_months)
        if matched_skills is not None:
            application.matched_skills = matched_skills
        
        logging.info(
            f"Setting values for application {application.id}: "
            f"score={application.score}, reason={application.reason}, "
            f"experience_months={application.experience_months}, matched_skills={application.matched_skills}"
        )
        
        await session.commit()
        
        # Проверяем, что значения действительно сохранились
        await session.refresh(application)
        logging.info(
            f"ML scores updated successfully for application {application.id}. "
            f"Verified values: score={application.score}, reason={application.reason}, "
            f"experience_months={application.experience_months}, matched_skills={application.matched_skills}"
        )

