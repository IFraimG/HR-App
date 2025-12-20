import { apiClient } from '@shared/config/api';
import type { CandidateProfileMini, Resume, ResumeSalaryRange, ResumeLanguage, Education, WorkExperience } from '../types';

// Типы для ответа бэкенда
interface BackendResumeResponse {
  id: number;
  user_id: number;
  position: string | null;
  salary_info: {
    type: 'gross' | 'net';
    from: number;
    to: number;
    currency: 'RUB' | 'EUR' | 'USD';
  } | null;
  employment_type: string | null;
  phone: string | null;
  email: string | null;
  about_me: string | null;
  citizenship: string | null;
  education_level: string | null;
  education_institution: string | null;
  education_specialization: string | null;
  education_year: number | null;
  skills: string[] | null;
  languages: Array<{
    language: string;
    level: 'начальный' | 'средний' | 'продвинутый';
  }> | null;
  work_experience: Array<{
    // Бэкенд возвращает данные с английскими именами полей
    organization?: string;
    position?: string;
    city?: string;
    start_date?: string;
    is_current?: boolean;
    end_date?: string;
    description?: string;
    // Или с русскими алиасами (для обратной совместимости)
    'Название организации'?: string;
    'Должность'?: string;
    'Город'?: string;
    'Дата начала'?: string;
    'Еще работаю'?: boolean;
    'Дата окончания'?: string;
    'Описание обязанностей и достижений'?: string;
  }> | null;
  created_at: string;
  updated_at: string | null;
}

export const getCandidateMiniProfile = async (): Promise<CandidateProfileMini> => {
  const { data } = await apiClient.get<CandidateProfileMini>('/candidate/profile-mini');
  return data;
};

// Маппинг уровня языка из бэкенда в фронтенд
const mapLanguageLevel = (level: string): 'basic' | 'intermediate' | 'advanced' => {
  if (level === 'начальный') return 'basic';
  if (level === 'средний') return 'intermediate';
  return 'advanced';
};

// Маппинг названия языка в languageId (упрощенная версия)
const mapLanguageToId = (language: string): string => {
  const map: Record<string, string> = {
    'Русский': 'lang-ru',
    'Английский': 'lang-en',
    'Немецкий': 'lang-de',
    'Французский': 'lang-fr',
    'Испанский': 'lang-es',
    'Китайский': 'lang-zh',
    'Японский': 'lang-ja',
  };
  return map[language] || 'lang-ru';
};

// Маппинг уровня образования
const mapEducationLevel = (level: string | null): string => {
  if (!level) return '';
  const map: Record<string, string> = {
    'Среднее': 'secondary',
    'Среднее специальное': 'vocational',
    'Бакалавр': 'bachelor',
    'Магистр': 'master',
    'Кандидат наук': 'phd',
  };
  return map[level] || level.toLowerCase();
};

// Маппинг типа занятости
const mapEmploymentType = (type: string | null): string => {
  if (!type) return '';
  const map: Record<string, string> = {
    'Полная занятость': 'full-time',
    'Частичная занятость': 'part-time',
    'Проектная работа': 'contract',
    'Стажировка': 'internship',
  };
  return map[type] || type.toLowerCase();
};

