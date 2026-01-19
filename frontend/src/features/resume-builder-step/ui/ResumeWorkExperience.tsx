import { WorkExperience } from "@entities/resume";
import { useResumeBuilderStore } from "@features/resume-builder-step";
import { symbolsConstraints } from "@shared/config/symbolsConstraints";
import { Button } from "@shared/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/Card";
import { Checkbox } from "@shared/ui/Checkbox";
import { Input } from "@shared/ui/Input";
import { Textarea } from "@shared/ui/Textarea";

export const ResumeWorkExperience = () => {
    const formData = useResumeBuilderStore((state) => state.formData)
    const errors = useResumeBuilderStore((state) => state.errors)

    const handleAddExperienceStore = useResumeBuilderStore((state) => state.handleAddExperience)

    const handleAddExperience = () => {
        const newExperience: WorkExperience = {
          id: `exp-${Date.now()}`,
          companyName: '',
          position: '',
          city: '',
          startDate: '',
          endDate: '',
          isCurrentJob: false,
          description: '',
        };
        const newExperiences = [...(formData.experiences || []), newExperience];
        handleAddExperienceStore(newExperiences)
    }

    const handleExperienceChange = (
        experienceId: string,
        field: keyof WorkExperience,
        value: string | boolean
      ) => {
        const newExperiences = (formData.experiences || []).map((exp) =>
          exp.id === experienceId ? { ...exp, [field]: value } : exp
        );
        handleAddExperienceStore(newExperiences)
    }

    const clearEndDate = (expId: string) => {
        const newExperiences = (formData.experiences || []).map((exp) =>
            exp.id === expId ? { ...exp, 'isCurrentJob': true, 'endDate': '' } : exp
        );
        handleAddExperienceStore(newExperiences)
    }

    const handleRemoveExperience = (experienceId: string) => {
        const newExperiences = (formData.experiences || []).filter((exp) => exp.id !== experienceId);
        handleAddExperienceStore(newExperiences)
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
            {(!formData.experiences || formData.experiences.length === 0) ? (
                <p className="text-sm text-gray-500">Добавьте место работы</p>
            ) : (
                (formData.experiences || []).map((exp, index) => (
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
                        required
                        />
                        <Input
                        label="Должность"
                        value={exp.position}
                        onChange={(e) =>
                            handleExperienceChange(exp.id, 'position', e.target.value)
                        }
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
                        />
                    </div>
                    <div className="flex items-center">
                        <Checkbox
                        label="Еще работаю"
                        checked={exp.isCurrentJob}
                        onChange={(e) => {
                            handleExperienceChange(exp.id, 'isCurrentJob', e.target.checked);
                            if (e.target.checked) {
                                clearEndDate(exp.id)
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
                    <p className="mt-2 text-xs text-gray-500 text-right">{exp.description.length} / {symbolsConstraints.candidateExperience} символов</p>
                    </CardContent>
                </Card>
                ))
            )}
            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddExperience}
            >
                Добавить место работы
            </Button>
            </CardContent>
        </Card>
    )
}