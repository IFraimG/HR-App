import { useState, useEffect } from 'react';
import { Answer, cn, Question } from '@shared/lib';
import { symbolsConstraints } from '@shared/config/symbolsConstraints';

interface TestQuestionProps {
  question: Question
  value: Answer['value'] | undefined;
  onChange: (value: Answer['value']) => void;
  error?: string;
}

export const TestQuestion = ({ question, value, onChange, error }: TestQuestionProps) => {
  const [textLength, setTextLength] = useState(0);

  useEffect(() => {
    if (question.type === 'text' && typeof value === 'string') {
      setTextLength(value.length);
    }
  }, [question.type, value]);

  const handleSingleChoiceChange = (option: string) => {
    onChange(option);
  };

  const handleMultipleChoiceChange = (option: string, checked: boolean) => {
    const currentValues = Array.isArray(value) ? value : [];
    if (checked) {
      onChange([...currentValues, option]);
    } else {
      onChange(currentValues.filter((v) => v !== option));
    }
  };

  const handleBooleanChange = (boolValue: boolean) => {
    onChange(boolValue);
  };

  const handleTextChange = (text: string) => {
    if (question.type === 'text' && question.max_length) {
      if (text.length <= question.max_length) {
        onChange(text);
        setTextLength(text.length);
      }
    } else {
      onChange(text);
      setTextLength(text.length);
    }
  };

  const handleNumberChange = (numValue: string) => {
    if (numValue === '') {
      onChange(0);
    } else {
      const num = Number(numValue);
      onChange(isNaN(num) ? 0 : num);
    }
  };

  const renderInput = () => {
    switch (question.type) {
      case 'single_choice':
        return (
          <div className="space-y-2">
            {question.options?.map((option) => {
              const isSelected = value === option;
              return (
                <label
                  key={option}
                  className={cn(
                    'flex items-center p-3 border rounded-md cursor-pointer transition-colors',
                    isSelected
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                  )}
                >
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={option}
                    checked={isSelected}
                    placeholder='(До 200 символов)'
                    maxLength={200}
                    onChange={() => handleSingleChoiceChange(option)}
                    className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-900">{option}</span>
                </label>
              );
            })}
          </div>
        );

      case 'multiple_choice':
        return (
          <div className="space-y-2">
            {question.options?.map((option) => {
              const isSelected = Array.isArray(value) && value.includes(option);
              return (
                <label
                  key={option}
                  className={cn(
                    'flex items-center p-3 border rounded-md cursor-pointer transition-colors',
                    isSelected
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => handleMultipleChoiceChange(option, e.target.checked)}
                    className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 rounded"
                  />
                  <span className="text-sm text-gray-900">{option}</span>
                </label>
              );
            })}
          </div>
        );

      case 'boolean':
        const booleanValue = typeof value === 'boolean' ? value : undefined;
        const options = question.options || ['Да', 'Нет'];
        return (
          <div className="space-y-2">
            {options.map((option, index) => {
              const boolVal = index === 0; // First option is true, second is false
              const isSelected = booleanValue === boolVal;
              return (
                <label
                  key={option}
                  className={cn(
                    'flex items-center p-3 border rounded-md cursor-pointer transition-colors',
                    isSelected
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
                  )}
                >
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    checked={isSelected}
                    onChange={() => handleBooleanChange(boolVal)}
                    className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-900">{option}</span>
                </label>
              );
            })}
          </div>
        );

      case 'text':
        return (
          <div className="space-y-2">
            <textarea
              value={typeof value === 'string' ? value : ''}
              onChange={(e) => handleTextChange(e.target.value)}
              rows={6}
              className={cn(
                'w-full rounded-md border px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
                error ? 'border-red-500 focus-visible:ring-red-500' : 'border-gray-300'
              )}
              maxLength={symbolsConstraints.candidateAnswer}
              placeholder="Введите ваш ответ..."
            />
            {question.max_length && (
              <p className="text-xs text-gray-500 text-right">
                {textLength} / {question.max_length} символов
              </p>
            )}
          </div>
        );

      case 'number':
        return (
          <input
            type="number"
            value={typeof value === 'number' ? value : ''}
            onChange={(e) => handleNumberChange(e.target.value)}
            className={cn(
              'w-full h-10 rounded-md border px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
              error ? 'border-red-500 focus-visible:ring-red-500' : 'border-gray-300'
            )}
            placeholder="Введите число"
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-1">{question.title}</h3>
        {question.required !== false && (
          <span className="text-xs text-red-500">* Обязательный вопрос</span>
        )}
      </div>
      {renderInput()}
      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
    </div>
  );
};

