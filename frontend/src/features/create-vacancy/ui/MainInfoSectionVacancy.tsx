import { 
    useVacancySkills, 
    // VacancyCompensationMode, 
    // VacancyExperienceLevel,
    VacancySkill, 
    useCreateVacancyStore 
} from "@entities/vacancy"
// import { cn } from "@shared/lib"
import { Input } from "@shared/ui/Input"
// import { Select } from "@shared/ui/Select"
import { SkillsSelector } from "@widgets/skills-selector"
import { useEffect, useMemo } from "react"
import { RichTextEditor } from "@shared/ui/RichTextEditor"
import { symbolsConstraints } from "@shared/config/symbolsConstraints"
import { Textarea } from "@shared/ui/Textarea"
// import { Checkbox } from "@shared/ui/Checkbox"


export const MainInfoSectionVacancy = () => {
//   const EXPERIENCE_OPTIONS = useCreateVacancyStore((state) => state.EXPERIENCE_OPTIONS)
//   const CITY_OPTIONS = useCreateVacancyStore((state) => state.CITY_OPTIONS)
//   const CURRENCY_OPTIONS = useCreateVacancyStore((state) => state.CURRENCY_OPTIONS)
  
  const formData = useCreateVacancyStore((state) => state.formData)
  const setFormData = useCreateVacancyStore((state) => state.setFormData)
  const handleSkillsChangeStore = useCreateVacancyStore((state) => state.handleSkillsChange)

  const errors = useCreateVacancyStore((state) => state.errors)

  const skillsQuery = useVacancySkills();

  const availableSkills = useMemo(() => skillsQuery.data ?? [], [skillsQuery.data]);

  const handleSkillsChange = (skillNames: string[]) => {
    // const nextSkills: VacancySkill[] = skillNames
    //   .map((name) => availableSkills.find((skill) => skill.name === name))
    //   .filter(Boolean) as VacancySkill[];
    const nextSkills: VacancySkill[] = skillNames.map((skill, index) => ({
        id: `skill-${index}`,
        name: skill,
    }));
  
    handleSkillsChangeStore(nextSkills)
  }

  useEffect(() => {
    console.log(formData.mainInfo.description)
  }, [formData.mainInfo.description])

    return (
        <div className="space-y-6">
        <div>
            <Input
                label="Название вакансии"
                placeholder="Например, Senior Frontend Engineer"
                value={formData.mainInfo.title}
                maxLength={symbolsConstraints.vacancyTitle}
                onChange={(event) => {
                    const result = {
                        ...formData,
                        mainInfo: { ...formData.mainInfo, title: event.target.value },
                    }
                setFormData(result)
                } }
                error={errors['mainInfo.title']}
            />
            <p className="mt-2 text-xs text-gray-500 text-right">{formData.mainInfo.title.length} / {symbolsConstraints.vacancyTitle} символов</p>
        </div>

        {/* temporarily NOT USED */}

        {/* <div className="grid gap-4 md:grid-cols-2">
            <Select
            label="Город"
            value={formData.mainInfo.city}
            onChange={(event) => {
                const result = {
                    ...formData,
                    mainInfo: { ...formData.mainInfo, city: event.target.value },
                }
                setFormData(result) }
            }
            options={CITY_OPTIONS.map((city) => ({ value: city, label: city }))}
            error={errors['mainInfo.city']}
            />

            <div>
            <p className="mb-2 text-sm font-medium text-gray-700">Предполагаемый уровень дохода</p>
            <div className="flex flex-wrap gap-2">
                {['gross', 'net'].map((mode) => (
                <button
                    key={mode}
                    type="button"
                    aria-label={`Переключить режим ${mode === 'gross' ? 'до вычета' : 'на руки'}`}
                    onClick={() => {
                        const result = {
                            ...formData,
                            mainInfo: {
                            ...formData.mainInfo,
                            salary: {
                                ...formData.mainInfo.salary,
                                mode: mode as VacancyCompensationMode,
                            },
                            },
                        }
                    setFormData(result) 
                    }
                    }
                    className={cn(
                    'rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500',
                    formData.mainInfo.salary.mode === mode
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-gray-200 text-gray-600'
                    )}
                >
                    {mode === 'gross' ? 'до вычета налогов' : 'на руки'}
                </button>
                ))}
            </div>
            {errors['mainInfo.salary'] && (
                <p className="mt-1 text-sm text-red-600">{errors['mainInfo.salary']}</p>
            )}
            </div>
        </div>  */}

        {/* <div className="grid gap-4 md:grid-cols-3">
            <Input
            type="number"
            label="От"
            value={formData.mainInfo.salary.from ?? ''}
            onChange={(event) => {
                const result = {
                    ...formData,
                    mainInfo: {
                    ...formData.mainInfo,
                    salary: {
                        ...formData.mainInfo.salary,
                        from: event.target.value ? Number(event.target.value) : undefined,
                    },
                    },
                }
                setFormData(result)
                }
            }
            min={0}
            />
            <Input
            type="number"
            label="До"
            value={formData.mainInfo.salary.to ?? ''}
            onChange={(event) => {
                const result = {
                    ...formData,
                    mainInfo: {
                    ...formData.mainInfo,
                    salary: {
                        ...formData.mainInfo.salary,
                        to: event.target.value ? Number(event.target.value) : undefined,
                    },
                    },
                }
                setFormData(result)
            }
            }
            min={0}
            />
            <Select
            label="Валюта"
            value={formData.mainInfo.salary.currency}
            onChange={(event) => {
                const result = {
                    ...formData,
                    mainInfo: {
                    ...formData.mainInfo,
                    salary: { ...formData.mainInfo.salary, currency: event.target.value as 'RUB' | 'USD' | 'EUR' },
                    },
                }
                setFormData(result)
            } }
            options={CURRENCY_OPTIONS}
            />
        </div> */}

        {/* <div className="space-y-3">
            <Input
            label="Адрес"
            placeholder="Улица, дом, офис"
            value={formData.mainInfo.address ?? ''}
            disabled={formData.mainInfo.hideAddress}
            maxLength={200}
            onChange={(event) => {
                const result = {
                    ...formData,
                    mainInfo: { ...formData.mainInfo, address: event.target.value },
                }
                setFormData(result) 
            }
            }
            error={errors['mainInfo.address']}
            />
            <Checkbox
            label="не указывать адрес"
            checked={formData.mainInfo.hideAddress}
            onChange={(event) => {
                const result = {
                    ...formData,
                    mainInfo: {
                    ...formData.mainInfo,
                    hideAddress: event.target.checked,
                    address: event.target.checked ? '' : formData.mainInfo.address,
                    },
                }
                setFormData(result)
            }
            }
            />
        </div> */}

        {/* NOT USED */}
        {/* <div>
            <p className="mb-3 text-sm font-medium text-gray-700">Опыт работы</p>
            <div className="grid gap-2 sm:grid-cols-2">
            {EXPERIENCE_OPTIONS.map((option) => (
                <label
                key={option.value}
                className={cn(
                    'flex cursor-pointer items-center rounded-md border px-4 py-3 text-sm text-gray-700 transition hover:border-blue-500',
                    formData.mainInfo.experience === option.value && 'border-blue-500 bg-blue-50 text-blue-700'
                )}
                >
                <input
                    type="radio"
                    name="experience"
                    value={option.value}
                    checked={formData.mainInfo.experience === option.value}
                    onChange={(event) => {
                        const result = {
                            ...formData,
                            mainInfo: { ...formData.mainInfo, experience: event.target.value as VacancyExperienceLevel },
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
        </div> */}

        <div>
            <Textarea
                className="resize-none h-64"
                label="Расскажите про вакансию"
                value={formData.mainInfo.description}
                onChange={(event) => {
                    const result = {
                        mainInfo: { ...formData.mainInfo, description: event.target.value },
                    }
                    setFormData(result)
                }
                }
                maxLength={symbolsConstraints.vacancyDescription}
                error={errors['mainInfo.description']}
            />
            <p className="mt-2 text-xs text-gray-500 text-right">{formData.mainInfo.description.length} / {symbolsConstraints.vacancyDescription} символов</p>
        </div>

        <SkillsSelector
            selectedSkills={formData.mainInfo.skills.map((skill) => skill.name)}
            availableSkills={availableSkills.map((skill) => skill.name)}
            onChange={handleSkillsChange}
            error={errors['mainInfo.skills']}
        />
        </div>
    )   
}