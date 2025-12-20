from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.openapi.utils import get_openapi
from .routes import user, auth, resume, vacancy, test, application, statistics, candidate, candidates, manager
from .core import database
from fastapi.middleware.cors import CORSMiddleware

@asynccontextmanager
async def lifespan(app: FastAPI):
    await database.init_db()
    yield

app = FastAPI(
    title="HR Service API",
    description="""
    ## REST API для HR Service
    
    Сервис подбора сотрудников и поиска вакансий с AI ранжированием кандидатов.
    
    ### Основные возможности:
    
    **Для HR Manager:**
    - Создание и управление вакансиями
    - Создание тестов для вакансий
    - Просмотр ранжированного списка кандидатов
    - Фильтрация кандидатов (город, зарплата, опыт)
    - Отметка кандидатов как "подходит" / "не подходит"
    
    **Для Кандидатов:**
    - Регистрация и заполнение резюме
    - Просмотр списка вакансий
    - Отклик на вакансию с прохождением теста
    - Просмотр статусов своих откликов
    
    **Для Admin:**
    - Просмотр статистики по системе
    - Доступ ко всем данным
    
    ### Авторизация:
    
    Все защищенные endpoints требуют JWT токен в заголовке:
    ```
    Authorization: Bearer <your_token>
    ```
    
    Получить токен можно через `/auth/login` после регистрации.
    
    **Как использовать в Swagger UI:**
    1. Нажмите кнопку "Authorize" вверху страницы
    2. В поле "Value" введите ваш токен (без слова "Bearer")
    3. Нажмите "Authorize"
    4. Теперь все запросы будут автоматически включать токен
    """,
    version="1.0.0",
    lifespan=lifespan,
    contact={
        "name": "API Support",
        "email": "support@hr-service.com",
    },
    license_info={
        "name": "MIT",
    },
)


def custom_openapi():
    """Кастомная OpenAPI схема для использования Bearer токена в Swagger UI"""
    if app.openapi_schema:
        return app.openapi_schema
    
    openapi_schema = get_openapi(
        title="HR Service API",
        version="1.0.0",
        description=app.description,
        routes=app.routes,
    )
    
    # Заменяем OAuth2PasswordBearer на HTTPBearer для Swagger UI
    openapi_schema["components"]["securitySchemes"] = {
        "Bearer": {
            "type": "http",
            "scheme": "bearer",
            "bearerFormat": "JWT",
            "description": "Введите JWT токен, полученный через /auth/login. Введите только токен, без слова 'Bearer'."
        }
    }
    
    # Обновляем все endpoints, чтобы использовать Bearer вместо OAuth2PasswordBearer
    for path, path_item in openapi_schema["paths"].items():
        for method, operation in path_item.items():
            if isinstance(operation, dict):
                # Если есть security, заменяем OAuth2PasswordBearer на Bearer
                if "security" in operation and operation["security"]:
                    new_security = []
                    for security_item in operation["security"]:
                        if isinstance(security_item, dict):
                            # Если есть OAuth2PasswordBearer, заменяем на Bearer
                            if "OAuth2PasswordBearer" in security_item:
                                new_security.append({"Bearer": []})
                            else:
                                new_security.append(security_item)
                        else:
                            new_security.append(security_item)
                    operation["security"] = new_security
    
    app.openapi_schema = openapi_schema
    return app.openapi_schema


app.openapi = custom_openapi

origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Подключаем все роуты
app.include_router(auth.router)
app.include_router(user.router)
app.include_router(resume.router)
app.include_router(vacancy.router)
app.include_router(test.router)
app.include_router(application.router)
app.include_router(statistics.router)
app.include_router(candidate.router)
app.include_router(candidates.router)
app.include_router(manager.router)