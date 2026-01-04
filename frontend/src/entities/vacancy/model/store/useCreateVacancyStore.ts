import { create } from 'zustand'
import { FormDataVacancy, useFormDataVacancyStore } from './useFormDataVacancyStore';
import { CeateOptionsVacancy, useOptionsCreateVacancyStore } from './useOptionsCreateVacancyStore';
import { HandleFormDataVacancy, useHandleFormDataVacancyStore } from './useHandleFormDataVacancyStore';

export type CreateVacancyStore = CeateOptionsVacancy & FormDataVacancy & HandleFormDataVacancy

export const useCreateVacancyStore = create<CreateVacancyStore>()((...a) => ({ 
   ...useFormDataVacancyStore(...a),
   ...useOptionsCreateVacancyStore(...a),
   ...useHandleFormDataVacancyStore(...a)
}))