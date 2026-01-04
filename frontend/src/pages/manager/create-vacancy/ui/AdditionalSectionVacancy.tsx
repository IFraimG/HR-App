import { useVacancyLanguages, VacancyEmploymentType, VacancyLanguageProficiency, VacancyLanguageRequirement } from "@entities/vacancy";
import { useCreateVacancyStore } from "@entities/vacancy/model/store/useCreateVacancyStore"
import { cn } from "@shared/lib";
import { Button } from "@shared/ui/Button";
import { Select } from "@shared/ui/Select";
import { useMemo } from "react";

export const AdditionalSectionVacancy = () => {
  const handleLangStore = useCreateVacancyStore((state) => state.handleLang)
  const handleRemoveLangStore = useCreateVacancyStore((state) => state.handleRemoveLang)
  const handleAddLangStore = useCreateVacancyStore((state) => state.handleAddLang)


  const PROFICIENCY_OPTIONS = useCreateVacancyStore((state) => state.PROFICIENCY_OPTIONS)
  const EMPLOYMENT_OPTIONS = useCreateVacancyStore((state) => state.EMPLOYMENT_OPTIONS)

  const languagesQuery = useVacancyLanguages();
  const availableLanguages = useMemo(() => languagesQuery.data ?? [], [languagesQuery.data]);

  const formData = useCreateVacancyStore((state) => state.formData)
  const setFormData = useCreateVacancyStore((state) => state.setFormData)

  const errors = useCreateVacancyStore((state) => state.errors)

  const handleLanguageChange = (languageId: string, patch: Partial<Omit<VacancyLanguageRequirement, 'id'>>) => {
    setFormData(handleLangStore(formData, languageId, patch));
  }

  const handleAddLanguage = () => {
    setFormData(handleAddLangStore(formData))
  }

  const handleRemoveLanguage = (languageId: string) => {
    setFormData(handleRemoveLangStore(formData, languageId))
  }


  return (
    <div className="space-y-6">
      <div>
        <p className="mb-3 text-sm font-medium text-gray-700">Тип занятости</p>
        <div className="grid gap-2 sm:grid-cols-2">
          {EMPLOYMENT_OPTIONS.map((option) => (
            <label
              key={option.value}
              className={cn(
                'flex cursor-pointer items-center rounded-md border px-4 py-3 text-sm text-gray-700 transition hover:border-blue-500',
                formData.additional.employmentType === option.value &&
                  'border-blue-500 bg-blue-50 text-blue-700'
              )}
            >
              <input
                type="radio"
                name="employment-type"
                value={option.value}
                checked={formData.additional.employmentType === option.value}
                onChange={(event) => {
                    const result = {
                        ...formData,
                        additional: {
                          ...formData.additional,
                          employmentType: event.target.value as VacancyEmploymentType,
                        },
                      }
                  setFormData(result)
                }
                }
                className="mr-2"
              />
              {option.label}
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-gray-700">Знания языков</p>
          <Button type="button" variant="outline" size="sm" onClick={handleAddLanguage}>
            Добавить язык
          </Button>
        </div>
        <div className="space-y-4">
          {formData.additional.languages.map((language) => (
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
                  error={errors[`additional.languages.${language.id}`]}
                />
                <Select
                  label="Уровень владения"
                  value={language.proficiency}
                  onChange={(event) =>
                    handleLanguageChange(language.id, {
                      proficiency: event.target.value as VacancyLanguageProficiency,
                    })
                  }
                  options={PROFICIENCY_OPTIONS}
                />
              </div>
              {formData.additional.languages.length > 1 && (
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
    </div>
  )
}