import React from 'react';
import { EmptyState } from '../components/common/EmptyState';
import { DashboardInsights } from '../components/dashboard/DashboardInsights';
import { DashboardStats } from '../components/dashboard/DashboardStats';
import { EquipmentTable } from '../components/equipment/EquipmentTable';
import { SearchFilterBar } from '../components/equipment/SearchFilterBar';

export function DashboardPage({
  activeView,
  equipment,
  filteredEquipment,
  stats,
  activities,
  searchInputRef,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  categoryFilter,
  onCategoryChange,
  hasActiveFilters,
  onClearFilters,
  onKpiCardClick,
  onInspectItem,
  onEditItem,
  onDeleteItem,
  onQuickStatusChange,
  onMarkActive,
  onOpenReports,
  onOpenAddForm,
  tableDensity,
  pageSize,
  isDemoDataset,
  onClearDemoData,
}) {
  return (
    <div className="page-transition-wrap">
      {isDemoDataset && activeView === 'dashboard' && (
        <div className="demo-banner" role="note">
          <span>
            <strong>Initial Demo Dataset:</strong> Showing 5 sample equipment
            records for quick evaluation. Add your own assets or clear demo
            data anytime.
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-xs"
            onClick={onClearDemoData}
          >
            Clear Demo Data
          </button>
        </div>
      )}

      <DashboardStats
        stats={stats}
        statusFilter={statusFilter}
        activeView={activeView}
        onSelectStatus={onKpiCardClick}
      />

      {activeView === 'dashboard' && !hasActiveFilters && (
        <DashboardInsights
          stats={stats}
          activities={activities}
          statusFilter={statusFilter}
          categoryFilter={categoryFilter}
          onSelectStatus={onStatusChange}
          onSelectCategory={onCategoryChange}
          onInspectItem={onInspectItem}
          onMarkActive={onMarkActive}
          onOpenReports={onOpenReports}
        />
      )}

      <div className="directory-card">
        <SearchFilterBar
          searchInputRef={searchInputRef}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          statusFilter={statusFilter}
          onStatusChange={onStatusChange}
          categoryFilter={categoryFilter}
          onCategoryChange={onCategoryChange}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={onClearFilters}
          onAddClick={onOpenAddForm}
          visibleCount={filteredEquipment.length}
          totalCount={equipment.length}
        />

        {equipment.length === 0 ? (
          <EmptyState
            variant="empty"
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            categoryFilter={categoryFilter}
            onAddClick={onOpenAddForm}
            onClearFilters={onClearFilters}
          />
        ) : filteredEquipment.length === 0 ? (
          <EmptyState
            variant="no-results"
            searchQuery={searchQuery}
            statusFilter={statusFilter}
            categoryFilter={categoryFilter}
            onAddClick={onOpenAddForm}
            onClearFilters={onClearFilters}
          />
        ) : (
          <EquipmentTable
            records={filteredEquipment}
            density={tableDensity}
            defaultPageSize={pageSize}
            onInspect={onInspectItem}
            onEdit={onEditItem}
            onDelete={onDeleteItem}
            onQuickStatusChange={onQuickStatusChange}
          />
        )}
      </div>
    </div>
  );
}
