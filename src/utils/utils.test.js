import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createEquipmentRecord,
  deleteEquipmentRecord,
  generateEquipmentId,
  isSerialNumberUnique,
  loadEquipmentRecords,
  resetCorruptedEquipmentStorage,
  saveEquipmentRecords,
  updateEquipmentRecord,
} from '../services/equipmentStorage';
import {
  getStoredJson,
  getStoredValue,
  setStoredJson,
  setStoredValue,
} from '../services/preferencesStorage';
import {
  CORRUPTED_BACKUP_KEY,
  SAMPLE_EQUIPMENT,
  STORAGE_KEY,
} from './constants';
import { buildEquipmentCsv, escapeCsvCell } from './exportCsv';
import { validateEquipment } from './validation';

describe('equipmentStorage service', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('initializes sample records only when storage key does not exist', () => {
    const result = loadEquipmentRecords();

    expect(result.error).toBeNull();
    expect(result.initializedWithSample).toBe(true);
    expect(result.records).toHaveLength(SAMPLE_EQUIPMENT.length);

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(saved).toHaveLength(SAMPLE_EQUIPMENT.length);
  });

  it('preserves existing empty array in localStorage without resetting to sample data', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));

    const result = loadEquipmentRecords();

    expect(result.error).toBeNull();
    expect(result.initializedWithSample).toBe(false);
    expect(result.records).toEqual([]);
  });

  it('detects corrupted JSON without silently overwriting user data and backs up before reset', () => {
    localStorage.setItem(STORAGE_KEY, '{not-valid-json');

    const result = loadEquipmentRecords();

    expect(result.records).toEqual([]);
    expect(result.error).toMatch(/corrupted/i);
    expect(result.corruptedRaw).toBe('{not-valid-json');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{not-valid-json');

    const resetResult = resetCorruptedEquipmentStorage();
    expect(resetResult.success).toBe(true);
    expect(localStorage.getItem(CORRUPTED_BACKUP_KEY)).toBe('{not-valid-json');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toEqual([]);
  });

  it('handles QuotaExceededError gracefully on save', () => {
    const quotaError = new Error('Quota exceeded');
    quotaError.name = 'QuotaExceededError';

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw quotaError;
    });

    const result = saveEquipmentRecords(SAMPLE_EQUIPMENT);

    expect(result.success).toBe(false);
    expect(result.error).toMatch(/quota exceeded/i);
  });

  it('performs create, update, and delete against localStorage and handles missing records', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));

    const created = createEquipmentRecord(
      {
        name: 'Precision Oscilloscope',
        serialNumber: 'PTX-900',
        category: 'Electrical',
        status: 'Active',
        location: 'Lab A',
      },
      []
    );
    expect(created.success).toBe(true);
    expect(created.record.id).toBe('EQ-1001');

    // Duplicate serial rejected
    const duplicate = createEquipmentRecord(
      {
        name: 'Duplicate Scope',
        serialNumber: 'ptx-900',
        category: 'Electrical',
        status: 'Active',
        location: 'Lab B',
      },
      created.records
    );
    expect(duplicate.success).toBe(false);
    expect(duplicate.errors.serialNumber).toMatch(/already assigned/i);

    // Update preserves id and createdAt
    const updated = updateEquipmentRecord(
      created.record.id,
      {
        name: 'Precision Oscilloscope Pro',
        serialNumber: 'PTX-900',
        category: 'Electrical',
        status: 'Under Maintenance',
        location: 'Lab A',
      },
      created.records
    );
    expect(updated.success).toBe(true);
    expect(updated.record.id).toBe(created.record.id);
    expect(updated.record.createdAt).toBe(created.record.createdAt);

    // Delete succeeds once, then second delete reports notFound
    const deleted = deleteEquipmentRecord(created.record.id, updated.records);
    expect(deleted.success).toBe(true);
    expect(deleted.records).toEqual([]);

    const secondDelete = deleteEquipmentRecord(created.record.id, []);
    expect(secondDelete.success).toBe(false);
    expect(secondDelete.notFound).toBe(true);

    // Update missing record reports notFound
    const missingUpdate = updateEquipmentRecord(
      created.record.id,
      {
        name: 'Ghost',
        serialNumber: 'PTX-900',
        category: 'Electrical',
        status: 'Active',
        location: 'Lab A',
      },
      []
    );
    expect(missingUpdate.success).toBe(false);
    expect(missingUpdate.notFound).toBe(true);
  });

  it('generates unique sequential equipment IDs and checks serial uniqueness', () => {
    const nextId = generateEquipmentId(SAMPLE_EQUIPMENT);
    expect(nextId).toBe('EQ-1006');
    expect(isSerialNumberUnique('PTX-CNC-4401', SAMPLE_EQUIPMENT)).toBe(false);
    expect(
      isSerialNumberUnique('ptx-cnc-4401', SAMPLE_EQUIPMENT, 'EQ-1001')
    ).toBe(true);
  });
});

