from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Float, Text, JSON, Date
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from api.core.database import Base
import enum


class ApplicationStatus(str, enum.Enum):
    APPLIED = "applied"
    INTERVIEW = "interview"
    OFFER = "offer"
    REJECTED = "rejected"
    HIRED = "hired"


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    vacancy_id = Column(Integer, ForeignKey("vacancies.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)  # кандидат
    resume_id = Column(Integer, ForeignKey("resumes.id"), nullable=False)
    
    # Заявка
    cover_letter = Column(Text, nullable=True)  # Сопроводительное письмо
    applied_at = Column(Date, nullable=False)  # Дата отклика
    status = Column(String, default="applied")  # applied, interview, offer, rejected, hired
    
    # Тест
    test_id = Column(Integer, ForeignKey("tests.id"), nullable=True)
    test_passed = Column(Boolean, default=False)  # Пройден ли тест
    test_score = Column(Float, nullable=True)  # Балл за тест
    test_answers = Column(JSON, nullable=True)  # Сохраненные ответы на вопросы теста
    
    # Оценки от ML модели
    score = Column(Float, nullable=True)  # Score от ML модели (единственная метрика для ранжирования)
    reason = Column(Text, nullable=True)  # Причина рейтинга от ML модели
    
    # Данные (вычисляются БЕЗ ML модели)
    experience_months = Column(Integer, nullable=True)  # Количество месяцев опыта работы
    matched_skills = Column(JSON, nullable=True, default=[])  # Список совпавших навыков (строки)
    
    # Метаданные
    archived = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    vacancy = relationship("Vacancy", back_populates="applications", foreign_keys=[vacancy_id])
    candidate = relationship("User", back_populates="applications", foreign_keys=[user_id])
    resume = relationship("Resume", back_populates="applications", foreign_keys=[resume_id])
    test = relationship("Test", back_populates="applications", foreign_keys=[test_id])

