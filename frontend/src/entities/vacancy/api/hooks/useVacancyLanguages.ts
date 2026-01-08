import { VacancyLanguageOption, vacancyCreationKeys } from "@entities/vacancy";
import { useQuery } from "@tanstack/react-query";

// TODO: Implement real API endpoints for these functions:
// - fetchVacancyLanguages
// - fetchVacancyManagers
// - fetchVacancySkills

// Stub implementations until real API is available
const fetchVacancyLanguages = async (): Promise<VacancyLanguageOption[]> => {
    return [
      { id: 'lang-ru', label: 'Русский' },
      { id: 'lang-en', label: 'Английский' },
      { id: 'lang-de', label: 'Немецкий' },
      { id: 'lang-fr', label: 'Французский' },
    ];
};

export const useVacancyLanguages = () => {
    return useQuery<VacancyLanguageOption[]>({
      queryKey: vacancyCreationKeys.languages(),
      queryFn: fetchVacancyLanguages,
      staleTime: 60 * 60 * 1000,
    });
}