import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Bell,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  Info,
  Menu,
  Moon,
  Plus,
  Search,
  Settings,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatters';

function LiveClock() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const formatted = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(now);

  return (
    <span className="header-clock" title={now.toLocaleString()}>
      <Clock size={12} aria-hidden="true" />
      <span>{formatted}</span>
    </span>
  );
}

export function Header({
  pageTitle,
  totalCount,
  isDark,
  onToggleTheme,
  onAddClick,
  onToggleSidebar,
  searchQuery,
  onGlobalSearchChange,
  globalSearchRef,
  alerts,
  unreadCount,
  onMarkAlertRead,
  onMarkAllAlertsRead,
  onClearAlerts,
  onNavigate,
  onExportCsv,
}) {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    if (!isNotifOpen && !isProfileOpen) {
      return undefined;
    }

    const handlePointerDown = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsNotifOpen(false);
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isNotifOpen, isProfileOpen]);

  return (
    <header className="top-header">
      <div className="top-header-left">
        <button
          type="button"
          className="icon-button mobile-menu-btn"
          onClick={onToggleSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={19} />
        </button>

        <div className="header-titles">
          <div className="header-meta-row">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <span>Pitronix</span>
              <ChevronRight size={12} aria-hidden="true" />
              <span className="breadcrumb-current">{pageTitle}</span>
            </nav>
            <LiveClock />
          </div>

          <div className="header-heading-row">
            <h1 className="page-heading">{pageTitle}</h1>
            <span
              className="record-pill"
              aria-label={`${totalCount} total records`}
            >
              {totalCount} {totalCount === 1 ? 'asset' : 'assets'}
            </span>
          </div>
        </div>
      </div>

      <div className="top-header-actions">
        <div className="header-global-search">
          <Search size={14} className="header-search-icon" aria-hidden="true" />
          <input
            ref={globalSearchRef}
            type="search"
            className="header-search-input"
            aria-label="Global quick search"
            placeholder="Search assets... (/)"
            value={searchQuery}
            onChange={(e) => onGlobalSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="header-search-clear"
              onClick={() => onGlobalSearchChange('')}
              aria-label="Clear global search"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="popover-anchor" ref={notifRef}>
          <button
            type="button"
            className="icon-button notif-bell-btn"
            onClick={() => {
              setIsNotifOpen((prev) => !prev);
              setIsProfileOpen(false);
            }}
            aria-label={`Notifications${
              unreadCount > 0 ? `, ${unreadCount} unread` : ''
            }`}
            aria-expanded={isNotifOpen}
            aria-haspopup="dialog"
            data-tooltip="Notifications"
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span className="notif-badge" aria-hidden="true">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {isNotifOpen && (
            <div
              className="header-popover notif-popover"
              role="dialog"
              aria-label="Notification center"
            >
              <div className="popover-header">
                <div>
                  <div className="popover-title">Notifications</div>
                  <div className="popover-subtitle">
                    {unreadCount} unread alert{unreadCount === 1 ? '' : 's'}
                  </div>
                </div>
                <div className="popover-header-actions">
                  {alerts.length > 0 && (
                    <>
                      <button
                        type="button"
                        className="popover-link-btn"
                        onClick={onMarkAllAlertsRead}
                        title="Mark all as read"
                      >
                        <CheckCheck size={14} aria-hidden="true" />
                        <span>Mark read</span>
                      </button>
                      <button
                        type="button"
                        className="popover-link-btn popover-link-danger"
                        onClick={onClearAlerts}
                        title="Clear notifications"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="notif-list">
                {alerts.length === 0 ? (
                  <div className="popover-empty">
                    No active notifications. Status alerts will appear here
                    automatically.
                  </div>
                ) : (
                  alerts.map((alertItem) => (
                    <button
                      key={alertItem.id}
                      type="button"
                      className={`notif-item ${
                        !alertItem.read ? 'notif-item-unread' : ''
                      }`}
                      onClick={() => onMarkAlertRead(alertItem.id)}
                    >
                      <span
                        className={`notif-item-icon notif-severity-${alertItem.severity}`}
                        aria-hidden="true"
                      >
                        {alertItem.severity === 'warning' ? (
                          <AlertTriangle size={14} />
                        ) : (
                          <Info size={14} />
                        )}
                      </span>
                      <span className="notif-item-body">
                        <span className="notif-item-title">
                          {alertItem.title}
                        </span>
                        <span className="notif-item-msg">
                          {alertItem.message}
                        </span>
                        <span className="notif-item-time">
                          {formatRelativeTime(alertItem.timestamp)}
                        </span>
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className="icon-button theme-toggle-btn"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-pressed={isDark}
          data-tooltip={isDark ? 'Light mode' : 'Dark mode'}
        >
          {isDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <button
          type="button"
          className="btn btn-primary header-add-btn"
          onClick={onAddClick}
          aria-label="Add Equipment"
        >
          <Plus size={16} strokeWidth={2.4} aria-hidden="true" />
          <span className="header-add-label-full">Add Equipment</span>
          <span className="header-add-label-compact" aria-hidden="true">
            Add
          </span>
        </button>

        <div className="popover-anchor" ref={profileRef}>
          <button
            type="button"
            className="profile-menu-trigger"
            onClick={() => {
              setIsProfileOpen((prev) => !prev);
              setIsNotifOpen(false);
            }}
            aria-label="Open user profile menu"
            aria-expanded={isProfileOpen}
            aria-haspopup="menu"
          >
            <span className="header-avatar" aria-hidden="true">
              PA
            </span>
            <ChevronDown size={13} className="profile-caret" aria-hidden="true" />
          </button>

          {isProfileOpen && (
            <div
              className="header-popover profile-popover"
              role="menu"
              aria-label="User profile menu"
            >
              <div className="profile-popover-head">
                <div className="profile-popover-name">Pitronix Admin</div>
                <div className="profile-popover-role">
                  Operations &amp; Asset Manager
                </div>
              </div>

              <div className="profile-popover-items">
                <button
                  type="button"
                  role="menuitem"
                  className="profile-menu-item"
                  onClick={() => {
                    setIsProfileOpen(false);
                    onNavigate('reports');
                  }}
                >
                  <BarChart3 size={15} aria-hidden="true" />
                  <span>Reports &amp; Analytics</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="profile-menu-item"
                  onClick={() => {
                    setIsProfileOpen(false);
                    onNavigate('settings');
                  }}
                >
                  <Settings size={15} aria-hidden="true" />
                  <span>Workspace Settings</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="profile-menu-item"
                  onClick={() => {
                    setIsProfileOpen(false);
                    onExportCsv();
                  }}
                >
                  <Download size={15} aria-hidden="true" />
                  <span>Export Inventory CSV</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="profile-menu-item"
                  onClick={() => {
                    setIsProfileOpen(false);
                    onToggleTheme();
                  }}
                >
                  {isDark ? (
                    <Sun size={15} aria-hidden="true" />
                  ) : (
                    <Moon size={15} aria-hidden="true" />
                  )}
                  <span>{isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
