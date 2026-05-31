import React, { useState } from 'react';
import { BookOpen, Plus, Trash2, PlusCircle, Search } from 'lucide-react';
import AddProductModal from './AddProductModal';

export default function CatalogView({ catalog, onUpdateCatalog }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [newAliases, setNewAliases] = useState({}); // track input by product ID
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const handleAddProduct = (newProduct) => {
    onUpdateCatalog([newProduct, ...catalog]);
  };

  const handleAddAlias = (productId) => {
    const aliasText = newAliases[productId]?.trim();
    if (!aliasText) return;

    const updatedCatalog = catalog.map(p => {
      if (p.id === productId) {
        const aliases = p.aliases || [];
        if (aliases.map(a => a.toLowerCase()).includes(aliasText.toLowerCase())) {
          return p;
        }
        return {
          ...p,
          aliases: [...aliases, aliasText]
        };
      }
      return p;
    });

    onUpdateCatalog(updatedCatalog);
    setNewAliases({
      ...newAliases,
      [productId]: ''
    });
  };

  const handleRemoveAlias = (productId, aliasToRemove) => {
    const updatedCatalog = catalog.map(p => {
      if (p.id === productId) {
        return {
          ...p,
          aliases: (p.aliases || []).filter(a => a !== aliasToRemove)
        };
      }
      return p;
    });

    onUpdateCatalog(updatedCatalog);
  };

  const handleInputChange = (productId, value) => {
    setNewAliases({
      ...newAliases,
      [productId]: value
    });
  };

  const filteredCatalog = catalog.filter(p => {
    const query = searchQuery.toLowerCase();
    return p.name.toLowerCase().includes(query) || 
           p.sku.toLowerCase().includes(query) ||
           p.category.toLowerCase().includes(query);
  });

  return (
    <div className="catalog-container">
      {/* View Header */}
      <div className="catalog-header">
        <div>
          <h2>Official Product Catalog</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>
            Manage the distributor's SKUs and their fuzzy alias dictionary synonyms for the AI parser.
          </p>
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Search */}
          <div className="search-input-container" style={{ width: '260px', marginTop: 0 }}>
            <Search size={14} className="text-muted" />
            <input 
              type="text" 
              placeholder="Search by SKU, name, category..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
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
              gap: '6px'
            }}
          >
            <PlusCircle size={14} />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      <AddProductModal 
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        existingCatalog={catalog}
        onAddProduct={handleAddProduct}
      />

      {/* Search Metrics Bar */}
      <div 
        style={{ 
          background: 'var(--bg-secondary)', 
          border: '1px solid var(--glass-border)',
          borderRadius: '8px', 
          padding: '12px 20px', 
          marginBottom: '24px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'space-between',
          fontSize: '13px',
          boxShadow: 'var(--shadow-premium)'
        }}
      >
        <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>
          Supplier Database: <strong style={{ color: 'var(--accent-blue)' }}>{catalog.length} total products</strong> indexed.
        </span>
        <span style={{ color: 'var(--text-muted)' }}>
          {searchQuery ? (
            <>Found <strong>{filteredCatalog.length}</strong> matches. </>
          ) : null}
          Showing first <strong>{Math.min(filteredCatalog.length, 60)}</strong> cards. {filteredCatalog.length > 60 && "Refine search keywords to filter further."}
        </span>
      </div>

      {/* Catalog Cards Grid */}
      <div className="catalog-grid">
        {filteredCatalog.slice(0, 60).map(product => (
          <div key={product.id} className="glass-panel product-card">
            <div style={{ display: 'flex', justifyContent: 'between', alignItems: 'flex-start', width: '100%' }}>
              <span style={{ fontSize: '11px', fontWeight: '800', background: 'rgba(15, 23, 42, 0.04)', padding: '2px 6px', borderRadius: '4px', color: 'var(--accent-blue)' }}>
                {product.sku}
              </span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                {product.category}
              </span>
            </div>

            <div className="product-card-title">{product.name}</div>
            
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
              <span className="product-price-tag">{product.price_per_unit.toFixed(2)}€</span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>/ {product.unit_type}</span>
            </div>

            <div style={{ borderTop: '1px solid rgba(15, 23, 42, 0.05)', paddingTop: '12px', marginTop: '4px' }}>
              <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
                Fuzzy Synonym Dictionary (Aliases)
              </span>

              {/* Alias Pills tags */}
              <div className="aliases-container">
                {(product.aliases || []).map((alias, idx) => (
                  <span key={idx} className="alias-pill">
                    {alias}
                    <span 
                      className="alias-remove-cross"
                      onClick={() => handleRemoveAlias(product.id, alias)}
                    >
                      ×
                    </span>
                  </span>
                ))}
              </div>

              {/* Add Alias inline input */}
              <div style={{ display: 'flex', gap: '6px', marginTop: '12px' }}>
                <input 
                  type="text"
                  placeholder="Add synonym..."
                  value={newAliases[product.id] || ''}
                  onChange={(e) => handleInputChange(product.id, e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddAlias(product.id)}
                  style={{
                    background: 'var(--bg-tertiary)',
                    border: '1px solid rgba(15, 23, 42, 0.08)',
                    borderRadius: '4px',
                    color: 'var(--text-main)',
                    padding: '4px 8px',
                    fontSize: '11px',
                    flexGrow: 1,
                    outline: 'none'
                  }}
                />
                <button 
                  onClick={() => handleAddAlias(product.id)}
                  style={{
                    background: 'var(--bg-tertiary)',
                    border: '1px solid rgba(15, 23, 42, 0.08)',
                    borderRadius: '4px',
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    padding: '4px 8px',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <Plus size={12} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
