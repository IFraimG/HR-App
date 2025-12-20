from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from api.core.database import Base


class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Основная информация
    position = Column(String, nullable=True)  # Наименование позиции
    
    # Уровень дохода (JSON объект)
    # { "type": "gross"|"net", "from": число, "to": число, "currency": "RUB"|"EUR"|"USD" }
    salary_info = Column(JSON, nullable=True)
    
    # Тип занятости
    employment_type = Column(String, nullable=True)  # Полная занятость, Частичная занятость, Проектная работа, Стажировка
    
    # Контакты
    phone = Column(String, nullable=True)  # Телефон
    email = Column(String, nullable=True)  # Электронная почта
    
    # О себе
    about_me = Column(Text, nullable=True)  # О себе
    
    # Гражданство (расширенный список)
    citizenship = Column(String, nullable=True)  # Российская Федерация, Республика Беларусь, Республика Казахстан, Республика Армения, Республика Азербайджан, Грузия
    
    # Образование
    education_level = Column(String, nullable=True)  # Среднее, Среднее специальное, Бакалавр, Магистр, Кандидат наук
    education_institution = Column(String, nullable=True)  # Название учебного заведения
    education_specialization = Column(String, nullable=True)  # Специализация
    education_year = Column(Integer, nullable=True)  # Год окончания
    
    # Навыки (выбор из списка навыков из hh.ru)
    skills = Column(JSON, nullable=True, default=[])
    
    # Знания языков (JSON массив, может выбирать несколько языков)
    # [{ "language": "Русский"|"Английский"|..., "level": "начальный"|"средний"|"продвинутый" }]
    languages = Column(JSON, nullable=True, default=[])
    
    # Опыт работы (JSON массив, может добавлять несколько)
    # [{
    #   "Название организации": строка,
    #   "Должность": строка,
    #   "Город": строка,
    #   "Дата начала": "YYYY-MM",
    #   "Еще работаю": bool,
    #   "Дата окончания": "YYYY-MM" (если "Еще работаю"=false),
    #   "Описание обязанностей и достижений": текст
    # }]
    work_experience = Column(JSON, nullable=True, default=[])
    
    # Метаданные
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="resume", foreign_keys=[user_id])
    applications = relationship("Application", back_populates="resume", foreign_keys="Application.resume_id")

