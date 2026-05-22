import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronDown, Code2, Plane, BookOpen, CheckSquare, Zap, Shield, Wifi, BarChart2, Star, History, Play } from 'lucide-react';
import ThemeToggle from '../components/ui/ThemeToggle';

/* ─── Data ─────────────────────────────────────────────────────────────── */
const MODES = [
  {
    key: 'codequest',
    label: 'CodeQuest',
    icon: Code2,
    tagline: 'DSA & coding problems',
    desc: 'Paste your code or problem. Get guided through understanding → brute force → optimize → solution. No answer dumping.',
    accent: '--accent-codequest',
    glow: '--glow-codequest',
    preview: ['Understand the problem', 'Brute force approach', 'Optimal solution', 'Complexity analysis'],
  },
  {
    key: 'tripflow',
    label: 'TripFlow',
    icon: Plane,
    tagline: 'Smart travel planning',
    desc: 'Enter your source, destination, budget and preferences. Get 3 route options, budget breakdown, stops and packing list.',
    accent: '--accent-tripflow',
    glow: '--glow-tripflow',
    preview: ['Route comparison', 'Budget breakdown', 'Stop suggestions', 'Weather advisory'],
  },
  {
    key: 'learnsprint',
    label: 'LearnSprint',
    icon: BookOpen,
    tagline: 'Rapid learning roadmaps',
    desc: 'Pick a topic and time slot. Get a structured roadmap with curated YouTube videos, key terms, and a quiz.',
    accent: '--accent-learnsprint',
    glow: '--glow-learnsprint',
    preview: ['Learning roadmap', 'Curated videos', 'Key concept quiz', 'Flashcard review'],
  },
  {
    key: 'taskpilot',
    label: 'TaskPilot',
    icon: CheckSquare,
    tagline: 'Goal to step-by-step plan',
    desc: 'Describe your goal. Get a detailed action plan with steps, tools, resources, and built-in Pomodoro timers.',
    accent: '--accent-taskpilot',
    glow: '--glow-taskpilot',
    preview: ['Step-by-step plan', 'Tool suggestions', 'Resource links', 'Pomodoro timers'],
  },
];

const STEPS = [
  { num: '01', title: 'Choose your mode', desc: 'Four specialized AI modes for code, travel, learning, and tasks.' },
  { num: '02', title: 'Enter your prompt', desc: 'Describe your goal in plain language — no special syntax needed.' },
  { num: '03', title: 'Follow the AI path', desc: 'Phase-by-phase guidance streams in real time. You learn, not just copy.' },
];

const STATS = [
  { value: 10000, suffix: '+', label: 'Sessions Logged' },
  { value: 4, suffix: '', label: 'AI Modes' },
  { value: 3, suffix: ' APIs', label: 'Real Integrations' },
  { value: 100, suffix: '%', label: 'Free to Start' },
];

/* ─── Sub-components ───────────────────────────────────────────────────── */
function Blob({ style }) {
  return (
    <div className="blob pointer-events-none" style={style} />
  );
}

function WordReveal({ text, className, style }) {
  const words = text.split(' ');
  return (
    <span className={className} style={style}>
      {words.map((word, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 40, rotateX: -20 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ delay: 0.3 + i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          style={{ display: 'inline-block', marginRight: '0.25em', transformOrigin: 'bottom' }}
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
}

function StepItem({ step, i }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });
  return (
    <div className="flex md:flex-col items-center md:items-center flex-1 gap-4 md:gap-2">
      <motion.div
        ref={ref}
        className="relative flex-shrink-0"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={inView ? { scale: 1, opacity: 1 } : {}}
        transition={{ delay: i * 0.2, type: 'spring', stiffness: 300, damping: 20 }}
      >
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ border: '2px solid var(--accent-codequest)', background: 'var(--glow-codequest)' }}
        >
          <span className="font-syne font-black text-lg" style={{ color: 'var(--accent-codequest)' }}>
            {step.num}
          </span>
        </div>
      </motion.div>
      <motion.div
        className="flex-1 md:text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: i * 0.2 + 0.15, duration: 0.5 }}
      >
        <h3 className="font-syne font-bold text-base mb-1" style={{ color: 'var(--text-primary)' }}>
          {step.title}
        </h3>
        <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)', maxWidth: 200 }}>
          {step.desc}
        </p>
      </motion.div>
      {i < STEPS.length - 1 && (
        <div
          className="hidden md:block flex-shrink-0 mx-4"
          style={{ height: 2, width: 60, background: 'var(--border-strong)', borderRadius: 2 }}
        />
      )}
    </div>
  );
}

function StepTimeline() {
  return (
    <div className="flex flex-col md:flex-row items-start md:items-center gap-0 relative">
      {STEPS.map((step, i) => <StepItem key={i} step={step} i={i} />)}
    </div>
  );
}

