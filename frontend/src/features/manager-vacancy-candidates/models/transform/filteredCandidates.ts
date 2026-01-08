import { RankedCandidate } from "@entities/vacancy";


export const filteredCandidates = (candidates: RankedCandidate[] | undefined, filters: Record<string, any>) => {
    return candidates?.filter((candidate) => {
    // Experience filter
        if (filters.experience?.min !== undefined || filters.experience?.max !== undefined) {
        const years = candidate.experienceYears;
        if (years === null) return false;

        const min = filters.experience.min;
        const max = filters.experience.max;

        if (min !== undefined && years < min) return false;
        if (max !== undefined && years > max) return false;
        }

        // Match filter
        if (filters.match?.min !== undefined || filters.match?.max !== undefined) {
        const score = candidate.overallScore;
        const min = filters.match.min;
        const max = filters.match.max;

        if (min !== undefined && score < min) return false;
        if (max !== undefined && score > max) return false;
        }

        // Skills filter (using matchScore percentage)
        if (filters.skills?.min !== undefined || filters.skills?.max !== undefined) {
        const score = candidate.matchScore;
        const min = filters.skills.min;
        const max = filters.skills.max;

        if (min !== undefined && score < min) return false;
        if (max !== undefined && score > max) return false;
        }

        // Test filter (using percentage score)
        if (filters.test?.min !== undefined || filters.test?.max !== undefined) {
        const testScore = candidate.testScore;
        if (testScore === null || testScore === undefined) return false;

        const percentage = (testScore.earned / testScore.total) * 100;
        const min = filters.test.min;
        const max = filters.test.max;

        if (min !== undefined && percentage < min) return false;
        if (max !== undefined && percentage > max) return false;
        }

        return true;
    }) || []
}