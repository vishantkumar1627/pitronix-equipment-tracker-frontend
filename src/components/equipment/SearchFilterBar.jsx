import React from 'react';
import { Plus, RotateCcw, Search, X } from 'lucide-react';
import {
  CATEGORY_FILTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
} from '../../utils/constants';

export function SearchFilterBar({
  searchInputRef,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  categoryFilter,
  onCategoryChange,
  hasActiveFilters,
  onClearFilters,
  onAddClick,
  visibleCount,
  totalCount,
}) {
  return (
    <section className="table-toolbar" aria-label="Search and filter equipment">
      <div className="toolbar-top">
        <div className="toolbar-title-group">
          <h2 className="toolbar-heading">Equipment Directory</h2>
          <span className="toolbar-count" aria-live="polite">
            Showing <strong>{visibleCount}</strong> of{' '}
            <strong>{totalCount}</strong>{' '}
            {totalCount === 1 ? 'record' : 'records'}
          </span>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm toolbar-new-btn"
          onClick={onAddClick}
        >
          <Plus size={15} aria-hidden="true" />
          <span>New Asset</span>
        </button>
      </div>

      <div className="filter-controls">
        <div className="filter-field filter-search">
          <label htmlFor="equipment-search" className="filter-label">
            Search Equipment
          </label>
          <div className="search-input-wrapper">
            <Search size={15} className="search-icon" aria-hidden="true" />
            <input
              ref={searchInputRef}
              id="equipment-search"
              type="search"
              className="form-input search-input"
              placeholder="Search by name or serial number..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => onSearchChange('')}
                aria-label="Clear search query"
                data-tooltip="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        <div className="filter-field filter-select-group">
          <label htmlFor="status-filter" className="filter-label">
            Status
          </label>
          <select
            id="status-filter"
            className="form-select"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value)}
          >
            {STATUS_FILTER_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field filter-select-group">
          <label htmlFor="category-filter" className="filter-label">
            Category
          </label>
          <select
            id="category-filter"
            className="form-select"
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
          >
            {CATEGORY_FILTER_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option === 'All' ? 'All Categories' : option}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClearFilters}
            disabled={!hasActiveFilters}
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span>Clear Filters</span>
          </button>
        </div>
      </div>
    </section>
  );
}
