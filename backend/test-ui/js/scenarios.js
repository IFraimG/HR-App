import { RankingScenario } from './ranking-scenario.js';

export const scenarios = [
    {
        id: 'ranking-test',
        title: '🎯 Тест ранжирования кандидатов',
        description: 'Создает вакансию и 5 кандидатов с разной степенью соответствия. Проверяет правильность ранжирования по ML score.',
        scenarioClass: RankingScenario
    }
];

