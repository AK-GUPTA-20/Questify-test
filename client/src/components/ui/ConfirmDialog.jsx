import * as Dialog from '@radix-ui/react-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmDialog({ open, onOpenChange, title, description, onConfirm, confirmLabel = 'Confirm', variant = 'danger' }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <AnimatePresence>
          {open && (
            <>
              <Dialog.Overlay asChild>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                />
              </Dialog.Overlay>
              <Dialog.Content asChild>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 20 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 flex items-center justify-center z-50 p-4"
                >
                  <div className="glass-heavy p-6 rounded-2xl w-full max-w-md space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <AlertTriangle size={20} className="text-danger mt-0.5" />
                        <Dialog.Title className="font-syne font-bold text-white">{title}</Dialog.Title>
                      </div>
                      <Dialog.Close asChild>
                        <button className="text-muted hover:text-white transition-colors"><X size={18} /></button>
                      </Dialog.Close>
                    </div>
                    <Dialog.Description className="text-muted text-sm">{description}</Dialog.Description>
                    <div className="flex gap-3 justify-end pt-2">
                      <Dialog.Close asChild>
                        <button className="btn btn-ghost text-sm">Cancel</button>
                      </Dialog.Close>
                      <button
                        className="btn btn-danger text-sm"
                        onClick={() => { onConfirm?.(); onOpenChange?.(false); }}
                      >
                        {confirmLabel}
                      </button>
                    </div>
                  </div>
                </motion.div>
              </Dialog.Content>
            </>
          )}
        </AnimatePresence>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
