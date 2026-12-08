import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  MoreHorizontal,
  PauseCircle,
  Pencil,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  EQUIPMENT_STATUSES,
  PAGE_SIZE_OPTIONS,
} from '../../utils/constants';
import { formatDate } from '../../utils/formatters';

function getStatusMeta(status) {
  if (status === 'Active') {
    return { toneClass: 'badge-success', Icon: CheckCircle2 };
  }
  if (status === 'Under Maintenance') {
    return { toneClass: 'badge-warning', Icon: Wrench };
  }
  return { toneClass: 'badge-neutral', Icon: PauseCircle };
}

function StatusDropdown({ item, onQuickStatusChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const { toneClass, Icon } = getStatusMeta(item.status);

  const toggleMenu = (e) => {
    e.stopPropagation();
    if (!isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward = spaceBelow < 150 && rect.top > 210;
      const leftPos = Math.min(rect.left, Math.max(8, window.innerWidth - 196));

      setMenuStyle({
        position: 'fixed',
        left: `${leftPos}px`,
        ...(openUpward
          ? { bottom: `${window.innerHeight - rect.top + 6}px` }
          : { top: `${Math.max(66, rect.bottom + 6)}px` }),
      });
    }
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      const inTrigger =
        containerRef.current && containerRef.current.contains(event.target);
      const inMenu = menuRef.current && menuRef.current.contains(event.target);
      if (!inTrigger && !inMenu) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleResize = () => {
      setIsOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen]);

  const menuElement = isOpen ? (
    <ul
      ref={menuRef}
      className="status-menu"
      style={menuStyle || undefined}
      role="listbox"
      aria-label={`Select status for ${item.name}`}
      onClick={(e) => e.stopPropagation()}
    >
      {EQUIPMENT_STATUSES.map((statusOption) => {
        const optionMeta = getStatusMeta(statusOption);
        const OptionIcon = optionMeta.Icon;
        const isCurrent = item.status === statusOption;

        return (
          <li key={statusOption} role="option" aria-selected={isCurrent}>
            <button
              type="button"
              className={`status-menu-item ${
                isCurrent ? 'status-menu-item-active' : ''
              }`}
              onClick={() => {
                setIsOpen(false);
                onQuickStatusChange(item, statusOption);
              }}
            >
              <span className="status-menu-leading">
                <OptionIcon size={13} aria-hidden="true" />
                <span>{statusOption}</span>
              </span>
              {isCurrent && <Check size={13} aria-hidden="true" />}
            </button>
          </li>
        );
      })}
    </ul>
  ) : null;

  return (
    <div
      className="status-dropdown"
      ref={containerRef}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        ref={triggerRef}
        type="button"
        className={`status-badge status-trigger ${toneClass}`}
        onClick={toggleMenu}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={`Change status for ${item.name}, current status ${item.status}`}
        title="Click to change status"
      >
        <Icon size={12} strokeWidth={2.3} aria-hidden="true" />
        <span>{item.status}</span>
        <ChevronDown
          size={12}
          className={`status-chevron ${isOpen ? 'status-chevron-open' : ''}`}
          aria-hidden="true"
        />
      </button>

      {menuElement &&
        (typeof document !== 'undefined'
          ? createPortal(menuElement, document.body)
          : menuElement)}
    </div>
  );
}

function RowOverflowMenu({ item, onInspect, onEdit, onDelete, onQuickStatusChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const toggleMenu = (e) => {
    e.stopPropagation();
    if (!isOpen && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const spaceBelow = window.innerHeight - rect.bottom;
      const openUpward = spaceBelow < 210 && rect.top > 260;
      const leftPos = Math.max(8, rect.right - 190);

      setMenuStyle({
        position: 'fixed',
        left: `${leftPos}px`,
        ...(openUpward
          ? { bottom: `${window.innerHeight - rect.top + 6}px` }
          : { top: `${Math.max(66, rect.bottom + 6)}px` }),
      });
    }
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      const inTrigger =
        containerRef.current && containerRef.current.contains(event.target);
      const inMenu = menuRef.current && menuRef.current.contains(event.target);
      if (!inTrigger && !inMenu) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleResize = () => {
      setIsOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [isOpen]);

  const menuElement = isOpen ? (
    <div
      ref={menuRef}
      className="row-overflow-menu"
      style={menuStyle || undefined}
      role="menu"
      aria-label={`Row actions for ${item.name}`}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        role="menuitem"
        className="status-menu-item"
        onClick={() => {
          setIsOpen(false);
          onInspect(item);
        }}
      >
        <span className="status-menu-leading">
          <Eye size={13} aria-hidden="true" />
          <span>View Details</span>
        </span>
      </button>
      <button
        type="button"
        role="menuitem"
        className="status-menu-item"
        onClick={() => {
          setIsOpen(false);
          onEdit(item);
        }}
      >
        <span className="status-menu-leading">
          <Pencil size={13} aria-hidden="true" />
          <span>Edit Record</span>
        </span>
      </button>
      <div className="menu-divider" role="separator" />
      {EQUIPMENT_STATUSES.filter((s) => s !== item.status).map((status) => (
        <button
          key={status}
          type="button"
          role="menuitem"
          className="status-menu-item"
          onClick={() => {
            setIsOpen(false);
            onQuickStatusChange(item, status);
          }}
        >
          <span>Set {status}</span>
        </button>
      ))}
      <div className="menu-divider" role="separator" />
      <button
        type="button"
        role="menuitem"
        className="status-menu-item status-menu-item-danger"
        onClick={() => {
          setIsOpen(false);
          onDelete(item);
        }}
      >
        <span className="status-menu-leading">
          <Trash2 size={13} aria-hidden="true" />
          <span>Delete Record</span>
        </span>
      </button>
    </div>
  ) : null;

  return (
    <div
      className="row-more-wrap"
      ref={containerRef}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        ref={triggerRef}
        type="button"
        className="action-btn action-btn-more"
        onClick={toggleMenu}
        aria-label={`More actions for ${item.name}`}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        data-tooltip="More actions"
      >
        <MoreHorizontal size={14} aria-hidden="true" />
      </button>

      {menuElement &&
        (typeof document !== 'undefined'
          ? createPortal(menuElement, document.body)
          : menuElement)}
    </div>
  );
}

const COLUMNS = [
  { key: 'id', label: 'Equipment ID' },
  { key: 'name', label: 'Equipment Name' },
  { key: 'serialNumber', label: 'Serial Number' },
  { key: 'category', label: 'Category' },
  { key: 'status', label: 'Status' },
  { key: 'location', label: 'Location' },
  { key: 'createdAt', label: 'Created Date' },
];

export function EquipmentTable({
  records,
  density = 'comfortable',
  defaultPageSize = 10,
  onInspect,
  onEdit,
  onDelete,
  onQuickStatusChange,
}) {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  useEffect(() => {
    setPageSize(defaultPageSize);
    setCurrentPage(1);
  }, [defaultPageSize]);

  const sortedRecords = useMemo(() => {
    if (!sortConfig.key) {
      return records;
    }

    const { key, direction } = sortConfig;
    const multiplier = direction === 'asc' ? 1 : -1;

    return [...records].sort((a, b) => {
      if (key === 'createdAt') {
        return (
          (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) *
          multiplier
        );
      }

      const valA = String(a[key] || '').toLowerCase();
      const valB = String(b[key] || '').toLowerCase();
      return valA.localeCompare(valB, undefined, { numeric: true }) * multiplier;
    });
  }, [records, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sortedRecords.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedRecords = useMemo(() => {
    const startIndex = (safePage - 1) * pageSize;
    return sortedRecords.slice(startIndex, startIndex + pageSize);
  }, [sortedRecords, safePage, pageSize]);

  const handleSort = (columnKey) => {
    setSortConfig((prev) => {
      if (prev.key === columnKey) {
        if (prev.direction === 'asc') {
          return { key: columnKey, direction: 'desc' };
        }
        return { key: null, direction: 'asc' };
      }
      return { key: columnKey, direction: 'asc' };
    });
    setCurrentPage(1);
  };

  const startItem = sortedRecords.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, sortedRecords.length);

  return (
    <div className={`table-shell table-density-${density}`}>
      <div className="table-responsive">
        <table className="equipment-table" aria-label="Equipment records">
          <thead>
            <tr>
              {COLUMNS.map((col) => {
                const isSorted = sortConfig.key === col.key;
                const ariaSort = isSorted
                  ? sortConfig.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none';

                return (
                  <th key={col.key} scope="col" aria-sort={ariaSort}>
                    <button
                      type="button"
                      className={`sort-header-btn ${
                        isSorted ? 'sort-header-active' : ''
                      }`}
                      onClick={() => handleSort(col.key)}
                    >
                      <span>{col.label}</span>
                      {isSorted ? (
                        sortConfig.direction === 'asc' ? (
                          <ArrowUp size={12} aria-hidden="true" />
                        ) : (
                          <ArrowDown size={12} aria-hidden="true" />
                        )
                      ) : (
                        <ArrowUpDown
                          size={12}
                          className="sort-idle-icon"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </th>
                );
              })}
              <th scope="col" className="col-actions">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {paginatedRecords.map((item) => (
              <tr
                key={item.id}
                className="table-row-interactive"
                onClick={() => onInspect && onInspect(item)}
              >
                <td data-label="Equipment ID">
                  <span className="mono-id">{item.id}</span>
                </td>
                <td data-label="Equipment Name">
                  <span className="equipment-name">{item.name}</span>
                </td>
                <td data-label="Serial Number">
                  <span className="mono-serial">{item.serialNumber}</span>
                </td>
                <td data-label="Category">
                  <span className="category-chip">{item.category}</span>
                </td>
                <td data-label="Status">
                  <StatusDropdown
                    item={item}
                    onQuickStatusChange={onQuickStatusChange}
                  />
                </td>
                <td data-label="Location">
                  <span className="location-cell">
                    <MapPin
                      size={13}
                      className="location-icon"
                      aria-hidden="true"
                    />
                    <span>{item.location}</span>
                  </span>
                </td>
                <td data-label="Created Date">
                  <span className="date-cell">{formatDate(item.createdAt)}</span>
                </td>
                <td
                  data-label="Actions"
                  className="col-actions"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="row-actions">
                    <button
                      type="button"
                      className="action-btn action-btn-view"
                      onClick={() => onInspect && onInspect(item)}
                      aria-label={`View ${item.name}`}
                      data-tooltip={`View ${item.name}`}
                    >
                      <Eye size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="action-btn action-btn-edit"
                      onClick={() => onEdit(item)}
                      aria-label={`Edit ${item.name}`}
                      data-tooltip={`Edit ${item.name}`}
                    >
                      <Pencil size={14} aria-hidden="true" />
                      <span className="action-btn-label">Edit</span>
                    </button>
                    <button
                      type="button"
                      className="action-btn action-btn-delete"
                      onClick={() => onDelete(item)}
                      aria-label={`Delete ${item.name}`}
                      data-tooltip={`Delete ${item.name}`}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      <span className="action-btn-label">Delete</span>
                    </button>
                    <RowOverflowMenu
                      item={item}
                      onInspect={onInspect}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onQuickStatusChange={onQuickStatusChange}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="pagination-bar" aria-label="Table pagination">
        <div className="pagination-info">
          <span>
            Showing <strong>{startItem}</strong>–<strong>{endItem}</strong> of{' '}
            <strong>{sortedRecords.length}</strong>
          </span>
          <label className="page-size-label">
            <span>Rows:</span>
            <select
              className="page-size-select"
              aria-label="Rows per page"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="pagination-controls">
          <button
            type="button"
            className="btn btn-secondary btn-xs"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={safePage <= 1}
            aria-label="Previous page"
          >
            <ChevronLeft size={14} aria-hidden="true" />
            <span>Prev</span>
          </button>

          <span className="pagination-page-indicator">
            Page <strong>{safePage}</strong> of <strong>{totalPages}</strong>
          </span>

          <button
            type="button"
            className="btn btn-secondary btn-xs"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage >= totalPages}
            aria-label="Next page"
          >
            <span>Next</span>
            <ChevronRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
