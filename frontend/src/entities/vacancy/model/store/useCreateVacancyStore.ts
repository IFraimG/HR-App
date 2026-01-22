import { create } from 'zustand'
import { FormDataVacancy, useFormDataVacancyStore } from './useFormDataVacancyStore';
import { CreateOptionsVacancy, useOptionsCreateVacancyStore } from './useOptionsCreateVacancyStore';
import { HandleFormDataVacancy, useHandleFormDataVacancyStore } from './useHandleFormDataVacancyStore';
import { immer } from 'zustand/middleware/immer';

export type CreateVacancyStore = CreateOptionsVacancy & FormDataVacancy & HandleFormDataVacancy

export const useCreateVacancyStore = create<CreateVacancyStore>()(immer((...a) => ({ 
   ...useFormDataVacancyStore(...a),
   ...useOptionsCreateVacancyStore(...a),
   ...useHandleFormDataVacancyStore(...a)
})))