import { apiClient } from '@shared/config/api';
import type { Vacancy, ManagerVacancy, ManagerVacancyStatus } from '../types';

// Типы для ответа от backend
interface BackendVacancyResponse {
  id: number;
  company_id: number;
  created_by_user_id: number;
  title: string;
  city?: string;
  salary_info?: {
    type: 'gross' | 'net';
    from?: number;
    to?: number;
    from_amount?: number;
    to_amount?: number;
    currency: 'RUB' | 'EUR' | 'USD';
  };
  address_info?: {
    Address: boolean;
    Location: string;
  };
  work_experience_level?: string;
  description: string;
  skills?: string[];
  manager_name?: string;
  manager_email?: string;
  manager_phone?: string;
  employment_type?: string;
  languages?: Array<{
    language: string;
    level: string;
  }>;
  cover_letter_template?: string;
  test_data?: Record<string, any>;
  test_link?: string;
  test_id?: number;
  status: string;
  published_at?: string;
  views_count: number;
  applications_count: number;
  tests_completed_count: number;
  tests_passed_count: number;
  average_score?: number;
  created_at: string;
  updated_at?: string;
}

// Преобразование зарплаты в строку
const formatSalary = (salaryInfo?: BackendVacancyResponse['salary_info']): string => {
  if (!salaryInfo) {
    return 'Не указано';
  }

  // Поддержка обоих вариантов: from/to и from_amount/to_amount
  const from = salaryInfo.from ?? salaryInfo.from_amount ?? 0;
  const to = salaryInfo.to ?? salaryInfo.to_amount ?? 0;
  const currency = salaryInfo.currency;
  const currencySymbol = currency === 'RUB' ? '₽' : currency === 'USD' ? '$' : '€';
  
  if (from > 0 && to > 0 && from !== to) {
    return `${from.toLocaleString('ru-RU')}–${to.toLocaleString('ru-RU')} ${currencySymbol}`;
  } else if (from > 0 && to > 0 && from === to) {
    return `${from.toLocaleString('ru-RU')} ${currencySymbol}`;
  } else if (from > 0) {
    return `от ${from.toLocaleString('ru-RU')} ${currencySymbol}`;
  } else if (to > 0) {
    return `до ${to.toLocaleString('ru-RU')} ${currencySymbol}`;
  }
  
  return 'Не указано';
};

// Получение полной информации о зарплате для детального отображения
export const getSalaryInfo = (salaryInfo?: BackendVacancyResponse['salary_info']) => {
  if (!salaryInfo) {
    return null;
  }

  const from = salaryInfo.from ?? salaryInfo.from_amount ?? 0;
  const to = salaryInfo.to ?? salaryInfo.to_amount ?? 0;
  const currency = salaryInfo.currency;
  const type = salaryInfo.type;

  return {
    from,
    to,
    currency,
    type,
  };
};

// Преобразование статуса backend в статус frontend
const mapStatus = (status: string): 'draft' | 'published' | 'closed' => {
  if (status === 'Активно') return 'published';
  if (status === 'Закрыта') return 'closed';
  return 'draft';
};

// Преобразование вакансии из формата backend в формат frontend
const transformVacancy = (backendVacancy: BackendVacancyResponse): Vacancy => {
  const salaryInfo = backendVacancy.salary_info
    ? getSalaryInfo(backendVacancy.salary_info)
    : undefined;

  return {
    id: String(backendVacancy.id),
    title: backendVacancy.title,
    description: backendVacancy.description,
    descriptionHtml: backendVacancy.description, // Используем description как HTML для детальной страницы
    requirements: backendVacancy.skills || [],
    organizationId: String(backendVacancy.company_id),
    organizationName: undefined, // Будет загружено отдельно, если нужно
    salaryLabel: formatSalary(backendVacancy.salary_info),
    salaryInfo: salaryInfo || undefined,
    district: backendVacancy.address_info?.Location || backendVacancy.city || 'Не указано',
    isFavorite: false, // По умолчанию false, будет обновляться из отдельного API
    status: mapStatus(backendVacancy.status),
    createdAt: backendVacancy.created_at,
    updatedAt: backendVacancy.updated_at || backendVacancy.created_at,
    experience: backendVacancy.work_experience_level,
    employmentType: backendVacancy.employment_type,
    keySkills: backendVacancy.skills || [],
    location: backendVacancy.city ? {
      city: backendVacancy.city,
      address: backendVacancy.address_info?.Location,
    } : undefined,
    publicationDate: backendVacancy.published_at,
    test_id: backendVacancy.test_id,
    test_data: backendVacancy.test_data,
  };
};

