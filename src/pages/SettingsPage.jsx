import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Download,
  Layout,
  Moon,
  RotateCcw,
  Sun,
  Table2,
  Trash2,
} from 'lucide-react';
import { PAGE_SIZE_OPTIONS } from '../utils/constants';

export function SettingsPage({
  isDark,
  onSetTheme,
  isSidebarCollapsed,
  onSetSidebarCollapsed,
  settings,
  onUpdateSetting,
  equipmentCount,
  onExportCsv,
  onRestoreSampleData,
  onClearAllEquipment,
}) {
  const [confirmAction, setConfirmAction] = useState(null);

  return (
    <div className="page-transition-wrap">
      <div className="page-banner-bar">
        <div>
          <h2 className="section-heading">Workspace Settings</h2>
          <p className="section-subheading">
            Customize appearance, layout preferences, notifications, and stored
            equipment data.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        <section className="settings-card" aria-label="Appearance settings">
          <div className="settings-card-header">
            <div>
              <h3 className="insight-title">Appearance</h3>
              <p className="insight-subtitle">
                Choose light or dark theme (persisted independently)
              </p>
            </div>
          </div>

          <div className="settings-choice-row">
            <button
              type="button"
              className={`choice-tile ${!isDark ? 'choice-tile-active' : ''}`}
              onClick={() => onSetTheme('light')}
              aria-pressed={!isDark}
            >
              <Sun size={18} aria-hidden="true" />
              <div>
                <div className="choice-tile-title">Light Mode</div>
                <div className="choice-tile-desc">Clean neutral workspace</div>
              </div>
            </button>

            <button
              type="button"
              className={`choice-tile ${isDark ? 'choice-tile-active' : ''}`}
              onClick={() => onSetTheme('dark')}
              aria-pressed={isDark}
            >
              <Moon size={18} aria-hidden="true" />
              <div>
                <div className="choice-tile-title">Dark Mode</div>
                <div className="choice-tile-desc">Low-glare dark surfaces</div>
              </div>
            </button>
          </div>
        </section>

        <section className="settings-card" aria-label="Sidebar and table layout">
          <div className="settings-card-header">
            <div>
              <h3 className="insight-title">Layout &amp; Table Density</h3>
              <p className="insight-subtitle">
                Configure navigation rail and row spacing
              </p>
            </div>
            <Layout size={16} className="insight-header-icon" aria-hidden="true" />
          </div>

          <div className="settings-control-list">
            <div className="settings-row">
              <div>
                <div className="settings-row-title">Sidebar State</div>
                <div className="settings-row-desc">
                  Choose expanded labels or compact icon rail
                </div>
              </div>
              <div className="segmented-control">
                <button
                  type="button"
                  className={`segment-btn ${
                    !isSidebarCollapsed ? 'segment-btn-active' : ''
                  }`}
                  onClick={() => onSetSidebarCollapsed(false)}
                >
                  Expanded
                </button>
                <button
                  type="button"
                  className={`segment-btn ${
                    isSidebarCollapsed ? 'segment-btn-active' : ''
                  }`}
                  onClick={() => onSetSidebarCollapsed(true)}
                >
                  Collapsed
                </button>
              </div>
            </div>

            <div className="settings-row">
              <div>
                <div className="settings-row-title">Table Density</div>
                <div className="settings-row-desc">
                  Adjust vertical padding in equipment rows
                </div>
              </div>
              <div className="segmented-control">
                <button
                  type="button"
                  className={`segment-btn ${
                    settings.tableDensity === 'comfortable'
                      ? 'segment-btn-active'
                      : ''
                  }`}
                  onClick={() => onUpdateSetting('tableDensity', 'comfortable')}
                >
                  Comfortable
                </button>
                <button
                  type="button"
                  className={`segment-btn ${
                    settings.tableDensity === 'compact'
                      ? 'segment-btn-active'
                      : ''
                  }`}
                  onClick={() => onUpdateSetting('tableDensity', 'compact')}
                >
                  Compact
                </button>
              </div>
            </div>

            <div className="settings-row">
              <div>
                <div className="settings-row-title">
                  <Table2 size={14} aria-hidden="true" /> Default Rows Per Page
                </div>
                <div className="settings-row-desc">
                  Initial pagination size for equipment table
                </div>
              </div>
              <select
                aria-label="Default rows per page"
                className="form-select settings-select"
                value={settings.pageSize}
                onChange={(e) =>
                  onUpdateSetting('pageSize', Number(e.target.value))
                }
              >
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size} rows
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="settings-card" aria-label="Notification preferences">
          <div className="settings-card-header">
            <div>
              <h3 className="insight-title">Notification Preferences</h3>
              <p className="insight-subtitle">
                Control feedback toasts and automated status alerts
              </p>
            </div>
            <Bell size={16} className="insight-header-icon" aria-hidden="true" />
          </div>

          <div className="settings-control-list">
            <label className="toggle-row">
              <div>
                <div className="settings-row-title">Action Toast Popups</div>
                <div className="settings-row-desc">
                  Display floating confirmation toasts after CRUD actions
                </div>
              </div>
              <input
                type="checkbox"
                className="toggle-checkbox"
                checked={settings.toastEnabled}
                onChange={(e) =>
                  onUpdateSetting('toastEnabled', e.target.checked)
                }
              />
            </label>

            <label className="toggle-row">
              <div>
                <div className="settings-row-title">
                  Maintenance &amp; Inactive Alerts
                </div>
                <div className="settings-row-desc">
                  Automatically send alerts to the Notification Bell when
                  equipment enters Maintenance or Inactive status
                </div>
              </div>
              <input
                type="checkbox"
                className="toggle-checkbox"
                checked={settings.statusAlertsEnabled}
                onChange={(e) =>
                  onUpdateSetting('statusAlertsEnabled', e.target.checked)
                }
              />
            </label>
          </div>
        </section>

        <section
          className="settings-card settings-card-danger"
          aria-label="Data management"
        >
          <div className="settings-card-header">
            <div>
              <h3 className="insight-title">Data Management</h3>
              <p className="insight-subtitle">
                Currently storing <strong>{equipmentCount}</strong> equipment{' '}
                {equipmentCount === 1 ? 'record' : 'records'} in browser
                localStorage
              </p>
            </div>
          </div>

          <div className="settings-data-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onExportCsv}
              disabled={equipmentCount === 0}
            >
              <Download size={15} aria-hidden="true" />
              <span>Export CSV Backup</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setConfirmAction('restore')}
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Restore Sample Data</span>
            </button>

            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmAction('clear')}
              disabled={equipmentCount === 0}
            >
              <Trash2 size={15} aria-hidden="true" />
              <span>Clear All Equipment</span>
            </button>
          </div>

          {confirmAction && (
            <div className="discard-banner" role="alert">
              <div className="discard-banner-text">
                <AlertTriangle size={16} aria-hidden="true" />
                <span>
                  {confirmAction === 'clear'
                    ? 'Permanently delete all equipment records from localStorage?'
                    : 'Replace current inventory with the 5 default sample records?'}
                </span>
              </div>
              <div className="discard-banner-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setConfirmAction(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className={
                    confirmAction === 'clear'
                      ? 'btn btn-danger btn-sm'
                      : 'btn btn-primary btn-sm'
                  }
                  onClick={() => {
                    if (confirmAction === 'clear') {
                      onClearAllEquipment();
                    } else {
                      onRestoreSampleData();
                    }
                    setConfirmAction(null);
                  }}
                >
                  {confirmAction === 'clear'
                    ? 'Confirm Clear All'
                    : 'Confirm Restore'}
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
