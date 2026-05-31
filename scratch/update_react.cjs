const fs = require('fs');
const filePath = 'src/components/OrderDetails.jsx';
let content = fs.readFileSync(filePath, 'utf8');

const targetOld = `{order.channel === 'whatsapp' && (
              <div className="whatsapp-chat-preview">
                <div className="whatsapp-bubble received">
                  <p>{order.raw_text_transcript}</p>
                  <div className="whatsapp-bubble-time">Delivered</div>
                </div>
              </div>
            )}`;

const targetNew = `{order.channel === 'whatsapp' && (
              <div className="whatsapp-chat-preview" style={{ maxHeight: '300px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {order.conversationHistory && order.conversationHistory.length > 0 ? (
                  order.conversationHistory.map((msg, idx) => (
                    <div key={idx} className={\`whatsapp-bubble \${msg.role === 'bot' ? 'sent' : 'received'}\`} style={{ alignSelf: msg.role === 'bot' ? 'flex-end' : 'flex-start' }}>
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
            )}`;

if (content.includes(targetOld)) {
  content = content.replace(targetOld, targetNew);
  fs.writeFileSync(filePath, content);
  console.log("Updated OrderDetails.jsx successfully.");
} else {
  console.error("Could not find the target block in OrderDetails.jsx");
}
