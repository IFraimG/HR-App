
// Маппинг опыта работы
export const mapExperienceLevel = (
    level: 'no_experience' | 'intern' | 'one_three' | 'three_six' | 'six_plus'
  ): 'нет опыта' | 'стажер' | 'от 1 года до 3 лет' | 'от 3 до 6 лет' | 'более 6 лет' => {
    const mapping = {
      no_experience: 'нет опыта' as const,
      intern: 'стажер' as const,
      one_three: 'от 1 года до 3 лет' as const,
      three_six: 'от 3 до 6 лет' as const,
      six_plus: 'более 6 лет' as const,
    };
    return mapping[level];
};