# HR Backend API

REST API для сервиса подбора сотрудников и поиска вакансий с ML-ранжированием кандидатов.

## 📋 Требования

- Docker и Docker Compose
- Node.js >= 16.0.0 (для тестового UI)
- Python 3.9+ (опционально, для локальной разработки без Docker)

## 🚀 Быстрый старт

### 1. Клонирование репозитория

```bash
git clone <repository-url>
cd hr-backend
```

### 2. Настройка переменных окружения

Создайте файл `.env` в корне проекта:

```env
# База данных
DB_USER=postgres
DB_PASS=postgres
DB_NAME=hr_db
DB_HOST=db
DB_PORT=5432

# JWT токены
SECRET_KEY=your-secret-key-change-in-production-min-32-chars
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# ML API (Yandex DataSphere)
ML_API_URL=https://node-api.datasphere.yandexcloud.net/score
ML_NODE_ID=bt12cfdr48h5pnksl4gh
ML_FOLDER_ID=b1grtsvvt97cffa4feas
ML_TOKEN=your-ml-token-here

# Admin пользователь (опционально)
ADMIN_ID=1
ADMIN_USERNAME=admin
ADMIN_FIRST_NAME=Admin
ADMIN_LAST_NAME=User
```

**Важно:** Замените `SECRET_KEY` и `ML_TOKEN` на реальные значения!

### 3. Запуск API через Docker Compose

```bash
# Запуск всех сервисов (API + PostgreSQL)
docker-compose up -d

# Просмотр логов
docker-compose logs -f api

# Остановка сервисов
docker-compose down

# Остановка с удалением данных БД
docker-compose down -v
```

API будет доступно по адресу: **http://localhost:8000**

Документация API (Swagger): **http://localhost:8000/docs**

### 4. Проверка работы API

```bash
# Проверка здоровья API
curl http://localhost:8000/docs

# Или откройте в браузере
open http://localhost:8000/docs
```

## 🧪 Запуск тестового UI

Тестовый UI позволяет протестировать функциональность API через веб-интерфейс.

### 1. Установка зависимостей

```bash
cd test-ui
npm install
```

### 2. Запуск тестового UI

```bash
# Запуск локального сервера
npm start

# Или с CORS поддержкой (если нужна)
npm run dev
```

Тестовый UI будет доступен по адресу: **http://localhost:3000**

### 3. Использование тестового UI

1. Откройте браузер и перейдите на http://localhost:3000
2. Выберите сценарий тестирования из списка
3. Нажмите "Запустить сценарий"
4. Следите за выполнением тестов в реальном времени

**Доступные сценарии:**
- **Ranking Scenario** - Тестирование ранжирования кандидатов по вакансии
- Другие сценарии (если добавлены)

## 🔧 Локальная разработка (без Docker)

Если вы хотите запустить API локально без Docker:

### 1. Установка зависимостей Python

```bash
# Установка Poetry (если еще не установлен)
pip install poetry

# Установка зависимостей проекта
poetry install
```

### 2. Настройка локальной базы данных PostgreSQL

Убедитесь, что PostgreSQL запущен локально и создайте базу данных:

```bash
createdb hr_db
```

Обновите `.env` файл:

```env
DB_HOST=localhost
DB_PORT=5432
```

### 3. Инициализация базы данных

```bash
# Активация виртуального окружения Poetry
poetry shell

# Инициализация БД (создание таблиц)
python -c "from api.core.database import init_db; import asyncio; asyncio.run(init_db())"
```

### 4. Запуск API локально

```bash
poetry shell
uvicorn api.app:app --host 0.0.0.0 --port 8000 --reload
```

## 📚 Структура проекта

```
hr-backend/
├── api/                    # Основной код API
│   ├── core/               # Настройки и утилиты
│   ├── models/             # SQLAlchemy модели
│   ├── repositories/       # Репозитории для работы с БД
│   ├── routes/             # API роуты (endpoints)
│   ├── schemas/            # Pydantic схемы
│   └── services/           # Бизнес-логика (ML ранжирование)
├── alembic/                # Миграции базы данных
├── test-ui/                 # Тестовый веб-интерфейс
│   ├── js/                 # JavaScript код
│   ├── css/                # Стили
│   └── index.html          # Главная страница
├── docker-compose.yml      # Docker Compose конфигурация
├── Dockerfile              # Docker образ для API
├── pyproject.toml          # Python зависимости (Poetry)
└── .env                    # Переменные окружения (не в git)
```

## 🔑 Основные эндпоинты API

- `POST /auth/register` - Регистрация пользователя
- `POST /auth/login` - Авторизация
- `GET /users/me` - Получить текущего пользователя
- `POST /resumes` - Создать резюме
- `POST /vacancies` - Создать вакансию (HR Manager)
- `POST /applications` - Откликнуться на вакансию (Candidate)
- `GET /applications/vacancy/{vacancy_id}` - Получить ранжированный список кандидатов (HR Manager)
- `GET /statistics` - Получить статистику (HR Manager/Admin)

Полная документация доступна по адресу: http://localhost:8000/docs

## 🎯 Особенности

- **ML-ранжирование**: Автоматическое ранжирование кандидатов с помощью Yandex DataSphere
- **Роли пользователей**: Candidate, HR Manager, Admin
- **Безопасность**: JWT токены, ограничение доступа к данным
- **Тесты**: Веб-интерфейс для тестирования API

## 🐛 Решение проблем

### API не запускается

1. Проверьте, что Docker запущен: `docker ps`
2. Проверьте логи: `docker-compose logs api`
3. Убедитесь, что порт 8000 свободен: `lsof -i :8000`

### База данных не подключается

1. Проверьте переменные окружения в `.env`
2. Убедитесь, что PostgreSQL контейнер запущен: `docker-compose ps`
3. Проверьте логи БД: `docker-compose logs db`

### ML API возвращает ошибки

1. Проверьте, что `ML_TOKEN` установлен в `.env`
2. Проверьте логи API на наличие ошибок ML API
3. Убедитесь, что ML API доступен и токен валиден

### Тестовый UI не работает

1. Убедитесь, что API запущен и доступен на http://localhost:8000
2. Проверьте консоль браузера на наличие ошибок CORS
3. Используйте `npm run dev` для запуска с CORS поддержкой

## 📝 Лицензия

MIT

## 👥 Авторы

Your Name <you@example.com>

