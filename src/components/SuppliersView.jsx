import React, { useState } from 'react';
import { Truck, Mail, Phone, MapPin, Package, Search, ExternalLink, Activity, ArrowUpRight, Box } from 'lucide-react';

export default function SuppliersView({ vendors = [], catalog = [] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const safeVendors = vendors || [];
  const safeCatalog = catalog || [];
  const [selectedVendorId, setSelectedVendorId] = useState(safeVendors.length > 0 ? safeVendors[0].id : null);

  const filteredVendors = safeVendors.filter(v => 
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    v.contact_name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedVendor = safeVendors.find(v => v.id === selectedVendorId);

  // Products supplied by this vendor
  const suppliedProducts = selectedVendor 
    ? safeCatalog.filter(p => p.vendor_id === selectedVendor.id)
    : [];

  return (
    <div className="orders-split-layout">
      {/* Left Column: Vendor List */}
      <div className="feed-panel">
        <div className="feed-header">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2>Supply Chain Vendors</h2>
            <div className="status-badge review">
              {safeVendors.length} Total
            </div>
          </div>
          
          <div className="search-bar" style={{ marginTop: '16px' }}>
            <Search size={16} />
            <input 
              type="text" 
              placeholder="Search vendors or contacts..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="orders-list">
          {filteredVendors.map(vendor => {
            const isSelected = selectedVendorId === vendor.id;
            const productCount = safeCatalog.filter(p => p.vendor_id === vendor.id).length;
            
            return (
              <div 
                key={vendor.id} 
                className={`order-card ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedVendorId(vendor.id)}
              >
                <div className="order-header">
                  <div className="customer-info">
                    <span className="customer-name">{vendor.name}</span>
                    <span className="customer-contact">{vendor.contact_name}</span>
                  </div>
                  <div className={`status-badge ${vendor.status === 'active' ? 'pushed' : 'review'}`}>
                    {vendor.status === 'active' ? 'Active' : 'Inactive'}
                  </div>
                </div>

                <div className="order-metrics">
                  <div className="metric">
                    <span className="metric-label">Products</span>
                    <span className="metric-value">{productCount} SKUs</span>
                  </div>
                  <div className="metric">
                    <span className="metric-label">Main Category</span>
                    <span className="metric-value">{vendor.categories[0]}</span>
                  </div>
                </div>
              </div>
            );
          })}
          
          {filteredVendors.length === 0 && (
            <div className="empty-state">
              <Truck size={32} />
              <p>No vendors found</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Vendor Details & Product Control */}
      <div className="details-panel">
        {selectedVendor ? (
          <>
            <div className="details-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                  <h2 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px' }}>{selectedVendor.name}</h2>
                  <div className="customer-contact" style={{ display: 'flex', gap: '16px', fontSize: '13px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Phone size={14} /> {selectedVendor.phone}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Mail size={14} /> {selectedVendor.email}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--text-muted)', marginTop: '8px' }}>
                    <MapPin size={14} /> {selectedVendor.address}
                  </div>
                </div>
                
                <button className="primary-btn" style={{ padding: '8px 16px', fontSize: '13px' }}>
                  <ExternalLink size={14} style={{ marginRight: '6px' }}/>
                  Vendor Portal
                </button>
              </div>
            </div>

            <div className="details-content" style={{ marginTop: '24px' }}>
              
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Package size={18} style={{ color: 'var(--accent-blue)' }} />
                  Supply Inventory Control
                </h3>
                <div className="status-badge pushed">
                  {suppliedProducts.length} Active SKUs
                </div>
              </div>

              <div className="items-table-container">
                <table className="items-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>SKU</th>
                      <th>Unit Type</th>
                      <th style={{ textAlign: 'right' }}>Cost / Unit</th>
                      <th style={{ textAlign: 'center' }}>Stock Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {suppliedProducts.map((product, idx) => (
                      <tr key={idx}>
                        <td>
                          <div style={{ fontWeight: '500' }}>{product.name}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{product.category}</div>
                        </td>
                        <td style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--accent-blue)' }}>{product.sku}</td>
                        <td>{product.unit_type}</td>
                        <td style={{ textAlign: 'right', fontWeight: '600' }}>€{product.price_per_unit.toFixed(2)}</td>
                        <td style={{ textAlign: 'center' }}>
                          <span className="status-badge pushed" style={{ fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Activity size={10} /> Good
                          </span>
                        </td>
                      </tr>
                    ))}
                    {suppliedProducts.length === 0 && (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                          <Box size={24} style={{ marginBottom: '8px', opacity: 0.5 }} />
                          <p>No products currently supplied by this vendor.</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

            </div>
          </>
        ) : (
          <div className="empty-state" style={{ height: '100%' }}>
            <Truck size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
            <h3>Select a vendor</h3>
            <p>Choose a supplier from the list to view their inventory control.</p>
          </div>
        )}
      </div>
    </div>
  );
}
