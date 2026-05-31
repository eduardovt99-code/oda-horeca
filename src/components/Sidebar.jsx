import React from 'react';
import { 
  Inbox, 
  CheckCircle2, 
  AlertTriangle, 
  BookOpen, 
  Users, 
  Layers,
  BarChart3,
  Truck
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, orders, supplier }) {
  // Compute reactive counts
  const inboxCount = orders.length;
  const reviewCount = orders.filter(o => o.status === 'review').length;
  const pushedCount = orders.filter(o => o.status === 'pushed' || o.status === 'auto_approved').length;

  const menuItems = [
    { id: 'inbox', label: 'Inbox Feed', icon: Inbox, count: inboxCount, alert: false },
    { id: 'review', label: 'Human Review', icon: AlertTriangle, count: reviewCount, alert: reviewCount > 0 },
    { id: 'auto-pushed', label: 'Auto-pushed', icon: CheckCircle2, count: pushedCount, alert: false },
    { id: 'catalog', label: 'Supplier Catalog', icon: BookOpen, count: null, alert: false },
    { id: 'customers', label: 'Connected Clients', icon: Users, count: null, alert: false },
    { id: 'suppliers', label: 'Suppliers', icon: Truck, count: null, alert: false },
    { id: 'analytics', label: 'AI Impact Analytics', icon: BarChart3, count: null, alert: false },
  ];

  return (
    <aside className="sidebar">
      {/* Brand Logo Header */}
      <div className="sidebar-logo">
        <div className="logo-icon">O</div>
        <div className="logo-details">
          <span className="logo-text">ODA</span>
          <span className="logo-sub">Order Layer</span>
        </div>
      </div>

      {/* Sidebar Menu Items */}
      <ul className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <li key={item.id}>
              <a
                className={`menu-item ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <div className="menu-item-left">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </div>
                {item.count !== null && (
                  <span className={`menu-badge ${item.alert ? 'review-alert' : ''}`}>
                    {item.count}
                  </span>
                )}
              </a>
            </li>
          );
        })}
      </ul>

      {/* Supplier Profile Section */}
      <div className="sidebar-footer">
        <div className="supplier-profile">
          <div className="profile-avatar">
            {supplier?.name ? supplier.name.substring(0, 2).toUpperCase() : 'HS'}
          </div>
          <div className="profile-info">
            <span className="profile-name">{supplier?.name || 'Horeca Distributor'}</span>
            <span className="profile-erp">
              <Layers size={10} />
              <span>Odoo ERP Sync</span>
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
