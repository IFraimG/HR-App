import { ContactData } from './../../../../entities/guest-test/model/schemas/GuestTestState';

import { ResumeData } from "@entities/guest-test";
import { ResumeCompensationMode, ResumeLanguage } from "@entities/resume";
import { create } from "zustand";
import { createLanguageEntry } from "../utils/createLanguageEntry";
import { immer } from 'zustand/middleware/immer';

interface ResumeBuilderState {
    errors: Record<string, string>
    formData: ResumeData
}

interface ResumeBuilderAction {
    initContactDataToFormData: (contactData: ContactData | null) => void
    handleAddExperience: (prevFormData: ResumeData, newExperiences: any[]) => void
    handleEducationChange: (prevFormData: ResumeData, newEducation: any) => void
    loadFormData: (prevFormData: ResumeData, newFormData: ResumeData) => void
    handleInputChange: (prevFormData: ResumeData, field: keyof ResumeData, value: any) => void
    handleLanguage: (prevFormData: ResumeData, newLanguages: ResumeLanguage[]) => void
    updateErrorsInHandleInputChange: (prevErrors: Record<string, string>, field: keyof ResumeData) => void
    validateForm: (formData: ResumeData) => boolean
}

export type ResumeBuilderStore = ResumeBuilderState & ResumeBuilderAction

export const useResumeBuilderStore = create<ResumeBuilderStore>()(immer((set, get) => ({ 
    errors: {},
    formData: {
        positionTitle: '',
        salary: {
          mode: 'gross' as ResumeCompensationMode,
          from: undefined,
          to: undefined,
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
          graduationYear: '',
        },
        skills: [],
        languages: [createLanguageEntry()],
        experiences: [],
    },

    loadFormData: (prevFormData: ResumeData, newFormData: ResumeData) => {
        set({ formData: { ...prevFormData, ...newFormData } })
    },

    initContactDataToFormData: (contactData: ContactData | null) => {
        set({ formData: { ...(get().formData), phone: contactData?.phone, email: contactData?.email } })
    },

    handleAddExperience: (prevFormData: ResumeData, newExperiences: any[]) => {
        set({ formData: { ...prevFormData, experiences: newExperiences }})
    },

    handleEducationChange: (prevFormData: ResumeData, newEducation: any) => {
        set({ formData: { ...prevFormData, education: newEducation }})
    },

    handleInputChange: (prevFormData: ResumeData, field: keyof ResumeData, value: any) => {
        set({ formData: { ...prevFormData, [field]: value } })
    },

    handleLanguage: (prevFormData: ResumeData, newLanguages: ResumeLanguage[]) => {
        set({ formData: { ...prevFormData, languages: newLanguages }})
    },

    updateErrorsInHandleInputChange: (prevErrors: Record<string, string>, field: keyof ResumeData) => {
        const newErrors = { ...prevErrors };
        delete newErrors[field];
        set({ errors: newErrors })    
    },

    validateForm: (formData: ResumeData): boolean => {
        const newErrors: Record<string, string> = {};
    
        if (!formData.positionTitle?.trim()) {
          newErrors.positionTitle = 'Наименование позиции обязательно';
        }
    
        if (!formData.email?.trim()) {
          newErrors.email = 'Email обязателен';
        }
    
        if (!formData.phone?.trim()) {
          newErrors.phone = 'Телефон обязателен';
        }
    
        if (!formData.experiences || formData.experiences.length === 0) {
          newErrors.experiences = 'Добавьте хотя бы одно место работы';
        }
    
        set({ errors: newErrors })
        return Object.keys(newErrors).length === 0;
    }
})))