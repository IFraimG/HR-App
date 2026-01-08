import { 
  CreateVacancyPayload,
  mapEmploymentTypeFromBackend,
  mapExperienceLevelFromBackend,
  mapLanguageNameToId,
  mapLanguageProficiencyFromBackend,
  VacancyLanguageRequirement,
  transformCoverLetterRange,
  transformQuestions,
  transformSkills
} from "@entities/vacancy"
import { BackendVacancyResponse } from "@shared/api";


// Преобразование данных из формата бэкенда в формат CreateVacancyPayload
export const transformVacancyToFormPayload = (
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
  