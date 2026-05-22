import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Editor, { DiffEditor } from '@monaco-editor/react';
import { Play, Lightbulb, Plus, X, RefreshCw, Coins, AlertTriangle, ArrowLeft } from 'lucide-react';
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

export default function CodeQuest() {
  const navigate = useNavigate();
  const store = useCodeQuestStore();
  const [isStarted, setIsStarted] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [isMockBanner, setIsMockBanner] = useState(false);
  const [solutionSubTab, setSolutionSubTab] = useState('walkthrough');

  const extractCodeFromMarkdown = (markdown) => {
    if (!markdown) return '';
    const regex = /```(?:[a-zA-Z0-9+#-]+)?\n([\s\S]*?)\n```/g;
    const matches = [...markdown.matchAll(regex)];
    if (matches.length > 0) {
      return matches[matches.length - 1][1].trim();
    }
    return markdown.trim();
  };

  const getComplexityInfo = () => {
    const text = (store.phases[5]?.content || '') + '\n' + (store.phases[3]?.content || '');
    if (!text) return { time: 'O(N)', space: 'O(1)' };
    const timeRegex = /(?:Time Complexity|Time):\s*\*?\*?([^\n\r*`]+)/i;
    const spaceRegex = /(?:Space Complexity|Space):\s*\*?\*?([^\n\r*`]+)/i;
    const timeMatch = text.match(timeRegex);
    const spaceMatch = text.match(spaceRegex);
    return {
      time: timeMatch ? timeMatch[1].trim() : 'O(N)',
      space: spaceMatch ? spaceMatch[1].trim() : 'O(1)'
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

  const handleStart = async () => {
    if (!store.problem.statement.trim()) return toast.error('Please enter a problem statement');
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
    startPhase({ mode: 'codequest_hint', context: { problemStatement: store.problem.statement, currentPhase: store.currentPhase }, sessionId: store.sessionId });
    toast.success('Hint requested');
  };

  const handleExecute = async () => {
    if (!store.code.trim()) return toast.error('Write some code first');
    setIsRunning(true);
    try {
      const res = await codequestService.execute({
        code: store.code,
        language: store.language,
        testCases: store.testCases,
        sessionId: store.sessionId
      });
      store.setExecutionResults(res.data.results);
    } catch { toast.error('Execution failed'); }
    finally { setIsRunning(false); }
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* Top Bar */}
      <div className="flex items-center gap-4 px-6 py-3 border-b border-white/8 flex-shrink-0">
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
        {store.problem.difficulty && <Badge variant={store.problem.difficulty}>{store.problem.difficulty}</Badge>}
        <div className="ml-auto flex items-center gap-2">
          {store.hintTokensUsed > 0 && (
            <span className="flex items-center gap-1 text-xs text-muted font-mono"><Coins size={12} /> {store.hintTokensUsed} hints used</span>
          )}
          <button onClick={store.reset} className="btn btn-ghost text-xs px-3 py-1.5"><RefreshCw size={13} /> New Problem</button>
        </div>
      </div>

      {isMockBanner && (
        <div className="px-6 py-2 bg-amber/10 border-b border-amber/20 flex items-center gap-2 text-amber text-xs">
          <AlertTriangle size={14} /> Running in demo mode — Connect OpenAI API for real AI responses.
        </div>
      )}

      {/* Step progress */}
      {isStarted && (
        <div className="px-6 py-4 border-b border-white/8 flex-shrink-0">
          <StepProgress steps={PHASES} currentStep={store.currentPhase} accentColor={MODE.accent} />
        </div>
      )}

      {/* Main split pane */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Editor */}
        <div className="w-full md:w-[45%] flex flex-col border-r border-white/8">
          <div className="p-4 border-b border-white/8 flex items-center gap-3 flex-shrink-0">
            <select
              value={store.language}
              onChange={e => store.setLanguage(e.target.value)}
              className="input-base text-xs py-1.5 w-auto"
            >
              {LANGUAGES.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
            <select value={store.problem.difficulty} onChange={e => store.setProblem({ difficulty: e.target.value })} className="input-base text-xs py-1.5 w-auto">
              {DIFFICULTIES.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
            </select>
          </div>

          {!isStarted && (
            <div className="p-4 border-b border-white/8 flex-shrink-0">
              <textarea
                placeholder="Paste problem statement or LeetCode URL..."
                value={store.problem.statement}
                onChange={e => store.setProblem({ statement: e.target.value })}
                className="input-base text-xs resize-none"
                rows={4}
              />
            </div>
          )}

          <div className="flex-1 overflow-hidden">
            <Editor
              height="100%"
              language={store.language === 'cpp' ? 'cpp' : store.language}
              value={store.code}
              onChange={v => store.setCode(v || '')}
              theme="vs-dark"
              options={{ fontSize: 13, minimap: { enabled: false }, padding: { top: 12 }, fontFamily: 'JetBrains Mono, monospace', lineNumbers: 'on', scrollBeyondLastLine: false }}
            />
          </div>

          {/* Test cases */}
          <div className="p-4 border-t border-white/8 max-h-44 overflow-y-auto flex-shrink-0">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-muted font-mono">Test Cases</span>
              <button onClick={() => store.setTestCases([...store.testCases, { input: '', expectedOutput: '' }])} className="text-mint text-xs flex items-center gap-1 hover:underline">
                <Plus size={12} /> Add
              </button>
            </div>
            {store.testCases.map((tc, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <input placeholder="Input" value={tc.input} onChange={e => { const t = [...store.testCases]; t[i].input = e.target.value; store.setTestCases(t); }} className="input-base text-xs py-1" />
                <input placeholder="Expected" value={tc.expectedOutput} onChange={e => { const t = [...store.testCases]; t[i].expectedOutput = e.target.value; store.setTestCases(t); }} className="input-base text-xs py-1" />
                {store.testCases.length > 1 && <button onClick={() => store.setTestCases(store.testCases.filter((_, j) => j !== i))}><X size={14} className="text-muted hover:text-danger" /></button>}
              </div>
            ))}
          </div>

          {/* Action buttons */}
          <div className="p-4 border-t border-white/8 flex gap-2 flex-shrink-0">
            {!isStarted ? (
              <button onClick={handleStart} className="btn btn-primary flex-1 justify-center text-sm">
                <Play size={15} /> Analyze Problem
              </button>
            ) : (
              <>
                {store.currentPhase < 6 && !store.phases[store.currentPhase]?.isStreaming && (
                  <button onClick={handleNextPhase} className="btn btn-primary flex-1 justify-center text-sm">
                    Next Phase
                  </button>
                )}
                {store.currentPhase >= 6 && (
                  <button onClick={handleExecute} disabled={isRunning} className="btn btn-primary flex-1 justify-center text-sm">
                    <Play size={15} /> {isRunning ? 'Running...' : 'Run Code'}
                  </button>
                )}
                <button onClick={handleHint} className="btn btn-ghost text-sm"><Lightbulb size={15} /> Hint</button>
              </>
            )}
          </div>
        </div>

        {/* Right: Phase tabs */}
        <div className="hidden md:flex flex-col flex-1 overflow-hidden">
          {isStarted ? (
            <>
              {/* Phase tabs */}
              <div className="flex gap-1 p-3 border-b border-white/8 overflow-x-auto flex-shrink-0">
                {PHASES.map((label, idx) => (
                  <button
                    key={idx}
                    disabled={idx > store.currentPhase && !store.phases[idx]?.isComplete}
                    onClick={() => idx <= store.currentPhase && setActiveTab(idx)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap transition-all ${
                      activeTab === idx ? 'bg-mint/15 text-mint border border-mint/30' :
                      store.phases[idx]?.isComplete ? 'text-subtle hover:text-white' : 'text-muted opacity-50 cursor-not-allowed'
                    }`}
                  >
                    {idx + 1}. {label}
                  </button>
                ))}
              </div>

              {/* Phase content */}
              <div className="flex-1 flex flex-col overflow-hidden">
                {activeTab === 5 && store.phases[5]?.content && (
                  <div className="flex border-b border-white/8 px-6 py-2 gap-4 bg-black/10 flex-shrink-0">
                    <button
                      onClick={() => setSolutionSubTab('walkthrough')}
                      className={`text-xs font-mono py-1 px-3 rounded-md transition-all cursor-pointer ${
                        solutionSubTab === 'walkthrough'
                          ? 'bg-mint/10 text-mint border border-mint/20'
                          : 'text-muted hover:text-white'
                      }`}
                    >
                      AI Walkthrough
                    </button>
                    <button
                      onClick={() => setSolutionSubTab('diff')}
                      className={`text-xs font-mono py-1 px-3 rounded-md transition-all cursor-pointer ${
                        solutionSubTab === 'diff'
                          ? 'bg-mint/10 text-mint border border-mint/20'
                          : 'text-muted hover:text-white'
                      }`}
                    >
                      Compare Solutions (Diff)
                    </button>
                  </div>
                )}

                <div className="flex-1 overflow-y-auto p-6 flex flex-col min-h-0">
                  {activeTab === 5 && solutionSubTab === 'diff' ? (
                    <div className="flex-1 flex flex-col gap-4 min-h-0">
                      {/* Complexity Cards */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="glass-card p-4 rounded-xl border border-white/8 flex flex-col justify-between">
                          <span className="text-xs text-muted font-mono uppercase tracking-wider">AI Complexity Analysis</span>
                          <div className="mt-2 flex gap-4">
                            <div>
                              <div className="text-[10px] text-muted">Time Complexity</div>
                              <div className="text-sm font-mono font-bold text-mint">{getComplexityInfo().time}</div>
                            </div>
                            <div>
                              <div className="text-[10px] text-muted">Space Complexity</div>
                              <div className="text-sm font-mono font-bold text-mint">{getComplexityInfo().space}</div>
                            </div>
                          </div>
                        </div>

                        <div className="glass-card p-4 rounded-xl border border-white/8 flex flex-col justify-between">
                          <span className="text-xs text-muted font-mono uppercase tracking-wider">Your Execution Stats</span>
                          <div className="mt-2 flex gap-4">
                            <div>
                              <div className="text-[10px] text-muted">Avg Run Time</div>
                              <div className="text-sm font-mono font-bold text-white">
                                {store.executionResults.length > 0 
                                  ? `${(store.executionResults.reduce((acc, r) => acc + (parseFloat(r.time) || 0), 0) / store.executionResults.length).toFixed(1)} ms`
                                  : '—'}
                              </div>
                            </div>
                            <div>
                              <div className="text-[10px] text-muted">Test Cases</div>
                              <div className="text-sm font-mono font-bold">
                                {store.executionResults.length > 0 ? (
                                  store.executionResults.every(r => r.passed) ? (
                                    <span className="text-mint">Passed ✅</span>
                                  ) : (
                                    <span className="text-danger">Failed ❌</span>
                                  )
                                ) : (
                                  <span className="text-muted">Not Run yet</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Side-by-Side Diff */}
                      <div className="flex-1 border border-white/8 rounded-xl overflow-hidden min-h-[300px]">
                        <DiffEditor
                          height="100%"
                          original={store.code}
                          modified={extractCodeFromMarkdown(store.phases[5].content)}
                          language={store.language === 'cpp' ? 'cpp' : store.language}
                          theme="vs-dark"
                          options={{
                            fontSize: 12,
                            minimap: { enabled: false },
                            renderSideBySide: true,
                            readOnly: true,
                            fontFamily: 'JetBrains Mono, monospace',
                            scrollBeyondLastLine: false,
                            originalEditable: false,
                            domReadOnly: true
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
                          <p>Click "Next Phase" to start Phase {activeTab + 1}: {PHASES[activeTab]}</p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Execution results */}
              {store.executionResults.length > 0 && (
                <div className="border-t border-white/8 p-4 max-h-48 overflow-y-auto flex-shrink-0">
                  <h4 className="font-syne font-bold text-white text-sm mb-3">Execution Results</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs font-mono">
                      <thead><tr className="text-muted">
                        <th className="text-left pb-2">#</th><th className="text-left pb-2">Input</th>
                        <th className="text-left pb-2">Expected</th><th className="text-left pb-2">Got</th>
                        <th className="text-left pb-2">Status</th><th className="text-left pb-2">Time</th>
                      </tr></thead>
                      <tbody>
                        {store.executionResults.map((r, i) => (
                          <tr key={i} className="border-t border-white/4">
                            <td className="py-1.5">{r.testCase}</td>
                            <td className="py-1.5 max-w-20 truncate">{r.input}</td>
                            <td className="py-1.5 max-w-20 truncate">{r.expected}</td>
                            <td className="py-1.5 max-w-20 truncate">{r.output}</td>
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
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-center px-8">
              <div className="space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-mint/10 border border-mint/20 flex items-center justify-center mx-auto">
                  <span className="text-2xl">{'</>'}</span>
                </div>
                <h3 className="font-syne text-xl font-bold text-white">CodeQuest</h3>
                <p className="text-muted text-sm max-w-xs">Enter your problem on the left and click "Analyze Problem" to start the 6-phase guided journey.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
