import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Editor, { DiffEditor } from '@monaco-editor/react';
import {
  Play, Lightbulb, Plus, X, RefreshCw, Coins, AlertTriangle, ArrowLeft,
  Clock, Zap, Trophy, ChevronRight, Lock, CheckCircle2, Loader2, Copy, Check,
} from 'lucide-react';
import StepProgress from '../../components/ui/StepProgress.jsx';
import StreamingText from '../../components/ui/StreamingText.jsx';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';
import Badge from '../../components/ui/Badge.jsx';
import { useCodeQuestStore } from '../../store/codequestStore.js';
import { useStreaming } from '../../hooks/useStreaming.js';
import { useDebounce } from '../../hooks/useDebounce.js';
import { codequestService } from '../../services/codequestService.js';
import { detectLanguage } from '../../utils/languageDetector.js';
import { MODES, LANGUAGES, DIFFICULTIES } from '../../utils/constants.js';
import toast from 'react-hot-toast';

const MODE = MODES.codequest;
const PHASES = ['Understand', 'I/O Patterns', 'Brute Force', 'Optimize', 'Dry Run', 'Solution'];

const DIFFICULTY_STYLES = {
  easy: { bg: 'bg-mint/10', text: 'text-mint', border: 'border-mint/25' },
  medium: { bg: 'bg-amber/10', text: 'text-amber', border: 'border-amber/25' },
  hard: { bg: 'bg-danger/10', text: 'text-danger', border: 'border-danger/25' },
};

/** Inline elapsed timer that counts up from session start */
function ElapsedTimer({ running }) {
  const [secs, setSecs] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    if (running) {
      ref.current = setInterval(() => setSecs(s => s + 1), 1000);
    } else {
      clearInterval(ref.current);
    }
    return () => clearInterval(ref.current);
  }, [running]);
  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');
  return (
    <span className="flex items-center gap-1 text-xs font-mono text-muted">
      <Clock size={11} /> {mm}:{ss}
    </span>
  );
}

/** One-click copy button with ✓ feedback */
function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handle = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  };
  return (
    <button onClick={handle} className="text-muted hover:text-white transition-colors p-1 rounded">
      {copied ? <Check size={12} className="text-mint" /> : <Copy size={12} />}
    </button>
  );
}

