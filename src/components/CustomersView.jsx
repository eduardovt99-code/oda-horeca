import React, { useState } from 'react';
import { Users, Phone, Mail, MapPin, Hash, BarChart2, UserPlus } from 'lucide-react';
import AddCustomerModal from './AddCustomerModal';

export default function CustomersView({ customers, orders, onUpdateCustomers }) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const handleAddCustomer = (newCustomer) => {
    if (onUpdateCustomers) {
      onUpdateCustomers([...customers, newCustomer]);
    }
  };
  
  // Compute basic stats per customer
  const getCustomerStats = (customerId) => {
    const customerOrders = orders.filter(o => o.customer_id === customerId);
    const total = customerOrders.length;
    const pushed = customerOrders.filter(o => o.status === 'pushed').length;
    const autoApproved = customerOrders.filter(o => o.status === 'auto_approved').length;
    
    // Channels breakdown
    const channels = customerOrders.reduce((acc, curr) => {
      acc[curr.channel] = (acc[curr.channel] || 0) + 1;
      return acc;
    }, {});

    return {
      total,
      automationRate: total > 0 ? Math.round(((pushed + autoApproved) / total) * 100) : 0,
      channels
    };
  };

  return (
    <div className="customers-container">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2>Connected Horeca Customers</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            List of connected restaurants, bars, and cafes sending automated orders.
          </p>
        </div>

        <button 
          className="btn-primary" 
          onClick={() => setIsAddModalOpen(true)}
          style={{ 
            padding: '8px 16px', 
            fontSize: '12px',
            height: '34px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'linear-gradient(135deg, var(--accent-green), #059669)',
            boxShadow: '0 4px 12px var(--accent-green-glow)'
          }}
        >
          <UserPlus size={14} />
          <span>Add Customer</span>
        </button>
      </div>

      <AddCustomerModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        existingCustomers={customers}
        onAddCustomer={handleAddCustomer}
      />

      {/* Grid */}
      <div className="customers-grid">
        {customers.map(customer => {
          const stats = getCustomerStats(customer.id);
          return (
            <div key={customer.id} className="glass-panel customer-card">
              <div className="customer-card-header">
                <div className="customer-card-avatar">
                  {customer.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: '700', color: 'var(--text-main)' }}>
                    {customer.name}
                  </h3>
                  <span style={{ fontSize: '11px', color: 'var(--accent-blue)', fontWeight: '600' }}>
                    {customer.contact_name}
                  </span>
                </div>
              </div>

              <div className="customer-card-details">
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Phone size={12} className="text-muted" />
                  <span>{customer.phone || 'No phone'}</span>
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Mail size={12} className="text-muted" />
                  <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {customer.email || 'No email'}
                  </span>
                </span>
                <span style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                  <MapPin size={12} className="text-muted" style={{ marginTop: '2px', flexShrink: 0 }} />
                  <span>{customer.delivery_address}</span>
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Hash size={12} className="text-muted" />
                  <span>CIF: {customer.tax_id}</span>
                </span>
              </div>

              {/* Stats / Automation Metrics */}
              <div style={{ borderTop: '1px solid rgba(15, 23, 42, 0.05)', paddingTop: '16px', marginTop: '4px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <BarChart2 size={12} /> Automation Metrics
                  </span>
                  <span style={{ fontSize: '12px', fontWeight: '800', color: 'var(--accent-green)' }}>
                    {stats.automationRate}% Auto
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)' }}>
                  <span>Total Orders: <strong>{stats.total}</strong></span>
                  <span>
                    Channels: {Object.entries(stats.channels).map(([ch, count]) => (
                      <span key={ch} style={{ marginLeft: '6px', textTransform: 'capitalize' }}>
                        {ch === 'whatsapp' ? '💬' : ch === 'voice' ? '🎙️' : ch === 'photo' ? '📸' : '✉️'}{count}
                      </span>
                    ))}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
