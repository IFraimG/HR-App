import { create } from 'zustand'
import { FormDataVacancy, useFormDataVacancyStore } from './useFormDataVacancyStore';
import { CreateOptionsVacancy, useOptionsCreateVacancyStore } from './useOptionsCreateVacancyStore';
import { HandleFormDataVacancy, useHandleFormDataVacancyStore } from './useHandleFormDataVacancyStore';

export type CreateVacancyStore = CreateOptionsVacancy & FormDataVacancy & HandleFormDataVacancy

export const useCreateVacancyStore = create<CreateVacancyStore>()((...a) => ({ 
   ...useFormDataVacancyStore(...a),
   ...useOptionsCreateVacancyStore(...a),
   ...useHandleFormDataVacancyStore(...a)
}))