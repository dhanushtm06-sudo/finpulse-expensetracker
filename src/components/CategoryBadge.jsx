export default function CategoryBadge({ category }) {
  const name = category?.name || 'Uncategorized';
  const color = category?.color || '#94A3B8';

  return (
    <span className="category-badge">
      <svg
        className="category-dot-svg"
        width="10"
        height="10"
        viewBox="0 0 10 10"
        aria-hidden="true"
      >
        <circle cx="5" cy="5" r="5" fill={color} />
      </svg>
      <span>{name}</span>
    </span>
  );
}
