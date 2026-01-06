import { Resume, ResumeCompensationMode, ResumeLanguage, WorkExperience } from "@entities/resume";
import { StateCreator } from "zustand";
import { ResumeEditStore } from "./useResumeEditStore";
import { createLanguageEntry } from "@features/resume-edit";


type ResumeEditFormDataState = {
  formData: any
}

type ResumeEditFormDataAction = {
  initializeFormData: (resume: Resume) => void
  handleInputChange: (prevFormData: Resume, field: string, value: string) => void
  handleEducationChange: (prevFormData: Resume, field: string, value: string) => void
  handleAddExperience: (prevFormData: Resume) => void
  handleRemoveExperience: (prevFormData: Resume, experienceId: string)  => void
  handleExperienceChange: (prevFormData: Resume, experienceId: string, field: keyof WorkExperience, value: string | boolean) => void
  handleLanguageChange: (prevFormData: Resume, languageId: string, patch: Partial<Omit<ResumeLanguage, 'id'>>) => void
  handleAddLanguage: (prevFormData: Resume) => void
  handleRemoveLanguage: (prevFormData: Resume, languageId: string) => void

  changeTypeSalary: (prevFormData: Resume, mode: string) => void
  changeSalaryFrom: (prevFormData: Resume, num: string) => void
  changeSalaryTo: (prevFormData: Resume, num: string) => void
  changeCurrency: (prevFormData: Resume, num: string) => void
  changeSkills: (prevFormData: Resume, skills: string[]) => void
}

export type ResumeEditFormDataStore = ResumeEditFormDataState & ResumeEditFormDataAction


export const useResumeEditFormDataStore: StateCreator<ResumeEditStore, [], [], ResumeEditFormDataStore> = ((set, get) => ({ 
    formData: {
        positionTitle: '',
        salary: {
          mode: 'gross' as ResumeCompensationMode,
          from: undefined as number | undefined,
          to: undefined as number | undefined,
          currency: 'RUB' as 'RUB' | 'USD' | 'EUR',
        },
        employmentType: '',
        phone: '',
        email: '',
        about: '',
        citizenship: '',
        education: {
          level: '',
          institution: '',
          faculty: '',
          specialization: '',
          graduationYear: '' as string | number,
        },
        skills: [] as string[],
        languages: [] as ResumeLanguage[],
        experiences: [] as WorkExperience[],
    },

    initializeFormData: (resume: Resume) => {
      set({ formData: {
        positionTitle: resume.positionTitle || '',
        salary: {
          mode: resume.salary?.mode ?? ('gross' as ResumeCompensationMode),
          from: resume.salary?.from,
          to: resume.salary?.to,
          currency: resume.salary?.currency ?? ('RUB' as 'RUB' | 'USD' | 'EUR'),
        },
        employmentType: resume.employmentType || '',
        phone: resume.phone || '',
        email: resume.email || '',
        about: resume.about || '',
        citizenship: resume.citizenship || '',
        education: {
          level: resume.education?.level || '',
          institution: resume.education?.institution || '',
          faculty: resume.education?.faculty || '',
          specialization: resume.education?.specialization || '',
          graduationYear: resume.education?.graduationYear || '',
        },
        skills: resume.skills || [],
        languages: resume.languages && resume.languages.length > 0 ? resume.languages : [createLanguageEntry()],
        experiences: resume.experiences || [],
      }})
    },

    handleInputChange: (prevFormData: Resume, field: string, value: string) => {
      set({
        formData: { ...prevFormData, [field]: value }
      })

      if (get().errors[field]) {
        get().updateErrorsInHandleInputChange(get().errors, field)
      }
    },

    handleEducationChange: (prevFormData: Resume, field: string, value: string) => {
      set({
        formData: {
          ...prevFormData,
          education: { ...prevFormData.education, [field]: value },
        }
      })
    },

    handleAddExperience: (prevFormData: Resume) => {
      const newExperience: WorkExperience = {
        id: `exp-${Date.now()}`,
        companyName: '',
        position: '',
        city: '',
        startDate: '',
        endDate: '',
        isCurrentJob: false,
        description: '',
      }

      set({
        formData: {
          ...prevFormData,
          experiences: [...prevFormData.experiences, newExperience],
        }
      })
    },

    handleRemoveExperience: (prevFormData: Resume, experienceId: string) => {
      set({
        formData: {
          ...prevFormData,
          experiences: prevFormData.experiences.filter((exp) => exp.id !== experienceId),
        }
      })
    },

    handleExperienceChange: (prevFormData: Resume, experienceId: string, field: keyof WorkExperience, value: string | boolean) => {
      set({
        formData: {
          ...prevFormData,
          experiences: prevFormData.experiences.map((exp) =>
            exp.id === experienceId ? { ...exp, [field]: value } : exp
          ),
        }
      })
    },

    handleLanguageChange: (prevFormData: Resume, languageId: string, patch: Partial<Omit<ResumeLanguage, 'id'>>) => {
      set({
        formData: {
          ...prevFormData,
          languages: prevFormData.languages.map((language) =>
            language.id === languageId ? { ...language, ...patch } : language),
      }})
    },

    handleAddLanguage: (prevFormData: Resume) => {
      set({
        formData: {
          ...prevFormData,
          languages: [...prevFormData.languages, createLanguageEntry()],
        }
      })
    },

    handleRemoveLanguage: (prevFormData: Resume, languageId: string) => {
      set({
        formData: {
          ...prevFormData,
          languages:
          prevFormData.languages.length === 1
              ? prevFormData.languages
              : prevFormData.languages.filter((language) => language.id !== languageId),
        }
      })
    },

    changeTypeSalary: (prevFormData: Resume, mode: string) => {
      set({
        formData: {
          ...prevFormData,
          salary: {
            ...prevFormData.salary,
            mode: mode as ResumeCompensationMode,
          },
        }
      })
    },

    changeSalaryFrom: (prevFormData: Resume, num: string) => {
      set({
        formData: {
          ...prevFormData,
          salary: {
            ...prevFormData.salary,
            from: num ? Number(num) : undefined,
          },
      }})
    },
    
    changeSalaryTo: (prevFormData: Resume, num: string) => {
      set({
        formData: {
          ...prevFormData,
          salary: {
            ...prevFormData.salary,
            to: num ? Number(num) : undefined,
          },
      }})
    },

    changeCurrency: (prevFormData: Resume, num: string) => {
      set({
        formData: {
          ...prevFormData,
          salary: {
            ...prevFormData.salary,
            currency: num as 'RUB' | 'USD' | 'EUR',
          },
      }})
    },

    changeSkills: (prevFormData: Resume, skills: string[]) => {
      set({
        formData: { ...prevFormData, skills }
      })
    }
}))