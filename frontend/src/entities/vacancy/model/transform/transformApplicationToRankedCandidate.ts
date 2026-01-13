

import { RankedCandidate } from "@entities/vacancy";
import { calculateTotalTestScore } from "@shared/lib";

export const transformApplicationToRankedCandidate = (app: any): RankedCandidate => {
  /* =======================
     Full name
     ======================= */
  const fullName =
    app.resume?.email ||
    app.resume?.phone ||
    `Кандидат #${app.id}`;

  /* =======================
     Age (нет date_of_birth)
     ======================= */
  const age: number | null = null;

  /* =======================
     Experience
     ======================= */
  const experienceMonths =
    app.experience_months !== null && app.experience_months !== undefined
      ? app.experience_months
      : null;

  const experienceYears =
    experienceMonths !== null
      ? Math.round((experienceMonths / 12) * 10) / 10
      : null;

  /* =======================
     Level
     ======================= */
  const level =
    experienceYears === null
      ? "Не указано"
      : experienceYears < 1
      ? "Junior"
      : experienceYears < 3
      ? "Middle"
      : "Senior";

  /* =======================
     Overall score (ML)
     ======================= */
  const overallScore =
    app.score !== null && app.score !== undefined
      ? app.score > 1
        ? Math.round(app.score)
        : Math.round(app.score * 100)
      : 0;

  /* =======================
     Match score (skills)
     ======================= */
  const matchScore =
    Array.isArray(app.matched_skills) && app.matched_skills.length > 0
      ? Math.min(100, Math.round((app.matched_skills.length / 20) * 100))
      : 0;

  /* =======================
     Test score
     ======================= */
  let testScore: { earned: number; total: number } | null = null;

  if (app.test_score !== null && app.test_score !== undefined) {
    const total =
      calculateTotalTestScore(app.test_answers) ?? app.test_score * 2;

    testScore = {
      earned: Math.round(app.test_score),
      total: Math.round(total),
    };
  } else if (Array.isArray(app.test_answers)) {
    const earned = calculateTotalTestScore(app.test_answers);
    if (earned !== null) {
      testScore = {
        earned: Math.round(earned),
        total: Math.round(earned * 1.2),
      };
    }
  }
  return {
      id: String(app.id), // Use application ID for operations
      fullName,
      age,
      level,
      experienceYears,
      experienceMonths,
      overallScore,
      matchScore,
      testScore,
      coverLetter: app.cover_letter || null,
      reason: app.reason || null,
      isFavorite: false, // Default to false, can be managed separately
      resumeId: app.resume_id,
      status: app.status || 'applied',
      archived: app.archived || false,
      supportData: app.json_logs.request_data
  };
};