// Преобразование статуса backend в статус менеджера
const mapManagerStatus = (status: string): ManagerVacancyStatus => {
  if (status === 'Активно') return 'active';
  if (status === 'В архиве') return 'archived';
  return 'closed';
};

// Преобразование вакансии из формата backend в формат ManagerVacancy
const transformManagerVacancy = (backendVacancy: BackendVacancyResponse): ManagerVacancy => {
  // Генерируем ссылку на тест, если она есть, иначе создаем на основе ID
  const getTestLink = () => {
    if (backendVacancy.test_link) {
      return backendVacancy.test_link;
    }
    // Генерируем корректную ссылку на тест на основе текущего домена
    const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
    return `${baseUrl}/candidate/tests/${backendVacancy.id}`;
  };
  const testLink = getTestLink();
  
  // Для expiresAt используем published_at + 30 дней, или updated_at + 30 дней, или created_at + 30 дней
  const baseDate = backendVacancy.published_at 
    ? new Date(backendVacancy.published_at)
    : backendVacancy.updated_at 
    ? new Date(backendVacancy.updated_at)
    : new Date(backendVacancy.created_at);
  
  const expiresAt = new Date(baseDate);
  expiresAt.setDate(expiresAt.getDate() + 30); // Добавляем 30 дней

  return {
    id: String(backendVacancy.id),
    title: backendVacancy.title,
    status: mapManagerStatus(backendVacancy.status),
    viewsCount: backendVacancy.views_count,
    responsesCount: backendVacancy.applications_count,
    expiresAt: expiresAt.toISOString(),
    publicationDate: backendVacancy.published_at,
    testLink,
  };
};

// Получение всех вакансий
export const fetchVacancies = async (): Promise<Vacancy[]> => {
  const { data } = await apiClient.get<BackendVacancyResponse[]>('/vacancies');
  return data.map(transformVacancy);
};

// Получение деталей вакансии по ID
export const fetchVacancyDetails = async (id: string): Promise<Vacancy> => {
  const { data } = await apiClient.get<BackendVacancyResponse>(`/vacancies/${id}`);
  return transformVacancy(data);
};

// Маппинг статуса фронтенда в статус бэкенда
const mapStatusToBackend = (status: ManagerVacancyStatus): string => {
  const mapping = {
    active: 'Активно',
    archived: 'В архиве',
    closed: 'Закрыта',
  };
  return mapping[status];
};

// Получение вакансий менеджера с фильтрацией по статусу
export const fetchManagerVacancies = async (status: ManagerVacancyStatus): Promise<ManagerVacancy[]> => {
  const backendStatus = mapStatusToBackend(status);
  const { data } = await apiClient.get<BackendVacancyResponse[]>('/vacancies', {
    params: {
      status: backendStatus,
    },
  });
  return data.map(transformManagerVacancy);
};

// Типы для создания вакансии
interface BackendVacancyCreate {
  title: string;
  city?: string;
  salary_info?: {
    type: 'gross' | 'net';
    from: number;
    to: number;
    currency: 'RUB' | 'EUR' | 'USD';
  };
  address_info?: {
    Address: boolean;
    Location: string;
  };
  work_experience_level?: 'нет опыта' | 'стажер' | 'от 1 года до 3 лет' | 'от 3 до 6 лет' | 'более 6 лет';
  description: string;
  skills?: string[];
  manager_name?: string;
  manager_email?: string;
  manager_phone?: string;
  employment_type?: 'Полная занятость' | 'Частичная занятость' | 'Проектная работа' | 'Стажировка';
  languages?: Array<{
    language: 'Русский' | 'Английский' | 'Немецкий' | 'Французский' | 'Испанский' | 'Китайский' | 'Японский';
    level: 'начальный' | 'средний' | 'продвинутый';
  }>;
  cover_letter_template?: string;
  test_data?: Record<string, any>;
  test_link?: string;
  test_id?: number;
  status?: 'Активно' | 'В архиве' | 'Закрыта';
  published_at?: string;
}

