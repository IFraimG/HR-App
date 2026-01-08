import { useGuestTestMainStore } from "@entities/guest-test/store/useGuestTestMainStore"
import { EDUCATION_LEVEL_OPTIONS, generateYearOptions, useResumeBuilderStore } from "@features/resume-builder-step"
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/Card"
import { Input } from "@shared/ui/Input"
import { Select } from "@shared/ui/Select"

const YEAR_OPTIONS = generateYearOptions();

export const ResumeBuilderEducation = () => {
    const formData = useResumeBuilderStore((state) => state.formData)

    const handleEducationChangeStore = useResumeBuilderStore((state) => state.handleEducationChange)
    const updateResumeData = useGuestTestMainStore((state) => state.updateResumeData)
    

    const handleEducationChange = (field: string, value: string) => {
        const newEducation = { ...formData.education, [field]: value };
        handleEducationChangeStore(formData, newEducation)
        updateResumeData({ ...formData, education: newEducation } as any);
    }
    

    return (
        <Card>
            <CardHeader>
            <CardTitle>Образование</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
            <Select
                label="Уровень образования"
                value={formData.education?.level || ''}
                onChange={(e) => handleEducationChange('level', e.target.value)}
                options={EDUCATION_LEVEL_OPTIONS}
            />
            <Input
                label="Название учебного заведения"
                value={formData.education?.institution || ''}
                onChange={(e) => handleEducationChange('institution', e.target.value)}
            />
            <Input
                label="Факультет"
                value={formData.education?.faculty || ''}
                onChange={(e) => handleEducationChange('faculty', e.target.value)}
            />
            <Input
                label="Специализация"
                value={formData.education?.specialization || ''}
                onChange={(e) => handleEducationChange('specialization', e.target.value)}
            />
            <Select
                label="Год окончания"
                value={formData.education?.graduationYear?.toString() || ''}
                onChange={(e) => handleEducationChange('graduationYear', e.target.value)}
                options={YEAR_OPTIONS}
            />
            </CardContent>
        </Card>
    )
}