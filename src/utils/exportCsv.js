const FORMULA_PREFIX_PATTERN = /^[\s\u0000-\u001f]*[=+\-@]|^[\t\r]/;

/**
 * Escapes a CSV cell per RFC-4180 while neutralizing spreadsheet formula injection.
 */
export function escapeCsvCell(value) {
  const stringValue = value === null || value === undefined ? '' : String(value);
  const safeValue = FORMULA_PREFIX_PATTERN.test(stringValue)
    ? `'${stringValue}`
    : stringValue;

  if (/[",\n\r]/.test(safeValue)) {
    return `"${safeValue.replace(/"/g, '""')}"`;
  }
  return safeValue;
}

/**
 * Builds a CSV string from equipment records.
 */
export function buildEquipmentCsv(records = []) {
  const headers = [
    'Equipment ID',
    'Name',
    'Serial Number',
    'Category',
    'Status',
    'Location',
    'Created Date',
  ];

  const rows = records.map((item) => [
    item.id,
    item.name,
    item.serialNumber,
    item.category,
    item.status,
    item.location,
    item.createdAt,
  ]);

  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');
}

/**
 * Generates and downloads a CSV report for the provided equipment records.
 */
export function exportEquipmentToCsv(records = []) {
  const csvContent = buildEquipmentCsv(records);
  const dateTag = new Date().toISOString().slice(0, 10);
  const filename = `pitronix-equipment-report-${dateTag}.csv`;

  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    typeof Blob === 'undefined'
  ) {
    return { success: false, filename, csvContent };
  }

  try {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url =
      typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function'
        ? URL.createObjectURL(blob)
        : '';

    if (url) {
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    return { success: true, filename, csvContent };
  } catch {
    return { success: false, filename, csvContent };
  }
}
