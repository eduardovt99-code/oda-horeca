const fs = require('fs');
const filePath = 'telegram-gateway.js';
let content = fs.readFileSync(filePath, 'utf8');

const targetOld = `                    if (session.state === "CONFIRMING") {
                      console.log(\`🧠 Invoking Gemini NLU Orchestrator for message: "\${text}"\`);
                      try {
                        const nluResult = await orchestrateConversationWithGemini(text, session.allItems, LOCAL_CATALOG);`;

const targetNew = `                    if (session.state === "CONFIRMING") {
                      const cleanText = text.toLowerCase().trim().replace(/[.,!?:;]/g, '');
                      if (["yes", "confirm", "ok", "sure", "sí", "si", "yes confirm", "yes please", "confirm it"].includes(cleanText)) {
                          broadcastToReact({
                            type: "MOBILE_REPLY_CONFIRM",
                            chatId: chatId,
                            senderName: session.senderName,
                            items: session.allItems,
                            conversationHistory: session.conversationHistory
                          });
                          sendTelegramReply(chatId, \`Thank you, \${session.senderName}! ❤️ Your Horeca order has been successfully confirmed and sent to Odoo ERP! 🚀\`);
                          activeSessions.delete(chatId);
                          continue;
                      } else if (["no", "cancel", "cancelar", "cancel order", "no cancel"].includes(cleanText)) {
                          broadcastToReact({
                            type: "MOBILE_REPLY_CANCEL",
                            chatId: chatId,
                            senderName: session.senderName
                          });
                          sendTelegramReply(chatId, \`Order cancelled. We have flagged your request for manual review on the ODA Dashboard. 🛠️\`);
                          activeSessions.delete(chatId);
                          continue;
                      }

                      console.log(\`🧠 Invoking Gemini NLU Orchestrator for message: "\${text}"\`);
                      try {
                        const nluResult = await orchestrateConversationWithGemini(text, session.allItems, LOCAL_CATALOG);`;

if (content.includes(targetOld)) {
  content = content.replace(targetOld, targetNew);
  fs.writeFileSync(filePath, content);
  console.log("Updated CONFIRMING state successfully with local bypass.");
} else {
  console.error("Target block not found.");
}