// Преобразование резюме из формата бэкенда в формат фронтенда
const transformResume = (backendResume: BackendResumeResponse): Resume => {
  const position = backendResume.position || 'Новое резюме';
  const salaryInfo = backendResume.salary_info;
  
  // Преобразование зарплаты
  const salary: ResumeSalaryRange = salaryInfo
    ? {
        mode: salaryInfo.type,
        from: salaryInfo.from,
        to: salaryInfo.to,
        currency: salaryInfo.currency,
      }
    : {
        mode: 'gross',
        from: undefined,
        to: undefined,
        currency: 'RUB',
      };

  // Преобразование языков
  const languages: ResumeLanguage[] = (backendResume.languages || []).map((lang, index) => ({
    id: `lang-${backendResume.id}-${index}`,
    languageId: mapLanguageToId(lang.language),
    proficiency: mapLanguageLevel(lang.level),
  }));

  // Преобразование опыта работы
  // Бэкенд возвращает данные с английскими именами полей (organization, position, city, start_date, is_current, end_date, description)
  // или с русскими алиасами (Название организации, Должность, и т.д.)
  const experiences: WorkExperience[] = (backendResume.work_experience || []).map((exp, index) => {
    // Поддерживаем оба формата: английские имена и русские алиасы
    const companyName = exp.organization || exp['Название организации'] || '';
    const position = exp.position || exp['Должность'] || '';
    const city = exp.city || exp['Город'] || '';
    const startDate = exp.start_date || exp['Дата начала'] || '';
    const endDate = exp.end_date || exp['Дата окончания'] || '';
    const isCurrentJob = exp.is_current !== undefined ? exp.is_current : (exp['Еще работаю'] || false);
    const description = exp.description || exp['Описание обязанностей и достижений'] || '';

    return {
      id: `exp-${backendResume.id}-${index}`,
      companyName,
      position,
      city,
      startDate,
      endDate,
      isCurrentJob,
      description,
    };
  });

  // Преобразование образования
  // При сохранении faculty объединяется с specialization, поэтому при загрузке нужно попытаться разделить
  // Формат: "faculty, specialization" или просто "specialization"
  const specializationFull = backendResume.education_specialization || '';
  let faculty = '';
  let specialization = specializationFull;
  
  // Пытаемся разделить faculty и specialization по запятой
  if (specializationFull.includes(',')) {
    const parts = specializationFull.split(',').map(s => s.trim());
    if (parts.length >= 2) {
      faculty = parts[0] || '';
      specialization = parts.slice(1).join(', ') || '';
    }
  }
  
  const education: Education = {
    level: mapEducationLevel(backendResume.education_level),
    institution: backendResume.education_institution || '',
    faculty,
    specialization,
    graduationYear: backendResume.education_year || '',
  };

  const skills = backendResume.skills || [];
  const updatedAt = backendResume.updated_at || backendResume.created_at;

  return {
    id: String(backendResume.id),
    title: position,
    updatedAt,
    keySkills: skills.slice(0, 6), // Берем первые 6 навыков как ключевые
    weeklyStats: {
      impressions: 0, // Эти данные не приходят с бэкенда, ставим 0
      views: 0,
      trend: [0, 0, 0, 0, 0, 0, 0],
    },
    relevantVacanciesCount: 0, // Эти данные не приходят с бэкенда
    positionTitle: position,
    salary,
    employmentType: mapEmploymentType(backendResume.employment_type),
    phone: backendResume.phone || '',
    email: backendResume.email || '',
    about: backendResume.about_me || '',
    citizenship: backendResume.citizenship || '',
    education,
    skills,
    languages,
    experiences,
  };
};

export const getCandidateResumes = async (): Promise<Resume[]> => {
  const { data } = await apiClient.get<BackendResumeResponse[]>('/resumes/me');
  // Преобразуем каждое резюме из формата бэкенда в формат фронтенда
  return data.map(transformResume);
};

export const getResumeById = async (id: string): Promise<Resume> => {
  const { data } = await apiClient.get<BackendResumeResponse>(`/resumes/${id}`);
  return transformResume(data);
};

export const getMyResume = async (id?: string): Promise<Resume> => {
  // Получаем список резюме через /resumes/me
  const { data } = await apiClient.get<BackendResumeResponse[]>('/resumes/me');
  const resumes = data.map(transformResume);
  
  if (id) {
    // Ищем резюме по ID
    const resume = resumes.find((r) => r.id === id);
    if (!resume) {
      throw new Error('Resume not found');
    }
    return resume;
  }
  
  // Если ID не указан, возвращаем первое резюме
  if (resumes.length === 0) {
    throw new Error('No resumes found');
  }
  return resumes[0]!;
};

export const createResume = async (): Promise<Resume> => {
  const { data } = await apiClient.post<BackendResumeResponse>('/resumes', {});
  return transformResume(data);
};

