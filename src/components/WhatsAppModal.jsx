import React, { useState } from 'react';
import { Send, X, MessageSquare, ArrowRight } from 'lucide-react';

export default function WhatsAppModal({ isOpen, onClose, order, customer, onUpdateOrder }) {
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { sender: 'customer', text: order?.raw_text_transcript, time: '10:05' }
  ]);
  const [isCustomerTyping, setIsCustomerTyping] = useState(false);

  if (!isOpen || !order) return null;

  // Retrieve ambiguous items to generate smart templates
  const lowConfItems = (order.parsed_payload?.items || []).filter(item => item.confidence < 95);
  const ambiguousText = lowConfItems.length > 0 
    ? lowConfItems.map(i => `"${i.original_text}"`).join(' and ')
    : 'the items in your order';

  const templates = [
    `Hi ${customer?.contact_name || 'Francisco'}, regarding today's order: What exactly do you mean by ${ambiguousText}? Is it Vine Tomatoes ($18.50) or Plum?`,
    `Hello! Just to confirm your order, do you want Extra Virgin Olive Oil ($42.50) or standard? Thank you!`,
    `Hi! The onion sacks you ordered: what kind do you need, Sweet White ($14.20) or Red? Let me know, thanks.`
  ];

  const handleSend = (textToSend) => {
    const msgText = textToSend || chatMessage;
    if (!msgText.trim()) return;

    // Add agent message to chat
    const updatedHistory = [
      ...chatHistory,
      { sender: 'agent', text: msgText, time: '11:46' }
    ];
    setChatHistory(updatedHistory);
    setChatMessage('');

    // Simulate real-time response from Horeca customer
    setIsCustomerTyping(true);
    setTimeout(() => {
      let customerReplyText = "Hi! Yes, that's the one, put me down for the Vine Tomatoes as usual and Extra Virgin Olive Oil 5L. Thanks a lot!";
      
      // Smart adjustment based on templates
      if (msgText.toLowerCase().includes('onions') || msgText.toLowerCase().includes('onion')) {
        customerReplyText = "Hello! Yes, sweet white onions, 20kg sack format. Put me down for 2 of those.";
      }

      setChatHistory(prev => [
        ...prev,
        { sender: 'customer', text: customerReplyText, time: '11:47' }
      ]);
      setIsCustomerTyping(false);

      // Perform a simulated correction in the background!
      // This is a direct implementation of the WhatsApp human-in-the-loop correction.
      const updatedItems = (order.parsed_payload?.items || []).map(item => {
        const textLower = item.original_text.toLowerCase();
        if (item.sku === 'UNKNOWN' || item.confidence < 95) {
          if (textLower.includes('tomate') || textLower.includes('tomato') || textLower.includes('tom')) {
            return {
              ...item,
              sku: 'TOM-RAMA',
              product_name: 'Vine-ripened tomatoes selected',
              unit: '10kg box',
              confidence: 100,
              matching_strategy: 'whatsapp_verified'
            };
          }
          if (textLower.includes('aceite') || textLower.includes('oil') || textLower.includes('ca')) {
            return {
              ...item,
              sku: 'ACE-OLIV-5L',
              product_name: 'Extra virgin olive oil 5L',
              unit: 'carboy',
              confidence: 100,
              matching_strategy: 'whatsapp_verified'
            };
          }
          if (textLower.includes('cebola') || textLower.includes('onion') || textLower.includes('cebolla')) {
            return {
              ...item,
              sku: 'CEB-BLAN',
              product_name: 'Sweet white onions',
              unit: '20kg sack',
              confidence: 100,
              matching_strategy: 'whatsapp_verified'
            };
          }
        }
        return item;
      });

      // Recalculate average confidence score
      const sum = updatedItems.reduce((acc, curr) => acc + curr.confidence, 0);
      const newScore = parseFloat((sum / updatedItems.length).toFixed(2));

      onUpdateOrder({
        ...order,
        confidence_score: newScore,
        status: newScore >= 95 ? 'auto_approved' : 'review', // auto-approve after WhatsApp confirmation!
        parsed_payload: {
          ...order.parsed_payload,
          items: updatedItems
        }
      });

    }, 2500); // 2.5s delay to represent human typing simulation
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel" style={{ background: '#f1f5f9', border: '1px solid #080f1e' }}>
        
        {/* WhatsApp Mock Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: '#fff',
              color: '#080f1e',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {customer?.name.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 style={{ color: '#fff', fontSize: '14px', margin: 0 }}>{customer?.name}</h3>
              <span style={{ color: '#38bdf8', fontSize: '10px' }}>
                {isCustomerTyping ? 'Typing...' : 'Online'}
              </span>
            </div>
          </div>
          <X size={18} style={{ color: '#fff', cursor: 'pointer' }} onClick={onClose} />
        </div>

        {/* WhatsApp Mock Chat Body */}
        <div className="modal-body" style={{ height: '350px', overflowY: 'auto' }}>
          {chatHistory.map((msg, idx) => (
            <div 
              key={idx} 
              style={{
                background: msg.sender === 'customer' ? '#ffffff' : 'rgba(37, 99, 235, 0.08)',
                color: '#1e293b',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '13px',
                lineHeight: '1.4',
                alignSelf: msg.sender === 'customer' ? 'flex-start' : 'flex-end',
                maxWidth: '85%',
                boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
                borderTopLeftRadius: msg.sender === 'customer' ? '0' : '8px',
                borderTopRightRadius: msg.sender === 'customer' ? '8px' : '0',
                border: '1px solid rgba(0,0,0,0.03)'
              }}
            >
              <span>{msg.text}</span>
              <span style={{ fontSize: '9px', color: '#94a3b8', alignSelf: 'flex-end' }}>{msg.time}</span>
            </div>
          ))}

          {isCustomerTyping && (
            <div style={{
              background: '#fff',
              color: '#94a3b8',
              padding: '8px 12px',
              borderRadius: '8px',
              borderTopLeftRadius: '0',
              fontSize: '11px',
              alignSelf: 'flex-start',
              boxShadow: '0 1px 2px rgba(0,0,0,0.01)'
            }}>
              {customer?.contact_name} is typing...
            </div>
          )}
        </div>

        {/* WhatsApp Template Selector Box */}
        <div style={{ background: '#f8fafc', padding: '16px', borderTop: '1px solid rgba(0,0,0,0.04)', borderBottom: '1px solid rgba(0,0,0,0.04)' }}>
          <span style={{ fontSize: '10px', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', display: 'block', marginBottom: '8px' }}>
            AI Quick Verification Templates:
          </span>
          <div className="whatsapp-template-list">
            {templates.map((tpl, idx) => (
              <button 
                key={idx} 
                className="whatsapp-template-btn"
                onClick={() => handleSend(tpl)}
              >
                {tpl.substring(0, 65)}...
              </button>
            ))}
          </div>
        </div>

        {/* WhatsApp Text input bar */}
        <div style={{ background: '#f8fafc', padding: '10px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div className="whatsapp-chat-input" style={{ flexGrow: 1 }}>
            <input 
              type="text" 
              placeholder="Type an audit message..." 
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
          </div>
          <button 
            onClick={() => handleSend()}
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              background: 'var(--accent-blue)',
              color: '#fff',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Send size={14} />
          </button>
        </div>

      </div>
    </div>
  );
}
