import { useNavigate } from "react-router-dom";
import { SummaryCardComponent } from "./SummaryCardComponent";
import { ContactsCardComponent } from "./ContactsCardComponent";
import { AboutBlockComponent } from "./AboutBlockComponent";
import { EducationBlockComponent } from "./EducationBlockComponent";
import { SkillsComponent } from "./SkillsComponent";
import { WorkExperienceComponent } from "./WorkExperienceComponent";
import { Button } from "@shared/ui/Button";
import { useResumeEditStore } from "@features/resume-edit";
import { useUpdateMyResume } from "@entities/resume";

interface ResumeEditComponentProps {
    id: string | undefined
    setSuccessMessage: (value: string) => void
}

export const ResumeEditComponent = ({ id, setSuccessMessage }: ResumeEditComponentProps) => {
    const navigate = useNavigate();
   
    const validateFormStore = useResumeEditStore((state) => state.validateForm)

    const updateMutation = useUpdateMyResume(id);
    const updateErrors = useResumeEditStore((state) => state.updateErrors)


    const formData = useResumeEditStore((state) => state.formData)

    const validateForm = (): boolean => {
        return validateFormStore(formData)
    }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage('')
    updateErrors({})

    if (!validateForm()) {
      return;
    }

    try {
      // Используем PUT /resumes/me для сохранения резюме
      // Убеждаемся, что все поля отправляются, даже если они пустые
      const dataToSend: Partial<typeof formData> = {
        positionTitle: formData.positionTitle,
        salary: formData.salary,
        employmentType: formData.employmentType,
        phone: formData.phone,
        email: formData.email,
        about: formData.about,
        citizenship: formData.citizenship,
        education: {
          level: formData.education.level,
          institution: formData.education.institution,
          faculty: formData.education.faculty,
          specialization: formData.education.specialization,
          graduationYear: formData.education.graduationYear,
        },
        skills: formData.skills,
        languages: formData.languages,
        experiences: formData.experiences,
      };
      
      await updateMutation.mutateAsync(dataToSend)

      setSuccessMessage('Резюме успешно сохранено')
      setTimeout(() => {
        navigate('/candidate/resumes')
      }, 1500);
    } catch (error) {
      updateErrors({ submit: 'Ошибка при сохранении. Попробуйте еще раз.' })
    }
  };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 1. Summary Card */}
          <SummaryCardComponent />

          {/* 2. Contacts Card */}
          <ContactsCardComponent />

          {/* 3. About Block */}
          <AboutBlockComponent />

          {/* 4. Education Block */}
          <EducationBlockComponent />

          {/* 5. Skills Block */}
          <SkillsComponent />

          {/* 6. Work Experience Blocks */}
          <WorkExperienceComponent />

          {/* Submit Button */}
          <div className="flex gap-3">
            <Button type="submit" size="lg" isLoading={updateMutation.isPending}>
              Сохранить
            </Button>
          </div>
        </form>
    )
}