# 🚀 Quick Start: Гостевой тест

## Быстрый старт для разработки

### 1. Запуск приложения

```bash
cd frontend
npm run dev
```

### 2. Тестовая ссылка

Откройте в браузере:

```
http://localhost:5173/guest-test/test-token-abc123-def456
```

### 3. Прохождение флоу

#### Шаг 1: Контактные данные

```
Email: test@example.com
Phone: +7 (999) 123-45-67
```

Нажмите **"Проверить"** → автоматически перейдет к Шагу 2

#### Шаг 2: Резюме

**Вариант A: Импорт из HH**

Нажмите **"Импортировать из HH"** → данные автоматически заполнятся

**Вариант B: Ручное заполнение**

Заполните минимальные обязательные поля:
- Наименование позиции: "Frontend Developer"
- Email: (автоподставится из Шага 1)
- Телефон: (автоподставится из Шага 1)
- Добавьте хотя бы одно место работы

Нажмите **"Продолжить"** → автоматически перейдет к Шагу 3

#### Шаг 3: Тест

- Ответьте на все обязательные вопросы
- Заполните сопроводительное письмо (обязательно)
- Нажмите **"Отправить тест"**

✅ Появится модальное окно успеха!

## Mock API Ответы

По умолчанию все API запросы возвращают успех. Для тестирования ошибок:

### Редактирование mock ответов

Файл: `frontend/src/entities/guest-test/api/guestTestApi.ts`

```typescript
// Изменить на ошибку:
export const verifyContact = async (...) => {
  return {
    success: false,
    message: 'Email уже используется',
  };
};
```

## Просмотр состояния

### В DevTools

```javascript
// Получить текущее состояние
const state = JSON.parse(
  localStorage.getItem('guest_test_state_test-token-abc123-def456')
);
console.log(state);
```

### Очистить состояние

```javascript
localStorage.removeItem('guest_test_state_test-token-abc123-def456');
location.reload();
```

## Тестовые сценарии

### ✅ Happy Path

1. Заполнить контакты → успех
2. Импортировать из HH → успех
3. Пройти тест → успех → показать модальное окно

### ❌ Error Handling

1. **Невалидный токен**
   - URL: `/guest-test/short`
   - Ожидается: Страница ошибки "Недействительная ссылка"

2. **Пустые поля**
   - Попробуйте отправить форму без заполнения
   - Ожидается: Красные сообщения об ошибках

3. **Навигация по шагам**
   - Попытка кликнуть на заблокированный шаг
   - Ожидается: Ничего не происходит

### 🔄 Сохранение состояния

1. Заполните Шаг 1 и 2
2. Обновите страницу (F5)
3. Ожидается: Данные сохранены, вы на текущем шаге

### ⚠️ Предупреждение перед уходом

1. Заполните хотя бы один шаг
2. Попытайтесь закрыть вкладку
3. Ожидается: Браузер покажет нативное предупреждение

## Структура тестовых данных

### Импорт из HH (Mock)

```json
{
  "positionTitle": "Frontend Developer",
  "salary": {
    "mode": "gross",
    "from": 150000,
    "to": 200000,
    "currency": "RUB"
  },
  "employmentType": "full-time",
  "phone": "+7 (999) 123-45-67",
  "email": "john.doe@example.com",
  "about": "Опытный фронтенд-разработчик...",
  "citizenship": "Российская Федерация",
  "education": {
    "level": "bachelor",
    "institution": "МГУ имени М.В. Ломоносова",
    "faculty": "Факультет вычислительной математики и кибернетики",
    "specialization": "Прикладная математика и информатика",
    "graduationYear": 2018
  },
  "skills": ["React", "TypeScript", "JavaScript", "Node.js"],
  "languages": [
    { "id": "lang-1", "languageId": "1", "proficiency": "advanced" },
    { "id": "lang-2", "languageId": "2", "proficiency": "intermediate" }
  ],
  "experiences": [
    {
      "id": "exp-1",
      "companyName": "Tech Company LLC",
      "position": "Senior Frontend Developer",
      "city": "Москва",
      "startDate": "2021-03",
      "endDate": "",
      "isCurrentJob": true,
      "description": "Разработка веб-приложения..."
    }
  ]
}
```

