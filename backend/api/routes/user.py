from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from api.core.database import get_async_session
from api.core.auth import get_current_active_user
from api.models.user import User
from api.schemas.user import UserUpdate, UserResponse
from api.repositories.user import UserRepository

router = APIRouter(prefix="/users", tags=["users"])


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Получить информацию о себе",
    description="""
    Возвращает информацию о текущем авторизованном пользователе.
    
    **Требует авторизации:** Да
    
    **Возвращает:**
    - Полную информацию о пользователе (id, email, имя, роль и т.д.)
    """
)
async def get_current_user_info(current_user: User = Depends(get_current_active_user)):
    return current_user


@router.put(
    "/me",
    response_model=UserResponse,
    summary="Обновить информацию о себе",
    description="""
    Обновляет информацию о текущем пользователе.
    
    **Параметры (все опциональны):**
    - `first_name` - Новое имя (1-100 символов)
    - `last_name` - Новая фамилия (1-100 символов)
    - `phone` - Новый номер телефона (формат: +1234567890)
    - `avatar_url` - URL аватара (максимум 500 символов)
    - `hh_link` - Ссылка на HeadHunter профиль (максимум 500 символов)
    - `settings` - JSON объект с настройками
    
    **Возвращает:**
    - Обновленную информацию о пользователе
    
    **Примечание:** Можно обновить только указанные поля, остальные останутся без изменений.
    """
)
async def update_current_user(
    user_update: UserUpdate,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_async_session)
):
    updated_user = await UserRepository.update(session, current_user, user_update)
    return updated_user


@router.get(
    "/{user_id}",
    response_model=UserResponse,
    summary="Получить информацию о пользователе",
    description="""
    Возвращает информацию о пользователе по ID.
    
    **Доступ:** Только для HR Manager и Admin
    
    **Параметры:**
    - `user_id` - ID пользователя
    
    **Возвращает:**
    - Информацию о пользователе
    
    **Ошибки:**
    - `403` - Недостаточно прав (только для HR Manager и Admin)
    - `404` - Пользователь не найден
    """
)
async def get_user(
    user_id: int,
    current_user: User = Depends(get_current_active_user),
    session: AsyncSession = Depends(get_async_session)
):
    # Только HR Manager или Admin могут просматривать других пользователей
    if current_user.role not in ["hr_manager", "admin"]:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    user = await UserRepository.get_by_id(session, user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return user

