import React from 'react';
import { FilterX, PackagePlus, Plus, RotateCcw, SearchX } from 'lucide-react';

export function EmptyState({
  variant,
  searchQuery,
  statusFilter,
  categoryFilter,
  onAddClick,
  onClearFilters,
}) {
  const isEmpty = variant === 'empty';
  const hasSearch = Boolean(searchQuery.trim());
  const isCategoryOrStatusOnly =
    !isEmpty && !hasSearch && (categoryFilter !== 'All' || statusFilter !== 'All');

  let Icon = PackagePlus;
  let title = 'No equipment added yet';
  let description =
    'Your equipment inventory is currently empty. Add your first equipment record to begin tracking assets.';

  if (!isEmpty && hasSearch) {
    Icon = SearchX;
    title = 'No matching equipment found';
    description = `No equipment matches "${searchQuery.trim()}"${
      statusFilter !== 'All' ? ` with status "${statusFilter}"` : ''
    }${
      categoryFilter !== 'All' ? ` in "${categoryFilter}"` : ''
    }. Try adjusting your search or clearing active filters.`;
  } else if (isCategoryOrStatusOnly) {
    Icon = FilterX;
    title =
      categoryFilter !== 'All'
        ? `No equipment found in ${categoryFilter}`
        : `No ${statusFilter.toLowerCase()} equipment found`;
    description =
      'There are currently no records matching this view filter. Clear active filters to view all equipment.';
  }

  return (
    <div className="empty-state" role="region" aria-live="polite">
      <div className="empty-state-icon" aria-hidden="true">
        <Icon size={26} strokeWidth={1.8} />
      </div>

      <h3 className="empty-state-title">{title}</h3>
      <p className="empty-state-description">{description}</p>

      <div className="empty-state-actions">
        {isEmpty ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddClick}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Add Equipment</span>
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClearFilters}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Clear Filters</span>
          </button>
        )}
      </div>
    </div>
  );
}
