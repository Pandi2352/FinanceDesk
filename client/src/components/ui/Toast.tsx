import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { ReactNode } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
  title?: string;
  removing?: boolean;
}

interface ToastContextValue {
  toast: {
    success: (message: string, title?: string) => void;
    error: (message: string, title?: string) => void;
    warning: (message: string, title?: string) => void;
    info: (message: string, title?: string) => void;
  };
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx.toast;
}

const toastConfig: Record<ToastType, { icon: typeof CheckCircle2; accent: string; iconBg: string; progressColor: string }> = {
  success: { icon: CheckCircle2, accent: 'border-l-success-500', iconBg: 'bg-success-500/10 text-success-600', progressColor: 'bg-success-500' },
  error: { icon: XCircle, accent: 'border-l-danger-500', iconBg: 'bg-danger-500/10 text-danger-600', progressColor: 'bg-danger-500' },
  warning: { icon: AlertTriangle, accent: 'border-l-accent-500', iconBg: 'bg-accent-500/10 text-accent-600', progressColor: 'bg-accent-500' },
  info: { icon: Info, accent: 'border-l-blue-500', iconBg: 'bg-blue-500/10 text-blue-600', progressColor: 'bg-blue-500' },
};

const TITLES: Record<ToastType, string> = {
  success: 'Success',
  error: 'Error',
  warning: 'Warning',
  info: 'Info',
};

const DURATION = 4000;

function ToastItem({ toast: t, onRemove }: { toast: Toast; onRemove: (id: string) => void }) {
  const config = toastConfig[t.type];
  const Icon = config.icon;
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, 100 - (elapsed / DURATION) * 100);
      setProgress(remaining);
      if (remaining <= 0) clearInterval(interval);
    }, 30);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`pointer-events-auto flex flex-col bg-card border border-border border-l-4 ${config.accent} rounded-xl shadow-xl overflow-hidden ${t.removing ? 'animate-slide-out' : 'animate-slide-in'}`}>
      <div className="flex items-start gap-3 px-4 py-3.5">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${config.iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-heading">{t.title || TITLES[t.type]}</p>
          <p className="text-xs text-subtle mt-0.5 leading-relaxed">{t.message}</p>
        </div>
        <button
          onClick={() => onRemove(t.id)}
          className="text-muted hover:text-heading transition-colors shrink-0 p-0.5 rounded hover:bg-surface cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      {/* Progress bar */}
      <div className="h-0.5 w-full bg-border">
        <div className={`h-0.5 ${config.progressColor} transition-none`} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.map(t => t.id === id ? { ...t, removing: true } : t));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 200);
  }, []);

  const addToast = useCallback((type: ToastType, message: string, title?: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev.slice(-4), { id, type, message, title }]); // max 5 toasts
    setTimeout(() => removeToast(id), DURATION);
  }, [removeToast]);

  const toast = {
    success: (message: string, title?: string) => addToast('success', message, title),
    error: (message: string, title?: string) => addToast('error', message, title),
    warning: (message: string, title?: string) => addToast('warning', message, title),
    info: (message: string, title?: string) => addToast('info', message, title),
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed top-6 right-6 z-[100] flex flex-col gap-3 w-96 pointer-events-none">
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}
