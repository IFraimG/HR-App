from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, JSON, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from api.core.database import Base


class Test(Base):
    __tablename__ = "tests"

    id = Column(Integer, primary_key=True, index=True)
    vacancy_id = Column(Integer, ForeignKey("vacancies.id"), nullable=True)  # к какой вакансии тест закреплен
    created_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Основная информация
    title = Column(String, nullable=False)  # Заголовок
    description = Column(Text, nullable=True)  # Короткое описание или инструкции
    
    # Вопросы хранятся как JSON
    questions = Column(JSON, nullable=False, default=[])  # массив вопросов
    
    # Настройки
    time_limit_minutes = Column(Integer, nullable=True)  # Лимит минут (опциональный)
    is_active = Column(Boolean, default=True)
    passing_score = Column(Integer, nullable=True)  # Балл для прохождения
    expires_at = Column(DateTime(timezone=True), nullable=True)  # Время на существование (дата окончания действия)
    max_applications = Column(Integer, nullable=True)  # Кол-во человек (максимальное количество прохождений)
    
    # Метаданные
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    vacancy = relationship("Vacancy", foreign_keys=[vacancy_id], uselist=False)  # Убрали back_populates из-за циклической зависимости
    creator = relationship("User", back_populates="created_tests", foreign_keys=[created_by_user_id])
    applications = relationship("Application", back_populates="test", foreign_keys="Application.test_id")