describe('preferencesStorage service', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('stores and retrieves primitive and JSON preferences safely', () => {
    expect(setStoredValue('pref_key', 'dark')).toBe(true);
    expect(getStoredValue('pref_key', 'light')).toBe('dark');

    expect(setStoredJson('json_key', { density: 'compact' })).toBe(true);
    expect(getStoredJson('json_key', null)).toEqual({ density: 'compact' });

    localStorage.setItem('bad_json', '{broken');
    expect(getStoredJson('bad_json', { fallback: true })).toEqual({
      fallback: true,
    });
  });
});

describe('validation utility', () => {
  const existing = [
    {
      id: 'EQ-1001',
      name: 'Oscilloscope',
      serialNumber: 'PTX-OSC-100',
      category: 'Electrical',
      status: 'Active',
      location: 'Lab 1',
      createdAt: '2026-01-10T00:00:00.000Z',
    },
  ];

  it('rejects empty required fields after trimming whitespace', () => {
    const result = validateEquipment(
      {
        name: '   ',
        serialNumber: '  ',
        category: 'Electrical',
        status: 'Active',
        location: '   ',
      },
      existing,
      null
    );

    expect(result.isValid).toBe(false);
    expect(result.errors.name).toMatch(/required/i);
    expect(result.errors.serialNumber).toMatch(/required/i);
    expect(result.errors.location).toMatch(/required/i);
  });

  it('rejects names exceeding 100 characters', () => {
    const result = validateEquipment(
      {
        name: 'A'.repeat(101),
        serialNumber: 'PTX-NEW-200',
        category: 'Mechanical',
        status: 'Active',
        location: 'Bay 2',
      },
      existing,
      null
    );

    expect(result.isValid).toBe(false);
    expect(result.errors.name).toMatch(/100 characters/i);
  });

  it('detects duplicate serial numbers case-insensitively', () => {
    const result = validateEquipment(
      {
        name: 'Backup Scope',
        serialNumber: '  ptx-osc-100  ',
        category: 'Electrical',
        status: 'Active',
        location: 'Lab 2',
      },
      existing,
      null
    );

    expect(result.isValid).toBe(false);
    expect(result.errors.serialNumber).toMatch(/already assigned/i);
  });

  it('allows keeping own serial number when editing an existing record', () => {
    const result = validateEquipment(
      {
        name: 'Oscilloscope Pro',
        serialNumber: 'ptx-osc-100',
        category: 'Electrical',
        status: 'Under Maintenance',
        location: 'Lab 1',
      },
      existing,
      'EQ-1001'
    );

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
  });
});

describe('CSV export escaping', () => {
  it('neutralizes formula injection prefixes including leading whitespace and control characters', () => {
    expect(escapeCsvCell('=1+1')).toBe("'=1+1");
    expect(escapeCsvCell('+SUM(A1:A2)')).toBe("'+SUM(A1:A2)");
    expect(escapeCsvCell('-10+5')).toBe("'-10+5");
    expect(escapeCsvCell('@SUM(1,1)')).toBe('"\'@SUM(1,1)"');
    expect(escapeCsvCell('  =cmd|"/C calc"!A0')).toBe('"\'  =cmd|""/C calc""!A0"');
    expect(escapeCsvCell('\t+2+2')).toBe("'\t+2+2");
    expect(escapeCsvCell('\n-5')).toBe('"\'\n-5"');
    expect(escapeCsvCell('\u0000@evil')).toBe("'\u0000@evil");
    expect(escapeCsvCell('\r=HYPERLINK("https://example.com","Click")')).toBe(
      '"\'\r=HYPERLINK(""https://example.com"",""Click"")"'
    );
  });

  it('preserves RFC-4180 quoting without corrupting normal equipment values', () => {
    expect(escapeCsvCell('CNC Milling Machine')).toBe('CNC Milling Machine');
    expect(escapeCsvCell('PTX-CNC-4401')).toBe('PTX-CNC-4401');
    expect(escapeCsvCell('Bay A - Floor 1')).toBe('Bay A - Floor 1');
    expect(escapeCsvCell('Press, 10" Unit')).toBe('"Press, 10"" Unit"');
    expect(escapeCsvCell(null)).toBe('');

    const csv = buildEquipmentCsv([
      {
        id: 'EQ-1001',
        name: '=IMPORTXML("https://bad.test","//a")',
        serialNumber: 'PTX-CNC-4401',
        category: 'Mechanical',
        status: 'Active',
        location: 'Bay A - Floor 1, Line 2',
        createdAt: '2026-01-12T09:15:00.000Z',
      },
    ]);

    expect(csv).toContain(
      'EQ-1001,"\'=IMPORTXML(""https://bad.test"",""//a"")",PTX-CNC-4401,Mechanical,Active,"Bay A - Floor 1, Line 2",2026-01-12T09:15:00.000Z'
    );
  });
});