/* ─── Main Component ────────────────────────────────────────────────────── */
export default function Landing() {
  const [activeMode, setActiveMode] = useState(0);
  const statsRef = useRef(null);
  const statsInView = useInView(statsRef, { once: true });

  const mode = MODES[activeMode];
  const ModeIcon = mode.icon;

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: 'var(--bg-base)' }}>

      {/* ── NAVBAR ─────────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center px-6 md:px-12 h-16"
        style={{ background: 'rgba(8,12,20,0.8)', backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="flex items-center gap-2 mr-auto">
          <motion.div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'var(--glow-codequest)', border: '1px solid var(--accent-codequest)' }}
            whileHover={{ rotate: 180 }} transition={{ duration: 0.4 }}
          >
            <Zap size={15} style={{ color: 'var(--accent-codequest)' }} />
          </motion.div>
          <span className="font-syne font-black text-lg" style={{ color: 'var(--text-primary)' }}>
            Questify<span style={{ color: 'var(--accent-codequest)' }}>AI</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link to="/login" className="btn btn-ghost text-sm">Sign in</Link>
          <Link to="/register" className="btn btn-primary text-sm">
            Get started <ArrowRight size={13} />
          </Link>
        </div>
      </nav>

      {/* ── HERO ────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center pt-16 px-6 overflow-hidden">
        {/* Blobs */}
        <Blob style={{ width: 700, height: 700, top: '-10%', left: '-15%', background: 'radial-gradient(circle, var(--accent-codequest), transparent 70%)' }} />
        <Blob style={{ width: 500, height: 500, bottom: '-5%', right: '-10%', background: 'radial-gradient(circle, var(--accent-tripflow), transparent 70%)' }} />

        <div className="relative z-10 max-w-6xl mx-auto w-full grid md:grid-cols-2 gap-12 items-center">
          {/* Left: text */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-8 text-xs font-mono"
              style={{ background: 'var(--glow-codequest)', border: '1px solid var(--accent-codequest)', color: 'var(--accent-codequest)' }}
            >
              <Zap size={11} /> AI-Powered Guided Learning — Free to Start
            </motion.div>

            <h1 className="font-syne font-black leading-none mb-6" style={{ fontSize: 'clamp(3rem, 7vw, 5.5rem)' }}>
              <WordReveal text="One Prompt." className="block" style={{ color: 'var(--text-primary)' }} />
              <WordReveal text="Many Paths." className="block" style={{ color: 'var(--accent-codequest)' }} />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.5 }}
              className="text-lg leading-relaxed mb-10 max-w-md"
              style={{ color: 'var(--text-secondary)' }}
            >
              Step-by-step AI guidance for code, travel, learning, and tasks.
              <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}> Never the answer — always the path.</span>
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.85, duration: 0.5 }}
              className="flex items-center gap-4 flex-wrap"
            >
              <Link to="/register" className="btn btn-primary text-base px-8 py-3.5">
                Start for free <ArrowRight size={16} />
              </Link>
              <a href="#how" className="btn btn-ghost text-base px-8 py-3.5">
                How it works <ChevronDown size={16} />
              </a>
            </motion.div>
          </div>

          {/* Right: floating mode cards */}
          <div className="hidden md:grid grid-cols-2 gap-4">
            {MODES.map((m, i) => {
              const Icon = m.icon;
              const floatY = [12, 8, 15, 10][i];
              const delay  = [0, 0.5, 1, 1.5][i];
              return (
                <motion.div
                  key={m.key}
                  className="glass rounded-2xl p-5 cursor-pointer"
                  style={{
                    borderColor: `var(${m.accent})33`,
                    border: `1px solid var(${m.accent})33`,
                    background: 'var(--bg-card)',
                    transformStyle: 'preserve-3d',
                    transform: 'perspective(800px) rotateY(-4deg) rotateX(2deg)',
                  }}
                  animate={{ y: [0, -floatY, 0], rotate: [0, 0.5, 0] }}
                  transition={{ duration: 4 + i * 0.5, repeat: Infinity, ease: 'easeInOut', delay }}
                  whileHover={{ rotateY: 0, rotateX: 0, scale: 1.04, boxShadow: `0 12px 40px var(${m.glow})` }}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition2={{ delay: 0.2 + i * 0.1, duration: 0.6 }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                    style={{ background: `var(${m.glow})` }}>
                    <Icon size={20} style={{ color: `var(${m.accent})` }} />
                  </div>
                  <div className="font-syne font-bold text-sm mb-1" style={{ color: 'var(--text-primary)' }}>{m.label}</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{m.tagline}</div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <motion.div className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }} transition={{ duration: 2, repeat: Infinity }}>
          <ChevronDown size={22} style={{ color: 'var(--text-muted)' }} />
        </motion.div>
      </section>

      {/* ── HOW IT WORKS ────────────────────────────────────────────────── */}
      <section id="how" className="py-24 px-6 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-16"
        >
          <h2 className="font-syne font-black text-4xl mb-3" style={{ color: 'var(--text-primary)' }}>
            Three steps. Zero confusion.
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>The path from stuck to shipped.</p>
        </motion.div>
        <StepTimeline />
      </section>

      {/* ── STATS BAR ───────────────────────────────────────────────────── */}
      <section ref={statsRef} className="py-16 px-6" style={{ background: 'var(--bg-surface)', borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)' }}>
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((stat, i) => (
            <motion.div
              key={i}
              className="text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={statsInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.1, duration: 0.5 }}
            >
              <div className="font-black font-mono text-3xl mb-1" style={{ color: 'var(--accent-codequest)', fontFamily: "'JetBrains Mono', monospace" }}>
                {statsInView ? `${stat.value.toLocaleString()}${stat.suffix}` : '0'}
              </div>
              <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── MODE SHOWCASE ────────────────────────────────────────────────── */}
      <section className="py-24 px-6 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-syne font-black text-4xl mb-3" style={{ color: 'var(--text-primary)' }}>
            Four modes. One mission.
          </h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Guided AI for every kind of goal.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-[240px_1fr] gap-4 items-start">
          {/* Tab list */}
          <div className="flex md:flex-col gap-2">
            {MODES.map((m, i) => {
              const Icon = m.icon;
              const isActive = i === activeMode;
              return (
                <motion.button
                  key={m.key}
                  onClick={() => setActiveMode(i)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-left w-full cursor-pointer relative overflow-hidden"
                  style={{
                    background: isActive ? `var(${m.glow})` : 'transparent',
                    border: `1px solid ${isActive ? `var(${m.accent})44` : 'transparent'}`,
                    color: isActive ? `var(${m.accent})` : 'var(--text-secondary)',
                  }}
                  whileHover={{ background: `var(${m.glow})` }}
                  whileTap={{ scale: 0.97 }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="mode-tab-indicator"
                      className="absolute left-0 top-0 bottom-0 w-0.5 rounded-r"
                      style={{ background: `var(${m.accent})` }}
                    />
                  )}
                  <Icon size={16} />
                  <span className="font-syne font-semibold text-sm">{m.label}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Mode preview panel */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeMode}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="glass rounded-2xl p-8"
              style={{ border: `1px solid var(${mode.accent})22` }}
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                  style={{ background: `var(${mode.glow})` }}>
                  <ModeIcon size={24} style={{ color: `var(${mode.accent})` }} />
                </div>
                <div>
                  <h3 className="font-syne font-black text-xl" style={{ color: 'var(--text-primary)' }}>
                    {mode.label}
                  </h3>
                  <p className="text-sm" style={{ color: `var(${mode.accent})` }}>{mode.tagline}</p>
                </div>
              </div>

              <p className="text-sm leading-relaxed mb-8" style={{ color: 'var(--text-secondary)' }}>
                {mode.desc}
              </p>

              <div className="grid grid-cols-2 gap-3 mb-8">
                {mode.preview.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl"
                    style={{ background: `var(${mode.glow})`, border: `1px solid var(${mode.accent})22` }}
                  >
                    <div className="w-1.5 h-1.5 rounded-full" style={{ background: `var(${mode.accent})` }} />
                    <span className="text-xs font-medium" style={{ color: `var(${mode.accent})` }}>{item}</span>
                  </motion.div>
                ))}
              </div>

              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold"
                style={{ background: `var(${mode.accent})`, color: 'var(--text-inverse)' }}
              >
                <Play size={13} /> Try {mode.label} <ArrowRight size={13} />
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────────────────── */}
      <section className="py-20 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="max-w-3xl mx-auto glass rounded-3xl p-14 text-center relative overflow-hidden"
          style={{ border: '1px solid var(--border-default)' }}
        >
          <div className="absolute inset-0 rounded-3xl" style={{ background: 'linear-gradient(135deg, var(--glow-codequest) 0%, var(--glow-tripflow) 100%)' }} />
          <div className="relative z-10">
            <h2 className="font-syne font-black text-4xl mb-4" style={{ color: 'var(--text-primary)' }}>
              Stop searching. Start learning.
            </h2>
            <p className="mb-10 max-w-md mx-auto" style={{ color: 'var(--text-secondary)' }}>
              One prompt. Four modes. Real guidance. Your AI journey starts now.
            </p>
            <Link to="/register" className="btn btn-primary text-base px-10 py-4">
              Get started — it's free <ArrowRight size={16} />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ── FOOTER ──────────────────────────────────────────────────────── */}
      <footer className="py-10 px-6 text-center" style={{ borderTop: '1px solid var(--border-subtle)' }}>
        <div className="flex items-center justify-center gap-2 mb-3">
          <Zap size={15} style={{ color: 'var(--accent-codequest)' }} />
          <span className="font-syne font-bold" style={{ color: 'var(--text-primary)' }}>Questify AI</span>
        </div>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
          Made with ❤️ by Akshat Gupta & Aman Afreedi · Galgotias University · B.Tech CSE · 2026
        </p>
      </footer>
    </div>
  );
}
