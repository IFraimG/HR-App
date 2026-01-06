import { useResumeEditStore } from "@features/resume-edit"
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/Card"
import { Input } from "@shared/ui/Input"


export const ContactsCardComponent = () => {
    const formData = useResumeEditStore((state) => state.formData)
    const errors = useResumeEditStore((state) => state.errors)

    const handleInputChangeStore = useResumeEditStore((state) => state.handleInputChange)
    const handleInputChange = (field: string, value: string) => {
        handleInputChangeStore(formData, field, value)
    }

    return (
        <Card>
            <CardHeader>
              <CardTitle>Контакты</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Мобильный телефон"
                type="tel"
                value={formData.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                error={errors.phone}
                required
              />
              <Input
                label="Электронная почта"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                error={errors.email}
                required
              />
            </CardContent>
        </Card>
    )
}