// Тип для обновления вакансии (все поля опциональны)
type BackendVacancyUpdate = Partial<BackendVacancyCreate>;

// Импортируем типы из types
import type {
  CreateVacancyPayload,
  VacancyExperienceLevel,
  VacancyEmploymentType,
  VacancyLanguageProficiency,
  VacancyLanguageRequirement,
  VacancyTestQuestion,
  VacancySkill,
} from '../types';

// Маппинг опыта работы
const mapExperienceLevel = (
  level: 'no_experience' | 'intern' | 'one_three' | 'three_six' | 'six_plus'
): 'нет опыта' | 'стажер' | 'от 1 года до 3 лет' | 'от 3 до 6 лет' | 'более 6 лет' => {
  const mapping = {
    no_experience: 'нет опыта' as const,
    intern: 'стажер' as const,
    one_three: 'от 1 года до 3 лет' as const,
    three_six: 'от 3 до 6 лет' as const,
    six_plus: 'более 6 лет' as const,
  };
  return mapping[level];
};

// Маппинг типа занятости
const mapEmploymentType = (
  type: 'full_time' | 'part_time' | 'project' | 'volunteer' | 'internship'
): 'Полная занятость' | 'Частичная занятость' | 'Проектная работа' | 'Стажировка' => {
  const mapping = {
    full_time: 'Полная занятость' as const,
    part_time: 'Частичная занятость' as const,
    project: 'Проектная работа' as const,
    volunteer: 'Проектная работа' as const, // fallback
    internship: 'Стажировка' as const,
  };
  return mapping[type] || 'Полная занятость';
};

// Маппинг уровня языка
const mapLanguageProficiency = (
  proficiency: 'basic' | 'intermediate' | 'advanced'
): 'начальный' | 'средний' | 'продвинутый' => {
  const mapping = {
    basic: 'начальный' as const,
    intermediate: 'средний' as const,
    advanced: 'продвинутый' as const,
  };
  return mapping[proficiency];
};

// Маппинг языка по ID (нужно будет получить из API или использовать маппинг)
const mapLanguageIdToName = (languageId: string): 'Русский' | 'Английский' | 'Немецкий' | 'Французский' | 'Испанский' | 'Китайский' | 'Японский' => {
  // Временный маппинг, нужно будет получать из API
  const mapping: Record<string, 'Русский' | 'Английский' | 'Немецкий' | 'Французский' | 'Испанский' | 'Китайский' | 'Японский'> = {
    'lang-ru': 'Русский',
    'lang-en': 'Английский',
    'lang-de': 'Немецкий',
    'lang-fr': 'Французский',
    'lang-es': 'Испанский',
    'lang-zh': 'Китайский',
    'lang-jp': 'Японский',
  };
  return mapping[languageId] || 'Русский';
};

