import { CreateVacancyPayload } from "@entities/vacancy/model/schemas";
import { useQuery } from "@tanstack/react-query";
import { managerVacancyKeys } from "./useManagerVacancies";
import { fetchManagerVacancyForm } from "../requests";

export const useManagerVacancyForm = (vacancyId?: string) => {
    return useQuery<CreateVacancyPayload>({
      queryKey: managerVacancyKeys.detail(vacancyId ?? 'new'),
      queryFn: () => fetchManagerVacancyForm(vacancyId as string),
      enabled: Boolean(vacancyId),
    });
};