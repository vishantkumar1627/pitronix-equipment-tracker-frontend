import React from 'react';
import {
  Archive,
  BarChart3,
  CheckCircle2,
  Cpu,
  LayoutDashboard,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Wrench,
  X,
} from 'lucide-react';

export function Sidebar({
  isOpen,
  onClose,
  isCollapsed,
  onToggleCollapse,
  activeView,
  onSelectView,
  stats,
  hasStorageError,
}) {
  const inventoryNavItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      count: null,
    },
    {
      id: 'All',
      label: 'All Equipment',
      icon: Package,
      count: stats.total,
    },
    {
      id: 'Active',
      label: 'Active',
      icon: CheckCircle2,
      count: stats.active,
    },
    {
      id: 'Under Maintenance',
      label: 'Under Maintenance',
      icon: Wrench,
      count: stats.underMaintenance,
    },
    {
      id: 'Inactive',
      label: 'Inactive',
      icon: Archive,
      count: stats.inactive,
    },
  ];

  const workspaceNavItems = [
    {
      id: 'reports',
      label: 'Reports',
      icon: BarChart3,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
    },
  ];

  const handleNavClick = (viewId) => {
    onSelectView(viewId);
    onClose();
  };

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${isOpen ? 'sidebar-open' : ''} ${
          isCollapsed ? 'sidebar-collapsed' : ''
        }`}
        aria-label="Primary navigation"
      >
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <Cpu size={18} strokeWidth={2.2} />
            </div>
            {!isCollapsed && (
              <div className="brand-text">
                <div className="brand-name">Pitronix</div>
                <div className="brand-subtitle">Equipment Tracker</div>
              </div>
            )}
          </div>

          <button
            type="button"
            className="sidebar-icon-btn sidebar-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isCollapsed}
            data-tooltip={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <PanelLeftOpen size={17} />
            ) : (
              <PanelLeftClose size={17} />
            )}
          </button>

          <button
            type="button"
            className="sidebar-icon-btn sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav-container" aria-label="Equipment views">
          <div className="sidebar-section">
            {!isCollapsed && (
              <div className="sidebar-section-label">Inventory</div>
            )}
            <ul className="sidebar-nav-list">
              {inventoryNavItems.map((item) => {
                const Icon = item.icon;
                const isSelected = activeView === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`sidebar-nav-item ${isSelected ? 'active' : ''}`}
                      onClick={() => handleNavClick(item.id)}
                      aria-current={isSelected ? 'page' : undefined}
                      data-tooltip={isCollapsed ? item.label : undefined}
                      aria-label={isCollapsed ? item.label : undefined}
                    >
                      <span className="sidebar-nav-leading">
                        <Icon size={17} strokeWidth={2} aria-hidden="true" />
                        {!isCollapsed && (
                          <span className="sidebar-nav-label">{item.label}</span>
                        )}
                      </span>
                      {!isCollapsed && item.count !== null && (
                        <span className="sidebar-count">{item.count}</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="sidebar-section">
            {!isCollapsed && (
              <div className="sidebar-section-label">Analytics &amp; System</div>
            )}
            <ul className="sidebar-nav-list">
              {workspaceNavItems.map((item) => {
                const Icon = item.icon;
                const isSelected = activeView === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`sidebar-nav-item ${isSelected ? 'active' : ''}`}
                      onClick={() => handleNavClick(item.id)}
                      aria-current={isSelected ? 'page' : undefined}
                      data-tooltip={isCollapsed ? item.label : undefined}
                      aria-label={isCollapsed ? item.label : undefined}
                    >
                      <span className="sidebar-nav-leading">
                        <Icon size={17} strokeWidth={2} aria-hidden="true" />
                        {!isCollapsed && (
                          <span className="sidebar-nav-label">{item.label}</span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        <div className="sidebar-footer">
          <div
            className={`sidebar-profile ${
              isCollapsed ? 'sidebar-profile-collapsed' : ''
            }`}
            title={
              isCollapsed
                ? `Pitronix Operations (${
                    hasStorageError ? 'Storage warning' : 'Synced locally'
                  })`
                : undefined
            }
          >
            <div className="profile-avatar" aria-hidden="true">
              PO
            </div>
            {!isCollapsed && (
              <div className="profile-meta">
                <div className="profile-name">Pitronix Ops</div>
                <div className="profile-status">
                  <span
                    className={`storage-dot ${
                      hasStorageError ? 'storage-dot-error' : ''
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {hasStorageError ? 'Storage warning' : 'Local storage synced'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
