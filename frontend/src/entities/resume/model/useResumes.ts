import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getCandidateMiniProfile,
  getCandidateResumes,
  getResumeById,
  getMyResume,
  createResume,
  updateResume,
  updateMyResume,
  deleteResume,
} from '../api/resumeApi';
import type { CandidateProfileMini, Resume } from '../types';

export const resumeKeys = {
  all: ['resumes'] as const,
  list: () => [...resumeKeys.all, 'list'] as const,
  detail: (id: string) => [...resumeKeys.all, id] as const,
  myResume: (id?: string) => [...resumeKeys.all, 'me', id || 'default'] as const,
  profileMini: () => [...resumeKeys.all, 'profile-mini'] as const,
};

export const useCandidateResumes = () => {
  return useQuery<Resume[]>({
    queryKey: resumeKeys.list(),
    queryFn: getCandidateResumes,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useCandidateProfileMini = () => {
  return useQuery<CandidateProfileMini>({
    queryKey: resumeKeys.profileMini(),
    queryFn: getCandidateMiniProfile,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useResume = (id: string) => {
  return useQuery<Resume>({
    queryKey: resumeKeys.detail(id),
    queryFn: () => getResumeById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useMyResume = (id?: string) => {
  return useQuery<Resume>({
    queryKey: resumeKeys.myResume(id),
    queryFn: () => getMyResume(id),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useCreateResume = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createResume,
    onSuccess: () => {
      // Invalidate and refetch resumes list
      queryClient.invalidateQueries({ queryKey: resumeKeys.list() });
    },
  });
};

export const useUpdateResume = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Resume> }) =>
      updateResume(id, data),
    onSuccess: (data) => {
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: resumeKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: resumeKeys.list() });
    },
  });
};

export const useUpdateMyResume = (resumeId?: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<Resume>) => updateMyResume(data, resumeId),
    onSuccess: (data) => {
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: resumeKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: resumeKeys.myResume(resumeId) });
      queryClient.invalidateQueries({ queryKey: resumeKeys.list() });
    },
  });
};

export const useDeleteResume = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deleteResume(id),
    onSuccess: () => {
      // Invalidate and refetch resumes list
      queryClient.invalidateQueries({ queryKey: resumeKeys.list() });
    },
  });
};

