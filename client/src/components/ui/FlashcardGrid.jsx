import { useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2 } from 'lucide-react';
import clsx from 'clsx';

// cards: [{ front: string, back: string, phase?: number }]
// accent: 'codequest' | 'tripflow' | 'learnsprint' | 'taskpilot'
export default function FlashcardGrid({ cards = [], accent = 'learnsprint' }) {
  const [flipped, setFlipped] = useState({});
  const [mastered, setMastered] = useState({});

  const toggle = (i) => setFlipped(f => ({ ...f, [i]: !f[i] }));
  const toggleMaster = (e, i) => {
    e.stopPropagation();
    setMastered(m => ({ ...m, [i]: !m[i] }));
  };

  const speak = (e, text) => {
    e.stopPropagation();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const englishVoice = voices.find(voice => voice.lang.startsWith('en'));
      if (englishVoice) {
        utterance.voice = englishVoice;
      }
      window.speechSynthesis.speak(utterance);
    }
  };

  const color = `var(--accent-${accent})`;
  const glow  = `var(--glow-${accent})`;

  if (!cards.length) return (
    <div className="text-center py-12" style={{ color: 'var(--text-muted)' }}>
      No flashcards generated yet.
    </div>
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {cards.map((card, i) => (
        <div
          key={i}
          className="flashcard-container"
          style={{ height: 180 }}
        >
          <motion.div
            className={clsx('flashcard w-full h-full cursor-pointer', flipped[i] && 'flipped')}
            onClick={() => toggle(i)}
            whileHover={{ scale: 1.02, boxShadow: `0 8px 32px ${glow}` }}
            style={{ height: 180 }}
          >
            {/* Front */}
            <div
              className="flashcard-face flashcard-front"
              style={{
                background: 'var(--bg-card)',
                border: `1px solid ${mastered[i] ? color : 'var(--border-default)'}`,
                backdropFilter: 'blur(12px)',
              }}
            >
              {card.phase !== undefined && (
                <span
                  className="absolute top-3 left-3 text-[10px] font-mono px-2 py-0.5 rounded-md"
                  style={{ background: `${color}22`, color }}
                >
                  Phase {card.phase}
                </span>
              )}
              <p className="text-sm font-semibold text-center leading-relaxed px-2"
                style={{ color: 'var(--text-primary)', fontFamily: "'Syne', sans-serif" }}>
                {card.front}
              </p>
              <span className="absolute bottom-3 text-[9px]" style={{ color: 'var(--text-muted)' }}>
                Tap to flip
              </span>

              {/* TTS Button */}
              <button
                onClick={(e) => speak(e, card.front)}
                className="absolute bottom-2.5 left-2.5 w-6 h-6 rounded-md flex items-center justify-center border hover:bg-white/5 transition-all text-muted hover:text-white"
                style={{
                  borderColor: 'var(--border-default)',
                  background: 'var(--bg-elevated)',
                }}
                title="Speak Term"
              >
                <Volume2 size={12} />
              </button>

              {/* Mastered toggle */}
              <button
                onClick={(e) => toggleMaster(e, i)}
                className="absolute top-3 right-3 w-5 h-5 rounded flex items-center justify-center"
                style={{
                  background: mastered[i] ? color : 'var(--bg-elevated)',
                  border: `1px solid ${mastered[i] ? color : 'var(--border-default)'}`,
                  fontSize: 10,
                }}
              >
                {mastered[i] ? '✓' : '○'}
              </button>
            </div>

            {/* Back */}
            <div
              className="flashcard-face flashcard-back"
              style={{
                background: `linear-gradient(135deg, ${color}15, var(--bg-elevated))`,
                border: `1px solid ${color}44`,
              }}
            >
              <p className="text-sm text-center leading-relaxed px-2"
                style={{ color: 'var(--text-primary)', fontFamily: "'Outfit', sans-serif" }}>
                {card.back}
              </p>
              <span className="absolute bottom-3 text-[9px]" style={{ color }}>
                Tap to flip back
              </span>

              {/* TTS Button */}
              <button
                onClick={(e) => speak(e, card.back)}
                className="absolute bottom-2.5 left-2.5 w-6 h-6 rounded-md flex items-center justify-center border hover:bg-white/5 transition-all text-muted hover:text-white"
                style={{
                  borderColor: 'var(--border-default)',
                  background: 'var(--bg-elevated)',
                }}
                title="Speak Answer"
              >
                <Volume2 size={12} />
              </button>
            </div>
          </motion.div>
        </div>
      ))}
    </div>
  );
}
