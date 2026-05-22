import { create } from 'zustand';

export const useTripFlowStore = create((set) => ({
  sessionId: null,
  inputs: { source: '', destination: '', budgetType: 'medium', travelMode: 'drive', departureDate: '', travelers: 1, preferences: [] },
  isLoading: false,
  isStreaming: false,
  isDemoMode: false,
  rawOutput: '',
  plan: null,
  mapUrl: '',

  setSessionId: (id) => set({ sessionId: id }),
  setInputs: (inputs) => set(s => ({ inputs: { ...s.inputs, ...inputs } })),
  setLoading: (isLoading) => set({ isLoading }),
  setStreaming: (isStreaming) => set({ isStreaming }),
  setDemoMode: (isDemoMode) => set({ isDemoMode }),
  appendOutput: (text) => set(s => ({ rawOutput: s.rawOutput + text })),
  setPlan: (plan) => set({ plan }),
  setMapUrl: (mapUrl) => set({ mapUrl }),
  reset: () => set({ sessionId: null, rawOutput: '', plan: null, mapUrl: '', isLoading: false, isStreaming: false }),
}));
