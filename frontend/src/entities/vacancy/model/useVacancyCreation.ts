import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createVacancy } from '../api/vacanciesApi';
import type {
  CreateVacancyPayload,
  VacancyLanguageOption,
  VacancyManagerOption,
  VacancySkill,
} from '../types';
import { managerVacancyKeys } from './useManagerVacancies';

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

const fetchVacancyManagers = async (): Promise<VacancyManagerOption[]> => {
  return [];
};

const fetchVacancySkills = async (): Promise<VacancySkill[]> => {
  // Predefined skills list - можно будет заменить на API запрос в будущем
  const skillsList = [
    'React',
    'TypeScript',
    'JavaScript',
    'Node.js',
    'Python',
    'Java',
    'PostgreSQL',
    'MongoDB',
    'Docker',
    'AWS',
    'Git',
    'Agile',
    'Scrum',
    'Product Management',
    'UI/UX Design',
    'Next.js',
    'Vue.js',
    'Angular',
    'Redux',
    'Tailwind CSS',
    'REST API',
    'GraphQL',
    'Microservices',
    'CI/CD',
    'Linux',
    'Kubernetes',
    'Redis',
    'MySQL',
    'SQL',
    'HTML',
    'CSS',
    'SASS',
    'Less',
    'Webpack',
    'Vite',
    'Jest',
    'Cypress',
    'Selenium',
    'PHP',
    'Ruby',
    'Go',
    'Rust',
    'C++',
    'C#',
    '.NET',
    'Spring',
    'Django',
    'Flask',
    'FastAPI',
    'Express.js',
    'NestJS',
    'TensorFlow',
    'PyTorch',
    'Machine Learning',
    'Data Science',
    'Analytics',
    'Business Intelligence',
    'Tableau',
    'Power BI',
    'Excel',
    'Project Management',
    'Jira',
    'Confluence',
    'Figma',
    'Adobe XD',
    'Sketch',
    'Photoshop',
    'Illustrator',
  ];

  return skillsList.map((skill, index) => ({
    id: `skill-${index}`,
    name: skill,
  }));
};

export const vacancyCreationKeys = {
  all: ['vacancy-creation'] as const,
  managers: () => [...vacancyCreationKeys.all, 'managers'] as const,
  skills: () => [...vacancyCreationKeys.all, 'skills'] as const,
  languages: () => [...vacancyCreationKeys.all, 'languages'] as const,
};

export const useVacancyManagers = () => {
  return useQuery<VacancyManagerOption[]>({
    queryKey: vacancyCreationKeys.managers(),
    queryFn: fetchVacancyManagers,
    staleTime: 10 * 60 * 1000,
  });
};

export const useVacancySkills = () => {
  return useQuery<VacancySkill[]>({
    queryKey: vacancyCreationKeys.skills(),
    queryFn: fetchVacancySkills,
    staleTime: 60 * 60 * 1000,
  });
};

export const useVacancyLanguages = () => {
  return useQuery<VacancyLanguageOption[]>({
    queryKey: vacancyCreationKeys.languages(),
    queryFn: fetchVacancyLanguages,
    staleTime: 60 * 60 * 1000,
  });
};

export const useCreateVacancy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateVacancyPayload) => createVacancy(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('active') });
      queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('archived') });
      queryClient.invalidateQueries({ queryKey: managerVacancyKeys.list('closed') });
    },
  });
};


