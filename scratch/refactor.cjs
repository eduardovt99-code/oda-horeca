const fs = require('fs');

const filePath = 'telegram-gateway.js';
let content = fs.readFileSync(filePath, 'utf8');

// Replacement 1: RESOLVING_ADDITION_FORMAT local match success
content = content.replace(
`                        session.state = "CONFIRMING";
                        session.pendingAmbiguousItem = null;

                        const prefixMsg = \`Got it! Selected '\${matchedOption.product_name}' (\${matchedOption.unit || 'units'}).\${extraAddedPrefix}\\n\\n\`;
                        sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true, prefixMsg);`,
`                        session.pendingAmbiguousItem = null;
                        session.clarificationQueue.shift();

                        const prefixMsg = \`Got it! Selected '\${matchedOption.product_name}' (\${matchedOption.unit || 'units'}).\${extraAddedPrefix}\`;
                        processNextClarification(chatId, prefixMsg);`
);

// Replacement 2: RESOLVING_ADDITION_FORMAT local fallback success (catch block)
content = content.replace(
`                          session.state = "CONFIRMING";
                          session.pendingAmbiguousItem = null;

                          sendTelegramReply(chatId, \`Selected '\${matchedOption.product_name}' (\${matchedOption.unit}).\${extraAddedPrefix}\`);
                          sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true);`,
`                          session.pendingAmbiguousItem = null;
                          session.clarificationQueue.shift();
                          
                          processNextClarification(chatId, \`Selected '\${matchedOption.product_name}' (\${matchedOption.unit}).\${extraAddedPrefix}\`);`
);

// Replacement 3: RESOLVING_ADDITION_FORMAT Gemini success
content = content.replace(
`                            session.state = "CONFIRMING";
                            session.pendingAmbiguousItem = null;

                            setTimeout(() => {
                              let prefix = resolution.explanation ? \`\${resolution.explanation}\${extraAddedPrefix}\\n\\n\` : \`Got it! Added '\${newItem.qty} x \${newItem.product_name}' to your order. ➕\${extraAddedPrefix}\\n\\n\`;
                              sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true, prefix);
                            }, 1000);`,
`                            session.pendingAmbiguousItem = null;
                            session.clarificationQueue.shift();

                            setTimeout(() => {
                              let prefix = resolution.explanation ? \`\${resolution.explanation}\${extraAddedPrefix}\` : \`Got it! Added '\${newItem.qty} x \${newItem.product_name}' to your order. ➕\${extraAddedPrefix}\`;
                              processNextClarification(chatId, prefix);
                            }, 1000);`
);

// Replacements for cancellations and errors in RESOLVING_ADDITION_FORMAT
content = content.replace(
`                        sendTelegramReply(chatId, \`Got it. Ambiguous addition cancelled. Let's return to your order:\\n\`);
                        session.state = "CONFIRMING";
                        session.pendingAmbiguousItem = null;
                        sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true);`,
`                        session.pendingAmbiguousItem = null;
                        session.clarificationQueue.shift();
                        processNextClarification(chatId, \`Got it. Ambiguous addition cancelled. Moving on:\\n\`);`
);

content = content.replace(
`                            sendTelegramReply(chatId, \`Sorry, something went wrong while matching your option. Let's return to confirmation:\\n\`);
                            session.state = "CONFIRMING";
                            session.pendingAmbiguousItem = null;
                            sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true);`,
`                            session.pendingAmbiguousItem = null;
                            session.clarificationQueue.shift();
                            processNextClarification(chatId, \`Sorry, something went wrong while matching your option. Moving on:\\n\`);`
);

content = content.replace(
`                            sendTelegramReply(chatId, \`Got it. Ambiguous addition cancelled. Let's return to your order:\\n\`);
                            session.state = "CONFIRMING";
                            session.pendingAmbiguousItem = null;
                            sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true);`,
`                            session.pendingAmbiguousItem = null;
                            session.clarificationQueue.shift();
                            processNextClarification(chatId, \`Got it. Ambiguous addition cancelled. Moving on:\\n\`);`
);

