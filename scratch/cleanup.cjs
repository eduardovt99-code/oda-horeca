const fs = require('fs');

const filePath = 'telegram-gateway.js';
let content = fs.readFileSync(filePath, 'utf8');

// 1. Fix missing 'continue;' in RESOLVING_ADDITION_FORMAT else block
content = content.replace(
`                          } else {
                            sendTelegramReply(chatId, \`I didn't catch which option you wanted. Please say '1' or '2', or type the format name (e.g. 'cans' or 'bottles').\\n\\nOptions:\\n\` +
                              session.pendingAmbiguousItem.options.map((opt, idx) => \`\${idx + 1}. \${opt.product_name} (\${opt.unit})\`).join("\\n"));
                          }`,
`                          } else {
                            sendTelegramReply(chatId, \`I didn't catch which option you wanted. Please say '1' or '2', or type the format name (e.g. 'cans' or 'bottles').\\n\\nOptions:\\n\` +
                              session.pendingAmbiguousItem.options.map((opt, idx) => \`\${idx + 1}. \${opt.product_name} (\${opt.unit})\`).join("\\n"));
                            continue;
                          }`
);

// 2. Fix missing 'continue;' in RESOLVING_SUBSTITUTION else block
content = content.replace(
`                          } else {
                            sendTelegramReply(chatId, \`I didn't catch which suggestion you wanted. Please select one of the suggestions or type 'cancel' to return.\\n\\nSuggestions:\\n\` +
                              session.pendingSubstitutionOptions.map((opt, idx) => \`\${idx + 1}. \${opt.product_name} (\${opt.unit || 'units'})\`).join("\\n"));
                          }`,
`                          } else {
                            sendTelegramReply(chatId, \`I didn't catch which suggestion you wanted. Please select one of the suggestions or type 'cancel' to return.\\n\\nSuggestions:\\n\` +
                              session.pendingSubstitutionOptions.map((opt, idx) => \`\${idx + 1}. \${opt.product_name} (\${opt.unit || 'units'})\`).join("\\n"));
                            continue;
                          }`
);

// 3. Remove the entire CLARIFYING / remainingAmbiguousItems block (lines ~1525 to 1668)
// I will use regex to remove everything from "const remaining = session.remainingAmbiguousItems;" 
// until just before "// --- 2. NEW ORDER PROCESSING & CONVERSATIONAL TRIGGERS ---"
content = content.replace(
  /const remaining = session\.remainingAmbiguousItems;[\s\S]*?(?=\/\/ --- 2\. NEW ORDER PROCESSING & CONVERSATIONAL TRIGGERS ---)/g,
  ""
);

// 4. Update processRawOrder fallback logic to use clarificationQueue instead of CLARIFYING state
const fallbackOld = `                  if (hasAmbiguity) {
                    // Save conversational chatbot session state with remaining low-confidence items and all initial items
                    activeSessions.set(chatId, {
                      state: "CLARIFYING",
                      senderName: sender,
                      rawInput: text,
                      remainingAmbiguousItems: lowConfidenceItems,
                      allItems: parseResult.parsed_payload.items
                    });

                    const firstItem = lowConfidenceItems[0];

                    // Send specialized confirmation question
                    setTimeout(() => {
                      if (firstItem.sku !== "UNKNOWN") {
                        sendTelegramReply(chatId, \`Thanks, \${sender}! ODA is processing your order. We noticed '\${firstItem.original_text}' but need to clarify: did you mean '\${firstItem.product_name}' (SKU: \${firstItem.sku})? Please reply 'yes' or specify your format.\`);
                      } else {
                        sendTelegramReply(chatId, \`Thanks, \${sender}! ODA is processing your order. We noticed '\${firstItem.original_text}' but could not match it to our catalog. Could you please specify which product you meant?\`);
                      }
                    }, 1000);
                  } else {`;

const fallbackNew = `                  if (hasAmbiguity) {
                    const clarifications = lowConfidenceItems.map(item => {
                      if (item.sku !== "UNKNOWN") {
                        return {
                          type: "ambiguous",
                          original_text: item.original_text,
                          qty: item.qty || 1,
                          options: [ { sku: item.sku, product_name: item.product_name, unit: item.unit || "units" } ],
                          explanation: \`Thanks, \${sender}! ODA is processing your order. We noticed '\${item.original_text}' but need to clarify: did you mean '\${item.product_name}'? Please reply 'yes' or specify your format.\`
                        };
                      } else {
                        return {
                          type: "unmatched",
                          original_text: item.original_text,
                          qty: item.qty || 1,
                          options: item.suggested_alternatives || [],
                          explanation: \`Thanks, \${sender}! ODA is processing your order. We noticed '\${item.original_text}' but could not match it to our catalog. Could you please specify which product you meant?\`
                        };
                      }
                    });

                    activeSessions.set(chatId, {
                      state: "PROCESSING_QUEUE",
                      senderName: sender,
                      rawInput: text,
                      clarificationQueue: clarifications,
                      allItems: parseResult.parsed_payload.items
                    });

                    setTimeout(() => {
                      processNextClarification(chatId);
                    }, 1000);
                  } else {`;

content = content.replace(fallbackOld, fallbackNew);

fs.writeFileSync(filePath, content);
console.log("Cleanup script executed successfully.");
