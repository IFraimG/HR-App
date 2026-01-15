import { ResumeData, SaveResumeResponse } from "@entities/guest-test";
import { transformResumeForUpdate } from "@entities/resume";
import { BackendResumeResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";


export const saveResume = async (resumeData: ResumeData): Promise<BackendResumeResponse & SaveResumeResponse> => {
    const payload = transformResumeForUpdate(resumeData);
    console.log({
        ...payload,
        employment_type: "Полная занятость",
        position: "",
        salary_info: {
            from: resumeData.salary?.from || 0,
            to: resumeData.salary?.to || 0,
            currency: resumeData.salary?.currency,
            type: resumeData.salary?.mode
        },
    })
//     console.log({
//         position: "Полная занятость",
//         salaryInfo: {
//             ...resumeData.salary,
//             from: resumeData.salary?.from,
//             to: resumeData.salary?.to,
//             currency: resumeData.salary?.currency,
//             type: resumeData.salary?.mode
//         },
//         about_me: resumeData.about,
//         employment_type: "Полная занятость",
//         phone: resumeData.phone,
//         email: resumeData.email,
//         citizenship: resumeData.citizenship,
//         education_level: resumeData.education?.level,
//         education_institution: resumeData.education?.institution,
//         education_specialization: resumeData.education?.specialization,
//         education_year: resumeData.education?.graduationYear,
//         skills: resumeData.skills,
//         languages: resumeData.languages,
//         work_experience: resumeData.experiences
// })
    const { data } = await apiClient.post<BackendResumeResponse>('/resumes', {
        ...payload,
        employment_type: "Полная занятость",
        position: "",
        salary_info: {
            from: resumeData.salary?.from || 0,
            to: resumeData.salary?.to || 0,
            currency: resumeData.salary?.currency,
            type: resumeData.salary?.mode
        },
    });
    console.log(data)
    return {
        ...data,
        success: true,
        message: 'Резюме успешно сохранено',
    };
}