# 🏗️ Архитектура гостевого флоу

## Диаграмма компонентов

```
┌─────────────────────────────────────────────────────────────┐
│                     GuestTestPage                           │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Progress Stepper                        │  │
│  │  ○ Contact  →  ○ Resume  →  ○ Test                  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         Current Step Component                       │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │  ContactVerificationStep                       │  │  │
│  │  │  ├─ Email Input                                │  │  │
│  │  │  ├─ Phone Input                                │  │  │
│  │  │  └─ [Проверить] Button                        │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  │                       OR                              │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │  ResumeBuilderStep                            │  │  │
│  │  │  ├─ [Импорт из HH] Button                     │  │  │
│  │  │  ├─ Position Card                              │  │  │
│  │  │  ├─ Contacts Card                              │  │  │
│  │  │  ├─ Education Card                             │  │  │
│  │  │  ├─ Skills Card                                │  │  │
│  │  │  ├─ Experience Cards (dynamic)                 │  │  │
│  │  │  └─ [Назад] [Продолжить] Buttons              │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  │                       OR                              │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │  TestStep                                      │  │  │
│  │  │  ├─ TestQuestion Components (dynamic)         │  │  │
│  │  │  ├─ Cover Letter Textarea                     │  │  │
│  │  │  └─ [Назад] [Отправить] Buttons               │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │      ✓ Ваш прогресс автоматически сохраняется       │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   Success Modal                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  ✓ Спасибо за отклик!                               │  │
│  │  Тест успешно отправлен!                            │  │
│  │                                                       │  │
│  │  [Закрыть]  [Зарегистрироваться]                    │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Диаграмма состояний (FSM)

```
┌─────────────────────────────────────────────────────────────┐
│                      Step States                             │
└─────────────────────────────────────────────────────────────┘

  CONTACT                RESUME                 TEST
┌──────────┐          ┌──────────┐          ┌──────────┐
│  ACTIVE  │          │  LOCKED  │          │  LOCKED  │
└────┬─────┘          └──────────┘          └──────────┘
     │
     │ verifyContact()
     │ success
     ▼
┌──────────┐          ┌──────────┐          ┌──────────┐
│COMPLETED │    →     │  ACTIVE  │          │  LOCKED  │
└──────────┘          └────┬─────┘          └──────────┘
                           │
                           │ saveResume()
                           │ success
                           ▼
┌──────────┐          ┌──────────┐          ┌──────────┐
│COMPLETED │          │COMPLETED │    →     │  ACTIVE  │
└──────────┘          └──────────┘          └────┬─────┘
                                                  │
                                                  │ submitTest()
                                                  │ success
                                                  ▼
┌──────────┐          ┌──────────┐          ┌──────────┐
│COMPLETED │          │COMPLETED │          │COMPLETED │
└──────────┘          └──────────┘          └──────────┘

                                                  │
                                                  ▼
                                          Show Success Modal
                                          Clear localStorage
```

## Диаграмма потока данных

```
┌──────────────┐
│   Browser    │
│  (URL token) │
└──────┬───────┘
       │
       │ 1. validateToken(token)
       ▼
┌──────────────┐      ┌─────────────────┐
│  Mock API    │ ←───→│  Backend API    │ (Future)
└──────┬───────┘      └─────────────────┘
       │
       │ 2. { valid: true, vacancyId: '1' }
       ▼
┌──────────────────────────────────────────┐
│         guestTestStore (Zustand)         │
│  ┌────────────────────────────────────┐  │
│  │  token: 'abc123'                   │  │
│  │  vacancyId: '1'                    │  │
│  │  currentStep: 'contact'            │  │
│  │  steps: {                          │  │
│  │    contact: { status: 'active' }   │  │
│  │    resume: { status: 'locked' }    │  │
│  │    test: { status: 'locked' }      │  │
│  │  }                                  │  │
│  └────────────────────────────────────┘  │
└───────────────┬──────────────────────────┘
                │
                │ 3. Auto-sync
                ▼
┌────────────────────────────────────────┐
│         localStorage                    │
│  Key: guest_test_state_abc123          │
│  Value: JSON.stringify(state)          │
└────────────────────────────────────────┘

User fills form → updateContactData() → saveToLocalStorage()
                    ↓
              completeStep('contact')
                    ↓
              Unlock 'resume' step
                    ↓
              goToStep('resume')
```

## Диаграмма взаимодействия компонентов

```
┌────────────────────────────────────────────────────────────┐
│                     Layer: Pages                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  GuestTestPage                                       │  │
│  │    ├─ ContactVerificationStep                       │  │
│  │    ├─ ResumeBuilderStep                             │  │
│  │    └─ TestStep                                       │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
                           │
                           │ uses
                           ▼
