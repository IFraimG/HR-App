from sqlalchemy import Column, Integer, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from api.core.database import Base


class ManagerProfile(Base):
    __tablename__ = "manager_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, unique=True)
    
    # Основная информация
    first_name = Column(String, nullable=False)  # Имя
    last_name = Column(String, nullable=False)  # Фамилия
    email = Column(String, nullable=False)  # Email
    phone = Column(String, nullable=True)  # Номер телефона
    organization_name = Column(String, nullable=False)  # Название организации
    website_url = Column(String, nullable=True)  # Ссылка на сайт
    
    # Метаданные
    last_login_at = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="manager_profile", foreign_keys=[user_id])

