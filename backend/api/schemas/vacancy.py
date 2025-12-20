from pydantic import BaseModel, Field, model_validator
from typing import Optional, List, Literal, Dict, Any
from datetime import datetime, date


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


class AddressInfo(BaseModel):
    """
    Адрес согласно ТЗ:
    {
      "Address": bool,
      "Location": строка
    }
    """
    address: bool = Field(..., alias="Address", description="Наличие адреса")
    location: str = Field(..., alias="Location", description="Локация")
    
    class Config:
        populate_by_name = True


class LanguageInfo(BaseModel):
    language: Literal["Русский", "Английский", "Немецкий", "Французский", "Испанский", "Китайский", "Японский"]
    level: Literal["начальный", "средний", "продвинутый"]


class VacancyCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    city: Optional[str] = Field(None, max_length=100)
    salary_info: Optional[SalaryInfo] = None
    address_info: Optional[AddressInfo] = None
    work_experience_level: Optional[Literal["нет опыта", "стажер", "от 1 года до 3 лет", "от 3 до 6 лет", "более 6 лет"]] = None
    description: str = Field(..., min_length=1)  # Описание вакансии (текст markdown)
    skills: Optional[List[str]] = []  # Навыки из hh
    manager_name: Optional[str] = Field(None, max_length=200)
    manager_email: Optional[str] = Field(None, max_length=200)
    manager_phone: Optional[str] = Field(None, max_length=50)
    employment_type: Optional[Literal["Полная занятость", "Частичная занятость", "Проектная работа", "Стажировка"]] = None
    languages: Optional[List[LanguageInfo]] = []
    cover_letter_template: Optional[str] = None
    test_data: Optional[Dict[str, Any]] = None
    test_link: Optional[str] = Field(None, max_length=500)
    test_id: Optional[int] = None
    status: Literal["Активно", "В архиве", "Закрыта"] = "Активно"
    published_at: Optional[date] = None


class VacancyUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    city: Optional[str] = Field(None, max_length=100)
    salary_info: Optional[SalaryInfo] = None
    address_info: Optional[AddressInfo] = None
    work_experience_level: Optional[Literal["нет опыта", "стажер", "от 1 года до 3 лет", "от 3 до 6 лет", "более 6 лет"]] = None
    description: Optional[str] = Field(None, min_length=1)
    skills: Optional[List[str]] = None
    manager_name: Optional[str] = Field(None, max_length=200)
    manager_email: Optional[str] = Field(None, max_length=200)
    manager_phone: Optional[str] = Field(None, max_length=50)
    employment_type: Optional[Literal["Полная занятость", "Частичная занятость", "Проектная работа", "Стажировка"]] = None
    languages: Optional[List[LanguageInfo]] = None
    cover_letter_template: Optional[str] = None
    test_data: Optional[Dict[str, Any]] = None
    test_link: Optional[str] = Field(None, max_length=500)
    test_id: Optional[int] = None
    status: Optional[Literal["Активно", "В архиве", "Закрыта"]] = None
    published_at: Optional[date] = None


class VacancyResponse(BaseModel):
    id: int
    company_id: int
    created_by_user_id: int
    title: str
    city: Optional[str]
    salary_info: Optional[Dict[str, Any]]
    address_info: Optional[Dict[str, Any]]
    work_experience_level: Optional[str]
    description: str
    skills: Optional[List[str]]
    manager_name: Optional[str]
    manager_email: Optional[str]
    manager_phone: Optional[str]
    employment_type: Optional[str]
    languages: Optional[List[Dict[str, Any]]]
    cover_letter_template: Optional[str]
    test_data: Optional[Dict[str, Any]]
    test_link: Optional[str]
    test_id: Optional[int]
    status: str
    published_at: Optional[date]
    views_count: int
    applications_count: int
    tests_completed_count: int
    tests_passed_count: int
    average_score: Optional[float]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True

