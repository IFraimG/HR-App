import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { useMyResume } from '@entities/resume';
import { useResumeEditStore } from '@features/resume-edit';
import { ResumeEditLoader } from '@widgets/loaders';
import { ResumeEditError } from '@widgets/errors';
import { ResumeEditComponent } from '@features/resume-edit';


export const ResumeEditPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: resume, isLoading, error } = useMyResume(id);

  const initializeFormData = useResumeEditStore((state) => state.initializeFormData)

  const errors = useResumeEditStore((state) => state.errors)

  const [successMessage, setSuccessMessage] = useState('');

  // Initialize form with resume data
  useEffect(() => {
    if (resume) {
      initializeFormData(resume)
    }
  }, [resume])



  if (isLoading) {
    <ResumeEditLoader />
  }

  if (error) {
    <ResumeEditError />
  }

  if (!resume) {
    return null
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

        <ResumeEditComponent id={ id } setSuccessMessage={setSuccessMessage}  />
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

