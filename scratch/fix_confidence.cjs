const fs = require('fs');
const filePath = 'telegram-gateway.js';
let content = fs.readFileSync(filePath, 'utf8');

// The replacement logic:
const newLogicAddition = `
                        // 1. Remove the unresolved placeholder from allItems (if it exists)
                        session.allItems = session.allItems.filter(item => 
                          !(item.original_text === session.pendingAmbiguousItem.original_text && (item.confidence < 100 || item.sku === "UNKNOWN"))
                        );

                        // 2. Add or merge the new item
                        const existing = session.allItems.find(item => item.sku === newItem.sku && item.sku !== "UNKNOWN");
                        if (existing) {
                          existing.qty += newItem.qty;
                        } else {
                          session.allItems.push(newItem);
                        }
`;

const newLogicSubstitution = `
                            // 1. Remove the unresolved placeholder from allItems (if it exists)
                            session.allItems = session.allItems.filter(item => 
                              !(item.original_text === session.pendingSubstitutionOriginalText && (item.confidence < 100 || item.sku === "UNKNOWN"))
                            );

                            // 2. Add or merge the new item
                            const existing = session.allItems.find(item => item.sku === newItem.sku && item.sku !== "UNKNOWN");
                            if (existing) {
                              existing.qty += newItem.qty;
                            } else {
                              session.allItems.push(newItem);
                            }
`;

const newLogicSubstitutionLocalFallback = `
                          // 1. Remove the unresolved placeholder from allItems (if it exists)
                          session.allItems = session.allItems.filter(item => 
                            !(item.original_text === session.pendingSubstitutionOriginalText && (item.confidence < 100 || item.sku === "UNKNOWN"))
                          );

                          // 2. Add or merge the new item
                          const existing = session.allItems.find(item => item.sku === newItem.sku && item.sku !== "UNKNOWN");
                          if (existing) {
                            existing.qty += newItem.qty;
                          } else {
                            session.allItems.push(newItem);
                          }
`;

// Helper to replace precisely:
function replaceBlock(searchString, replaceString) {
    if (content.includes(searchString)) {
        content = content.replace(searchString, replaceString);
    } else {
        console.error("COULD NOT FIND BLOCK TO REPLACE:\n", searchString);
    }
}

// 1. RESOLVING_ADDITION_FORMAT Local Match
replaceBlock(
`                        const existing = session.allItems.find(item => item.sku === newItem.sku && item.sku !== "UNKNOWN");
                        if (existing) {
                          existing.qty += newItem.qty;
                        } else {
                          session.allItems.push(newItem);
                        }`,
newLogicAddition.trim()
);

// 2. RESOLVING_ADDITION_FORMAT Gemini Match
replaceBlock(
`                            const existing = session.allItems.find(item => item.sku === newItem.sku && item.sku !== "UNKNOWN");
                            if (existing) {
                              existing.qty += newItem.qty;
                            } else {
                              session.allItems.push(newItem);
                            }`,
newLogicAddition.trim().replace(/^/gm, "    ") // indent slightly
);

// 3. RESOLVING_SUBSTITUTION Local Match (first-line)
replaceBlock(
`                        const existing = session.allItems.find(item => item.sku === newItem.sku && item.sku !== "UNKNOWN");
                        if (existing) {
                          existing.qty += newItem.qty;
                        } else {
                          session.allItems.push(newItem);
                        }`,
newLogicSubstitutionLocalFallback.trim()
);

// 4. RESOLVING_SUBSTITUTION Gemini Match
replaceBlock(
`                            const existing = session.allItems.find(item => item.sku === newItem.sku && item.sku !== "UNKNOWN");
                            if (existing) {
                              existing.qty += newItem.qty;
                            } else {
                              session.allItems.push(newItem);
                            }`,
newLogicSubstitution.trim()
);

// 5. RESOLVING_SUBSTITUTION Local Fallback Match
replaceBlock(
`                          const existing = session.allItems.find(item => item.sku === newItem.sku && item.sku !== "UNKNOWN");
                          if (existing) {
                            existing.qty += newItem.qty;
                          } else {
                            session.allItems.push(newItem);
                          }`,
newLogicSubstitutionLocalFallback.trim()
);


fs.writeFileSync(filePath, content);
console.log("Fixed confidence issues successfully.");
