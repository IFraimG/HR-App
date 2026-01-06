import { VacancySkill, vacancyCreationKeys } from "@entities/vacancy";
import { useQuery } from "@tanstack/react-query";


// TODO: Implement real API endpoints for these functions:
// - fetchVacancyLanguages
// - fetchVacancyManagers
// - fetchVacancySkills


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
}


export const useVacancySkills = () => {
    return useQuery<VacancySkill[]>({
      queryKey: vacancyCreationKeys.skills(),
      queryFn: fetchVacancySkills,
      staleTime: 60 * 60 * 1000,
    });
}