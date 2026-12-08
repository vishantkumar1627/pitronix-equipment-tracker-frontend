export const STORAGE_KEY = 'pitronix_equipment_tracker_v1';

export const CORRUPTED_BACKUP_KEY = 'pitronix_equipment_tracker_corrupted_backup_v1';

export const THEME_STORAGE_KEY = 'pitronix_theme_v1';

export const SIDEBAR_STORAGE_KEY = 'pitronix_sidebar_collapsed_v1';

export const SETTINGS_STORAGE_KEY = 'pitronix_settings_v1';

export const ACTIVITY_STORAGE_KEY = 'pitronix_activity_log_v1';

export const ALERTS_STORAGE_KEY = 'pitronix_alerts_v1';

export const EQUIPMENT_CATEGORIES = ['Electrical', 'Mechanical', 'Other'];

export const CATEGORY_FILTER_OPTIONS = ['All', ...EQUIPMENT_CATEGORIES];

export const EQUIPMENT_STATUSES = ['Active', 'Under Maintenance', 'Inactive'];

export const STATUS_FILTER_OPTIONS = ['All', ...EQUIPMENT_STATUSES];

export const MAX_NAME_LENGTH = 100;

export const PAGE_SIZE_OPTIONS = [5, 10, 25];

export const SAMPLE_EQUIPMENT = [
  {
    id: 'EQ-1001',
    name: 'CNC Milling Machine',
    serialNumber: 'PTX-CNC-4401',
    category: 'Mechanical',
    status: 'Active',
    location: 'Bay A - Floor 1',
    createdAt: '2026-01-12T09:15:00.000Z',
  },
  {
    id: 'EQ-1002',
    name: 'High-Voltage Oscilloscope',
    serialNumber: 'PTX-OSC-2208',
    category: 'Electrical',
    status: 'Active',
    location: 'Electronics Lab 2',
    createdAt: '2026-01-18T14:30:00.000Z',
  },
  {
    id: 'EQ-1003',
    name: 'Hydraulic Press Unit',
    serialNumber: 'PTX-HYD-8810',
    category: 'Mechanical',
    status: 'Under Maintenance',
    location: 'Assembly Line B',
    createdAt: '2026-02-03T11:00:00.000Z',
  },
  {
    id: 'EQ-1004',
    name: 'Backup Diesel Generator',
    serialNumber: 'PTX-GEN-1055',
    category: 'Electrical',
    status: 'Inactive',
    location: 'Utility Wing North',
    createdAt: '2026-02-14T16:45:00.000Z',
  },
  {
    id: 'EQ-1005',
    name: 'Laser Calibration Bench',
    serialNumber: 'PTX-CAL-3319',
    category: 'Other',
    status: 'Active',
    location: 'QA Metrology Room',
    createdAt: '2026-02-22T08:20:00.000Z',
  },
];
