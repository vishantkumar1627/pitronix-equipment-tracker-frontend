import React, { useState } from 'react';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Wrench,
} from 'lucide-react';
import { formatDate, formatRelativeTime } from '../../utils/formatters';

function DonutChart({ stats }) {
  const total = stats.total || 0;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    {
      label: 'Active',
      count: stats.active,
      color: 'var(--success-solid)',
    },
    {
      label: 'Under Maintenance',
      count: stats.underMaintenance,
      color: 'var(--warning-solid)',
    },
    {
      label: 'Inactive',
      count: stats.inactive,
      color: 'var(--neutral-badge-solid)',
    },
  ];

  let offset = 0;

  return (
    <svg
      viewBox="0 0 112 112"
      className="donut-svg"
      role="img"
      aria-label={`Equipment status distribution: ${stats.active} Active, ${stats.underMaintenance} Under Maintenance, ${stats.inactive} Inactive`}
    >
      <circle
        cx="56"
        cy="56"
        r={radius}
        fill="none"
        stroke="var(--bg-subtle)"
        strokeWidth="12"
      />
      {total > 0 &&
        segments.map((seg) => {
          if (seg.count === 0) {
            return null;
          }
          const segmentLength = (seg.count / total) * circumference;
          const dashArray = `${segmentLength} ${circumference - segmentLength}`;
          const dashOffset = -offset;
          offset += segmentLength;

          return (
            <circle
              key={seg.label}
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="12"
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 56 56)"
            />
          );
        })}
      <text x="56" y="53" textAnchor="middle" className="donut-center-value">
        {total}
      </text>
      <text x="56" y="68" textAnchor="middle" className="donut-center-label">
        Assets
      </text>
    </svg>
  );
}