// -------------------------------------------------------------------------------------
// SUBSTITUTION BLOCKS
// -------------------------------------------------------------------------------------

// Replacement 1: RESOLVING_SUBSTITUTION local match success
content = content.replace(
`                        session.state = "CONFIRMING";
                        session.pendingSubstitutionOptions = null;

                        const prefixMsg = \`Got it! Added '\${newItem.qty} x \${matchedOption.product_name}' to your order. ➕\${extraAddedPrefix}\\n\\n\`;
                        sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true, prefixMsg);`,
`                        session.pendingSubstitutionOptions = null;
                        session.clarificationQueue.shift();

                        const prefixMsg = \`Got it! Added '\${newItem.qty} x \${matchedOption.product_name}' to your order. ➕\${extraAddedPrefix}\`;
                        processNextClarification(chatId, prefixMsg);`
);

// Replacement 2: RESOLVING_SUBSTITUTION local fallback success (catch block)
content = content.replace(
`                          session.state = "CONFIRMING";
                          session.pendingSubstitutionOptions = null;

                          sendTelegramReply(chatId, \`Selected '\${matchedOption.product_name}' (\${matchedOption.unit}).\${extraAddedPrefix}\`);
                          sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true);`,
`                          session.pendingSubstitutionOptions = null;
                          session.clarificationQueue.shift();
                          
                          processNextClarification(chatId, \`Selected '\${matchedOption.product_name}' (\${matchedOption.unit}).\${extraAddedPrefix}\`);`
);

// Replacement 3: RESOLVING_SUBSTITUTION Gemini success
content = content.replace(
`                            session.state = "CONFIRMING";
                            session.pendingSubstitutionOptions = null;

                            setTimeout(() => {
                              let prefix = resolution.explanation ? \`\${resolution.explanation}\${extraAddedPrefix}\\n\\n\` : \`Got it! Added '\${newItem.qty} x \${newItem.product_name}' to your order. ➕\${extraAddedPrefix}\\n\\n\`;
                              sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true, prefix);
                            }, 1000);`,
`                            session.pendingSubstitutionOptions = null;
                            session.clarificationQueue.shift();

                            setTimeout(() => {
                              let prefix = resolution.explanation ? \`\${resolution.explanation}\${extraAddedPrefix}\` : \`Got it! Added '\${newItem.qty} x \${newItem.product_name}' to your order. ➕\${extraAddedPrefix}\`;
                              processNextClarification(chatId, prefix);
                            }, 1000);`
);

// Replacements for cancellations and errors in RESOLVING_SUBSTITUTION
content = content.replace(
`                        sendTelegramReply(chatId, \`Got it. Suggestion cancelled. Let's return to your order:\\n\`);
                        session.state = "CONFIRMING";
                        session.pendingSubstitutionOptions = null;
                        sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true);`,
`                        session.pendingSubstitutionOptions = null;
                        session.clarificationQueue.shift();
                        processNextClarification(chatId, \`Got it. Suggestion cancelled. Moving on:\\n\`);`
);

content = content.replace(
`                            sendTelegramReply(chatId, \`Sorry, something went wrong while matching your suggestion choice. Let's return to confirmation:\\n\`);
                            session.state = "CONFIRMING";
                            session.pendingSubstitutionOptions = null;
                            sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true);`,
`                            session.pendingSubstitutionOptions = null;
                            session.clarificationQueue.shift();
                            processNextClarification(chatId, \`Sorry, something went wrong while matching your suggestion choice. Moving on:\\n\`);`
);

content = content.replace(
`                            sendTelegramReply(chatId, \`Got it. Suggestion cancelled. Let's return to your order:\\n\`);
                            session.state = "CONFIRMING";
                            session.pendingSubstitutionOptions = null;
                            sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true);`,
`                            session.pendingSubstitutionOptions = null;
                            session.clarificationQueue.shift();
                            processNextClarification(chatId, \`Got it. Suggestion cancelled. Moving on:\\n\`);`
);

fs.writeFileSync(filePath, content);
console.log('Refactoring complete!');
