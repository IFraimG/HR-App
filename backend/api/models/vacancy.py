from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, JSON, Text, Float, Date
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from api.core.database import Base
import enum


class VacancyStatus(str, enum.Enum):
    ACTIVE = "Активно"
    ARCHIVED = "В архиве"
    CLOSED = "Закрыта"


class EmploymentType(str, enum.Enum):
    FULL_TIME = "Полная занятость"
    PART_TIME = "Частичная занятость"
    PROJECT = "Проектная работа"
    INTERNSHIP = "Стажировка"


class WorkExperienceLevel(str, enum.Enum):
    NO_EXPERIENCE = "нет опыта"
    INTERN = "стажер"
    ONE_TO_THREE = "от 1 года до 3 лет"
    THREE_TO_SIX = "от 3 до 6 лет"
    MORE_THAN_SIX = "более 6 лет"


class Vacancy(Base):
    __tablename__ = "vacancies"

    id = Column(Integer, primary_key=True, index=True)
    company_id = Column(Integer, nullable=False)
    created_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Основная информация
    title = Column(String, nullable=False)  # Название вакансии
    city = Column(String, nullable=True)  # Город (выбор из списка)
    
    # Предполагаемый уровень дохода (JSON объект)
    # { "type": "gross"|"net", "from": число, "to": число, "currency": "RUB"|"EUR"|"USD" }
    salary_info = Column(JSON, nullable=True)
    
    # Адрес (JSON объект)
    # { "Address": bool, "Location": строка }
    address_info = Column(JSON, nullable=True)
    
    # Опыт работы (выбор из списка)
    work_experience_level = Column(String, nullable=True)
    
    # Описание вакансии (текст markdown)
    description = Column(Text, nullable=False)
    
    # Навыки (множественный выбор навыков из hh)
    skills = Column(JSON, nullable=True, default=[])
    
    # Менеджер вакансии
    manager_name = Column(String, nullable=True)
    manager_email = Column(String, nullable=True)
    manager_phone = Column(String, nullable=True)
    
    # Тип занятости
    employment_type = Column(String, nullable=True)
    
    # Знания языков (JSON массив)
    # [{ "language": "Русский"|"Английский"|..., "level": "начальный"|"средний"|"продвинутый" }]
    languages = Column(JSON, nullable=True, default=[])
    
    # Сопроводительное письмо (текст)
    cover_letter_template = Column(Text, nullable=True)
    
    # Тест (JSON)
    test_data = Column(JSON, nullable=True)
    
    # Ссылка на тест
    test_link = Column(String, nullable=True)
    test_id = Column(Integer, ForeignKey("tests.id"), nullable=True)
    
    # Статус
    status = Column(String, default="Активно")  # Активно, В архиве, Закрыта
    
    # Дата публикации
    published_at = Column(Date, nullable=True)
    
    # Статистика
    views_count = Column(Integer, default=0)  # Просмотры
    applications_count = Column(Integer, default=0)  # Отклики
    tests_completed_count = Column(Integer, default=0)  # Завершили тест
    tests_passed_count = Column(Integer, default=0)  # Успешно прошли тест
    average_score = Column(Float, nullable=True)  # Средний скор
    
    # Метаданные
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    creator = relationship("User", back_populates="created_vacancies", foreign_keys=[created_by_user_id])
    test = relationship("Test", foreign_keys=[test_id], uselist=False)
    applications = relationship("Application", back_populates="vacancy", foreign_keys="Application.vacancy_id")
    favorites = relationship("VacancyFavorite", back_populates="vacancy", cascade="all, delete-orphan")