// Преобразование данных из формата фронтенда в формат бэкенда
const transformCreatePayload = (payload: CreateVacancyPayload): BackendVacancyCreate => {
  const { mainInfo, contacts, additional, selection } = payload;

  // Преобразование зарплаты
  let salary_info: BackendVacancyCreate['salary_info'] | undefined;
  if (mainInfo.salary.from !== undefined && mainInfo.salary.from > 0) {
    const from = mainInfo.salary.from;
    const to = mainInfo.salary.to && mainInfo.salary.to > 0 ? mainInfo.salary.to : from;
    // Если указано только одно значение, используем его для обоих полей
    salary_info = {
      type: mainInfo.salary.mode,
      from,
      to,
      currency: mainInfo.salary.currency,
    };
  } else if (mainInfo.salary.to !== undefined && mainInfo.salary.to > 0) {
    // Если указано только "до"
    const to = mainInfo.salary.to;
    salary_info = {
      type: mainInfo.salary.mode,
      from: 0,
      to,
      currency: mainInfo.salary.currency,
    };
  }

  // Преобразование адреса
  let address_info: BackendVacancyCreate['address_info'] | undefined;
  if (!mainInfo.hideAddress && mainInfo.address) {
    address_info = {
      Address: true,
      Location: mainInfo.address,
    };
  } else if (mainInfo.hideAddress) {
    address_info = {
      Address: false,
      Location: mainInfo.city || '',
    };
  }

  // Преобразование языков
  const languages = additional.languages
    .filter((lang) => lang.languageId)
    .map((lang) => ({
      language: mapLanguageIdToName(lang.languageId),
      level: mapLanguageProficiency(lang.proficiency),
    }));

  // Преобразование тестовых вопросов в test_data
  const test_data = {
    cover_letter_range: {
      min_words: selection.coverLetterRange.minWords,
      max_words: selection.coverLetterRange.maxWords,
    },
    questions: selection.questions.map((q) => ({
      id: q.id,
      title: q.title,
      type: q.type,
      score: q.score,
      options: q.options,
      correct_answers: q.correctAnswers,
      max_length: q.maxLength,
    })),
  };

  // Преобразование шаблона сопроводительного письма
  const cover_letter_template = `Минимум ${selection.coverLetterRange.minWords} слов, максимум ${selection.coverLetterRange.maxWords} слов`;

  // Очистка description от HTML тегов для проверки на пустоту
  const descriptionText = mainInfo.description.replace(/<[^>]+>/g, '').trim();
  if (!descriptionText) {
    throw new Error('Описание вакансии не может быть пустым');
  }

  return {
    title: mainInfo.title.trim(),
    city: mainInfo.city?.trim() || undefined,
    salary_info,
    address_info,
    work_experience_level: mapExperienceLevel(mainInfo.experience),
    description: mainInfo.description, // Отправляем HTML как есть, бэкенд поддерживает markdown
    skills: mainInfo.skills.length > 0 ? mainInfo.skills.map((skill) => skill.name) : [],
    manager_name: contacts.managerName?.trim() || undefined,
    manager_email: contacts.email?.trim() || undefined,
    manager_phone: contacts.phone?.trim() || undefined,
    employment_type: mapEmploymentType(additional.employmentType),
    languages: languages.length > 0 ? languages : undefined,
    cover_letter_template,
    test_data,
    status: 'Активно',
  };
};

