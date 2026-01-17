
import { ContactData, ResumeData } from "@entities/guest-test";
import { ResumeCompensationMode, ResumeLanguage, WorkExperience } from "@entities/resume";
import { create } from "zustand";
import { createLanguageEntry } from "../utils/createLanguageEntry";
import { immer } from 'zustand/middleware/immer';
import { symbolsConstraints } from "@shared/config/symbolsConstraints";

interface ResumeBuilderState {
    errors: Record<string, string>
    formData: ResumeData
}

interface ResumeBuilderAction {
    initContactDataToFormData: (contactData: ContactData | null) => void
    handleAddExperience: (newExperiences: any[]) => void
    handleEducationChange: (newEducation: any) => void
    loadFormData: (newFormData: ResumeData) => void
    handleInputChange: (field: keyof ResumeData, value: any) => void
    handleLanguage: (newLanguages: ResumeLanguage[]) => void
    updateErrorsInHandleInputChange: (prevErrors: Record<string, string>, field: keyof ResumeData) => void
    validateForm: (formData: ResumeData) => boolean
}

export type ResumeBuilderStore = ResumeBuilderState & ResumeBuilderAction

export const useResumeBuilderStore = create<ResumeBuilderStore>()(immer((set) => ({ 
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

    loadFormData: (newFormData: ResumeData) => {
        set((state) => ({ formData: { ...state.formData, ...newFormData } }))
    },

    initContactDataToFormData: (contactData: ContactData | null) => {
        set((state) => ({ formData: { ...state.formData, phone: contactData?.phone, email: contactData?.email } }))
    },

    handleAddExperience: (newExperiences: WorkExperience[]) => {
        set((state) => ({ formData: { ...state.formData, experiences: newExperiences }}))
    },

    handleEducationChange: (newEducation: any) => {
        set((state) => ({ formData: { ...state.formData, education: newEducation }}))
    },

    handleInputChange: (field: keyof ResumeData, value: any) => {
        set((state) => ({ formData: { ...state.formData, [field]: value } }))
    },

    handleLanguage: (newLanguages: ResumeLanguage[]) => {
        set((state) => ({ formData: { ...state.formData, languages: newLanguages }}))
    },

    updateErrorsInHandleInputChange: (prevErrors: Record<string, string>, field: keyof ResumeData) => {
        const newErrors = { ...prevErrors };
        delete newErrors[field];
        set({ errors: newErrors })    
    },

    validateForm: (formData: ResumeData): boolean => {
        const newErrors: Record<string, string> = {};
    
        // NOT USED
        // if (!formData.positionTitle?.trim()) {
        //   newErrors.positionTitle = 'Наименование позиции обязательно';
        // }
    
        if (!formData.email?.trim()) {
          newErrors.email = 'Email обязателен';
        }
    
        if (!formData.phone?.trim()) {
          newErrors.phone = 'Телефон обязателен';
        }
    
        if (!formData.experiences || formData.experiences.length === 0) {
          newErrors.experiences = 'Добавьте хотя бы одно место работы';
        }

        const sumDescriptionOfExperience = formData.experiences?.reduce((acc, item) => (acc + item.description.length), 0)
        if (sumDescriptionOfExperience != null && sumDescriptionOfExperience > symbolsConstraints.candidateExperience) {
            newErrors.experiences = 'Вы превысили допустимое количество символов при заполнении описаний мест работы';
        }
    
        console.log(newErrors)
        set({ errors: newErrors })
        return Object.keys(newErrors).length === 0;
    },
})))