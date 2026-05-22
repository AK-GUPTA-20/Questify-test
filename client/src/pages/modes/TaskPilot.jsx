import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckSquare, ChevronDown, ChevronUp, Copy, AlertTriangle, HelpCircle, ChevronRight, Loader2, ArrowLeft } from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Confetti from 'react-confetti';
import GlassCard from '../../components/ui/GlassCard.jsx';
import Badge from '../../components/ui/Badge.jsx';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton.jsx';
import StreamingText from '../../components/ui/StreamingText.jsx';
import { useTaskPilotStore } from '../../store/taskpilotStore.js';
import { useStreaming } from '../../hooks/useStreaming.js';
import { taskpilotService } from '../../services/taskpilotService.js';
import { exportTaskChecklist } from '../../utils/markdownExporter.js';
import { MODES, CATEGORY_MAP } from '../../utils/constants.js';
import toast from 'react-hot-toast';
import PomodoroTimer from '../../components/ui/PomodoroTimer.jsx';

const MODE = MODES.taskpilot;
const URGENCY_OPTIONS = [
  { value: 'today', label: '🔴 Today', color: '#F87171' },
  { value: 'this_week', label: '🟡 This Week', color: '#F59E0B' },
  { value: 'no_rush', label: '🟢 No Rush', color: '#6EE7B7' },
];