// Преобразование данных резюме из формата фронтенда в формат бэкенда для обновления
const transformResumeForUpdate = (resumeData: Partial<Resume>): any => {
  const payload: any = {};

  // Позиция - всегда отправляем
  payload.position = resumeData.positionTitle || null;

  // Зарплата - всегда отправляем
  if (resumeData.salary && (resumeData.salary.from !== undefined || resumeData.salary.to !== undefined)) {
    payload.salary_info = {
      type: resumeData.salary.mode || 'gross',
      from: resumeData.salary.from ?? 0,
      to: resumeData.salary.to ?? resumeData.salary.from ?? 0,
      currency: resumeData.salary.currency || 'RUB',
    };
  } else {
    // Если зарплата не указана, отправляем null
    payload.salary_info = null;
  }

  // Тип занятости - всегда отправляем
  const employmentTypeMap: Record<string, string> = {
    'full-time': 'Полная занятость',
    'part-time': 'Частичная занятость',
    'contract': 'Проектная работа',
    'internship': 'Стажировка',
  };
  payload.employment_type = resumeData.employmentType 
    ? (employmentTypeMap[resumeData.employmentType] || resumeData.employmentType)
    : null;

  // Контакты - всегда отправляем все поля
  payload.phone = resumeData.phone || null;
  payload.email = resumeData.email || null;
  payload.about_me = resumeData.about || null;
  payload.citizenship = resumeData.citizenship || null;

  // Образование
  if (resumeData.education !== undefined) {
    const educationLevelMap: Record<string, string> = {
      'secondary': 'Среднее',
      'vocational': 'Среднее специальное',
      'bachelor': 'Бакалавр',
      'master': 'Магистр',
      'phd': 'Кандидат наук',
    };
    
    // Всегда отправляем все поля образования, даже если они пустые
    payload.education_level = resumeData.education.level
      ? (educationLevelMap[resumeData.education.level] || resumeData.education.level)
      : null;
    
    payload.education_institution = resumeData.education.institution || null;
    
    // Объединяем faculty и specialization, так как в БД нет отдельного поля faculty
    // Если есть и faculty, и specialization, объединяем их
    let specialization = resumeData.education.specialization || '';
    if (resumeData.education.faculty && specialization) {
      specialization = `${resumeData.education.faculty}, ${specialization}`;
    } else if (resumeData.education.faculty) {
      specialization = resumeData.education.faculty;
    }
    payload.education_specialization = specialization || null;
    
    // Год окончания
    if (resumeData.education.graduationYear === '' || resumeData.education.graduationYear === null || resumeData.education.graduationYear === undefined) {
      payload.education_year = null;
    } else {
      payload.education_year = typeof resumeData.education.graduationYear === 'string' 
        ? (parseInt(resumeData.education.graduationYear) || null)
        : resumeData.education.graduationYear;
    }
  }

  // Навыки - всегда отправляем массив, даже если пустой
  payload.skills = Array.isArray(resumeData.skills) ? resumeData.skills : [];

  // Языки - всегда отправляем массив
  const languageLevelMap: Record<string, string> = {
    'basic': 'начальный',
    'intermediate': 'средний',
    'advanced': 'продвинутый',
  };
  const languageNameMap: Record<string, string> = {
    'lang-ru': 'Русский',
    'lang-en': 'Английский',
    'lang-de': 'Немецкий',
    'lang-fr': 'Французский',
    'lang-es': 'Испанский',
    'lang-zh': 'Китайский',
    'lang-ja': 'Японский',
  };
  
  // Фильтруем языки с заполненным languageId
  const validLanguages = (resumeData.languages || []).filter((lang) => lang.languageId);
  payload.languages = validLanguages.map((lang) => ({
    language: languageNameMap[lang.languageId] || 'Русский',
    level: languageLevelMap[lang.proficiency] || 'начальный',
  }));

  // Опыт работы - фильтруем только валидные записи с заполненными обязательными полями
  const validExperiences = (resumeData.experiences || []).filter((exp) => {
    // Проверяем, что все обязательные поля заполнены
    // Город тоже обязателен согласно схеме бэкенда (min_length=1)
    return (
      exp.companyName?.trim() &&
      exp.position?.trim() &&
      exp.city?.trim() &&
      exp.startDate?.trim() &&
      exp.description?.trim()
    );
  });

  // Всегда отправляем массив опыта работы, даже если он пустой
  payload.work_experience = validExperiences.map((exp) => {
    const experienceItem: any = {
      'Название организации': exp.companyName.trim(),
      'Должность': exp.position.trim(),
      'Город': exp.city.trim(),
      'Дата начала': exp.startDate.trim(),
      'Еще работаю': exp.isCurrentJob || false,
      'Описание обязанностей и достижений': exp.description.trim(),
    };

    // Дата окончания только если не текущая работа и дата заполнена
    // Если текущая работа, поле не включаем вообще (будет None на бэкенде)
    if (!exp.isCurrentJob && exp.endDate?.trim()) {
      experienceItem['Дата окончания'] = exp.endDate.trim();
    }

    return experienceItem;
  });

  return payload;
};

export const updateResume = async (id: string, resumeData: Partial<Resume>): Promise<Resume> => {
  // Всегда используем PUT /resumes/me для обновления резюме текущего пользователя
  const payload = transformResumeForUpdate(resumeData);
  const { data } = await apiClient.put<BackendResumeResponse>('/resumes/me', payload);
  return transformResume(data);
};

export const updateMyResume = async (resumeData: Partial<Resume>, resumeId?: string): Promise<Resume> => {
  // Используем PUT /resumes/me для обновления резюме текущего пользователя
  const payload = transformResumeForUpdate(resumeData);
  const { data } = await apiClient.put<BackendResumeResponse>('/resumes/me', payload);
  return transformResume(data);
};

export const deleteResume = async (id: string): Promise<void> => {
  // Бэкенд не имеет эндпоинта для удаления резюме, но на случай если появится
  await apiClient.delete(`/resumes/${id}`);
};

