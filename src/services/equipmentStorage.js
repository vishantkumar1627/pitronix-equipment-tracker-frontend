import {
  CORRUPTED_BACKUP_KEY,
  SAMPLE_EQUIPMENT,
  STORAGE_KEY,
} from '../utils/constants';
import { validateEquipment } from '../utils/validation';

/**
 * Checks whether browser localStorage is accessible.
 */
function getSafeStorage() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Validates that a parsed object conforms to the Equipment data model.
 */
export function isValidRecordShape(item) {
  return (
    item &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    typeof item.serialNumber === 'string' &&
    typeof item.category === 'string' &&
    typeof item.status === 'string' &&
    typeof item.location === 'string' &&
    typeof item.createdAt === 'string'
  );
}

/**
 * Generates a unique equipment ID that does not collide with existing records.
 */
export function generateEquipmentId(existingRecords = []) {
  const existingIds = new Set(existingRecords.map((item) => item.id));
  let maxNumeric = 1000;

  for (const id of existingIds) {
    const match = /^EQ-(\d+)$/.exec(id);
    if (match) {
      const parsed = Number.parseInt(match[1], 10);
      if (parsed > maxNumeric) {
        maxNumeric = parsed;
      }
    }
  }

  let nextNumber = maxNumeric + 1;
  let candidate = `EQ-${nextNumber}`;
  while (existingIds.has(candidate)) {
    nextNumber += 1;
    candidate = `EQ-${nextNumber}`;
  }
  return candidate;
}

/**
 * Checks whether a serial number is unique (case-insensitive) among records.
 */
export function isSerialNumberUnique(
  serialNumber,
  records = [],
  excludeId = null
) {
  const normalized = String(serialNumber || '')
    .trim()
    .toLowerCase();
  if (!normalized) {
    return false;
  }
  return !records.some(
    (record) =>
      record.id !== excludeId &&
      record.serialNumber.trim().toLowerCase() === normalized
  );
}

/**
 * Preserves any malformed raw payload in a separate backup key before writing,
 * so user data is never silently lost.
 */
function preserveCorruptedPayloadIfNeeded(storage) {
  try {
    const existingRaw = storage.getItem(STORAGE_KEY);
    if (existingRaw === null) {
      return;
    }
    const parsed = JSON.parse(existingRaw);
    if (!Array.isArray(parsed) || !parsed.every(isValidRecordShape)) {
      storage.setItem(CORRUPTED_BACKUP_KEY, existingRaw);
    }
  } catch {
    try {
      const existingRaw = storage.getItem(STORAGE_KEY);
      if (existingRaw !== null) {
        storage.setItem(CORRUPTED_BACKUP_KEY, existingRaw);
      }
    } catch {
      // Ignore secondary backup errors.
    }
  }
}

/**
 * Persists equipment records to localStorage.
 * Returns { success: boolean, error: string | null }.
 */
export function saveEquipmentRecords(records) {
  const storage = getSafeStorage();
  if (!storage) {
    return {
      success: false,
      error: 'Browser storage is unavailable. Changes could not be saved.',
    };
  }

  try {
    preserveCorruptedPayloadIfNeeded(storage);
    storage.setItem(STORAGE_KEY, JSON.stringify(records));
    return { success: true, error: null };
  } catch (err) {
    const isQuotaError =
      err &&
      (err.name === 'QuotaExceededError' ||
        err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
        err.code === 22);

    return {
      success: false,
      error: isQuotaError
        ? 'Storage quota exceeded. Free up browser storage space and try again.'
        : 'Unable to save equipment records to browser storage.',
    };
  }
}

/**
 * Reads equipment records from localStorage.
 * Seeds optional sample records ONLY when the storage key does not yet exist.
 * Never overwrites malformed/corrupted JSON automatically.
 */
export function loadEquipmentRecords() {
  const storage = getSafeStorage();
  if (!storage) {
    return {
      records: SAMPLE_EQUIPMENT.map((item) => ({ ...item })),
      error: 'Browser storage is unavailable. Using temporary sample data.',
      initializedWithSample: true,
      corruptedRaw: null,
    };
  }

  let rawValue;
  try {
    rawValue = storage.getItem(STORAGE_KEY);
  } catch {
    return {
      records: SAMPLE_EQUIPMENT.map((item) => ({ ...item })),
      error: 'Unable to access browser storage. Using temporary sample data.',
      initializedWithSample: true,
      corruptedRaw: null,
    };
  }

  // Only seed initial demo records when the key has never been created.
  if (rawValue === null) {
    const initialRecords = SAMPLE_EQUIPMENT.map((item) => ({ ...item }));
    const saveResult = saveEquipmentRecords(initialRecords);
    return {
      records: initialRecords,
      error: saveResult.success ? null : saveResult.error,
      initializedWithSample: true,
      corruptedRaw: null,
    };
  }

  try {
    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed) || !parsed.every(isValidRecordShape)) {
      return {
        records: [],
        error:
          'Stored equipment data has an invalid format. You can download a raw backup or reset storage safely.',
        initializedWithSample: false,
        corruptedRaw: rawValue,
      };
    }

    return {
      records: parsed,
      error: null,
      initializedWithSample: false,
      corruptedRaw: null,
    };
  } catch {
    return {
      records: [],
      error:
        'Stored equipment data could not be parsed (corrupted JSON). You can download a raw backup or reset storage safely.',
      initializedWithSample: false,
      corruptedRaw: rawValue,
    };
  }
}

/**
 * Resolves the latest authoritative records list before mutating,
 * ensuring cross-tab modifications or missing storage states are respected.
 */
