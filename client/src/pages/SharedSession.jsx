import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { sessionService } from '../services/sessionService.js';
import { Code2, Plane, BookOpen, CheckSquare, Eye, Calendar, Sparkles, ExternalLink } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard.jsx';
import Badge from '../components/ui/Badge.jsx';

const MODE_META = {
  codequest: { label: 'CodeQuest', icon: Code2, accent: '#6EE7B7', glow: 'var(--glow-codequest)' },
  tripflow: { label: 'TripFlow', icon: Plane, accent: '#60A5FA', glow: 'var(--glow-tripflow)' },
  learnsprint: { label: 'LearnSprint', icon: BookOpen, accent: '#FBBF24', glow: 'var(--glow-learnsprint)' },
  taskpilot: { label: 'TaskPilot', icon: CheckSquare, accent: '#C084FC', glow: 'var(--glow-taskpilot)' },
};

export default function SharedSession() {
  const { shareToken } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchSession() {
      try {
        const res = await sessionService.getShared(shareToken);
        setData(res.data);
      } catch (err) {
        console.error(err);
        setError(err.response?.data?.message || 'Failed to load shared session.');
      } finally {
        setLoading(false);
      }
    }
    fetchSession();
  }, [shareToken]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080C14] text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-mono text-gray-400">Fetching shared quest...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080C14] text-white px-4">
        <GlassCard className="max-w-md w-full p-6 text-center space-y-4">
          <h2 className="text-xl font-syne font-black text-rose-400">Quest Not Found</h2>
          <p className="text-sm text-gray-400 leading-relaxed">{error}</p>
          <div className="pt-2">
            <Link to="/" className="btn btn-primary w-full py-2">
              Back to Safety
            </Link>
          </div>
        </GlassCard>
      </div>
    );
  }

  const { session, modeData } = data;
  const meta = MODE_META[session.mode] || MODE_META.codequest;
  const Icon = meta.icon;

  return (
    <div className="min-h-screen bg-[#080C14] text-white flex flex-col">
      {/* Public Navbar */}
      <header className="sticky top-0 z-40 w-full border-b border-white/5 bg-[#080C14]/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-syne font-black text-lg tracking-wider">
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">QUESTIFY AI</span>
          </Link>
          <Link to="/register" className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-white/5 border border-white/10 hover:bg-white/10 transition duration-200">
            <Sparkles size={13} className="text-indigo-400" /> Start Your Own
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-10 space-y-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {/* Metadata Bar */}
          <div className="flex flex-wrap items-center gap-3">
            <div
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
              style={{ background: `${meta.accent}12`, color: meta.accent, border: `1px solid ${meta.accent}24` }}
            >
              <Icon size={12} />
              {meta.label}
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-400 font-mono">
              <Calendar size={12} />
              {new Date(session.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-400 font-mono">
              <Eye size={12} />
              {session.viewCount} {session.viewCount === 1 ? 'view' : 'views'}
            </div>
          </div>

          <h1 className="font-syne font-black text-3xl md:text-4xl text-white tracking-tight leading-tight">
            {session.title}
          </h1>
        </motion.div>

        {/* Dynamic Mode Previews */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          {/* ────────────────── CODEQUEST PREVIEW ────────────────── */}
          {session.mode === 'codequest' && modeData && (
            <GlassCard accentColor={meta.accent} className="p-6 space-y-6">
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Problem Statement</h3>
                <p className="text-sm text-gray-200 leading-relaxed bg-white/5 p-4 rounded-xl border border-white/5 whitespace-pre-wrap">
                  {modeData.problemStatement || session.input?.problemStatement}
                </p>
              </div>

              {modeData.difficulty && (
                <div className="flex gap-2">
                  <span className="text-xs text-gray-400">Difficulty:</span>
                  <Badge variant={modeData.difficulty}>{modeData.difficulty}</Badge>
                </div>
              )}

              {modeData.finalSolution && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Final Solution ({modeData.language})</h3>
                  <div className="relative rounded-xl border border-white/8 bg-[#0D1117] p-4 font-mono text-sm overflow-x-auto text-emerald-300">
                    <pre className="whitespace-pre">{modeData.finalSolution}</pre>
                  </div>
                </div>
              )}
            </GlassCard>
          )}

          {/* ────────────────── TRIPFLOW PREVIEW ────────────────── */}
          {session.mode === 'tripflow' && modeData && (
            <div className="space-y-6">
              <GlassCard accentColor={meta.accent} className="p-6 space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                    <span className="block text-xs text-gray-400">Budget Type</span>
                    <span className="text-sm font-semibold capitalize mt-1 block">{modeData.budgetType || 'Medium'}</span>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                    <span className="block text-xs text-gray-400">Travel Mode</span>
                    <span className="text-sm font-semibold capitalize mt-1 block">{modeData.travelMode || 'Transit'}</span>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                    <span className="block text-xs text-gray-400">Travelers</span>
                    <span className="text-sm font-semibold mt-1 block">{modeData.travelers}</span>
                  </div>
                  <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                    <span className="block text-xs text-gray-400">Departure</span>
                    <span className="text-sm font-semibold mt-1 block">
                      {modeData.departureDate ? new Date(modeData.departureDate).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                </div>

                {modeData.visaInfo && (
                  <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl text-xs text-blue-300 leading-relaxed">
                    <span className="font-semibold block mb-1">Visa Info</span>
                    {modeData.visaInfo}
                  </div>
                )}

                {/* Stops */}
                {modeData.itinerary && modeData.itinerary.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Itinerary Stops</h3>
                    <div className="space-y-3">
                      {modeData.itinerary.map((stop, idx) => (
                        <div key={idx} className="flex gap-4 p-4 rounded-xl border border-white/5 bg-white/5">
                          <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-xs font-mono font-bold text-blue-400 flex-shrink-0">
                            {idx + 1}
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-white">{stop.name}</h4>
                            <p className="text-xs text-gray-400 mt-1">{stop.description}</p>
                            {stop.type && <Badge variant="tripflow" className="mt-2">{stop.type}</Badge>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Packing List */}
                {modeData.packingList && modeData.packingList.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Packing Checklist</h3>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {modeData.packingList.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 p-2 rounded-lg bg-white/5 border border-white/5 text-xs text-gray-300">
                          <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </GlassCard>
            </div>
          )}

          {/* ────────────────── LEARNSPRINT PREVIEW ────────────────── */}
          {session.mode === 'learnsprint' && modeData && (
            <div className="space-y-6">
              <GlassCard accentColor={meta.accent} className="p-6 space-y-6">
                <div>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Subject Notes</h3>
                  <div className="text-sm text-gray-300 leading-relaxed bg-white/5 p-4 rounded-xl border border-white/5 whitespace-pre-wrap">
                    {modeData.notesSummary}
                  </div>
                </div>

                {/* Timeline Roadmap */}
                {modeData.roadmap && modeData.roadmap.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Roadmap Phases</h3>
                    <div className="relative border-l border-white/10 ml-3 pl-6 space-y-6">
                      {modeData.roadmap.map((phase, idx) => (
                        <div key={idx} className="relative">
                          <div className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-amber-400 ring-4 ring-amber-400/20" />
                          <h4 className="text-sm font-semibold text-white">{phase.title}</h4>
                          <p className="text-xs text-gray-400 mt-1">{phase.description}</p>
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {phase.topics?.map((topic, tIdx) => (
                              <span key={tIdx} className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/5 text-gray-400">
                                {topic}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Flashcards */}
                {modeData.flashcards && modeData.flashcards.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Sprint Flashcards</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {modeData.flashcards.map((card, idx) => (
                        <div key={idx} className="p-4 rounded-xl border border-white/5 bg-white/5 space-y-2">
                          <span className="text-[10px] font-mono text-amber-400/80 uppercase">Flashcard #{idx + 1}</span>
                          <h5 className="text-sm font-semibold text-white">{card.front}</h5>
                          <p className="text-xs text-gray-400 border-t border-white/5 pt-2 mt-2 leading-relaxed">{card.back}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </GlassCard>
            </div>
          )}

          {/* ────────────────── TASKPILOT PREVIEW ────────────────── */}
          {session.mode === 'taskpilot' && modeData && (
            <GlassCard accentColor={meta.accent} className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">Urgency:</span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 capitalize">
                  {modeData.urgency?.replace('_', ' ') || 'No Rush'}
                </span>
              </div>

              {modeData.steps && modeData.steps.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Action Steps Checklist</h3>
                  <div className="space-y-2">
                    {modeData.steps.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3 rounded-xl border border-white/5 bg-white/5">
                        <div className="mt-0.5 w-4 h-4 rounded-full border border-white/30 flex-shrink-0 flex items-center justify-center text-[10px] text-gray-500">
                          {idx + 1}
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-gray-200">{step.title}</h4>
                          <p className="text-xs text-gray-400 mt-1">{step.description}</p>
                          <span className="text-[10px] text-gray-500 font-mono mt-2 block">Est: {step.estimatedTime}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </GlassCard>
          )}
        </motion.div>
      </main>

      {/* Public Footer */}
      <footer className="border-t border-white/5 bg-[#070A10] py-8 mt-auto">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <span>&copy; {new Date().getFullYear()} Questify AI. Powered by Advanced Intelligence.</span>
          <div className="flex gap-4">
            <Link to="/" className="hover:text-gray-300">Home</Link>
            <Link to="/register" className="hover:text-gray-300">Create Account</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
