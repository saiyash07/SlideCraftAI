import React, { createContext, useCallback, useContext, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = 'info', duration = 3600) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((toast) => {
            const styles = {
              success: {
                bg: 'bg-[#151629] border-[#37346F] text-white',
                icon: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
              },
              error: {
                bg: 'bg-[#151629] border-[#FF705B] text-white',
                icon: <AlertCircle className="w-4 h-4 text-[#FF705B] shrink-0" />,
              },
              info: {
                bg: 'bg-white border-[#E5E0D5] text-[#25252C]',
                icon: <Info className="w-4 h-4 text-[#37346F] shrink-0" />,
              },
            }[toast.type] || {
              bg: 'bg-white border-[#E5E0D5] text-[#25252C]',
              icon: <Info className="w-4 h-4 text-[#37346F] shrink-0" />,
            };

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.97 }}
                className={`pointer-events-auto flex items-start gap-3 rounded-lg border px-4 py-3 shadow-xl ${styles.bg}`}
              >
                <div className="mt-0.5">{styles.icon}</div>
                <p className="text-xs sm:text-sm font-medium leading-snug flex-1">
                  {toast.message}
                </p>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
                  aria-label="Close notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
