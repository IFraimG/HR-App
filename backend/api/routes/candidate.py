from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional, Literal
from api.core.auth import require_role
from api.models.user import User

router = APIRouter(prefix="/candidate", tags=["candidate"])


class CandidateProfileMiniResponse(BaseModel):
    id: str
    fullName: str
    telegram: str
    avatarUrl: Optional[str] = None
    jobSearchStatus: Literal["actively_looking", "considering_offers", "not_looking"]


@router.get(
    "/profile-mini",
    response_model=CandidateProfileMiniResponse,
    summary="Получить мини-профиль кандидата",
    description="""
    Возвращает краткую информацию о профиле кандидата для отображения на странице резюме.
    
    **Требует авторизации:** Да
    **Доступ:** Только для кандидатов
    
    **Возвращает:**
    - id - ID пользователя (строка)
    - fullName - Полное имя
    - telegram - Telegram username
    - avatarUrl - URL аватара (опционально)
    - jobSearchStatus - Статус поиска работы
    """
)
async def get_candidate_profile_mini(
    current_user: User = Depends(require_role(["candidate"]))
):
    # Получаем telegram из settings
    telegram = ""
    if current_user.settings and isinstance(current_user.settings, dict):
        telegram = current_user.settings.get("telegram", "") or ""
    
    # Получаем jobSearchStatus из settings, по умолчанию 'actively_looking'
    job_search_status = "actively_looking"
    if current_user.settings and isinstance(current_user.settings, dict):
        status = current_user.settings.get("jobSearchStatus")
        if status in ["actively_looking", "considering_offers", "not_looking"]:
            job_search_status = status
    
    return CandidateProfileMiniResponse(
        id=str(current_user.id),
        fullName=f"{current_user.first_name} {current_user.last_name}".strip(),
        telegram=telegram or f"@{current_user.email.split('@')[0]}",  # Fallback если telegram не указан
        avatarUrl=current_user.avatar_url,
        jobSearchStatus=job_search_status,
    )


