import { StateCreator } from "zustand";
import { ResumeEditStore } from "./useResumeEditStore";
import { Resume } from "@entities/resume";

type ResumeEditHandlerState = {
    errors: Record<string, string>
}

type ResumeEditHandlerAction = {
    validateForm: (formData: Resume) => boolean
    updateErrors: (newErr: Record<string, string>) => void
    updateErrorsInHandleInputChange: (prevErr: Record<string, string>, field: string) => void

}

export type ResumeEditHandler = ResumeEditHandlerState & ResumeEditHandlerAction

export const useResumeEditHandlerStore: StateCreator<ResumeEditStore, [], [], ResumeEditHandler> = ((set, get) => ({ 
    validateForm: (formData: Resume): boolean => {
        const newErrors: Record<string, string> = {};
  
        if (!formData.positionTitle.trim()) {
          newErrors.positionTitle = 'Наименование позиции обязательно';
        }
  
        if (!formData.email.trim()) {
          newErrors.email = 'Email обязателен';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          newErrors.email = 'Введите корректный email';
        }
  
        if (!formData.phone.trim()) {
          newErrors.phone = 'Телефон обязателен';
        }
  
        if (formData.experiences.length === 0) {
          newErrors.experiences = 'Добавьте хотя бы одно место работы';
        } else {
          formData.experiences.forEach((exp, index) => {
            if (!exp.companyName.trim()) {
              newErrors[`experience-${index}-companyName`] = 'Название организации обязательно';
            }
            if (!exp.position.trim()) {
              newErrors[`experience-${index}-position`] = 'Должность обязательна';
            }
            if (!exp.startDate) {
              newErrors[`experience-${index}-startDate`] = 'Дата начала обязательна';
            }
          });
        }
  
        get().updateErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    },
    errors: {},
    updateErrorsInHandleInputChange: (prevErr: Record<string, string>, field: string) => {
        const newErrors = { ...prevErr };
        delete newErrors[field];

        set({ errors: newErrors })
    },

    updateErrors: (newErr: Record<string, string>) => {
        set({ errors: newErr })
    }
}))