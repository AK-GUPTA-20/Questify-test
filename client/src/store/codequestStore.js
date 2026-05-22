import { create } from 'zustand';

export const useCodeQuestStore = create((set) => ({
  sessionId: null,
  problem: { title: '', statement: '', link: '', difficulty: 'medium' },
  code: '',
  language: 'javascript',
  testCases: [{ input: '', expectedOutput: '' }],
  currentPhase: 0,
  phases: Array(6).fill(null).map(() => ({ content: '', isComplete: false, isStreaming: false })),
  executionResults: [],
  hintTokensUsed: 0,
  isDemoMode: false,

  setSessionId: (id) => set({ sessionId: id }),
  setProblem: (problem) => set((s) => ({ problem: { ...s.problem, ...problem } })),
  setCode: (code) => set({ code }),
  setLanguage: (language) => set({ language }),
  setTestCases: (testCases) => set({ testCases }),
  setDemoMode: (isDemoMode) => set({ isDemoMode }),

  setPhaseStreaming: (idx, isStreaming) =>
    set(s => ({ phases: s.phases.map((p, i) => i === idx ? { ...p, isStreaming } : p) })),

  appendPhaseContent: (idx, text) =>
    set(s => ({ phases: s.phases.map((p, i) => i === idx ? { ...p, content: p.content + text } : p) })),

  completePhase: (idx) =>
    set(s => ({
      currentPhase: idx + 1,
      phases: s.phases.map((p, i) => i === idx ? { ...p, isComplete: true, isStreaming: false } : p),
    })),

  setExecutionResults: (results) => set({ executionResults: results }),
  incrementHints: () => set(s => ({ hintTokensUsed: s.hintTokensUsed + 1 })),

  reset: () => set({
    sessionId: null,
    problem: { title: '', statement: '', link: '', difficulty: 'medium' },
    code: '', language: 'javascript',
    testCases: [{ input: '', expectedOutput: '' }],
    currentPhase: 0,
    phases: Array(6).fill(null).map(() => ({ content: '', isComplete: false, isStreaming: false })),
    executionResults: [], hintTokensUsed: 0,
  }),
}));
