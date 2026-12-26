import React, { useEffect } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Info,
  X,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

// ----------------------------------------------------
// TOAST CONTAINER & ITEM
// ----------------------------------------------------
export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isWarning = toast.type === 'warning';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-warm-md bg-surface text-deep-brown animate-slide-up transition-all ${
              isSuccess
                ? 'border-sage/40'
                : isError
                ? 'border-terracotta/40'
                : isWarning
                ? 'border-amber-status/40'
                : 'border-sand'
            }`}
            role="alert"
          >
            <div className="flex-shrink-0 mt-0.5">
              {isSuccess ? (
                <CheckCircle2 className="w-4 h-4 text-sage" />
              ) : isError ? (
                <AlertCircle className="w-4 h-4 text-terracotta" />
              ) : isWarning ? (
                <AlertCircle className="w-4 h-4 text-amber-status" />
              ) : (
                <Info className="w-4 h-4 text-warm-brown" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              {toast.title && (
                <div className="text-xs font-bold text-deep-brown mb-0.5">
                  {toast.title}
                </div>
              )}
              <div className="text-xs text-muted-brown leading-relaxed">
                {toast.message}
              </div>
            </div>

            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-muted-brown/60 hover:text-deep-brown p-1 -mr-1 -mt-1 rounded-md"
              aria-label="Close notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

// ----------------------------------------------------
// ACCESSIBLE MODAL
// ----------------------------------------------------
export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'md',
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const maxWidthClass = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
  }[maxWidth];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deep-brown/40 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className={`bg-surface border border-sand rounded-2xl shadow-warm-lg w-full ${maxWidthClass} p-6 md:p-8 animate-slide-up relative`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-sand">
          <h2 id="modal-title" className="font-serif text-xl font-bold text-deep-brown">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-brown hover:text-deep-brown hover:bg-beige/40 transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
};

// ----------------------------------------------------
// SKELETON LOADERS
// ----------------------------------------------------
export const OpportunityCardSkeleton: React.FC = () => {
  return (
    <div className="bg-surface border border-sand/70 rounded-2xl p-5 md:p-6 animate-pulse flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="w-24 h-5 bg-sand/40 rounded-full" />
          <div className="w-8 h-8 bg-sand/40 rounded-full" />
        </div>
        <div className="w-3/4 h-6 bg-sand/50 rounded mb-2" />
        <div className="w-1/2 h-4 bg-sand/30 rounded mb-4" />
        <div className="w-full h-3 bg-sand/30 rounded mb-2" />
        <div className="w-4/5 h-3 bg-sand/30 rounded mb-4" />
        <div className="flex gap-2 mb-4">
          <div className="w-16 h-5 bg-sand/40 rounded-md" />
          <div className="w-20 h-5 bg-sand/40 rounded-md" />
        </div>
      </div>
      <div className="pt-3 border-t border-sand/50 flex justify-between items-center">
        <div className="w-12 h-12 bg-sand/40 rounded-full" />
        <div className="w-20 h-4 bg-sand/40 rounded" />
      </div>
    </div>
  );
};

// ----------------------------------------------------
// EMPTY STATE
// ----------------------------------------------------
export interface EmptyStateProps {
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionText,
  onAction,
  icon,
}) => {
  return (
    <div className="py-14 px-6 text-center bg-surface border border-sand/80 rounded-2xl shadow-warm-sm flex flex-col items-center max-w-lg mx-auto my-6">
      <div className="w-12 h-12 rounded-full bg-cream border border-sand flex items-center justify-center text-warm-brown mb-4">
        {icon || <Sparkles className="w-5 h-5" />}
      </div>
      <h3 className="font-serif text-xl font-bold text-deep-brown mb-1.5">
        {title}
      </h3>
      <p className="text-sm text-muted-brown leading-relaxed max-w-sm mb-6">
        {description}
      </p>
      {actionText && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-5 py-2.5 rounded-xl bg-warm-brown text-white font-medium text-xs hover:bg-warm-brown-hover transition-colors shadow-warm-sm"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
