from pydantic import BaseModel
from datetime import datetime


class VacancyFavoriteCreate(BaseModel):
    vacancy_id: int


class VacancyFavoriteResponse(BaseModel):
    id: int
    user_id: int
    vacancy_id: int
    created_at: datetime

    class Config:
        from_attributes = True

