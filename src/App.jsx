import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DeleteConfirmation } from './components/common/DeleteConfirmation';
import { Toast } from './components/common/Toast';
import { EquipmentDrawer } from './components/equipment/EquipmentDrawer';
import { EquipmentForm } from './components/equipment/EquipmentForm';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { useActivityAndAlerts } from './hooks/useActivityAndAlerts';
import { useEquipment } from './hooks/useEquipment';
import { useSettings } from './hooks/useSettings';
import { useTheme } from './hooks/useTheme';
import { DashboardPage } from './pages/DashboardPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';
import {
  getStoredValue,
  setStoredValue,
} from './services/preferencesStorage';
import { SIDEBAR_STORAGE_KEY } from './utils/constants';
import { exportEquipmentToCsv } from './utils/exportCsv';

const VIEW_TITLES = {
  dashboard: 'Equipment Overview',
  All: 'All Equipment',
  Active: 'Active Equipment',
  'Under Maintenance': 'Under Maintenance',
  Inactive: 'Inactive Equipment',
  reports: 'Reports & Analytics',
  settings: 'Workspace Settings',
};

function readInitialSidebarCollapsed() {
  return getStoredValue(SIDEBAR_STORAGE_KEY, 'false') === 'true';
}

export function App() {
  const { isDark, setTheme, toggleTheme } = useTheme();
  const { settings, updateSetting } = useSettings();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    readInitialSidebarCollapsed
  );
  const [selectedRootView, setSelectedRootView] = useState('dashboard');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [inspectedItemId, setInspectedItemId] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const toastCounterRef = useRef(0);
  const searchInputRef = useRef(null);
  const globalSearchRef = useRef(null);
  const mutationBridgeRef = useRef(null);

  useEffect(() => {
    setStoredValue(SIDEBAR_STORAGE_KEY, String(isSidebarCollapsed));
  }, [isSidebarCollapsed]);

  const dismissToast = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, exiting: true } : item))
    );
    window.setTimeout(() => {
      setNotifications((prev) => prev.filter((item) => item.id !== id));
    }, 180);
  }, []);

  const addToast = useCallback(
    ({ type, title, message, actionLabel, onAction }) => {
      if (type !== 'error' && !settings.toastEnabled) {
        return;
      }

      toastCounterRef.current += 1;
      const id = `toast-${toastCounterRef.current}`;

      setNotifications((prev) => [
        ...prev.slice(-2),
        { id, type, title, message, actionLabel, onAction, exiting: false },
      ]);

      window.setTimeout(() => {
        dismissToast(id);
      }, 4800);
    },
    [dismissToast, settings.toastEnabled]
  );

  const handleEquipmentMutation = useCallback((event) => {
    if (mutationBridgeRef.current) {
      mutationBridgeRef.current(event);
    }
  }, []);

  const {
    equipment,
    filteredEquipment,
    stats,
    searchQuery,
    setSearchQuery,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    hasActiveFilters,
    clearFilters,
    storageError,
    corruptedRaw,
    isDemoDataset,
    addEquipment,
    updateEquipment,
    deleteEquipment,
    clearAllEquipment,
    resetSampleEquipment,
    recoverCorruptedStorage,
    downloadCorruptedBackup,
  } = useEquipment(addToast, handleEquipmentMutation);

  const {
    activities,
    alerts,
    unreadCount,
    recordActivity,
    pushAlert,
    removeAlertsForEquipment,
    markAlertRead,
    markAllAlertsRead,
    clearAlerts,
  } = useActivityAndAlerts(equipment, settings.statusAlertsEnabled);

  useEffect(() => {
    mutationBridgeRef.current = (event) => {
      if (!event) {
        return;
      }
      if (event.type === 'added' && event.record) {
        recordActivity({
          action: 'added',
          equipmentId: event.record.id,
          equipmentName: event.record.name,
          detail: `Added in ${event.record.location} (${event.record.serialNumber})`,
        });
        if (event.record.status === 'Under Maintenance') {
          pushAlert({
            equipmentId: event.record.id,
            severity: 'warning',
            title: 'Maintenance Attention',
            message: `${event.record.name} (${event.record.serialNumber}) was registered Under Maintenance.`,
          });
        } else if (event.record.status === 'Inactive') {
          pushAlert({
            equipmentId: event.record.id,
            severity: 'info',
            title: 'Inactive Equipment',
            message: `${event.record.name} (${event.record.serialNumber}) was registered as Inactive.`,
          });
        }
      } else if (
        (event.type === 'updated' || event.type === 'status') &&
        event.record
      ) {
        const statusChanged =
          event.previousRecord &&
          event.previousRecord.status !== event.record.status;
        recordActivity({
          action: statusChanged ? 'status' : 'updated',
          equipmentId: event.record.id,
          equipmentName: event.record.name,
          detail: statusChanged
            ? `Status changed from ${event.previousRecord.status} to ${event.record.status}`
            : `Updated details (${event.record.serialNumber})`,
        });

        if (statusChanged && event.record.status === 'Active') {
          removeAlertsForEquipment(event.record.id);
        } else if (
          statusChanged &&
          event.record.status === 'Under Maintenance'
        ) {
          removeAlertsForEquipment(event.record.id);
          pushAlert({
            equipmentId: event.record.id,
            severity: 'warning',
            title: 'Moved to Under Maintenance',
            message: `${event.record.name} (${event.record.serialNumber}) requires maintenance attention.`,
          });
        } else if (statusChanged && event.record.status === 'Inactive') {
          removeAlertsForEquipment(event.record.id);
          pushAlert({
            equipmentId: event.record.id,
            severity: 'info',
            title: 'Marked Inactive',
            message: `${event.record.name} (${event.record.serialNumber}) was marked Inactive.`,
          });
        }
      } else if (event.type === 'deleted' && event.record) {
        removeAlertsForEquipment(event.record.id);
        recordActivity({
          action: 'deleted',
          equipmentId: event.record.id,
          equipmentName: event.record.name,
          detail: `Removed from inventory (${event.record.serialNumber})`,
        });
      } else if (event.type === 'restored' && event.record) {
        recordActivity({
          action: 'restored',
          equipmentId: event.record.id,
          equipmentName: event.record.name,
          detail: `Restored to inventory (${event.record.serialNumber})`,
        });
      } else if (event.type === 'cleared') {
        clearAlerts();
        recordActivity({
          action: 'deleted',
          equipmentId: 'ALL',
          equipmentName: 'Inventory Cleared',
          detail: 'All equipment records were removed',
        });
      } else if (event.type === 'restored_sample') {
        clearAlerts();
        recordActivity({
          action: 'restored',
          equipmentId: 'SAMPLE',
          equipmentName: 'Sample Data Restored',
          detail: 'Default sample equipment records reloaded',
        });
      }
    };
  }, [recordActivity, pushAlert, removeAlertsForEquipment, clearAlerts]);

  const inspectedItem = inspectedItemId
    ? equipment.find((item) => item.id === inspectedItemId) || null
    : null;

  useEffect(() => {
    const handleGlobalKeyDown = (event) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const tagName = event.target?.tagName?.toLowerCase();
      if (tagName === 'input' || tagName === 'textarea' || tagName === 'select') {
        return;
      }
      if (isFormOpen || deletingItem || inspectedItem) {
        return;
      }
      event.preventDefault();
      if (searchInputRef.current) {
        searchInputRef.current.focus();
      } else {
        globalSearchRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [isFormOpen, deletingItem, inspectedItem]);

  const activeView =
    selectedRootView === 'reports' || selectedRootView === 'settings'
      ? selectedRootView
      : statusFilter === 'All'
        ? selectedRootView
        : statusFilter;

  const pageTitle = VIEW_TITLES[activeView] || 'Equipment Overview';

  const handleSelectView = useCallback(
    (viewId) => {
      if (viewId === 'reports' || viewId === 'settings') {
        setSelectedRootView(viewId);
      } else if (viewId === 'dashboard') {
        setSelectedRootView('dashboard');
        clearFilters();
      } else if (viewId === 'All') {
        setSelectedRootView('All');
        setStatusFilter('All');
      } else {
        setSelectedRootView('All');
        setStatusFilter(viewId);
      }
      if (
        typeof window !== 'undefined' &&
        typeof window.scrollTo === 'function'
      ) {
        window.scrollTo({ top: 0 });
      }
    },
    [clearFilters, setStatusFilter]
  );

  const handleGlobalSearchChange = useCallback(
    (nextQuery) => {
      setSearchQuery(nextQuery);
      if (
        nextQuery.trim().length > 0 &&
        (selectedRootView === 'reports' || selectedRootView === 'settings')
      ) {
        setSelectedRootView('All');
      }
    },
    [selectedRootView, setSearchQuery]
  );

  const handleStatusChange = useCallback(
    (nextStatus) => {
      if (nextStatus === 'All' && selectedRootView === 'dashboard') {
        setSelectedRootView('dashboard');
      } else if (nextStatus === 'All') {
        setSelectedRootView('All');
      }
      setStatusFilter(nextStatus);
    },
    [selectedRootView, setStatusFilter]
  );

  const handleKpiCardClick = useCallback(
    (targetStatus) => {
      if (targetStatus === 'All') {
        setSelectedRootView('All');
        setStatusFilter('All');
      } else {
        setSelectedRootView('All');
        setStatusFilter(targetStatus);
      }
    },
    [setStatusFilter]
  );

  const handleQuickStatusChange = useCallback(
    (item, nextStatus) => {
      if (item.status === nextStatus) {
        return;
      }
      updateEquipment(item.id, {
        name: item.name,
        serialNumber: item.serialNumber,
        category: item.category,
        status: nextStatus,
        location: item.location,
      });
    },
    [updateEquipment]
  );

  const handleMarkActive = useCallback(
    (item) => {
      handleQuickStatusChange(item, 'Active');
    },
    [handleQuickStatusChange]
  );

  const handleExportCsv = useCallback(() => {
    const result = exportEquipmentToCsv(equipment);
    addToast({
      type: result.success ? 'success' : 'error',
      title: result.success ? 'Report Exported' : 'Export Failed',
      message: result.success
        ? `Downloaded ${result.filename} (${equipment.length} records).`
        : 'Unable to export CSV report in this browser.',
    });
  }, [equipment, addToast]);

  const handleOpenAddForm = useCallback(() => {
    setEditingItem(null);
    setIsFormOpen(true);
  }, []);

  const handleOpenEditForm = useCallback((item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  }, []);

  const handleCloseForm = useCallback(() => {
    setIsFormOpen(false);
    setEditingItem(null);
  }, []);

  const handleValidationError = useCallback(
    (message) => {
      addToast({
        type: 'error',
        title: 'Validation Error',
        message,
      });
    },
    [addToast]
  );

  const handleSaveEquipment = useCallback(
    (values) => {
      const result = editingItem
        ? updateEquipment(editingItem.id, values)
        : addEquipment(values);

      if (result.success) {
        setIsFormOpen(false);
        setEditingItem(null);
      }

      return result;
    },
    [editingItem, updateEquipment, addEquipment]
  );

  const handleConfirmDelete = useCallback(
    (id) => {
      deleteEquipment(id);
      if (inspectedItemId === id) {
        setInspectedItemId(null);
      }
      setDeletingItem(null);
    },
    [deleteEquipment, inspectedItemId]
  );

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        activeView={activeView}
        onSelectView={handleSelectView}
        stats={stats}
        hasStorageError={Boolean(storageError)}
      />

      <div className="app-content">
        <Header
          pageTitle={pageTitle}
          totalCount={stats.total}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onAddClick={handleOpenAddForm}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
          searchQuery={searchQuery}
          onGlobalSearchChange={handleGlobalSearchChange}
          globalSearchRef={globalSearchRef}
          alerts={alerts}
          unreadCount={unreadCount}
          onMarkAlertRead={markAlertRead}
          onMarkAllAlertsRead={markAllAlertsRead}
          onClearAlerts={clearAlerts}
          onNavigate={handleSelectView}
          onExportCsv={handleExportCsv}
        />

        <main id="main-content" className="main-workspace" tabIndex={-1}>
          {storageError && (
            <div className="storage-banner" role="alert">
              <div className="storage-banner-text">
                <strong>Storage Alert:</strong> {storageError}
              </div>
              {corruptedRaw && (
                <div className="storage-banner-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-xs"
                    onClick={downloadCorruptedBackup}
                  >
                    Download Raw Backup
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-xs"
                    onClick={recoverCorruptedStorage}
                  >
                    Reset Storage
                  </button>
                </div>
              )}
            </div>
          )}

          {activeView === 'reports' ? (
            <ReportsPage
              equipment={equipment}
              stats={stats}
              onExportCsv={handleExportCsv}
              onInspectItem={(item) => setInspectedItemId(item.id)}
              onAddClick={handleOpenAddForm}
            />
          ) : activeView === 'settings' ? (
            <SettingsPage
              isDark={isDark}
              onSetTheme={setTheme}
              isSidebarCollapsed={isSidebarCollapsed}
              onSetSidebarCollapsed={setIsSidebarCollapsed}
              settings={settings}
              onUpdateSetting={updateSetting}
              equipmentCount={equipment.length}
              onExportCsv={handleExportCsv}
              onRestoreSampleData={resetSampleEquipment}
              onClearAllEquipment={clearAllEquipment}
            />
          ) : (
            <DashboardPage
              activeView={activeView}
              equipment={equipment}
              filteredEquipment={filteredEquipment}
              stats={stats}
              activities={activities}
              searchInputRef={searchInputRef}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              statusFilter={statusFilter}
              onStatusChange={handleStatusChange}
              categoryFilter={categoryFilter}
              onCategoryChange={setCategoryFilter}
              hasActiveFilters={hasActiveFilters}
              onClearFilters={clearFilters}
              onKpiCardClick={handleKpiCardClick}
              onInspectItem={(item) => setInspectedItemId(item.id)}
              onEditItem={handleOpenEditForm}
              onDeleteItem={setDeletingItem}
              onQuickStatusChange={handleQuickStatusChange}
              onMarkActive={handleMarkActive}
              onOpenReports={() => handleSelectView('reports')}
              onOpenAddForm={handleOpenAddForm}
              tableDensity={settings.tableDensity}
              pageSize={settings.pageSize}
              isDemoDataset={isDemoDataset}
              onClearDemoData={clearAllEquipment}
            />
          )}
        </main>
      </div>

      <EquipmentDrawer
        item={inspectedItem}
        onClose={() => setInspectedItemId(null)}
        onEdit={handleOpenEditForm}
        onDelete={setDeletingItem}
        onQuickStatusChange={handleQuickStatusChange}
      />

      <EquipmentForm
        isOpen={isFormOpen}
        editingItem={editingItem}
        existingRecords={equipment}
        onSave={handleSaveEquipment}
        onValidationError={handleValidationError}
        onCancel={handleCloseForm}
      />

      <DeleteConfirmation
        item={deletingItem}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingItem(null)}
      />

      <Toast notifications={notifications} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
