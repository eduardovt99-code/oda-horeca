import React, { useState, useEffect, useRef } from 'react';
import { 
  Inbox, 
  MessageSquare, 
  Mic, 
  Camera, 
  Mail, 
  Layers, 
  RefreshCw, 
  Sliders,
  Terminal,
  Activity,
  Sparkles
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import OrderList from './components/OrderList';
import OrderDetails from './components/OrderDetails';
import CatalogView from './components/CatalogView';
import CustomersView from './components/CustomersView';
import SuppliersView from './components/SuppliersView';
import WhatsAppModal from './components/WhatsAppModal';
import AnalyticsView from './components/AnalyticsView';
import SandboxModal from './components/SandboxModal';
import { getDB, saveDB, resetDB } from './services/mockDatabase';
import { processRawOrder } from './services/aiEngine';

export default function App() {
  const [db, setDb] = useState(null);
  const [activeTab, setActiveTab] = useState('inbox');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [isProcessingWebhook, setIsProcessingWebhook] = useState(false);
  const [processingLogs, setProcessingLogs] = useState([]);
  const [activeProcessingChannel, setActiveProcessingChannel] = useState('');
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [isSandboxOpen, setIsSandboxOpen] = useState(false);

  // Load database on mount
  useEffect(() => {
    setDb(getDB());
  }, []);

  // Avoid stale closures inside WebSockets by keeping references in React refs
  const dbRef = useRef(null);
  useEffect(() => {
    dbRef.current = db;
  }, [db]);

  const wsRef = useRef(null);

  // Real-time Database Synchronizer
  useEffect(() => {
    if (wsRef.current && wsRef.current.readyState === 1 && db && db.catalog) {
      console.log(`📡 Database modified. Sending real-time Catalog sync (${db.catalog.length} products) to Telegram Gateway...`);
      try {
        wsRef.current.send(JSON.stringify({
          type: 'SYNC_CATALOG_DATA',
          catalog: db.catalog,
          customers: db.customers
        }));
      } catch (err) {
        console.error("Error sending catalog sync to socket:", err);
      }
    }
  }, [db]);

  // WebSocket Live Mobile Demo Gateway Listener
  useEffect(() => {
    let ws;
    const connectWS = () => {
      const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8080';
      ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('🔌 Connected to ODA Mobile Demo Gateway WebSocket');
        
        // Send initial dynamic catalog and customer sync to the gateway
        const currentDb = dbRef.current || getDB();
        if (currentDb && currentDb.catalog) {
          console.log(`📡 Sending initial database sync of ${currentDb.catalog.length} items to Telegram Gateway...`);
          try {
            ws.send(JSON.stringify({
              type: 'SYNC_CATALOG_DATA',
              catalog: currentDb.catalog,
              customers: currentDb.customers
            }));
          } catch (err) {
            console.error("Failed to send initial sync payload:", err);
          }
        }
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'MOBILE_WEBHOOK') {
            triggerLiveMobileWebhook(data.rawInput, data.senderName, data.metadata, data.channel, data.parsedItems);
          } else if (data.type === 'MOBILE_REPLY_RESOLVE') {
            handleLiveChatbotResolve(data.originalText, data.resolvedSku, data.resolvedName, data.resolvedUnit);
          } else if (data.type === 'MOBILE_REPLY_CONFIRM') {
            handleLiveChatbotConfirm();
          } else if (data.type === 'MOBILE_REPLY_CANCEL') {
            handleLiveChatbotCancel();
          } else if (data.type === 'MOBILE_ORDER_MODIFIED') {
            handleLiveOrderModified(data.items);
          }
        } catch (err) {
          console.error("Error parsing WebSocket packet:", err);
        }
      };

      ws.onclose = () => {
        console.log('❌ Gateway disconnected. Retrying in 3 seconds...');
        setTimeout(connectWS, 3000);
      };

      ws.onerror = (err) => {
        ws.close();
      };
    };

    connectWS();
    return () => {
      if (ws) ws.close();
    };
  }, []);

  // Live webhook trigger for real phone messages
  const triggerLiveMobileWebhook = (rawInput, senderName, metadata, channel = 'whatsapp', parsedItems = null) => {
    setIsProcessingWebhook(true);
    setActiveProcessingChannel(channel); 
    setProcessingLogs([]);

    const logs = [];
    
    let timer = 0;
    const interval = setInterval(() => {
      timer += 400;
      if (timer === 400) {
        logs.push(`[Step 1 Ingestion] Relaying incoming live webhook from Telegram Bot API...`);
      } else if (timer === 800) {
        logs.push(`[Step 2 Extraction] Segmenting text and transcribing audio for "${senderName}"...`);
      } else if (timer === 1200) {
        logs.push(`[Step 3 Matching] Checking terms against Horeca Catalog dictionary...`);
      } else if (timer === 1600) {
        logs.push(`[Step 4 Routing] Determining confidence threshold and auto-approval...`);
        clearInterval(interval);
      }
      setProcessingLogs([...logs]);
    }, 450);

    setTimeout(() => {
      const currentDb = dbRef.current || getDB();
      
      // Try to find matching customer
      let customerId = "cust_campero";
      const found = currentDb.customers.find(c => 
        c.name.toLowerCase().includes(senderName.toLowerCase()) || 
        c.contact_name.toLowerCase().includes(senderName.toLowerCase())
      );
      if (found) customerId = found.id;

      // Run AI pipeline
      let pipeResult;
      if (parsedItems && parsedItems.length > 0) {
        const sum = parsedItems.reduce((acc, curr) => acc + (curr.confidence || 100), 0);
        const avgConfidence = parseFloat((sum / parsedItems.length).toFixed(2));
        
        pipeResult = {
          raw_text_transcript: rawInput,
          parsed_payload: {
            items: parsedItems,
            delivery_date: new Date(Date.now() + 86400000).toISOString().split('T')[0]
          },
          confidence_score: avgConfidence,
          status: avgConfidence >= 90.0 ? 'auto_approved' : 'review'
        };
        logs.push(`[Step 4 Routing] Using high-accuracy pre-parsed items from mobile gateway (Confidence: ${avgConfidence}%).`);
      } else {
        pipeResult = processRawOrder(channel, rawInput, currentDb.catalog, logs);
      }
      
      const newOrder = {
        id: `ord_${Date.now()}`,
        supplier_id: currentDb.supplier.id,
        customer_id: customerId,
        channel: channel,
        raw_input_url: channel === 'voice' ? 'telegram_voice_note.mp3' : null,
        raw_text_transcript: pipeResult.raw_text_transcript,
        parsed_payload: pipeResult.parsed_payload,
        confidence_score: pipeResult.confidence_score,
        status: pipeResult.status,
        erp_reference: null,
        error_log: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const updatedOrders = [newOrder, ...currentDb.orders];
      const updatedDbState = {
        ...currentDb,
        orders: updatedOrders
      };
      
      // Update local storage and component state
      setDb(updatedDbState);
      saveDB(updatedDbState);

      setSelectedOrderId(newOrder.id);
      setIsProcessingWebhook(false);

      // Play soft beep alert
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600, audioCtx.currentTime);
        gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.12);
      } catch (e) {}

      // If confidence score >= 90%, simulate auto background Odoo ERP push!
      if (newOrder.status === 'auto_approved') {
        setTimeout(() => {
          const latestDb = dbRef.current || getDB();
          const finalOrders = latestDb.orders.map(o => {
            if (o.id === newOrder.id) {
              const randomRefId = Math.floor(1000 + Math.random() * 9000);
              return {
                ...o,
                status: 'pushed',
                erp_reference: `SO-2026-${randomRefId}`,
                updated_at: new Date().toISOString()
              };
            }
            return o;
          });
          
          const finalDb = {
            ...latestDb,
            orders: finalOrders
          };

          setDb(finalDb);
          saveDB(finalDb);
        }, 3500);
      }

    }, 2200);
  };

  const handleLiveChatbotResolve = (originalText, resolvedSku, resolvedName, resolvedUnit) => {
    const currentDb = dbRef.current || getDB();
    if (!currentDb || currentDb.orders.length === 0) return;

    // Grab the most recent order (the one that triggered the chat)
    const latestOrder = currentDb.orders[0];

    const updatedItems = latestOrder.parsed_payload.items.map(item => {
      const matchText = originalText ? originalText.toLowerCase().trim() : '';
      const itemOrigText = item.original_text ? item.original_text.toLowerCase().trim() : '';
      
      const isTarget = originalText 
        ? (itemOrigText.includes(matchText) || matchText.includes(itemOrigText) || itemOrigText === matchText)
        : (itemOrigText.includes('coke') || itemOrigText.includes('coca') || item.sku === 'UNKNOWN');

      if (isTarget) {
        return {
          ...item,
          sku: resolvedSku,
          product_name: resolvedName,
          unit: resolvedUnit,
          confidence: 100,
          matching_strategy: 'chatbot_verified'
        };
      }
      return item;
    });

    const sum = updatedItems.reduce((acc, curr) => acc + curr.confidence, 0);
    const newScore = parseFloat((sum / updatedItems.length).toFixed(2));

    const updatedOrder = {
      ...latestOrder,
      confidence_score: newScore,
      status: newScore >= 90 ? 'auto_approved' : 'review',
      parsed_payload: {
        ...latestOrder.parsed_payload,
        items: updatedItems
      }
    };

    const finalOrders = currentDb.orders.map(o => o.id === latestOrder.id ? updatedOrder : o);
    const finalDb = {
      ...currentDb,
      orders: finalOrders
    };

    setDb(finalDb);
    saveDB(finalDb);
    setSelectedOrderId(updatedOrder.id);

    // If auto-approved, trigger Odoo background sync in React dashboard!
    if (updatedOrder.status === 'auto_approved') {
      setTimeout(() => {
        const latestDb = dbRef.current || getDB();
        const syncedOrders = latestDb.orders.map(o => {
          if (o.id === updatedOrder.id) {
            const randomRefId = Math.floor(1000 + Math.random() * 9000);
            return {
              ...o,
              status: 'pushed',
              erp_reference: `SO-2026-${randomRefId}`,
              updated_at: new Date().toISOString()
            };
          }
          return o;
        });

        const syncedDb = {
          ...latestDb,
          orders: syncedOrders
        };

        setDb(syncedDb);
        saveDB(syncedDb);
      }, 3500);
    }
  };

  const handleLiveChatbotConfirm = () => {
    const currentDb = dbRef.current || getDB();
    if (!currentDb || currentDb.orders.length === 0) return;
    const latestOrder = currentDb.orders[0];
    
    const updatedOrders = currentDb.orders.map(o => {
      if (o.id === latestOrder.id) {
        const randomRefId = Math.floor(1000 + Math.random() * 9000);
        return {
          ...o,
          status: 'pushed',
          erp_reference: `SO-2026-${randomRefId}`,
          updated_at: new Date().toISOString()
        };
      }
      return o;
    });
    
    const finalDb = { ...currentDb, orders: updatedOrders };
    setDb(finalDb);
    saveDB(finalDb);
  };

  const handleLiveChatbotCancel = () => {
    const currentDb = dbRef.current || getDB();
    if (!currentDb || currentDb.orders.length === 0) return;
    const latestOrder = currentDb.orders[0];
    
    const updatedOrders = currentDb.orders.map(o => {
      if (o.id === latestOrder.id) {
        return {
          ...o,
          status: 'review',
          error_log: 'Cancelled by customer via Telegram chat.',
          updated_at: new Date().toISOString()
        };
      }
      return o;
    });
    
    const finalDb = { ...currentDb, orders: updatedOrders };
    setDb(finalDb);
    saveDB(finalDb);
  };

  const handleLiveOrderModified = (items) => {
    const currentDb = dbRef.current || getDB();
    if (!currentDb || currentDb.orders.length === 0) return;
    const latestOrder = currentDb.orders[0];
    
    const sum = items.reduce((acc, curr) => acc + (curr.confidence || 100), 0);
    const newScore = items.length > 0 ? parseFloat((sum / items.length).toFixed(2)) : 100;
    
    const updatedOrder = {
      ...latestOrder,
      confidence_score: newScore,
      status: newScore >= 90 ? 'auto_approved' : 'review',
      parsed_payload: {
        ...latestOrder.parsed_payload,
        items: items
      },
      updated_at: new Date().toISOString()
    };
    
    const updatedOrders = currentDb.orders.map(o => o.id === latestOrder.id ? updatedOrder : o);
    const finalDb = { ...currentDb, orders: updatedOrders };
    setDb(finalDb);
    saveDB(finalDb);
    setSelectedOrderId(updatedOrder.id);
  };

  // Persist DB state changes
  const updateDb = (newDb) => {
    setDb(newDb);
    saveDB(newDb);
  };

  const handleUpdateOrder = (updatedOrder) => {
    const updatedOrders = db.orders.map(o => o.id === updatedOrder.id ? updatedOrder : o);
    updateDb({
      ...db,
      orders: updatedOrders
    });
  };

  const handleUpdateCatalog = (updatedCatalog) => {
    updateDb({
      ...db,
      catalog: updatedCatalog
    });
  };

  const handleReset = () => {
    const reset = resetDB();
    setDb(reset);
    setSelectedOrderId(null);
    setActiveTab('inbox');
  };

  // Mock incoming webhooks for the simulator
  const triggerWebhookSimulation = (channel, customText = null) => {
    if (isProcessingWebhook) return;

    setActiveTab('inbox');
    setIsProcessingWebhook(true);
    setActiveProcessingChannel(channel);
    setProcessingLogs([]);

    // Extract raw input and match customer
    let rawInput = customText;
    let customerId = "";

    if (!rawInput) {
      if (channel === 'whatsapp') {
        rawInput = "Hi, put me down for tomorrow 2 sacks of agria potatoes and 3 sacks of sweet white onions.";
        customerId = "cust_campero"; // El Campero Restaurant
      } else if (channel === 'voice') {
        rawInput = "Good afternoon, look, put me down for Thursday... uh... two sacks of those sweet white onions and... let me remember... yes, one box of those good vine tomatoes.";
        customerId = "cust_pepa"; // La Pepa Taberna
      } else if (channel === 'photo') {
        rawInput = "Order Bella Italia:\n- 4 sack HAR-FUER\n- 2 block LEV-FRES\n- 1 box vine tomatoes\n- 2 ca olive oil 5l (urgent)";
        customerId = "cust_bella_italia"; // Bella Italia Pizzeria
      } else if (channel === 'email') {
        rawInput = "From: centralcafe@yahoo.com\nSubject: Urgent Order\n\nHello Horeca Sur, we attach our order:\n- 2 boxes of lanjaron water 1.5\n- 1 sack of agria potatoes\nThank you very much.";
        customerId = "cust_central"; // Central Cafe
      }
    }

    if (!customerId) {
      const lower = rawInput.toLowerCase();
      if (lower.includes("campero")) {
        customerId = "cust_campero";
      } else if (lower.includes("pepa")) {
        customerId = "cust_pepa";
      } else if (lower.includes("bella") || lower.includes("italia")) {
        customerId = "cust_bella_italia";
      } else if (lower.includes("central") || lower.includes("cafe")) {
        customerId = "cust_central";
      } else {
        const currentDb = dbRef.current || getDB();
        const found = currentDb.customers.find(c => 
          lower.includes(c.name.toLowerCase()) || 
          lower.includes(c.contact_name.toLowerCase())
        );
        customerId = found ? found.id : "cust_campero";
      }
    }

    const logs = [];
    
    // Simulate AI pipeline delay
    let timer = 0;
    const interval = setInterval(() => {
      timer += 400;
      if (timer === 400) {
        logs.push(`[Step 1 Ingestion] Simulating API webhook trigger from ${channel.toUpperCase()} gateway...`);
      } else if (timer === 800) {
        logs.push(`[Step 2 Extraction] Running deep NLP models to segment quantities & words...`);
      } else if (timer === 1200) {
        logs.push(`[Step 3 Matching] Checking extracted terms against Horeca catalog fuzzy index...`);
      } else if (timer === 1600) {
        logs.push(`[Step 4 Routing] Finalizing confidence coefficients and routing queue...`);
        clearInterval(interval);
      }
      setProcessingLogs([...logs]);
    }, 450);

    setTimeout(() => {
      // Execute the actual AI matching pipeline service
      const pipeResult = processRawOrder(channel, rawInput, db.catalog, logs);
      
      const newOrder = {
        id: `ord_${Date.now()}`,
        supplier_id: db.supplier.id,
        customer_id: customerId,
        channel,
        raw_input_url: channel === 'voice' ? 'new_audio_record.mp3' : channel === 'photo' ? 'new_scan_checklist.jpg' : null,
        raw_text_transcript: pipeResult.raw_text_transcript,
        parsed_payload: pipeResult.parsed_payload,
        confidence_score: pipeResult.confidence_score,
        status: pipeResult.status, // 'review' or 'auto_approved'
        erp_reference: null,
        error_log: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const updatedOrders = [newOrder, ...db.orders];
      updateDb({
        ...db,
        orders: updatedOrders
      });

      setSelectedOrderId(newOrder.id);
      setIsProcessingWebhook(false);

      // Play soft browser synth beep to confirm alert ingestion
      try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(600, audioCtx.currentTime); // 600Hz beep
        gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 0.12);
      } catch (e) {
        console.log("Audio alert blocked by browser autoplay rules");
      }

      // If confidence score >= 90%, simulate auto background Odoo ERP push!
      if (newOrder.status === 'auto_approved') {
        setTimeout(() => {
          // Change status to pushed after a short delay
          const finalOrders = JSON.parse(localStorage.getItem("oda_orders")).map(o => {
            if (o.id === newOrder.id) {
              const randomRefId = Math.floor(1000 + Math.random() * 9000);
              return {
                ...o,
                status: 'pushed',
                erp_reference: `SO-2026-${randomRefId}`,
                updated_at: new Date().toISOString()
              };
            }
            return o;
          });
          
          updateDb({
            ...db,
            orders: finalOrders
          });
        }, 3500); // Push to Odoo background after 3.5 seconds
      }

    }, 2200); // overall processing animation time
  };

  if (!db) {
    return (
      <div style={{ display: 'flex', height: '100vh', width: '100vw', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
        <span className="spinner"></span>
      </div>
    );
  }

  const selectedOrder = db.orders.find(o => o.id === selectedOrderId);
  const selectedCustomer = selectedOrder ? db.customers.find(c => c.id === selectedOrder.customer_id) : null;

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        orders={db.orders} 
        supplier={db.supplier}
      />

      {/* Main Panel Content */}
      <main className="main-panel">
        
        {/* Top Header & Simulation Gateway Bar */}
        <header className="top-bar">
          <div className="top-bar-title">
            <h1 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={18} className="text-muted" style={{color:'var(--accent-blue)'}} />
              ODA: The Order Layer
            </h1>
          </div>

          <div className="webhook-simulator-panel">
            <button 
              className="sim-btn sandbox-trigger-btn"
              onClick={() => setIsSandboxOpen(true)}
              style={{
                background: 'linear-gradient(135deg, var(--accent-blue), #3b82f6)',
                color: '#ffffff',
                border: 'none',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.18)',
                padding: '8px 16px',
                borderRadius: '8px',
                fontWeight: '700',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <Sparkles size={13} fill="currentColor" style={{ color: '#fff' }} />
              <span>⚡ AI Order Sandbox</span>
            </button>
            
            <button 
              className="sim-btn" 
              onClick={handleReset} 
              style={{ borderBottom: '2px solid var(--text-muted)', marginLeft: '8px' }}
            >
              <RefreshCw size={12} /> Reset DB
            </button>
          </div>
        </header>

        {/* View Routing Router */}
        <div className="workspace-view">
          
          {/* Dashboard Tab views */}
          {(activeTab === 'inbox' || activeTab === 'review' || activeTab === 'auto-pushed') && (
            <div className="orders-split-layout">
              {/* Left Column Feed */}
              <OrderList 
                orders={db.orders}
                customers={db.customers}
                selectedOrderId={selectedOrderId}
                setSelectedOrderId={setSelectedOrderId}
                filterStatus={activeTab}
              />
              
              {/* Right Column details visual audits */}
              <OrderDetails 
                order={selectedOrder}
                customer={selectedCustomer}
                catalog={db.catalog}
                onUpdateOrder={handleUpdateOrder}
                onOpenWhatsAppModal={() => setIsWhatsAppOpen(true)}
              />
            </div>
          )}

          {activeTab === 'catalog' && (
            <CatalogView 
              catalog={db.catalog}
              onUpdateCatalog={handleUpdateCatalog}
            />
          )}

          {activeTab === 'customers' && (
            <CustomersView 
              customers={db.customers}
              orders={db.orders}
              onUpdateCustomers={(updatedCustomers) => {
                updateDb({
                  ...db,
                  customers: updatedCustomers
                });
              }}
            />
          )}

          {activeTab === 'suppliers' && (
            <SuppliersView 
              vendors={db.vendors}
              catalog={db.catalog}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView 
              orders={db.orders}
              customers={db.customers}
              catalog={db.catalog}
            />
          )}

        </div>

        {/* Processing Webhook AI Overlay */}
        {isProcessingWebhook && (
          <div className="processing-overlay">
            <div className="spinner"></div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: '700', fontSize: '18px', marginBottom: '8px', color: 'var(--text-main)' }}>
              Processing Multimodal AI Webhook ({activeProcessingChannel.toUpperCase()})
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '24px' }}>
              Executing Whisper speech-to-text, computer vision OCR, and fuzzy catalog matching...
            </p>
            <div 
              style={{ 
                width: '500px', 
                background: '#0f172a', 
                border: '1px solid rgba(15,23,42,0.06)', 
                borderRadius: '8px', 
                padding: '16px',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px',
                color: '#38bdf8',
                textAlign: 'left',
                maxHeight: '150px',
                overflowY: 'auto',
                lineHeight: '1.6'
              }}
            >
              {processingLogs.map((log, index) => (
                <div key={index}>{log}</div>
              ))}
              <div style={{ color: '#38bdf8', animation: 'pulse 1s infinite' }}>
                █ Executing pipeline...
              </div>
            </div>
          </div>
        )}

        {/* WhatsApp Verification Modal Human-in-the-Loop */}
        <WhatsAppModal 
          isOpen={isWhatsAppOpen}
          onClose={() => setIsWhatsAppOpen(false)}
          order={selectedOrder}
          customer={selectedCustomer}
          onUpdateOrder={handleUpdateOrder}
        />

        {/* Sandbox Live AI Playground Modal */}
        <SandboxModal 
          isOpen={isSandboxOpen}
          onClose={() => setIsSandboxOpen(false)}
          onSimulate={triggerWebhookSimulation}
        />

      </main>
    </div>
  );
}
