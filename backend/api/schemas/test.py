from pydantic import BaseModel, Field, model_validator
from typing import Optional, List, Dict, Any, Literal
from datetime import datetime


class Question(BaseModel):
    id: str = Field(..., min_length=1)
    title: str = Field(..., min_length=1, max_length=1000)
    type: Literal["single_choice", "boolean", "multiple_choice", "text", "number"]
    options: Optional[List[str]] = None
    correct_answers: Optional[List[str]] = None
    score: int = Field(..., ge=0)
    max_length: Optional[int] = Field(None, gt=0, le=10000)

    @model_validator(mode='after')
    def validate_question(self):
        # Для single_choice, multiple_choice, boolean должны быть options
        if self.type in ["single_choice", "multiple_choice", "boolean"]:
            if not self.options or len(self.options) == 0:
                raise ValueError(f"options are required for type {self.type}")
        # Для text должен быть max_length
        if self.type == "text":
            if not self.max_length:
                raise ValueError("max_length is required for text type")
        return self


class TestCreate(BaseModel):
    vacancy_id: Optional[int] = Field(None, gt=0)
    title: str = Field(..., min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    questions: List[Question] = Field(..., min_length=1)
    time_limit_minutes: Optional[int] = Field(None, gt=0, le=1440)
    is_active: bool = True
    passing_score: Optional[int] = Field(None, ge=0, le=100)
    expires_at: Optional[datetime] = None
    max_applications: Optional[int] = Field(None, gt=0)

    @model_validator(mode='after')
    def validate_test(self):
        # Проверка, что expires_at не в прошлом
        if self.expires_at:
            from datetime import timezone
            # Используем UTC для сравнения, чтобы избежать проблем с timezone
            now_utc = datetime.now(timezone.utc)
            # Если expires_at не имеет timezone, добавляем UTC
            if self.expires_at.tzinfo is None:
                expires_at_utc = self.expires_at.replace(tzinfo=timezone.utc)
            else:
                expires_at_utc = self.expires_at.astimezone(timezone.utc)
            if expires_at_utc < now_utc:
                raise ValueError("expires_at cannot be in the past")
        # Проверка passing_score
        if self.passing_score is not None and (self.passing_score < 0 or self.passing_score > 100):
            raise ValueError("passing_score must be between 0 and 100")
        return self


class TestUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    description: Optional[str] = Field(None, max_length=2000)
    questions: Optional[List[Question]] = Field(None, min_length=1)
    time_limit_minutes: Optional[int] = Field(None, gt=0, le=1440)
    is_active: Optional[bool] = None
    passing_score: Optional[int] = Field(None, ge=0, le=100)
    expires_at: Optional[datetime] = None
    max_applications: Optional[int] = Field(None, gt=0)


class TestResponse(BaseModel):
    id: int
    vacancy_id: Optional[int]
    created_by_user_id: int
    title: str
    description: Optional[str]
    questions: List[Dict[str, Any]]
    time_limit_minutes: Optional[int]
    is_active: bool
    passing_score: Optional[int]
    expires_at: Optional[datetime]
    max_applications: Optional[int]
    created_at: datetime
    updated_at: Optional[datetime]

    class Config:
        from_attributes = True


class TestAnswer(BaseModel):
    question_id: str
    answer: Any  # может быть строка, число, список и т.д.


class TestSubmission(BaseModel):
    test_id: int
    answers: List[TestAnswer]

