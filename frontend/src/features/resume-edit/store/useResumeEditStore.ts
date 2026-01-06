import { create } from "zustand";
import { ResumeEditFormDataStore, useResumeEditFormDataStore } from "./useResumeEditFormDataStore";
import { immer } from "zustand/middleware/immer";

export type ResumeEditStore = ResumeEditFormDataStore

export const useResumeEditStore = create<ResumeEditStore>()(immer((...a) => ({ 
    ...useResumeEditFormDataStore(...a)
    
})))