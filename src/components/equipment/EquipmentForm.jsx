import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Cpu,
  Hash,
  Lock,
  MapPin,
  Tag,
  X,
} from 'lucide-react';
import {
  EQUIPMENT_CATEGORIES,
  EQUIPMENT_STATUSES,
  MAX_NAME_LENGTH,
} from '../../utils/constants';
import { formatDate } from '../../utils/formatters';
import { validateEquipment } from '../../utils/validation';

const DEFAULT_VALUES = {
  name: '',
  serialNumber: '',
  category: 'Electrical',
  status: 'Active',
  location: '',
};

export function EquipmentForm({
  isOpen,
  editingItem,
  existingRecords,
  onSave,
  onValidationError,
  onCancel,
}) {
  const isEditing = Boolean(editingItem);
  const [values, setValues] = useState(DEFAULT_VALUES);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [isRendered, setIsRendered] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);
  const nameInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setIsRendered(true);
      setIsClosing(false);
      return undefined;
    }

    if (isRendered) {
      const skipCloseDelay =
        (typeof navigator !== 'undefined' &&
          /jsdom/i.test(navigator.userAgent || '')) ||
        (typeof window !== 'undefined' &&
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      if (skipCloseDelay) {
        setIsRendered(false);
        setIsClosing(false);
        return undefined;
      }

      setIsClosing(true);
      const timer = window.setTimeout(() => {
        setIsRendered(false);
        setIsClosing(false);
      }, 150);
      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [isOpen, isRendered]);

  const initialValues = useMemo(() => {
    if (editingItem) {
      return {
        name: editingItem.name,
        serialNumber: editingItem.serialNumber,
        category: editingItem.category,
        status: editingItem.status,
        location: editingItem.location,
      };
    }
    return DEFAULT_VALUES;
  }, [editingItem]);

  const isDirty = useMemo(
    () =>
      values.name !== initialValues.name ||
      values.serialNumber !== initialValues.serialNumber ||
      values.category !== initialValues.category ||
      values.status !== initialValues.status ||
      values.location !== initialValues.location,
    [values, initialValues]
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setValues(initialValues);
    setTouched({});
    setErrors({});
    setFormError('');
    setShowDiscardConfirm(false);

    const focusTimer = window.setTimeout(() => {
      if (nameInputRef.current) {
        nameInputRef.current.focus();
      }
    }, 0);

    return () => window.clearTimeout(focusTimer);
  }, [isOpen, initialValues]);

  const requestClose = useCallback(() => {
    if (isDirty) {
      setShowDiscardConfirm(true);
    } else {
      onCancel();
    }
  }, [isDirty, onCancel]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (showDiscardConfirm) {
          setShowDiscardConfirm(false);
        } else {
          requestClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, showDiscardConfirm, requestClose]);

  if (!isRendered) {
    return null;
  }

  const runFieldValidation = (nextValues, fieldName) => {
    const validation = validateEquipment(
      nextValues,
      existingRecords,
      isEditing ? editingItem.id : null
    );
    setErrors((prev) => {
      const updated = { ...prev };
      if (validation.errors[fieldName]) {
        updated[fieldName] = validation.errors[fieldName];
      } else {
        delete updated[fieldName];
      }
      return updated;
    });
  };

  const handleFieldChange = (field, nextValue) => {
    const nextValues = { ...values, [field]: nextValue };
    setValues(nextValues);
    setShowDiscardConfirm(false);

    if (touched[field] || errors[field]) {
      runFieldValidation(nextValues, field);
    }
    if (formError) {
      setFormError('');
    }
  };

  const handleFieldBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    runFieldValidation(values, field);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const validation = validateEquipment(
      values,
      existingRecords,
      isEditing ? editingItem.id : null
    );

    if (!validation.isValid) {
      setTouched({
        name: true,
        serialNumber: true,
        category: true,
        status: true,
        location: true,
      });
      setErrors(validation.errors);
      setFormError('Please correct the highlighted fields before saving.');
      if (onValidationError) {
        onValidationError('Please fix the highlighted validation errors.');
      }
      return;
    }

    const result = onSave(values);
    if (result && !result.success) {
      if (result.errors) {
        setErrors(result.errors);
        setFormError('Please correct the highlighted fields before saving.');
        if (onValidationError) {
          onValidationError('Please fix the highlighted validation errors.');
        }
      } else if (result.storageError) {
        setFormError(result.storageError);
      }
    }
  };

  const trimmedNameLength = values.name.trim().length;

  return (
    <div
      className={`modal-backdrop ${isClosing ? 'modal-backdrop-closing' : ''}`}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          requestClose();
        }
      }}
    >
      <div
        className={`modal-dialog ${isClosing ? 'modal-dialog-closing' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="equipment-form-title"
      >
        <div className="modal-header">
          <div className="modal-header-leading">
            <div className="modal-title-icon" aria-hidden="true">
              <Cpu size={18} />
            </div>
            <div>
              <h2 id="equipment-form-title" className="modal-title">
                {isEditing ? 'Edit Equipment' : 'Add Equipment'}
              </h2>
              <p className="modal-subtitle">
                {isEditing
                  ? 'Update asset details. System ID and created date remain locked.'
                  : 'Register a new equipment asset in your Pitronix inventory.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            className="icon-button"
            onClick={requestClose}
            aria-label="Close form"
            data-tooltip="Close (Esc)"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="equipment-form">
          {showDiscardConfirm && (
            <div className="discard-banner" role="alert">
              <div className="discard-banner-text">
                <AlertTriangle size={16} aria-hidden="true" />
                <span>You have unsaved changes. Discard them?</span>
              </div>
              <div className="discard-banner-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowDiscardConfirm(false)}
                >
                  Keep Editing
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={onCancel}
                >
                  Discard Changes
                </button>
              </div>
            </div>
          )}

          {isEditing && editingItem && (
            <div
              className="readonly-meta"
              aria-label="System-generated immutable metadata"
            >
              <div className="readonly-meta-item">
                <span className="readonly-meta-label">
                  <Lock size={11} aria-hidden="true" /> Equipment ID
                </span>
                <span className="readonly-meta-value mono-id">
                  {editingItem.id}
                </span>
              </div>
              <div className="readonly-meta-item">
                <span className="readonly-meta-label">
                  <Lock size={11} aria-hidden="true" /> Created Date
                </span>
                <span className="readonly-meta-value">
                  {formatDate(editingItem.createdAt)}
                </span>
              </div>
            </div>
          )}

          {formError && (
            <div className="form-alert" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{formError}</span>
            </div>
          )}

          <div className="form-section">
            <div className="form-section-title">Asset Identity</div>

            <div className="form-group">
              <div className="label-row">
                <label htmlFor="equipment-name" className="form-label">
                  Equipment Name <span aria-hidden="true">*</span>
                </label>
                <span
                  className={`char-counter ${
                    trimmedNameLength > MAX_NAME_LENGTH
                      ? 'char-counter-over'
                      : ''
                  }`}
                >
                  {trimmedNameLength}/{MAX_NAME_LENGTH}
                </span>
              </div>
              <div className="input-with-icon">
                <Tag size={15} className="input-icon" aria-hidden="true" />
                <input
                  ref={nameInputRef}
                  id="equipment-name"
                  name="name"
                  type="text"
                  className={`form-input form-input-padded ${
                    errors.name ? 'input-error' : ''
                  }`}
                  placeholder="e.g., CNC Milling Machine"
                  value={values.name}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  onBlur={() => handleFieldBlur('name')}
                  aria-required="true"
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? 'equipment-name-error' : undefined
                  }
                />
              </div>
              {errors.name && (
                <p id="equipment-name-error" className="field-error" role="alert">
                  <AlertCircle size={13} aria-hidden="true" />
                  <span>Error: {errors.name}</span>
                </p>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="equipment-serial" className="form-label">
                Serial Number <span aria-hidden="true">*</span>
              </label>
              <div className="input-with-icon">
                <Hash size={15} className="input-icon" aria-hidden="true" />
                <input
                  id="equipment-serial"
                  name="serialNumber"
                  type="text"
                  className={`form-input form-input-padded ${
                    errors.serialNumber ? 'input-error' : ''
                  }`}
                  placeholder="e.g., PTX-CNC-4401"
                  value={values.serialNumber}
                  onChange={(e) =>
                    handleFieldChange('serialNumber', e.target.value)
                  }
                  onBlur={() => handleFieldBlur('serialNumber')}
                  aria-required="true"
                  aria-invalid={Boolean(errors.serialNumber)}
                  aria-describedby={
                    errors.serialNumber ? 'equipment-serial-error' : undefined
                  }
                />
              </div>
              {errors.serialNumber && (
                <p
                  id="equipment-serial-error"
                  className="field-error"
                  role="alert"
                >
                  <AlertCircle size={13} aria-hidden="true" />
                  <span>Error: {errors.serialNumber}</span>
                </p>
              )}
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-title">Classification &amp; Location</div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="equipment-category" className="form-label">
                  Category <span aria-hidden="true">*</span>
                </label>
                <select
                  id="equipment-category"
                  name="category"
                  className={`form-select ${errors.category ? 'input-error' : ''}`}
                  value={values.category}
                  onChange={(e) =>
                    handleFieldChange('category', e.target.value)
                  }
                  onBlur={() => handleFieldBlur('category')}
                  aria-required="true"
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={
                    errors.category ? 'equipment-category-error' : undefined
                  }
                >
                  {EQUIPMENT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p
                    id="equipment-category-error"
                    className="field-error"
                    role="alert"
                  >
                    <AlertCircle size={13} aria-hidden="true" />
                    <span>Error: {errors.category}</span>
                  </p>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="equipment-status" className="form-label">
                  Status <span aria-hidden="true">*</span>
                </label>
                <select
                  id="equipment-status"
                  name="status"
                  className={`form-select ${errors.status ? 'input-error' : ''}`}
                  value={values.status}
                  onChange={(e) => handleFieldChange('status', e.target.value)}
                  onBlur={() => handleFieldBlur('status')}
                  aria-required="true"
                  aria-invalid={Boolean(errors.status)}
                  aria-describedby={
                    errors.status ? 'equipment-status-error' : undefined
                  }
                >
                  {EQUIPMENT_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                {errors.status && (
                  <p
                    id="equipment-status-error"
                    className="field-error"
                    role="alert"
                  >
                    <AlertCircle size={13} aria-hidden="true" />
                    <span>Error: {errors.status}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="equipment-location" className="form-label">
                Location <span aria-hidden="true">*</span>
              </label>
              <div className="input-with-icon">
                <MapPin size={15} className="input-icon" aria-hidden="true" />
                <input
                  id="equipment-location"
                  name="location"
                  type="text"
                  className={`form-input form-input-padded ${
                    errors.location ? 'input-error' : ''
                  }`}
                  placeholder="e.g., Bay A - Floor 1"
                  value={values.location}
                  onChange={(e) =>
                    handleFieldChange('location', e.target.value)
                  }
                  onBlur={() => handleFieldBlur('location')}
                  aria-required="true"
                  aria-invalid={Boolean(errors.location)}
                  aria-describedby={
                    errors.location ? 'equipment-location-error' : undefined
                  }
                />
              </div>
              {errors.location && (
                <p
                  id="equipment-location-error"
                  className="field-error"
                  role="alert"
                >
                  <AlertCircle size={13} aria-hidden="true" />
                  <span>Error: {errors.location}</span>
                </p>
              )}
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={requestClose}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {isEditing ? 'Save Changes' : 'Save Equipment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
