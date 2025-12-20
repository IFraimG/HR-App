from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any, Literal
from datetime import datetime, date


class ApplicationCreate(BaseModel):
    vacancy_id: int = Field(..., gt=0)
    cover_letter: Optional[str] = Field(None, max_length=5000)
    test_id: Optional[int] = Field(None, gt=0)


class ApplicationUpdate(BaseModel):
    status: Optional[Literal["applied", "interview", "offer", "rejected", "hired"]] = None
    archived: Optional[bool] = None


class ApplicationResponseForCandidate(BaseModel):
    """Схема для ответа кандидату (без score и reason от ML модели)"""
    id: int
    vacancy_id: int
    user_id: int
    resume_id: int
    cover_letter: Optional[str]
    applied_at: date
    status: str
    test_id: Optional[int]
    test_passed: bool
    test_score: Optional[float]
    test_answers: Optional[List[Dict[str, Any]]]
    experience_months: Optional[int]  # Количество месяцев опыта работы (вычисляется БЕЗ ML модели)
    matched_skills: Optional[List[str]]  # Список совпавших навыков (вычисляется БЕЗ ML модели)
    archived: bool
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


class ApplicationResponse(BaseModel):
    """Схема для ответа HR менеджеру и Admin (с score и reason от ML модели)"""
    id: int
    vacancy_id: int
    user_id: int
    resume_id: int
    cover_letter: Optional[str]
    applied_at: date
    status: str
    test_id: Optional[int]
    test_passed: bool
    test_score: Optional[float]
    test_answers: Optional[List[Dict[str, Any]]]
    score: Optional[float]  # Score от ML модели (единственная метрика для ранжирования) - только для HR менеджеров
    reason: Optional[str]  # Причина рейтинга от ML модели - только для HR менеджеров
    experience_months: Optional[int]  # Количество месяцев опыта работы (вычисляется БЕЗ ML модели)
    matched_skills: Optional[List[str]]  # Список совпавших навыков (вычисляется БЕЗ ML модели)
    archived: bool
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True

