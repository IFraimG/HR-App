from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import declarative_base
from typing import AsyncGenerator
from sqlalchemy.orm import sessionmaker
from api.core.settings import DATABASE_URL

Base = declarative_base()

engine = create_async_engine(DATABASE_URL, echo=True, future=True)
async_session_maker = sessionmaker(
    engine, class_=AsyncSession, expire_on_commit=False)


async def init_db():
    # Импортируем все модели для регистрации в Base.metadata
    from api.models import User, Resume, Vacancy, Application, Test
    try:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    except Exception as e:
        # Tables might already exist, log and continue
        print(f"Database init warning (tables may already exist): {e}")

async def get_async_session() -> AsyncGenerator[AsyncSession, None]:
    async with async_session_maker() as session:
        yield session
