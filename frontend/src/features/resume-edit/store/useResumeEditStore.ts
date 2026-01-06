import { create } from "zustand";
import { ResumeEditFormDataStore, useResumeEditFormDataStore } from "./useResumeEditFormDataStore";
import { immer } from "zustand/middleware/immer";
import { ResumeEditHandler, useResumeEditHandlerStore } from "./useResumeEditHandlerStore";

export type ResumeEditStore = ResumeEditFormDataStore & ResumeEditHandler

export const useResumeEditStore = create<ResumeEditStore>()(immer((...a) => ({ 
    ...useResumeEditFormDataStore(...a),
    ...useResumeEditHandlerStore(...a)
    
})))