import React, { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Cpu,
  Hash,
  Layers,
  MapPin,
  PauseCircle,
  Pencil,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import { EQUIPMENT_STATUSES } from '../../utils/constants';
import { formatDateTime } from '../../utils/formatters';

export function EquipmentDrawer({
  item,
  onClose,
  onEdit,
  onDelete,
  onQuickStatusChange,
}) {
  const [renderedItem, setRenderedItem] = useState(item);
  const [isClosing, setIsClosing] = useState(false);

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
      }, 170);
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [item, renderedItem]);

  useEffect(() => {
    if (!item) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, onClose]);

  if (!renderedItem) {
    return null;
  }

  return (
    <div
      className={`drawer-backdrop ${isClosing ? 'modal-backdrop-closing' : ''}`}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <aside
        className={`detail-drawer ${isClosing ? 'detail-drawer-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-equipment-title"
      >
        <div className="drawer-header">
          <div className="drawer-header-leading">
            <div className="modal-title-icon" aria-hidden="true">
              <Cpu size={18} />
            </div>
            <div>
              <span className="mono-id">{renderedItem.id}</span>
              <h2 id="drawer-equipment-title" className="drawer-title">
                {renderedItem.name}
              </h2>
            </div>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close equipment details"
            data-tooltip="Close (Esc)"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="drawer-section">
            <div className="drawer-section-label">Quick Status Update</div>
            <div className="drawer-status-pills">
              {EQUIPMENT_STATUSES.map((statusOption) => {
                const isActive = renderedItem.status === statusOption;
                const Icon =
                  statusOption === 'Active'
                    ? CheckCircle2
                    : statusOption === 'Under Maintenance'
                      ? Wrench
                      : PauseCircle;

                return (
                  <button
                    key={statusOption}
                    type="button"
                    className={`drawer-status-btn ${
                      isActive ? 'drawer-status-btn-active' : ''
                    }`}
                    onClick={() => onQuickStatusChange(renderedItem, statusOption)}
                    aria-pressed={isActive}
                  >
                    <Icon size={14} aria-hidden="true" />
                    <span>{statusOption}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="drawer-section">
            <div className="drawer-section-label">Asset Specifications</div>
            <dl className="drawer-spec-list">
              <div className="drawer-spec-row">
                <dt>
                  <Hash size={14} aria-hidden="true" /> Serial Number
                </dt>
                <dd className="mono-serial">{renderedItem.serialNumber}</dd>
              </div>
              <div className="drawer-spec-row">
                <dt>
                  <Layers size={14} aria-hidden="true" /> Category
                </dt>
                <dd>{renderedItem.category}</dd>
              </div>
              <div className="drawer-spec-row">
                <dt>
                  <MapPin size={14} aria-hidden="true" /> Location
                </dt>
                <dd>{renderedItem.location}</dd>
              </div>
              <div className="drawer-spec-row">
                <dt>
                  <Calendar size={14} aria-hidden="true" /> Created Date
                </dt>
                <dd>{formatDateTime(renderedItem.createdAt)}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="drawer-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              onClose();
              onEdit(renderedItem);
            }}
          >
            <Pencil size={14} aria-hidden="true" />
            <span>Edit Equipment</span>
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {
              onClose();
              onDelete(renderedItem);
            }}
          >
            <Trash2 size={14} aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
