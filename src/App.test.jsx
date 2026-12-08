import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import {
  SAMPLE_EQUIPMENT,
  SIDEBAR_STORAGE_KEY,
  STORAGE_KEY,
  THEME_STORAGE_KEY,
} from './utils/constants';

function getRecordsTable() {
  return screen.getByRole('table', { name: /equipment records/i });
}

describe('Equipment Tracker App', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    vi.restoreAllMocks();
  });

  it('loads initial sample records on first visit and computes dynamic stats', () => {
    render(<App />);

    const table = getRecordsTable();
    expect(within(table).getByText('CNC Milling Machine')).toBeInTheDocument();
    expect(
      within(table).getByText('High-Voltage Oscilloscope')
    ).toBeInTheDocument();
    expect(within(table).getByText('Hydraulic Press Unit')).toBeInTheDocument();

    expect(screen.getByTestId('stat-total')).toHaveTextContent('5');
    expect(screen.getByTestId('stat-active')).toHaveTextContent('3');
    expect(screen.getByTestId('stat-maintenance')).toHaveTextContent('1');
    expect(screen.getByTestId('stat-inactive')).toHaveTextContent('1');
  });

  it('adds new equipment, updates stats, and persists to localStorage', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /add equipment/i }));

    const dialog = screen.getByRole('dialog');
    await user.type(
      within(dialog).getByLabelText(/equipment name/i),
      '  Thermal Imaging Camera  '
    );
    await user.type(
      within(dialog).getByLabelText(/serial number/i),
      '  PTX-CAM-9001  '
    );
    await user.selectOptions(
      within(dialog).getByLabelText(/category/i),
      'Electrical'
    );
    await user.selectOptions(
      within(dialog).getByLabelText(/^status/i),
      'Active'
    );
    await user.type(
      within(dialog).getByLabelText(/location/i),
      '  QA Lab 3  '
    );

    await user.click(
      within(dialog).getByRole('button', { name: /save equipment/i })
    );

    const table = getRecordsTable();
    expect(within(table).getByText('Thermal Imaging Camera')).toBeInTheDocument();
    expect(within(table).getByText('PTX-CAM-9001')).toBeInTheDocument();
    expect(within(table).getByText('QA Lab 3')).toBeInTheDocument();
    expect(screen.getByTestId('stat-total')).toHaveTextContent('6');
    expect(screen.getByTestId('stat-active')).toHaveTextContent('4');
    expect(screen.getByText(/equipment added/i)).toBeInTheDocument();

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(stored).toHaveLength(6);
    expect(stored[0].name).toBe('Thermal Imaging Camera');
    expect(stored[0].serialNumber).toBe('PTX-CAM-9001');
  });

  it('validates required fields, max name length, and case-insensitive duplicate serials', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /add equipment/i }));
    await user.click(screen.getByRole('button', { name: /save equipment/i }));

    expect(screen.getByText(/equipment name is required/i)).toBeInTheDocument();
    expect(screen.getByText(/serial number is required/i)).toBeInTheDocument();
    expect(screen.getByText(/location is required/i)).toBeInTheDocument();

    const nameField = screen.getByLabelText(/equipment name/i);
    await user.click(nameField);
    await user.paste('X'.repeat(101));
    await user.type(screen.getByLabelText(/serial number/i), 'ptx-cnc-4401');
    await user.type(screen.getByLabelText(/location/i), 'Workshop 1');
    await user.click(screen.getByRole('button', { name: /save equipment/i }));

    expect(
      screen.getByText(/equipment name cannot exceed 100 characters/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/this serial number is already assigned/i)
    ).toBeInTheDocument();
  });

  it('edits existing equipment while preserving ID and createdAt', async () => {
    const user = userEvent.setup();
    render(<App />);

    const table = getRecordsTable();
    const targetRow = within(table)
      .getByText('CNC Milling Machine')
      .closest('tr');

    await user.click(
      within(targetRow).getByRole('button', { name: /edit/i })
    );

    const dialog = screen.getByRole('dialog');
    const nameInput = within(dialog).getByLabelText(/equipment name/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'CNC Milling Machine Mk II');
    await user.selectOptions(
      within(dialog).getByLabelText(/^status/i),
      'Under Maintenance'
    );

    await user.click(
      within(dialog).getByRole('button', { name: /save changes/i })
    );

    expect(
      within(getRecordsTable()).getByText('CNC Milling Machine Mk II')
    ).toBeInTheDocument();
    expect(screen.getByTestId('stat-active')).toHaveTextContent('2');
    expect(screen.getByTestId('stat-maintenance')).toHaveTextContent('2');

    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const edited = stored.find((item) => item.id === 'EQ-1001');
    expect(edited).toBeDefined();
    expect(edited.name).toBe('CNC Milling Machine Mk II');
    expect(edited.createdAt).toBe(SAMPLE_EQUIPMENT[0].createdAt);
  });

  it('deletes equipment after confirmation, supports cancelling, and supports Undo restore', async () => {
    const user = userEvent.setup();
    render(<App />);

    const table = getRecordsTable();
    const targetRow = within(table)
      .getByText('Backup Diesel Generator')
      .closest('tr');

    // Open delete modal and cancel first
    await user.click(
      within(targetRow).getByRole('button', { name: /delete/i })
    );
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^cancel$/i }));
    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    expect(
      within(getRecordsTable()).getByText('Backup Diesel Generator')
    ).toBeInTheDocument();

    // Open delete modal and confirm
    await user.click(
      within(targetRow).getByRole('button', { name: /delete/i })
    );
    const alertDialog = screen.getByRole('alertdialog');
    await user.click(
      within(alertDialog).getByRole('button', { name: /delete equipment/i })
    );

    await waitFor(() => {
      expect(
        within(getRecordsTable()).queryByText('Backup Diesel Generator')
      ).not.toBeInTheDocument();
    });
    expect(screen.getByTestId('stat-total')).toHaveTextContent('4');
    expect(screen.getByTestId('stat-inactive')).toHaveTextContent('0');

    // Click Undo on toast to restore record
    await user.click(screen.getByRole('button', { name: /undo/i }));
    expect(
      within(getRecordsTable()).getByText('Backup Diesel Generator')
    ).toBeInTheDocument();
    expect(screen.getByTestId('stat-total')).toHaveTextContent('5');
  });

  it('searches by name and serial number, combines with status filter, and shows no-results state', async () => {
    const user = userEvent.setup();
    render(<App />);

    const searchInput = screen.getByLabelText(/search equipment/i);
    const statusSelect = screen.getByLabelText(/^status$/i);

    await user.type(searchInput, 'PTX-OSC');
    expect(
      within(getRecordsTable()).getByText('High-Voltage Oscilloscope')
    ).toBeInTheDocument();
    expect(
      within(getRecordsTable()).queryByText('CNC Milling Machine')
    ).not.toBeInTheDocument();

    await user.selectOptions(statusSelect, 'Inactive');
    expect(
      screen.getByText(/no matching equipment found/i)
    ).toBeInTheDocument();

    const clearButtons = screen.getAllByRole('button', {
      name: /clear filters/i,
    });
    await user.click(clearButtons[0]);

    expect(
      within(getRecordsTable()).getByText('CNC Milling Machine')
    ).toBeInTheDocument();
    expect(
      within(getRecordsTable()).getByText('High-Voltage Oscilloscope')
    ).toBeInTheDocument();

    await user.type(searchInput, 'Hydraulic');
    await user.selectOptions(statusSelect, 'Under Maintenance');
    expect(
      within(getRecordsTable()).getByText('Hydraulic Press Unit')
    ).toBeInTheDocument();
    expect(
      within(getRecordsTable()).queryByText('CNC Milling Machine')
    ).not.toBeInTheDocument();
  });

  it('shows dedicated empty state when all equipment records are deleted and persists across reload', async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([SAMPLE_EQUIPMENT[0]]));
    const user = userEvent.setup();

    const { unmount } = render(<App />);
    const table = getRecordsTable();
    expect(within(table).getByText('CNC Milling Machine')).toBeInTheDocument();

    const row = within(table).getByText('CNC Milling Machine').closest('tr');
    await user.click(within(row).getByRole('button', { name: /delete/i }));
    const alertDialog = screen.getByRole('alertdialog');
    await user.click(
      within(alertDialog).getByRole('button', { name: /delete equipment/i })
    );

    expect(screen.getByText(/no equipment added yet/i)).toBeInTheDocument();
    expect(screen.getByTestId('stat-total')).toHaveTextContent('0');

    unmount();
    render(<App />);

    expect(screen.getByText(/no equipment added yet/i)).toBeInTheDocument();
    expect(screen.getByTestId('stat-total')).toHaveTextContent('0');
  });

  it('toggles dark mode and persists theme preference without affecting equipment data', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    const themeButton = screen.getByRole('button', {
      name: /switch to dark mode/i,
    });
    await user.click(themeButton);

    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(
      within(getRecordsTable()).getByText('CNC Milling Machine')
    ).toBeInTheDocument();

    unmount();
    render(<App />);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(
      within(getRecordsTable()).getByText('CNC Milling Machine')
    ).toBeInTheDocument();
  });

  it('supports sidebar navigation filters, sidebar collapse, and category filtering', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /collapse sidebar/i }));
    expect(
      screen.getByRole('button', { name: /expand sidebar/i })
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /expand sidebar/i }));

    const nav = screen.getByRole('navigation', { name: /equipment views/i });
    await user.click(
      within(nav).getByRole('button', { name: /under maintenance/i })
    );

    expect(
      within(getRecordsTable()).getByText('Hydraulic Press Unit')
    ).toBeInTheDocument();
    expect(
      within(getRecordsTable()).queryByText('CNC Milling Machine')
    ).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText(/category/i), 'Electrical');
    expect(
      screen.getByText(/no equipment found in electrical/i)
    ).toBeInTheDocument();

    await user.click(within(nav).getByRole('button', { name: /dashboard/i }));
    expect(
      within(getRecordsTable()).getByText('CNC Milling Machine')
    ).toBeInTheDocument();
    expect(
      within(getRecordsTable()).getByText('Hydraulic Press Unit')
    ).toBeInTheDocument();
  });

  it('does not show success notification if localStorage persistence fails', async () => {
    const user = userEvent.setup();
    render(<App />);

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      const err = new Error('QuotaExceededError');
      err.name = 'QuotaExceededError';
      throw err;
    });

    await user.click(screen.getByRole('button', { name: /add equipment/i }));
    await user.type(screen.getByLabelText(/equipment name/i), 'Spectrum Analyzer');
    await user.type(screen.getByLabelText(/serial number/i), 'PTX-SPA-7700');
    await user.type(screen.getByLabelText(/location/i), 'Lab 4');
    await user.click(screen.getByRole('button', { name: /save equipment/i }));

    await waitFor(() => {
      expect(screen.getByText(/save failed/i)).toBeInTheDocument();
    });
    expect(screen.queryByText(/equipment added/i)).not.toBeInTheDocument();
  });

  it('filters inventory when clicking KPI dashboard cards and remembers sidebar collapse state', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    await user.click(
      screen.getByRole('button', { name: /active equipment: 3/i })
    );
    expect(
      within(getRecordsTable()).getByText('CNC Milling Machine')
    ).toBeInTheDocument();
    expect(
      within(getRecordsTable()).queryByText('Hydraulic Press Unit')
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /total equipment: 5/i })
    );
    expect(
      within(getRecordsTable()).getByText('Hydraulic Press Unit')
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /collapse sidebar/i }));
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe('true');

    unmount();
    render(<App />);
    expect(
      screen.getByRole('button', { name: /expand sidebar/i })
    ).toBeInTheDocument();
  });

  it('supports quick status-change dropdown, notification bell alerts, and detail drawer', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Open Notification Bell -> initial seeded alerts exist
    await user.click(screen.getByRole('button', { name: /notifications/i }));
    expect(
      screen.getByRole('dialog', { name: /notification center/i })
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /mark read/i }));

    // Quick status change to Under Maintenance triggers new unread alert
    const row = within(getRecordsTable())
      .getByText('CNC Milling Machine')
      .closest('tr');
    await user.click(
      within(row).getByRole('button', {
        name: /change status for cnc milling machine/i,
      })
    );

    const listbox = screen.getByRole('listbox', {
      name: /select status for cnc milling machine/i,
    });
    await user.click(
      within(listbox).getByRole('button', { name: /under maintenance/i })
    );

    expect(screen.getByTestId('stat-active')).toHaveTextContent('2');
    expect(screen.getByTestId('stat-maintenance')).toHaveTextContent('2');
    expect(
      screen.getByRole('button', { name: /notifications, 1 unread/i })
    ).toBeInTheDocument();

    // Open detail drawer from View button
    await user.click(
      within(row).getByRole('button', { name: /view cnc milling machine/i })
    );
    const drawer = screen.getByRole('dialog');
    expect(within(drawer).getByText('PTX-CNC-4401')).toBeInTheDocument();

    await user.click(
      within(drawer).getByRole('button', { name: /^active$/i })
    );
    expect(screen.getByTestId('stat-active')).toHaveTextContent('3');
  });

  it('supports table sorting, pagination, profile menu, Reports CSV export, and Settings clear-all', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Change page size to 5 and add a 6th record to test pagination
    await user.selectOptions(screen.getByLabelText(/rows per page/i), '5');
    await user.click(screen.getByRole('button', { name: /add equipment/i }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText(/equipment name/i), 'Arc Welder');
    await user.type(within(dialog).getByLabelText(/serial number/i), 'PTX-WLD-1111');
    await user.type(within(dialog).getByLabelText(/location/i), 'Bay C');
    await user.click(
      within(dialog).getByRole('button', { name: /save equipment/i })
    );

    expect(screen.getByText(/page/i)).toHaveTextContent('Page 1 of 2');
    await user.click(screen.getByRole('button', { name: /next page/i }));
    expect(screen.getByText(/page/i)).toHaveTextContent('Page 2 of 2');

    // Sort by Equipment Name ascending
    await user.click(
      within(getRecordsTable()).getByRole('button', { name: /equipment name/i })
    );
    expect(within(getRecordsTable()).getByText('Arc Welder')).toBeInTheDocument();

    // Open Profile Menu -> navigate to Reports and export CSV
    await user.click(
      screen.getByRole('button', { name: /open user profile menu/i })
    );
    const profileMenu = screen.getByRole('menu', { name: /user profile menu/i });
    await user.click(
      within(profileMenu).getByRole('menuitem', { name: /reports & analytics/i })
    );
    expect(screen.getByText(/equipment analytics & reports/i)).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: /export report to csv/i })
    );
    expect(screen.getByText(/report exported/i)).toBeInTheDocument();

    // Navigate to Settings via Sidebar -> Clear All Equipment
    const nav = screen.getByRole('navigation', { name: /equipment views/i });
    await user.click(within(nav).getByRole('button', { name: /settings/i }));
    await user.click(
      screen.getByRole('button', { name: /clear all equipment/i })
    );
    await user.click(
      screen.getByRole('button', { name: /confirm clear all/i })
    );
    expect(screen.queryByTestId('stat-total')).not.toBeInTheDocument();
    await user.click(within(nav).getByRole('button', { name: /dashboard/i }));
    expect(screen.getByText(/no equipment added yet/i)).toBeInTheDocument();
  });

  it('protects unsaved form data before discarding changes', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /add equipment/i }));
    const dialog = screen.getByRole('dialog');

    const nameInput = within(dialog).getByLabelText(/equipment name/i);
    await user.type(nameInput, 'Unsaved Oscilloscope');

    await user.click(within(dialog).getByRole('button', { name: /^cancel$/i }));
    expect(
      within(dialog).getByText(/you have unsaved changes\. discard them\?/i)
    ).toBeInTheDocument();

    await user.click(
      within(dialog).getByRole('button', { name: /keep editing/i })
    );
    expect(nameInput).toHaveValue('Unsaved Oscilloscope');

    await user.click(within(dialog).getByRole('button', { name: /^cancel$/i }));
    await user.click(
      within(dialog).getByRole('button', { name: /discard changes/i })
    );
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('supports clearing optional demo dataset and safe recovery from corrupted localStorage', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);

    // Clear optional initial demo records
    expect(screen.getByText(/initial demo dataset/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /clear demo data/i }));
    expect(screen.getByText(/no equipment added yet/i)).toBeInTheDocument();
    unmount();

    // Corrupted JSON recovery
    localStorage.setItem(STORAGE_KEY, '{corrupted-json');
    render(<App />);

    expect(
      screen.getAllByText(/stored equipment data could not be parsed/i).length
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole('button', { name: /download raw backup/i })
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reset storage/i }));
    expect(screen.getByText(/no equipment added yet/i)).toBeInTheDocument();
  });
});
