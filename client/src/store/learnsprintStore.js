import { create } from 'zustand';

export const useLearnSprintStore = create((set) => ({
  sessionId: null,
  inputs: { topic: '', availableTime: '1hour', level: 'beginner', learningGoal: '', learningStyle: [] },
  isLoading: false,
  isStreaming: false,
  isDemoMode: false,
  rawOutput: '',
  roadmap: [],
  videos: [],
  quiz: { questions: [], currentIndex: 0, answers: [], score: null, isComplete: false },
  notes: '',
  relatedTopics: [],
  completedPhases: [],
  flashcardMode: false,
  flashcards: [],

  setSessionId: (id) => set({ sessionId: id }),
  setInputs: (inputs) => set(s => ({ inputs: { ...s.inputs, ...inputs } })),
  setLoading: (isLoading) => set({ isLoading }),
  setStreaming: (isStreaming) => set({ isStreaming }),
  setDemoMode: (isDemoMode) => set({ isDemoMode }),
  appendOutput: (text) => set(s => ({ rawOutput: s.rawOutput + text })),
  setRoadmap: (roadmap) => set({ roadmap }),
  setVideos: (videos) => set({ videos }),
  setNotes: (notes) => set({ notes }),
  setRelatedTopics: (relatedTopics) => set({ relatedTopics }),
  setCompletedPhases: (completedPhases) => set({ completedPhases }),
  toggleFlashcardMode: () => set(s => ({ flashcardMode: !s.flashcardMode })),
  setFlashcards: (flashcards) => set({ flashcards }),
  markPhaseComplete: (idx) => set(s => ({
    completedPhases: s.completedPhases.includes(idx) ? s.completedPhases : [...s.completedPhases, idx],
    roadmap: s.roadmap.map((p, i) => i === idx ? { ...p, isCompleted: true } : p),
  })),

  setQuiz: (questions) => set({ quiz: { questions, currentIndex: 0, answers: [], score: null, isComplete: false } }),
  answerQuiz: (answerIdx) => set(s => {
    if (s.quiz.answers[s.quiz.currentIndex] !== undefined) return s;
    const answers = [...s.quiz.answers];
    answers[s.quiz.currentIndex] = answerIdx;
    const nextIndex = s.quiz.currentIndex + 1;
    const isComplete = nextIndex >= s.quiz.questions.length;
    const score = isComplete ? answers.filter((a, i) => a === s.quiz.questions[i].correct).length : null;
    return { quiz: { ...s.quiz, answers, currentIndex: nextIndex, isComplete, score } };
  }),
  advanceQuiz: () => set(s => ({ quiz: { ...s.quiz, currentIndex: Math.min(s.quiz.currentIndex + 1, s.quiz.questions.length) } })),
  reset: () => set({ sessionId: null, rawOutput: '', roadmap: [], quiz: { questions: [], currentIndex: 0, answers: [], score: null, isComplete: false }, notes: '', relatedTopics: [], completedPhases: [], flashcards: [] }),
}));
