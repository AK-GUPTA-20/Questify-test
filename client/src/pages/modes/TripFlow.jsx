import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plane, Car, Train, PersonStanding, DollarSign, CreditCard, Diamond, MapPin, AlertTriangle, ArrowLeft, Sun, CloudRain, Cloud, CloudSnow, Wind, Thermometer, CheckSquare, Square, Trash2, Plus, Sparkles } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import StreamingText from '../../components/ui/StreamingText.jsx';
import GlassCard from '../../components/ui/GlassCard.jsx';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton.jsx';
import Badge from '../../components/ui/Badge.jsx';
import StepProgress from '../../components/ui/StepProgress.jsx';
import { useTripFlowStore } from '../../store/tripflowStore.js';
import { useStreaming } from '../../hooks/useStreaming.js';
import { tripflowService } from '../../services/tripflowService.js';
import { MODES } from '../../utils/constants.js';
import toast from 'react-hot-toast';

const MODE = MODES.tripflow;

const BUDGET_OPTIONS = [
  { value: 'cheap', label: 'Cheap', icon: DollarSign, emoji: '🪙' },
  { value: 'medium', label: 'Medium', icon: CreditCard, emoji: '💳' },
  { value: 'comfort', label: 'Comfort', icon: Diamond, emoji: '💎' },
];

const TRAVEL_MODES = [
  { value: 'drive', label: 'Drive', icon: Car, emoji: '🚗' },
  { value: 'transit', label: 'Transit', icon: Train, emoji: '🚆' },
  { value: 'fly', label: 'Fly', icon: Plane, emoji: '✈️' },
  { value: 'walk', label: 'Walk', icon: PersonStanding, emoji: '🚶' },
];

const BUDGET_COLORS = { transport: '#60A5FA', food: '#6EE7B7', accommodation: '#F59E0B', misc: '#C084FC' };

const getWeatherIcon = (advisory) => {
  const adv = (advisory || '').toLowerCase();
  if (adv.includes('rain') || adv.includes('shower') || adv.includes('monsoon')) return <CloudRain className="text-sky animate-bounce" size={24} />;
  if (adv.includes('snow') || adv.includes('freeze') || adv.includes('winter') || adv.includes('cold')) return <CloudSnow className="text-sky" size={24} />;
  if (adv.includes('wind') || adv.includes('storm')) return <Wind className="text-teal" size={24} />;
  if (adv.includes('hot') || adv.includes('sun') || adv.includes('summer')) return <Sun className="text-amber animate-pulse" size={24} />;
  return <Cloud className="text-muted" size={24} />;
};

const getDefaultPackingList = (plan, inputs) => {
  const list = [
    { id: '1', text: 'Identity cards & tickets', checked: false },
    { id: '2', text: 'Cash & Credit Cards', checked: false },
    { id: '3', text: 'Phone charger & Power bank', checked: false },
    { id: '4', text: 'Toothbrush & Toiletries', checked: false },
  ];
  if (!plan) return list;
  const advisory = (plan.weatherAdvisory || '').toLowerCase();
  if (advisory.includes('rain') || advisory.includes('shower') || advisory.includes('monsoon')) {
    list.push({ id: 'w1', text: 'Umbrella / Raincoat', checked: false });
    list.push({ id: 'w2', text: 'Waterproof bags', checked: false });
  }
  if (advisory.includes('cold') || advisory.includes('snow') || advisory.includes('freeze') || advisory.includes('winter')) {
    list.push({ id: 'w3', text: 'Warm jacket / Thermals', checked: false });
    list.push({ id: 'w4', text: 'Gloves & Beanie', checked: false });
  }
  if (advisory.includes('hot') || advisory.includes('sun') || advisory.includes('summer')) {
    list.push({ id: 'w5', text: 'Sunglasses & Sunscreen', checked: false });
    list.push({ id: 'w6', text: 'Light cotton clothes', checked: false });
  }
  if (inputs.travelMode === 'fly') {
    list.push({ id: 'm1', text: 'Boarding pass & Passport', checked: false });
  } else if (inputs.travelMode === 'drive') {
    list.push({ id: 'm2', text: 'Driver\'s License & Car papers', checked: false });
    list.push({ id: 'm3', text: 'Car charger & Snacks', checked: false });
  } else if (inputs.travelMode === 'walk') {
    list.push({ id: 'm4', text: 'Comfortable walking shoes', checked: false });
    list.push({ id: 'm5', text: 'Reusable water bottle', checked: false });
  }
  return list;
};

