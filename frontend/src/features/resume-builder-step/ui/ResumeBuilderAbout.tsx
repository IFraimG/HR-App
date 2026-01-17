import { ResumeData } from "@entities/guest-test"
import { CITIZENSHIP_OPTIONS } from "@features/resume-builder-step"
import { symbolsConstraints } from "@shared/config/symbolsConstraints"
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/Card"
import { Select } from "@shared/ui/Select"
import { Textarea } from "@shared/ui/Textarea"

interface ResumeBuilderAboutProps {
    formData: ResumeData
    handleInputChange: (type: keyof ResumeData, value: any) => void
}

export const ResumeBuilderAbout = ({ formData, handleInputChange }: ResumeBuilderAboutProps) => {

    return (
        <Card>
            <CardHeader>
                <CardTitle>О себе</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
            <Textarea
                value={formData.about || ''}
                onChange={(e) => handleInputChange('about', e.target.value)}
                placeholder={`Расскажите о себе... (до ${symbolsConstraints.candidateAboutMe} символов)`}
                rows={6}
                maxLength={symbolsConstraints.candidateAboutMe}
                className="resize-none"
            />
            <p className="mt-2 text-xs text-gray-500 text-right">{formData.about?.length} / {symbolsConstraints.candidateAboutMe} символов</p>

            <Select
                label="Гражданство"
                value={formData.citizenship || ''}
                onChange={(e) => handleInputChange('citizenship', e.target.value)}
                options={CITIZENSHIP_OPTIONS}
            />
            </CardContent>
        </Card>
    )
}