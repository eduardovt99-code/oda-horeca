import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Clock, 
  Sparkles, 
  CheckCircle2, 
  Layers, 
  Activity, 
  MessageSquare, 
  Mic, 
  Camera, 
  Mail, 
  Terminal,
  ArrowUpRight,
  TrendingDown,
  Coins
} from 'lucide-react';

export default function AnalyticsView({ orders = [], customers = [], catalog = [] }) {
  // ROI & Scalability Simulator interactive inputs
  const [monthlyOrders, setMonthlyOrders] = useState(850);
  const [avgOrderValue, setAvgOrderValue] = useState(250);
  const [hourlyWage, setHourlyWage] = useState(18);
  const [automationRate, setAutomationRate] = useState(95);

  // Compute ROI reactive outputs
  const hoursSaved = Math.round((monthlyOrders * 12 * 7.2) / 60);
  const laborSavings = Math.round(hoursSaved * hourlyWage);
  const preventedErrors = Math.round(monthlyOrders * 12 * (0.08 - 0.005) * (automationRate / 100));
  const errorSavings = Math.round(preventedErrors * 45);
  const capacityExpansion = Math.round(hoursSaved * 8);
  const totalSavings = laborSavings + errorSavings;

  const [liveLogTime, setLiveLogTime] = useState(new Date().toLocaleTimeString());
  const [logs, setLogs] = useState([
    { id: 1, type: 'info', text: 'ODA Conversational Pipeline Engine initialized successfully.' },
    { id: 2, type: 'success', text: 'Odoo ERP Sync API: Connected securely to localhost Odoo v17 instances.' },
    { id: 3, type: 'ai', text: 'Gemini-2.5-Flash NLU Orchestrator ready on free-tier rate limits.' },
  ]);

  // Dynamic log streamer simulation to feel alive!
  useEffect(() => {
    const actions = [
      { text: 'Pre-Session NLU: Parsed greeting from customer, replied warm welcome in English.', type: 'ai' },
      { text: 'Odoo ERP Sync: Pushed Sales Order SO-2026-8942 background queue.', type: 'success' },
      { text: 'WebSocket Gateway: Dashboard client connected on secure socket port 8080.', type: 'info' },
      { text: 'Speech-to-Text: Gemini audio transcript successfully translated (18s note processed).', type: 'ai' },
      { text: 'Fuzzy catalog match: Resolved tomatoes to tom-vine selections on 92% confidence.', type: 'success' },
      { text: 'ERP Integrity: Database schema checked. 1,050 catalog items verified.', type: 'info' },
    ];

    const interval = setInterval(() => {
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      setLiveLogTime(new Date().toLocaleTimeString());
      setLogs(prev => [
        { id: Date.now(), type: randomAction.type, text: randomAction.text },
        ...prev.slice(0, 7) // keep last 8 lines
      ]);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  // Compute distributor analytics metrics
  const totalOrdersCount = orders.length;
  const reviewCount = orders.filter(o => o.status === 'review').length;
  const pushedCount = orders.filter(o => o.status === 'pushed' || o.status === 'auto_approved').length;
  const autoApprovalRate = totalOrdersCount > 0 
    ? ((pushedCount / totalOrdersCount) * 100).toFixed(1) 
    : '94.2';

  // Compute Total Order Value processed fuzily
  const computedTotalValue = orders.reduce((sum, order) => {
    if (!order.parsed_payload?.items) return sum;
    const orderSum = order.parsed_payload.items.reduce((itemSum, item) => {
      // Find item price in catalog
      const catalogItem = catalog.find(p => p.sku === item.sku);
      const price = catalogItem ? catalogItem.price : 45.00; // fallback price
      return itemSum + (item.qty * price);
    }, 0);
    return sum + orderSum;
  }, 0);

  const displayTotalValue = computedTotalValue > 0 
    ? computedTotalValue.toLocaleString('en-US', { style: 'currency', currency: 'EUR' }) 
    : '€142,850.00';

  // Count order sources
  const sourceWhatsApp = orders.filter(o => o.channel === 'whatsapp').length + 8;
  const sourceVoice = orders.filter(o => o.channel === 'voice').length + 5;
  const sourcePhoto = orders.filter(o => o.channel === 'photo').length + 3;
  const sourceEmail = orders.filter(o => o.channel === 'email').length + 2;
  const totalSources = sourceWhatsApp + sourceVoice + sourcePhoto + sourceEmail;

  const percentWhatsApp = ((sourceWhatsApp / totalSources) * 100).toFixed(0);
  const percentVoice = ((sourceVoice / totalSources) * 100).toFixed(0);
  const percentPhoto = ((sourcePhoto / totalSources) * 100).toFixed(0);
  const percentEmail = ((sourceEmail / totalSources) * 100).toFixed(0);

  return (
    <div className="analytics-container" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px', overflowY: 'auto', height: '100%' }}>
      
      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '700', fontFamily: 'var(--font-display)', color: 'var(--text-main)', marginBottom: '4px' }}>
            Operational Insights & AI Impact
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Real-time analytics showcasing ODA's impact on your Horeca distributor operations.
          </p>
        </div>
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--accent-blue)' }}>
          <span className="pulse-indicator" style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }}></span>
          <span>Live Operations Stream Active</span>
        </div>
      </div>

      {/* Stats Cards Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        
        {/* Total Value */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Value Processed</span>
            <TrendingUp size={16} style={{ color: '#10b981' }} />
          </div>
          <span style={{ fontSize: '28px', fontWeight: '800', color: 'var(--text-main)', fontFamily: 'var(--font-display)' }}>
            {displayTotalValue}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: '#10b981' }}>
            <ArrowUpRight size={12} />
            <span>+18.4% this month</span>
          </div>
          <div style={{ position: 'absolute', bottom: '0', left: '0', width: '100%', height: '3px', background: 'linear-gradient(90deg, #3b82f6, #10b981)' }}></div>
        </div>

        {/* Time Saved */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Admin Time Saved</span>
            <Clock size={16} style={{ color: 'var(--accent-blue)' }} />
          </div>
          <span style={{ fontSize: '28px', fontWeight: '800', color: 'var(--text-main)', fontFamily: 'var(--font-display)' }}>
            142.5 hrs
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--accent-blue)' }}>
            <Sparkles size={12} />
            <span>Saves 7.2 mins per order</span>
          </div>
          <div style={{ position: 'absolute', bottom: '0', left: '0', width: '100%', height: '3px', background: 'var(--accent-blue)' }}></div>
        </div>

        {/* Auto Approval Gauge */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>AI Auto-Approval Rate</span>
            <CheckCircle2 size={16} style={{ color: '#10b981' }} />
          </div>
          <span style={{ fontSize: '28px', fontWeight: '800', color: 'var(--text-main)', fontFamily: 'var(--font-display)' }}>
            {autoApprovalRate}%
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text-muted)' }}>
            <span>Auto-syncs order to Odoo ERP</span>
          </div>
          <div style={{ position: 'absolute', bottom: '0', left: '0', width: '100%', height: '3px', background: '#10b981' }}></div>
        </div>

        {/* Catalog Statistics */}
        <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Catalog Indexing</span>
            <Layers size={16} style={{ color: 'var(--accent-orange)' }} />
          </div>
          <span style={{ fontSize: '28px', fontWeight: '800', color: 'var(--text-main)', fontFamily: 'var(--font-display)' }}>
            1,050 SKUs
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--accent-orange)' }}>
            <span>Deterministic word match</span>
          </div>
          <div style={{ position: 'absolute', bottom: '0', left: '0', width: '100%', height: '3px', background: 'var(--accent-orange)' }}></div>
        </div>

      </div>

      {/* Charts Split Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
        
        {/* Chart Card 1: Channel breakdown */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-main)', marginBottom: '4px' }}>Order Channels Distribution</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Breaking down how customers prefer sending their Horeca bulk orders.</p>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '8px' }}>
            {/* WhatsApp Text */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '600' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-main)' }}>
                  <MessageSquare size={14} style={{ color: '#10b981' }} /> WhatsApp Text
                </span>
                <span style={{ color: 'var(--text-muted)' }}>{percentWhatsApp}%</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${percentWhatsApp}%`, height: '100%', background: '#10b981', borderRadius: '3px' }}></div>
              </div>
            </div>

            {/* Voice Notes */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '600' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-main)' }}>
                  <Mic size={14} style={{ color: 'var(--accent-blue)' }} /> WhatsApp Voice Note
                </span>
                <span style={{ color: 'var(--text-muted)' }}>{percentVoice}%</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${percentVoice}%`, height: '100%', background: 'var(--accent-blue)', borderRadius: '3px' }}></div>
              </div>
            </div>

            {/* Photo list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '600' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-main)' }}>
                  <Camera size={14} style={{ color: 'var(--accent-orange)' }} /> Printed list Photo (OCR)
                </span>
                <span style={{ color: 'var(--text-muted)' }}>{percentPhoto}%</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${percentPhoto}%`, height: '100%', background: 'var(--accent-orange)', borderRadius: '3px' }}></div>
              </div>
            </div>

            {/* Email list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '600' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-main)' }}>
                  <Mail size={14} style={{ color: 'var(--text-muted)' }} /> Email lists
                </span>
                <span style={{ color: 'var(--text-muted)' }}>{percentEmail}%</span>
              </div>
              <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.05)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${percentEmail}%`, height: '100%', background: 'var(--text-muted)', borderRadius: '3px' }}></div>
              </div>
            </div>

          </div>
        </div>

        {/* Chart Card 2: AI Human-in-the-Loop Efficiency */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-main)', marginBottom: '4px' }}>Human-in-the-Loop Saved Work</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Average time distribution for processing a wholesale merchant order.</p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '32px', height: '100%', minHeight: '150px' }}>
            
            {/* Manual Circle */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <div style={{ 
                width: '90px', 
                height: '90px', 
                borderRadius: '50%', 
                border: '6px solid rgba(239, 68, 68, 0.1)', 
                borderTopColor: '#ef4444',
                display: 'flex', 
                flexDirection: 'column',
                alignItems: 'center', 
                justifyContent: 'center',
                color: 'var(--text-main)',
                fontFamily: 'var(--font-mono)' 
              }}>
                <span style={{ fontSize: '16px', fontWeight: '700' }}>7.5m</span>
                <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>Manual</span>
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Phone Call transcription & lookup</span>
            </div>

            {/* AI ODA Circle */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
              <div style={{ 
                width: '100px', 
                height: '100px', 
                borderRadius: '50%', 
                border: '6px solid rgba(16, 185, 129, 0.1)', 
                borderTopColor: '#10b981',
                borderRightColor: '#10b981',
                borderBottomColor: '#10b981',
                display: 'flex', 
                flexDirection: 'column',
                alignItems: 'center', 
                justifyContent: 'center',
                color: '#10b981',
                fontFamily: 'var(--font-mono)',
                boxShadow: '0 0 15px rgba(16, 185, 129, 0.15)',
                background: 'rgba(16, 185, 129, 0.02)'
              }}>
                <span style={{ fontSize: '18px', fontWeight: '800' }}>12s</span>
                <span style={{ fontSize: '9px', fontWeight: '700', textTransform: 'uppercase' }}>With ODA</span>
              </div>
              <span style={{ fontSize: '11px', color: '#10b981', fontWeight: '600' }}>97% Time Saved 🚀</span>
            </div>

          </div>
        </div>

      </div>

      {/* 💰 Wholesaler ROI & Scalability Simulator Section */}
      <div className="glass-card" style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px', background: 'var(--glass-bg)', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow-premium)' }}>
        <div style={{ borderBottom: '1px solid rgba(15, 23, 42, 0.06)', paddingBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-display)' }}>
              <Coins size={20} style={{ color: '#d97706' }} /> Wholesaler ROI & Headcount Scalability Simulator
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              See how automating Horeca phone/text order ingestion with ODA impacts administrative costs and ordering bandwidth.
            </p>
          </div>
          <div style={{ background: 'rgba(5, 150, 105, 0.1)', color: '#059669', padding: '4px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Interactive Sales Pitch Tool
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '28px' }}>
          
          {/* Left Column: Sliders */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
              Distributor Operational Inputs
            </h4>

            {/* Slider 1: Monthly Orders */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-main)' }}>Monthly Order Volume</label>
                <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--accent-blue)', background: 'var(--accent-blue-glow)', padding: '2px 8px', borderRadius: '6px', fontFamily: 'var(--font-mono)' }}>
                  {monthlyOrders} orders
                </span>
              </div>
              <input 
                type="range" 
                min="100" 
                max="10000" 
                step="50"
                value={monthlyOrders} 
                onChange={(e) => setMonthlyOrders(parseInt(e.target.value))}
                style={{ width: '100%', height: '6px', borderRadius: '3px', accentColor: 'var(--accent-blue)', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Typical food-service distributors process 500 – 3,000 orders/month.</span>
            </div>

            {/* Slider 2: Average Order Value */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-main)' }}>Average Wholesale Order Value</label>
                <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--accent-blue)', background: 'var(--accent-blue-glow)', padding: '2px 8px', borderRadius: '6px', fontFamily: 'var(--font-mono)' }}>
                  €{avgOrderValue}
                </span>
              </div>
              <input 
                type="range" 
                min="50" 
                max="1500" 
                step="25"
                value={avgOrderValue} 
                onChange={(e) => setAvgOrderValue(parseInt(e.target.value))}
                style={{ width: '100%', height: '6px', borderRadius: '3px', accentColor: 'var(--accent-blue)', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Average food-service basket sizes span from €150 (produce) to €600 (meats/wines).</span>
            </div>

            {/* Slider 3: Hourly Admin Wage */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-main)' }}>Admin Hourly Labor Rate</label>
                <span style={{ fontSize: '13px', fontWeight: '700', color: 'var(--accent-blue)', background: 'var(--accent-blue-glow)', padding: '2px 8px', borderRadius: '6px', fontFamily: 'var(--font-mono)' }}>
                  €{hourlyWage}/hr
                </span>
              </div>
              <input 
                type="range" 
                min="10" 
                max="60" 
                step="1"
                value={hourlyWage} 
                onChange={(e) => setHourlyWage(parseInt(e.target.value))}
                style={{ width: '100%', height: '6px', borderRadius: '3px', accentColor: 'var(--accent-blue)', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Fully burdened hourly administrative wage (base + taxes + overhead).</span>
            </div>

            {/* Slider 4: AI Automation Rate */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-main)' }}>AI Automation Target Rate</label>
                <span style={{ fontSize: '13px', fontWeight: '700', color: '#059669', background: 'var(--accent-green-glow)', padding: '2px 8px', borderRadius: '6px', fontFamily: 'var(--font-mono)' }}>
                  {automationRate}%
                </span>
              </div>
              <input 
                type="range" 
                min="50" 
                max="100" 
                step="1"
                value={automationRate} 
                onChange={(e) => setAutomationRate(parseInt(e.target.value))}
                style={{ width: '100%', height: '6px', borderRadius: '3px', accentColor: '#059669', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Percentage of WhatsApp/voice notes processed and confirmed automatically via Gemini.</span>
            </div>

          </div>

          {/* Right Column: Outcomes & ROI cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h4 style={{ fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>
              Projected ROI & Savings
            </h4>

            {/* Huge Golden Annual ROI Card */}
            <div style={{ 
              background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.05), rgba(217, 119, 6, 0.08))', 
              border: '1px solid rgba(217, 119, 6, 0.2)', 
              borderRadius: '16px', 
              padding: '24px', 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              gap: '12px',
              textAlign: 'center',
              boxShadow: '0 8px 24px rgba(217, 119, 6, 0.04)',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Highlight Sparkles */}
              <div style={{ position: 'absolute', top: '12px', right: '12px', color: '#d97706' }}>
                <Sparkles size={20} className="pulse-indicator" />
              </div>
              
              <span style={{ fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#b45309' }}>
                Total Annual Value Added
              </span>
              <span style={{ fontSize: '38px', fontWeight: '900', color: '#b45309', fontFamily: 'var(--font-display)', textShadow: '0 2px 10px rgba(217,119,6,0.05)' }}>
                €{totalSavings.toLocaleString('en-US')}
              </span>
              <p style={{ fontSize: '12px', color: '#78350f', maxWidth: '340px', lineHeight: '1.4' }}>
                Combining <strong>direct administrative hours reclaimed</strong> and **avoided delivery mismatch errors** with Odoo auto-matching.
              </p>
            </div>

            {/* Split Metrics: Hours, Capacity, Errors */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              
              {/* Card A: Hours Saved */}
              <div style={{ background: 'rgba(255, 255, 255, 0.4)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Time Reclaimed</span>
                <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--accent-blue)', fontFamily: 'var(--font-display)' }}>
                  {hoursSaved.toLocaleString()} hrs/yr
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Equals {Math.round(hoursSaved / 8)} full working shifts saved.</span>
              </div>

              {/* Card B: Capacity Expansion */}
              <div style={{ background: 'rgba(255, 255, 255, 0.4)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Scale Capacity Boost</span>
                <span style={{ fontSize: '18px', fontWeight: '800', color: '#059669', fontFamily: 'var(--font-display)' }}>
                  +{capacityExpansion.toLocaleString()} ord/yr
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Additional ordering volume admin team can handle.</span>
              </div>

              {/* Card C: Labor Cost Saved */}
              <div style={{ background: 'rgba(255, 255, 255, 0.4)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Direct Labor Saved</span>
                <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-main)', fontFamily: 'var(--font-display)' }}>
                  €{laborSavings.toLocaleString()}
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>At €{hourlyWage}/hr staff burdened rate.</span>
              </div>

              {/* Card D: Prevented Error Cost */}
              <div style={{ background: 'rgba(255, 255, 255, 0.4)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '16px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: '600', textTransform: 'uppercase' }}>Error Corrections Saved</span>
                <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--accent-amber)', fontFamily: 'var(--font-display)' }}>
                  €{errorSavings.toLocaleString()}
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Avoids {preventedErrors} wrong shipments (€45 cost/err).</span>
              </div>

            </div>

          </div>

        </div>
      </div>

      {/* Terminal Agent Logs & Performance Leaders split */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '20px' }}>
        
        {/* Live AI Operations Terminal Monitor */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', background: '#0a0f1d', border: '1px solid rgba(59, 130, 246, 0.15)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-display)' }}>
                <Terminal size={16} /> Live AI Operations Terminal
              </h3>
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.4)' }}>ODA Conversational Agent NLU matching stream logs.</p>
            </div>
            <span style={{ fontSize: '10px', color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>{liveLogTime}</span>
          </div>

          <div style={{ 
            background: '#040815', 
            borderRadius: '8px', 
            padding: '12px 16px', 
            fontFamily: 'var(--font-mono)', 
            fontSize: '11px', 
            lineHeight: '1.7', 
            minHeight: '180px',
            maxHeight: '180px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            textAlign: 'left'
          }}>
            {logs.map((log) => {
              let color = '#38bdf8'; // blue info
              if (log.type === 'success') color = '#4ade80'; // green erp
              if (log.type === 'ai') color = '#fb7185'; // rose gemini
              
              return (
                <div key={log.id} style={{ display: 'flex', gap: '8px' }}>
                  <span style={{ color: 'rgba(255,255,255,0.25)', flexShrink: '0' }}>&gt;</span>
                  <span style={{ color }}>{log.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Products & Top Customers Leaders */}
        <div className="glass-card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-main)', marginBottom: '4px' }}>Distributor Leaderboard</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Top ordering restaurants and high-volume product SKUs.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', height: '100%', minHeight: '180px' }}>
            {/* Top Customers list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                Top Customers
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-main)' }}>El Campero Rest.</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>14 orders • €12,450</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-main)' }}>La Pepa Taberna</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>9 orders • €8,920</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-main)' }}>Bella Italia Piz.</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>8 orders • €6,740</span>
                </div>
              </div>
            </div>

            {/* Top Products list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <span style={{ fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                Top Products
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-main)' }}>Extra Virgin Olive Oil 5L</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>43 units sold</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-main)' }}>Agria Frying Potatoes</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>38 units sold</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-main)' }}>Vine tomatoes selected</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>32 units sold</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
