import { ResumeData, SaveResumeResponse } from "@entities/guest-test";
import { BackendResumeResponse } from "@shared/api";
import { apiClient } from "@shared/config/api";


export const saveResume = async (vacancyId: number, resumeData: ResumeData): Promise<BackendResumeResponse & SaveResumeResponse> => {
    const { data } = await apiClient.post<BackendResumeResponse>('/resumes', {
        body: {
            ...resumeData,
            position: resumeData.positionTitle,
            salaryInfo: {
                ...resumeData.salary,
                type: resumeData.salary?.mode
            },
            about_me: resumeData.about,
            employment_type: resumeData.employmentType,
            phone: resumeData.phone,
            email: resumeData.email,
            citizenship: resumeData.citizenship,
            education_level: resumeData.education?.level,
            education_institution: resumeData.education?.institution,
            education_specialization: resumeData.education?.specialization,
            education_year: resumeData.education?.graduationYear,
            skills: resumeData.skills,
            languages: resumeData.languages,
            work_experience: resumeData.experiences
            
        }
    });
    console.log(data)
    return {
        ...data,
        success: true,
        message: 'Резюме успешно сохранено',
    };
}