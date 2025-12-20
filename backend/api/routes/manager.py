from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from api.core.database import get_async_session
from api.core.auth import require_role
from api.models.user import User
from api.models.manager import ManagerProfile

router = APIRouter(prefix="/manager", tags=["manager"])


class ManagerProfileSettingsResponse(BaseModel):
    firstName: str
    lastName: str
    phone: str
    email: str


class ManagerProfileSettingsUpdate(BaseModel):
    firstName: str
    lastName: str
    phone: str
    email: str


@router.get(
    "/settings/profile",
    response_model=ManagerProfileSettingsResponse,
    summary="Получить настройки профиля менеджера",
    description=""" 
    Возвращает настройки профиля текущего HR менеджера.
    
    **Доступ:** Только для HR Manager
    
    **Возвращает:**
    - firstName - Имя
    - lastName - Фамилия
    - phone - Номер телефона
    - email - Email
    """
)
async def get_manager_profile_settings(
    current_user: User = Depends(require_role(["hr_manager"])),
    session: AsyncSession = Depends(get_async_session)
):
    # Получаем профиль менеджера
    result = await session.execute(
        select(ManagerProfile).where(ManagerProfile.user_id == current_user.id)
    )
    manager_profile = result.scalar_one_or_none()
    
    if not manager_profile:
        # Если профиля нет, создаем его на основе данных пользователя
        manager_profile = ManagerProfile(
            user_id=current_user.id,
            first_name=current_user.first_name,
            last_name=current_user.last_name,
            email=current_user.email,
            phone=current_user.phone or "",
            organization_name="Не указано"  # Значение по умолчанию
        )
        session.add(manager_profile)
        await session.commit()
        await session.refresh(manager_profile)
    
    return ManagerProfileSettingsResponse(
        firstName=manager_profile.first_name,
        lastName=manager_profile.last_name,
        phone=manager_profile.phone or "",
        email=manager_profile.email
    )


@router.put(
    "/settings/profile",
    response_model=ManagerProfileSettingsResponse,
    summary="Обновить настройки профиля менеджера",
    description=""" 
    Обновляет настройки профиля текущего HR менеджера.
    
    **Доступ:** Только для HR Manager
    
    **Параметры:**
    - firstName - Имя (обязательно)
    - lastName - Фамилия (обязательно)
    - phone - Номер телефона (обязательно)
    - email - Email (обязательно)
    
    **Возвращает:**
    - Обновленные настройки профиля
    """
)
async def update_manager_profile_settings(
    settings: ManagerProfileSettingsUpdate,
    current_user: User = Depends(require_role(["hr_manager"])),
    session: AsyncSession = Depends(get_async_session)
):
    # Получаем профиль менеджера
    result = await session.execute(
        select(ManagerProfile).where(ManagerProfile.user_id == current_user.id)
    )
    manager_profile = result.scalar_one_or_none()
    
    if not manager_profile:
        # Если профиля нет, создаем его
        manager_profile = ManagerProfile(
            user_id=current_user.id,
            first_name=settings.firstName,
            last_name=settings.lastName,
            email=settings.email,
            phone=settings.phone,
            organization_name="Не указано"  # Значение по умолчанию
        )
        session.add(manager_profile)
    else:
        # Обновляем существующий профиль
        manager_profile.first_name = settings.firstName
        manager_profile.last_name = settings.lastName
        manager_profile.email = settings.email
        manager_profile.phone = settings.phone
    
    # Также обновляем данные пользователя
    current_user.first_name = settings.firstName
    current_user.last_name = settings.lastName
    current_user.email = settings.email
    current_user.phone = settings.phone
    
    await session.commit()
    await session.refresh(manager_profile)
    
    return ManagerProfileSettingsResponse(
        firstName=manager_profile.first_name,
        lastName=manager_profile.last_name,
        phone=manager_profile.phone or "",
        email=manager_profile.email
    )
