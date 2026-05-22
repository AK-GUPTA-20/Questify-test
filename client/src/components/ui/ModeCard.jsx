import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function ModeCard({ mode, index = 0 }) {
  const navigate = useNavigate();
  const Icon = mode.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07 }}
      whileHover={{ scale: 1.015 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => navigate(mode.path)}
      className="glass p-6 rounded-2xl cursor-pointer group relative overflow-hidden"
      style={{
        borderColor: `${mode.accent}22`,
        transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = `${mode.accent}4D`;
        e.currentTarget.style.boxShadow = `0 0 20px ${mode.accent}18`;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = `${mode.accent}22`;
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Background glow */}
      <div
        className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{ background: `radial-gradient(circle, ${mode.accent}18, transparent)` }}
      />

      <div className="flex items-start justify-between mb-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200"
          style={{ background: `${mode.accent}18`, border: `1px solid ${mode.accent}33` }}
        >
          <Icon size={20} style={{ color: mode.accent }} />
        </div>
        <ArrowRight size={16} className="text-muted group-hover:text-white group-hover:translate-x-1 transition-all duration-200" />
      </div>

      <h3 className="font-syne font-bold text-white text-lg mb-1">{mode.label}</h3>
      <p className="text-xs font-mono mb-3" style={{ color: mode.accent }}>{mode.tagline}</p>
      <p className="text-muted text-sm leading-relaxed line-clamp-2">{mode.description}</p>

      <div className="flex flex-wrap gap-1 mt-4">
        {mode.tags?.map(tag => (
          <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-muted font-mono">{tag}</span>
        ))}
      </div>
    </motion.div>
  );
}
