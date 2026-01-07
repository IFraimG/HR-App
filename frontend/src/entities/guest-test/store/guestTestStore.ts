import { StateCreator } from 'zustand';

import { GuestTestMainStore } from './useGuestTestMainStore';
import { ContactData, GuestTestState, GuestTestStep, ResumeData, TestData } from '../model/schemas';

// Local storage key factory
const getStorageKey = (token: string) => `guest_test_state_${token}`;

// Initial state factory
const createInitialState = (token: string, vacancyId: string): GuestTestState => ({
  token,
  vacancyId,
  currentStep: 'contact',
  steps: {
    contact: {
      status: 'active',
      data: null,
      error: undefined,
    },
    resume: {
      status: 'locked',
      data: null,
      error: undefined,
    },
    test: {
      status: 'locked',
      data: null,
      error: undefined,
    },
  },
  lastSaved: new Date().toISOString(),
  isSubmitting: false,
});

export interface GuestTestActions {
  // Initialization
  initializeFromToken: (token: string, vacancyId: string) => void;
  loadFromLocalStorage: (token: string) => boolean;
  
  // Navigation
  goToStep: (step: GuestTestStep) => void;
  
  // Step data updates
  updateContactData: (data: ContactData) => void;
  updateResumeData: (data: ResumeData) => void;
  updateTestData: (data: TestData) => void;
  
  // Step status updates
  completeStep: (step: GuestTestStep) => void;
  unlockStep: (step: GuestTestStep) => void;
  setStepError: (step: GuestTestStep, error: string | undefined) => void;
  
  // Submission
  setSubmitting: (isSubmitting: boolean) => void;
  
  // Persistence
  saveToLocalStorage: () => void;
  clearState: () => void;
}

export type GuestTestStore = GuestTestState & GuestTestActions

export const useGuestTestStore: StateCreator<GuestTestMainStore, [], [], GuestTestStore>  = ((set, get) => ({
  // Initial state (will be overwritten on init)
  ...createInitialState('', ''),
  
  // Initialize from token
  initializeFromToken: (token: string, vacancyId: string) => {
    const loaded = get().loadFromLocalStorage(token);
    if (!loaded) {
      const initialState = createInitialState(token, vacancyId);
      set(initialState);
      get().saveToLocalStorage();
    }
  },
  
  // Load from localStorage
  loadFromLocalStorage: (token: string) => {
    try {
      const key = getStorageKey(token);
      const stored = localStorage.getItem(key);
      if (stored) {
        const state = JSON.parse(stored) as GuestTestState;
        set(state);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Failed to load guest test state from localStorage:', error);
      return false;
    }
  },
  
  // Navigate to step (only if unlocked or completed)
  goToStep: (step: GuestTestStep) => {
    const state = get();
    const stepStatus = state.steps[step].status;
    
    if (stepStatus === 'locked') {
      console.warn(`Cannot navigate to locked step: ${step}`);
      return;
    }
    
    set({ currentStep: step });
    get().saveToLocalStorage();
  },
  
  // Update contact data
  updateContactData: (data: ContactData) => {
    set((state) => ({
      steps: {
        ...state.steps,
        contact: {
          ...state.steps.contact,
          data,
        },
      },
      lastSaved: new Date().toISOString(),
    }));
    get().saveToLocalStorage();
  },
  
  // Update resume data
  updateResumeData: (data: ResumeData) => {
    set((state) => ({
      steps: {
        ...state.steps,
        resume: {
          ...state.steps.resume,
          data,
        },
      },
      lastSaved: new Date().toISOString(),
    }));
    get().saveToLocalStorage();
  },
  
  // Update test data
  updateTestData: (data: TestData) => {
    set((state) => ({
      steps: {
        ...state.steps,
        test: {
          ...state.steps.test,
          data,
        },
      },
      lastSaved: new Date().toISOString(),
    }));
    get().saveToLocalStorage();
  },
  
  // Complete a step and unlock the next one
  completeStep: (step: GuestTestStep) => {
    const stepOrder: GuestTestStep[] = ['contact', 'resume', 'test'];
    const currentIndex = stepOrder.indexOf(step);
    const nextStep = stepOrder[currentIndex + 1];
    
    set((state) => {
      const newSteps = { ...state.steps };
      
      // Mark current step as completed
      newSteps[step] = {
        ...newSteps[step],
        status: 'completed',
        error: undefined,
      };
      
      // Unlock next step if exists
      if (nextStep) {
        newSteps[nextStep] = {
          ...newSteps[nextStep],
          status: 'active',
        };
      }
      
      return {
        steps: newSteps,
        currentStep: nextStep || step,
        lastSaved: new Date().toISOString(),
      };
    });
    
    get().saveToLocalStorage();
  },
  
  // Manually unlock a step
  unlockStep: (step: GuestTestStep) => {
    set((state) => ({
      steps: {
        ...state.steps,
        [step]: {
          ...state.steps[step],
          status: 'active',
        },
      },
    }));
    get().saveToLocalStorage();
  },
  
  // Set error for a step
  setStepError: (step: GuestTestStep, error: string | undefined) => {
    set((state) => ({
      steps: {
        ...state.steps,
        [step]: {
          ...state.steps[step],
          error,
        },
      },
    }));
    get().saveToLocalStorage();
  },
  
  // Set submitting state
  setSubmitting: (isSubmitting: boolean) => {
    set({ isSubmitting });
  },
  
  // Save to localStorage
  saveToLocalStorage: () => {
    const state = get();
    try {
      const key = getStorageKey(state.token);
      localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      console.error('Failed to save guest test state to localStorage:', error);
    }
  },
  
  // Clear state from localStorage and reset
  clearState: () => {
    const state = get();
    try {
      const key = getStorageKey(state.token);
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Failed to clear guest test state from localStorage:', error);
    }
    
    set(createInitialState('', ''));
  },
}));