function readAuthoritativeRecords(fallbackRecords) {
  const storage = getSafeStorage();
  if (!storage) {
    return { records: fallbackRecords, corrupted: false };
  }

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) {
      return { records: fallbackRecords, corrupted: false };
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every(isValidRecordShape)) {
      return { records: parsed, corrupted: false };
    }
    return { records: fallbackRecords, corrupted: true };
  } catch {
    return { records: fallbackRecords, corrupted: true };
  }
}

/**
 * Validates and persists a new equipment record.
 */
export function createEquipmentRecord(formValues, currentRecords = []) {
  const { records: authoritative } = readAuthoritativeRecords(currentRecords);
  const validation = validateEquipment(formValues, authoritative, null);
  if (!validation.isValid) {
    return {
      success: false,
      errors: validation.errors,
      records: authoritative,
    };
  }

  const newRecord = {
    id: generateEquipmentId(authoritative),
    ...validation.sanitized,
    createdAt: new Date().toISOString(),
  };

  const nextRecords = [newRecord, ...authoritative];
  const persistence = saveEquipmentRecords(nextRecords);

  if (!persistence.success) {
    return {
      success: false,
      error: persistence.error,
      records: authoritative,
    };
  }

  return {
    success: true,
    record: newRecord,
    records: nextRecords,
  };
}

/**
 * Validates and persists updates to an existing equipment record,
 * preserving its original ID and createdAt timestamp.
 */
export function updateEquipmentRecord(id, formValues, currentRecords = []) {
  const { records: authoritative } = readAuthoritativeRecords(currentRecords);
  const existingIndex = authoritative.findIndex((item) => item.id === id);

  if (existingIndex === -1) {
    return {
      success: false,
      notFound: true,
      error:
        'This equipment record no longer exists in storage. Inventory has been refreshed.',
      records: authoritative,
    };
  }

  const validation = validateEquipment(formValues, authoritative, id);
  if (!validation.isValid) {
    return {
      success: false,
      errors: validation.errors,
      records: authoritative,
    };
  }

  const original = authoritative[existingIndex];
  const updatedRecord = {
    ...original,
    ...validation.sanitized,
    id: original.id,
    createdAt: original.createdAt,
  };

  const nextRecords = authoritative.map((item) =>
    item.id === id ? updatedRecord : item
  );
  const persistence = saveEquipmentRecords(nextRecords);

  if (!persistence.success) {
    return {
      success: false,
      error: persistence.error,
      records: authoritative,
    };
  }

  return {
    success: true,
    record: updatedRecord,
    previousRecord: original,
    records: nextRecords,
  };
}

/**
 * Deletes an equipment record from storage after verifying it exists.
 */
export function deleteEquipmentRecord(id, currentRecords = []) {
  const { records: authoritative } = readAuthoritativeRecords(currentRecords);
  const target = authoritative.find((item) => item.id === id);

  if (!target) {
    return {
      success: false,
      notFound: true,
      error:
        'This equipment record was already deleted or no longer exists. Inventory has been refreshed.',
      records: authoritative,
    };
  }

  const nextRecords = authoritative.filter((item) => item.id !== id);
  const persistence = saveEquipmentRecords(nextRecords);

  if (!persistence.success) {
    return {
      success: false,
      error: persistence.error,
      records: authoritative,
    };
  }

  return {
    success: true,
    deletedRecord: target,
    records: nextRecords,
  };
}

/**
 * Restores a previously deleted record (used for Undo).
 */
export function restoreEquipmentRecord(recordToRestore, currentRecords = []) {
  if (!recordToRestore) {
    return { success: false, error: 'No record provided to restore.' };
  }

  const { records: authoritative } = readAuthoritativeRecords(currentRecords);
  if (!isSerialNumberUnique(recordToRestore.serialNumber, authoritative, null)) {
    return {
      success: false,
      error: `Serial number ${recordToRestore.serialNumber} is already in use.`,
      records: authoritative,
    };
  }

  const restoredId = authoritative.some((item) => item.id === recordToRestore.id)
    ? generateEquipmentId(authoritative)
    : recordToRestore.id;

  const restoredRecord = { ...recordToRestore, id: restoredId };
  const nextRecords = [restoredRecord, ...authoritative];
  const persistence = saveEquipmentRecords(nextRecords);

  if (!persistence.success) {
    return {
      success: false,
      error: persistence.error,
      records: authoritative,
    };
  }

  return {
    success: true,
    record: restoredRecord,
    records: nextRecords,
  };
}

/**
 * Clears all stored equipment records (persisting an empty array).
 */
export function clearAllEquipmentRecords() {
  const persistence = saveEquipmentRecords([]);
  return persistence.success
    ? { success: true, records: [] }
    : { success: false, error: persistence.error };
}

/**
 * Seeds optional initial sample equipment records into storage.
 */
export function seedSampleEquipmentRecords() {
  const freshSamples = SAMPLE_EQUIPMENT.map((item) => ({ ...item }));
  const persistence = saveEquipmentRecords(freshSamples);
  return persistence.success
    ? { success: true, records: freshSamples }
    : { success: false, error: persistence.error };
}

/**
 * Clears any corrupted payload safely after user confirmation.
 */
export function resetCorruptedEquipmentStorage() {
  const storage = getSafeStorage();
  if (!storage) {
    return {
      success: false,
      error: 'Browser storage is unavailable.',
    };
  }
  try {
    preserveCorruptedPayloadIfNeeded(storage);
    storage.setItem(STORAGE_KEY, JSON.stringify([]));
    return { success: true, records: [] };
  } catch {
    return {
      success: false,
      error: 'Unable to reset browser storage.',
    };
  }
}
