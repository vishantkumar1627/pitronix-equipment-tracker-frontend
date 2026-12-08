import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_STATUSES,
  MAX_NAME_LENGTH,
} from './constants';

/**
 * Normalizes equipment form values by trimming unnecessary whitespace.
 */
export function sanitizeEquipmentInput(values) {
  return {
    name: typeof values.name === 'string' ? values.name.trim() : '',
    serialNumber:
      typeof values.serialNumber === 'string' ? values.serialNumber.trim() : '',
    category: typeof values.category === 'string' ? values.category.trim() : '',
    status: typeof values.status === 'string' ? values.status.trim() : '',
    location: typeof values.location === 'string' ? values.location.trim() : '',
  };
}

/**
 * Validates equipment form fields against assignment rules.
 *
 * @param {object} values - Raw or sanitized form input values.
 * @param {Array} existingRecords - Current list of equipment records.
 * @param {string|null} editingId - Record ID being edited, or null when adding.
 * @returns {{ isValid: boolean, errors: object, sanitized: object }}
 */
export function validateEquipment(values, existingRecords = [], editingId = null) {
  const sanitized = sanitizeEquipmentInput(values);
  const errors = {};

  if (!sanitized.name) {
    errors.name = 'Equipment name is required.';
  } else if (sanitized.name.length > MAX_NAME_LENGTH) {
    errors.name = `Equipment name cannot exceed ${MAX_NAME_LENGTH} characters.`;
  }

  if (!sanitized.serialNumber) {
    errors.serialNumber = 'Serial number is required.';
  } else {
    const normalizedSerial = sanitized.serialNumber.toLowerCase();
    const isDuplicate = existingRecords.some(
      (record) =>
        record.id !== editingId &&
        record.serialNumber.trim().toLowerCase() === normalizedSerial
    );

    if (isDuplicate) {
      errors.serialNumber =
        'This serial number is already assigned to another equipment record.';
    }
  }

  if (!EQUIPMENT_CATEGORIES.includes(sanitized.category)) {
    errors.category = 'Please select a valid category (Electrical, Mechanical, or Other).';
  }

  if (!EQUIPMENT_STATUSES.includes(sanitized.status)) {
    errors.status = 'Please select a valid status (Active, Under Maintenance, or Inactive).';
  }

  if (!sanitized.location) {
    errors.location = 'Location is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}
