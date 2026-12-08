import React from 'react';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Download,
  Layers,
  MapPin,
  Plus,
  Wrench,
} from 'lucide-react';
import { formatDate } from '../utils/formatters';

export function ReportsPage({
  equipment,
  stats,
  onExportCsv,
  onInspectItem,
  onAddClick,
}) {
  const statusDistribution = [
    {
      label: 'Active',
      count: stats.active,
      percent: stats.activePercent,
      fillClass: 'report-fill-success',
    },
    {
      label: 'Under Maintenance',
      count: stats.underMaintenance,
      percent: stats.maintenancePercent,
      fillClass: 'report-fill-warning',
    },
    {
      label: 'Inactive',
      count: stats.inactive,
      percent: stats.inactivePercent,
      fillClass: 'report-fill-neutral',
    },
  ];

  return (
    <div className="page-transition-wrap">
      <div className="page-banner-bar">
        <div>
          <h2 className="section-heading">Equipment Analytics &amp; Reports</h2>
          <p className="section-subheading">
            Live metrics computed from {stats.total} stored equipment{' '}
            {stats.total === 1 ? 'record' : 'records'}.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onExportCsv}
          disabled={equipment.length === 0}
        >
          <Download size={15} aria-hidden="true" />
          <span>Export Report to CSV</span>
        </button>
      </div>

      {equipment.length === 0 ? (
        <div className="directory-card">
          <div className="empty-state">
            <div className="empty-state-icon" aria-hidden="true">
              <BarChart3 size={26} strokeWidth={1.8} />
            </div>
            <h3 className="empty-state-title">No data available for reports</h3>
            <p className="empty-state-description">
              Add equipment records to generate status distributions, category
              analytics, location breakdowns, and CSV exports.
            </p>
            <div className="empty-state-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={onAddClick}
              >
                <Plus size={16} aria-hidden="true" />
                <span>Add Equipment</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <section className="reports-summary-grid" aria-label="Report summary">
            <article className="report-summary-card">
              <div className="report-summary-label">Total Equipment</div>
              <div className="report-summary-value">{stats.total}</div>
              <div className="report-summary-meta">
                <Layers size={13} aria-hidden="true" /> Registered assets
              </div>
            </article>
            <article className="report-summary-card">
              <div className="report-summary-label">Operational Rate</div>
              <div className="report-summary-value">{stats.activePercent}%</div>
              <div className="report-summary-meta">
                <CheckCircle2 size={13} aria-hidden="true" /> {stats.active}{' '}
                active assets
              </div>
            </article>
            <article className="report-summary-card">
              <div className="report-summary-label">Maintenance Load</div>
              <div className="report-summary-value">
                {stats.maintenancePercent}%
              </div>
              <div className="report-summary-meta">
                <Wrench size={13} aria-hidden="true" /> {stats.underMaintenance}{' '}
                under maintenance
              </div>
            </article>
            <article className="report-summary-card">
              <div className="report-summary-label">Facility Locations</div>
              <div className="report-summary-value">{stats.locationCount}</div>
              <div className="report-summary-meta">
                <MapPin size={13} aria-hidden="true" /> Active deployment zones
              </div>
            </article>
          </section>

          <section className="reports-charts-grid" aria-label="Distribution charts">
            <article className="insight-card">
              <div className="insight-card-header">
                <div>
                  <h3 className="insight-title">
                    Active vs Maintenance vs Inactive
                  </h3>
                  <p className="insight-subtitle">
                    Operational status breakdown
                  </p>
                </div>
                <Activity
                  size={16}
                  className="insight-header-icon"
                  aria-hidden="true"
                />
              </div>

              <div className="report-bars">
                {statusDistribution.map((row) => (
                  <div key={row.label} className="report-bar-row">
                    <div className="report-bar-header">
                      <span>{row.label}</span>
                      <span>
                        <strong>{row.count}</strong> ({row.percent}%)
                      </span>
                    </div>
                    <div className="report-bar-track">
                      <div
                        className={`report-bar-fill ${row.fillClass}`}
                        style={{ width: `${row.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="insight-card">
              <div className="insight-card-header">
                <div>
                  <h3 className="insight-title">Equipment by Category</h3>
                  <p className="insight-subtitle">
                    Electrical, Mechanical &amp; Other assets
                  </p>
                </div>
                <Layers
                  size={16}
                  className="insight-header-icon"
                  aria-hidden="true"
                />
              </div>

              <div className="report-bars">
                {stats.byCategory.map((cat) => (
                  <div key={cat.category} className="report-bar-row">
                    <div className="report-bar-header">
                      <span>{cat.category}</span>
                      <span>
                        <strong>{cat.count}</strong> ({cat.percent}%)
                      </span>
                    </div>
                    <div className="report-bar-track">
                      <div
                        className="report-bar-fill report-fill-accent"
                        style={{ width: `${cat.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </article>

            <article className="insight-card">
              <div className="insight-card-header">
                <div>
                  <h3 className="insight-title">Equipment by Location</h3>
                  <p className="insight-subtitle">
                    Distribution across facilities
                  </p>
                </div>
                <MapPin
                  size={16}
                  className="insight-header-icon"
                  aria-hidden="true"
                />
              </div>

              <div className="report-bars">
                {stats.byLocation.map((loc) => (
                  <div key={loc.location} className="report-bar-row">
                    <div className="report-bar-header">
                      <span>{loc.location}</span>
                      <span>
                        <strong>{loc.count}</strong> ({loc.percent}%)
                      </span>
                    </div>
                    <div className="report-bar-track">
                      <div
                        className="report-bar-fill report-fill-accent"
                        style={{ width: `${loc.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </article>
          </section>

          <article className="directory-card">
            <div className="table-toolbar">
              <div className="toolbar-top">
                <div className="toolbar-title-group">
                  <h3 className="toolbar-heading">Recently Added Equipment</h3>
                  <span className="toolbar-count">
                    Latest {stats.recentlyAdded.length} registered assets
                  </span>
                </div>
              </div>
            </div>

            <div className="table-responsive">
              <table
                className="equipment-table"
                aria-label="Recently added equipment"
              >
                <thead>
                  <tr>
                    <th scope="col">Equipment ID</th>
                    <th scope="col">Equipment Name</th>
                    <th scope="col">Serial Number</th>
                    <th scope="col">Category</th>
                    <th scope="col">Status</th>
                    <th scope="col">Location</th>
                    <th scope="col">Created Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentlyAdded.map((item) => (
                    <tr
                      key={item.id}
                      className="table-row-interactive"
                      onClick={() => onInspectItem(item)}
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
                      <td data-label="Category">{item.category}</td>
                      <td data-label="Status">{item.status}</td>
                      <td data-label="Location">{item.location}</td>
                      <td data-label="Created Date">
                        {formatDate(item.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </>
      )}
    </div>
  );
}
