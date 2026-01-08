import { vacancyCreationKeys, VacancyManagerOption } from "@entities/vacancy";
import { useQuery } from "@tanstack/react-query";


// TODO: Implement real API endpoints for these functions:
// - fetchVacancyLanguages
// - fetchVacancyManagers
// - fetchVacancySkills

// Stub implementations until real API is available

const fetchVacancyManagers = async (): Promise<VacancyManagerOption[]> => {
    return [];
  };

export const useVacancyManagers = () => {
    return useQuery<VacancyManagerOption[]>({
      queryKey: vacancyCreationKeys.managers(),
      queryFn: fetchVacancyManagers,
      staleTime: 10 * 60 * 1000,
    });
  };