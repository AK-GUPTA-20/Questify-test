import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';

const pageVariants = {
  initial:  { opacity: 0, y: 16, filter: 'blur(4px)' },
  animate:  { opacity: 1, y: 0,  filter: 'blur(0px)' },
  exit:     { opacity: 0, y: -8, filter: 'blur(2px)' },
};
const pageTransition = {
  animate: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  exit:    { duration: 0.25 },
};

export default function PageWrapper({ children }) {
  const { pathname } = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        initial="initial"
        animate="animate"
        exit="exit"
        variants={pageVariants}
        transition={pageTransition.animate}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