## Интеграция с Backend

### 1. Генерация токена (Python example)

```python
import uuid
from datetime import datetime, timedelta

# Создать токен
token = str(uuid.uuid4())
vacancy_id = 123
expires_at = datetime.utcnow() + timedelta(days=7)

# Сохранить в БД
db.guest_tokens.insert({
    'token': token,
    'vacancy_id': vacancy_id,
    'created_at': datetime.utcnow(),
    'expires_at': expires_at,
    'used': False
})

# Сгенерировать ссылку
link = f"https://yourapp.com/guest-test/{token}"
```

### 2. Endpoint валидации

```python
@app.get('/api/guest/validate-token')
def validate_token(token: str):
    record = db.guest_tokens.find_one({'token': token})
    
    if not record:
        return {'valid': False}
    
    if record['expires_at'] < datetime.utcnow():
        return {'valid': False}
    
    if record['used']:
        return {'valid': False}
    
    return {
        'valid': True,
        'vacancyId': str(record['vacancy_id'])
    }
```

### 3. Endpoint отправки теста

```python
@app.post('/api/guest/submit-test')
def submit_test(data: dict):
    token = data['token']
    answers = data['answers']
    cover_letter = data['coverLetter']
    
    # Проверить токен
    record = db.guest_tokens.find_one({'token': token})
    if not record or record['used']:
        return {'success': False, 'message': 'Invalid token'}
    
    # Создать заявку
    application_id = db.applications.insert({
        'vacancy_id': record['vacancy_id'],
        'email': data.get('email'),  # Из resume
        'phone': data.get('phone'),  # Из resume
        'answers': answers,
        'cover_letter': cover_letter,
        'created_at': datetime.utcnow(),
        'status': 'pending'
    })
    
    # Пометить токен как использованный
    db.guest_tokens.update_one(
        {'token': token},
        {'$set': {'used': True}}
    )
    
    return {
        'success': True,
        'applicationId': str(application_id)
    }
```

## Troubleshooting

### Проблема: Страница зависла на "Проверка ссылки..."

**Решение**: Проверьте, что токен в URL содержит минимум 10 символов

### Проблема: Данные не сохраняются

**Решение**: Проверьте localStorage в DevTools → Application → Local Storage

### Проблема: "Cannot read properties of undefined"

**Решение**: Убедитесь, что вакансия с `vacancyId=1` существует и имеет `test_data`

### Проблема: Компоненты не импортируются

**Решение**: Проверьте пути импорта, выполните `npm install`

## Дополнительные возможности

### Кастомизация delay для mock API

```typescript
// В guestTestApi.ts
const MOCK_DELAY = 2000; // 2 секунды для медленного интернета
```

### Добавление новых полей в резюме

1. Обновите тип `ResumeData` в `types.ts`
2. Добавьте поле в форму в `ResumeBuilderStep.tsx`
3. Обновите mock данные импорта в `guestTestApi.ts`

### Добавление валидации

```typescript
// В ContactVerificationStep.tsx
const validatePhone = (value: string): boolean => {
  const phoneRegex = /^\+7\s?\(?\d{3}\)?\s?\d{3}-?\d{2}-?\d{2}$/;
  if (!phoneRegex.test(value)) {
    setErrors(prev => ({ ...prev, phone: 'Формат: +7 (999) 123-45-67' }));
    return false;
  }
  return true;
};
```

## Готовые тестовые данные

Скопируйте и используйте для быстрого тестирования:

```
Email: test.candidate@example.com
Phone: +7 (999) 123-45-67
Position: Frontend React Developer
Salary: 150000 - 200000 RUB (gross)
Employment: full-time
About: Опытный разработчик с 5 годами работы в React и TypeScript
Citizenship: Российская Федерация

Education:
- Level: bachelor
- Institution: МГУ
- Graduation: 2018

Skills: React, TypeScript, JavaScript, Node.js, Git

Experience #1:
- Company: Tech Startup Inc
- Position: Senior Frontend Dev
- City: Москва
- Period: 2021-03 - present
- Current: Yes
- Description: Разработка SPA приложения
```

