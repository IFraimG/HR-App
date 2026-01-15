import { Resume } from "@entities/resume";


// Преобразование данных резюме из формата фронтенда в формат бэкенда для обновления
export const transformResumeForUpdate = (resumeData: Partial<Resume>): any => {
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
      // organization?: string;
      // position?: exp.position.trim()
      // city?: string;
      // start_date?: string;
      // is_current?: boolean;
      // end_date?: string;
      // description?: string;
      const experienceItem: any = {
        'organization': exp.companyName.trim(),
        'position': exp.position.trim(),
        'city': exp.city.trim(),
        'start_date': exp.startDate.trim(),
        'end_date': '',
        'is_current': exp.isCurrentJob || false,
        'description': exp.description.trim(),
      };
  
      // Дата окончания только если не текущая работа и дата заполнена
      // Если текущая работа, поле не включаем вообще (будет None на бэкенде)
      if (!exp.isCurrentJob && exp.endDate?.trim()) {
        experienceItem['end_date'] = exp.endDate.trim();
      }
  
      return experienceItem;
    });
  
    return payload;
}