┌────────────────────────────────────────────────────────────┐
│                   Layer: Entities                           │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  guest-test                                          │  │
│  │    ├─ types.ts (TypeScript definitions)             │  │
│  │    ├─ guestTestStore (Zustand)                      │  │
│  │    └─ guestTestApi (Mock API)                       │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  vacancy (existing)                                  │  │
│  │    ├─ useVacancy()                                   │  │
│  │    └─ useVacancyLanguages()                          │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  test (existing)                                     │  │
│  │    ├─ transformTestDataQuestions()                  │  │
│  │    └─ Answer types                                   │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  resume (existing)                                   │  │
│  │    └─ Resume types                                   │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
                           │
                           │ uses
                           ▼
┌────────────────────────────────────────────────────────────┐
│                   Layer: Widgets                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  TestQuestion (existing)                             │  │
│  │  SkillsSelector (existing)                           │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
                           │
                           │ uses
                           ▼
┌────────────────────────────────────────────────────────────┐
│                   Layer: Shared                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  UI Components:                                      │  │
│  │    ├─ Card, Button, Input, Textarea                 │  │
│  │    ├─ Select, Checkbox, Modal                       │  │
│  │    └─ ... other shared components                   │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Utils:                                              │  │
│  │    └─ cn() (className helper)                       │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
```

## Диаграмма последовательности действий

```
User         Browser        GuestTestPage    Store         LocalStorage    API
  │              │                │            │                │           │
  │─────────────►│                │            │                │           │
  │ Open URL     │                │            │                │           │
  │              │                │            │                │           │
  │              │────────────────►│            │                │           │
  │              │ Render          │            │                │           │
  │              │                │            │                │           │
  │              │                │────────────┼────────────────┼──────────►│
  │              │                │ validateToken(token)        │           │
  │              │                │            │                │           │
  │              │                │◄───────────┼────────────────┼───────────│
  │              │                │ { valid: true, vacancyId }  │           │
  │              │                │            │                │           │
  │              │                │────────────►│                │           │
  │              │                │ initializeFromToken()       │           │
  │              │                │            │                │           │
  │              │                │            │────────────────►│           │
  │              │                │            │ Load state     │           │
  │              │                │            │                │           │
  │              │◄───────────────│            │                │           │
  │              │ Show Contact   │            │                │           │
  │              │ Step           │            │                │           │
  │              │                │            │                │           │
  │──────────────►│                │            │                │           │
  │ Fill form    │                │            │                │           │
  │              │                │            │                │           │
  │──────────────►│                │            │                │           │
  │ Click        │────────────────►│            │                │           │
  │ [Проверить]  │ handleSubmit() │            │                │           │
  │              │                │────────────┼────────────────┼──────────►│
  │              │                │ verifyContact()             │           │
  │              │                │            │                │           │
  │              │                │◄───────────┼────────────────┼───────────│
  │              │                │ { success: true }           │           │
  │              │                │            │                │           │
  │              │                │────────────►│                │           │
  │              │                │ updateContactData()         │           │
  │              │                │            │                │           │
  │              │                │────────────►│                │           │
  │              │                │ completeStep('contact')     │           │
  │              │                │            │                │           │
  │              │                │            │────────────────►│           │
  │              │                │            │ Save state     │           │
  │              │                │            │                │           │
  │              │◄───────────────│            │                │           │
  │              │ Show Resume    │            │                │           │
  │              │ Step           │            │                │           │
  │              │                │            │                │           │
  │ ... repeat for Resume and Test steps ...                   │           │
  │              │                │            │                │           │
  │──────────────►│                │            │                │           │
  │ Click        │────────────────►│            │                │           │
  │ [Отправить]  │ handleSubmit() │────────────┼────────────────┼──────────►│
  │              │                │ submitTest()                │           │
  │              │                │            │                │           │
  │              │                │◄───────────┼────────────────┼───────────│
  │              │                │ { success: true }           │           │
  │              │                │            │                │           │
  │              │                │────────────►│                │           │
  │              │                │ completeStep('test')        │           │
  │              │                │            │                │           │
  │              │◄───────────────│            │                │           │
  │              │ Show Success   │            │                │           │
  │              │ Modal          │            │                │           │
  │              │                │            │                │           │
  │──────────────►│                │            │                │           │
  │ Click Close  │────────────────►│            │                │           │
  │              │                │────────────►│                │           │
  │              │                │ clearState()│                │           │
  │              │                │            │────────────────►│           │
  │              │                │            │ Remove state   │           │
  │              │                │            │                │           │
  │              │◄───────────────│            │                │           │
  │              │ Navigate to /  │            │                │           │
  │              │                │            │                │           │