// Преобразование данных для обновления вакансии (без изменения статуса)
const transformUpdatePayload = (payload: CreateVacancyPayload): BackendVacancyUpdate => {
  const { mainInfo, contacts, additional, selection } = payload;

  // Преобразование зарплаты
  let salary_info: BackendVacancyUpdate['salary_info'] | undefined;
  if (mainInfo.salary.from !== undefined && mainInfo.salary.from > 0) {
    const from = mainInfo.salary.from;
    const to = mainInfo.salary.to && mainInfo.salary.to > 0 ? mainInfo.salary.to : from;
    salary_info = {
      type: mainInfo.salary.mode,
      from,
      to,
      currency: mainInfo.salary.currency,
    };
  } else if (mainInfo.salary.to !== undefined && mainInfo.salary.to > 0) {
    const to = mainInfo.salary.to;
    salary_info = {
      type: mainInfo.salary.mode,
      from: 0,
      to,
      currency: mainInfo.salary.currency,
    };
  }

  // Преобразование адреса
  let address_info: BackendVacancyUpdate['address_info'] | undefined;
  if (!mainInfo.hideAddress && mainInfo.address) {
    address_info = {
      Address: true,
      Location: mainInfo.address,
    };
  } else if (mainInfo.hideAddress) {
    address_info = {
      Address: false,
      Location: mainInfo.city || '',
    };
  }

  // Преобразование языков
  const languages = additional.languages
    .filter((lang) => lang.languageId)
    .map((lang) => ({
      language: mapLanguageIdToName(lang.languageId),
      level: mapLanguageProficiency(lang.proficiency),
    }));

  // Преобразование тестовых вопросов в test_data
  const test_data = {
    cover_letter_range: {
      min_words: selection.coverLetterRange.minWords,
      max_words: selection.coverLetterRange.maxWords,
    },
    questions: selection.questions.map((q) => ({
      id: q.id,
      title: q.title,
      type: q.type,
      score: q.score,
      options: q.options,
      correct_answers: q.correctAnswers,
      max_length: q.maxLength,
    })),
  };

  // Преобразование шаблона сопроводительного письма
  const cover_letter_template = `Минимум ${selection.coverLetterRange.minWords} слов, максимум ${selection.coverLetterRange.maxWords} слов`;

  // Очистка description от HTML тегов для проверки на пустоту
  const descriptionText = mainInfo.description.replace(/<[^>]+>/g, '').trim();
  if (!descriptionText) {
    throw new Error('Описание вакансии не может быть пустым');
  }

  return {
    title: mainInfo.title.trim(),
    city: mainInfo.city?.trim() || undefined,
    salary_info,
    address_info,
    work_experience_level: mapExperienceLevel(mainInfo.experience),
    description: mainInfo.description,
    skills: mainInfo.skills.length > 0 ? mainInfo.skills.map((skill) => skill.name) : [],
    manager_name: contacts.managerName?.trim() || undefined,
    manager_email: contacts.email?.trim() || undefined,
    manager_phone: contacts.phone?.trim() || undefined,
    employment_type: mapEmploymentType(additional.employmentType),
    languages: languages.length > 0 ? languages : undefined,
    cover_letter_template,
    test_data,
    // Не устанавливаем status при обновлении, чтобы сохранить текущий статус
  };
};

// Создание вакансии
export const createVacancy = async (payload: CreateVacancyPayload): Promise<BackendVacancyResponse> => {
  const backendPayload = transformCreatePayload(payload);
  
  try {
    const { data } = await apiClient.post<BackendVacancyResponse>('/vacancies', backendPayload);
    return data;
  } catch (error: any) {
    throw error;
  }
};

// Обновление вакансии
export const updateManagerVacancy = async (
  vacancyId: string,
  payload: CreateVacancyPayload
): Promise<BackendVacancyResponse> => {
  const backendPayload = transformUpdatePayload(payload);
  
  try {
    const { data } = await apiClient.put<BackendVacancyResponse>(`/vacancies/${vacancyId}`, backendPayload);
    return data;
  } catch (error: any) {
    
    if (error.response?.status === 403) {
      const detail = error.response?.data?.detail || 'Недостаточно прав доступа к этой вакансии. Убедитесь, что вакансия принадлежит вашей компании.';
      throw new Error(detail);
    }
    if (error.response?.status === 404) {
      throw new Error('Вакансия не найдена.');
    }
    if (error.response?.status === 401) {
      throw new Error('Необходима авторизация. Пожалуйста, войдите в систему.');
    }
    
    throw error;
  }
};

// Архивирование вакансии (изменение статуса на "В архиве")
export const archiveManagerVacancy = async (vacancyId: string): Promise<BackendVacancyResponse> => {
  const updatePayload: BackendVacancyUpdate = {
    status: 'В архиве',
  };
  
  try {
    const { data } = await apiClient.put<BackendVacancyResponse>(`/vacancies/${vacancyId}`, updatePayload);
    return data;
  } catch (error: any) {
    
    if (error.response?.status === 403) {
      const detail = error.response?.data?.detail || 'Недостаточно прав доступа к этой вакансии. Убедитесь, что вакансия принадлежит вашей компании.';
      throw new Error(detail);
    }
    if (error.response?.status === 404) {
      throw new Error('Вакансия не найдена.');
    }
    if (error.response?.status === 401) {
      throw new Error('Необходима авторизация. Пожалуйста, войдите в систему.');
    }
    
    throw error;
  }
};

