import { VacancySkill } from "@entities/vacancy"

// Преобразование навыков из строк в объекты VacancySkill
export const transformSkills = (skills?: string[]): VacancySkill[] => {
    if (!skills || skills.length === 0) return [];
    
    return skills.map((skill, index) => ({
      id: `skill-${index}-${Date.now()}`,
      name: skill,
    }));
};