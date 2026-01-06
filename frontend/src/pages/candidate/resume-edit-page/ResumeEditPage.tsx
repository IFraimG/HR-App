import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { useMyResume, useUpdateMyResume } from '@entities/resume';
import { useResumeEditStore } from '@features/resume-edit';
import { WorkExperienceComponent } from './ui/WorkExperienceComponent';
import { ContactsCardComponent } from './ui/ContactsCardComponent';
import { SkillsComponent } from './ui/SkillsComponent';
import { EducationBlockComponent } from './ui/EducationBlockComponent';
import { AboutBlockComponent } from './ui/AboutBlockComponent';
import { SummaryCardComponent } from './ui/SummaryCardComponent';


export const ResumeEditPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: resume, isLoading, error } = useMyResume(id);
  const updateMutation = useUpdateMyResume(id);

  const formData = useResumeEditStore((state) => state.formData)
  const initializeFormData = useResumeEditStore((state) => state.initializeFormData)
  
  const validateFormStore = useResumeEditStore((state) => state.validateForm)

  const errors = useResumeEditStore((state) => state.errors)
  const updateErrors = useResumeEditStore((state) => state.updateErrors)


  const [successMessage, setSuccessMessage] = useState('');

  // Initialize form with resume data
  useEffect(() => {
    if (resume) {
      initializeFormData(resume)
    }
  }, [resume])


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
      
      await updateMutation.mutateAsync(dataToSend);

      setSuccessMessage('Резюме успешно сохранено');
      setTimeout(() => {
        navigate('/candidate/resumes');
      }, 1500);
    } catch (error) {
      updateErrors({ submit: 'Ошибка при сохранении. Попробуйте еще раз.' });
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
        <div className="space-y-4">
          <div className="h-8 bg-gray-200 animate-pulse rounded-lg" />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-64 bg-gray-200 animate-pulse rounded-lg" />
          ))}
        </div>
        <div className="h-96 bg-gray-200 animate-pulse rounded-lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600 mb-4">Ошибка при загрузке резюме</p>
        <Button variant="outline" onClick={() => navigate('/candidate/resumes')}>
          Вернуться к списку резюме
        </Button>
      </div>
    );
  }

  if (!resume) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
      {/* Main Column - Form */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Редактировать резюме</h1>
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                // TODO: Implement import from hh.ru
              }}
            >
              Импортировать резюме из hh.ru
            </Button>
          </div>
        </div>

        {successMessage && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-600">{successMessage}</p>
          </div>
        )}

        {errors.submit && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600">{errors.submit}</p>
          </div>
        )}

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
      </div>

      {/* Right Column - Placeholder */}
      <div className="hidden lg:block">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-gray-500">Дополнительная информация</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

