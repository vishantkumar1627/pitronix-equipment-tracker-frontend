import React from 'react';
import { AlertCircle, CheckCircle2, RotateCcw, X } from 'lucide-react';

export function Toast({ notifications, onDismiss }) {
  if (!notifications || notifications.length === 0) {
    return null;
  }

  return (
    <div className="toast-container" aria-label="Notifications">
      {notifications.map((toast) => {
        const isError = toast.type === 'error';
        return (
          <div
            key={toast.id}
            className={`toast toast-${toast.type} ${
              toast.exiting ? 'toast-exiting' : ''
            }`}
            role={isError ? 'alert' : 'status'}
            aria-live={isError ? 'assertive' : 'polite'}
          >
            <div className="toast-icon" aria-hidden="true">
              {isError ? (
                <AlertCircle size={18} />
              ) : (
                <CheckCircle2 size={18} />
              )}
            </div>

            <div className="toast-content">
              <div className="toast-title">
                <span className="sr-only">
                  {isError ? 'Error: ' : 'Success: '}
                </span>
                {toast.title}
              </div>
              <div className="toast-message">{toast.message}</div>
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  className="toast-action-btn"
                  onClick={() => {
                    toast.onAction();
                    onDismiss(toast.id);
                  }}
                >
                  <RotateCcw size={12} aria-hidden="true" />
                  <span>{toast.actionLabel}</span>
                </button>
              )}
            </div>

            <button
              type="button"
              className="icon-button toast-close"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
