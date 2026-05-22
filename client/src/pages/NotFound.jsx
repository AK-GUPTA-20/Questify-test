import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-6 px-4">
        <motion.h1
          className="font-syne text-[10rem] leading-none font-black text-white/10 select-none"
          style={{ animation: 'glitch 3s infinite' }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          404
        </motion.h1>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="space-y-3"
        >
          <h2 className="font-syne text-2xl font-bold text-white">Page not found</h2>
          <p className="text-muted text-sm max-w-xs mx-auto">The path you're looking for doesn't exist. Maybe you took a wrong turn.</p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => window.location.href = '/'}
            className="btn btn-primary mt-4"
          >
            <Home size={16} /> Go Home
          </motion.button>
        </motion.div>
      </div>
    </div>
  );
}
