import { useState, useEffect } from 'react';
import { Button } from '@shared/ui/Button';
import type { ResumeData } from '@entities/guest-test';
// import { importFromHH } from '@entities/guest-test';
import { useGuestTestMainStore } from '@entities/guest-test/store/useGuestTestMainStore';
import { ResumeWorkExperience } from './ResumeWorkExperience';
import { useResumeBuilderStore } from '@features/resume-builder-step';
import { ResumeBuilderSkills } from './ResumeBuilderSkills';
import { ResumeBuilderAbout } from './ResumeBuilderAbout';
import { ResumeBuilderEducation } from './ResumeBuilderEducation';
// import { ResumeBuilderContacts } from './ResumeBuilderContacts';
// import { ResumeBuilderPosition } from './ResumeBuilderPosition';
import { saveResume } from '@entities/test';


interface ResumeBuilderStepProps {
  onComplete: () => void;
  onBack: () => void;
}

export const ResumeBuilderStep = ({ onComplete, onBack }: ResumeBuilderStepProps) => {
  const formData = useResumeBuilderStore((state) => state.formData)
  const errors = useResumeBuilderStore((state) => state.errors)
  
  // const vacancyId = useGuestTestMainStore((state) => state.vacancyId)

  const steps = useGuestTestMainStore((state) => state.steps)
  const updateResumeData = useGuestTestMainStore((state) => state.updateResumeData)
  const updateResumeIdData  = useGuestTestMainStore((state) => state.updateResumeIdData)
  const completeStep = useGuestTestMainStore((state) => state.completeStep)
  const setStepError = useGuestTestMainStore((state) => state.setStepError)
  const initContactDataToFormData = useResumeBuilderStore((state) => state.initContactDataToFormData)
  const loadFormData = useResumeBuilderStore((state) => state.loadFormData)
  const handleInputChangeStore = useResumeBuilderStore((state) => state.handleInputChange)
  const updateErrorsInHandleInputChange = useResumeBuilderStore((state) => state.updateErrorsInHandleInputChange)
  const validateForm = useResumeBuilderStore((state) => state.validateForm)
  
  const resumeStep = steps.resume;

  // const [isImporting, setIsImporting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const contactData = steps.contact.data;
    initContactDataToFormData(contactData)
  }, [])

  // Load saved data on mount
  useEffect(() => {
    if (resumeStep.data) {
      loadFormData(resumeStep.data)
    }
  }, [resumeStep.data]);

  const handleInputChange = (field: keyof ResumeData, value: any) => {
    handleInputChangeStore(field, value)
    // Auto-save to store
    updateResumeData({ ...formData, [field]: value });
    
    if (errors[field]) {
      updateErrorsInHandleInputChange(errors, field)
    }
  };

  // NOT USED
  // const handleImportFromHH = async () => {
  //   setIsImporting(true);
  //   setStepError('resume', undefined);

  //   try {
      // const response = await importFromHH(vacancyId);

  //     if (response.success && response.resumeData) {
  //       loadFormData(formData, response.resumeData)
  //       updateResumeData({ ...formData, ...response.resumeData }, parseInt(response.resumeData?.id));
  //     } else {
  //       setStepError('resume', response.error || 'Не удалось импортировать резюме');
  //     }
  //   } catch (error) {
  //     console.error('Failed to import from HH:', error);
  //     setStepError('resume', 'Ошибка при импорте. Заполните форму вручную.');
  //   } finally {
  //     setIsImporting(false);
  //   }
  // };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm(formData)) {
      console.log("iiiiii")
      return;
    }

    setIsSaving(true);
    setStepError('resume', undefined);

    try {
      console.log("iiii")
      const response = await saveResume(formData);

      if (response.success) {
        updateResumeIdData(formData, response.id);
        completeStep('resume');
        onComplete();
      } else {
        setStepError('resume', response.message || 'Ошибка сохранения резюме');
      }
    } catch (error) {
      console.error('Failed to save resume:', error);
      setStepError('resume', 'Ошибка при сохранении. Попробуйте еще раз.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* NOT USED! */}
      {/* <div className="flex items-center justify-between"> */}
        {/* <div>
          <h2 className="text-2xl font-bold text-gray-900">Шаг 2: Резюме</h2>
          <p className="text-sm text-gray-600 mt-1">
            Импортируйте резюме из HH.ru или заполните вручную
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleImportFromHH}
          isLoading={isImporting}
          disabled={isImporting}
        >
          {isImporting ? 'Импорт...' : 'Импортировать из HH'}
        </Button>
      </div>

      {resumeStep.error && (
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <p className="text-sm text-yellow-800">{resumeStep.error}</p>
        </div>
      )} */}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Position and Preferences */}
        {/* NOT USED */}
        {/* <ResumeBuilderPosition formData={ formData } errors={ errors } handleInputChange={ handleInputChange } /> */}

        {/* Contacts */}
        {/* NOT USED */}
        {/* <ResumeBuilderContacts formData={ formData } errors={ errors } handleInputChange={ handleInputChange } /> */}

        {/* About */}
        <ResumeBuilderAbout formData={ formData } handleInputChange={handleInputChange} />

        {/* Education */}
        <ResumeBuilderEducation />

        {/* Skills and Languages */}
        <ResumeBuilderSkills handleInputChange={ handleInputChange } />

        {/* Work Experience */}
        <ResumeWorkExperience />

        {/* Submit Buttons */}
        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            disabled={isSaving}
          >
            Назад
          </Button>
          <Button
            type="submit"
            className="flex-1"
            isLoading={isSaving}
            disabled={isSaving}
          >
            {isSaving ? 'Сохранение...' : 'Продолжить'}
          </Button>
        </div>
      </form>
    </div>
  );
};

