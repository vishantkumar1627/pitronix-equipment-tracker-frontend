import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getStoredJson,
  setStoredJson,
} from '../services/preferencesStorage';
import {
  ACTIVITY_STORAGE_KEY,
  ALERTS_STORAGE_KEY,
} from '../utils/constants';

/**
 * Manages recent equipment activity timeline and Notification Bell alerts.
 */
export function useActivityAndAlerts(
  initialEquipment = [],
  statusAlertsEnabled = true
) {
  const counterRef = useRef(0);

  const [activities, setActivities] = useState(() => {
    const saved = getStoredJson(ACTIVITY_STORAGE_KEY, null);
    if (Array.isArray(saved)) {
      return saved;
    }

    return initialEquipment.slice(0, 3).map((item, idx) => ({
      id: `act-init-${idx}`,
      action: item.status === 'Under Maintenance' ? 'status' : 'added',
      equipmentId: item.id,
      equipmentName: item.name,
      detail:
        item.status === 'Under Maintenance'
          ? `Status set to Under Maintenance (${item.serialNumber})`
          : `Registered in ${item.location} (${item.serialNumber})`,
      timestamp: item.createdAt,
    }));
  });

  const [alerts, setAlerts] = useState(() => {
    const saved = getStoredJson(ALERTS_STORAGE_KEY, null);
    if (Array.isArray(saved)) {
      return saved;
    }

    const seededAlerts = [];
    for (const item of initialEquipment) {
      if (item.status === 'Under Maintenance') {
        seededAlerts.push({
          id: `alert-init-${item.id}`,
          equipmentId: item.id,
          severity: 'warning',
          title: 'Maintenance Attention',
          message: `${item.name} (${item.serialNumber}) is currently Under Maintenance.`,
          timestamp: item.createdAt,
          read: false,
        });
      } else if (item.status === 'Inactive') {
        seededAlerts.push({
          id: `alert-init-${item.id}`,
          equipmentId: item.id,
          severity: 'info',
          title: 'Inactive Equipment',
          message: `${item.name} (${item.serialNumber}) is marked Inactive.`,
          timestamp: item.createdAt,
          read: false,
        });
      }
    }
    return seededAlerts;
  });

  useEffect(() => {
    setStoredJson(ACTIVITY_STORAGE_KEY, activities);
  }, [activities]);

  useEffect(() => {
    setStoredJson(ALERTS_STORAGE_KEY, alerts);
  }, [alerts]);

  const nextUid = useCallback((prefix) => {
    counterRef.current += 1;
    return `${prefix}-${Date.now()}-${counterRef.current}`;
  }, []);

  const recordActivity = useCallback(
    ({ action, equipmentId, equipmentName, detail }) => {
      const entry = {
        id: nextUid('act'),
        action,
        equipmentId,
        equipmentName,
        detail,
        timestamp: new Date().toISOString(),
      };
      setActivities((prev) => [entry, ...prev].slice(0, 30));
    },
    [nextUid]
  );

  const pushAlert = useCallback(
    ({ equipmentId = null, severity = 'info', title, message }) => {
      if (!statusAlertsEnabled) {
        return;
      }
      const alertItem = {
        id: nextUid('alert'),
        equipmentId,
        severity,
        title,
        message,
        timestamp: new Date().toISOString(),
        read: false,
      };
      setAlerts((prev) => [alertItem, ...prev].slice(0, 25));
    },
    [nextUid, statusAlertsEnabled]
  );

  const removeAlertsForEquipment = useCallback((equipmentId) => {
    setAlerts((prev) =>
      prev.filter((item) => item.equipmentId !== equipmentId)
    );
  }, []);

  const markAlertRead = useCallback((id) => {
    setAlerts((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }, []);

  const markAllAlertsRead = useCallback(() => {
    setAlerts((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  const unreadCount = useMemo(
    () => alerts.filter((item) => !item.read).length,
    [alerts]
  );

  return {
    activities,
    alerts,
    unreadCount,
    recordActivity,
    pushAlert,
    removeAlertsForEquipment,
    markAlertRead,
    markAllAlertsRead,
    clearAlerts,
  };
}
