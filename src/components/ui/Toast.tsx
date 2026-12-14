import { CircleAlert, CheckCircle2 } from 'lucide-react';
import { type ReactNode, useEffect } from 'react';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  onDone: () => void;
}

export default function Toast({ message, type, onDone }: ToastProps) {
  useEffect(() => {
    const t = setTimeout(onDone, 4200);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] animate-slide-up no-print px-4 w-full max-w-md">
      <div
        className={`flex items-start gap-3 rounded-xl px-4 py-3.5 shadow-xl border text-sm font-medium ${
          type === 'success'
            ? 'bg-emerald-600 text-white border-emerald-500'
            : 'bg-red-600 text-white border-red-500'
        }`}
        role="status"
      >
        {type === 'success' ? (
          <CheckCircle2 size={20} className="shrink-0 mt-0.5" />
        ) : (
          <CircleAlert size={20} className="shrink-0 mt-0.5" />
        )}
        <span className="leading-snug">{message}</span>
      </div>
    </div>
  );
}

export interface ToastState {
  message: string;
  type: 'success' | 'error';
  key: number;
}

export function useToastHelpers() {
  return {
    success: (message: string): ToastState => ({ message, type: 'success', key: Date.now() }),
    error: (message: string): ToastState => ({ message, type: 'error', key: Date.now() }),
  };
}