export function DashboardInsights({
  stats,
  activities,
  statusFilter,
  categoryFilter,
  onSelectStatus,
  onSelectCategory,
  onInspectItem,
  onMarkActive,
  onOpenReports,
}) {
  const [feedTab, setFeedTab] = useState('activity');

  const statusRows = [
    {
      status: 'Active',
      count: stats.active,
      percent: stats.activePercent,
      dotClass: 'dot-success',
    },
    {
      status: 'Under Maintenance',
      count: stats.underMaintenance,
      percent: stats.maintenancePercent,
      dotClass: 'dot-warning',
    },
    {
      status: 'Inactive',
      count: stats.inactive,
      percent: stats.inactivePercent,
      dotClass: 'dot-neutral',
    },
  ];

  return (
    <section className="insights-grid" aria-label="Dashboard analytics and activity">
      <article className="insight-card">
        <div className="insight-card-header">
          <div>
            <h2 className="insight-title">Status Distribution</h2>
            <p className="insight-subtitle">Click a segment to filter table</p>
          </div>
          <button
            type="button"
            className="insight-link-btn"
            onClick={onOpenReports}
          >
            <span>Reports</span>
            <ArrowRight size={13} aria-hidden="true" />
          </button>
        </div>

        <div className="status-viz-body">
          <DonutChart stats={stats} />

          <div className="status-legend">
            {statusRows.map((row) => (
              <button
                key={row.status}
                type="button"
                className={`legend-row ${
                  statusFilter === row.status ? 'legend-row-active' : ''
                }`}
                onClick={() =>
                  onSelectStatus(
                    statusFilter === row.status ? 'All' : row.status
                  )
                }
              >
                <span className="legend-left">
                  <span className={`legend-dot ${row.dotClass}`} aria-hidden="true" />
                  <span>{row.status}</span>
                </span>
                <span className="legend-right">
                  <strong>{row.count}</strong>
                  <span className="legend-pct">({row.percent}%)</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </article>

      <article className="insight-card">
        <div className="insight-card-header">
          <div>
            <h2 className="insight-title">Category Breakdown</h2>
            <p className="insight-subtitle">Equipment count by discipline</p>
          </div>
          <Layers size={16} className="insight-header-icon" aria-hidden="true" />
        </div>

        <div className="category-bars">
          {stats.byCategory.map((cat) => (
            <button
              key={cat.category}
              type="button"
              className={`category-bar-item ${
                categoryFilter === cat.category ? 'category-bar-active' : ''
              }`}
              onClick={() =>
                onSelectCategory(
                  categoryFilter === cat.category ? 'All' : cat.category
                )
              }
            >
              <div className="category-bar-labels">
                <span className="category-bar-name">{cat.category}</span>
                <span className="category-bar-meta">
                  <strong>{cat.count}</strong> ({cat.percent}%)
                </span>
              </div>
              <div className="category-track" aria-hidden="true">
                <div
                  className="category-fill"
                  style={{ width: `${cat.percent}%` }}
                />
              </div>
            </button>
          ))}
        </div>
      </article>

      <article className="insight-card">
        <div className="insight-card-header">
          <div>
            <h2 className="insight-title">Maintenance Queue</h2>
            <p className="insight-subtitle">
              {stats.maintenanceItems.length === 0
                ? 'All equipment operational'
                : `${stats.maintenanceItems.length} asset${
                    stats.maintenanceItems.length === 1 ? '' : 's'
                  } requiring attention`}
            </p>
          </div>
          <Wrench size={16} className="insight-header-icon" aria-hidden="true" />
        </div>

        <div className="insight-list">
          {stats.maintenanceItems.length === 0 ? (
            <div className="insight-empty-mini">
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>No equipment currently under maintenance.</span>
            </div>
          ) : (
            stats.maintenanceItems.slice(0, 4).map((item) => (
              <div key={item.id} className="maintenance-row">
                <button
                  type="button"
                  className="maintenance-info-btn"
                  onClick={() => onInspectItem(item)}
                >
                  <span className="maintenance-name">{item.name}</span>
                  <span className="maintenance-meta">
                    {item.serialNumber} &middot; {item.location}
                  </span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-xs"
                  onClick={() => onMarkActive(item)}
                  title="Mark equipment as Active"
                >
                  Mark Active
                </button>
              </div>
            ))
          )}
        </div>
      </article>

      <article className="insight-card">
        <div className="insight-card-header">
          <div className="insight-tabs" role="tablist" aria-label="Activity and recent equipment">
            <button
              type="button"
              role="tab"
              aria-selected={feedTab === 'activity'}
              className={`insight-tab ${
                feedTab === 'activity' ? 'insight-tab-active' : ''
              }`}
              onClick={() => setFeedTab('activity')}
            >
              <Activity size={13} aria-hidden="true" />
              <span>Activity</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={feedTab === 'recent'}
              className={`insight-tab ${
                feedTab === 'recent' ? 'insight-tab-active' : ''
              }`}
              onClick={() => setFeedTab('recent')}
            >
              <Clock size={13} aria-hidden="true" />
              <span>Recently Added</span>
            </button>
          </div>
        </div>

        {feedTab === 'activity' ? (
          <div className="insight-list">
            {activities.length === 0 ? (
              <div className="insight-empty-mini">
                <span>No recent activity logged yet.</span>
              </div>
            ) : (
              activities.slice(0, 4).map((entry) => (
                <div key={entry.id} className="activity-row">
                  <span
                    className={`activity-dot activity-dot-${entry.action}`}
                    aria-hidden="true"
                  />
                  <div className="activity-body">
                    <div className="activity-title">{entry.equipmentName}</div>
                    <div className="activity-detail">{entry.detail}</div>
                  </div>
                  <span className="activity-time">
                    {formatRelativeTime(entry.timestamp)}
                  </span>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="insight-list">
            {stats.recentlyAdded.length === 0 ? (
              <div className="insight-empty-mini">
                <span>No equipment records available.</span>
              </div>
            ) : (
              stats.recentlyAdded.slice(0, 4).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="recent-row-btn"
                  onClick={() => onInspectItem(item)}
                >
                  <span className="recent-row-left">
                    <span className="recent-row-name">{item.name}</span>
                    <span className="recent-row-meta">
                      {item.category} &middot; {item.serialNumber}
                    </span>
                  </span>
                  <span className="recent-row-date">
                    {formatDate(item.createdAt)}
                  </span>
                </button>
              ))
            )}
          </div>
        )}
      </article>
    </section>
  );
}
