from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from datetime import timedelta
from api.core.database import get_async_session
from api.core.auth import (
    verify_password, get_password_hash, create_access_token,
    get_current_user, ACCESS_TOKEN_EXPIRE_MINUTES
)
from api.models.user import User
from api.schemas.user import UserCreate, UserLogin, UserResponse
from api.core.settings import ACCESS_TOKEN_EXPIRE_MINUTES
from api.repositories.user import UserRepository

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Регистрация нового пользователя",
    description="""
    Регистрирует нового пользователя в системе.
    
    **Параметры:**
    - `email` - Email пользователя (должен быть уникальным, валидация email)
    - `first_name` - Имя пользователя (обязательно, 1-100 символов)
    - `last_name` - Фамилия пользователя (обязательно, 1-100 символов)
    - `password` - Пароль (обязательно, минимум 6 символов, будет захеширован)
    - `role` - Роль пользователя: `candidate`, `hr_manager` или `admin` (обязательно)
    - `phone` - Номер телефона (опционально, формат: +1234567890)
    - `company_id` - ID компании (опционально, только для HR менеджеров)
    - `hh_link` - Ссылка на HeadHunter профиль (опционально, максимум 500 символов)
    - `accept_terms` - Принять пользовательское соглашение (обязательно, должно быть `true`)
    
    **Возвращает:**
    - Объект созданного пользователя без пароля
    
    **Ошибки:**
    - `400` - Email уже зарегистрирован
    """
)
async def register(
    user_data: UserCreate,
    session: AsyncSession = Depends(get_async_session)
):
    # Проверяем, существует ли пользователь
    existing_user = await UserRepository.get_by_email(session, user_data.email)
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Создаем нового пользователя
    hashed_password = get_password_hash(user_data.password)
    new_user = await UserRepository.create(session, user_data, hashed_password)
    
    if not user_data.accept_terms:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User agreement must be accepted"
        )
    
    return new_user


@router.post(
    "/login",
    summary="Вход в систему",
    description="""
    Аутентифицирует пользователя и возвращает JWT токен.
    
    **Параметры:**
    - `email_or_phone` - Email или номер телефона пользователя
    - `password` - Пароль пользователя
    
    **Возвращает:**
    - `access_token` - JWT токен для авторизации (действителен 30 минут)
    - `token_type` - Тип токена (обычно "bearer")
    - `user` - Информация о пользователе
    
    **Использование токена:**
    Добавьте заголовок: `Authorization: Bearer <access_token>`
    
    **Ошибки:**
    - `401` - Неверный email/телефон или пароль
    """
)
async def login(
    user_data: UserLogin,
    session: AsyncSession = Depends(get_async_session)
):
    # Пытаемся найти пользователя по email или телефону
    from sqlalchemy import select, or_
    from api.models.user import User
    
    result = await session.execute(
        select(User).where(
            or_(
                User.email == user_data.email_or_phone,
                User.phone == user_data.email_or_phone
            )
        )
    )
    user = result.scalar_one_or_none()
    
    if not user or not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email/phone or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Обновляем время последнего входа
    await UserRepository.update_last_login(session, user)
    
    # Обновляем объект из БД чтобы все атрибуты были загружены
    await session.refresh(user)
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    # jose требует, чтобы sub был строкой
    access_token = create_access_token(
        data={"sub": str(user.id)}, expires_delta=access_token_expires
    )
    
    # Конвертируем в Pydantic модель явно загружая все атрибуты
    user_dict = {
        "id": user.id,
        "email": user.email,
        "first_name": user.first_name,
        "last_name": user.last_name,
        "role": user.role,
        "phone": user.phone,
        "avatar_url": user.avatar_url,
        "country": getattr(user, 'country', None),
        "city": getattr(user, 'city', None),
        "github": getattr(user, 'github', None),
        "whatsapp": getattr(user, 'whatsapp', None),
        "notifications_enabled": getattr(user, 'notifications_enabled', True),
        "hh_link": getattr(user, 'hh_link', None),
        "company_id": user.company_id,
        "last_login_at": user.last_login_at,
        "created_at": user.created_at,
        "updated_at": user.updated_at,
        "resume_id": user.resume_id,
        "settings": user.settings
    }
    
    return {"access_token": access_token, "token_type": "bearer", "user": UserResponse(**user_dict)}


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Получить текущего пользователя",
    description="""
    Возвращает информацию о текущем аутентифицированном пользователе.
    
    **Требует авторизации:** Да (Bearer token)
    
    **Возвращает:**
    - Полную информацию о текущем пользователе
    
    **Ошибки:**
    - `401` - Не авторизован
    """
)
async def read_users_me(
    current_user: User = Depends(get_current_user),
    session: AsyncSession = Depends(get_async_session)
):
    # Явно обновляем объект из БД чтобы все атрибуты были загружены
    await session.refresh(current_user)
    return current_user

