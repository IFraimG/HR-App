import { useState, useMemo } from 'react';
// import { Card, CardContent } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { Textarea } from '@shared/ui/Textarea';
import { TestQuestion } from '@widgets/test-question';
import { submitTest, transformTestDataQuestions } from '@entities/test';
import { useGuestTestMainStore } from '@entities/guest-test';
import { Answer } from '@shared/lib';
import { useVacancy } from '@entities/vacancy';
import { useParams } from 'react-router-dom';
import { createTestApplication } from '@entities/application';
import { symbolsConstraints } from '@shared/config/symbolsConstraints';

interface TestStepProps {
  onComplete: () => void;
  onBack: () => void;
}

export const TestStep = ({ onComplete, onBack }: TestStepProps) => {   
  const steps = useGuestTestMainStore((state) => state.steps)
  const updateTestData = useGuestTestMainStore((state) => state.updateTestData)
  const completeStep = useGuestTestMainStore((state) => state.completeStep)
  const setStepError = useGuestTestMainStore((state) => state.setStepError)
  const setSubmitting = useGuestTestMainStore((state) => state.setSubmitting)
  const resumeId = useGuestTestMainStore((state) => state.resume_id)

  const testStep = steps.test;
  const { vacancyId } = useParams<{ vacancyId: string }>();


  const { data: vacancy, isLoading: isLoadingVacancy, error: vacancyError } = useVacancy(vacancyId!);

  // const [answers, setAnswers] = useState<Record<string, Answer['value']>>(
  //   testStep.data?.answers || {}
  // );
  // const [coverLetter, setCoverLetter] = useState(testStep.data?.coverLetter || '');
  const answers = testStep.data?.answers ?? {};
  const coverLetter = testStep.data?.coverLetter ?? '';


  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmittingTest, setIsSubmittingTest] = useState(false);

  // Get questions from vacancy test_data
  const questions = useMemo(() => {
    if (!vacancy?.test_data) {
      return [];
    }
    return transformTestDataQuestions(vacancy.test_data);
  }, [vacancy?.test_data]);

  // Load saved data on mount
  // useEffect(() => {
  //   if (testStep.data) {
  //     setAnswers(prev => prev !== testStep.data?.answers ? testStep!.data!.answers : prev )
  //     setCoverLetter(prev => prev !== testStep.data?.coverLetter ? testStep!.data!.coverLetter : prev)
  //   }
  // }, [testStep.data?.answers, testStep.data?.coverLetter]);

  // Auto-save answers and cover letter to store
  // useEffect(() => {
  //   updateTestData({ answers, coverLetter });
  // }, [answers, coverLetter, updateTestData]);
  // useEffect(() => {
  //   if (
  //     testStep.data?.answers !== answers ||
  //     testStep.data?.coverLetter !== coverLetter
  //   ) {
  //     updateTestData({ answers, coverLetter });
  //   }
  // }, [answers, coverLetter]);

  const handleAnswerChange = (questionId: string, value: Answer['value']) => {
    
    // setAnswers((prev) => ({
    //   ...prev,
    //   [questionId]: value,
    // }));
    updateTestData({
      answers: {
        ...answers,
        [questionId]: value,
      },
      coverLetter,
    });

    // Clear error for this question
    if (errors[questionId]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[questionId];
        return newErrors;
      });
    }
  };

  const handleCoverLetterChange = (value: string) => {
    // setCoverLetter(value);
    updateTestData({
      answers,
      coverLetter: value,
    });
    
    // Clear error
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

    // Validate cover letter
    if (!coverLetter || coverLetter.trim() === '') {
      newErrors.coverLetter = 'Сопроводительное письмо обязательно';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (!validateAnswers()) return;
    console.log(vacancy)
    if (!vacancy?.test_id) {
      setStepError('test', 'Тест не найден');
      return;
    }
  
    setIsSubmittingTest(true);
    setSubmitting(true);
    setStepError('test', undefined);
  
    // 👉 преобразуем answers в формат API
    const formattedAnswers = questions.map((question) => {
      const value = answers[question.id];
      console.log("question", question)
      console.log("value", value)
  
      const answerValue = (value != undefined ? value : (question.type === 'multiple_choice' ? [] : ''))
      return {
        question_id: question.id,
        answer: {
          value: answerValue,
          questionId: question.id
        }
      };
    });
  
    try {
      const applicationData = await createTestApplication(parseInt(vacancyId!), coverLetter, vacancy.test_id, resumeId)
  
      if (applicationData != null) {
        try {
          // ECONNABORTED
          await submitTest(applicationData.id, {
            testId: vacancy.test_id,
            applicationId: applicationData.id,
            vacancyId: vacancyId || '',
            answers: formattedAnswers,
          })
          completeStep('test');
          onComplete();
        } catch (error: any) {
          if (error.code == 'ECONNABORTED') {
            completeStep('test');
            onComplete(); 
          } else {
            console.log(error)
          }
        }
      } else {
        setStepError(
          'test',
          // response.message || 'Ошибка при отправке теста'
          'Ошибка при отправке теста'
        );
      }
    } catch (error) {
      console.error('Failed to submit test:', error);
      setStepError('test', 'Ошибка при отправке. Попробуйте еще раз.');
    } finally {
      setIsSubmittingTest(false);
      setSubmitting(false);
    }
  };
  

  if (isLoadingVacancy) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 animate-pulse rounded-lg" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-48 bg-gray-200 animate-pulse rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (vacancyError) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-800 mb-4">
          Произошла ошибка при загрузке теста. Попробуйте обновить страницу.
        </p>
        <Button onClick={() => window.location.reload()} variant="outline">
          Обновить страницу
        </Button>
      </div>
    );
  }

  // if (!test?.test_data || !questions || questions.length === 0) {
  //   return (
  //     <div className="p-6 bg-gray-50 border border-gray-200 rounded-lg">
  //       <p className="text-gray-800 mb-4">Для этой вакансии не назначен тест.</p>
  //       <Button onClick={onBack} variant="outline">
  //         Вернуться назад
  //       </Button>
  //     </div>
  //   );
  // }

  const totalQuestions = questions.length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Шаг 3: Тест по вакансии</h2>
        {vacancy && <p className="text-lg text-gray-600 mt-1">{vacancy?.title}</p>}
        <p className="text-sm text-gray-500 mt-2">Вопросов: {totalQuestions}</p>
      </div>

      {testStep.error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{testStep.error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Questions */}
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
            maxLength={symbolsConstraints.candidateLetter}
            required
            className="w-full"
            error={errors.coverLetter}
          />
          <p className="mt-2 text-xs text-gray-500">{coverLetter.length} / {symbolsConstraints.candidateLetter} символов</p>
        </div>

        {/* Submit buttons */}
        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <Button
            type="button"
            variant="outline"
            onClick={onBack}
            disabled={isSubmittingTest}
          >
            Назад
          </Button>
          <Button
            type="submit"
            className="flex-1"
            isLoading={isSubmittingTest}
            disabled={isSubmittingTest}
          >
            {isSubmittingTest ? 'Отправка...' : 'Отправить тест'}
          </Button>
        </div>
      </form>
    </div>
  );
};

