import { CreateVacancyPayload, 
  mapLanguageIdToName, 
  mapLanguageProficiency, 
  mapEmploymentType, 
  mapExperienceLevel 
} from "@entities/vacancy";
import { BackendVacancyCreate } from "@shared/api";
import { symbolsConstraints } from "@shared/config/symbolsConstraints";

// Преобразование данных из формата фронтенда в формат бэкенда
export const transformCreatePayload = (payload: CreateVacancyPayload): BackendVacancyCreate => {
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
        expectation: q.expectation,
        max_length: symbolsConstraints.vacancyQuestionTitle,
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