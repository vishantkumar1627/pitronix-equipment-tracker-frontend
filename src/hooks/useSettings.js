import { useCallback, useEffect, useState } from 'react';
import {
  getStoredJson,
  setStoredJson,
} from '../services/preferencesStorage';
import { SETTINGS_STORAGE_KEY } from '../utils/constants';

export const DEFAULT_SETTINGS = {
  tableDensity: 'comfortable',
  pageSize: 10,
  toastEnabled: true,
  statusAlertsEnabled: true,
};

function readInitialSettings() {
  const parsed = getStoredJson(SETTINGS_STORAGE_KEY, null);
  if (parsed && typeof parsed === 'object') {
    return {
      tableDensity:
        parsed.tableDensity === 'compact' ? 'compact' : 'comfortable',
      pageSize: [5, 10, 25].includes(parsed.pageSize) ? parsed.pageSize : 10,
      toastEnabled:
        typeof parsed.toastEnabled === 'boolean' ? parsed.toastEnabled : true,
      statusAlertsEnabled:
        typeof parsed.statusAlertsEnabled === 'boolean'
          ? parsed.statusAlertsEnabled
          : true,
    };
  }
  return DEFAULT_SETTINGS;
}

/**
 * Manages persisted UI and notification preferences via preferencesStorage.
 */
export function useSettings() {
  const [settings, setSettings] = useState(readInitialSettings);

  useEffect(() => {
    setStoredJson(SETTINGS_STORAGE_KEY, settings);
  }, [settings]);

  const updateSetting = useCallback((key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  return {
    settings,
    updateSetting,
    resetSettings,
  };
}
