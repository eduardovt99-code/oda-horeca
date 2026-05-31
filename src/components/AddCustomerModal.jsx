import React, { useState } from 'react';
import { X, UserPlus, Users, AlertCircle, MapPin, Phone, Mail, Hash } from 'lucide-react';

export default function AddCustomerModal({ isOpen, onClose, existingCustomers, onAddCustomer }) {
  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [taxId, setTaxId] = useState('');
  const [language, setLanguage] = useState('en');
  
  // Validation error state
  const [errors, setErrors] = useState({});

  if (!isOpen) return null;

  const validateForm = () => {
    const newErrors = {};

    // Name validations
    if (!name.trim()) {
      newErrors.name = 'Establishment name is required';
    } else if (existingCustomers.some(c => c.name.toLowerCase().trim() === name.toLowerCase().trim())) {
      newErrors.name = 'Establishment name already exists';
    }

    // Contact name validations
    if (!contactName.trim()) {
      newErrors.contactName = 'Contact person name is required';
    }

    // Phone validations
    if (phone && !/^\+?[0-9\s\-()]{7,20}$/.test(phone.trim())) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    // Email validations
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Address validations
    if (!address.trim()) {
      newErrors.address = 'Delivery address is required';
    }

    // Tax ID validations
    if (!taxId.trim()) {
      newErrors.taxId = 'Tax ID (CIF/NIF) is required';
    } else if (!/^[A-Z0-9]{5,15}$/i.test(taxId.trim())) {
      newErrors.taxId = 'Please enter a valid Tax ID / CIF / NIF';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Create a clean alphanumeric slug from the restaurant name
    const nameSlug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_')
      .substring(0, 16);

    const newCustomer = {
      id: `cust_${nameSlug}_${Date.now().toString().slice(-4)}`,
      supplier_id: 'sup_01h8x1',
      name: name.trim(),
      contact_name: contactName.trim(),
      phone: phone.trim() || null,
      email: email.trim() || null,
      delivery_address: address.trim(),
      tax_id: taxId.trim().toUpperCase(),
      preferred_language: language
    };

    onAddCustomer(newCustomer);

    // Reset state & close
    setName('');
    setContactName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setTaxId('');
    setLanguage('en');
    setErrors({});
    onClose();
  };

  return (
    <div className="modal-overlay" style={{ display: 'flex', animation: 'fadeIn 0.2s ease-out' }}>
      <div 
        className="modal-content glass-panel" 
        style={{ 
          background: 'var(--bg-secondary)', 
          border: '1px solid rgba(37,99,235,0.12)', 
          maxWidth: '520px',
          width: '90%',
          boxShadow: '0 20px 40px rgba(0,0,0,0.15)',
          animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
        }}
      >
        {/* Header */}
        <div className="modal-header" style={{ background: 'var(--sidebar-bg)', padding: '18px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, var(--accent-green), #34d399)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff'
            }}>
              <UserPlus size={16} />
            </div>
            <div>
              <h3 style={{ color: '#ffffff', fontSize: '15px', fontWeight: '700', margin: 0 }}>Add Connected Customer</h3>
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px' }}>Register new restaurant or establishment</span>
            </div>
          </div>
          <X 
            size={18} 
            style={{ color: '#94a3b8', cursor: 'pointer', transition: 'color 0.2s' }} 
            onClick={onClose}
            onMouseEnter={(e) => e.target.style.color = '#fff'}
            onMouseLeave={(e) => e.target.style.color = '#94a3b8'}
          />
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="modal-body" style={{ background: 'var(--bg-secondary)', padding: '24px', maxHeight: '75vh', overflowY: 'auto', gap: '16px' }}>
            
            {/* Establishment Name */}
            <div>
              <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Establishment Name *
              </label>
              <input 
                type="text" 
                placeholder="e.g. Sabor Latino Restaurant" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: errors.name ? '1px solid var(--accent-red)' : '1px solid rgba(15, 23, 42, 0.1)',
                  background: 'var(--bg-primary)',
                  color: 'var(--text-main)',
                  fontSize: '13px',
                  outline: 'none'
                }}
              />
              {errors.name && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-red)', fontSize: '10px', marginTop: '4px' }}>
                  <AlertCircle size={10} /> {errors.name}
                </span>
              )}
            </div>

            {/* Contact Person & CIF/Tax ID Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Contact Person *
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. Eduardo Gómez" 
                  value={contactName} 
                  onChange={(e) => setContactName(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: errors.contactName ? '1px solid var(--accent-red)' : '1px solid rgba(15, 23, 42, 0.1)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-main)',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
                {errors.contactName && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-red)', fontSize: '10px', marginTop: '4px' }}>
                    <AlertCircle size={10} /> {errors.contactName}
                  </span>
                )}
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Tax ID (CIF/NIF) *
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input 
                    type="text" 
                    placeholder="e.g. B88349123" 
                    value={taxId} 
                    onChange={(e) => setTaxId(e.target.value.toUpperCase())}
                    style={{
                      width: '100%',
                      padding: '10px 12px 10px 24px',
                      borderRadius: '8px',
                      border: errors.taxId ? '1px solid var(--accent-red)' : '1px solid rgba(15, 23, 42, 0.1)',
                      background: 'var(--bg-primary)',
                      color: 'var(--text-main)',
                      fontSize: '13px',
                      fontWeight: '700',
                      outline: 'none'
                    }}
                  />
                  <Hash size={12} className="text-muted" style={{ position: 'absolute', left: '8px' }} />
                </div>
                {errors.taxId && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-red)', fontSize: '10px', marginTop: '4px' }}>
                    <AlertCircle size={10} /> {errors.taxId}
                  </span>
                )}
              </div>
            </div>

            {/* Phone & Email Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Phone Number
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input 
                    type="text" 
                    placeholder="e.g. +34 612 345 678" 
                    value={phone} 
                    onChange={(e) => setPhone(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px 10px 24px',
                      borderRadius: '8px',
                      border: errors.phone ? '1px solid var(--accent-red)' : '1px solid rgba(15, 23, 42, 0.1)',
                      background: 'var(--bg-primary)',
                      color: 'var(--text-main)',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                  <Phone size={12} className="text-muted" style={{ position: 'absolute', left: '8px' }} />
                </div>
                {errors.phone && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-red)', fontSize: '10px', marginTop: '4px' }}>
                    <AlertCircle size={10} /> {errors.phone}
                  </span>
                )}
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Email Address
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input 
                    type="text" 
                    placeholder="e.g. order@saborlatino.com" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px 10px 24px',
                      borderRadius: '8px',
                      border: errors.email ? '1px solid var(--accent-red)' : '1px solid rgba(15, 23, 42, 0.1)',
                      background: 'var(--bg-primary)',
                      color: 'var(--text-main)',
                      fontSize: '13px',
                      outline: 'none'
                    }}
                  />
                  <Mail size={12} className="text-muted" style={{ position: 'absolute', left: '8px' }} />
                </div>
                {errors.email && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-red)', fontSize: '10px', marginTop: '4px' }}>
                    <AlertCircle size={10} /> {errors.email}
                  </span>
                )}
              </div>
            </div>

            {/* Delivery Address */}
            <div>
              <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Delivery Address *
              </label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'flex-start' }}>
                <textarea 
                  placeholder="e.g. 12 Gran Via, Floor 1, Madrid 28013" 
                  value={address} 
                  onChange={(e) => setAddress(e.target.value)}
                  rows={2}
                  style={{
                    width: '100%',
                    padding: '10px 12px 10px 24px',
                    borderRadius: '8px',
                    border: errors.address ? '1px solid var(--accent-red)' : '1px solid rgba(15, 23, 42, 0.1)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-main)',
                    fontSize: '13px',
                    outline: 'none',
                    fontFamily: 'inherit',
                    resize: 'none'
                  }}
                />
                <MapPin size={12} className="text-muted" style={{ position: 'absolute', left: '8px', top: '12px' }} />
              </div>
              {errors.address && (
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-red)', fontSize: '10px', marginTop: '4px' }}>
                  <AlertCircle size={10} /> {errors.address}
                </span>
              )}
            </div>

            {/* Preferred Language */}
            <div>
              <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Preferred Notification Language
              </label>
              <select 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: '1px solid rgba(15, 23, 42, 0.1)',
                  background: 'var(--bg-primary)',
                  color: 'var(--text-main)',
                  fontSize: '13px',
                  fontWeight: '600',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="en">English (Recommended)</option>
                <option value="es">Spanish (Español)</option>
              </select>
            </div>

          </div>

          {/* Action Drawer Footer */}
          <div className="action-drawer-bar" style={{ padding: '16px 24px', background: 'var(--bg-tertiary)' }}>
            <button 
              type="button" 
              className="btn-secondary" 
              onClick={onClose}
              style={{ padding: '8px 16px', fontSize: '12px' }}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-primary" 
              style={{ 
                padding: '8px 20px', 
                fontSize: '12px', 
                fontWeight: '700',
                background: 'linear-gradient(135deg, var(--accent-green), #059669)',
                boxShadow: '0 4px 12px var(--accent-green-glow)'
              }}
            >
              Add Customer
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
