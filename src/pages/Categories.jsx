import CategoryManager from '../components/CategoryManager';

export default function Categories({
  categories,
  expenses,
  onAddCategory,
  onUpdateCategory,
  onDeleteCategory,
}) {
  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Categories</h1>
          <p className="page-subtitle">
            Organize spending buckets, customize badge colors, and safely reassign transactions.
          </p>
        </div>
      </div>

      <CategoryManager
        categories={categories}
        expenses={expenses}
        onAddCategory={onAddCategory}
        onUpdateCategory={onUpdateCategory}
        onDeleteCategory={onDeleteCategory}
      />
    </>
  );
}
