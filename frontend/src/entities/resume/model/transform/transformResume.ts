import { Education, 
  Resume, 
  ResumeLanguage, 
  ResumeSalaryRange, 
  WorkExperience, 
  mapLanguageToId,
  mapLanguageLevel,
  mapEducationLevel,
  mapEmploymentType
} from "@entities/resume"
import { BackendResumeResponse } from "@shared/api";

// Преобразование резюме из формата бэкенда в формат фронтенда
export const transformResume = (backendResume: BackendResumeResponse): Resume => {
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
  