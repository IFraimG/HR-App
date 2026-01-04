# 🔗 Публичная ссылка на гостевой тест

## Концепция

**Одна ссылка для всех кандидатов** - без персональных токенов.

Идентификация кандидата происходит по email + phone из шага 1.

## 📍 URL Structure

```
/guest-test/:vacancyId
```

### Примеры

```
http://localhost:5173/guest-test/1    → Тест для вакансии ID=1
http://localhost:5173/guest-test/42   → Тест для вакансии ID=42
http://localhost:5173/guest-test/123  → Тест для вакансии ID=123
```

## 🚀 Как использовать

### 1. Локальное тестирование

```bash
cd frontend
npm run dev

# Откройте в браузере:
http://localhost:5173/guest-test/1
```

### 2. Production: Генерация ссылки

HR менеджер открывает вакансию и копирует публичную ссылку:

```typescript
// На странице вакансии
const publicTestLink = `${window.location.origin}/guest-test/${vacancy.id}`;

// Показать в UI:
<div className="p-4 bg-blue-50 rounded-lg">
  <p className="text-sm font-medium mb-2">Публичная ссылка на тест:</p>
  <div className="flex gap-2">
    <input 
      readOnly 
      value={publicTestLink}
      className="flex-1 px-3 py-2 border rounded"
    />
    <Button onClick={() => {
      navigator.clipboard.writeText(publicTestLink);
      alert('Ссылка скопирована!');
    }}>
      Копировать
    </Button>
  </div>
  <p className="text-xs text-gray-600 mt-2">
    Поделитесь этой ссылкой с кандидатами
  </p>
</div>
```

### 3. Распространение ссылки

HR может поделиться ссылкой любым способом:

✅ **Email рассылка** (массовая или персональная)
```
Уважаемые кандидаты!
Приглашаем вас пройти тест по вакансии "Frontend Developer":
👉 https://app.com/guest-test/123
```

✅ **Публикация в соц. сетях**
```
📢 Ищем Frontend Developer!
Пройдите тест: https://app.com/guest-test/123
```

✅ **Объявление на сайте**
```html
<a href="https://app.com/guest-test/123">
  Откликнуться на вакансию
</a>
```

✅ **QR-код на печатных материалах**
```typescript
import QRCode from 'qrcode';
const qr = await QRCode.toDataURL('https://app.com/guest-test/123');
```

✅ **Мессенджеры** (Telegram, WhatsApp, etc.)

## 🔐 Backend: Проверка дубликатов

Поскольку ссылка публичная, **backend должен проверять** повторные отклики:

```python
@app.post('/api/guest/submit-test')
def submit_test(data: dict):
    vacancy_id = data['vacancyId']
    email = data['email']  # из resume
    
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
    application_id = db.applications.insert({
        'vacancy_id': vacancy_id,
        'email': email,
        'phone': data['phone'],
        'resume': data['resume'],
        'test_answers': data['answers'],
        'cover_letter': data['coverLetter'],
        'created_at': datetime.utcnow(),
        'status': 'pending'
    })
    
    return {
        'success': True,
        'applicationId': str(application_id)
    }
```

## 📊 localStorage Scoping

Данные сохраняются с ключом по vacancyId:

```typescript
// Ключ в localStorage:
guest_test_state_vacancy_1
guest_test_state_vacancy_42
guest_test_state_vacancy_123
```

Это позволяет:
- ✅ Пройти тест для разных вакансий
- ✅ Вернуться к незавершенному тесту
- ✅ Изолировать данные по вакансиям

## 🎨 UI для менеджера

Добавьте на страницу вакансии:

