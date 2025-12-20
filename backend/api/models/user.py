from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from api.core.database import Base
import enum


class UserRole(str, enum.Enum):
    HR_MANAGER = "hr_manager"
    CANDIDATE = "candidate"
    ADMIN = "admin"


class Country(str, enum.Enum):
    RUSSIA = "Россия"
    KAZAKHSTAN = "Казахстан"
    BELARUS = "Беларусь"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    # Основные поля
    email = Column(String, unique=True, index=True, nullable=False)  # Email
    first_name = Column(String, nullable=False)  # Имя (часть ФИО)
    last_name = Column(String, nullable=False)  # Фамилия (часть ФИО)
    role = Column(String, nullable=False)  # hr_manager, candidate, admin
    hashed_password = Column(String, nullable=False)
    
    # Профиль кандидата
    avatar_url = Column(String, nullable=True)  # Фото аватара (изображение)
    phone = Column(String, nullable=True)  # Телефон (опционально)
    country = Column(String, nullable=True)  # Страна: Россия, Казахстан, Беларусь
    city = Column(String, nullable=True)  # Город из списка (зависит от страны)
    github = Column(String, nullable=True)  # GitHub (опционально)
    whatsapp = Column(String, nullable=True)  # WhatsApp (опционально)
    notifications_enabled = Column(Boolean, default=True)  # Уведомления (bool)
    
    # Поля для менеджера (legacy, используем ManagerProfile)
    hh_link = Column(String, nullable=True)  # Ссылка на HeadHunter профиль
    company_id = Column(Integer, nullable=True)  # если менеджер
    
    # Метаданные
    last_login_at = Column(DateTime(timezone=True), nullable=True)  # Дата и время последнего входа
    created_at = Column(DateTime(timezone=True), server_default=func.now())  # Дата и время создания
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())  # Дата и время обновления
    
    # Дополнительные поля
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=True)
    settings = Column(JSON, nullable=True, default={})

    # Relationships
    resume = relationship("Resume", back_populates="user", foreign_keys="Resume.user_id")
    created_vacancies = relationship("Vacancy", back_populates="creator", foreign_keys="Vacancy.created_by_user_id")
    created_tests = relationship("Test", back_populates="creator", foreign_keys="Test.created_by_user_id")
    applications = relationship("Application", back_populates="candidate", foreign_keys="Application.user_id")
    favorite_vacancies = relationship("VacancyFavorite", back_populates="user", cascade="all, delete-orphan")
    manager_profile = relationship("ManagerProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")

