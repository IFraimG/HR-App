import { ResumeData } from "@entities/guest-test"
import { ResumeCompensationMode } from "@entities/resume"
import { CURRENCY_OPTIONS, EMPLOYMENT_TYPE_OPTIONS } from "@features/resume-builder-step"
import { cn } from "@shared/lib"
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/Card"
import { Input } from "@shared/ui/Input"
import { Select } from "@shared/ui/Select"


interface ResumeBuilderPositionProps {
    formData: ResumeData
    errors: Record<string, string>
    handleInputChange: (type: keyof ResumeData, value: any) => void
}

export const ResumeBuilderPosition = ({ errors, formData, handleInputChange }: ResumeBuilderPositionProps) => {

    return (
        <Card>
            <CardHeader>
                <CardTitle>Позиция и предпочтения</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
            <Input
                label="Наименование позиции"
                value={formData.positionTitle || ''}
                onChange={(e) => handleInputChange('positionTitle', e.target.value)}
                error={errors.positionTitle}
                required
            />
            <div>
                <p className="mb-2 text-sm font-medium text-gray-700">Уровень дохода</p>
                <div className="flex flex-wrap gap-2 mb-4">
                {['gross', 'net'].map((mode) => (
                    <button
                    key={mode}
                    type="button"
                    aria-label={`Переключить режим ${mode === 'gross' ? 'до вычета' : 'на руки'}`}
                    onClick={() =>
                        handleInputChange('salary', {
                        ...(formData.salary || {}),
                        mode: mode as ResumeCompensationMode,
                        })
                    }
                    className={cn(
                        'rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                        formData.salary?.mode === mode
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-600'
                    )}
                    >
                    {mode === 'gross' ? 'до вычета налогов' : 'на руки'}
                    </button>
                ))}
                </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
                <Input
                type="number"
                label="От"
                value={formData.salary?.from ?? ''}
                onChange={(e) =>
                    handleInputChange('salary', {
                    ...(formData.salary || {}),
                    from: e.target.value ? Number(e.target.value) : undefined,
                    })
                }
                min={0}
                />
                <Input
                type="number"
                label="До"
                value={formData.salary?.to ?? ''}
                onChange={(e) =>
                    handleInputChange('salary', {
                    ...(formData.salary || {}),
                    to: e.target.value ? Number(e.target.value) : undefined,
                    })
                }
                min={0}
                />
                <Select
                label="Валюта"
                value={formData.salary?.currency || 'RUB'}
                onChange={(e) =>
                    handleInputChange('salary', {
                    ...(formData.salary || {}),
                    currency: e.target.value as 'RUB' | 'USD' | 'EUR',
                    })
                }
                options={CURRENCY_OPTIONS}
                />
            </div>
            <Select
                label="Тип занятости"
                value={formData.employmentType || ''}
                onChange={(e) => handleInputChange('employmentType', e.target.value)}
                options={EMPLOYMENT_TYPE_OPTIONS}
            />
            </CardContent>
        </Card>
    )
}