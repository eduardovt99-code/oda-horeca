import React, { useState } from 'react';
import { 
  X, 
  MessageSquare, 
  Mic, 
  Camera, 
  Mail, 
  Play, 
  ChevronRight, 
  Sparkles, 
  Smartphone, 
  ExternalLink,
  Keyboard,
  Info
} from 'lucide-react';

export default function SandboxModal({ isOpen, onClose, onSimulate }) {
  const [activeChannel, setActiveChannel] = useState('whatsapp');
  const [customText, setCustomText] = useState(
    "Hi, put me down for tomorrow 2 sacks of agria potatoes and 3 sacks of sweet white onions."
  );

  if (!isOpen) return null;

  // Scenario Presets
  const presets = [
    {
      id: 'coke-size-mismatch',
      title: '🥤 Coca-Cola 1.5L Size Mismatch',
      description: 'Tests fuzzy logic size correction. Wholesaler doesn\'t carry 1.5L Cokes; auto-suggests 1L packs.',
      channel: 'whatsapp',
      text: "Please send 3 cases of Coca Cola 1.5L and 2 sacks of agria potatoes for Campero restaurant tomorrow. Urgent!"
    },
    {
      id: 'sprite-unmatched',
      title: '🍋 Sprite Out-of-Stock Alternative',
      description: 'Tests dynamic unmatched substitution alternatives on synced catalog database items.',
      channel: 'whatsapp',
      text: "Hello, put me down for tomorrow 5 cases of sprite and 1 box of sweet white onions."
    },
    {
      id: 'typo-levenshtein',
      title: '🥔 Heavy Typo & Spelling Solver',
      description: 'Uses Levenshtein distances to correct extreme spelling errors (e.g. sacsk, agia potatos).',
      channel: 'email',
      text: "From: centralcafe@yahoo.com\nSubject: Order\n\nDear team, please send 2 sacsk of agia potatos and 3 bxes of vne tomatos. Thx!"
    },
    {
      id: 'voice-speech-fillers',
      title: '🎙️ Conversational Voice Filler filter',
      description: 'Tests ignoring polite greetings and speech pauses (uh... let\'s see...) to extract pure items.',
      channel: 'voice',
      text: "Good afternoon Horeca, look... uh... let me check... put me down for Thursday... yes, two sacks of those sweet white onions... and... let me remember... yes, one box of those good vine tomatoes."
    },
    {
      id: 'photo-ocr-vision',
      title: '📋 Printed List OCR Receipt',
      description: 'Simulates multi-item OCR scanner segmentation and confidence indexing for physical lists.',
      channel: 'photo',
      text: "Order Bella Italia:\n- 4 sack HAR-FUER (Flour)\n- 2 block LEV-FRES (Fresh Yeast)\n- 1 box vine tomatoes\n- 2 ca olive oil 5l"
    }
  ];

  const handleSelectPreset = (preset) => {
    setActiveChannel(preset.channel);
    setCustomText(preset.text);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!customText.trim()) return;
    onSimulate(activeChannel, customText);
    onClose();
  };

  const channelOptions = [
    { id: 'whatsapp', name: 'WhatsApp', icon: MessageSquare, color: '#16a34a' },
    { id: 'voice', name: 'Voice Note', icon: Mic, color: 'var(--accent-blue)' },
    { id: 'photo', name: 'Photo OCR', icon: Camera, color: 'var(--accent-amber)' },
    { id: 'email', name: 'Email Parser', icon: Mail, color: 'var(--accent-red)' }
  ];

  return (
    <div className="sandbox-modal-overlay">
      <div className="sandbox-modal-content glass-panel">
        
        {/* Header */}
        <div className="sandbox-modal-header">
          <div className="sandbox-header-title">
            <div className="sandbox-icon-glowing">
              <Sparkles size={20} />
            </div>
            <div>
              <h2>ODA Live AI Sandbox Playground</h2>
              <p>Test the dynamic NLP extraction, size matching, and out-of-stock catalog substitutions.</p>
            </div>
          </div>
          <button className="sandbox-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Layout: Two Columns */}
        <div className="sandbox-modal-body">
          
          {/* Left Column: Preset Scenarios */}
          <div className="sandbox-presets-column">
            <h3 className="sandbox-column-title">
              <Sparkles size={14} style={{ color: 'var(--accent-blue)' }} />
              Choose a Pitch Scenario Scenario
            </h3>
            
            <div className="sandbox-presets-list">
              {presets.map((preset) => (
                <div 
                  key={preset.id} 
                  className={`sandbox-preset-card ${customText === preset.text ? 'active' : ''}`}
                  onClick={() => handleSelectPreset(preset)}
                >
                  <div className="preset-card-title">{preset.title}</div>
                  <div className="preset-card-desc">{preset.description}</div>
                  <div className="preset-card-footer">
                    <span className="preset-channel-tag" style={{ borderBottom: `2px solid ${
                      channelOptions.find(c => c.id === preset.channel)?.color || 'var(--text-muted)'
                    }` }}>
                      {preset.channel.toUpperCase()}
                    </span>
                    <span className="preset-select-action">
                      Use Preset <ChevronRight size={12} />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Interactive Sandbox Console */}
          <div className="sandbox-console-column">
            <form onSubmit={handleSubmit} style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              
              <h3 className="sandbox-column-title">
                <Keyboard size={14} style={{ color: 'var(--accent-blue)' }} />
                Interactive Live Console
              </h3>
              
              {/* Channel Selector */}
              <div className="sandbox-field-group">
                <label className="sandbox-field-label">Incoming Mock Channel API:</label>
                <div className="sandbox-channel-grid">
                  {channelOptions.map((opt) => {
                    const Icon = opt.icon;
                    const isSelected = activeChannel === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        className={`sandbox-channel-opt ${isSelected ? 'active' : ''}`}
                        onClick={() => {
                          setActiveChannel(opt.id);
                          // Clear if it matches a preset of another channel, or keep
                        }}
                        style={isSelected ? { borderColor: opt.color, background: `${opt.color}10` } : {}}
                      >
                        <Icon size={14} style={{ color: isSelected ? opt.color : 'var(--text-muted)' }} />
                        <span>{opt.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Input Textbox */}
              <div className="sandbox-field-group" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                <label className="sandbox-field-label">Order Message Text Payload:</label>
                <textarea
                  className="sandbox-textarea"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Type any order items... (e.g. 5 bags of potatoes, 10 cans of sprite, 3 cokes)"
                  required
                />
                <span className="textarea-help">
                  <Info size={11} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                  You can type anything! The AI will query the 1,050 active catalog products using fuzzy Levenshtein logic.
                </span>
              </div>

              {/* Submit Sandbox Simulation Trigger */}
              <button type="submit" className="sandbox-submit-btn">
                <Play size={14} fill="currentColor" />
                <span>Execute Live AI Pipeline Webhook</span>
              </button>

            </form>
          </div>

        </div>

        {/* Footer: Live Telegram Connection Bar */}
        <div className="sandbox-modal-footer">
          <div className="telegram-connect-bar">
            <div className="telegram-connect-info">
              <div className="telegram-badge">
                <Smartphone size={14} />
                <span>Live Smartphone Demo Integration</span>
              </div>
              <p>
                Want to test on a physical phone? Our real-time gateway is <strong>CONNECTED</strong>.
                Open Telegram, message <strong>@OdaOrderBot</strong>, and see orders flow instantly!
              </p>
            </div>
            <a 
              href="https://t.me/OdaOrderBot" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="telegram-action-link"
            >
              Open Telegram Bot <ExternalLink size={12} />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}
