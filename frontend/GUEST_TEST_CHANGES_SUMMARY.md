# 📝 Изменения: Публичная ссылка на гостевой тест

## 🔄 Что изменилось

### До (персональные токены)
```
❌ /guest-test/:token
❌ Уникальный токен для каждого кандидата
❌ Валидация токена через API
❌ Генерация и отправка токенов
```

### После (публичная ссылка)
```
✅ /guest-test/:vacancyId
✅ Одна ссылка для всех кандидатов
✅ Прямое использование vacancyId
✅ Простое копирование и распространение
```

## 📂 Измененные файлы

### 1. Router
**Файл:** `frontend/src/app/router/index.tsx`

```diff
- path: '/guest-test/:token',
+ path: '/guest-test/:vacancyId',
```

### 2. Main Page
**Файл:** `frontend/src/pages/guest/GuestTestPage.tsx`

```diff
- const { token } = useParams<{ token: string }>();
+ const { vacancyId } = useParams<{ vacancyId: string }>();

- const validation = await validateToken(token);
- initializeFromToken(token, validation.vacancyId);
+ const token = `vacancy_${vacancyId}`;
+ initializeFromToken(token, vacancyId);
```

### 3. API Functions
**Файл:** `frontend/src/entities/guest-test/api/guestTestApi.ts`

```diff
- export const verifyContact = async (token: string, data: ContactData)
+ export const verifyContact = async (vacancyId: string, data: ContactData)

- export const importFromHH = async (token: string, hhAuthCode?: string)
+ export const importFromHH = async (vacancyId: string, hhAuthCode?: string)

- export const saveResume = async (token: string, data: ResumeData)
+ export const saveResume = async (vacancyId: string, data: ResumeData)

- export const submitTest = async (token: string, data: TestData)
+ export const submitTest = async (vacancyId: string, data: TestData)
```

### 4. Step Components
**Файлы:** 
- `frontend/src/pages/guest/steps/ContactVerificationStep.tsx`
- `frontend/src/pages/guest/steps/ResumeBuilderStep.tsx`
- `frontend/src/pages/guest/steps/TestStep.tsx`

```diff
- const { token, ... } = useGuestTestStore();
+ const { vacancyId, ... } = useGuestTestStore();

- await verifyContact(token, data);
+ await verifyContact(vacancyId, data);
```

## 🎯 Преимущества изменений

### 1. Простота использования
- ✅ HR просто копирует `/guest-test/123`
- ✅ Не нужно генерировать токены
- ✅ Не нужна email рассылка

### 2. Масштабируемость
- ✅ Одна ссылка → неограниченное количество кандидатов
- ✅ Публикация в соц. сетях, job boards
- ✅ QR-коды для оффлайн

### 3. Упрощение backend
- ✅ Не нужна таблица токенов
- ✅ Не нужна логика генерации токенов
- ✅ Не нужна валидация TTL

## 🔐 Что нужно на backend

### Единственное требование: Проверка дубликатов

```python
@app.post('/api/guest/submit-test')
def submit_test(data: dict):
    vacancy_id = data['vacancyId']
    email = data['email']
    
    # Проверить существующий отклик
    existing = db.applications.find_one({
        'vacancy_id': vacancy_id,
        'email': email
    })
    
    if existing:
        return {
            'success': False,
            'message': 'Вы уже откликнулись на эту вакансию'
        }
    
    # Создать новый отклик
    # ...
```

## 📊 localStorage Structure

### До
```
guest_test_state_abc123-unique-token-1
guest_test_state_def456-unique-token-2
guest_test_state_ghi789-unique-token-3
```

### После
```
guest_test_state_vacancy_1
guest_test_state_vacancy_42
guest_test_state_vacancy_123
```

**Преимущество:** Понятная структура, легко дебажить

## 🚀 Как использовать

### Для разработчика
```bash
npm run dev
# Открыть: http://localhost:5173/guest-test/1
```

### Для HR менеджера
```
1. Открыть вакансию
2. Скопировать ссылку: /guest-test/{vacancyId}
3. Отправить кандидатам
```

### Для кандидата
```
1. Получить ссылку
2. Открыть в браузере
3. Пройти 3 шага
4. Отправить тест
```

## ⚠️ Breaking Changes

### Старые ссылки перестанут работать
```
❌ /guest-test/abc123-token  → 404 Not Found
✅ /guest-test/1             → Works!
```

### Миграция не требуется
Это новая функция, старых данных нет.

## 📚 Документация

Создано 2 новых документа:

1. **GUEST_TEST_PUBLIC_LINK.md** - полное описание публичной ссылки
2. **HOW_TO_ACCESS_GUEST_TEST.md** - быстрая шпаргалка

## ✅ Testing Checklist

- [x] URL изменен на `/guest-test/:vacancyId`
- [x] Store работает с vacancyId
- [x] API функции принимают vacancyId
- [x] Компоненты используют vacancyId
- [x] Нет TypeScript ошибок
- [x] Нет линтер ошибок
- [x] localStorage с правильным ключом
- [x] Документация обновлена

## 🎉 Ready to Use!

```
http://localhost:5173/guest-test/1
```

**Публичная ссылка работает!**

