import { useResumeEditStore } from '@features/resume-edit';
import { Card, CardContent, CardHeader, CardTitle } from '@shared/ui/Card';
import { Button } from '@shared/ui/Button';
import { WorkExperience } from '@entities/resume';
import { Input } from '@shared/ui/Input';
import { Checkbox } from '@shared/ui/Checkbox';
import { Textarea } from '@shared/ui/Textarea';
import { symbolsConstraints } from '@shared/config/symbolsConstraints';


export const WorkExperienceComponent = () => {
    const formData = useResumeEditStore((state) => state.formData)
    const errors = useResumeEditStore((state) => state.errors)

    const handleAddExperienceStore = useResumeEditStore((state) => state.handleAddExperience)
    const handleRemoveExperienceStore = useResumeEditStore((state) => state.handleRemoveExperience)
    const handleExperienceChangeStore = useResumeEditStore((state) => state.handleExperienceChange)

    const handleAddExperience = () => {
        handleAddExperienceStore()
      }
    
      const handleRemoveExperience = (experienceId: string) => {
        handleRemoveExperienceStore(experienceId)
      }
    
      const handleExperienceChange = (experienceId: string, field: keyof WorkExperience, value: string | boolean) => {
        handleExperienceChangeStore(experienceId, field, value)
      }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Опыт работы</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
            {errors.experiences && (
                <p className="text-sm text-red-600">{errors.experiences}</p>
            )}
            {formData.experiences.length === 0 ? (
                <p className="text-sm text-gray-500">Добавьте место работы</p>
            ) : (
                formData.experiences.map((exp: any, index: number) => (
                <Card key={exp.id} className="bg-gray-50">
                    <CardContent className="p-4 space-y-4">
                    <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-gray-900">Место работы {index + 1}</h4>
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveExperience(exp.id)}
                            className="text-red-600 hover:text-red-700"
                        >
                        Удалить
                        </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            label="Название организации"
                            value={exp.companyName}
                            onChange={(e) =>
                                handleExperienceChange(exp.id, 'companyName', e.target.value)
                            }
                            error={errors[`experience-${index}-companyName`]}
                            required
                        />
                        <Input
                            label="Должность"
                            value={exp.position}
                            onChange={(e) =>
                                handleExperienceChange(exp.id, 'position', e.target.value)
                            }
                            error={errors[`experience-${index}-position`]}
                            required
                        />
                        <Input
                            label="Город"
                            value={exp.city}
                            onChange={(e) => handleExperienceChange(exp.id, 'city', e.target.value)}
                        />
                        <Input
                            label="Дата начала (YYYY-MM)"
                            type="month"
                            value={exp.startDate}
                            onChange={(e) =>
                                handleExperienceChange(exp.id, 'startDate', e.target.value)
                            }
                            error={errors[`experience-${index}-startDate`]}
                            required
                        />
                        <Input
                            label="Дата окончания (YYYY-MM)"
                            type="month"
                            value={exp.endDate}
                            onChange={(e) =>
                                handleExperienceChange(exp.id, 'endDate', e.target.value)
                            }
                            disabled={exp.isCurrentJob}
                            error={errors[`experience-${index}-endDate`]}
                        />
                    </div>
                    <div className="flex items-center">
                        <Checkbox
                            label="Еще работаю"
                            checked={exp.isCurrentJob}
                            onChange={(e) => {
                                handleExperienceChange(exp.id, 'isCurrentJob', e.target.checked);
                                if (e.target.checked) {
                                handleExperienceChange(exp.id, 'endDate', '');
                                }
                            }}
                        />
                    </div>
                    <Textarea
                        label="Описание обязанностей и достижений"
                        value={exp.description}
                        maxLength={symbolsConstraints.candidateExperience}
                        onChange={(e) =>
                        handleExperienceChange(exp.id, 'description', e.target.value)
                        }
                        rows={4}
                    />
                    <p className="mt-2 text-xs text-gray-500 text-right">{exp.description.length} / { Math.floor((symbolsConstraints.candidateExperience) / formData.experiences.length) } символов</p>
                    </CardContent>
                </Card>
                ))
            )}
            <div className="pt-2">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleAddExperience}
                >
                    Добавить место работы
                </Button>
            </div>
            </CardContent>
        </Card>
    )
}