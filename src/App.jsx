import { useCallback, useEffect, useMemo, useState } from 'react';
import ConfirmDialog from './components/ConfirmDialog';
import ExpenseForm from './components/ExpenseForm';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import { DEFAULT_CATEGORIES, STORAGE_KEYS } from './data/defaultCategories';
import { createSampleExpenses } from './data/sampleExpenses';
import {
  isValidCategoryArray,
  isValidExpenseArray,
  sanitizeCategories,
  sanitizeExpenses,
} from './data/storageSchemas';
import { useLocalStorage } from './hooks/useLocalStorage';
import Analytics from './pages/Analytics';
import Categories from './pages/Categories';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import Transactions from './pages/Transactions';
import { exportExpensesToCsv } from './utils/csvExport';
import { formatINR } from './utils/currency';
import { formatDisplayDate, getCurrentMonthKey, getMonthKey, getTodayISO } from './utils/dateUtils';

function generateId(prefix) {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [categories, setCategories] = useLocalStorage(
    STORAGE_KEYS.CATEGORIES,
    DEFAULT_CATEGORIES,
    {
      validate: isValidCategoryArray,
      sanitize: sanitizeCategories,
    }
  );

  const [expenses, setExpenses] = useLocalStorage(
    STORAGE_KEYS.EXPENSES,
    () => createSampleExpenses(),
    {
      validate: isValidExpenseArray,
      sanitize: sanitizeExpenses,
    }
  );

  const [activePage, setActivePage] = useState('dashboard');
  const [selectedMonthKey, setSelectedMonthKey] = useState(() => getCurrentMonthKey());
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const [expenseModal, setExpenseModal] = useState({
    isOpen: false,
    editingExpense: null,
  });
  const [expenseToDelete, setExpenseToDelete] = useState(null);
  const [confirmClearSamples, setConfirmClearSamples] = useState(false);
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = generateId('toast');
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setIsMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isMobileMenuOpen]);

  const categoriesById = useMemo(
    () => new Map(categories.map((cat) => [cat.id, cat])),
    [categories]
  );

  const selectedMonthStats = useMemo(() => {
    let total = 0;
    let count = 0;
    for (const exp of expenses) {
      if (getMonthKey(exp.date) === selectedMonthKey) {
        total += Number(exp.amount) || 0;
        count += 1;
      }
    }
    return {
      total: Math.round(total * 100) / 100,
      count,
    };
  }, [expenses, selectedMonthKey]);

  const handleGlobalSearchChange = (value) => {
    setSearchQuery(value);
    if (value.trim() !== '' && activePage !== 'transactions') {
      setActivePage('transactions');
    }
  };

  const openAddExpense = () => {
    if (categories.length === 0) {
      showToast('Please create a category before adding an expense.', 'error');
      setActivePage('categories');
      return;
    }
    setExpenseModal({ isOpen: true, editingExpense: null });
  };

  const openEditExpense = (expense) => {
    setExpenseModal({ isOpen: true, editingExpense: expense });
  };

  const closeExpenseModal = () => {
    setExpenseModal({ isOpen: false, editingExpense: null });
  };

  const handleSaveExpense = (sanitizedData, editingId) => {
    if (editingId) {
      setExpenses((prev) =>
        prev.map((exp) => {
          if (exp.id !== editingId) return exp;
          const { isSample: _dropSample, ...rest } = exp;
          return {
            ...rest,
            ...sanitizedData,
          };
        })
      );
      showToast('Expense updated successfully.');
    } else {
      const newExpense = {
        id: generateId('exp'),
        ...sanitizedData,
        createdAt: new Date().toISOString(),
      };
      setExpenses((prev) => [newExpense, ...prev]);
      showToast('Expense added successfully.');
    }
  };

  const handleConfirmDeleteExpense = () => {
    if (!expenseToDelete) return;
    setExpenses((prev) => prev.filter((exp) => exp.id !== expenseToDelete.id));
    setExpenseToDelete(null);
    showToast('Expense deleted.');
  };

  const handleAddCategory = (sanitizedCategory) => {
    const newCategory = {
      id: generateId('cat'),
      ...sanitizedCategory,
    };
    setCategories((prev) => [...prev, newCategory]);
    showToast(`Category "${newCategory.name}" created.`);
  };

  const handleUpdateCategory = (categoryId, sanitizedCategory) => {
    setCategories((prev) =>
      prev.map((cat) => (cat.id === categoryId ? { ...cat, ...sanitizedCategory } : cat))
    );
    showToast(`Category "${sanitizedCategory.name}" updated.`);
  };

  const handleDeleteCategory = (categoryId, reassignTargetId) => {
    const target = categoriesById.get(categoryId);
    if (reassignTargetId) {
      setExpenses((prev) =>
        prev.map((exp) =>
          exp.categoryId === categoryId ? { ...exp, categoryId: reassignTargetId } : exp
        )
      );
    }
    setCategories((prev) => prev.filter((cat) => cat.id !== categoryId));

    if (reassignTargetId) {
      const targetName = categoriesById.get(reassignTargetId)?.name || 'selected category';
      showToast(`Deleted "${target?.name}" and reassigned expenses to "${targetName}".`);
    } else {
      showToast(`Category "${target?.name}" deleted.`);
    }
  };

  const runCsvExport = (list, filename) => {
    const result = exportExpensesToCsv(list, categories, filename);
    if (result.success) {
      showToast(
        `Exported ${result.count} ${result.count === 1 ? 'expense' : 'expenses'} to ${result.filename}.`
      );
    } else {
      showToast(result.error || 'Export failed.', 'error');
    }
  };

  const handleExportMonthCsv = () => {
    const monthList = expenses
      .filter((exp) => getMonthKey(exp.date) === selectedMonthKey)
      .sort((a, b) => b.date.localeCompare(a.date));
    runCsvExport(monthList, `expenses-${selectedMonthKey}.csv`);
  };

  const handleExportFilteredCsv = (filteredList) => {
    runCsvExport(filteredList, `expenses-filtered-${getTodayISO()}.csv`);
  };

  const handleExportAllCsv = () => {
    const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
    runCsvExport(sorted, `expenses-all-${getTodayISO()}.csv`);
  };

  const handleClearSampleExpenses = () => {
    setExpenses((prev) => prev.filter((exp) => !exp.isSample));
    setConfirmClearSamples(false);
    showToast('Sample transactions removed.');
  };

  const handleClearAllExpenses = () => {
    setExpenses([]);
    showToast('All expense records cleared.');
  };

  const handleRestoreSampleData = () => {
    // Ensure default categories exist for sample records
    setCategories((prev) => {
      const existingIds = new Set(prev.map((c) => c.id));
      const existingNames = new Set(prev.map((c) => c.name.trim().toLowerCase()));
      const missingDefaults = DEFAULT_CATEGORIES.filter(
        (def) => !existingIds.has(def.id) && !existingNames.has(def.name.toLowerCase())
      );
      return missingDefaults.length > 0 ? [...prev, ...missingDefaults] : prev;
    });

    const samples = createSampleExpenses();
    setExpenses((prev) => {
      const existingIds = new Set(prev.map((e) => e.id));
      const toAdd = samples.filter((s) => !existingIds.has(s.id));
      return [...toAdd, ...prev];
    });
    showToast('Sample expenses loaded.');
  };

  const handleFactoryReset = () => {
    setCategories(DEFAULT_CATEGORIES);
    setExpenses(createSampleExpenses());
    setSelectedMonthKey(getCurrentMonthKey());
    setSearchQuery('');
    showToast('Application reset to default categories and sample expenses.');
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        selectedMonthKey={selectedMonthKey}
        monthTotal={selectedMonthStats.total}
        transactionCount={selectedMonthStats.count}
        totalTransactionsCount={expenses.length}
        categoriesCount={categories.length}
      />

      <div className="main-wrapper">
        <Navbar
          selectedMonthKey={selectedMonthKey}
          searchQuery={searchQuery}
          onSearchChange={handleGlobalSearchChange}
          onAddExpense={openAddExpense}
          onOpenMenu={() => setIsMobileMenuOpen(true)}
        />

        <main className="page-content">
          {activePage === 'dashboard' && (
            <Dashboard
              expenses={expenses}
              categories={categories}
              categoriesById={categoriesById}
              selectedMonthKey={selectedMonthKey}
              onSelectMonth={setSelectedMonthKey}
              onAddExpense={openAddExpense}
              onEditExpense={openEditExpense}
              onDeleteExpense={setExpenseToDelete}
              onNavigate={setActivePage}
              onExportMonthCsv={handleExportMonthCsv}
              onClearSampleExpenses={() => setConfirmClearSamples(true)}
            />
          )}

          {activePage === 'transactions' && (
            <Transactions
              expenses={expenses}
              categories={categories}
              categoriesById={categoriesById}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onAddExpense={openAddExpense}
              onEditExpense={openEditExpense}
              onDeleteExpense={setExpenseToDelete}
              onExportFilteredCsv={handleExportFilteredCsv}
              onExportAllCsv={handleExportAllCsv}
            />
          )}

          {activePage === 'categories' && (
            <Categories
              categories={categories}
              expenses={expenses}
              onAddCategory={handleAddCategory}
              onUpdateCategory={handleUpdateCategory}
              onDeleteCategory={handleDeleteCategory}
            />
          )}

          {activePage === 'analytics' && (
            <Analytics
              expenses={expenses}
              categories={categories}
              categoriesById={categoriesById}
              selectedMonthKey={selectedMonthKey}
              onSelectMonth={setSelectedMonthKey}
              onExportMonthCsv={handleExportMonthCsv}
            />
          )}

          {activePage === 'settings' && (
            <Settings
              expenses={expenses}
              categories={categories}
              onExportAllCsv={handleExportAllCsv}
              onClearAllExpenses={handleClearAllExpenses}
              onClearSampleExpenses={handleClearSampleExpenses}
              onRestoreSampleData={handleRestoreSampleData}
              onFactoryReset={handleFactoryReset}
            />
          )}
        </main>
      </div>

      <ExpenseForm
        isOpen={expenseModal.isOpen}
        categories={categories}
        initialExpense={expenseModal.editingExpense}
        onSave={handleSaveExpense}
        onClose={closeExpenseModal}
      />

      <ConfirmDialog
        isOpen={Boolean(expenseToDelete)}
        title="Delete Expense"
        message={
          expenseToDelete
            ? `Are you sure you want to delete this ${formatINR(expenseToDelete.amount)} expense${
                expenseToDelete.note ? ` ("${expenseToDelete.note}")` : ''
              } from ${formatDisplayDate(expenseToDelete.date)}?`
            : ''
        }
        confirmLabel="Delete Expense"
        onConfirm={handleConfirmDeleteExpense}
        onCancel={() => setExpenseToDelete(null)}
      />

      <ConfirmDialog
        isOpen={confirmClearSamples}
        title="Remove Sample Transactions"
        message="This will remove all pre-loaded sample transactions while keeping any expenses you created yourself."
        confirmLabel="Remove Samples"
        onConfirm={handleClearSampleExpenses}
        onCancel={() => setConfirmClearSamples(false)}
      />

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