// Восстановление вакансии из архива (изменение статуса на "Активно")
export const restoreManagerVacancy = async (vacancyId: string): Promise<BackendVacancyResponse> => {
  const updatePayload: BackendVacancyUpdate = {
    status: 'Активно',
  };
  
  try {
    const { data } = await apiClient.put<BackendVacancyResponse>(`/vacancies/${vacancyId}`, updatePayload);
    return data;
  } catch (error: any) {
    
    if (error.response?.status === 403) {
      const detail = error.response?.data?.detail || 'Недостаточно прав доступа к этой вакансии. Убедитесь, что вакансия принадлежит вашей компании.';
      throw new Error(detail);
    }
    if (error.response?.status === 404) {
      throw new Error('Вакансия не найдена.');
    }
    if (error.response?.status === 401) {
      throw new Error('Необходима авторизация. Пожалуйста, войдите в систему.');
    }
    
    throw error;
  }
};

// Обратный маппинг опыта работы из бэкенда во фронтенд
const mapExperienceLevelFromBackend = (
  level?: string
): VacancyExperienceLevel => {
  if (!level) return 'one_three';
  
  const mapping: Record<string, VacancyExperienceLevel> = {
    'нет опыта': 'no_experience',
    'стажер': 'intern',
    'от 1 года до 3 лет': 'one_three',
    'от 3 до 6 лет': 'three_six',
    'более 6 лет': 'six_plus',
  };
  
  return mapping[level] || 'one_three';
};

// Обратный маппинг типа занятости из бэкенда во фронтенд
const mapEmploymentTypeFromBackend = (
  type?: string
): VacancyEmploymentType => {
  if (!type) return 'full_time';
  
  const mapping: Record<string, VacancyEmploymentType> = {
    'Полная занятость': 'full_time',
    'Частичная занятость': 'part_time',
    'Проектная работа': 'project',
    'Стажировка': 'internship',
  };
  
  return mapping[type] || 'full_time';
};

// Обратный маппинг уровня языка из бэкенда во фронтенд
const mapLanguageProficiencyFromBackend = (
  level: string
): VacancyLanguageProficiency => {
  const mapping: Record<string, VacancyLanguageProficiency> = {
    'начальный': 'basic',
    'средний': 'intermediate',
    'продвинутый': 'advanced',
  };
  
  return mapping[level] || 'intermediate';
};

// Обратный маппинг языка из названия в ID
const mapLanguageNameToId = (languageName: string): string => {
  const mapping: Record<string, string> = {
    'Русский': 'lang-ru',
    'Английский': 'lang-en',
    'Немецкий': 'lang-de',
    'Французский': 'lang-fr',
    'Испанский': 'lang-es',
    'Китайский': 'lang-zh',
    'Японский': 'lang-jp',
  };
  
  return mapping[languageName] || 'lang-ru';
};

// Преобразование навыков из строк в объекты VacancySkill
const transformSkills = (skills?: string[]): VacancySkill[] => {
  if (!skills || skills.length === 0) return [];
  
  return skills.map((skill, index) => ({
    id: `skill-${index}-${Date.now()}`,
    name: skill,
  }));
};

// Преобразование вопросов из test_data в формат фронтенда
const transformQuestions = (testData?: Record<string, any>): VacancyTestQuestion[] => {
  if (!testData?.questions || !Array.isArray(testData.questions)) {
    return [];
  }
  
  return testData.questions.map((q: any, index: number) => ({
    id: q.id || `q-${index}-${Date.now()}`,
    title: q.title || '',
    type: q.type || 'text',
    score: q.score || 0,
    options: q.options || [],
    correctAnswers: q.correct_answers || q.correctAnswers || [],
    maxLength: q.max_length || q.maxLength,
  }));
};

// Преобразование диапазона слов для сопроводительного письма
const transformCoverLetterRange = (testData?: Record<string, any>): { minWords: number; maxWords: number } => {
  if (testData?.cover_letter_range) {
    return {
      minWords: testData.cover_letter_range.min_words || 80,
      maxWords: testData.cover_letter_range.max_words || 150,
    };
  }
  
  // Попытка извлечь из cover_letter_template
  // По умолчанию возвращаем стандартные значения
  return {
    minWords: 80,
    maxWords: 150,
  };
};

