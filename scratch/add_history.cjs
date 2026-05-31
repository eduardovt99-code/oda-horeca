const fs = require('fs');
const filePath = 'telegram-gateway.js';
let content = fs.readFileSync(filePath, 'utf8');

// Add conversationHistory to all activeSessions.set calls
content = content.replace(/activeSessions\.set\(chatId, \{/g, 
  "activeSessions.set(chatId, {\n                        conversationHistory: [{ role: 'user', text, timestamp: new Date().toISOString() }],"
);

// We need to add logConversation function
const logConvFunc = `
function logConversation(chatId, role, text) {
  if (activeSessions.has(chatId)) {
    const session = activeSessions.get(chatId);
    if (!session.conversationHistory) session.conversationHistory = [];
    session.conversationHistory.push({ role, text, timestamp: new Date().toISOString() });
  }
}

function sendTelegramReply(chatId, text, options) {
`;

content = content.replace('function sendTelegramReply(chatId, text, options) {', logConvFunc);

// We need to call logConversation inside sendTelegramReply
const sendTelegramOld = `function sendTelegramReply(chatId, text) {
  console.log(\`📡 [Telegram Outgoing] Sending reply to ChatID \${chatId}...\`);`;

const sendTelegramNew = `function sendTelegramReply(chatId, text) {
  logConversation(chatId, 'bot', text);
  console.log(\`📡 [Telegram Outgoing] Sending reply to ChatID \${chatId}...\`);`;

content = content.replace(sendTelegramOld, sendTelegramNew);

// We need to call logConversation for incoming messages if session already exists
const incomingOld = `                  if (activeSessions.has(chatId)) {
                    const session = activeSessions.get(chatId);
                    const replyText = text.toLowerCase().trim();`;

const incomingNew = `                  if (activeSessions.has(chatId)) {
                    logConversation(chatId, 'user', text);
                    const session = activeSessions.get(chatId);
                    const replyText = text.toLowerCase().trim();`;

content = content.replace(incomingOld, incomingNew);

// We need to include conversationHistory in broadcasts
const broadcastModOld = `                              items: session.allItems
                            });`;
const broadcastModNew = `                              items: session.allItems,
                              conversationHistory: session.conversationHistory
                            });`;
content = content.replaceAll(broadcastModOld, broadcastModNew);

const broadcastHookOld = `                        rawInput: text,
                        senderName: sender,`;
const broadcastHookNew = `                        rawInput: text,
                        senderName: sender,
                        conversationHistory: activeSessions.get(chatId)?.conversationHistory,`;
content = content.replaceAll(broadcastHookOld, broadcastHookNew);

fs.writeFileSync(filePath, content);
console.log("Updated telegram-gateway.js successfully.");
