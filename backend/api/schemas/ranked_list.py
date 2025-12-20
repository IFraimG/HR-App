from pydantic import BaseModel, Field
from typing import Optional


class RankedListItem(BaseModel):
    """
    Схема для элемента ранжированного списка кандидатов по вакансии
    """
    # ФИО кандидата
    full_name: str = Field(..., description="ФИО кандидата")
    
    # Опыт работы (строка)
    experience: str = Field(..., description="Опыт работы")
    
    # Match (релевантность) - число
    match: float = Field(..., description="Релевантность кандидата (match score)")
    
    # Навыки - число (количество совпадающих навыков или оценка навыков)
    skills: float = Field(..., description="Оценка навыков")
    
    # Тест - строка (результат теста или статус)
    test: str = Field(..., description="Результат теста")
    
    # Письмо - строка (сопроводительное письмо)
    letter: str = Field(..., description="Сопроводительное письмо")
    
    # Избранное - bool
    is_favorite: bool = Field(default=False, description="В избранном")
    
    # Дополнительные поля для идентификации
    user_id: int = Field(..., description="ID пользователя")
    application_id: int = Field(..., description="ID заявки")
    resume_id: int = Field(..., description="ID резюме")
    
    class Config:
        from_attributes = True