// Преобразование данных из формата бэкенда в формат CreateVacancyPayload
const transformVacancyToFormPayload = (
  backendVacancy: BackendVacancyResponse,
  managerId: string = String(backendVacancy.created_by_user_id)
): CreateVacancyPayload => {
  const salary = backendVacancy.salary_info
    ? {
        mode: backendVacancy.salary_info.type,
        // Поддержка обоих вариантов: from/to и from_amount/to_amount
        from: backendVacancy.salary_info.from ?? backendVacancy.salary_info.from_amount ?? undefined,
        to: backendVacancy.salary_info.to ?? backendVacancy.salary_info.to_amount ?? undefined,
        currency: backendVacancy.salary_info.currency,
      }
    : {
        mode: 'gross' as const,
        from: undefined,
        to: undefined,
        currency: 'RUB' as const,
      };

  // Обработка адреса: если address_info отсутствует, адрес undefined
  // Если Address === false, адрес скрыт (hideAddress = true)
  // Если Address === true, адрес показан (hideAddress = false), используем Location
  const addressInfo = backendVacancy.address_info;
  
  // Определяем, скрыт ли адрес: Address === false означает, что адрес скрыт
  const hideAddress = addressInfo ? addressInfo.Address === false : false;
  
  // Извлекаем Location из address_info (может быть с заглавной или строчной буквы)
  const location = addressInfo?.Location || (addressInfo as any)?.location;
  
  // Если адрес не скрыт (Address === true) и Location существует, используем его
  // Если адрес скрыт (Address === false), адрес должен быть undefined
  let address: string | undefined = undefined;
  if (!hideAddress && location !== null && location !== undefined) {
    address = typeof location === 'string' ? location : String(location);
  }
  

  const languages: VacancyLanguageRequirement[] = (backendVacancy.languages || []).map((lang, index) => ({
    id: `lang-${index}-${Date.now()}`,
    languageId: mapLanguageNameToId(lang.language),
    proficiency: mapLanguageProficiencyFromBackend(lang.level),
  }));

  const testData = backendVacancy.test_data || {};
  const questions = transformQuestions(testData);
  const coverLetterRange = transformCoverLetterRange(testData);

  return {
    mainInfo: {
      title: backendVacancy.title,
      city: backendVacancy.city || 'Москва',
      salary,
      address: hideAddress ? undefined : address,
      hideAddress: hideAddress,
      experience: mapExperienceLevelFromBackend(backendVacancy.work_experience_level),
      description: backendVacancy.description,
      skills: transformSkills(backendVacancy.skills),
    },
    contacts: {
      managerId,
      managerName: backendVacancy.manager_name,
      email: backendVacancy.manager_email || '',
      phone: backendVacancy.manager_phone || '',
    },
    additional: {
      employmentType: mapEmploymentTypeFromBackend(backendVacancy.employment_type),
      languages,
    },
    selection: {
      coverLetterRange,
      questions,
    },
  };
};

// Получение формы вакансии для редактирования
export const fetchManagerVacancyForm = async (vacancyId: string): Promise<CreateVacancyPayload> => {
  try {
    const { data } = await apiClient.get<BackendVacancyResponse>(`/vacancies/${vacancyId}`);
    const formData = transformVacancyToFormPayload(data);
    return formData;
  } catch (error: any) {
    if (error.response?.status === 403) {
      const detail = error.response?.data?.detail || 'Недостаточно прав доступа к этой вакансии. Убедитесь, что вакансия принадлежит вашей компании.';
      throw new Error(detail);
    }
    if (error.response?.status === 404) {
      throw new Error('Вакансия не найдена.');
    }
    if (error.response?.status === 401) {
      throw new Error('Необходима авторизация. Пожалуйста, войдите в систему.');
    }
    throw error;
  }
};

