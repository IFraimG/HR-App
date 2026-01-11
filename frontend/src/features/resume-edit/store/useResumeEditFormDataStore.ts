import { Resume, ResumeCompensationMode, ResumeLanguage, WorkExperience } from "@entities/resume";
import { StateCreator } from "zustand";
import { ResumeEditStore } from "./useResumeEditStore";
import { createLanguageEntry } from "@features/resume-edit";


type ResumeEditFormDataState = {
  formData: any
}

type ResumeEditFormDataAction = {
  initializeFormData: (resume: Resume) => void
  handleInputChange: (field: string, value: string) => void
  handleEducationChange: (field: string, value: string) => void
  handleAddExperience: () => void
  handleRemoveExperience: (experienceId: string)  => void
  handleExperienceChange: (experienceId: string, field: keyof WorkExperience, value: string | boolean) => void
  handleLanguageChange: (anguageId: string, patch: Partial<Omit<ResumeLanguage, 'id'>>) => void
  handleAddLanguage: () => void
  handleRemoveLanguage: (languageId: string) => void

  changeTypeSalary: (mode: string) => void
  changeSalaryFrom: (num: string) => void
  changeSalaryTo: (num: string) => void
  changeCurrency: (num: string) => void
  changeSkills: (skills: string[]) => void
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

    handleInputChange: (field: string, value: string) => {
      set((state) => ({
        formData: { ...state.formData, [field]: value }
      }))

      if (get().errors[field]) {
        get().updateErrorsInHandleInputChange(get().errors, field)
      }
    },

    handleEducationChange: (field: string, value: string) => {
      set((state) => ({
        formData: {
          ...state.formData,
          education: { ...state.formData.education, [field]: value },
        }
      }))
    },

    handleAddExperience: () => {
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

      set((state) => ({
        formData: {
          ...state.formData,
          experiences: [...state.formData.experiences, newExperience],
        }
      }))
    },

    handleRemoveExperience: (experienceId: string) => {
      set((state) => ({
        formData: {
          ...state.formData,
          experiences: state.formData.experiences.filter((exp: any) => exp.id !== experienceId),
        }
      }))
    },

    handleExperienceChange: (experienceId: string, field: keyof WorkExperience, value: string | boolean) => {
      set((state) => ({
        formData: {
          ...state.formData,
          experiences: state.formData.experiences.map((exp: any) =>
            exp.id === experienceId ? { ...exp, [field]: value } : exp
          ),
        }
      }))
    },

    handleLanguageChange: (languageId: string, patch: Partial<Omit<ResumeLanguage, 'id'>>) => {
      set((state) => ({
        formData: {
          ...state.formData,
          languages: state.formData.languages.map((language: any) =>
            language.id === languageId ? { ...language, ...patch } : language),
      }}))
    },

    handleAddLanguage: () => {
      set((state) => ({
        formData: {
          ...state.formData,
          languages: [...state.formData.languages, createLanguageEntry()],
        }
      }))
    },

    handleRemoveLanguage: (languageId: string) => {
      set((state) => ({
        formData: {
          ...state.formData,
          languages:
          state.formData.languages.length === 1
              ? state.formData.languages
              : state.formData.languages.filter((language: any) => language.id !== languageId),
        }
      }))
    },

    changeTypeSalary: (mode: string) => {
      set((state) => ({
        formData: {
          ...state.formData,
          salary: {
            ...state.formData.salary,
            mode: mode as ResumeCompensationMode,
          },
        }
      }))
    },

    changeSalaryFrom: (num: string) => {
      set((state) => ({
        formData: {
          ...state.formData,
          salary: {
            ...state.formData.salary,
            from: num ? Number(num) : undefined,
          },
      }}))
    },
    
    changeSalaryTo: (num: string) => {
      set((state) => ({
        formData: {
          ...state.formData,
          salary: {
            ...state.formData.salary,
            to: num ? Number(num) : undefined,
          },
      }}))
    },

    changeCurrency: (num: string) => {
      set((state) => ({
        formData: {
          ...state.formData,
          salary: {
            ...state.formData.salary,
            currency: num as 'RUB' | 'USD' | 'EUR',
          },
      }}))
    },

    changeSkills: (skills: string[]) => {
      set((state) => ({
        formData: { ...state.formData, skills }
      }))
    }
}))