export default function TripFlow() {
  const navigate = useNavigate();
  const store = useTripFlowStore();
  const [activeRouteTab, setActiveRouteTab] = useState('recommended');
  const [rawText, setRawText] = useState('');
  const [parsedPlan, setParsedPlan] = useState(null);
  const [checklist, setChecklist] = useState([]);
  const [newItemText, setNewItemText] = useState('');

  const { joinSession, startPhase } = useStreaming({
    onToken: (text) => { setRawText(p => p + text); store.appendOutput(text); },
    onPhaseComplete: async () => {
      store.setStreaming(false);
      try {
        const fullText = store.rawOutput + rawText;
        const jsonMatch = fullText.match(/{[\s\S]*}/);
        if (jsonMatch) {
          const plan = JSON.parse(jsonMatch[0]);
          setParsedPlan(plan);
          store.setPlan(plan);
          if (store.sessionId) {
            await tripflowService.savePlanData({ sessionId: store.sessionId, planData: plan });
          }
        }
      } catch (e) { console.error('Failed to parse plan', e); }
    },
    onError: (msg) => { toast.error(msg); store.setStreaming(false); },
    onDemoMode: () => store.setDemoMode(true),
  });

  const handlePlan = async () => {
    const { source, destination } = store.inputs;
    if (!source.trim() || !destination.trim()) return toast.error('Enter source and destination');
    store.setLoading(true);
    store.setStreaming(true);
    setParsedPlan(null);
    setRawText('');
    try {
      const res = await tripflowService.createPlan(store.inputs);
      store.setSessionId(res.data.sessionId);
      store.setMapUrl(res.data.mapEmbedUrl);
      joinSession(res.data.sessionId);
      startPhase({ mode: 'tripflow', phase: 'plan', context: store.inputs, sessionId: res.data.sessionId });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start planning');
      store.setStreaming(false);
    } finally { store.setLoading(false); }
  };

  const plan = parsedPlan || store.plan;

  const budgetData = plan?.budgetBreakdown ? [
    { name: 'Transport', value: parseInt(plan.budgetBreakdown.transport?.replace(/[^0-9]/g, '') || 0) },
    { name: 'Food', value: parseInt(plan.budgetBreakdown.food?.replace(/[^0-9]/g, '') || 0) },
    { name: 'Stay', value: parseInt(plan.budgetBreakdown.accommodation?.replace(/[^0-9]/g, '') || 0) },
    { name: 'Misc', value: parseInt(plan.budgetBreakdown.misc?.replace(/[^0-9]/g, '') || 0) },
  ].filter(d => d.value > 0) : [];

  useEffect(() => {
    if (plan) {
      const storageKey = `tripflow_checklist_${store.sessionId || 'temp'}`;
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        setChecklist(JSON.parse(saved));
      } else {
        const defaultList = getDefaultPackingList(plan, store.inputs);
        setChecklist(defaultList);
        localStorage.setItem(storageKey, JSON.stringify(defaultList));
      }
    } else {
      setChecklist([]);
    }
  }, [plan, store.sessionId]);

  const handleToggleChecklist = (id) => {
    const updated = checklist.map(item =>
      item.id === id ? { ...item, checked: !item.checked } : item
    );
    setChecklist(updated);
    const storageKey = `tripflow_checklist_${store.sessionId || 'temp'}`;
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const handleDeleteChecklist = (id) => {
    const updated = checklist.filter(item => item.id !== id);
    setChecklist(updated);
    const storageKey = `tripflow_checklist_${store.sessionId || 'temp'}`;
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const handleAddChecklistItem = (e) => {
    e.preventDefault();
    if (!newItemText.trim()) return;
    const newItem = {
      id: Date.now().toString(),
      text: newItemText.trim(),
      checked: false
    };
    const updated = [...checklist, newItem];
    setChecklist(updated);
    setNewItemText('');
    const storageKey = `tripflow_checklist_${store.sessionId || 'temp'}`;
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <motion.button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono border glass hover:bg-white/5 cursor-pointer mb-4"
            style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
            whileHover={{ x: -2, color: 'var(--text-primary)', borderColor: 'var(--accent-tripflow)', boxShadow: '0 0 10px var(--glow-tripflow)' }}
            whileTap={{ scale: 0.95 }}
          >
            <ArrowLeft size={12} /> Back
          </motion.button>
          <h1 className="font-syne text-4xl font-black text-white flex items-center gap-3">
            TripFlow <span className="gradient-text-sky">Planner</span>
            <div className="px-2 py-0.5 rounded-md bg-sky/10 border border-sky/20 text-[10px] text-sky font-mono tracking-widest uppercase">Pro</div>
          </h1>
          <p className="text-muted text-sm mt-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-sky animate-pulse" />
             AI-powered travel planning — routes, budgets, and local secrets.
          </p>
        </div>
      </motion.div>

      {store.isDemoMode && (
        <div className="p-3 rounded-xl bg-amber/10 border border-amber/20 flex items-center gap-2 text-amber text-xs">
          <AlertTriangle size={14} /> Demo mode — Connect OpenAI for real AI planning.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Input form */}
        <div className="lg:col-span-2 space-y-4">
          <GlassCard accentColor={MODE.accent}>
            <h3 className="font-syne font-bold text-white mb-4">Plan your trip</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted mb-1.5 block">From</label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input placeholder="e.g. Delhi" value={store.inputs.source} onChange={e => store.setInputs({ source: e.target.value })} className="input-base pl-8 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs text-muted mb-1.5 block">To</label>
                <div className="relative">
                  <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
                  <input placeholder="e.g. Manali" value={store.inputs.destination} onChange={e => store.setInputs({ destination: e.target.value })} className="input-base pl-8 text-sm" />
                </div>
              </div>

              <div>
                <label className="text-xs text-muted mb-2 block">Budget</label>
                <div className="flex gap-2">
                  {BUDGET_OPTIONS.map(opt => (
                    <button key={opt.value} onClick={() => store.setInputs({ budgetType: opt.value })}
                      className={`flex-1 py-2 rounded-xl text-xs font-mono transition-all ${
                        store.inputs.budgetType === opt.value ? 'bg-sky/15 text-sky border border-sky/30' : 'glass text-muted border border-white/8'
                      }`}>
                      {opt.emoji} {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs text-muted mb-2 block">Travel Mode</label>
                <div className="flex gap-2 flex-wrap">
                  {TRAVEL_MODES.map(opt => (
                    <button key={opt.value} onClick={() => store.setInputs({ travelMode: opt.value })}
                      className={`flex-1 min-w-17.5 py-2 rounded-xl text-xs font-mono transition-all ${
                        store.inputs.travelMode === opt.value ? 'bg-sky/15 text-sky border border-sky/30' : 'glass text-muted border border-white/8'
                      }`}>
                      {opt.emoji} {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="text-xs text-muted mb-1.5 block">Travelers</label>
                  <input type="number" min={1} max={10} value={store.inputs.travelers} onChange={e => store.setInputs({ travelers: parseInt(e.target.value) || 1 })} className="input-base text-sm" />
                </div>
                <div className="flex-1">
                  <label className="text-xs text-muted mb-1.5 block">Date</label>
                  <input type="date" value={store.inputs.departureDate} onChange={e => store.setInputs({ departureDate: e.target.value })} className="input-base text-sm" />
                </div>
              </div>

              <button 
                onClick={handlePlan} 
                disabled={store.isLoading || store.isStreaming} 
                className="w-full py-3 rounded-xl bg-sky text-black font-bold font-syne flex items-center justify-center gap-2 hover:scale-[1.02] transition-all shadow-[0_0_20px_rgba(96,165,250,0.3)] disabled:opacity-50 disabled:scale-100"
              >
                {store.isStreaming ? (
                  <><Plane className="animate-bounce" size={18} /> Gathering local intel...</>
                ) : (
                  <><Sparkles size={18} /> Plan My Ultimate Trip</>
                )}
              </button>
            </div>
          </GlassCard>

          {/* Budget breakdown donut */}
          {budgetData.length > 0 && (
            <GlassCard>
              <h4 className="font-syne font-bold text-white text-sm mb-4">Budget Breakdown</h4>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={budgetData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {budgetData.map((entry, index) => (
                      <Cell key={index} fill={Object.values(BUDGET_COLORS)[index % 4]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `₹${v.toLocaleString()}`} contentStyle={{ background: '#0F172A', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 10, fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {budgetData.map((d, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: Object.values(BUDGET_COLORS)[i % 4] }} />
                    <span className="text-muted">{d.name}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}
        </div>

        {/* Results */}
        <div className="lg:col-span-3 space-y-4">
          {/* Map */}
          {store.mapUrl && (
            <GlassCard className="p-0 overflow-hidden">
              <iframe src={store.mapUrl} width="100%" height="280" style={{ border: 0 }} title="Route Map" loading="lazy" />
            </GlassCard>
          )}

          {store.isStreaming && !plan && <LoadingSkeleton variant="phase" />}

          {plan && (
            <>
              {/* Overview */}
              <GlassCard accentColor={MODE.accent}>
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-syne font-bold text-white">{plan.routeName}</h3>
                  <Badge variant="tripflow">Score: {plan.overallComfortScore}/10</Badge>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                  {[['Distance', plan.totalDistance], ['Duration', plan.estimatedDuration], ['Cost', plan.estimatedCostRange]].map(([label, val]) => (
                    <div key={label}>
                      <div className="text-xs text-muted">{label}</div>
                      <div className="font-mono text-sm text-white font-semibold mt-0.5">{val}</div>
                    </div>
                  ))}
                </div>
                {plan.bestTimeToLeave && <p className="text-xs text-sky mt-3">📅 {plan.bestTimeToLeave}</p>}
              </GlassCard>

              {/* Climate & Weather Advisory */}
              {plan.weatherAdvisory && (
                <GlassCard className="border border-white/8 relative overflow-hidden">
                  <div className="flex gap-4 items-start">
                    <div className="p-3 bg-white/5 rounded-xl border border-white/10 shrink-0">
                      {getWeatherIcon(plan.weatherAdvisory)}
                    </div>
                    <div>
                      <h4 className="font-syne font-bold text-white text-sm flex items-center gap-1.5">
                        <Sparkles size={14} className="text-sky" /> Climate & Weather Advisory
                      </h4>
                      <p className="text-xs text-subtle mt-1.5 leading-relaxed">{plan.weatherAdvisory}</p>
                    </div>
                  </div>
                </GlassCard>
              )}

              {/* Route tabs */}
              <GlassCard>
                <div className="flex gap-2 mb-4">
                  {['cheapest', 'recommended', 'fastest'].map(type => (
                    <button key={type} onClick={() => setActiveRouteTab(type)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                        activeRouteTab === type ? 'bg-sky/15 text-sky border border-sky/30' : 'text-muted hover:text-white'
                      }`}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>
                {plan[`${activeRouteTab}Route`] && (
                  <div className="space-y-2">
                    <div className="flex gap-4 text-xs font-mono mb-3">
                      <span className="text-muted">Cost: <span className="text-white">{plan[`${activeRouteTab}Route`].cost}</span></span>
                      <span className="text-muted">Time: <span className="text-white">{plan[`${activeRouteTab}Route`].duration}</span></span>
                    </div>
                    {plan[`${activeRouteTab}Route`].steps?.map((step, i) => (
                      <div key={i} className="flex items-start gap-3 text-sm">
                        <span className="w-6 h-6 rounded-full bg-sky/10 border border-sky/20 flex items-center justify-center text-xs font-mono text-sky shrink-0">{i + 1}</span>
                        <span className="text-subtle">{step}</span>
                      </div>
                    ))}
                  </div>
                )}
              </GlassCard>

              {/* Tips */}
              {plan.tips?.length > 0 && (
                <GlassCard>
                  <h4 className="font-syne font-bold text-white text-sm mb-3">💡 Local Tips</h4>
                  <ul className="space-y-2">
                    {plan.tips.map((tip, i) => <li key={i} className="text-xs text-subtle flex gap-2"><span className="text-sky">•</span> {tip}</li>)}
                  </ul>
                </GlassCard>
              )}

              {/* Packing Checklist */}
              {plan && (
                <GlassCard>
                  <div className="flex items-center justify-between mb-4 border-b border-white/8 pb-3">
                    <div>
                      <h4 className="font-syne font-bold text-white text-sm">🎒 Packing Checklist</h4>
                      <p className="text-[10px] text-muted mt-0.5">Pre-populated based on destination and weather</p>
                    </div>
                    <div className="text-xs text-muted font-mono bg-white/5 px-2 py-0.5 rounded border border-white/8">
                      {checklist.filter(c => c.checked).length}/{checklist.length} Packed
                    </div>
                  </div>

                  <form onSubmit={handleAddChecklistItem} className="flex gap-2 mb-4">
                    <input
                      type="text"
                      placeholder="Add custom packing item..."
                      value={newItemText}
                      onChange={e => setNewItemText(e.target.value)}
                      className="input-base text-xs py-1.5 flex-1"
                    />
                    <button type="submit" className="btn btn-ghost text-xs px-3 py-1.5 border border-white/8 text-sky hover:border-sky/50 hover:bg-sky/5 cursor-pointer">
                      <Plus size={13} /> Add
                    </button>
                  </form>

                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {checklist.map(item => (
                      <motion.div
                        key={item.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-white/3 border border-white/4 hover:bg-white/5 transition-all"
                        whileHover={{ scale: 1.01 }}
                      >
                        <div
                          onClick={() => handleToggleChecklist(item.id)}
                          className="flex items-center gap-3 cursor-pointer flex-1"
                        >
                          {item.checked ? (
                            <CheckSquare size={16} className="text-sky shrink-0" />
                          ) : (
                            <Square size={16} className="text-muted shrink-0" />
                          )}
                          <span className={`text-xs select-none transition-all ${item.checked ? 'text-muted line-through' : 'text-subtle'}`}>
                            {item.text}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteChecklist(item.id)}
                          className="text-muted hover:text-danger p-1 rounded hover:bg-white/5 cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </motion.div>
                    ))}
                    {checklist.length === 0 && (
                      <div className="text-center py-6 text-xs text-muted">No items in your packing checklist. Add one above!</div>
                    )}
                  </div>
                </GlassCard>
              )}
            </>
          )}

          {!store.isStreaming && !plan && (
            <div className="text-center py-20 text-muted">
              <Plane size={40} className="mx-auto mb-4 opacity-30" />
              <p>Fill in your trip details and click "Plan My Trip"</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
