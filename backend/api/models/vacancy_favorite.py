from sqlalchemy import Column, Integer, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from api.core.database import Base


class VacancyFavorite(Base):
    __tablename__ = "vacancy_favorites"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    vacancy_id = Column(Integer, ForeignKey("vacancies.id"), nullable=False)
    
    # Метаданные
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="favorite_vacancies", foreign_keys=[user_id])
    vacancy = relationship("Vacancy", back_populates="favorites", foreign_keys=[vacancy_id])
    
    # Уникальное ограничение: один пользователь может лайкнуть вакансию только один раз
    __table_args__ = (
        UniqueConstraint('user_id', 'vacancy_id', name='uq_user_vacancy_favorite'),
    )

