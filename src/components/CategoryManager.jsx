import { useMemo, useState } from 'react';
import { Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import CategoryBadge from './CategoryBadge';
import ConfirmDialog from './ConfirmDialog';
import EmptyState from './EmptyState';
import { CATEGORY_COLOR_PALETTE } from '../data/defaultCategories';
import { formatINR } from '../utils/currency';
import { validateCategoryInput } from '../utils/validation';

export default function CategoryManager({
  categories,
  expenses,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
}) {
  const [editingCategory, setEditingCategory] = useState(null);
  const [name, setName] = useState('');
  const [color, setColor] = useState(CATEGORY_COLOR_PALETTE[0]);
  const [errors, setErrors] = useState({});

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [reassignTargetId, setReassignTargetId] = useState('');

  const statsByCategory = useMemo(() => {
    const map = new Map();
    for (const cat of categories) {
      map.set(cat.id, { count: 0, total: 0 });
    }
    for (const exp of expenses) {
      if (map.has(exp.categoryId)) {
        const entry = map.get(exp.categoryId);
        entry.count += 1;
        entry.total += Number(exp.amount) || 0;
      }
    }
    return map;
  }, [categories, expenses]);

  const resetForm = () => {
    setEditingCategory(null);
    setName('');
    setColor(CATEGORY_COLOR_PALETTE[0]);
    setErrors({});
  };

  const handleStartEdit = (category) => {
    setEditingCategory(category);
    setName(category.name);
    setColor(category.color);
    setErrors({});
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validation = validateCategoryInput(
      { name, color },
      categories,
      editingCategory?.id || null
    );

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    if (editingCategory) {
      onUpdateCategory(editingCategory.id, validation.sanitized);
    } else {
      onAddCategory(validation.sanitized);
    }
    resetForm();
  };

  const handleRequestDelete = (category) => {
    const usage = statsByCategory.get(category.id) || { count: 0, total: 0 };
    const alternatives = categories.filter((c) => c.id !== category.id);
    setReassignTargetId(usage.count > 0 ? alternatives[0]?.id || '' : '');
    setDeleteTarget({ category, usage, alternatives });
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const { category, usage } = deleteTarget;
    if (usage.count > 0 && !reassignTargetId) return;

    onDeleteCategory(category.id, usage.count > 0 ? reassignTargetId : null);
    if (editingCategory?.id === category.id) {
      resetForm();
    }
    setDeleteTarget(null);
    setReassignTargetId('');
  };

  return (
    <div className="categories-layout">
      <section className="card" aria-labelledby="category-form-heading">
        <div className="card-header">
          <div>
            <h2 id="category-form-heading" className="card-title">
              {editingCategory ? 'Edit Category' : 'Add New Category'}
            </h2>
            <p className="card-subtitle">
              {editingCategory
                ? `Updating "${editingCategory.name}"`
                : 'Create custom categories with distinct colors'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="settings-action-list">
          <div className="form-field">
            <label htmlFor="category-name-input" className="form-label">
              Category Name
            </label>
            <input
              id="category-name-input"
              type="text"
              placeholder="e.g. Healthcare"
              className={`form-input ${errors.name ? 'invalid' : ''}`}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'category-name-error' : undefined}
            />
            {errors.name && (
              <span id="category-name-error" className="field-error" role="alert">
                {errors.name}
              </span>
            )}
          </div>

          <div className="form-field">
            <span className="form-label">Badge Color</span>
            <div className="swatch-grid" role="group" aria-label="Preset category colors">
              {CATEGORY_COLOR_PALETTE.map((hex) => {
                const isSelected = color.toUpperCase() === hex.toUpperCase();
                return (
                  <button
                    key={hex}
                    type="button"
                    className={`swatch-btn ${isSelected ? 'selected' : ''}`}
                    onClick={() => {
                      setColor(hex);
                      if (errors.color) setErrors((prev) => ({ ...prev, color: undefined }));
                    }}
                    aria-label={`Select color ${hex}`}
                    aria-pressed={isSelected}
                  >
                    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
                      <circle cx="11" cy="11" r="10" fill={hex} />
                    </svg>
                  </button>
                );
              })}

              <div className="color-input-wrap">
                <label htmlFor="category-custom-color" className="sr-only">
                  Custom color picker
                </label>
                <input
                  id="category-custom-color"
                  type="color"
                  className="color-picker-native"
                  value={color}
                  onChange={(e) => setColor(e.target.value.toUpperCase())}
                  title="Pick a custom hex color"
                />
              </div>
            </div>
            {errors.color && (
              <span className="field-error" role="alert">
                {errors.color}
              </span>
            )}
          </div>

          <div className="quick-actions-buttons">
            <button type="submit" className="btn btn-primary">
              <Plus size={16} aria-hidden="true" />
              <span>{editingCategory ? 'Save Changes' : 'Add Category'}</span>
            </button>
            {editingCategory && (
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="card" aria-labelledby="category-list-heading">
        <div className="card-header">
          <div>
            <h2 id="category-list-heading" className="card-title">
              All Categories ({categories.length})
            </h2>
            <p className="card-subtitle">
              Expenses reference categories by stable ID so renaming never breaks records
            </p>
          </div>
        </div>

        {categories.length === 0 ? (
          <EmptyState
            icon={Tags}
            title="No categories yet"
            description="Create your first expense category using the form."
          />
        ) : (
          <div className="category-list">
            {categories.map((cat) => {
              const stats = statsByCategory.get(cat.id) || { count: 0, total: 0 };
              return (
                <article key={cat.id} className="category-card">
                  <div className="category-card-top">
                    <CategoryBadge category={cat} />
                    <div className="table-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => handleStartEdit(cat)}
                        aria-label={`Edit category ${cat.name}`}
                        title="Edit category"
                      >
                        <Pencil size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        onClick={() => handleRequestDelete(cat)}
                        aria-label={`Delete category ${cat.name}`}
                        title="Delete category"
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="category-card-stats">
                    <span>
                      {stats.count} {stats.count === 1 ? 'expense' : 'expenses'}
                    </span>
                    <span className="category-card-amount">{formatINR(stats.total)}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Category"
        message={
          deleteTarget
            ? deleteTarget.usage.count > 0
              ? deleteTarget.alternatives.length > 0
                ? `"${deleteTarget.category.name}" is currently used by ${deleteTarget.usage.count} ${
                    deleteTarget.usage.count === 1 ? 'expense' : 'expenses'
                  }. Choose another category to reassign them before deleting.`
                : `"${deleteTarget.category.name}" is your only remaining category and has ${deleteTarget.usage.count} linked expenses. Create another category first before deleting this one.`
              : `Are you sure you want to delete "${deleteTarget.category.name}"?`
            : ''
        }
        confirmLabel={
          deleteTarget?.usage.count > 0 ? 'Reassign & Delete' : 'Delete Category'
        }
        confirmDisabled={
          Boolean(deleteTarget?.usage.count > 0) &&
          (!reassignTargetId || deleteTarget?.alternatives.length === 0)
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeleteTarget(null);
          setReassignTargetId('');
        }}
      >
        {deleteTarget?.usage.count > 0 && deleteTarget.alternatives.length > 0 && (
          <div className="form-field">
            <label htmlFor="reassign-category-select" className="form-label">
              Reassign {deleteTarget.usage.count}{' '}
              {deleteTarget.usage.count === 1 ? 'expense' : 'expenses'} to:
            </label>
            <select
              id="reassign-category-select"
              className="form-select"
              value={reassignTargetId}
              onChange={(e) => setReassignTargetId(e.target.value)}
            >
              {deleteTarget.alternatives.map((alt) => (
                <option key={alt.id} value={alt.id}>
                  {alt.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