function StepCard({ step, onCycle, onBreakdown, onExplain, index }) {
  const [expanded, setExpanded] = useState(false);
  const [explanation, setExplanation] = useState('');
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: step.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  const STATUS_STYLES = {
    pending: 'border-white/8',
    in_progress: 'border-sky/40 shadow-sky/10',
    done: 'border-mint/20 opacity-70',
  };

  const STATUS_ICONS = {
    pending: <div className="w-5 h-5 rounded-full border-2 border-white/20 hover:border-white/40 transition-colors" />,
    in_progress: <div className="w-5 h-5 rounded-full border-2 border-sky bg-sky/20 flex items-center justify-center relative"><div className="absolute inset-0 rounded-full border-2 border-sky animate-ping opacity-30" /><div className="w-2 h-2 rounded-full bg-sky" /></div>,
    done: <div className="w-5 h-5 rounded-full bg-mint border-2 border-mint flex items-center justify-center shadow-[0_0_10px_rgba(110,231,183,0.3)]"><svg viewBox="0 0 12 12" fill="none" className="w-3 h-3"><path d="M2 6l3 3 5-5" stroke="#080C14" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></div>,
  };

  return (
    <motion.div ref={setNodeRef} style={style} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`glass rounded-2xl border transition-all duration-200 ${STATUS_STYLES[step.status]}`}>
      <div className="flex items-start gap-3 p-4">
        <div {...attributes} {...listeners} className="cursor-grab mt-0.5 shrink-0">
          <div className="grid grid-cols-2 gap-0.5">{[...Array(6)].map((_, i) => <div key={i} className="w-1 h-1 rounded-full bg-white/20" />)}</div>
        </div>
        <button onClick={() => onCycle(step.id)} className="mt-0.5 shrink-0">{STATUS_ICONS[step.status]}</button>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className={`font-syne font-bold text-sm ${step.status === 'done' ? 'line-through text-muted' : 'text-white'}`}>{step.title}</h4>
            <span className="text-xs text-muted font-mono whitespace-nowrap shrink-0">~{step.estimatedTime}</span>
          </div>
          <button onClick={() => setExpanded(p => !p)} className="flex items-center gap-1 text-xs text-muted hover:text-white mt-1">
            {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />} details
          </button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="px-4 pb-4 pl-14 space-y-3">
              <p className="text-sm text-subtle leading-relaxed">{step.description}</p>
              {step.tip && <p className="text-xs text-violet italic">💡 {step.tip}</p>}
              {step.tools?.length > 0 && (
                <div className="flex flex-wrap gap-1">{step.tools.map(t => <Badge key={t} variant="taskpilot">{t}</Badge>)}</div>
              )}
              {step.resources?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {step.resources.map((r, i) => (
                    <a key={i} href={r.url} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-sky hover:underline flex items-center gap-1">
                      <ChevronRight size={10} />{r.label}
                    </a>
                  ))}
                </div>
              )}
              {step.subSteps?.length > 0 && (
                <ul className="space-y-1">{step.subSteps.map((ss, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-subtle">
                    <div className="w-1.5 h-1.5 rounded-full bg-violet/60 mt-1.5 shrink-0" />{ss.title}
                  </li>
                ))}</ul>
              )}
              <div className="flex gap-2">
                <button onClick={() => onBreakdown(step.id)} className="btn btn-ghost text-xs py-1 px-2">Break it down</button>
                <button onClick={() => { onExplain(step.id, (text) => setExplanation(text)); }} className="btn btn-ghost text-xs py-1 px-2">
                  <HelpCircle size={12} /> I'm stuck
                </button>
              </div>
              {explanation && (
                <div className="glass p-3 rounded-xl text-xs text-subtle leading-relaxed">
                  <StreamingText content={explanation} />
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function TaskPilot() {
  const navigate = useNavigate();
  const store = useTaskPilotStore();
  const [rawOutput, setRawOutput] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [explanations, setExplanations] = useState({});

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const { joinSession, startPhase } = useStreaming({
    onToken: (text) => { setRawOutput(p => p + text); store.appendOutput(text); },
    onPhaseComplete: async () => {
      store.setStreaming(false);
      const fullText = store.rawOutput + rawOutput;
      try {
        const jsonMatch = fullText.match(/{[\s\S]*}/);
        if (jsonMatch) {
          const plan = JSON.parse(jsonMatch[0]);
          store.setPlan(plan);
          if (store.sessionId) {
            await taskpilotService.savePlanData({ sessionId: store.sessionId, planData: plan });
          }
        }
      } catch (e) { console.error('Parse error', e); }
    },
    onError: (msg) => { toast.error(msg); store.setStreaming(false); },
    onDemoMode: () => store.setDemoMode(true),
  });

  const handleGenerate = async () => {
    if (!store.inputs.goal.trim()) return toast.error('Enter a goal');
    store.setLoading(true);
    store.setStreaming(true);
    store.reset();
    setRawOutput('');
    try {
      const res = await taskpilotService.createPlan(store.inputs);
      store.setSessionId(res.data.sessionId);
      joinSession(res.data.sessionId);
      startPhase({ mode: 'taskpilot', phase: 'plan', context: store.inputs, sessionId: res.data.sessionId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate plan');
      store.setStreaming(false);
    } finally { store.setLoading(false); }
  };

  const handleCycleStep = async (stepId) => {
    const step = store.plan?.steps.find(s => s.id === stepId);
    if (!step) return;
    const cycle = ['pending', 'in_progress', 'done'];
    const newStatus = cycle[(cycle.indexOf(step.status) + 1) % 3];
    store.updateStep(stepId, {
      status: newStatus,
      completedAt: newStatus === 'done' ? new Date().toISOString() : undefined,
    });
    // Single in_progress enforcement
    if (newStatus === 'in_progress' && store.plan) {
      store.plan.steps.forEach(s => {
        if (s.id !== stepId && s.status === 'in_progress') store.updateStep(s.id, { status: 'pending' });
      });
    }
    if (store.sessionId) taskpilotService.toggleStep(store.sessionId, stepId, newStatus).catch(() => {});
    if (store.progressPercent === 100) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);
    }
  };

  const handleBreakdown = async (stepId) => {
    if (!store.sessionId) return;
    try {
      await taskpilotService.breakdownStep(stepId, store.sessionId);
      startPhase({ mode: 'taskpilot_breakdown', context: {
        stepTitle: store.plan?.steps.find(s => s.id === stepId)?.title, goal: store.inputs.goal,
      }, sessionId: store.sessionId });
    } catch { toast.error('Failed to break down step'); }
  };

  const handleExplain = (stepId, callback) => {
    const step = store.plan?.steps.find(s => s.id === stepId);
    if (!step) return;
    startPhase({ mode: 'taskpilot_explain', context: { stepTitle: step.title, stepDescription: step.description, goal: store.inputs.goal }, sessionId: store.sessionId });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!store.plan || active.id === over?.id) return;
    const oldIdx = store.plan.steps.findIndex(s => s.id === active.id);
    const newIdx = store.plan.steps.findIndex(s => s.id === over.id);
    store.reorderSteps(arrayMove(store.plan.steps, oldIdx, newIdx));
  };

  const plan = store.plan;
  const category = plan ? CATEGORY_MAP[plan.category] : null;

  return (
    <div className={`p-6 mx-auto space-y-6 ${plan ? 'max-w-5xl' : 'max-w-3xl'}`}>
      {showConfetti && <Confetti recycle={false} numberOfPieces={300} colors={['#C084FC', '#6EE7B7', '#F59E0B', '#60A5FA']} />}

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <motion.button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono border glass hover:bg-white/5 cursor-pointer mb-4"
            style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
            whileHover={{ x: -2, color: 'var(--text-primary)', borderColor: 'var(--accent-taskpilot)', boxShadow: '0 0 10px var(--glow-taskpilot)' }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft size={12} /> Back
          </motion.button>
          <h1 className="font-syne text-4xl font-black text-white flex items-center gap-3">
            TaskPilot <span className="gradient-text-violet">Planner</span>
            <div className="px-2 py-0.5 rounded-md bg-violet/10 border border-violet/20 text-[10px] text-violet font-mono tracking-widest uppercase">Pro</div>
          </h1>
          <p className="text-muted text-sm mt-2 max-w-xl flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-violet animate-pulse" />
            Intelligent task breakdown and execution. Turn overwhelming goals into actionable steps.
          </p>
        </div>
      </motion.div>

      {store.isDemoMode && (
        <div className="p-3 rounded-xl bg-amber/10 border border-amber/20 flex items-center gap-2 text-amber text-xs">
          <AlertTriangle size={14} /> Demo mode — Connect OpenAI for real task planning.
        </div>
      )}

      {/* Input */}
      <GlassCard accentColor={MODE.accent}>
        <div className="space-y-4">
          <textarea
            placeholder="What do you want to accomplish? e.g. Deploy my MERN app to the internet for the first time"
            value={store.inputs.goal}
            onChange={e => store.setInputs({ goal: e.target.value })}
            className="input-base resize-none text-sm"
            rows={3}
          />
          <div>
            <label className="text-xs text-muted mb-2 block">Urgency</label>
            <div className="flex gap-2">
              {URGENCY_OPTIONS.map(opt => (
                <button key={opt.value} onClick={() => store.setInputs({ urgency: opt.value })}
                  className={`flex-1 py-2 rounded-xl text-xs font-mono transition-all border ${
                    store.inputs.urgency === opt.value ? 'bg-violet/10 text-violet border-violet/30' : 'glass text-muted border-white/8'
                  }`}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
          <button onClick={handleGenerate} disabled={store.isLoading || store.isStreaming} className="btn btn-primary w-full justify-center">
            {store.isStreaming ? <><Loader2 size={15} className="animate-spin" /> Generating...</> : 'Generate Action Plan'}
          </button>
        </div>
      </GlassCard>

      {store.isStreaming && !plan && <LoadingSkeleton variant="phase" />}

      {plan && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-6">
            {/* Plan overview */}
            <GlassCard accentColor={MODE.accent}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-syne font-bold text-white text-lg">{plan.title}</h2>
                  <div className="flex items-center gap-2 mt-2">
                    {category && <Badge variant="taskpilot" style={{ color: category.color, borderColor: `${category.color}33` }}>{category.emoji} {category.label}</Badge>}
                    {plan.difficulty && <Badge variant={plan.difficulty === 'easy' ? 'easy' : plan.difficulty === 'challenging' ? 'hard' : 'medium'}>{plan.difficulty}</Badge>}
                  </div>
                  <p className="text-xs text-muted mt-2 font-mono">Est. {plan.totalEstimatedTime}</p>
                </div>
                {/* Circular progress */}
                <div className="relative w-16 h-16 shrink-0">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                    <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
                    <circle cx="32" cy="32" r="26" fill="none" stroke="#C084FC" strokeWidth="6"
                      strokeDasharray={`${2 * Math.PI * 26}`}
                      strokeDashoffset={`${2 * Math.PI * 26 * (1 - store.progressPercent / 100)}`}
                      strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.5s ease' }} />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center"><span className="font-mono text-xs font-bold text-white">{store.progressPercent}%</span></div>
                </div>
              </div>

              {plan.warnings?.length > 0 && (
                <div className="mt-4 space-y-1">
                  {plan.warnings.map((w, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-amber">
                      <AlertTriangle size={12} className="mt-0.5 shrink-0" />{w}
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>

            {/* Steps checklist */}
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={plan.steps.map(s => s.id)} strategy={verticalListSortingStrategy}>
                <div className="space-y-3">
                  {plan.steps.map((step, i) => (
                    <StepCard key={step.id} step={step} index={i}
                      onCycle={handleCycleStep}
                      onBreakdown={handleBreakdown}
                      onExplain={handleExplain}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>

            {/* Progress bar + export */}
            <div className="sticky bottom-20 md:bottom-4 z-10">
              <GlassCard className="p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-muted font-mono">{plan.steps.filter(s => s.status === 'done').length} of {plan.steps.length} done</span>
                  <button onClick={() => exportTaskChecklist(plan.title, plan.steps)} className="text-xs text-muted hover:text-white flex items-center gap-1">
                    <Copy size={12} /> Copy as Markdown
                  </button>
                </div>
                <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${store.progressPercent}%`, backgroundColor: MODE.accent }} />
                </div>
              </GlassCard>
            </div>
          </div>

          <div className="lg:col-span-1 lg:sticky lg:top-24 space-y-4">
            <GlassCard accentColor={MODE.accent} className="p-5 flex flex-col items-center">
              <h3 className="font-syne font-bold text-white mb-2 text-sm">Focus Session</h3>
              <p className="text-xs text-muted text-center mb-4">
                Use the Pomodoro Timer to focus on your active task. Complete a block to earn +15 XP!
              </p>

              <PomodoroTimer
                accent="taskpilot"
                onComplete={async () => {
                  const activeStep = plan.steps.find(s => s.status === 'in_progress') || plan.steps.find(s => s.status === 'pending');
                  if (!activeStep) {
                    toast.error('No tasks available to track');
                    return;
                  }

                  try {
                    await taskpilotService.logPomodoro(store.sessionId, activeStep.id);
                    toast.success('Pomodoro session logged! +15 XP awarded! ⚡');
                  } catch (err) {
                    toast.error('Failed to log Pomodoro session');
                  }
                }}
              />
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
