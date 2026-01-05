import { CandidateProfileMini } from "@entities/resume";
import { apiClient } from "@shared/config/api";

export const getCandidateMiniProfile = async (): Promise<CandidateProfileMini> => {
    const { data } = await apiClient.get<CandidateProfileMini>('/candidate/profile-mini');
    return data;
  };