import { useMemo, useState } from 'react';
import { Database, Download, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import ConfirmDialog from '../components/ConfirmDialog';
import { STORAGE_KEYS } from '../data/defaultCategories';
import { formatINR } from '../utils/currency';

export default function Settings({
  expenses,
  categories,
  onExportAllCsv,
  onClearAllExpenses,
  onClearSampleExpenses,
  onRestoreSampleData,
  onFactoryReset,
}) {
  const [confirmAction, setConfirmAction] = useState(null);

  const sampleCount = useMemo(
    () => expenses.filter((exp) => exp.isSample).length,
    [expenses]
  );

  const totalSpentAllTime = useMemo(
    () => expenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0),
    [expenses]
  );

  const storageBytes = useMemo(() => {
    try {
      const expLen = (window.localStorage.getItem(STORAGE_KEYS.EXPENSES) || '').length;
      const catLen = (window.localStorage.getItem(STORAGE_KEYS.CATEGORIES) || '').length;
      return expLen + catLen;
    } catch {
      return 0;
    }
  }, [expenses, categories]);

  const handleConfirm = () => {
    if (confirmAction === 'clearAll') onClearAllExpenses();
    if (confirmAction === 'clearSample') onClearSampleExpenses();
    if (confirmAction === 'restoreSample') onRestoreSampleData();
    if (confirmAction === 'factoryReset') onFactoryReset();
    setConfirmAction(null);
  };

  const dialogConfig = {
    clearAll: {
      title: 'Clear All Expense Data',
      message:
        'This will permanently remove all recorded expenses from your browser localStorage. Your custom categories will be preserved.',
      confirmLabel: 'Clear All Expenses',
      variant: 'danger',
    },
    clearSample: {
      title: 'Remove Sample Data',
      message: `This will remove the ${sampleCount} pre-loaded sample expenses while keeping any expenses you created yourself.`,
      confirmLabel: 'Remove Sample Data',
      variant: 'danger',
    },
    restoreSample: {
      title: 'Load Sample Data',
      message:
        'This will add the demo sample transactions for the last 6 months (skipping duplicates) so you can preview dashboard analytics.',
      confirmLabel: 'Load Sample Data',
      variant: 'primary',
    },
    factoryReset: {
      title: 'Reset to Factory Defaults',
      message:
        'This will reset all categories back to the 6 default categories and restore the initial sample expenses. Any custom data will be lost.',
      confirmLabel: 'Reset Everything',
      variant: 'danger',
    },
  };

  const activeDialog = confirmAction ? dialogConfig[confirmAction] : null;

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings &amp; Data</h1>
          <p className="page-subtitle">
            Manage localStorage persistence, backups, sample data, and storage reset options.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        <section className="card" aria-labelledby="settings-actions-title">
          <div className="card-header">
            <div>
              <h2 id="settings-actions-title" className="card-title">
                Data Management
              </h2>
              <p className="card-subtitle">
                All data stays private in your browser — nothing is sent to external servers
              </p>
            </div>
          </div>

          <div className="settings-action-list">
            <div className="settings-row">
              <div>
                <div className="settings-row-title">Export Full Backup (CSV)</div>
                <div className="settings-row-desc">
                  Download all {expenses.length} expenses as a UTF-8 CSV spreadsheet.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onExportAllCsv}
                disabled={expenses.length === 0}
              >
                <Download size={15} aria-hidden="true" />
                <span>Export CSV</span>
              </button>
            </div>

            {sampleCount > 0 ? (
              <div className="settings-row">
                <div>
                  <div className="settings-row-title">Remove Sample Transactions</div>
                  <div className="settings-row-desc">
                    Delete only the {sampleCount} sample items and keep your own entries.
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setConfirmAction('clearSample')}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  <span>Remove Samples</span>
                </button>
              </div>
            ) : (
              <div className="settings-row">
                <div>
                  <div className="settings-row-title">Load Demo Sample Data</div>
                  <div className="settings-row-desc">
                    Populate realistic 6-month sample transactions for demonstration.
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setConfirmAction('restoreSample')}
                >
                  <Sparkles size={15} aria-hidden="true" />
                  <span>Load Samples</span>
                </button>
              </div>
            )}

            <div className="settings-row">
              <div>
                <div className="settings-row-title">Clear All Expense Data</div>
                <div className="settings-row-desc">
                  Permanently delete every expense while keeping your category list.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setConfirmAction('clearAll')}
                disabled={expenses.length === 0}
              >
                <Trash2 size={15} aria-hidden="true" />
                <span>Clear Expenses</span>
              </button>
            </div>

            <div className="settings-row">
              <div>
                <div className="settings-row-title">Factory Reset</div>
                <div className="settings-row-desc">
                  Restore default categories and initial sample transactions.
                </div>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setConfirmAction('factoryReset')}
              >
                <RotateCcw size={15} aria-hidden="true" />
                <span>Factory Reset</span>
              </button>
            </div>
          </div>
        </section>

        <section className="card" aria-labelledby="settings-storage-title">
          <div className="card-header">
            <div>
              <h2 id="settings-storage-title" className="card-title">
                LocalStorage Diagnostics
              </h2>
              <p className="card-subtitle">Live state of versioned browser storage keys</p>
            </div>
            <Database size={18} aria-hidden="true" />
          </div>

          <div className="kv-list">
            <div className="kv-row">
              <span className="kv-key">Total Stored Expenses</span>
              <span className="kv-val">{expenses.length}</span>
            </div>
            <div className="kv-row">
              <span className="kv-key">Sample Expenses</span>
              <span className="kv-val">{sampleCount}</span>
            </div>
            <div className="kv-row">
              <span className="kv-key">All-Time Total Spend</span>
              <span className="kv-val">{formatINR(totalSpentAllTime)}</span>
            </div>
            <div className="kv-row">
              <span className="kv-key">Active Categories</span>
              <span className="kv-val">{categories.length}</span>
            </div>
            <div className="kv-row">
              <span className="kv-key">Expenses Storage Key</span>
              <span className="kv-val">{STORAGE_KEYS.EXPENSES}</span>
            </div>
            <div className="kv-row">
              <span className="kv-key">Categories Storage Key</span>
              <span className="kv-val">{STORAGE_KEYS.CATEGORIES}</span>
            </div>
            <div className="kv-row">
              <span className="kv-key">Storage Size</span>
              <span className="kv-val">{(storageBytes / 1024).toFixed(2)} KB</span>
            </div>
          </div>
        </section>
      </div>

      <ConfirmDialog
        isOpen={Boolean(activeDialog)}
        title={activeDialog?.title || ''}
        message={activeDialog?.message || ''}
        confirmLabel={activeDialog?.confirmLabel || 'Confirm'}
        variant={activeDialog?.variant || 'danger'}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmAction(null)}
      />
    </>
  );
}
