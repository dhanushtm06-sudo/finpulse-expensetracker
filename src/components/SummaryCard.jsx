import { ArrowDownRight, ArrowUpRight, Minus, Sparkles } from 'lucide-react';

export default function SummaryCard({ title, value, icon: Icon, change, subtitle }) {
  const renderTrendIcon = () => {
    if (!change) return null;
    if (change.direction === 'up') return <ArrowUpRight size={15} aria-hidden="true" />;
    if (change.direction === 'down') return <ArrowDownRight size={15} aria-hidden="true" />;
    if (change.direction === 'new') return <Sparkles size={14} aria-hidden="true" />;
    return <Minus size={14} aria-hidden="true" />;
  };

  return (
    <article className="summary-card">
      <div className="summary-card-top">
        <span className="summary-card-label">{title}</span>
        {Icon && (
          <div className="summary-card-icon" aria-hidden="true">
            <Icon size={19} />
          </div>
        )}
      </div>

      <div className="summary-card-value" title={String(value)}>
        {value}
      </div>

      {change ? (
        <div className={`summary-card-meta trend-${change.direction}`}>
          {renderTrendIcon()}
          <span>{change.label}</span>
        </div>
      ) : (
        subtitle && <div className="summary-card-meta trend-flat">{subtitle}</div>
      )}
    </article>
  );
}
