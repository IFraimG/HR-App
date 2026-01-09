import { ResumeData } from "@entities/guest-test"
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/Card"
import { Input } from "@shared/ui/Input"


interface ResumeBuilderContactsProps {
    errors: Record<string, string>
    formData: ResumeData
    handleInputChange: (type: keyof ResumeData, value: any) => void
}

export const ResumeBuilderContacts = ({ errors, formData, handleInputChange }: ResumeBuilderContactsProps) => {

    return (
        <Card>
            <CardHeader>
                <CardTitle>Контакты</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
            <Input
                label="Мобильный телефон"
                type="tel"
                value={formData.phone || ''}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                error={errors.phone}
                required
            />
            <Input
                label="Электронная почта"
                type="email"
                value={formData.email || ''}
                onChange={(e) => handleInputChange('email', e.target.value)}
                error={errors.email}
                required
            />
            </CardContent>
        </Card>
    )
}