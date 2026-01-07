import { EDUCATION_LEVEL_OPTIONS, useResumeEditStore, YEAR_OPTIONS } from "@features/resume-edit"
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/Card"
import { Input } from "@shared/ui/Input"
import { Select } from "@shared/ui/Select"

export const EducationBlockComponent = () => {
    const formData = useResumeEditStore((state) => state.formData)
    const handleEducationChangeStore = useResumeEditStore((state) => state.handleEducationChange)

    const handleEducationChange = (field: string, value: string) => {
        handleEducationChangeStore(formData, field, value)
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Образование</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
            <Select
                label="Уровень образования"
                value={formData.education.level}
                onChange={(e) => handleEducationChange('level', e.target.value)}
                options={EDUCATION_LEVEL_OPTIONS}
            />
            <Input
                label="Название учебного заведения"
                value={formData.education.institution}
                onChange={(e) => handleEducationChange('institution', e.target.value)}
            />
            <Input
                label="Факультет"
                value={formData.education.faculty}
                onChange={(e) => handleEducationChange('faculty', e.target.value)}
            />
            <Input
                label="Специализация"
                value={formData.education.specialization}
                onChange={(e) => handleEducationChange('specialization', e.target.value)}
            />
            <Select
                label="Год окончания"
                value={formData.education.graduationYear.toString()}
                onChange={(e) => handleEducationChange('graduationYear', e.target.value)}
                options={YEAR_OPTIONS}
            />
            </CardContent>
        </Card>
    )
}