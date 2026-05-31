import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Pause, 
  MessageSquare, 
  AlertTriangle, 
  CheckCircle, 
  Terminal,
  Send,
  HelpCircle,
  FileText,
  User,
  MapPin,
  Calendar,
  Layers
} from 'lucide-react';
import { syncOrderToERP } from '../services/erpSync';

export default function OrderDetails({ 
  order, 
  customer, 
  catalog,
  onUpdateOrder, 
  onOpenWhatsAppModal 
}) {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [activeStep, setActiveStep] = useState(4); // default completed steps
  const [syncing, setSyncing] = useState(false);
  const [syncLogs, setSyncLogs] = useState([]);
  const [showSyncLogs, setShowSyncLogs] = useState(false);

  // Reset local player states when active order changes
  useEffect(() => {
    setIsPlayingAudio(false);
    setAudioProgress(0);
    setSyncing(false);
    setSyncLogs([]);
    setShowSyncLogs(false);
  }, [order?.id]);

  // Audio wave playback simulator
  useEffect(() => {
    let interval;
    if (isPlayingAudio) {
      interval = setInterval(() => {
        setAudioProgress((prev) => {
          if (prev >= 100) {
            setIsPlayingAudio(false);
            return 0;
          }
          return prev + 5;
        });
      }, 300);
    }
    return () => clearInterval(interval);
  }, [isPlayingAudio]);

  if (!order) {
    return (
      <div className="orders-detail-side">
        <div className="empty-details-view">
          <div className="empty-icon">
            <FileText size={32} />
          </div>
          <p style={{fontFamily: 'var(--font-display)', fontWeight: '600'}}>Select an order to audit</p>
          <p style={{fontSize: '12px', color: 'var(--text-muted)'}}>The automated AI workflow will appear here in real time</p>
        </div>
      </div>
    );
  }

  // Handle SKU change in grid
  const handleSkuChange = (index, newSku) => {
    const updatedItems = [...order.parsed_payload.items];
    const match = catalog.find(p => p.sku === newSku.toUpperCase());
    
    if (match) {
      updatedItems[index] = {
        ...updatedItems[index],
        sku: match.sku,
        product_name: match.name,
        unit: match.unit_type,
        confidence: 100, // manual override
        matching_strategy: 'manual_override'
      };
    } else {
      updatedItems[index] = {
        ...updatedItems[index],
        sku: newSku.toUpperCase(),
        confidence: 100,
        matching_strategy: 'manual_override'
      };
    }

    const newConfidence = recalculateAverageConfidence(updatedItems);
    
    onUpdateOrder({
      ...order,
      confidence_score: newConfidence,
      parsed_payload: {
        ...order.parsed_payload,
        items: updatedItems
      }
    });
  };

  // Handle quantity input change
  const handleQtyChange = (index, value) => {
    const updatedItems = [...order.parsed_payload.items];
    const newQty = Math.max(1, parseInt(value) || 1);
    updatedItems[index] = {
      ...updatedItems[index],
      qty: newQty
    };

    onUpdateOrder({
      ...order,
      parsed_payload: {
        ...order.parsed_payload,
        items: updatedItems
      }
    });
  };

  // Helper to recalculate average confidence score
  const recalculateAverageConfidence = (items) => {
    if (items.length === 0) return 0;
    const sum = items.reduce((acc, curr) => acc + curr.confidence, 0);
    return parseFloat((sum / items.length).toFixed(2));
  };

  // Simulate confirming order and pushing to Odoo ERP
  const handleConfirmAndPush = () => {
    setSyncing(true);
    setShowSyncLogs(true);
    const logs = [];
    
    setTimeout(() => {
      const supplier = JSON.parse(localStorage.getItem("oda_supplier"));
      const result = syncOrderToERP(order, supplier, customer, logs);
      
      setSyncLogs(result.logs);
      setSyncing(false);

      if (result.success) {
        onUpdateOrder({
          ...order,
          status: 'pushed',
          erp_reference: result.erpReference,
          updated_at: new Date().toISOString()
        });
      }
    }, 1500); // 1.5 second sync delay for nice loading feel
  };

  const getConfidenceStyle = (score) => {
    if (score >= 95) return { color: 'var(--accent-green)' };
    if (score >= 80) return { color: 'var(--accent-amber)' };
    return { color: 'var(--accent-red)' };
  };

  return (
    <div className="orders-detail-side">
      {/* Detail Panel Header */}
      <div className="detail-header">
        <div className="detail-header-left">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2>{customer ? customer.name : 'Unknown Restaurant'}</h2>
            {order.status === 'pushed' ? (
              <span className="badge badge-whatsapp" style={{background: 'rgba(37, 99, 235, 0.1)', color: 'var(--accent-blue)', borderColor: 'rgba(37,99,235,0.2)'}}>
                <CheckCircle size={10} /> ERP Ref: {order.erp_reference}
              </span>
            ) : order.confidence_score >= 90 ? (
              <span className="badge badge-whatsapp"><CheckCircle size={10} /> Auto-Approved</span>
            ) : (
              <span className="badge badge-photo" style={{background: 'rgba(217, 119, 6, 0.15)', color: 'var(--accent-amber)'}}>
                <AlertTriangle size={10} /> Review Required
              </span>
            )}
          </div>
          <div style={{ display: 'flex', gap: '16px', fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            <span><User size={10} style={{verticalAlign:'middle', marginRight:'2px'}} /> Ref: {customer?.contact_name || 'No contact'}</span>
            <span><MapPin size={10} style={{verticalAlign:'middle', marginRight:'2px'}} /> {customer?.delivery_address?.split(',')[0]}</span>
            <span><Calendar size={10} style={{verticalAlign:'middle', marginRight:'2px'}} /> Deliv: {order.parsed_payload?.delivery_date || 'Tomorrow'}</span>
          </div>
        </div>

        <div className="detail-header-right">
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Average Score:</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: '800', ...getConfidenceStyle(order.confidence_score) }}>
            {order.confidence_score}%
          </span>
        </div>
      </div>

      {/* Main Body Splits */}
      <div className="detail-body-split">
        
        {/* Top Panel: Unstructured Raw Message */}
        <div className="split-raw-container">
          <div className="split-title">
            <span>Original Ingested Message</span>
            <span style={{ fontSize: '10px', background: 'rgba(0,0,0,0.04)', padding: '2px 6px', borderRadius: '4px' }}>
              Channel: {order.channel.toUpperCase()}
            </span>
          </div>

          <div className="raw-input-content">
            {/* WhatsApp Bubble Preview */}
            {order.channel === 'whatsapp' && (
              <div className="whatsapp-chat-preview" style={{ maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {order.conversationHistory && order.conversationHistory.length > 0 ? (
                  order.conversationHistory.map((msg, idx) => (
                    <div key={idx} className={`whatsapp-bubble ${msg.role === 'bot' ? 'sent' : 'received'}`} style={{ alignSelf: msg.role === 'bot' ? 'flex-end' : 'flex-start' }}>
                      <p style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</p>
                      <div className="whatsapp-bubble-time">
                        {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Delivered'}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="whatsapp-bubble received" style={{ alignSelf: 'flex-start' }}>
                    <p>{order.raw_text_transcript}</p>
                    <div className="whatsapp-bubble-time">Delivered</div>
                  </div>
                )}
              </div>
            )}

            {/* Voice player bubble preview */}
            {order.channel === 'voice' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  Whisper Transcription: "{order.raw_text_transcript}"
                </p>
                <div className="audio-player-panel">
                  <button 
                    className="play-button"
                    onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                  >
                    {isPlayingAudio ? <Pause size={18} /> : <Play size={18} style={{marginLeft:'2px'}} />}
                  </button>
                  <div className="wave-animation-container">
                    {Array.from({ length: 28 }).map((_, i) => {
                      const isActive = isPlayingAudio && audioProgress > 0;
                      const randomHeight = isActive ? Math.floor(Math.random() * 25) + 15 : 10;
                      return (
                        <div 
                          key={i} 
                          className="wave-bar" 
                          style={{
                            background: isActive && (i * 3.5) < audioProgress ? 'var(--accent-blue)' : 'rgba(15, 23, 42, 0.08)',
                            height: `${randomHeight}px`,
                            animationDelay: `${i * 0.05}s`
                          }}
                        />
                      );
                    })}
                  </div>
                  <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}>0:18</span>
                </div>
              </div>
            )}

            {/* Photo receipt viewer preview */}
            {order.channel === 'photo' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>OCR View - Detecting handwritten lines (Hover over lines to see matches):</span>
                <div className="ocr-viewer-container">
                  <div className="ocr-mock-receipt">
                    <p style={{borderBottom:'1px solid rgba(255,255,255,0.06)', paddingBottom:'4px', marginBottom:'6px'}}>RECEIPT_SCAN_2026.RAW</p>
                    <p className="ocr-line-tag" style={{margin:'2px 0'}}>1. ORDER BELLA ITALIA</p>
                    <p className="ocr-line-tag" style={{margin:'2px 0'}}>2. - 4 SACK HAR-FUER</p>
                    <p className="ocr-line-tag" style={{margin:'2px 0'}}>3. - 2 BLOCK LEV-FRES</p>
                    <p className="ocr-line-tag" style={{margin:'2px 0'}}>4. - 1 BOX TOMATE RAMA</p>
                    <p className="ocr-line-tag" style={{margin:'2px 0'}}>5. - 2 CA ACEITE OLIVA 5L</p>
                  </div>
                  <div className="ocr-highlight-list">
                    <span style={{fontWeight:'700', fontSize:'10px', color:'var(--accent-amber)'}}>OCR Metadata:</span>
                    <span>Width: 1080px</span>
                    <span>Height: 1920px</span>
                    <span>Blocks Detected: 5</span>
                    <span style={{color:'#10b981', fontSize:'10px'}}>✓ Grid Alignment OK</span>
                  </div>
                </div>
              </div>
            )}

            {/* Email Container preview */}
            {order.channel === 'email' && (
              <div className="email-mock-container">
                <pre style={{ fontFamily: 'inherit', fontSize: '12px', whiteSpace: 'pre-wrap' }}>
                  {order.raw_text_transcript}
                </pre>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Panel: Structured Parsed Order */}
        <div className="split-parsed-container">
          <div className="split-title">
            <span>Audited AI Order Structure</span>
            <div className="ai-pipeline-stepper">
              <span className={`step-pill ${activeStep >= 1 ? 'completed' : ''}`}>1. Whisper/OCR</span>
              <span className={`step-pill ${activeStep >= 2 ? 'completed' : ''}`}>2. Entities</span>
              <span className={`step-pill ${activeStep >= 3 ? 'completed' : ''}`}>3. Dictionary</span>
              <span className={`step-pill ${activeStep >= 4 ? 'completed' : ''}`}>4. Routing</span>
            </div>
          </div>

          <table className="parsed-grid-table">
            <thead>
              <tr>
                <th style={{ width: '120px' }}>SKU (Odoo)</th>
                <th>Product Name (Official Catalog)</th>
                <th style={{ width: '80px', textAlign: 'center' }}>Qty</th>
                <th style={{ width: '100px' }}>Format</th>
                <th style={{ width: '100px', textAlign: 'right' }}>AI Confidence</th>
              </tr>
            </thead>
            <tbody>
              {(order.parsed_payload?.items || []).map((item, idx) => {
                const isLowConf = item.confidence < 90;
                return (
                  <tr key={idx} className={`parsed-row-item ${isLowConf ? 'low-conf' : ''}`}>
                    {/* SKU editable select */}
                    <td>
                      <select 
                        value={item.sku}
                        onChange={(e) => handleSkuChange(idx, e.target.value)}
                        style={{
                          background: 'var(--bg-tertiary)',
                          border: isLowConf ? '1px solid var(--accent-amber)' : '1px solid rgba(15, 23, 42, 0.08)',
                          color: 'var(--text-main)',
                          padding: '4px 6px',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: '600',
                          outline: 'none',
                          width: '100%'
                        }}
                      >
                        <option value={item.sku}>{item.sku}</option>
                        {catalog
                          .filter(p => p.sku !== item.sku)
                          .map(p => (
                            <option key={p.sku} value={p.sku}>{p.sku} ({p.name.substring(0, 15)}...)</option>
                          ))
                        }
                      </select>
                    </td>

                    {/* Product Name */}
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontWeight: '500', color: item.sku === 'UNKNOWN' ? 'var(--accent-red)' : 'var(--text-main)' }}>
                          {item.product_name}
                        </span>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                          Read: "{item.original_text || 'No text'}"
                        </span>
                      </div>
                    </td>

                    {/* Quantity counter input */}
                    <td style={{ textAlign: 'center' }}>
                      <input 
                        type="number" 
                        className="parsed-qty-input"
                        value={item.qty}
                        onChange={(e) => handleQtyChange(idx, e.target.value)}
                      />
                    </td>

                    {/* Unit format */}
                    <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {item.unit}
                    </td>

                    {/* Line item confidence */}
                    <td style={{ textAlign: 'right', fontWeight: '700', ...getConfidenceStyle(item.confidence) }}>
                      {item.confidence}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Sync logs terminal console display */}
          {showSyncLogs && (
            <div className="sync-logger-panel">
              <div className="logger-header">
                <Terminal size={12} />
                <span>ERP Integration Console (Odoo REST XML-RPC)</span>
                {syncing && <span className="spinner" style={{width:'10px', height:'10px', borderTopColor:'var(--accent-blue)', margin:0}} />}
              </div>
              <div className="logger-console">
                {syncLogs.length === 0 ? (
                  <span>[Connecting to Odoo Database...]</span>
                ) : (
                  syncLogs.map((log, idx) => (
                    <div key={idx}>{log}</div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Action Drawer Footer */}
      <div className="action-drawer-bar">
        {/* Ask customer trigger */}
        <button 
          className="btn-secondary"
          onClick={() => onOpenWhatsAppModal(order)}
          disabled={order.status === 'pushed'}
          style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
        >
          <MessageSquare size={14} style={{color: '#2563eb'}} />
          Ask Customer
        </button>

        {/* Sync trigger button */}
        <button 
          className={`btn-primary ${order.status === 'pushed' ? '' : syncing ? 'animate-success-pulse' : ''}`}
          onClick={handleConfirmAndPush}
          disabled={order.status === 'pushed' || syncing || order.parsed_payload?.items?.some(i => i.sku === 'UNKNOWN')}
        >
          {order.status === 'pushed' ? (
            <>✓ Synced in Odoo</>
          ) : syncing ? (
            <>Syncing ERP...</>
          ) : (
            <>Confirm & Push to Odoo {"->"}</>
          )}
        </button>
      </div>

    </div>
  );
}
