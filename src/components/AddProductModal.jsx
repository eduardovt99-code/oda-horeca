import React, { useState } from 'react';
import { X, Plus, PlusCircle, AlertCircle, Sparkles } from 'lucide-react';

export default function AddProductModal({ isOpen, onClose, existingCatalog, onAddProduct }) {
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Produce');
  const [customCategory, setCustomCategory] = useState('');
  const [price, setPrice] = useState('');
  const [unitType, setUnitType] = useState('');
  
  // Aliases state
  const [aliasInput, setAliasInput] = useState('');
  const [aliases, setAliases] = useState([]);
  
  // Validation error state
  const [errors, setErrors] = useState({});

  if (!isOpen) return null;

  const handleAddAlias = (e) => {
    if (e) e.preventDefault();
    const cleanAlias = aliasInput.trim();
    if (!cleanAlias) return;

    if (aliases.map(a => a.toLowerCase()).includes(cleanAlias.toLowerCase())) {
      setErrors(prev => ({ ...prev, alias: 'Synonym already added' }));
      return;
    }

    setAliases([...aliases, cleanAlias]);
    setAliasInput('');
    setErrors(prev => ({ ...prev, alias: null }));
  };

  const handleRemoveAlias = (aliasToRemove) => {
    setAliases(aliases.filter(a => a !== aliasToRemove));
  };

  const validateForm = () => {
    const newErrors = {};
    
    // SKU validations
    const cleanSku = sku.trim().toUpperCase();
    if (!cleanSku) {
      newErrors.sku = 'SKU is required';
    } else if (!/^[A-Z0-9\-_.]+$/.test(cleanSku)) {
      newErrors.sku = 'SKU must be alphanumeric, dashes, or underscores only';
    } else if (existingCatalog.some(p => p.sku.toUpperCase() === cleanSku)) {
      newErrors.sku = `SKU "${cleanSku}" already exists in the catalog`;
    }

    // Name validations
    if (!name.trim()) {
      newErrors.name = 'Product name is required';
    }

    // Category validations
    if (category === 'Other' && !customCategory.trim()) {
      newErrors.category = 'Please specify custom category';
    }

    // Price validations
    const parsedPrice = parseFloat(price);
    if (!price) {
      newErrors.price = 'Price is required';
    } else if (isNaN(parsedPrice) || parsedPrice <= 0) {
      newErrors.price = 'Price must be a valid positive number';
    }

    // Unit type validations
    if (!unitType.trim()) {
      newErrors.unitType = 'Unit type is required (e.g. 5kg box)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const finalCategory = category === 'Other' ? customCategory.trim() : category;
    
    // Include SKU itself and product name lowercase words as defaults if not present
    const defaultAliases = [
      sku.trim().toLowerCase(),
      name.trim().toLowerCase()
    ];
    
    const combinedAliases = Array.from(new Set([
      ...aliases, 
      ...defaultAliases
    ])).filter(Boolean);

    const newProduct = {
      id: `prod_${Date.now()}`,
      supplier_id: 'sup_01h8x1',
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      category: finalCategory,
      price_per_unit: parseFloat(parseFloat(price).toFixed(2)),
      unit_type: unitType.trim(),
      aliases: combinedAliases,
      is_active: true
    };

    onAddProduct(newProduct);
    
    // Reset state & close
    setSku('');
    setName('');
    setCategory('Produce');
    setCustomCategory('');
    setPrice('');
    setUnitType('');
    setAliases([]);
    setErrors({});
    onClose();
  };

  const categories = [
    'Produce',
    'Beverages',
    'Oils & Fats',
    'Flour & Yeast',
    'Fish & Meat',
    'Other'
  ];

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
              background: 'linear-gradient(135deg, var(--accent-blue), #60a5fa)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff'
            }}>
              <Plus size={16} />
            </div>
            <div>
              <h3 style={{ color: '#ffffff', fontSize: '15px', fontWeight: '700', margin: 0 }}>Add Product to Catalog</h3>
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '10px' }}>Expand catalog SKU index manually</span>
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
            
            {/* SKU and Category Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  SKU (ERP Code) *
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. COKE-CAN" 
                  value={sku} 
                  onChange={(e) => setSku(e.target.value.toUpperCase())}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: errors.sku ? '1px solid var(--accent-red)' : '1px solid rgba(15, 23, 42, 0.1)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-main)',
                    fontSize: '13px',
                    fontWeight: '700',
                    outline: 'none',
                    transition: 'all 0.2s'
                  }}
                />
                {errors.sku && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-red)', fontSize: '10px', marginTop: '4px' }}>
                    <AlertCircle size={10} /> {errors.sku}
                  </span>
                )}
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Category *
                </label>
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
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
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Custom Category Input if "Other" is selected */}
            {category === 'Other' && (
              <div style={{ animation: 'slideDown 0.2s ease-out' }}>
                <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Specify Category Name *
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. Dairy & Eggs" 
                  value={customCategory} 
                  onChange={(e) => setCustomCategory(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: errors.category ? '1px solid var(--accent-red)' : '1px solid rgba(15, 23, 42, 0.1)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-main)',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
                {errors.category && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-red)', fontSize: '10px', marginTop: '4px' }}>
                    <AlertCircle size={10} /> {errors.category}
                  </span>
                )}
              </div>
            )}

            {/* Product Name */}
            <div>
              <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Product Name *
              </label>
              <input 
                type="text" 
                placeholder="e.g. Coca-Cola Classic 330ml cans" 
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

            {/* Price and Unit Type Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Price (€) *
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input 
                    type="number" 
                    step="0.01" 
                    min="0" 
                    placeholder="0.00" 
                    value={price} 
                    onChange={(e) => setPrice(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '10px 12px 10px 24px',
                      borderRadius: '8px',
                      border: errors.price ? '1px solid var(--accent-red)' : '1px solid rgba(15, 23, 42, 0.1)',
                      background: 'var(--bg-primary)',
                      color: 'var(--text-main)',
                      fontSize: '13px',
                      fontWeight: '700',
                      outline: 'none'
                    }}
                  />
                  <span style={{ position: 'absolute', left: '10px', fontSize: '13px', fontWeight: '600', color: 'var(--text-muted)' }}>€</span>
                </div>
                {errors.price && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-red)', fontSize: '10px', marginTop: '4px' }}>
                    <AlertCircle size={10} /> {errors.price}
                  </span>
                )}
              </div>

              <div>
                <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                  Unit Format *
                </label>
                <input 
                  type="text" 
                  placeholder="e.g. 24-can pack, 10kg box" 
                  value={unitType} 
                  onChange={(e) => setUnitType(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    border: errors.unitType ? '1px solid var(--accent-red)' : '1px solid rgba(15, 23, 42, 0.1)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-main)',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
                {errors.unitType && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-red)', fontSize: '10px', marginTop: '4px' }}>
                    <AlertCircle size={10} /> {errors.unitType}
                  </span>
                )}
              </div>
            </div>

            {/* Fuzzy synonyms list builder */}
            <div style={{ borderTop: '1px solid rgba(15, 23, 42, 0.06)', paddingTop: '16px' }}>
              <label style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                <Sparkles size={11} className="text-muted" style={{color:'var(--accent-blue)'}} />
                Fuzzy Synonym Dictionary (Aliases)
              </label>
              <p style={{ fontSize: '10px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Add alternative names restaurants might write (e.g. "coke", "coca-cola cans"). <em>SKU and name are automatically indexed.</em>
              </p>

              {/* Tag Grid */}
              <div className="aliases-container" style={{ minHeight: '32px', marginBottom: '12px' }}>
                {aliases.length === 0 ? (
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic' }}>No additional synonyms added yet.</span>
                ) : (
                  aliases.map((alias, idx) => (
                    <span key={idx} className="alias-pill" style={{ padding: '4px 8px', fontSize: '11px' }}>
                      {alias}
                      <span 
                        className="alias-remove-cross" 
                        onClick={() => handleRemoveAlias(alias)}
                        style={{ cursor: 'pointer', marginLeft: '6px' }}
                      >
                        ×
                      </span>
                    </span>
                  ))
                )}
              </div>

              {/* Add Input inline */}
              <div style={{ display: 'flex', gap: '8px' }}>
                <input 
                  type="text" 
                  placeholder="Type an alias/synonym and click +" 
                  value={aliasInput} 
                  onChange={(e) => setAliasInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddAlias(e)}
                  style={{
                    flexGrow: 1,
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: errors.alias ? '1px solid var(--accent-red)' : '1px solid rgba(15, 23, 42, 0.08)',
                    background: 'var(--bg-primary)',
                    color: 'var(--text-main)',
                    fontSize: '12px',
                    outline: 'none'
                  }}
                />
                <button 
                  type="button" 
                  onClick={handleAddAlias}
                  style={{
                    background: 'var(--bg-tertiary)',
                    border: '1px solid rgba(15, 23, 42, 0.08)',
                    borderRadius: '6px',
                    padding: '8px 12px',
                    cursor: 'pointer',
                    color: 'var(--text-main)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => { e.target.style.background = 'rgba(37,99,235,0.05)'; e.target.style.borderColor = 'var(--accent-blue)'; }}
                  onMouseLeave={(e) => { e.target.style.background = 'var(--bg-tertiary)'; e.target.style.borderColor = 'rgba(15, 23, 42, 0.08)'; }}
                >
                  <PlusCircle size={14} />
                </button>
              </div>
              {errors.alias && (
                <span style={{ color: 'var(--accent-red)', fontSize: '10px', display: 'block', marginTop: '4px' }}>{errors.alias}</span>
              )}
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
                background: 'linear-gradient(135deg, var(--accent-blue), #1d4ed8)',
                boxShadow: '0 4px 12px var(--accent-blue-glow)'
              }}
            >
              Add Product
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
