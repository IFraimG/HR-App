import { CURRENCY_OPTIONS, EMPLOYMENT_TYPE_OPTIONS, useResumeEditStore } from "@features/resume-edit"
import { cn } from "@shared/lib"
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/Card"
import { Input } from "@shared/ui/Input"
import { Select } from "@shared/ui/Select"

export const SummaryCardComponent = () => {
    const formData = useResumeEditStore((state) => state.formData)
    const errors = useResumeEditStore((state) => state.errors)

    
    const changeTypeSalaryStore = useResumeEditStore((state) => state.changeTypeSalary)
    const changeSalaryFromStore = useResumeEditStore((state) => state.changeSalaryFrom)
    const changeSalaryToStore = useResumeEditStore((state) => state.changeSalaryTo)
    const changeCurrencyStore = useResumeEditStore((state) => state.changeCurrency)
  
    const handleInputChangeStore = useResumeEditStore((state) => state.handleInputChange)

    const handleInputChange = (field: string, value: string) => {
        handleInputChangeStore(formData, field, value)
    }
    
    return (
        <Card>
            <CardHeader>
                <CardTitle>Позиция и предпочтения</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <Input
                    label="Наименование позиции"
                    value={formData.positionTitle}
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
                            changeTypeSalaryStore(formData, mode)
                        }
                        className={cn(
                            'rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                            formData.salary.mode === mode
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 text-gray-600'
                        )}
                        >
                        {mode === 'gross' ? 'до вычета налогов' : 'на руки'}
                        </button>
                    ))}
                    </div>
                    {errors.salary && (
                    <p className="mt-1 text-sm text-red-600">{errors.salary}</p>
                    )}
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                    <Input
                    type="number"
                    label="От"
                    value={formData.salary.from ?? ''}
                    onChange={(event) =>
                        changeSalaryFromStore(formData, event.target.value)
                    }
                    min={0}
                    />
                    <Input
                    type="number"
                    label="До"
                    value={formData.salary.to ?? ''}
                    onChange={(event) =>
                        changeSalaryToStore(formData, event.target.value)
                    }
                    min={0}
                    />
                    <Select
                    label="Валюта"
                    value={formData.salary.currency}
                    onChange={(event) =>
                        changeCurrencyStore(formData, event.target.value)
                    }
                    options={CURRENCY_OPTIONS}
                    />
                </div>
                <Select
                    label="Тип занятости"
                    value={formData.employmentType}
                    onChange={(e) => handleInputChange('employmentType', e.target.value)}
                    options={EMPLOYMENT_TYPE_OPTIONS}
                />
            </CardContent>
        </Card>
    )
}