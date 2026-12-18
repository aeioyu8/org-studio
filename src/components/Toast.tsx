import React from 'react';
import { X } from 'lucide-react';
import type { Locale } from '../types/org';
import type { ToastMessage } from '../store/useOrgStore';
import { t } from '../i18n';

interface ToastProps {
  toast: ToastMessage | null;
  locale: Locale;
  onUndo: () => void;
  onDismiss: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, locale, onUndo, onDismiss }) => {
  if (!toast) return null;
  return (
    <div className="os-toast" role="status" aria-live="polite">
      <span className="os-toast-text">{toast.text}</span>
      <div className="os-toast-actions">
        {toast.actions?.map((act, i) => (
          <button
            key={i}
            type="button"
            className="os-toast-btn primary"
            onClick={() => {
              dismissAndRun(act.onClick, onDismiss);
            }}
          >
            {act.label}
          </button>
        ))}
        {toast.canUndo && (
          <button
            type="button"
            className="os-toast-btn"
            onClick={() => {
              onUndo();
              onDismiss();
            }}
          >
            {t(locale, 'toast.undo')}
          </button>
        )}
        <button type="button" className="os-toast-close" onClick={onDismiss} aria-label="Dismiss">
          <X size={14} />
        </button>
      </div>
    </div>
  );
};

function dismissAndRun(fn: () => void, dismiss: () => void) {
  dismiss();
  fn();
}
