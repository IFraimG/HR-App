import { ResumeData } from "@entities/guest-test"
import { useGuestTestMainStore } from "@entities/guest-test/store/useGuestTestMainStore"
import { ResumeLanguage, ResumeLanguageProficiency } from "@entities/resume"
import { useVacancyLanguages } from "@entities/vacancy"
import { AVAILABLE_SKILLS, createLanguageEntry, useResumeBuilderStore } from "@features/resume-builder-step"
import { PROFICIENCY_OPTIONS } from "@features/resume-builder-step/lib/utils/constants"
import { Button } from "@shared/ui/Button"
import { Card, CardContent, CardHeader, CardTitle } from "@shared/ui/Card"
import { Select } from "@shared/ui/Select"
import { SkillsSelector } from "@widgets/skills-selector"

interface ResumeBuilderSkillsProps {
    handleInputChange: (type: keyof ResumeData, value: any) => void
}

export const ResumeBuilderSkills = ({ handleInputChange }: ResumeBuilderSkillsProps) => {
    const formData = useResumeBuilderStore((state) => state.formData)
    
    const updateResumeData = useGuestTestMainStore((state) => state.updateResumeData)
    const handleLanguageStore = useResumeBuilderStore((state) => state.handleLanguage)

    const languagesQuery = useVacancyLanguages();


    const handleLanguageChange = (
        languageId: string,
        patch: Partial<Omit<ResumeLanguage, 'id'>>
      ) => {
        const newLanguages = (formData.languages || []).map((language) =>
          language.id === languageId ? { ...language, ...patch } : language
        );
        handleLanguageStore(formData, newLanguages)
        updateResumeData({ ...formData, languages: newLanguages });
    }
    
    const handleAddLanguage = () => {
        const newLanguages = [...(formData.languages || []), createLanguageEntry()];
        handleLanguageStore(formData, newLanguages)
        updateResumeData({ ...formData, languages: newLanguages });
    }
    
    const handleRemoveLanguage = (languageId: string) => {
        if ((formData.languages || []).length === 1) return;
        const newLanguages = (formData.languages || []).filter((language) => language.id !== languageId);
        handleLanguageStore(formData, newLanguages)
        updateResumeData({ ...formData, languages: newLanguages });
    }    

    return (
        <Card>
            <CardHeader>
                <CardTitle>Навыки</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
            <SkillsSelector
                selectedSkills={formData.skills || []}
                availableSkills={AVAILABLE_SKILLS}
                onChange={(skills) => handleInputChange('skills', skills)}
            />
            <div className="space-y-4 mt-6">
                <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-700">Знания языков</p>
                <Button type="button" variant="outline" size="sm" onClick={handleAddLanguage}>
                    Добавить язык
                </Button>
                </div>
                <div className="space-y-4">
                {(formData.languages || []).map((language) => (
                    <div
                    key={language.id}
                    className="space-y-4 rounded-lg border border-gray-200 p-4"
                    >
                    <div className="grid gap-4 md:grid-cols-2">
                        <Select
                        label="Язык"
                        value={language.languageId}
                        onChange={(e) =>
                            handleLanguageChange(language.id, { languageId: e.target.value })
                        }
                        options={(languagesQuery.data || []).map((option) => ({
                            value: option.id,
                            label: option.label,
                        }))}
                        />
                        <Select
                        label="Уровень владения"
                        value={language.proficiency}
                        onChange={(e) =>
                            handleLanguageChange(language.id, {
                            proficiency: e.target.value as ResumeLanguageProficiency,
                            })
                        }
                        options={PROFICIENCY_OPTIONS}
                        />
                    </div>
                    {(formData.languages || []).length > 1 && (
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


