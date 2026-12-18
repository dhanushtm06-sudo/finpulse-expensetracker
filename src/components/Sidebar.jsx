import {
  BarChart3,
  LayoutDashboard,
  ReceiptText,
  Settings,
  Tags,
  Wallet,
  X,
} from 'lucide-react';
import { formatINR } from '../utils/currency';
import { formatMonthLabel } from '../utils/dateUtils';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', icon: ReceiptText },
  { id: 'categories', label: 'Categories', icon: Tags },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({
  activePage,
  onNavigate,
  isOpen,
  onClose,
  selectedMonthKey,
  monthTotal,
  transactionCount,
  totalTransactionsCount,
  categoriesCount,
}) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div>
          <div className="sidebar-header">
            <div className="brand">
              <div className="brand-mark" aria-hidden="true">
                <Wallet size={20} />
              </div>
              <div>
                <div className="brand-title">FinPulse</div>
                <div className="brand-subtitle">Expense Tracker</div>
              </div>
            </div>
            <button
              type="button"
              className="sidebar-close-btn"
              onClick={onClose}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          </div>

          <nav className="sidebar-nav">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              let badge = null;
              if (item.id === 'transactions') badge = totalTransactionsCount;
              if (item.id === 'categories') badge = categoriesCount;

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => {
                    onNavigate(item.id);
                    onClose();
                  }}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{item.label}</span>
                  {badge !== null && <span className="nav-badge">{badge}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-footer-label">{formatMonthLabel(selectedMonthKey)}</div>
          <div className="sidebar-footer-value">{formatINR(monthTotal)}</div>
          <div className="sidebar-footer-sub">
            {transactionCount} {transactionCount === 1 ? 'transaction' : 'transactions'} this month
          </div>
        </div>
      </aside>
    </>
  );
}
