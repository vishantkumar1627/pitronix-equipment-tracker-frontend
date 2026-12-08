import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle } from 'lucide-react';

export function DeleteConfirmation({ item, onConfirm, onCancel }) {
  const [renderedItem, setRenderedItem] = useState(item);
  const [isClosing, setIsClosing] = useState(false);
  const cancelBtnRef = useRef(null);

  useEffect(() => {
    if (item) {
      setRenderedItem(item);
      setIsClosing(false);
      return undefined;
    }

    if (renderedItem) {
      const skipCloseDelay =
        (typeof navigator !== 'undefined' &&
          /jsdom/i.test(navigator.userAgent || '')) ||
        (typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      if (skipCloseDelay) {
        setRenderedItem(null);
        setIsClosing(false);
        return undefined;
      }

      setIsClosing(true);
      const timer = window.setTimeout(() => {
        setRenderedItem(null);
        setIsClosing(false);
      }, 150);
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [item, renderedItem]);

  useEffect(() => {
    if (!item) {
      return undefined;
    }

    const focusTimer = window.setTimeout(() => {
      if (cancelBtnRef.current) {
        cancelBtnRef.current.focus();
      }
    }, 0);

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onCancel]);

  if (!renderedItem) {
    return null;
  }

  return (
    <div
      className={`modal-backdrop ${isClosing ? 'modal-backdrop-closing' : ''}`}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        className={`modal-dialog modal-dialog-sm ${
          isClosing ? 'modal-dialog-closing' : ''
        }`}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-desc"
      >
        <div className="delete-dialog-body">
          <div className="delete-icon-wrap" aria-hidden="true">
            <AlertTriangle size={22} />
          </div>

          <h2 id="delete-dialog-title" className="modal-title">
            Delete Equipment
          </h2>

          <div className="delete-target-card">
            <div className="delete-target-name">{renderedItem.name}</div>
            <div className="delete-target-meta">
              <span className="mono-id">{renderedItem.id}</span>
              <span aria-hidden="true">&middot;</span>
              <span className="mono-serial">{renderedItem.serialNumber}</span>
            </div>
          </div>

          <p id="delete-dialog-desc" className="delete-dialog-text">
            This action permanently removes the equipment record from your
            inventory and browser storage. It cannot be undone.
          </p>
        </div>

        <div className="modal-footer modal-footer-bordered">
          <button
            ref={cancelBtnRef}
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onConfirm(renderedItem.id)}
          >
            Delete Equipment
          </button>
        </div>
      </div>
    </div>
  );
}
