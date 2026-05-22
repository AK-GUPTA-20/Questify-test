import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen, ChevronDown, ChevronUp, Download, FlipHorizontal, AlertTriangle,
  CheckCircle, Circle, ArrowLeft, Share2
} from 'lucide-react';
import Confetti from 'react-confetti';
import StreamingText from '../../components/ui/StreamingText.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { useLearnSprintStore } from '../../store/learnsprintStore.js';
import { useStreaming } from '../../hooks/useStreaming.js';
import { learnsprintService } from '../../services/learnsprintService.js';
import { exportLearnNotes } from '../../utils/markdownExporter.js';
import { MODES } from '../../utils/constants.js';
import toast from 'react-hot-toast';
import FlashcardGrid from '../../components/ui/FlashcardGrid.jsx';

const MODE = MODES.learnsprint;

const TIME_OPTIONS = [
  { value: '15min', label: '⚡ 15 Min', desc: '2 phases' },
  { value: '1hour', label: '⏱️ 1 Hour', desc: '3 phases' },
  { value: '1day', label: '☀️ 1 Day', desc: '5 phases' },
  { value: '1week', label: '📅 1 Week', desc: '7 phases' },
  { value: 'custom', label: '🛠️ Custom', desc: 'Enter your time' },
];
const LEVEL_OPTIONS = [
  { value: 'beginner', label: '🌱 Beginner' },
  { value: 'intermediate', label: '🔥 Intermediate' },
  { value: 'advanced', label: '⚡ Advanced' },
];

// For time parsing/normalizing
const TIME_MULTIPLIERS = {
  min: 1,
  mins: 1,
  hour: 60,
  hr: 60,
  hours: 60,
  hrs: 60,
  day: 60 * 24,
  days: 60 * 24,
  week: 60 * 24 * 7,
  weeks: 60 * 24 * 7,
};

// Utility: Converts formatted string to total minutes
function parseTimeToMinutes(value) {
  if (!value) return null;
  const match = value.trim().match(/^(\d+(\.\d+)?)(min|mins|hour|hr|hours|hrs|day|days|week|weeks)$/i);
  if (!match) return null;
  const num = parseFloat(match[1]);
  const unit = match[3].toLowerCase();
  return Math.round(num * (TIME_MULTIPLIERS[unit] ?? 1));
}

// For indicator animation (max: 7 days)
function getProgressFraction(selectedValue) {
  const minutes = parseTimeToMinutes(selectedValue);
  if (!minutes) return 0;
  const maxMins = 60 * 24 * 7;
  return Math.min(1, minutes / maxMins);
}

