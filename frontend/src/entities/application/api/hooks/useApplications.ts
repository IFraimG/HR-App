import { applicationKeys, getApplications, Application } from "@entities/application";
import { useQuery } from "@tanstack/react-query";


export const useApplications = () => {
  return useQuery<Application[]>({
    queryKey: applicationKeys.list(),
    queryFn: getApplications,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
