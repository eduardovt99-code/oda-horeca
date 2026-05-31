import React, { useState } from 'react';
import { 
  Search, 
  MessageSquare, 
  Mic, 
  Camera, 
  Mail, 
  AlertTriangle, 
  CheckCircle,
  Clock,
  ArrowRight
} from 'lucide-react';

export default function OrderList({ orders, customers, selectedOrderId, setSelectedOrderId, filterStatus }) {
  const [searchQuery, setSearchQuery] = useState('');

  // Format channel badge
  const renderChannelBadge = (channel) => {
    switch (channel) {
      case 'whatsapp':
        return <span className="badge badge-whatsapp"><MessageSquare size={12} /> WhatsApp</span>;
      case 'voice':
        return <span className="badge badge-voice"><Mic size={12} /> Voice Note</span>;
      case 'photo':
        return <span className="badge badge-photo"><Camera size={12} /> Photo List</span>;
      case 'email':
        return <span className="badge badge-email"><Mail size={12} /> Email</span>;
      default:
        return <span className="badge">{channel}</span>;
    }
  };

  // Format confidence score class
  const getConfidenceClass = (score) => {
    if (score >= 90) return 'confidence-dot high';
    if (score >= 80) return 'confidence-dot medium';
    return 'confidence-dot low';
  };

  // Human-readable relative time / time display
  const formatTime = (isoString) => {
    try {
      const date = new Date(isoString);
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${hours}:${minutes}`;
    } catch {
      return 'Just now';
    }
  };

  // Filter orders based on status & search query
  const filteredOrders = orders
    .filter(order => {
      // 1. Filter by sidebar active tab state
      if (filterStatus === 'review') return order.status === 'review';
      if (filterStatus === 'auto-pushed') return order.status === 'pushed' || order.status === 'auto_approved';
      return true; // "Inbox" shows all
    })
    .filter(order => {
      // 2. Filter by search query
      const customer = customers.find(c => c.id === order.customer_id);
      const customerName = customer ? customer.name.toLowerCase() : '';
      const transcript = order.raw_text_transcript ? order.raw_text_transcript.toLowerCase() : '';
      const itemsText = (order.parsed_payload?.items || [])
        .map(i => `${i.sku} ${i.product_name}`)
        .join(' ')
        .toLowerCase();
      
      const query = searchQuery.toLowerCase();
      return customerName.includes(query) || transcript.includes(query) || itemsText.includes(query);
    });

  return (
    <div className="orders-list-side">
      {/* Search Header */}
      <div className="side-header">
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: '700' }}>
          {filterStatus === 'review' ? 'Orders in Review' : filterStatus === 'auto-pushed' ? 'Auto-Pushed Orders' : 'All Orders'}
        </h3>
        <div className="search-input-container">
          <Search size={14} className="text-muted" />
          <input 
            type="text" 
            placeholder="Search restaurant, product..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Scrollable Order Feed */}
      <div className="feed-scroll">
        {filteredOrders.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px 10px', fontSize: '13px' }}>
            No orders found
          </div>
        ) : (
          filteredOrders.map((order) => {
            const customer = customers.find(c => c.id === order.customer_id);
            const isSelected = order.id === selectedOrderId;
            
            return (
              <div 
                key={order.id} 
                className={`glass-panel order-card ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedOrderId(order.id)}
              >
                {/* Card Header */}
                <div className="order-card-header">
                  <span className="customer-name-card">{customer ? customer.name : 'Unknown Restaurant'}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="order-card-time"><Clock size={10} style={{marginRight: '2px', verticalAlign: 'middle'}}/> {formatTime(order.created_at)}</span>
                    {order.status === 'review' ? (
                      <AlertTriangle size={14} color="var(--accent-amber)" />
                    ) : (
                      <CheckCircle size={14} color="var(--accent-green)" />
                    )}
                  </div>
                </div>

                {/* Snippet summary */}
                <p className="order-summary-txt">
                  {order.raw_text_transcript || 'Processing input...'}
                </p>

                {/* Card Footer */}
                <div className="order-card-footer">
                  {renderChannelBadge(order.channel)}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className={getConfidenceClass(order.confidence_score)}>
                      {order.confidence_score}% Confidence
                    </span>
                    <ArrowRight size={12} style={{ color: isSelected ? 'var(--accent-blue)' : 'var(--glass-border)' }} />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