export default function LearnSprint() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const store = useLearnSprintStore();
  const [expandedPhase, setExpandedPhase] = useState(0);
  const [quizPhase, setQuizPhase] = useState('idle');
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [rawOutput, setRawOutput] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [sharing, setSharing] = useState(false);

  // --- Custom time state ---
  const [customTimeEnabled, setCustomTimeEnabled] = useState(false);
  const [customTimeValue, setCustomTimeValue] = useState('');
  const [customTimeError, setCustomTimeError] = useState('');
  const customTimeInputRef = useRef();

  const sessionIdParam = searchParams.get('session');

  /**
   * Handle loading session (same as your original)
   */
  useEffect(() => {
    if (sessionIdParam) {
      store.setLoading(true);
      learnsprintService.getSession(sessionIdParam)
        .then(res => {
          if (res.data.success) {
            const { session, plan } = res.data;
            store.setSessionId(session._id);
            store.setInputs({
              topic: plan.topic,
              availableTime: plan.availableTime,
              level: plan.level,
              learningGoal: plan.learningGoal || '',
              learningStyle: plan.learningStyle || [],
            });
            store.setRoadmap(plan.roadmap || []);
            store.setVideos(plan.videos || []);
            store.setNotes(plan.notesSummary || '');
            store.setRelatedTopics(plan.relatedTopics || []);
            store.setFlashcards(plan.flashcards || []);
            store.setCompletedPhases(plan.completedPhases || []);
            setIsPublic(plan.isPublic || false);
            if (plan.quiz && plan.quiz.length > 0) {
              store.setQuiz(plan.quiz);
            }
          }
        })
        .catch(err => {
          console.error('Failed to load session', err);
          toast.error('Could not load learning session');
        })
        .finally(() => store.setLoading(false));
    }
  }, [sessionIdParam]);

  /**
   * Sharing toggle
   */
  const handleToggleShare = async () => {
    if (!store.sessionId) return;
    setSharing(true);
    try {
      const res = await learnsprintService.togglePublic(store.sessionId);
      if (res.data.success) {
        setIsPublic(res.data.isPublic);
        toast.success(res.data.isPublic ? 'Roadmap published to community hub!' : 'Roadmap set to private');
      }
    } catch (err) {
      toast.error('Failed to update sharing settings');
    } finally {
      setSharing(false);
    }
  };

  // --- Stream & Quiz logic (unchanged from your original) ---
  const { joinSession, startPhase } = useStreaming({
    onToken: (text) => { setRawOutput(p => p + text); store.appendOutput(text); },
    onPhaseComplete: async (data) => {
      store.setStreaming(false);
      const fullText = store.rawOutput + rawOutput;
      try {
        const jsonMatch = fullText.match(/{[\s\S]*}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          if (parsed.roadmap) {
            store.setRoadmap(parsed.roadmap);
            store.setNotes(parsed.notesSummary || '');
            store.setRelatedTopics(parsed.relatedTopics || []);
            store.setFlashcards(parsed.flashcards || []);
          }
          if (parsed.quiz) store.setQuiz(parsed.quiz);

          if (store.sessionId && parsed.roadmap) {
            await learnsprintService.saveRoadmapData({
              sessionId: store.sessionId,
              roadmap: parsed.roadmap,
              quiz: parsed.quiz,
              notesSummary: parsed.notesSummary || '',
              relatedTopics: parsed.relatedTopics || [],
              flashcards: parsed.flashcards || []
            });
          }
        }
      } catch (e) { console.error('Parse error', e); }
    },
    onError: (msg) => { toast.error(msg); store.setStreaming(false); },
    onDemoMode: () => store.setDemoMode(true),
  });

  /**
   * Handle roadmap generation
   */
  const handleGenerate = async () => {
    if (!store.inputs.topic.trim()) return toast.error('Enter a topic');
    // Validate custom time before generating
    if (customTimeEnabled) {
      if (!customTimeValue) {
        setCustomTimeError('Enter time (e.g. 40min, 2hr)');
        return;
      }
      const isValid = !!parseTimeToMinutes(customTimeValue);
      if (!isValid) {
        setCustomTimeError('Invalid time format');
        return;
      }
      store.setInputs({ availableTime: customTimeValue.trim().toLowerCase() });
    }

    store.setLoading(true);
    store.setStreaming(true);
    store.reset();
    setRawOutput('');
    setQuizPhase('idle');
    try {
      const res = await learnsprintService.createRoadmap(store.inputs);
      store.setSessionId(res.data.sessionId);
      store.setVideos(res.data.videos || []);
      joinSession(res.data.sessionId);
      startPhase({ mode: 'learnsprint_roadmap', phase: 'roadmap', context: store.inputs, sessionId: res.data.sessionId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate roadmap');
      store.setStreaming(false);
    } finally { store.setLoading(false); }
  };

  // --- Handle custom time selection ---
  function handleTimeSelect(value) {
    if (value === 'custom') {
      setCustomTimeEnabled(true);
      // Set focus after a moment
      setTimeout(() => customTimeInputRef.current?.focus(), 150);
      store.setInputs({ availableTime: '' });
    } else {
      setCustomTimeEnabled(false);
      setCustomTimeValue('');
      setCustomTimeError('');
      store.setInputs({ availableTime: value });
    }
  }
  // --- Handle blur or enter for input
  function handleCustomTimeBlurOrEnter(e) {
    // Validate on blur/enter
    const val = customTimeValue.trim().toLowerCase();
    if (!val) {
      setCustomTimeError('Enter time (e.g. 40min, 2hr)');
      store.setInputs({ availableTime: '' });
      return;
    }
    const isValid = !!parseTimeToMinutes(val);
    if (!isValid) {
      setCustomTimeError('Invalid time format');
      store.setInputs({ availableTime: '' });
      return;
    }
    setCustomTimeError('');
    store.setInputs({ availableTime: val });
  }

  // --- Animated time indicator ---
  function TimeIndicator({ value }) {
    const fraction = getProgressFraction(value);
    // Use framer-motion for animated arc
    const r = 22, C = 2 * Math.PI * r, pct = fraction;
    return (
      <div className="relative flex items-center justify-center" style={{ width: 60, height: 60 }}>
        <svg width={60} height={60}>
          <circle
            cx={30} cy={30} r={r}
            stroke="#23272e"
            strokeWidth={7}
            fill="none"
          />
          <motion.circle
            cx={30} cy={30} r={r}
            stroke={MODE.accent}
            strokeWidth={7}
            fill="none"
            initial={{ strokeDasharray: C, strokeDashoffset: C }}
            animate={{ strokeDashoffset: (1 - pct) * C }}
            strokeDasharray={C}
            style={{ transition: 'stroke-dashoffset 0.7s' }}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-white font-bold" style={{ textShadow: `0 1px 4px #0007` }}>
            {value ? value.toUpperCase() : '--'}
          </span>
        </div>
      </div>
    );
  }

  // --- Quiz and Phase Controls ---
  const handleGenerateQuiz = () => {
    setQuizPhase('answering');
    startPhase({ mode: 'learnsprint_quiz', phase: 'quiz', context: store.inputs, sessionId: store.sessionId });
  };

  const handleAnswer = (idx) => {
    setSelectedAnswer(idx);
    store.answerQuiz(idx);
    setTimeout(() => {
      if (store.quiz.currentIndex + 1 >= store.quiz.questions.length) {
        setQuizPhase('complete');
        if (store.quiz.answers.filter((a, i) => a === store.quiz.questions[i]?.correct).length === store.quiz.questions.length) {
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 5000);
        }
      } else {
        store.advanceQuiz();
        setSelectedAnswer(null);
      }
    }, 1200);
  };

  const handleMarkPhase = async (idx) => {
    store.markPhaseComplete(idx);
    if (store.sessionId) {
      learnsprintService.completePhase(store.sessionId, idx).catch(() => { });
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6 flex flex-col md:flex-row md:space-x-6">
      {/* --- SIDEBAR: Time/Constraint & Animation --- */}
      <aside className="mb-6 md:mb-0 md:w-32 flex flex-col items-center">
        <TimeIndicator value={customTimeEnabled ? customTimeValue || store.inputs.availableTime : store.inputs.availableTime} />
        <motion.div
          initial={{ y: 10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mt-3 flex flex-col items-center text-xs text-muted"
        >
          <span>Time Limit</span>
          <span className="font-mono text-amber text-xs">{customTimeEnabled ? (customTimeValue || 'Custom') : store.inputs.availableTime ? TIME_OPTIONS.find(t => t.value === store.inputs.availableTime)?.label || store.inputs.availableTime : '--'}</span>
        </motion.div>
      </aside>

      {/* --- MAIN PANEL --- */}
      <main className="flex-1 space-y-6">
        {showConfetti && <Confetti recycle={false} numberOfPieces={300} colors={['#6EE7B7', '#60A5FA', '#F59E0B', '#C084FC']} />}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <motion.button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono border glass hover:bg-white/5 cursor-pointer mb-4"
            style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
            whileHover={{ x: -2, color: 'var(--text-primary)', borderColor: 'var(--accent-learnsprint)', boxShadow: '0 0 10px var(--glow-learnsprint)' }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft size={12} /> Back
          </motion.button>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="font-syne text-4xl font-black text-white flex items-center gap-3">
                LearnSprint <span className="gradient-text-amber">Roadmap</span>
                <div className="px-2 py-0.5 rounded-md bg-amber/10 border border-amber/20 text-[10px] text-amber font-mono tracking-widest uppercase">Pro</div>
              </h1>
              <p className="text-muted text-sm mt-1 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber animate-pulse" />
                From zero to fluent, fast. Master any topic on your schedule.
              </p>
            </div>
            {store.sessionId && (
              <motion.button
                onClick={handleToggleShare}
                disabled={sharing}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono border cursor-pointer transition-all self-start sm:self-auto ${
                  isPublic ? 'bg-amber/15 border-amber/30 text-amber' : 'glass border-white/8 text-muted'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Share2 size={13} /> {sharing ? 'Updating...' : isPublic ? 'Public / Shared' : 'Make Public'}
              </motion.button>
            )}
          </div>
        </motion.div>

        {store.isDemoMode && (
          <div className="p-3 rounded-xl bg-amber/10 border border-amber/20 flex items-center gap-2 text-amber text-xs">
            <AlertTriangle size={14} /> Demo mode — Connect OpenAI for personalized roadmaps.
          </div>
        )}

        {/* --- Input Section --- */}
        <GlassCard accentColor={MODE.accent}>
          <h3 className="font-syne font-bold text-white mb-4">What do you want to learn?</h3>
          <div className="space-y-4">
            <input
              placeholder="e.g. React Hooks, Binary Search Trees, Prompt Engineering..."
              value={store.inputs.topic}
              onChange={e => store.setInputs({ topic: e.target.value })}
              className="input-base"
            />

            {/* --- Time Selection + Custom --- */}
            <div>
              <label className="text-xs text-muted mb-2 block">Available Time</label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                {TIME_OPTIONS.map(opt => (
                  <button key={opt.value}
                    onClick={() => handleTimeSelect(opt.value)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-mono text-center transition-all ${
                      store.inputs.availableTime === opt.value && !customTimeEnabled || (opt.value === 'custom' && customTimeEnabled)
                        ? 'bg-amber/15 text-amber border border-amber/30'
                        : 'glass text-muted border border-white/8'
                    }`}>
                    <div>{opt.label}</div>
                    <div className="text-muted text-xs mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>
              {/* --- Custom Time Input Field --- */}
              <AnimatePresence>
                {customTimeEnabled && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="mt-3"
                  >
                    <input
                      ref={customTimeInputRef}
                      type="text"
                      placeholder="e.g. 40min, 2hr, 1.5day"
                      value={customTimeValue}
                      onChange={e => {
                        setCustomTimeValue(e.target.value.replace(/\s+/g, ''));
                        setCustomTimeError('');
                      }}
                      onBlur={handleCustomTimeBlurOrEnter}
                      onKeyPress={e => {
                        if (e.key === 'Enter') handleCustomTimeBlurOrEnter();
                      }}
                      className={`input-base font-mono w-full ${customTimeError ? 'border-danger' : ''}`}
                    />
                    {customTimeError && (
                      <div className="text-danger text-xs mt-1">{customTimeError}</div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* --- Level --- */}
            <div>
              <label className="text-xs text-muted mb-2 block">Level</label>
              <div className="flex gap-2">
                {LEVEL_OPTIONS.map(opt => (
                  <button key={opt.value} onClick={() => store.setInputs({ level: opt.value })}
                    className={`flex-1 py-2 rounded-xl text-xs font-mono transition-all ${
                      store.inputs.level === opt.value ? 'bg-amber/15 text-amber border border-amber/30' : 'glass text-muted border border-white/8'
                    }`}>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={handleGenerate} disabled={store.isLoading || store.isStreaming} className="btn btn-primary flex-1 justify-center">
                {store.isStreaming ? 'Generating...' : 'Generate Roadmap'}
              </button>
              {store.roadmap.length > 0 && (
                <button onClick={() => store.toggleFlashcardMode()} className="btn btn-ghost">
                  <FlipHorizontal size={15} /> {store.flashcardMode ? 'Roadmap' : 'Flashcards'}
                </button>
              )}
            </div>
          </div>
        </GlassCard>

        {store.isStreaming && store.roadmap.length === 0 && <LoadingSkeleton variant="phase" />}

        {/* --- Roadmap Timeline --- */}
        {store.roadmap.length > 0 && !store.flashcardMode && (
          <div className="space-y-3">
            <h2 className="font-syne text-xl font-bold text-white">Your Learning Roadmap</h2>
            {store.roadmap.map((phase, idx) => (
              <motion.div key={idx} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.08 }}
                className="glass rounded-2xl overflow-hidden">
                <button
                  onClick={() => setExpandedPhase(expandedPhase === idx ? -1 : idx)}
                  className="w-full flex items-center gap-4 p-4"
                >
                  <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: `${MODE.accent}18`, border: `1px solid ${MODE.accent}33` }}>
                    {store.completedPhases.includes(idx)
                      ? <CheckCircle size={16} style={{ color: MODE.accent }} />
                      : <span className="font-mono text-xs" style={{ color: MODE.accent }}>{idx + 1}</span>}
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-syne font-bold text-white text-sm">{phase.title}</div>
                    <div className="text-xs text-muted">{phase.estimatedTime}</div>
                  </div>
                  {expandedPhase === idx ? <ChevronUp size={16} className="text-muted" /> : <ChevronDown size={16} className="text-muted" />}
                </button>

                <AnimatePresence>
                  {expandedPhase === idx && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
                      <div className="px-4 pb-4 space-y-3">
                        <div>
                          <div className="text-xs text-muted mb-2">Concepts</div>
                          <ul className="space-y-1">{phase.concepts?.map((c, i) => <li key={i} className="text-sm text-subtle flex gap-2"><span style={{ color: MODE.accent }}>•</span>{c}</li>)}</ul>
                        </div>
                        {phase.keyTerms?.length > 0 && (
                          <div className="flex flex-wrap gap-1">{phase.keyTerms.map(term => <Badge key={term} variant="learnsprint">{term}</Badge>)}</div>
                        )}
                        <button
                          onClick={() => handleMarkPhase(idx)}
                          disabled={store.completedPhases.includes(idx)}
                          className={`btn text-xs ${store.completedPhases.includes(idx) ? 'opacity-50 cursor-not-allowed btn-ghost' : 'btn-primary'}`}
                          style={store.completedPhases.includes(idx) ? {} : { background: MODE.accent, color: '#080C14' }}
                        >
                          {store.completedPhases.includes(idx) ? '✅ Completed' : 'Mark Complete'}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}

        {/* --- Flashcard Mode --- */}
        {store.roadmap.length > 0 && store.flashcardMode && (
          <div className="space-y-4">
            <h2 className="font-syne text-xl font-bold text-white">Flashcard Review</h2>
            <FlashcardGrid cards={store.flashcards} accent="learnsprint" />
          </div>
        )}

        {/* --- YouTube Videos --- */}
        {store.videos.length > 0 && (
          <div>
            <h2 className="font-syne text-xl font-bold text-white mb-4">Recommended Videos</h2>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {store.videos.map((v, i) => (
                <a key={i} href={v.url} target="_blank" rel="noopener noreferrer"
                  className="flex-shrink-0 glass rounded-xl overflow-hidden w-52 hover:border-amber/30 transition-colors">
                  {v.thumbnail && <img src={v.thumbnail} alt={v.title} className="w-full h-28 object-cover" />}
                  <div className="p-3">
                    <div className="text-xs text-white font-semibold line-clamp-2 leading-tight">{v.title}</div>
                    <div className="text-xs text-muted mt-1">{v.channel}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* --- Quiz --- */}
        {store.roadmap.length > 0 && (
          <GlassCard>
            <h3 className="font-syne font-bold text-white mb-4">Knowledge Check</h3>
            {quizPhase === 'idle' && (
              <div className="flex flex-col items-center justify-center py-8">
                <div className="text-4xl mb-4 animate-bounce">🧠</div>
                <p className="text-muted text-sm mb-4">Ready to test what you've learned?</p>
                <button
                  onClick={handleGenerateQuiz}
                  className="px-6 py-2.5 rounded-xl bg-amber text-black font-bold font-syne hover:scale-105 transition-transform shadow-[0_0_20px_rgba(245,158,11,0.3)]">
                  Start Quiz Now
                </button>
              </div>
            )}

            {quizPhase === 'answering' && store.quiz.questions.length > 0 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted font-mono">Question {Math.min(store.quiz.currentIndex + 1, store.quiz.questions.length)} of {store.quiz.questions.length}</span>
                  <div className="h-1.5 bg-white/8 rounded-full flex-1 mx-4 overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${((store.quiz.currentIndex) / store.quiz.questions.length) * 100}%`, backgroundColor: MODE.accent }} />
                  </div>
                </div>
                {store.quiz.questions[store.quiz.currentIndex] && (
                  <>
                    <p className="text-white font-semibold">{store.quiz.questions[store.quiz.currentIndex].question}</p>
                    <div className="space-y-2">
                      {store.quiz.questions[store.quiz.currentIndex].options.map((opt, i) => {
                        const answered = selectedAnswer !== null;
                        const isCorrect = i === store.quiz.questions[store.quiz.currentIndex].correct;
                        const isSelected = i === selectedAnswer;
                        return (
                          <button key={i} onClick={() => !answered && handleAnswer(i)} disabled={answered}
                            className={`w-full text-left p-3 rounded-xl text-sm transition-all border ${
                              answered
                                ? isCorrect ? 'bg-mint/10 border-mint/30 text-mint' : isSelected ? 'bg-danger/10 border-danger/30 text-danger' : 'border-white/8 text-muted'
                                : 'glass border-white/8 text-subtle hover:border-amber/30 hover:text-white'
                            }`}>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {selectedAnswer !== null && (
                      <p className="text-xs text-muted italic">{store.quiz.questions[store.quiz.currentIndex].explanation}</p>
                    )}
                  </>
                )}
              </div>
            )}

            {quizPhase === 'complete' && (
              <div className="text-center py-6">
                <div className="text-4xl mb-3">🎯</div>
                <div className="font-syne text-2xl font-black text-white">{store.quiz.score}/{store.quiz.questions.length}</div>
                <p className="text-muted text-sm mt-1">
                  {store.quiz.score === store.quiz.questions.length ? '🎉 Perfect score! Brilliant!' : store.quiz.score >= store.quiz.questions.length * 0.7 ? 'Strong grasp! Keep going.' : 'Good effort. Review the concepts.'}
                </p>
              </div>
            )}
          </GlassCard>
        )}

        {/* --- Notes export --- */}
        {store.notes && (
          <GlassCard>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-syne font-bold text-white">Summary Notes</h3>
              <button onClick={() => exportLearnNotes(store.inputs.topic, store.roadmap, store.notes)} className="btn btn-ghost text-xs">
                <Download size={13} /> Download
              </button>
            </div>
            <p className="text-subtle text-sm leading-relaxed">{store.notes}</p>
            {store.relatedTopics?.length > 0 && (
              <div className="mt-4">
                <div className="text-xs text-muted mb-2">Related topics:</div>
                <div className="flex flex-wrap gap-2">
                  {store.relatedTopics.map(t => <Badge key={t} variant="learnsprint">{t}</Badge>)}
                </div>
              </div>
            )}
          </GlassCard>
        )}
      </main>
    </div>
  );
}