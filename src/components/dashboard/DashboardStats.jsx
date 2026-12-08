import React, { useEffect, useRef, useState } from 'react';
import { Archive, CheckCircle2, Layers, Wrench } from 'lucide-react';

function AnimatedCounter({ value }) {
  const [displayValue, setDisplayValue] = useState(value);
  const prevValueRef = useRef(value);

  useEffect(() => {
    const startValue = prevValueRef.current;
    prevValueRef.current = value;

    const isTestOrReducedMotion =
      typeof navigator !== 'undefined' &&
      /jsdom/i.test(navigator.userAgent || '');
    const prefersReduced =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isTestOrReducedMotion || prefersReduced || startValue === value) {
      setDisplayValue(value);
      return undefined;
    }

    const duration = 260;
    const startTime = performance.now();
    let frameId;

    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setDisplayValue(Math.round(startValue + (value - startValue) * eased));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      }
    };

    frameId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frameId);
  }, [value]);

  return <>{displayValue}</>;
}

export function DashboardStats({
  stats,
  statusFilter,
  activeView,
  onSelectStatus,
}) {
  const cards = [
    {
      key: 'total',
      filterValue: 'All',
      label: 'Total Equipment',
      value: stats.total,
      supporting: `Across ${stats.locationCount} ${
        stats.locationCount === 1 ? 'location' : 'locations'
      }`,
      percent: stats.total > 0 ? 100 : 0,
      tone: 'accent',
      icon: Layers,
    },
    {
      key: 'active',
      filterValue: 'Active',
      label: 'Active Equipment',
      value: stats.active,
      supporting: `${stats.activePercent}% of total fleet`,
      percent: stats.activePercent,
      tone: 'success',
      icon: CheckCircle2,
    },
    {
      key: 'maintenance',
      filterValue: 'Under Maintenance',
      label: 'Under Maintenance',
      value: stats.underMaintenance,
      supporting: `${stats.maintenancePercent}% scheduled or in repair`,
      percent: stats.maintenancePercent,
      tone: 'warning',
      icon: Wrench,
    },
    {
      key: 'inactive',
      filterValue: 'Inactive',
      label: 'Inactive Equipment',
      value: stats.inactive,
      supporting: `${stats.inactivePercent}% idle or retired`,
      percent: stats.inactivePercent,
      tone: 'neutral',
      icon: Archive,
    },
  ];

  return (
    <section className="stats-grid" aria-label="Equipment statistics">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected =
          card.filterValue === 'All'
            ? statusFilter === 'All' && activeView === 'All'
            : statusFilter === card.filterValue;

        return (
          <button
            key={card.key}
            type="button"
            className={`stat-card stat-card-${card.tone} ${
              isSelected ? 'stat-card-selected' : ''
            }`}
            onClick={() => onSelectStatus(card.filterValue)}
            aria-pressed={isSelected}
            aria-label={`${card.label}: ${card.value}. Click to filter view.`}
          >
            <div className="stat-card-top">
              <div className="stat-card-text">
                <span className="stat-label">{card.label}</span>
                <span className="stat-value" data-testid={`stat-${card.key}`}>
                  <AnimatedCounter value={card.value} />
                </span>
              </div>
              <span
                className={`stat-icon stat-icon-${card.tone}`}
                aria-hidden="true"
              >
                <Icon size={18} strokeWidth={2} />
              </span>
            </div>

            <div className="stat-card-bottom">
              <span className="stat-description">{card.supporting}</span>
              <div className="stat-meter" aria-hidden="true">
                <div
                  className={`stat-meter-fill stat-meter-${card.tone}`}
                  style={{ width: `${card.percent}%` }}
                />
              </div>
            </div>
          </button>
        );
      })}
    </section>
  );
}
