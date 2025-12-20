from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Literal
from datetime import datetime


class UserCreate(BaseModel):
    email: EmailStr
    first_name: str = Field(..., min_length=1, max_length=100)
    last_name: str = Field(..., min_length=1, max_length=100)
    password: str = Field(..., min_length=6)
    role: Literal["hr_manager", "candidate", "admin"]
    phone: Optional[str] = Field(None, pattern=r"^\+?[1-9]\d{1,14}$")
    company_id: Optional[int] = None
    hh_link: Optional[str] = Field(None, max_length=500)
    accept_terms: bool = Field(False, description="Принять пользовательское соглашение")
    # Поля для кандидата
    country: Optional[Literal["Россия", "Казахстан", "Беларусь"]] = None
    city: Optional[str] = Field(None, max_length=100)
    github: Optional[str] = Field(None, max_length=500)
    whatsapp: Optional[str] = Field(None, max_length=50)
    notifications_enabled: Optional[bool] = True


class UserLogin(BaseModel):
    email_or_phone: str  # Email или номер телефона
    password: str


class UserUpdate(BaseModel):
    first_name: Optional[str] = Field(None, min_length=1, max_length=100)
    last_name: Optional[str] = Field(None, min_length=1, max_length=100)
    phone: Optional[str] = Field(None, pattern=r"^\+?[1-9]\d{1,14}$")
    avatar_url: Optional[str] = Field(None, max_length=500)
    hh_link: Optional[str] = Field(None, max_length=500)
    settings: Optional[dict] = None
    # Поля для кандидата
    country: Optional[Literal["Россия", "Казахстан", "Беларусь"]] = None
    city: Optional[str] = Field(None, max_length=100)
    github: Optional[str] = Field(None, max_length=500)
    whatsapp: Optional[str] = Field(None, max_length=50)
    notifications_enabled: Optional[bool] = None


class UserResponse(BaseModel):
    id: int
    email: str
    first_name: str  # Имя (часть ФИО)
    last_name: str  # Фамилия (часть ФИО)
    role: str
    # Профиль кандидата
    avatar_url: Optional[str] = None  # Фото аватара
    phone: Optional[str] = None  # Телефон (опционально)
    country: Optional[str] = None  # Страна: Россия, Казахстан, Беларусь
    city: Optional[str] = None  # Город из списка
    github: Optional[str] = None  # GitHub (опционально)
    whatsapp: Optional[str] = None  # WhatsApp (опционально)
    notifications_enabled: Optional[bool] = True  # Уведомления
    # Поля для менеджера (legacy)
    hh_link: Optional[str] = None
    company_id: Optional[int] = None
    # Метаданные
    last_login_at: Optional[datetime] = None  # Дата и время последнего входа
    created_at: datetime  # Дата и время создания
    updated_at: Optional[datetime] = None  # Дата и время обновления
    # Дополнительные поля
    resume_id: Optional[int] = None
    settings: Optional[dict] = None

    class Config:
        from_attributes = True

