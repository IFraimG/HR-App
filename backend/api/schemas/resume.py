from pydantic import BaseModel, Field, EmailStr, model_validator
from typing import Optional, List, Literal, Dict, Any
from datetime import datetime


class SalaryInfo(BaseModel):
    type: Literal["gross", "net"]
    from_amount: float = Field(..., alias="from", ge=0, description="Минимальная зарплата (должна быть >= 0)")
    to_amount: float = Field(..., alias="to", ge=0, description="Максимальная зарплата (должна быть >= 0)")
    currency: Literal["RUB", "EUR", "USD"]

    @model_validator(mode='after')
    def validate_salary_range(self):
        if self.from_amount > self.to_amount:
            raise ValueError("from_amount must be less than or equal to to_amount")
        return self

    class Config:
        populate_by_name = True


class LanguageInfo(BaseModel):
    language: Literal["Русский", "Английский", "Немецкий", "Французский", "Испанский", "Китайский", "Японский"]
    level: Literal["начальный", "средний", "продвинутый"]


class WorkExperienceItem(BaseModel):
    """
    Опыт работы согласно ТЗ:
    {
      "Название организации": строка,
      "Должность": строка,
      "Город": строка,
      "Дата начала": "YYYY-MM",
      "Еще работаю": bool,
      "Дата окончания": "YYYY-MM",
      "Описание обязанностей и достижений": строка
    }
    """
    organization: str = Field(..., alias="Название организации", min_length=1, max_length=200)
    position: str = Field(..., alias="Должность", min_length=1, max_length=200)
    city: str = Field(..., alias="Город", min_length=1, max_length=100)
    start_date: str = Field(..., alias="Дата начала", pattern=r"^\d{4}-\d{2}$")  # YYYY-MM
    is_current: bool = Field(..., alias="Еще работаю")
    end_date: Optional[str] = Field(None, alias="Дата окончания", pattern=r"^\d{4}-\d{2}$")  # YYYY-MM, если is_current=false
    description: str = Field(..., alias="Описание обязанностей и достижений", min_length=1, max_length=5000)
    
    class Config:
        populate_by_name = True


class ResumeCreate(BaseModel):
    position: Optional[str] = Field(None, max_length=200)  # Наименование позиции
    salary_info: Optional[SalaryInfo] = None  # Уровень дохода
    employment_type: Optional[Literal["Полная занятость", "Частичная занятость", "Проектная работа", "Стажировка"]] = None
    phone: Optional[str] = Field(None, max_length=50)
    email: Optional[EmailStr] = None
    about_me: Optional[str] = Field(None, max_length=300)  # О себе
    citizenship: Optional[Literal["Российская Федерация", "Республика Беларусь", "Республика Казахстан", "Республика Армения", "Республика Азербайджан", "Грузия"]] = None
    education_level: Optional[Literal["Среднее", "Среднее специальное", "Бакалавр", "Магистр", "Кандидат наук"]] = None
    education_institution: Optional[str] = Field(None, max_length=200)
    education_specialization: Optional[str] = Field(None, max_length=200)
    education_year: Optional[int] = Field(None, ge=1900, le=2100)
    skills: Optional[List[str]] = []  # Навыки из hh.ru
    languages: Optional[List[LanguageInfo]] = []  # Знания языков
    work_experience: Optional[List[WorkExperienceItem]] = []


class ResumeUpdate(BaseModel):
    position: Optional[str] = Field(None, max_length=200)
    salary_info: Optional[SalaryInfo] = None
    employment_type: Optional[Literal["Полная занятость", "Частичная занятость", "Проектная работа", "Стажировка"]] = None
    phone: Optional[str] = Field(None, max_length=50)
    email: Optional[EmailStr] = None
    about_me: Optional[str] = Field(None, max_length=300)
    citizenship: Optional[Literal["Российская Федерация", "Республика Беларусь", "Республика Казахстан", "Республика Армения", "Республика Азербайджан", "Грузия"]] = None
    education_level: Optional[Literal["Среднее", "Среднее специальное", "Бакалавр", "Магистр", "Кандидат наук"]] = None
    education_institution: Optional[str] = Field(None, max_length=200)
    education_specialization: Optional[str] = Field(None, max_length=200)
    education_year: Optional[int] = Field(None, ge=1900, le=2100)
    skills: Optional[List[str]] = None
    languages: Optional[List[LanguageInfo]] = None
    work_experience: Optional[List[WorkExperienceItem]] = None


class ResumeResponse(BaseModel):
    id: int
    user_id: int
    position: Optional[str]
    salary_info: Optional[Dict[str, Any]]
    employment_type: Optional[str]
    phone: Optional[str]
    email: Optional[str]
    about_me: Optional[str]
    citizenship: Optional[str]
    education_level: Optional[str]
    education_institution: Optional[str]
    education_specialization: Optional[str]
    education_year: Optional[int]
    skills: Optional[List[str]]
    languages: Optional[List[Dict[str, Any]]]
    work_experience: Optional[List[Dict[str, Any]]]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True

