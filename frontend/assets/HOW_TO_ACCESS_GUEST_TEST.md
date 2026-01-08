# 🎯 Как попасть в гостевой тест

## Простой ответ

### Локально (для разработки)

```bash
# 1. Запустить dev server
cd frontend
npm run dev

# 2. Открыть в браузере
http://localhost:5173/guest-test/1
```

### Production

```
https://yourapp.com/guest-test/{vacancyId}
```

Где `{vacancyId}` - это ID вакансии из базы данных.

## 📋 Примеры ссылок

```
Вакансия ID=1:   /guest-test/1
Вакансия ID=42:  /guest-test/42
Вакансия ID=123: /guest-test/123
```

## 🔗 Как HR получает ссылку

### Вариант 1: Скопировать вручную

```
1. Открыть вакансию с ID=5
2. Скопировать: https://app.com/guest-test/5
3. Отправить кандидатам
```

### Вариант 2: Кнопка "Копировать ссылку" (рекомендуется)

Добавьте на страницу вакансии:

```typescript
<Button onClick={() => {
  const link = `${window.location.origin}/guest-test/${vacancyId}`;
  navigator.clipboard.writeText(link);
  alert('Ссылка скопирована!');
}}>
  📋 Скопировать ссылку на тест
</Button>
```

## 📧 Как поделиться ссылкой

### Email
```
Здравствуйте!
Приглашаем вас пройти тест по вакансии "Frontend Developer":
👉 https://app.com/guest-test/123
```

### Telegram
```
Открыта вакансия Frontend Developer!
Пройти тест: https://app.com/guest-test/123
```

### Объявление на сайте
```html
<a href="/guest-test/123">Откликнуться</a>
```

## ⚙️ Технические детали

**URL параметр:** `:vacancyId` (число)  
**localStorage ключ:** `guest_test_state_vacancy_{id}`  
**Без аутентификации:** Да  
**Доступно всем:** Да  

## ✅ Checklist для тестирования

- [ ] Dev server запущен
- [ ] Открыт браузер
- [ ] Вставлена ссылка: `http://localhost:5173/guest-test/1`
- [ ] Вакансия с ID=1 существует в БД
- [ ] Вакансия имеет `test_data` с вопросами

## 🐛 Troubleshooting

**Проблема:** "Для этой вакансии не назначен тест"  
**Решение:** Убедитесь что вакансия имеет `test_data` в БД

**Проблема:** "Ошибка загрузки"  
**Решение:** Проверьте что вакансия существует

**Проблема:** 404 Not Found  
**Решение:** Проверьте URL: должно быть `/guest-test/{число}`

## 🚀 Ready to use!

```
http://localhost:5173/guest-test/1
```

**Одна ссылка = все кандидаты!**