export default function CodeQuest() {
  const navigate = useNavigate();
  const store = useCodeQuestStore();
  const [isStarted, setIsStarted] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [isMockBanner, setIsMockBanner] = useState(false);
  const [solutionSubTab, setSolutionSubTab] = useState('walkthrough');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const extractCodeFromMarkdown = (markdown) => {
    if (!markdown) return '';
    const regex = /```(?:[a-zA-Z0-9+#-]+)?\n([\s\S]*?)\n```/g;
    const matches = [...markdown.matchAll(regex)];
    if (matches.length > 0) return matches[matches.length - 1][1].trim();
    return markdown.trim();
  };

  const getComplexityInfo = () => {
    const text = (store.phases[5]?.content || '') + '\n' + (store.phases[3]?.content || '');
    if (!text) return { time: 'O(N)', space: 'O(1)' };
    const timeMatch = text.match(/(?:Time Complexity|Time):\s*\*?\*?([^\n\r*`]+)/i);
    const spaceMatch = text.match(/(?:Space Complexity|Space):\s*\*?\*?([^\n\r*`]+)/i);
    return {
      time: timeMatch ? timeMatch[1].trim() : 'O(N)',
      space: spaceMatch ? spaceMatch[1].trim() : 'O(1)',
    };
  };

  const debouncedCode = useDebounce(store.code, 500);

  const { joinSession, startPhase } = useStreaming({
    onToken: (text) => { store.appendPhaseContent(store.currentPhase, text); },
    onPhaseComplete: () => {
      store.completePhase(store.currentPhase);
      setActiveTab(Math.min(store.currentPhase + 1, 5));
    },
    onError: (msg) => { toast.error(msg); store.setPhaseStreaming(store.currentPhase, false); },
    onDemoMode: () => setIsMockBanner(true),
  });

  // Auto-detect language
  useEffect(() => {
    const detected = detectLanguage(debouncedCode);
    if (detected && detected !== store.language) store.setLanguage(detected);
  }, [debouncedCode]);

  // Keyboard shortcut: Ctrl+Enter to run / advance phase
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (!isStarted) handleStart();
        else if (store.currentPhase < 6 && !store.phases[store.currentPhase]?.isStreaming) handleNextPhase();
        else if (store.currentPhase >= 6) handleExecute();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isStarted, store.currentPhase, store.phases]);

  const handleStart = async () => {
    if (!store.problem.statement.trim()) return toast.error('Please enter a problem statement');
    setIsAnalyzing(true);
    try {
      const res = await codequestService.startSession({
        problemTitle: store.problem.title || 'Untitled Problem',
        problemStatement: store.problem.statement,
        problemLink: store.problem.link,
        language: store.language,
        difficulty: store.problem.difficulty,
        testCases: store.testCases,
      });
      store.setSessionId(res.data.sessionId);
      joinSession(res.data.sessionId);
      setIsStarted(true);
      triggerPhase(0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start session');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const triggerPhase = (phaseIdx) => {
    store.setPhaseStreaming(phaseIdx, true);
    startPhase({
      mode: 'codequest',
      phase: phaseIdx,
      context: {
        problemStatement: store.problem.statement,
        language: store.language,
        difficulty: store.problem.difficulty,
        testCase: store.testCases[0]?.input,
        currentPhase: phaseIdx,
      },
      sessionId: store.sessionId,
    });
  };

  const handleNextPhase = () => {
    if (store.currentPhase >= 6) return;
    setActiveTab(store.currentPhase);
    triggerPhase(store.currentPhase);
  };

  const handleHint = () => {
    store.incrementHints();
    startPhase({
      mode: 'codequest_hint',
      context: { problemStatement: store.problem.statement, currentPhase: store.currentPhase },
      sessionId: store.sessionId,
    });
    toast.success('Hint unlocked 💡');
  };

  const handleExecute = async () => {
    if (!store.code.trim()) return toast.error('Write some code first');
    setIsRunning(true);
    try {
      const res = await codequestService.execute({
        code: store.code,
        language: store.language,
        testCases: store.testCases,
        sessionId: store.sessionId,
      });
      store.setExecutionResults(res.data.results);
      const allPassed = res.data.results.every(r => r.passed);
      if (allPassed) toast.success('All test cases passed! 🎉');
      else toast.error('Some test cases failed');
    } catch { toast.error('Execution failed'); }
    finally { setIsRunning(false); }
  };

  const diffStyle = DIFFICULTY_STYLES[store.problem.difficulty] || {};

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* ── Top Bar ── */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-white/8 shrink-0">
        <motion.button
          onClick={() => navigate('/dashboard')}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono border glass hover:bg-white/5 cursor-pointer"
          style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
          whileHover={{ x: -2, color: 'var(--text-primary)', borderColor: 'var(--accent-codequest)', boxShadow: '0 0 10px var(--glow-codequest)' }}
          whileTap={{ scale: 0.95 }}
        >
          <ArrowLeft size={12} /> Back
        </motion.button>

        <Badge variant="codequest">CodeQuest</Badge>

        {store.problem.difficulty && (
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${diffStyle.bg} ${diffStyle.text} ${diffStyle.border}`}>
            {store.problem.difficulty.toUpperCase()}
          </span>
        )}

        {/* Spacer + right-side actions */}
        <div className="ml-auto flex items-center gap-3">
          <ElapsedTimer running={isStarted} />

          {store.hintTokensUsed > 0 && (
            <span className="flex items-center gap-1 text-xs font-mono px-2 py-0.5 rounded-lg bg-amber/8 border border-amber/15 text-amber">
              <Coins size={11} /> {store.hintTokensUsed}
            </span>
          )}

          {store.currentPhase >= 6 && store.phases.every(p => p?.isComplete) && (
            <span className="flex items-center gap-1 text-xs font-mono text-mint">
              <Trophy size={12} /> Complete
            </span>
          )}

          <button
            onClick={store.reset}
            className="btn btn-ghost text-xs px-3 py-1.5 flex items-center gap-1"
          >
            <RefreshCw size={13} /> New Problem
          </button>
        </div>
      </div>

      {/* ── Demo Banner ── */}
      <AnimatePresence>
        {isMockBanner && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="px-6 py-2 bg-amber/10 border-b border-amber/20 flex items-center gap-2 text-amber text-xs overflow-hidden"
          >
            <AlertTriangle size={14} /> Running in demo mode — Connect your API key for real AI responses.
            <button onClick={() => setIsMockBanner(false)} className="ml-auto text-amber/60 hover:text-amber"><X size={12} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Step Progress ── */}
      <AnimatePresence>
        {isStarted && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            className="px-6 py-4 border-b border-white/8 shrink-0"
          >
            <StepProgress steps={PHASES} currentStep={store.currentPhase} accentColor={MODE.accent} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main Split Pane ── */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Editor */}
        <div className="w-full md:w-[45%] flex flex-col border-r border-white/8">
          {/* Controls bar */}
          <div className="p-3 border-b border-white/8 flex items-center gap-2 shrink-0 flex-wrap">
            <select
              value={store.language}
              onChange={e => store.setLanguage(e.target.value)}
              className="input-base text-xs py-1.5 w-auto"
            >
              {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
            <select
              value={store.problem.difficulty}
              onChange={e => store.setProblem({ difficulty: e.target.value })}
              className="input-base text-xs py-1.5 w-auto"
            >
              {DIFFICULTIES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
            </select>
            {store.code && (
              <div className="ml-auto">
                <CopyButton text={store.code} />
              </div>
            )}
          </div>

          {/* Problem textarea (only before start) */}
          <AnimatePresence>
            {!isStarted && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden shrink-0"
              >
                <div className="p-3 border-b border-white/8">
                  <textarea
                    placeholder="Paste problem statement, LeetCode URL, or describe the challenge…"
                    value={store.problem.statement}
                    onChange={e => store.setProblem({ statement: e.target.value })}
                    className="input-base text-xs resize-none w-full"
                    rows={4}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Monaco editor */}
          <div className="flex-1 overflow-hidden relative">
            <Editor
              height="100%"
              language={store.language === 'cpp' ? 'cpp' : store.language}
              value={store.code}
              onChange={v => store.setCode(v || '')}
              theme="vs-dark"
              options={{
                fontSize: 13,
                minimap: { enabled: false },
                padding: { top: 12 },
                fontFamily: 'JetBrains Mono, monospace',
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                smoothScrolling: true,
                cursorSmoothCaretAnimation: 'on',
              }}
            />
            {/* Keyboard shortcut hint */}
            {!isStarted && store.problem.statement && (
              <div className="absolute bottom-3 right-3 text-[10px] text-muted/50 font-mono pointer-events-none">
                ⌘↵ to analyze
              </div>
            )}
          </div>

          {/* Test cases */}
          <div className="p-3 border-t border-white/8 max-h-44 overflow-y-auto shrink-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted font-mono">Test Cases</span>
              <button
                onClick={() => store.setTestCases([...store.testCases, { input: '', expectedOutput: '' }])}
                className="text-mint text-xs flex items-center gap-1 hover:underline"
              >
                <Plus size={12} /> Add
              </button>
            </div>
            {store.testCases.map((tc, i) => (
              <div key={i} className="flex gap-2 mb-2 items-center">
                <input
                  placeholder="Input"
                  value={tc.input}
                  onChange={e => { const t = [...store.testCases]; t[i].input = e.target.value; store.setTestCases(t); }}
                  className="input-base text-xs py-1 flex-1"
                />
                <input
                  placeholder="Expected"
                  value={tc.expectedOutput}
                  onChange={e => { const t = [...store.testCases]; t[i].expectedOutput = e.target.value; store.setTestCases(t); }}
                  className="input-base text-xs py-1 flex-1"
                />
                {store.testCases.length > 1 && (
                  <button onClick={() => store.setTestCases(store.testCases.filter((_, j) => j !== i))}>
                    <X size={14} className="text-muted hover:text-danger transition-colors" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Action buttons */}
          <div className="p-3 border-t border-white/8 flex gap-2 shrink-0">
            {!isStarted ? (
              <motion.button
                onClick={handleStart}
                disabled={isAnalyzing}
                className="btn btn-primary flex-1 justify-center text-sm"
                whileTap={{ scale: 0.97 }}
              >
                {isAnalyzing
                  ? <><Loader2 size={14} className="animate-spin" /> Analyzing…</>
                  : <><Zap size={14} /> Analyze Problem</>
                }
              </motion.button>
            ) : (
              <>
                {store.currentPhase < 6 && !store.phases[store.currentPhase]?.isStreaming && (
                  <motion.button
                    onClick={handleNextPhase}
                    className="btn btn-primary flex-1 justify-center text-sm"
                    whileTap={{ scale: 0.97 }}
                  >
                    <ChevronRight size={14} /> Next Phase
                  </motion.button>
                )}
                {store.phases[store.currentPhase]?.isStreaming && (
                  <button disabled className="btn btn-primary flex-1 justify-center text-sm opacity-60">
                    <Loader2 size={14} className="animate-spin" /> Generating…
                  </button>
                )}
                {store.currentPhase >= 6 && (
                  <motion.button
                    onClick={handleExecute}
                    disabled={isRunning}
                    className="btn btn-primary flex-1 justify-center text-sm"
                    whileTap={{ scale: 0.97 }}
                  >
                    {isRunning
                      ? <><Loader2 size={14} className="animate-spin" /> Running…</>
                      : <><Play size={14} /> Run Code</>
                    }
                  </motion.button>
                )}
                <button onClick={handleHint} className="btn btn-ghost text-sm flex items-center gap-1">
                  <Lightbulb size={14} /> Hint
                </button>
              </>
            )}
          </div>
        </div>

        {/* Right: Phase tabs panel */}
        <div className="hidden md:flex flex-col flex-1 overflow-hidden">
          {isStarted ? (
            <>
              {/* Phase tab bar */}
              <div className="flex gap-1 p-3 border-b border-white/8 overflow-x-auto shrink-0 scrollbar-none">
                {PHASES.map((label, idx) => {
                  const isComplete = store.phases[idx]?.isComplete;
                  const isActive = activeTab === idx;
                  const isLocked = idx > store.currentPhase && !isComplete;
                  return (
                    <button
                      key={idx}
                      disabled={isLocked}
                      onClick={() => !isLocked && setActiveTab(idx)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-mint/15 text-mint border border-mint/30'
                          : isComplete
                          ? 'text-subtle hover:text-white hover:bg-white/5'
                          : isLocked
                          ? 'text-muted/40 cursor-not-allowed'
                          : 'text-muted hover:text-white'
                      }`}
                    >
                      {isComplete
                        ? <CheckCircle2 size={10} className="text-mint" />
                        : isLocked
                        ? <Lock size={9} />
                        : <span className="w-3.5 h-3.5 rounded-full bg-white/10 flex items-center justify-center text-[9px]">{idx + 1}</span>
                      }
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Solution sub-tabs */}
              {activeTab === 5 && store.phases[5]?.content && (
                <div className="flex border-b border-white/8 px-6 py-2 gap-4 bg-black/10 shrink-0">
                  {['walkthrough', 'diff'].map(sub => (
                    <button
                      key={sub}
                      onClick={() => setSolutionSubTab(sub)}
                      className={`text-xs font-mono py-1 px-3 rounded-md transition-all cursor-pointer capitalize ${
                        solutionSubTab === sub
                          ? 'bg-mint/10 text-mint border border-mint/20'
                          : 'text-muted hover:text-white'
                      }`}
                    >
                      {sub === 'diff' ? 'Compare Solutions (Diff)' : 'AI Walkthrough'}
                    </button>
                  ))}
                </div>
              )}

              {/* Phase content area */}
              <div className="flex-1 overflow-y-auto p-6 flex flex-col min-h-0">
                {activeTab === 5 && solutionSubTab === 'diff' ? (
                  <div className="flex-1 flex flex-col gap-4 min-h-0">
                    {/* Complexity cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        { label: 'AI Complexity Analysis', items: [
                          { key: 'Time Complexity', val: getComplexityInfo().time },
                          { key: 'Space Complexity', val: getComplexityInfo().space },
                        ]},
                        { label: 'Your Execution Stats', items: [
                          {
                            key: 'Avg Run Time',
                            val: store.executionResults.length > 0
                              ? `${(store.executionResults.reduce((acc, r) => acc + (parseFloat(r.time) || 0), 0) / store.executionResults.length).toFixed(1)} ms`
                              : '—',
                          },
                          {
                            key: 'Test Cases',
                            val: store.executionResults.length > 0
                              ? store.executionResults.every(r => r.passed) ? '✅ All Passed' : '❌ Some Failed'
                              : 'Not run yet',
                          },
                        ]},
                      ].map(card => (
                        <div key={card.label} className="glass-card p-4 rounded-xl border border-white/8 flex flex-col gap-3">
                          <span className="text-xs text-muted font-mono uppercase tracking-wider">{card.label}</span>
                          <div className="flex gap-6">
                            {card.items.map(item => (
                              <div key={item.key}>
                                <div className="text-[10px] text-muted">{item.key}</div>
                                <div className="text-sm font-mono font-bold text-mint">{item.val}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    {/* Diff editor */}
                    <div className="flex-1 border border-white/8 rounded-xl overflow-hidden min-h-75">
                      <DiffEditor
                        height="100%"
                        original={store.code}
                        modified={extractCodeFromMarkdown(store.phases[5].content)}
                        language={store.language}
                        theme="vs-dark"
                        options={{
                          fontSize: 12,
                          minimap: { enabled: false },
                          renderSideBySide: true,
                          readOnly: true,
                          fontFamily: 'JetBrains Mono, monospace',
                          scrollBeyondLastLine: false,
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    {store.phases[activeTab]?.isStreaming && !store.phases[activeTab]?.content && (
                      <LoadingSkeleton variant="phase" />
                    )}
                    {store.phases[activeTab]?.content ? (
                      <StreamingText
                        content={store.phases[activeTab].content}
                        isStreaming={store.phases[activeTab]?.isStreaming}
                      />
                    ) : activeTab === store.currentPhase && !store.phases[activeTab]?.isStreaming && (
                      <div className="text-center py-16 text-muted">
                        <div className="w-12 h-12 rounded-xl bg-mint/5 border border-mint/10 flex items-center justify-center mx-auto mb-4">
                          <span className="font-mono text-mint text-lg">{activeTab + 1}</span>
                        </div>
                        <p className="text-sm">Click <span className="text-mint font-semibold">Next Phase</span> to begin</p>
                        <p className="text-xs text-muted mt-1">{PHASES[activeTab]}</p>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Execution results table */}
              <AnimatePresence>
                {store.executionResults.length > 0 && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-white/8 p-4 max-h-48 overflow-y-auto shrink-0"
                  >
                    <h4 className="font-syne font-bold text-white text-sm mb-3 flex items-center gap-2">
                      Execution Results
                      <span className={`text-xs font-mono px-1.5 rounded ${
                        store.executionResults.every(r => r.passed) ? 'text-mint bg-mint/8' : 'text-danger bg-danger/8'
                      }`}>
                        {store.executionResults.filter(r => r.passed).length}/{store.executionResults.length}
                      </span>
                    </h4>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs font-mono">
                        <thead>
                          <tr className="text-muted">
                            <th className="text-left pb-2">#</th>
                            <th className="text-left pb-2">Input</th>
                            <th className="text-left pb-2">Expected</th>
                            <th className="text-left pb-2">Got</th>
                            <th className="text-left pb-2">Status</th>
                            <th className="text-left pb-2">Time</th>
                          </tr>
                        </thead>
                        <tbody>
                          {store.executionResults.map((r, i) => (
                            <tr key={i} className="border-t border-white/4 hover:bg-white/2 transition-colors">
                              <td className="py-1.5">{r.testCase}</td>
                              <td className="py-1.5 max-w-20 truncate text-subtle">{r.input}</td>
                              <td className="py-1.5 max-w-20 truncate text-subtle">{r.expected}</td>
                              <td className="py-1.5 max-w-20 truncate text-subtle">{r.output}</td>
                              <td className="py-1.5">
                                <span className={r.passed ? 'text-mint' : r.passed === null ? 'text-amber' : 'text-danger'}>
                                  {r.passed ? '✅ Pass' : r.passed === null ? '⚠️ Mock' : '❌ Fail'}
                                </span>
                              </td>
                              <td className="py-1.5 text-muted">{r.time || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : (
            /* ── Empty / Welcome State ── */
            <div className="flex-1 flex items-center justify-center text-center px-8 relative overflow-hidden">
              <div className="absolute inset-0 bg-linear-to-br from-mint/5 via-transparent to-sky/5 opacity-60" />
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
                className="space-y-5 relative z-10 max-w-sm"
              >
                <div className="w-20 h-20 rounded-2xl bg-mint/10 border border-mint/20 flex items-center justify-center mx-auto shadow-[0_0_40px_rgba(110,231,183,0.12)]">
                  <span className="text-3xl font-mono text-mint">{'</>'}</span>
                </div>
                <div>
                  <h3 className="font-syne text-2xl font-bold text-white">Master Algorithms</h3>
                  <p className="text-muted text-sm mt-2 leading-relaxed">
                    Paste a coding problem, pick your language, and start a guided <span className="text-mint font-semibold">6-phase journey</span> to the optimal solution.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    { icon: <Lightbulb size={14} className="text-amber" />, label: 'AI Hints' },
                    { icon: <Play size={14} className="text-mint" />, label: 'Dry Run' },
                    { icon: <Trophy size={14} className="text-violet" />, label: 'Diff View' },
                  ].map(f => (
                    <div key={f.label} className="glass p-3 rounded-xl border border-white/5 hover:bg-white/5 transition-colors flex flex-col items-center gap-2">
                      {f.icon}
                      <span className="text-[10px] text-muted uppercase font-mono tracking-wider">{f.label}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-muted/50 font-mono">Paste problem on the left → Analyze Problem</p>
              </motion.div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
