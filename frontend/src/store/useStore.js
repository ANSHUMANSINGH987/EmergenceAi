/**
 * Global state management with Zustand
 */
import { create } from 'zustand';

const useStore = create((set, get) => ({
  // UI State
  currentPage: 'dashboard',
  setCurrentPage: (page) => set({ currentPage: page }),

  // Emergency State
  emergencyType: '',
  emergencySteps: [],
  currentStepIndex: 0,
  calmingMessage: '',
  alertSent: false,
  setEmergencyData: (data) => set({
    emergencyType: data.type,
    emergencySteps: data.steps,
    calmingMessage: data.calming_message || '',
    currentStepIndex: 0,
  }),
  nextStep: () => set((state) => ({
    currentStepIndex: Math.min(state.currentStepIndex + 1, state.emergencySteps.length - 1)
  })),
  previousStep: () => set((state) => ({
    currentStepIndex: Math.max(state.currentStepIndex - 1, 0)
  })),
  setCurrentStep: (index) => set({ currentStepIndex: index }),
  setAlertSent: (sent) => set({ alertSent: sent }),
  resetEmergency: () => set({
    emergencyType: '',
    emergencySteps: [],
    currentStepIndex: 0,
    calmingMessage: '',
    alertSent: false,
  }),

  // Chat State
  messages: [],
  addMessage: (message) => set((state) => ({
    messages: [...state.messages, message]
  })),
  clearMessages: () => set({ messages: [] }),

  // Speech State
  isListening: false,
  isSpeaking: false,
  transcript: '',
  setListening: (listening) => set({ isListening: listening }),
  setSpeaking: (speaking) => set({ isSpeaking: speaking }),
  setTranscript: (text) => set({ transcript: text }),

  // Location State
  userLocation: null,
  setUserLocation: (location) => set({ userLocation: location }),

  // Loading State
  isLoading: false,
  setLoading: (loading) => set({ isLoading: loading }),

  // Error State
  error: null,
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  // Offline State
  isOffline: !navigator.onLine,
  setOffline: (offline) => set({ isOffline: offline }),

  // Reset all state
  resetAll: () => set({
    currentPage: 'dashboard',
    emergencyType: '',
    emergencySteps: [],
    currentStepIndex: 0,
    calmingMessage: '',
    alertSent: false,
    messages: [],
    isListening: false,
    isSpeaking: false,
    transcript: '',
    userLocation: null,
    isLoading: false,
    error: null,
    isOffline: !navigator.onLine,
  }),
}));

export default useStore;
