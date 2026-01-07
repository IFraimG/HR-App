import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

interface CandidateSettingsState {
    profileForm: any
    errors: Record<string, string>
}

interface CandidateSettingsActions {
    initializeProfileForm: (profileForm: any) => void
    handleProfileFieldChange: (prevProfileData: any, field: string, value: string) => void
    updateWhatsappProfileField: (prevProfileData: any) => void
    updateGithubProfileField: (prevProfileData: any) => void
    updateErrors: (newErrors: Record<string, string>) => void
    updateErrorsInHandleSaveProfile: () => void
    updateErrorsInHandleProfileFieldChange: (prevError: Record<string, string>, field: string) => void
    validateProfileForm: (profileForm: any) => boolean
}


type CandidateSettingsStore = CandidateSettingsState & CandidateSettingsActions

export const useCandidateSettingsStore = create<CandidateSettingsStore>()(immer((set, get) => ({
    profileForm: {
        fullName: '',
        country: '',
        city: '',
        email: '',
        phone: '',
        telegram: '',
        github: '',
        whatsapp: '',
    },

    errors: {},

    initializeProfileForm: (profileData: any) => {
        set({ profileForm: {
            fullName: profileData.fullName || '',
            country: profileData.country || '',
            city: profileData.city || '',
            email: profileData.email || '',
            phone: profileData.phone || '',
            telegram: profileData.telegram || '',
            github: profileData.github || '',
            whatsapp: profileData.whatsapp || '',
        } })
    },

    handleProfileFieldChange: (prevProfileData: any, field: string, value: string) => {
        const updated = { ...prevProfileData, [field]: value };
    
          // When country changes, reset city
          if (field === 'country') {
            updated.city = '';
          }
    
        set({ profileForm: updated })
    },

    updateWhatsappProfileField: (prevProfileData: any) => {
        set({ profileForm: { ...prevProfileData, whatsapp: '' } })
    },

    updateGithubProfileField: (prevProfileData: any) => {
        set({ profileForm: { ...prevProfileData, github: '' } })
    },

    updateErrors: (newErrors: Record<string, string>) => {
        set({ errors: newErrors })
    },

    updateErrorsInHandleSaveProfile: () => {
        set({ errors: { submit: 'Ошибка при сохранении. Попробуйте еще раз.' }})
    },

    updateErrorsInHandleProfileFieldChange: (prevError: Record<string, string>, field: string) => {
        const newErrors = { ...prevError }
        delete newErrors[field]
    
        set({ errors: newErrors })
    },

    validateProfileForm: (profileForm: any) => {
        const newErrors: Record<string, string> = {};

        if (!profileForm.fullName.trim()) {
        newErrors.fullName = 'ФИО обязательно для заполнения';
        }

        if (!profileForm.email.trim()) {
        newErrors.email = 'Email обязателен для заполнения';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email)) {
        newErrors.email = 'Введите корректный email';
        }

        if (!profileForm.phone.trim()) {
        newErrors.phone = 'Телефон обязателен для заполнения';
        }

        if (!profileForm.telegram.trim()) {
        newErrors.telegram = 'Telegram обязателен для заполнения';
        }

        get().updateErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }
})))