import { CITIZENSHIP_OPTIONS, useResumeEditStore } from "@features/resume-edit"
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/Card"
import { Select } from "@shared/ui/Select"
import { Textarea } from "@shared/ui/Textarea"

export const AboutBlockComponent = () => {
    const formData = useResumeEditStore((state) => state.formData)
    const handleInputChangeStore = useResumeEditStore((state) => state.handleInputChange)

    const handleInputChange = (field: string, value: string) => {
        handleInputChangeStore(formData, field, value)
    }    

    return (
        <Card>
            <CardHeader>
            <CardTitle>О себе</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
            <Textarea
                value={formData.about}
                onChange={(e) => handleInputChange('about', e.target.value)}
                placeholder="Расскажите о себе, своих достижениях и опыте..."
                rows={6}
            />
            <Select
                label="Гражданство"
                value={formData.citizenship}
                onChange={(e) => handleInputChange('citizenship', e.target.value)}
                options={CITIZENSHIP_OPTIONS}
            />
            </CardContent>
        </Card>
    )
}