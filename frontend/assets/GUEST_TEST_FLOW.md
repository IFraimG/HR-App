# Гостевой флоу прохождения теста

## 📋 Описание

Гостевой флоу позволяет пользователям проходить тест по вакансии без регистрации в системе. Пользователь получает специальную ссылку с токеном и проходит три шага: проверка контактов, заполнение резюме и прохождение теста.

## 🔗 Структура URL

```
/guest-test/:token
```

Пример:
```
http://localhost:5173/guest-test/abc123-def456-ghi789
```

## 🏗️ Архитектура

### Управление состоянием

Используется **Zustand store** (`guestTestStore`) с автоматической синхронизацией в `localStorage`:

- **Ключ**: `guest_test_state_${token}`
- **Очистка**: После успешной отправки теста или при закрытии модального окна успеха
- **Автосохранение**: При каждом изменении данных

### FSM (Finite State Machine) шагов

```
LOCKED → ACTIVE → COMPLETED
```

- **LOCKED**: Шаг заблокирован, недоступен для перехода
- **ACTIVE**: Шаг активен, пользователь может его заполнять
- **COMPLETED**: Шаг завершен, следующий шаг разблокирован

### Последовательность шагов

1. **Contact** (Контактные данные)
   - Email
   - Номер телефона
   - Валидация формата (soft check)

2. **Resume** (Резюме)
   - Импорт из HH.ru (опционально)
   - Ручное заполнение всех полей резюме
   - Автосохранение при каждом изменении

3. **Test** (Тест)
   - Вопросы из `test_data` вакансии
   - Сопроводительное письмо (обязательно)
   - Валидация ответов

## 📁 Структура файлов

```
frontend/src/
├── entities/
│   └── guest-test/
│       ├── types.ts                    # TypeScript типы
│       ├── index.ts                    # Экспорты
│       ├── store/
│       │   └── guestTestStore.ts       # Zustand store
│       └── api/
│           └── guestTestApi.ts         # Mock API endpoints
│
└── pages/
    └── guest/
        ├── GuestTestPage.tsx           # Главная страница-контейнер
        ├── index.ts                    # Экспорты
        └── steps/
            ├── ContactVerificationStep.tsx  # Шаг 1
            ├── ResumeBuilderStep.tsx       # Шаг 2
            ├── TestStep.tsx                # Шаг 3
            └── index.ts                    # Экспорты
```

## 🔌 API Endpoints (Mock)

### 1. Валидация токена

```typescript
GET /api/guest/validate-token
Request: { token: string }
Response: { valid: boolean, vacancyId?: string }
```

### 2. Проверка контактов

```typescript
POST /api/guest/verify-contact
Request: { token: string, email: string, phone: string }
Response: { success: boolean, message?: string }
```

### 3. Импорт из HH.ru

```typescript
POST /api/guest/import-hh
Request: { token: string, hhAuthCode?: string }
Response: { success: boolean, resumeData?: ResumeData, error?: string }
```

### 4. Сохранение резюме

```typescript
POST /api/guest/save-resume
Request: { token: string, resumeData: ResumeData }
Response: { success: boolean, message?: string }
```

### 5. Отправка теста

```typescript
POST /api/guest/submit-test
Request: { token: string, answers: Record<string, any>, coverLetter: string }
Response: { success: boolean, applicationId?: string, message?: string }
```

## 🎨 UI/UX особенности

### Индикатор прогресса

Визуальный степпер с тремя шагами:
- Зеленая галочка для завершенных шагов
- Синий цвет для активного шага
- Серый цвет для заблокированных шагов

### Автосохранение

- Данные сохраняются автоматически при каждом изменении
- Индикатор: "✓ Ваш прогресс автоматически сохраняется"

### Предупреждение перед уходом

- При попытке закрыть страницу с несохраненными данными показывается нативное предупреждение браузера
- Отключается после успешной отправки теста

### Модальное окно успеха

После успешной отправки теста:
- Сообщение о успешной отправке
- Кнопка "Зарегистрироваться" (редирект на `/register`)
- Кнопка "Закрыть" (очистка состояния)

## 🔐 Security considerations (MVP)

**Текущая реализация (MVP):**
- Opaque token (UUID)
- Валидация токена только на стороне сервера
- Без TTL проверки на фронтенде
- Без rate limiting
- Без CAPTCHA

**Future iterations:**
- JWT токены с подписью
- TTL проверка на фронтенде
- Rate limiting
- CAPTCHA на шаге 1
- GDPR согласие

## 🚀 Использование

### 1. Генерация ссылки (Backend)

Backend должен генерировать UUID токен и привязывать его к вакансии:

```python
import uuid

token = str(uuid.uuid4())
vacancy_id = 123

# Сохранить в БД: token -> vacancy_id, created_at, expires_at
# Отправить ссылку кандидату: https://app.com/guest-test/{token}
```

### 2. Тестирование флоу

Для локального тестирования:

```bash
# Запустите dev server
npm run dev

# Откройте в браузере
http://localhost:5173/guest-test/test-token-12345
```

Mock API автоматически вернет `vacancyId = 1` для любого токена длиной >= 10 символов.

### 3. Интеграция с реальным API

Замените mock функции в `frontend/src/entities/guest-test/api/guestTestApi.ts` на реальные HTTP запросы:

```typescript
import { api } from '@shared/config/api';

export const verifyContact = async (token: string, data: ContactData) => {
  const response = await api.post('/api/guest/verify-contact', { token, ...data });
  return response.data;
};
```

## 📊 Состояние Store

```typescript
{
  token: "abc123-def456",
  vacancyId: "1",
  currentStep: "resume",
  steps: {
    contact: {
      status: "completed",
      data: { email: "user@email.com", phone: "+7999..." },
      error: undefined
    },
    resume: {
      status: "active",
      data: { positionTitle: "Frontend Dev", ... },
      error: undefined
    },
    test: {
      status: "locked",
      data: null,
      error: undefined
    }
  },
  lastSaved: "2024-12-24T10:30:00.000Z",
  isSubmitting: false
}
```

## 🐛 Отладка

### Просмотр состояния в localStorage

```javascript
// В DevTools Console
const token = 'your-token-here';
const state = JSON.parse(localStorage.getItem(`guest_test_state_${token}`));
console.log(state);
```

### Очистка состояния

```javascript
// В DevTools Console
const token = 'your-token-here';
localStorage.removeItem(`guest_test_state_${token}`);
```

### Симуляция ошибок

В `guestTestApi.ts` раскомментируйте секции с ошибками:

```typescript
// Simulate error
return {
  success: false,
  message: 'Test error message',
};
```

## ✅ Checklist для интеграции

- [ ] Backend генерирует UUID токены
- [ ] Backend сохраняет связь token → vacancy_id
- [ ] Реализованы все API endpoints
- [ ] Добавлена валидация токенов (TTL, signature)
- [ ] Настроена отправка email с ссылкой кандидату
- [ ] Добавлен rate limiting
- [ ] Данные гостей связываются с аккаунтом при регистрации (опционально)
- [ ] Настроена аналитика событий (step completed, test submitted)

## 📝 Примечания

- Все данные временные и привязаны к токену сессии
- После успешной отправки теста данные остаются в localStorage до явной очистки
- Импорт из HH.ru требует OAuth интеграции (для production)
- Для production рекомендуется добавить CAPTCHA на шаге 1