```

## Ключевые решения архитектуры

### 1. State Management: Zustand

**Почему Zustand?**
- ✅ Легковесный (в проекте уже используется для `authStore`)
- ✅ Простой API без boilerplate
- ✅ TypeScript support из коробки
- ✅ Хорошо работает вне React (для localStorage sync)

**Альтернативы:**
- Redux: Слишком сложный для этого use case
- Context API: Не подходит для localStorage persistence
- useState: Не подходит для шаринга между компонентами

### 2. Persistence: localStorage

**Почему localStorage?**
- ✅ Простота реализации
- ✅ Не требует backend для MVP
- ✅ Работает offline
- ✅ Данные привязаны к токену (scoped keys)

**Недостатки:**
- ❌ Ограничение ~5-10MB
- ❌ Только один домен
- ❌ Можно очистить вручную

**Альтернативы для production:**
- Backend session storage
- IndexedDB (для больших данных)
- Server-side rendering с cookies

### 3. Routing: React Router v6

**Почему так?**
- ✅ Уже используется в проекте
- ✅ Простой паттерн: `/guest-test/:token`
- ✅ Не требует authentication guard

### 4. API: Mock Functions

**Почему mock?**
- ✅ Быстрая разработка frontend
- ✅ Независимость от backend
- ✅ Легко заменить на реальный API

**Паттерн замены:**
```typescript
// Mock (current)
export const verifyContact = async (token, data) => {
  await delay(800);
  return { success: true };
};

// Real API (future)
export const verifyContact = async (token, data) => {
  const response = await api.post('/api/guest/verify-contact', { token, ...data });
  return response.data;
};
```

### 5. Validation: Client-side только

**Для MVP:**
- Email: Regex формат
- Phone: Regex формат
- Required fields: не пустые

**Для production добавить:**
- Server-side validation
- Email verification (OTP)
- Phone verification (SMS)
- CAPTCHA

### 6. UX: Progressive Enhancement

**Принципы:**
- Автосохранение каждые N секунд
- Визуальный фидбек (loading, success, error)
- Accessibility (ARIA labels, keyboard navigation)
- Responsive design (Tailwind CSS)

## Performance Considerations

### Bundle Size

```
entities/guest-test/
├── types.ts          ~2KB
├── store.ts          ~5KB
└── api.ts            ~3KB
Total:                ~10KB

pages/guest/
├── GuestTestPage.tsx          ~8KB
├── ContactVerificationStep    ~4KB
├── ResumeBuilderStep          ~15KB (largest)
└── TestStep                   ~6KB
Total:                         ~33KB
```

**Оптимизации:**
- ✅ Lazy loading (React Router автоматически)
- ✅ Code splitting по route
- ✅ Tree-shaking (Vite)

### Rendering Performance

- ✅ Мемоизация вопросов теста с `useMemo`
- ✅ Дебаунс для автосохранения (можно добавить)
- ✅ Оптимистичные UI updates

## Security Checklist

### Current (MVP)

- ✅ Opaque tokens (UUID)
- ✅ Client-side validation
- ❌ Server-side validation (будет)
- ❌ Rate limiting (будет)
- ❌ CAPTCHA (будет)
- ❌ CSRF protection (будет)

### Production Requirements

- [ ] JWT tokens с signature
- [ ] Token TTL enforcement
- [ ] Rate limiting (per IP, per token)
- [ ] CAPTCHA на шаге 1
- [ ] Server-side input sanitization
- [ ] HTTPS only
- [ ] GDPR consent
- [ ] Аудит логи

## Расширяемость

### Добавление нового шага

```typescript
// 1. Добавить в types.ts
export type GuestTestStep = 'contact' | 'resume' | 'portfolio' | 'test';

// 2. Обновить STEPS в GuestTestPage
const STEPS = [
  { id: 'contact', label: 'Контакты', number: 1 },
  { id: 'resume', label: 'Резюме', number: 2 },
  { id: 'portfolio', label: 'Портфолио', number: 3 }, // NEW
  { id: 'test', label: 'Тест', number: 4 },
];

// 3. Создать компонент PortfolioStep.tsx

// 4. Добавить в GuestTestPage
{currentStep === 'portfolio' && (
  <PortfolioStep onComplete={...} onBack={...} />
)}
```

### Добавление нотификаций

```typescript
// Использовать существующий Toast компонент
import { useToast } from '@shared/ui/Toast';

const { showToast } = useToast();

showToast({
  title: 'Успех',
  message: 'Данные сохранены',
  type: 'success'
});
```

### Аналитика событий

```typescript
// Добавить трекинг
const trackEvent = (event: string, data?: any) => {
  // Google Analytics, Amplitude, etc.
  if (window.gtag) {
    window.gtag('event', event, data);
  }
};

// В компонентах
completeStep('contact');
trackEvent('guest_test_step_completed', { step: 'contact' });
```