```typescript
// В ManagerVacancyDetailsPage.tsx

const ShareTestLinkSection = ({ vacancyId }: { vacancyId: string }) => {
  const publicLink = `${window.location.origin}/guest-test/${vacancyId}`;
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(publicLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Публичная ссылка на тест</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600 mb-4">
          Поделитесь этой ссылкой с кандидатами для прохождения теста без регистрации
        </p>
        
        <div className="flex gap-2 mb-4">
          <input
            readOnly
            value={publicLink}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
            onClick={(e) => e.currentTarget.select()}
          />
          <Button onClick={handleCopy}>
            {copied ? '✓ Скопировано' : 'Копировать'}
          </Button>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const subject = encodeURIComponent('Приглашение на тест');
              const body = encodeURIComponent(
                `Здравствуйте!\n\nПриглашаем вас пройти тест:\n${publicLink}`
              );
              window.open(`mailto:?subject=${subject}&body=${body}`);
            }}
          >
            📧 Отправить Email
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const text = encodeURIComponent(`Пройдите тест: ${publicLink}`);
              window.open(`https://t.me/share/url?url=${publicLink}&text=${text}`);
            }}
          >
            ✈️ Telegram
          </Button>
          
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const text = encodeURIComponent(`Пройдите тест: ${publicLink}`);
              window.open(`https://wa.me/?text=${text}`);
            }}
          >
            💬 WhatsApp
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
```

## ⚠️ Соображения безопасности

### Риски публичной ссылки

❌ **Спам**: Любой может пройти тест неограниченное количество раз  
✅ **Решение**: Backend проверяет дубликаты по email

❌ **Боты**: Автоматизированное прохождение тестов  
✅ **Решение**: Добавить CAPTCHA (опционально)

❌ **Утечка ответов**: Кандидаты могут делиться ответами  
✅ **Решение**: Рандомизация вопросов, пул вопросов (future)

### Рекомендации

1. **Rate limiting** - ограничение по IP
   ```python
   @limiter.limit("5 per hour")
   @app.post('/api/guest/submit-test')
   ```

2. **Email verification** - подтверждение email перед тестом
   ```python
   # Отправить OTP на email
   # Кандидат вводит код перед шагом 2
   ```

3. **Honeypot поля** - защита от ботов
   ```typescript
   // Скрытое поле в форме
   <input type="text" name="honeypot" style={{ display: 'none' }} />
   // Backend отклоняет если заполнено
   ```

4. **Временные окна** - ограничить доступ
   ```python
   if vacancy.test_available_until < datetime.utcnow():
       return {'success': False, 'message': 'Тест больше не доступен'}
   ```

## 📈 Аналитика

Отслеживайте метрики:

```typescript
// При открытии ссылки
trackEvent('guest_test_opened', { vacancyId });

// При завершении шагов
trackEvent('guest_test_step_completed', { vacancyId, step: 'contact' });

// При отправке теста
trackEvent('guest_test_submitted', { vacancyId });

// Метрики:
// - Conversion rate (открытий → отправок)
// - Time to complete
// - Drop-off по шагам
```

## 🔄 Сравнение подходов

### Персональные токены (было)
```
✅ Контроль кому отправлено
✅ Ограничение использования
✅ Отслеживание конкретных кандидатов
❌ Сложность генерации
❌ Нужна email рассылка
```

### Публичная ссылка (стало)
```
✅ Простота использования
✅ Широкое распространение
✅ Меньше backend логики
❌ Меньше контроля
❌ Риск спама
```

## 🎯 Use Cases

### 1. Массовый набор
Публикация на job boards, соц. сетях для максимального охвата

### 2. Конференции/Meetups
QR-код на стенде для быстрого отклика

### 3. Email рассылки
Одна ссылка для всех получателей

### 4. Внутренний реферал
Сотрудники делятся ссылкой с знакомыми

## 📝 Пример интеграции

```typescript
// В VacancyCard компоненте добавить:
<div className="mt-4">
  <Button
    variant="outline"
    onClick={() => {
      const link = `${window.location.origin}/guest-test/${vacancy.id}`;
      navigator.clipboard.writeText(link);
      toast.success('Ссылка на тест скопирована!');
    }}
  >
    📋 Скопировать ссылку на тест
  </Button>
</div>
```

## ✅ Готово!

Теперь ссылка работает так:

1. **HR создает вакансию** → автоматически доступна по `/guest-test/{id}`
2. **HR копирует ссылку** → делится с кандидатами
3. **Кандидат проходит тест** → данные сохраняются
4. **Backend проверяет дубликаты** → предотвращает повторные отклики

**Простота + Масштабируемость!** 🚀

