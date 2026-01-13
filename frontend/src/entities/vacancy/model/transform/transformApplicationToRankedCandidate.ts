// import { RankedCandidate } from "@entities/vacancy";
// import { BackendApplicationResponse } from "@shared/api";
// import { calculateAge, calculateTotalTestScore } from "@shared/lib";

// // Transform backend application to RankedCandidate
// export const transformApplicationToRankedCandidate = (app: BackendApplicationResponse): RankedCandidate => {
//     // Get candidate name
//     const fullName = app.candidate
//       ? `${app.candidate.first_name} ${app.candidate.last_name}`.trim()
//       : `Кандидат #${app.user_id}`;
  
//     // Get age
//     const age = app.resume?.date_of_birth
//       ? calculateAge(app.resume.date_of_birth)
//       : null;
  
//     // Store experience months from API response for proper formatting
//     const experienceMonths = app.experience_months !== null && app.experience_months !== undefined
//       ? app.experience_months
//       : null;
    
//     // Calculate experience years from months (for filtering and level determination)
//     const experienceYears = experienceMonths !== null
//       ? Math.round((experienceMonths / 12) * 10) / 10 // Round to 1 decimal place
//       : null;
  
//     // Determine level based on experience
//     const level = experienceYears === null
//       ? 'Не указано'
//       : experienceYears < 1
//       ? 'Junior'
//       : experienceYears < 3
//       ? 'Middle'
//       : 'Senior';
  
//     // Calculate overall score (ML score as percentage, or 0 if not available)
//     // ML model may return score as decimal (0-1) or percentage (0-100)
//     const overallScore = app.score !== null && app.score !== undefined
//       ? app.score > 1 
//         ? Math.round(app.score) // Already a percentage
//         : Math.round(app.score * 100) // Convert decimal to percentage
//       : 0;
  
//     // Calculate match score (based on matched skills percentage)
//     // Since we don't have total vacancy skills count, we use a reasonable max (20 skills)
//     // This prevents inflated percentages while still showing meaningful match
//     const matchScore = app.matched_skills && app.matched_skills.length > 0
//       ? Math.min(100, Math.round((app.matched_skills.length / 20) * 100)) // Using 20 as reasonable max
//       : 0; // Show 0% if no matched skills instead of duplicating overallScore
  
//     // Calculate test score
//     let testScore: { earned: number; total: number } | null = null;
//     if (app.test_score !== null && app.test_score !== undefined) {
//       // If test_score is provided, use it
//       // We need total score - for now, estimate based on test_answers or use test_score as earned
//       const totalScore = calculateTotalTestScore(app.test_answers) || app.test_score * 2; // Estimate
//       testScore = {
//         earned: Math.round(app.test_score),
//         total: Math.round(totalScore),
//       };
//     } else if (app.test_answers && Array.isArray(app.test_answers)) {
//       const earned = calculateTotalTestScore(app.test_answers);
//       if (earned !== null) {
//         testScore = {
//           earned: Math.round(earned),
//           total: Math.round(earned * 1.2), // Estimate total as 20% more than earned
//         };
//       }
//     }
  
//     return {
//       id: String(app.id), // Use application ID for operations
//       fullName,
//       age,
//       level,
//       experienceYears,
//       experienceMonths,
//       overallScore,
//       matchScore,
//       testScore,
//       coverLetter: app.cover_letter || null,
//       reason: app.reason || null,
//       isFavorite: false, // Default to false, can be managed separately
//       resumeId: app.resume_id,
//       status: app.status || 'applied',
//       archived: app.archived || false,
//     };
//   };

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
