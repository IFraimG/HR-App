import { ResumeLanguage, ResumeLanguageProficiency } from "@entities/resume"
import { useVacancyLanguages } from "@entities/vacancy"
import { AVAILABLE_SKILLS, PROFICIENCY_OPTIONS, useResumeEditStore } from "@features/resume-edit"
import { Button } from "@shared/ui/Button"
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/Card"
import { Select } from "@shared/ui/Select"
import { SkillsSelector } from "@widgets/skills-selector"
import { useMemo } from "react"


export const SkillsComponent = () => {
    const formData = useResumeEditStore((state) => state.formData)
    const errors = useResumeEditStore((state) => state.errors)

    const changeSkillsStore = useResumeEditStore((state) => state.changeSkills)

    const languagesQuery = useVacancyLanguages();
    const availableLanguages = useMemo(() => languagesQuery.data ?? [], [languagesQuery.data]);

    const handleLanguageChangeStore = useResumeEditStore((state) => state.handleLanguageChange)
    const handleAddLanguageStore = useResumeEditStore((state) => state.handleAddLanguage)
    const handleRemoveLanguageStore = useResumeEditStore((state) => state.handleRemoveLanguage)


    const handleLanguageChange = (languageId: string, patch: Partial<Omit<ResumeLanguage, 'id'>>) => {
        handleLanguageChangeStore(formData, languageId, patch)
      }
    
      const handleAddLanguage = () => {
        handleAddLanguageStore(formData)
      }
    
      const handleRemoveLanguage = (languageId: string) => {
        handleRemoveLanguageStore(formData, languageId)
      }

    return (
        <Card>
            <CardHeader>
            <CardTitle>Навыки</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
            <SkillsSelector
                selectedSkills={formData.skills}
                availableSkills={AVAILABLE_SKILLS}
                onChange={(skills) => changeSkillsStore(formData, skills)}
                error={errors.skills}
            />
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-700">Знания языков</p>
                <Button type="button" variant="outline" size="sm" onClick={handleAddLanguage}>
                    Добавить язык
                </Button>
                </div>
                <div className="space-y-4">
                {formData.languages.map((language: any) => (
                    <div
                    key={language.id}
                    className="space-y-4 rounded-lg border border-gray-200 p-4"
                    >
                    <div className="grid gap-4 md:grid-cols-2">
                        <Select
                        label="Язык"
                        value={language.languageId}
                        onChange={(event) =>
                            handleLanguageChange(language.id, { languageId: event.target.value })
                        }
                        options={availableLanguages.map((option) => ({
                            value: option.id,
                            label: option.label,
                        }))}
                        error={errors[`languages.${language.id}`]}
                        />
                        <Select
                        label="Уровень владения"
                        value={language.proficiency}
                        onChange={(event) =>
                            handleLanguageChange(language.id, {
                            proficiency: event.target.value as ResumeLanguageProficiency,
                            })
                        }
                        options={PROFICIENCY_OPTIONS}
                        />
                    </div>
                    {formData.languages.length > 1 && (
                        <Button
                        type="button"
                        variant="ghost"
                        className="text-sm text-red-600 hover:text-red-700"
                        onClick={() => handleRemoveLanguage(language.id)}
                        >
                        Удалить язык
                        </Button>
                    )}
                    </div>
                ))}
                </div>
            </div>
            </CardContent>
        </Card>
    )
}