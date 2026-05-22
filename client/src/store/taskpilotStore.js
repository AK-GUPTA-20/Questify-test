import { create } from 'zustand';

export const useTaskPilotStore = create((set) => ({
  sessionId: null,
  inputs: { goal: '', urgency: 'this_week', context: '', resources: [] },
  isLoading: false,
  isStreaming: false,
  isDemoMode: false,
  rawOutput: '',
  plan: null,
  progressPercent: 0,

  setSessionId: (id) => set({ sessionId: id }),
  setInputs: (inputs) => set(s => ({ inputs: { ...s.inputs, ...inputs } })),
  setLoading: (isLoading) => set({ isLoading }),
  setStreaming: (isStreaming) => set({ isStreaming }),
  setDemoMode: (isDemoMode) => set({ isDemoMode }),
  appendOutput: (text) => set(s => ({ rawOutput: s.rawOutput + text })),
  setPlan: (plan) => set({ plan }),

  updateStep: (stepId, updates) => set(s => {
    if (!s.plan) return s;
    const steps = s.plan.steps.map(step => step.id === stepId ? { ...step, ...updates } : step);
    const done = steps.filter(s => s.status === 'done').length;
    const progressPercent = Math.round((done / steps.length) * 100);
    return { plan: { ...s.plan, steps }, progressPercent };
  }),

  updateSubSteps: (stepId, subSteps) => set(s => {
    if (!s.plan) return s;
    const steps = s.plan.steps.map(step => step.id === stepId ? { ...step, subSteps } : step);
    return { plan: { ...s.plan, steps } };
  }),

  reorderSteps: (steps) => set(s => ({ plan: { ...s.plan, steps } })),

  reset: () => set({ sessionId: null, rawOutput: '', plan: null, progressPercent: 0, isLoading: false, isStreaming: false }),
}));
