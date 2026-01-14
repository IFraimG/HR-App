import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSubmitTest, transformTestDataQuestions } from '@entities/test';
import { TestQuestion } from '@widgets/test-question';
import { Button } from '@shared/ui/Button';
import { Textarea } from '@shared/ui/Textarea';
import { Modal } from '@shared/ui/Modal';
import { useVacancy } from '@entities/vacancy';
import { createApplication } from '@entities/application';
import { Answer } from '@shared/lib';

export const CandidateTestPage = () => {
  const { vacancyId } = useParams<{ vacancyId: string }>();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Record<string, Answer['value']>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [coverLetter, setCoverLetter] = useState<string>('');
  const [isDuplicateApplicationModalOpen, setIsDuplicateApplicationModalOpen] = useState(false);

  const { data: vacancy, isLoading: isLoadingVacancy, error: vacancyError } = useVacancy(vacancyId || '');
  const submitMutation = useSubmitTest();

  // Получаем вопросы из test_data вакансии
  const questions = useMemo(() => {
    if (!vacancy?.test_data) {
      return [];
    }
    return transformTestDataQuestions(vacancy.test_data);
  }, [vacancy?.test_data]);

  const isLoading = isLoadingVacancy;
  const error = vacancyError;

  const handleAnswerChange = (questionId: string, value: Answer['value']) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
    // Clear error for this question when user starts answering
    if (errors[questionId]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[questionId];
        return newErrors;
      });
    }
  }

  const handleCoverLetterChange = (value: string) => {
    setCoverLetter(value);
    // Clear error when user starts typing
    if (errors.coverLetter) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.coverLetter;
        return newErrors;
      });
    }
  };

  const validateAnswers = (): boolean => {
    if (!questions) return false;

    const newErrors: Record<string, string> = {};

    questions.forEach((question) => {
      const isRequired = question.required !== false;
      const answer = answers[question.id];

      if (isRequired) {
        if (answer === undefined || answer === null || answer === '') {
          newErrors[question.id] = 'Ответ обязателен';
        } else if (Array.isArray(answer) && answer.length === 0) {
          newErrors[question.id] = 'Выберите хотя бы один вариант';
        }
      }
    });

    // Validate cover letter - it's mandatory
    if (!coverLetter || coverLetter.trim() === '') {
      newErrors.coverLetter = 'Сопроводительное письмо обязательно';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!vacancyId || !questions) return;

    if (!validateAnswers()) {
      return;
    }

    if (!vacancy?.test_id) {
      alert('Тест не найден для этой вакансии');
      return;
    }

    const answerPayload = questions.map((question) => {
      const answerValue = answers[question.id];
      let defaultValue: Answer['value'];
      
      if (answerValue !== undefined) {
        defaultValue = answerValue;
      } else {
        // Set appropriate default based on question type
        switch (question.type) {
          case 'text':
            defaultValue = '';
            break;
          case 'number':
            defaultValue = 0;
            break;
          case 'boolean':
            defaultValue = false;
            break;
          case 'multiple_choice':
            defaultValue = [];
            break;
          case 'single_choice':
            defaultValue = '';
            break;
          default:
            defaultValue = '';
        }
      }
      
      return {
        questionId: question.id,
        value: defaultValue,
      };
    });

    try {
      // First, create the application
      const applicationData = await createApplication(
        Number(vacancyId),
        coverLetter,
        vacancy.test_id
      );

      // Then, submit the test
      await submitMutation.mutateAsync({
        applicationId: applicationData.id,
        testId: vacancy.test_id,
        vacancyId,
        answers: answerPayload as any,
      });

      // Navigate back to vacancy page on success
      navigate(`/candidate/vacancies/${vacancyId}`);
    } catch (error: any) {
      // Проверяем, является ли это ошибкой о повторном отклике
      const errorDetail = error?.response?.data?.detail || '';
      if (errorDetail.includes('Вы уже отправили отклик') || errorDetail.includes('Application already exists')) {
        setIsDuplicateApplicationModalOpen(true);
      } else {
        alert('Ошибка при отправке теста. Попробуйте еще раз.');
      }
    }
  };

  const handleCancel = () => {
    navigate(`/candidate/vacancies/${vacancyId}`);
  };


  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4">
        <div className="space-y-6">
          <div className="h-8 bg-gray-200 animate-pulse rounded-lg" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-gray-200 animate-pulse rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Проверяем наличие test_data только после полной загрузки вакансии
  if (!isLoadingVacancy && vacancy && (!vacancy.test_data || !vacancy.test_data.questions || vacancy.test_data.questions.length === 0)) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4">
        <div className="p-6 bg-gray-50 border border-gray-200 rounded-lg">
          <p className="text-gray-800 mb-4">
            Для этой вакансии не назначен тест.
          </p>
          <Button onClick={() => navigate(`/candidate/vacancies/${vacancyId}`)} variant="outline">
            Вернуться к вакансии
          </Button>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4">
        <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 mb-4">
            Произошла ошибка при загрузке теста. Попробуйте обновить страницу.
          </p>
          <Button onClick={() => window.location.reload()} variant="outline">
            Обновить страницу
          </Button>
        </div>
      </div>
    );
  }

  if (!isLoading && (!questions || questions.length === 0)) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4">
        <div className="p-6 bg-gray-50 rounded-lg text-center">
          <p className="text-gray-600 mb-4">Тест не найден</p>
          <Button onClick={() => navigate(`/candidate/vacancies/${vacancyId}`)} variant="outline">
            Вернуться к вакансии
          </Button>
        </div>
      </div>
    );
  }

  const currentQuestionIndex = 0; // For future pagination if needed
  const totalQuestions = questions.length;

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Тест по вакансии</h1>
          {vacancy && (
            <p className="text-lg text-gray-600 mb-2">{vacancy.title}</p>
          )}
          <p className="text-sm text-gray-500">
            Вопрос {currentQuestionIndex + 1} из {totalQuestions}
          </p>
        </div>

        {/* Questions */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {questions.map((question) => (
            <div
              key={question.id}
              className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm"
            >
              <TestQuestion
                question={question}
                value={answers[question.id]}
                onChange={(value) => handleAnswerChange(question.id, value)}
                error={errors[question.id]}
              />
            </div>
          ))}

          {/* Cover Letter */}
          <div className="p-6 bg-white border border-gray-200 rounded-lg shadow-sm">
            <Textarea
              label="Сопроводительное письмо"
              value={coverLetter}
              onChange={(e) => handleCoverLetterChange(e.target.value)}
              placeholder="Напишите сопроводительное письмо"
              rows={6}
              maxLength={300}
              required
              className="w-full"
              error={errors.coverLetter}
            />
            <p className="mt-2 text-xs text-gray-500">
              {coverLetter.length} / 300 символов
            </p>
          </div>

          {/* Submit buttons */}
          <div className="flex gap-4 pt-4 border-t border-gray-200">
            <Button
              type="submit"
              className="flex-1"
              isLoading={submitMutation.isPending}
              disabled={submitMutation.isPending}
            >
              Отправить тест
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={submitMutation.isPending}
            >
              Отмена
            </Button>
          </div>
        </form>
      </div>

      {/* Модальное окно для повторного отклика */}
      <Modal
        isOpen={isDuplicateApplicationModalOpen}
        onClose={() => setIsDuplicateApplicationModalOpen(false)}
        title="Повторный отклик"
        className="max-w-md"
      >
        <div className="px-6 py-4">
          <p className="text-gray-700 mb-6">
            Вы уже отправили отклик. Повторный отклик не требуется. Если возникли вопросы — напишите в поддержку.
          </p>
          <div className="flex justify-end">
            <Button
              onClick={() => {
                setIsDuplicateApplicationModalOpen(false);
                navigate(`/candidate/vacancies/${vacancyId}`);
              }}
              className="bg-color-1 hover:bg-color-1/90 text-white"
            >
              Понятно
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

