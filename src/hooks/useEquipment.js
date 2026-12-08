import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  clearAllEquipmentRecords,
  createEquipmentRecord,
  deleteEquipmentRecord,
  loadEquipmentRecords,
  resetCorruptedEquipmentStorage,
  restoreEquipmentRecord,
  seedSampleEquipmentRecords,
  updateEquipmentRecord,
} from '../services/equipmentStorage';
import {
  EQUIPMENT_CATEGORIES,
  SAMPLE_EQUIPMENT,
  STORAGE_KEY,
} from '../utils/constants';

/**
 * Custom hook encapsulating equipment state, multi-criteria filtering,
 * dynamic KPI & report statistics, cross-tab sync, and storage-backed CRUD.
 */
export function useEquipment(onNotify, onMutation) {
  const [initialState] = useState(() => loadEquipmentRecords());
  const [equipment, setEquipment] = useState(initialState.records);
  const equipmentRef = useRef(equipment);
  equipmentRef.current = equipment;

  const [storageError, setStorageError] = useState(initialState.error);
  const [corruptedRaw, setCorruptedRaw] = useState(initialState.corruptedRaw);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  useEffect(() => {
    if (initialState.error && onNotify) {
      onNotify({
        type: 'error',
        title: 'Storage Notice',
        message: initialState.error,
      });
    }
  }, [initialState.error, onNotify]);

  // Synchronize equipment records when modified in another browser tab.
  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined;
    }

    const handleStorageChange = (event) => {
      if (event.key !== STORAGE_KEY) {
        return;
      }
      const latest = loadEquipmentRecords();
      equipmentRef.current = latest.records;
      setEquipment(latest.records);
      setStorageError(latest.error);
      setCorruptedRaw(latest.corruptedRaw);
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const notify = useCallback(
    (payload) => {
      if (onNotify) {
        onNotify(payload);
      }
    },
    [onNotify]
  );

  const emitMutation = useCallback(
    (event) => {
      if (onMutation) {
        onMutation(event);
      }
    },
    [onMutation]
  );

  const isDemoDataset = useMemo(() => {
    if (equipment.length !== SAMPLE_EQUIPMENT.length) {
      return false;
    }
    const sampleIds = new Set(SAMPLE_EQUIPMENT.map((item) => item.id));
    return equipment.every(
      (item) =>
        sampleIds.has(item.id) &&
        SAMPLE_EQUIPMENT.some(
          (sample) =>
            sample.id === item.id &&
            sample.name === item.name &&
            sample.serialNumber === item.serialNumber &&
            sample.status === item.status
        )
    );
  }, [equipment]);

  const stats = useMemo(() => {
    let active = 0;
    let underMaintenance = 0;
    let inactive = 0;
    const locationsMap = new Map();
    const categoryCounts = Object.fromEntries(
      EQUIPMENT_CATEGORIES.map((cat) => [cat, 0])
    );

    for (const item of equipment) {
      if (item.location) {
        const cleanLoc = item.location.trim();
        const key = cleanLoc.toLowerCase();
        const existingLoc = locationsMap.get(key);
        if (existingLoc) {
          existingLoc.count += 1;
        } else {
          locationsMap.set(key, { location: cleanLoc, count: 1 });
        }
      }

      if (item.status === 'Active') {
        active += 1;
      } else if (item.status === 'Under Maintenance') {
        underMaintenance += 1;
      } else if (item.status === 'Inactive') {
        inactive += 1;
      }

      if (Object.prototype.hasOwnProperty.call(categoryCounts, item.category)) {
        categoryCounts[item.category] += 1;
      } else {
        categoryCounts.Other = (categoryCounts.Other || 0) + 1;
      }
    }

    const total = equipment.length;
    const toPercent = (count) =>
      total > 0 ? Math.round((count / total) * 100) : 0;

    const byCategory = EQUIPMENT_CATEGORIES.map((category) => ({
      category,
      count: categoryCounts[category] || 0,
      percent: toPercent(categoryCounts[category] || 0),
    }));

    const byLocation = Array.from(locationsMap.values())
      .map((entry) => ({
        ...entry,
        percent: toPercent(entry.count),
      }))
      .sort((a, b) => b.count - a.count || a.location.localeCompare(b.location));

    const recentlyAdded = [...equipment]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5);

    const maintenanceItems = equipment.filter(
      (item) => item.status === 'Under Maintenance'
    );

    return {
      total,
      active,
      underMaintenance,
      inactive,
      locationCount: locationsMap.size,
      activePercent: toPercent(active),
      maintenancePercent: toPercent(underMaintenance),
      inactivePercent: toPercent(inactive),
      byCategory,
      byLocation,
      recentlyAdded,
      maintenanceItems,
    };
  }, [equipment]);

  const filteredEquipment = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return equipment.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' || item.status === statusFilter;
      if (!matchesStatus) {
        return false;
      }

      const matchesCategory =
        categoryFilter === 'All' || item.category === categoryFilter;
      if (!matchesCategory) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const matchesName = item.name.toLowerCase().includes(normalizedQuery);
      const matchesSerial = item.serialNumber
        .toLowerCase()
        .includes(normalizedQuery);

      return matchesName || matchesSerial;
    });
  }, [equipment, searchQuery, statusFilter, categoryFilter]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'All' ||
    categoryFilter !== 'All';

  const clearFilters = useCallback(() => {
    setSearchQuery('');
    setStatusFilter('All');
    setCategoryFilter('All');
  }, []);

  const restoreEquipment = useCallback(
    (recordToRestore) => {
      const result = restoreEquipmentRecord(
        recordToRestore,
        equipmentRef.current
      );

      if (!result.success) {
        if (result.error) {
          setStorageError(result.error);
          notify({
            type: 'error',
            title: 'Undo Failed',
            message: result.error,
          });
        }
        return { success: false };
      }

      setStorageError(null);
      setCorruptedRaw(null);
      equipmentRef.current = result.records;
      setEquipment(result.records);
      emitMutation({ type: 'restored', record: result.record });
      notify({
        type: 'success',
        title: 'Equipment Restored',
        message: `${result.record.name} (${result.record.serialNumber}) was restored.`,
      });
      return { success: true, record: result.record };
    },
    [notify, emitMutation]
  );

  const addEquipment = useCallback(
    (formValues) => {
      const result = createEquipmentRecord(formValues, equipmentRef.current);

      if (!result.success) {
        if (result.errors) {
          return { success: false, errors: result.errors };
        }
        setStorageError(result.error);
        notify({
          type: 'error',
          title: 'Save Failed',
          message: result.error,
        });
        return { success: false, storageError: result.error };
      }

      setStorageError(null);
      setCorruptedRaw(null);
      equipmentRef.current = result.records;
      setEquipment(result.records);
      emitMutation({ type: 'added', record: result.record });
      notify({
        type: 'success',
        title: 'Equipment Added',
        message: `${result.record.name} (${result.record.serialNumber}) was added to inventory.`,
      });
      return { success: true, record: result.record };
    },
    [notify, emitMutation]
  );

  const updateEquipment = useCallback(
    (id, formValues) => {
      const result = updateEquipmentRecord(
        id,
        formValues,
        equipmentRef.current
      );

      if (!result.success) {
        if (result.notFound && result.records) {
          equipmentRef.current = result.records;
          setEquipment(result.records);
        }
        if (result.errors) {
          return { success: false, errors: result.errors };
        }
        setStorageError(result.error);
        notify({
          type: 'error',
          title: 'Update Failed',
          message: result.error,
        });
        return { success: false, storageError: result.error };
      }

      setStorageError(null);
      setCorruptedRaw(null);
      equipmentRef.current = result.records;
      setEquipment(result.records);
      emitMutation({
        type:
          result.previousRecord.status !== result.record.status
            ? 'status'
            : 'updated',
        record: result.record,
        previousRecord: result.previousRecord,
      });
      notify({
        type: 'success',
        title: 'Equipment Updated',
        message: `${result.record.name} (${result.record.serialNumber}) has been updated.`,
      });
      return { success: true, record: result.record };
    },
    [notify, emitMutation]
  );

  const deleteEquipment = useCallback(
    (id) => {
      const result = deleteEquipmentRecord(id, equipmentRef.current);

      if (!result.success) {
        if (result.notFound && result.records) {
          equipmentRef.current = result.records;
          setEquipment(result.records);
        }
        setStorageError(result.error);
        notify({
          type: 'error',
          title: 'Delete Failed',
          message: result.error,
        });
        return { success: false, error: result.error };
      }

      setStorageError(null);
      setCorruptedRaw(null);
      equipmentRef.current = result.records;
      setEquipment(result.records);
      emitMutation({ type: 'deleted', record: result.deletedRecord });
      notify({
        type: 'success',
        title: 'Equipment Deleted',
        message: `${result.deletedRecord.name} (${result.deletedRecord.serialNumber}) was removed from inventory.`,
        actionLabel: 'Undo',
        onAction: () => restoreEquipment(result.deletedRecord),
      });
      return { success: true, deletedRecord: result.deletedRecord };
    },
    [notify, emitMutation, restoreEquipment]
  );

  const clearAllEquipment = useCallback(() => {
    const result = clearAllEquipmentRecords();
    if (!result.success) {
      setStorageError(result.error);
      notify({
        type: 'error',
        title: 'Clear Failed',
        message: result.error,
      });
      return { success: false };
    }

    setStorageError(null);
    setCorruptedRaw(null);
    equipmentRef.current = [];
    setEquipment([]);
    emitMutation({ type: 'cleared' });
    notify({
      type: 'success',
      title: 'Inventory Cleared',
      message: 'All equipment records have been removed.',
    });
    return { success: true };
  }, [notify, emitMutation]);

  const resetSampleEquipment = useCallback(() => {
    const result = seedSampleEquipmentRecords();
    if (!result.success) {
      setStorageError(result.error);
      notify({
        type: 'error',
        title: 'Restore Failed',
        message: result.error,
      });
      return { success: false };
    }

    setStorageError(null);
    setCorruptedRaw(null);
    equipmentRef.current = result.records;
    setEquipment(result.records);
    emitMutation({ type: 'restored_sample' });
    notify({
      type: 'success',
      title: 'Sample Data Restored',
      message: `${result.records.length} sample equipment records loaded.`,
    });
    return { success: true };
  }, [notify, emitMutation]);

  const recoverCorruptedStorage = useCallback(() => {
    const result = resetCorruptedEquipmentStorage();
    if (!result.success) {
      setStorageError(result.error);
      notify({
        type: 'error',
        title: 'Recovery Failed',
        message: result.error,
      });
      return { success: false };
    }
    setStorageError(null);
    setCorruptedRaw(null);
    equipmentRef.current = [];
    setEquipment([]);
    notify({
      type: 'success',
      title: 'Storage Reset',
      message:
        'Backed up corrupted payload and initialized a clean empty inventory.',
    });
    return { success: true };
  }, [notify]);

  const downloadCorruptedBackup = useCallback(() => {
    if (!corruptedRaw || typeof Blob === 'undefined') {
      return false;
    }
    try {
      const blob = new Blob([corruptedRaw], {
        type: 'text/plain;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `pitronix-corrupted-backup-${new Date().toISOString().slice(0, 10)}.txt`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      return true;
    } catch {
      return false;
    }
  }, [corruptedRaw]);

  return {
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
    restoreEquipment,
    clearAllEquipment,
    resetSampleEquipment,
    recoverCorruptedStorage,
    downloadCorruptedBackup,
  };
}
