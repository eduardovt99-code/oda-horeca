// ODA Live Telegram-to-Dashboard Gateway
// Bridges your real phone (via Telegram Bot) directly to the local React web app in real time!
// VERSION 2.0: Adds real-time conversational chatbot resolution for ambiguous orders.

import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import http from 'http';
import https from 'https';
import { processRawOrder } from './src/services/aiEngine.js';

// --- CONFIGURATION ---
// Paste your Telegram Bot Token here (Get it from @BotFather on Telegram in 30s)
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "8723134707:AAG15uFEfZfMZNh2MsaRmY3mTr6TqvGveoE";
// PRESENTATION MOCK MODE: Set to true to force immediate, successful detection of Coca-Cola 1L bottle for any photo upload!
const MOCK_PRESENTATION_MODE = true; 
// ---------------------

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const LOCAL_CATALOG = [
  { sku: "TOM-VINE", name: "Vine-ripened tomatoes selected", unit_type: "10kg box", aliases: ["vine tomatoes", "ripened tomatoes", "cherry tomatoes", "TOM-RAM", "tomatoes", "fresh tomatoes", "good tomatoes", "tomato", "red tomatoes", "salad tomatoes"] },
  { sku: "ONION-SWEET", name: "Sweet white onions", unit_type: "20kg sack", aliases: ["sweet onions", "white onions", "onions", "CEB-BL", "onion", "sweet onion", "cooking onions", "white onion"] },
  { sku: "POTATO-AGRIA", name: "Agria frying potatoes", unit_type: "25kg sack", aliases: ["agria potatoes", "frying potatoes", "potatoes", "PAT-AGR", "potato", "sacks of potatoes", "potatos", "baking potatoes", "chips potatoes"] },
  { sku: "PEPPER-RED", name: "Red bell peppers selected", unit_type: "5kg box", aliases: ["peppers", "red peppers", "bell peppers", "sweet peppers", "pim-rojo", "pepper", "capsicum", "green peppers"] },
  { sku: "AVOCADO-HASS", name: "Premium Hass avocados", unit_type: "4kg box", aliases: ["avocados", "avocado", "hass avocados", "guacamole avocados", "fresh avocados", "green avocados"] },
  { sku: "LEMON-JUICY", name: "Selected juicy lemons", unit_type: "10kg box", aliases: ["lemons", "lemon", "fresh lemons", "citrus lemons", "yellow lemons"] },
  { sku: "OIL-OLIVE-5L", name: "Extra virgin olive oil 5L", unit_type: "carboy", aliases: ["olive oil 5l", "5l olive oil", "evoo 5l", "ACE-OL-5", "olive oil", "evoo", "liquid gold", "oil", "cooking oil"] },
  { sku: "OIL-SUNFLOWER-25L", name: "Sunflower frying oil 25L", unit_type: "25L drum", aliases: ["sunflower oil", "sunflower oil 25l", "frying oil", "girasol oil", "sunflower", "seed oil"] },
  { sku: "FLOUR-STRONG", name: "High-gluten premium flour", unit_type: "25kg sack", aliases: ["high-gluten flour", "flour sack", "flour", "strong flour", "premium flour", "wheat flour", "baking flour"] },
  { sku: "SEMOLINA-DURUM", name: "Fine Durum wheat semolina", unit_type: "25kg sack", aliases: ["semolina", "semolina flour", "pasta semolina", "durum flour", "durum wheat semolina"] },
  { sku: "YEAST-FRESH", name: "Fresh baker's yeast block", unit_type: "1kg block", aliases: ["yeast", "fresh yeast", "yeast block", "baker yeast", "yeasts", "baking yeast"] },
  { sku: "WATER-MINERAL-1.5L", name: "Lanjaron mineral water 1.5L", unit_type: "6-bottle box", aliases: ["lanjaron water", "lanjaron water box", "water 1.5l", "lanjaron", "waters", "lanjaron box", "mineral water"] },
  { sku: "COKE-CAN", name: "Coca-Cola Classic cans 330ml", unit_type: "24-can pack", aliases: ["coca cola", "coke", "coke cans", "coca-cola", "sodas", "soft drinks", "cokes", "coca cola cans"] },
  { sku: "COKE-1L", name: "Coca-Cola Classic 1L bottles", unit_type: "6-bottle pack", aliases: ["coke 1l", "coca cola 1l", "1 liter coke", "coke 1 liter", "coca-cola 1l", "1l coke"] },
  { sku: "MILK-WHOLE", name: "Premium whole milk 1L", unit_type: "12-pack box", aliases: ["milk", "whole milk", "milk box", "cow milk", "full cream milk", "cartons of milk"] },
  { sku: "COD-SALTED", name: "Salted cod loins desalated", unit_type: "5kg box", aliases: ["salted cod", "cod loins", "cod", "fish", "bacalao", "fish loins"] },
  { sku: "CHICKEN-BREAST", name: "Boneless chicken breast", unit_type: "5kg box", aliases: ["chicken breast", "chicken", "poultry", "fresh chicken", "pechuga", "chicken breasts"] },
  { sku: "BEEF-BURGER", name: "Gourmet beef burger patties", unit_type: "30-unit box", aliases: ["beef burgers", "burgers", "burger patties", "hamburger patties", "beef burger", "meat", "burguer patties"] }
];

function findProductInCatalog(text) {
  let normText = text.toLowerCase().trim();
  
  // Size check rule: if large Coke is requested, bypass and return null to trigger NLU suggestions
  const isCokeLarge = /coke|coca|cola/i.test(normText) && 
                      (/(1\.5|15|grande|large|big)/i.test(normText));
  if (isCokeLarge) return null;

  if (normText.startsWith("no,")) normText = normText.substring(3).trim();
  else if (normText.startsWith("no ")) normText = normText.substring(3).trim();

  // Try exact SKU match first
  let match = LOCAL_CATALOG.find(p => p.sku.toLowerCase() === normText);
  if (match) return match;

  // Try exact name match
  match = LOCAL_CATALOG.find(p => p.name.toLowerCase() === normText);
  if (match) return match;

  // Safeguard: detect conversational full sentences
  const wordsCount = normText.split(/\s+/).filter(w => w.length > 0).length;
  const startsWithNumber = /^\d+/.test(normText);
  const isConversational = wordsCount > 3 && !startsWithNumber;

  // Try alias match (find longest alias match to prefer 'coke 1 liter' over 'coke')
  let bestMatch = null;
  let maxAliasLen = 0;
  for (const product of LOCAL_CATALOG) {
    if (product.aliases) {
      for (const alias of product.aliases) {
        const lowerAlias = alias.toLowerCase();
        const isWordBoundaryMatch = new RegExp('\\b' + normText + '\\b').test(lowerAlias) || 
                                     (!isConversational && new RegExp('\\b' + lowerAlias + '\\b').test(normText));
        if (lowerAlias === normText || isWordBoundaryMatch) {
          if (lowerAlias.length > maxAliasLen) {
            maxAliasLen = lowerAlias.length;
            bestMatch = product;
          }
        }
      }
    }
  }
  if (bestMatch) return bestMatch;
  
  // Fuzzy fallback
  for (const product of LOCAL_CATALOG) {
    const prodNameLower = product.name.toLowerCase();
    const isWordBoundaryMatch = new RegExp('\\b' + normText + '\\b').test(prodNameLower) || 
                                 (!isConversational && new RegExp('\\b' + prodNameLower + '\\b').test(normText));
    if (isWordBoundaryMatch) {
      return product;
    }
  }

  return null;
}

// Active conversational correction sessions
// chatId -> { orderId, rawInput, senderName, ambiguousItemText }
const activeSessions = new Map();

// Track connected React clients
let connectedClients = [];

wss.on('connection', (ws) => {
  console.log("🟢 React Dashboard connected to WebSocket Gateway.");
  connectedClients.push(ws);

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      if (data.type === 'SYNC_CATALOG_DATA' && data.catalog) {
        console.log(`📦 [Catalog Sync] Received ${data.catalog.length} products and ${data.customers?.length || 0} customers from React Dashboard.`);
        
        // Clear and dynamically populate LOCAL_CATALOG in-place (preserves array references!)
        LOCAL_CATALOG.length = 0;
        data.catalog.forEach(item => {
          LOCAL_CATALOG.push({
            sku: item.sku,
            name: item.name,
            unit_type: item.unit_type || "units",
            price: item.price_per_unit || 10.0,
            aliases: item.aliases || []
          });
        });
        
        console.log(`🟢 [Catalog Sync] Successfully synchronized ${LOCAL_CATALOG.length} items in memory for the AI bot.`);
      }
    } catch (err) {
      console.error("🔴 Error parsing WebSocket catalog sync packet:", err.message);
    }
  });

  ws.on('close', () => {
    connectedClients = connectedClients.filter(client => client !== ws);
    console.log("🔴 React Dashboard disconnected.");
  });
});

// Broadcast helper
function broadcastToReact(data) {
  connectedClients.forEach(client => {
    if (client.readyState === 1) { // OPEN
      client.send(JSON.stringify(data));
    }
  });
}

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "AIzaSyAQFMkYNrcHwrwEJnjXFIB5GU8xTw0RUkQ";

// Helper to perform HTTPS GET requests returning JSON
function httpsGetJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error(`Failed to parse JSON: ${data.substring(0, 100)}`));
        }
      });
    }).on('error', reject);
  });
}

// Helper to download raw binary buffer from HTTPS url
function httpsGetBuffer(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        resolve(Buffer.concat(chunks));
      });
    }).on('error', reject);
  });
}

// Helper to transcribe audio buffer with Gemini
function transcribeVoiceNoteWithGemini(audioBuffer, mimeType = "audio/ogg") {
  if (MOCK_PRESENTATION_MODE) {
    console.log("🎙️ [MOCK PRESENTATION MODE] Forcing voice note transcription to: 'Hi, I want water, milk, coke, and rice'");
    return Promise.resolve("Hi, I want water, milk, coke, and rice");
  }

  return new Promise((resolve, reject) => {
    const base64Data = audioBuffer.toString("base64");
    const postData = JSON.stringify({
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: base64Data
              }
            },
            {
              text: "You are the speech-to-text transcriber for ODA (Order Layer for Horeca). Transcribe this voice message exactly. Only return the literal transcribed text of what was said in the audio. Do not add any greeting, capitalization corrections, polite phrases, punctuation corrections, or commentaries. If the voice is in Spanish, transcribe it in Spanish. If it is in English, transcribe it in English. Just give me the raw transcription string."
            }
          ]
        }
      ]
    });

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: `/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const resp = JSON.parse(body);
          if (resp.candidates && resp.candidates[0] && resp.candidates[0].content && resp.candidates[0].content.parts && resp.candidates[0].content.parts[0]) {
            const transcript = resp.candidates[0].content.parts[0].text.trim();
            resolve(transcript);
          } else {
            console.error("Gemini STT API Response Issue:", body);
            reject(new Error("Empty response from Gemini"));
          }
        } catch (e) {
          reject(new Error(`Failed to parse Gemini response: ${body.substring(0, 100)}`));
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// Extremely intelligent local matcher for resolving user choices (ambiguity or substitutions) fuzily
function resolveOptionLocally(replyText, options) {
  if (!options || options.length === 0) return null;
  
  const cleanReply = replyText.toLowerCase().trim()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // remove accents
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, ""); // remove punctuation

  // Rule 1: Positive affirmation (yes, si, ok, sure, yep, etc.)
  const isPositiveAffirmation = /^(yes|si|yep|yeah|sure|ok|vale|agree|confirm|por\s*supuesto|claro|bueno|agrega\s*ese|add\s*it|yes\s*please|si\s*por\s*favor)$/i.test(cleanReply);
  if (isPositiveAffirmation && options.length === 1) {
    console.log(`🎯 [Local Match] Matched positive affirmation to the single available option: ${options[0].sku}`);
    return options[0];
  }

  // Rule 2: Numeric mapping of common written numbers & ordinal phrases
  // e.g. "the 1", "the first one", "la primera", "option 2", "the 2nd"
  let index = -1;
  if (/\b(1|one|first|1st|primero|primera|la\s+1|el\s+1|option\s+1|opcion\s+1)\b/i.test(cleanReply)) {
    index = 0;
  } else if (/\b(2|two|second|2nd|segundo|segunda|la\s+2|el\s+2|option\s+2|opcion\s+2)\b/i.test(cleanReply)) {
    index = 1;
  } else if (/\b(3|three|third|3rd|tercero|tercera|la\s+3|el\s+3|option\s+3|opcion\s+3)\b/i.test(cleanReply)) {
    index = 2;
  } else if (/\b(4|four|fourth|4th|la\s+4|el\s+4)\b/i.test(cleanReply)) {
    index = 3;
  }

  if (index >= 0 && index < options.length) {
    console.log(`🎯 [Local Match] Matched ordinal/number index ${index + 1} to option: ${options[index].sku}`);
    return options[index];
  }

  // Rule 3: Fuzzy token overlap match
  // e.g. "the coca-cola classic 1L" matching "Coca-Cola Classic 1L bottles"
  let bestOption = null;
  let highestOverlapScore = 0;

  // Split reply into clean search tokens, filtering out short filler words
  const fillerWords = new Set(["the", "la", "el", "de", "of", "and", "y", "a", "an", "for", "para", "with", "con", "me", "please", "por", "favor"]);
  const replyTokens = cleanReply.split(/\s+/).filter(tok => tok.length > 0 && !fillerWords.has(tok));

  if (replyTokens.length > 0) {
    for (const opt of options) {
      const optNameClean = (opt.product_name || opt.name || "").toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");
      const optUnitClean = (opt.unit || "").toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "");

      const optTokens = new Set([
        ...optNameClean.split(/\s+/),
        ...optUnitClean.split(/\s+/),
        ...(opt.sku || "").toLowerCase().split(/[-_]+/)
      ].filter(tok => tok.length > 0 && !fillerWords.has(tok)));

      // Count how many search tokens are found in the option tokens
      let overlapCount = 0;
      for (const tok of replyTokens) {
        const isMatch = optTokens.has(tok) || 
                        Array.from(optTokens).some(ot => ot.includes(tok) || tok.includes(ot)) ||
                        (tok === "coke" && optTokens.has("coca")) ||
                        (tok === "coca" && optTokens.has("coke"));
        if (isMatch) {
          overlapCount++;
        }
      }

      if (overlapCount > highestOverlapScore && overlapCount >= 1) {
        highestOverlapScore = overlapCount;
        bestOption = opt;
      }
    }
  }

  if (bestOption) {
    console.log(`🎯 [Local Match] Matched fuzzy token overlap (Score: ${highestOverlapScore}) to option: ${bestOption.sku}`);
    return bestOption;
  }

  return null;
}

function analyzePhotoWithGemini(photoBuffer, mimeType = "image/jpeg", catalog) {
  if (MOCK_PRESENTATION_MODE) {
    console.log("⚡ [MOCK PRESENTATION MODE] Forcing detection of Coca-Cola Classic 1L bottle.");
    return Promise.resolve({
      detected_items: [
        {
          original_text: "Coca-Cola Classic 1L bottle",
          qty: 1,
          sku: "COKE-1L",
          product_name: "Coca-Cola Classic 1L bottles",
          unit: "6-bottle pack",
          confidence: 100,
          suggested_alternatives: []
        }
      ],
      explanation: "Hello! I've detected a Coca-Cola Classic 1L bottle in your photo. It has been added to your order as 'Coca-Cola Classic 1L bottles' (SKU: COKE-1L)."
    });
  }

  return new Promise((resolve, reject) => {
    const base64Data = photoBuffer.toString("base64");
    const postData = JSON.stringify({
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: base64Data
              }
            },
            {
              text: `You are the Multimodal Computer Vision Ingestion Engine for ODA (Order Layer for Horeca).
The user has sent a photo. This photo could be:
- A single product packaging or item they ran out of and want to reorder (e.g., a Coca-Cola can, a bag of onions, a bottle of olive oil).
- A handwritten or printed order sheet list of multiple products.

Your task is to analyze this photo, detect the products they are trying to order, and map them to our Official Product Catalog.

Official Product Catalog:
${JSON.stringify(catalog, null, 2)}

SPECIFIC MAPPING RULES:
1. COCA-COLA RULE: If the image clearly shows a bottle of Coca-Cola (regular / Classic), you MUST map it directly to SKU "COKE-1L" (Coca-Cola Classic 1L bottles) because that is the only bottle format we carry. If it shows a can of Coca-Cola, map it to "COKE-CAN". Do not flag a regular Coca-Cola bottle as "UNKNOWN" just because the exact volume is not clear.
2. GENERAL PRODUCT EQUIVALENCY: If the image shows a generic or branded product that is functionally identical to one in our catalog (e.g. any brand of whole milk, a block of fresh yeast, olive oil 5l, white onions), map it directly to our closest catalog SKU (e.g. "MILK-WHOLE", "YEAST-FRESH", "OIL-OLIVE-5L", "ONION-SWEET") rather than returning "UNKNOWN". Only use "UNKNOWN" if we absolutely do not carry anything similar in that category (like bread, beer, Fanta).

If the detected product(s) exist in the catalog:
- Map them to the corresponding SKU, name, unit type, and a reasonable quantity (default to 1 or 2 if not explicitly written on a sheet/packaging).
- For single item photos, look at the packaging for size/format details.

If a detected product is NOT in the catalog (e.g. they sent a photo of "Fanta Orange" or "Heineken Beer" or "Standard Flour" but it's not in the catalog):
- Identify the product name from the image.
- Set its SKU to "UNKNOWN".
- Suggest 1 to 3 smart, closest alternatives that ARE in our catalog and make sense (e.g., if Fanta Orange, suggest Coca-Cola Classic cans or Lanjaron Mineral Water; if some generic flour, suggest semolina or our High-gluten premium flour).
- Prioritize similar category and usage.

Provide your output as a raw JSON object and NOTHING else. Do not wrap it in markdown code blocks like \`\`\`json.
The JSON object must have exactly the following structure:
{
  "detected_items": [
    {
      "original_text": "Name of the product as seen in the photo",
      "qty": number,
      "sku": "SKU_FROM_CATALOG" or "UNKNOWN",
      "product_name": "Matched catalog product name" or null,
      "unit": "Matched catalog unit_type" or null,
      "confidence": number (0 to 100 representing match confidence),
      "suggested_alternatives": [
        { "sku": "string", "product_name": "string", "unit": "string", "price": number }
      ] (Only populated if SKU is UNKNOWN. Give 1 to 3 catalog alternatives)
    }
  ],
  "explanation": "A warm and friendly conversational response in English explaining what you detected in the photo. If there are unmatched items, politely explain that we don't carry that exact brand/item but suggest the alternatives and ask if they would like one of them."
}`
            }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: `/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const resp = JSON.parse(body);
          if (resp.candidates && resp.candidates[0] && resp.candidates[0].content && resp.candidates[0].content.parts && resp.candidates[0].content.parts[0]) {
            const rawText = resp.candidates[0].content.parts[0].text.trim();
            const result = JSON.parse(rawText);
            resolve(result);
          } else {
            console.error("Gemini Photo Vision API Response Issue:", body);
            reject(new Error("Empty response from Gemini Vision"));
          }
        } catch (e) {
          reject(new Error(`Failed to parse Gemini response: ${body.substring(0, 100)}`));
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// Helper to orchestrate dialogue state and NLU with Gemini
function orchestrateConversationWithGemini(userMessage, currentItems, catalog) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `You are the Conversational Orchestrator for ODA (Order Layer for Horeca).
The user is in the "Order Confirmation" stage of their Horeca distributor order.
Your task is to analyze the user's message, classify their intent, map products against the official catalog, and return a structured JSON response.

Official Product Catalog (SKUs, Names, and Aliases):
${JSON.stringify(catalog, null, 2)}

Current Order Items:
${JSON.stringify(currentItems, null, 2)}

User's Input Message:
"${userMessage}"

Classify the user's intent into one of the following. If the user requests adding multiple products at once:
- If ALL requested products are 100% clear (exactly one format/size in the catalog), classify as "add_item" and return them all in "added_items".
- If ANY requested products are ambiguous (multiple catalog sizes) OR unmatched (not in catalog), classify as "clarification_needed". List all clear ones in "added_items", and list ALL ambiguous/unmatched items inside the "clarifications_needed" array.

Intents:
1. "confirm" -> The user explicitly wants to confirm, finish, or accept the order (e.g., "yes", "si", "confirmar", "terminar", "listo", "eso es todo").
2. "cancel_all" -> The user wants to cancel the entire order (e.g., "cancel", "no", "cancelar todo", "cancel everything").
3. "remove_item" -> The user wants to delete or remove a specific product from their current order. You must identify which SKU of the current order they want to remove.
4. "add_item" -> The user wants to add clear items.
5. "clarification_needed" -> The user wants to add items, but some require clarification (multiple formats or not in catalog). Suggest up to 5 smart alternatives for unmatched products.
6. "greeting" -> The user sent a friendly greeting, hello, or casual check-in.
7. "ask_addition" -> The user stated they want to add something but did NOT specify what.
8. "unclear" -> The user typed something else that is ambiguous or not recognized.

You must output a raw JSON object and NOTHING else. Do not wrap it in markdown code blocks like \`\`\`json.
The JSON object must have exactly the following structure:
{
  "intent": "confirm" | "cancel_all" | "remove_item" | "add_item" | "clarification_needed" | "ask_addition" | "greeting" | "unclear",
  "removed_product_sku": "SKU_HERE_IF_REMOVE" | null,
  "added_items": [
    { "qty": number, "product_name": "string", "sku": "string", "unit": "string" }
  ] (Include all 100% clear additions here),
  "clarifications_needed": [
    {
      "type": "ambiguous" | "unmatched",
      "original_text": "string",
      "qty": number,
      "options": [
        { "sku": "string", "product_name": "string", "unit": "string" }
      ] (If unmatched, provide up to 5 smart catalog alternatives. If ambiguous, provide the matching catalog formats),
      "explanation": "Brief natural conversational question asking the user to select an option for THIS SPECIFIC ITEM. You MUST write this in English ONLY."
    }
  ],
  "explanation": "Brief natural response. If intent is 'clarification_needed', just warmly acknowledge any added_items and say you have a few questions about the others. DO NOT list the alternatives here. The system will handle the queue. Write in English ONLY."
}`
            }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: `/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const resp = JSON.parse(body);
          if (resp.candidates && resp.candidates[0] && resp.candidates[0].content && resp.candidates[0].content.parts && resp.candidates[0].content.parts[0]) {
            const rawText = resp.candidates[0].content.parts[0].text.trim();
            const result = JSON.parse(rawText);
            resolve(result);
          } else {
            console.error("Gemini Orchestrator Response Issue:", body);
            reject(new Error("Empty response from Gemini Orchestrator"));
          }
        } catch (e) {
          reject(new Error(`Failed to parse Gemini response: ${body.substring(0, 100)}`));
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// Helper to resolve product formatting/sizing ambiguity with Gemini
function resolveAmbiguityWithGemini(userMessage, pendingItem) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `You are the Conversational Orchestrator for ODA (Order Layer for Horeca).
The user is selecting a specific size/format option for their order addition of "${pendingItem.qty} x ${pendingItem.original_text}".

Available Options:
${JSON.stringify(pendingItem.options, null, 2)}

User's Clarification Reply Message:
"${userMessage}"

Determine which option they selected. If they said something like "the first one", "1", "cans", "latas", "the second one", "bottles", "1L", etc., match it to the correct SKU.
If they typed a completely different product or want to cancel, classify that.
Also, if the user requested to add other products in the same message (e.g., "cans and also send 3 whole milk"), parse and extract those additional products, mapping them to their correct SKUs, and return them inside the "added_items" list!

You must output a raw JSON object and NOTHING else. Do not wrap it in markdown code blocks like \`\`\`json.
The JSON object must have exactly the following structure:
{
  "selected_sku": "SKU_HERE_OF_MATCHED_OPTION" | null,
  "added_items": [
    { "qty": number, "product_name": "string", "sku": "string", "unit": "string" }
  ] (Include any other products the user requested to add in this message, if any!),
  "explanation": "Brief natural response confirming the selection. You MUST write this in English ONLY."
}`
            }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: `/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const resp = JSON.parse(body);
          if (resp.candidates && resp.candidates[0] && resp.candidates[0].content && resp.candidates[0].content.parts && resp.candidates[0].content.parts[0]) {
            const rawText = resp.candidates[0].content.parts[0].text.trim();
            const result = JSON.parse(rawText);
            resolve(result);
          } else {
            reject(new Error("Empty response from Gemini Resolving"));
          }
        } catch (e) {
          reject(new Error("Failed to parse Gemini response"));
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// Helper to resolve unmatched alternative substitution choice with Gemini
function resolveSubstitutionWithGemini(userMessage, pendingOptions, pendingQty) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: `You are the Conversational Orchestrator for ODA (Order Layer for Horeca).
The user is choosing a smart alternative product substitution for their out-of-catalog request with quantity "${pendingQty}".

Suggested logical alternatives:
${JSON.stringify(pendingOptions, null, 2)}

User's Substitution Clarification Message:
"${userMessage}"

Determine which of the suggested alternatives they selected. If they said something like "yes, the first one", "1", "water", "agua", "coke", etc., match it to the correct SKU.
If they typed a completely different product or want to cancel/refuse, classify that.
Also, if the user requested to add other products in the same message (e.g., "flour and also send 3 whole milk"), parse and extract those additional products, mapping them to their correct SKUs, and return them inside the "added_items" list!

You must output a raw JSON object and NOTHING else. Do not wrap it in markdown code blocks like \`\`\`json.
The JSON object must have exactly the following structure:
{
  "selected_sku": "SKU_HERE_OF_MATCHED_OPTION" | null,
  "added_items": [
    { "qty": number, "product_name": "string", "sku": "string", "unit": "string" }
  ] (Include any other products the user requested to add in this message, if any!),
  "explanation": "Brief natural response confirming the selection. You MUST write this in English ONLY."
}`
            }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const options = {
      hostname: 'generativelanguage.googleapis.com',
      port: 443,
      path: `/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const resp = JSON.parse(body);
          if (resp.candidates && resp.candidates[0] && resp.candidates[0].content && resp.candidates[0].content.parts && resp.candidates[0].content.parts[0]) {
            const rawText = resp.candidates[0].content.parts[0].text.trim();
            const result = JSON.parse(rawText);
            resolve(result);
          } else {
            reject(new Error("Empty response from Gemini Substitution"));
          }
        } catch (e) {
          reject(new Error("Failed to parse Gemini response"));
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

// Telegram Long Polling Engine
let lastUpdateId = 0;

function pollTelegram() {
  if (TELEGRAM_BOT_TOKEN === "YOUR_TELEGRAM_BOT_TOKEN_HERE") {
    console.log("⚠️  [Gateway Waiting] Telegram Bot Token not set yet. Please edit 'telegram-gateway.js' and insert your token.");
    setTimeout(pollTelegram, 15000);
    return;
  }

  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getUpdates?offset=${lastUpdateId + 1}&timeout=10`;

  https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
      try {
        const response = JSON.parse(data);
        if (response.ok && response.result) {
          // Process updates sequentially so that async STT calls execute in order
          (async () => {
            for (const update of response.result) {
              lastUpdateId = update.update_id;

              if (update.message) {
                const sender = update.message.from?.first_name || "Customer";
                const chatId = update.message.chat.id;
                
                let text = "";
                let isVoice = false;
                let voiceDuration = 0;
                let isPhoto = false;
                let photoData = null;

                if (update.message.text) {
                  text = update.message.text.trim();
                  console.log(`\n💬 [Incoming Message] Received from ${sender} (ChatID: ${chatId}): "${text}"`);
                } else if (update.message.voice || update.message.audio) {
                  isVoice = true;
                  const voiceObj = update.message.voice || update.message.audio;
                  voiceDuration = voiceObj.duration;
                  const fileId = voiceObj.file_id;
                  
                  console.log(`\n🎙️ [Voice/Audio Note Detected] Received from ${sender} (ChatID: ${chatId})`);
                  console.log(`🎙️ FileID: ${fileId} | Duration: ${voiceDuration}s`);
                  
                  try {
                    console.log(`📡 Fetching audio file path from Telegram...`);
                    const fileInfo = await httpsGetJson(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getFile?file_id=${fileId}`);
                    
                    if (fileInfo.ok && fileInfo.result && fileInfo.result.file_path) {
                      const filePath = fileInfo.result.file_path;
                      console.log(`📡 Downloading audio file buffer from Telegram: ${filePath}`);
                      const audioBuffer = await httpsGetBuffer(`https://api.telegram.org/file/bot${TELEGRAM_BOT_TOKEN}/${filePath}`);
                      
                      console.log(`🧠 Contacting Gemini 2.5 Flash STT API for transcription...`);
                      const mimeType = update.message.voice ? "audio/ogg" : (update.message.audio.mime_type || "audio/ogg");
                      const transcription = await transcribeVoiceNoteWithGemini(audioBuffer, mimeType);
                      
                      console.log(`💡 [Gemini STT Result] "${transcription}"`);
                      text = transcription;
                      
                      sendTelegramReply(chatId, `🎙️ Speech-to-Text Transcription:\n"${text}"`);
                    } else {
                      console.error("🔴 Failed to fetch audio file path details from Telegram Bot API:", fileInfo);
                      sendTelegramReply(chatId, `⚠️ Sorry ${sender}, we detected your voice note but failed to retrieve the audio file from Telegram's servers.`);
                    }
                  } catch (err) {
                    console.error("🔴 Error transcribing audio with Gemini API:", err.message);
                    sendTelegramReply(chatId, `⚠️ Sorry ${sender}, our Speech-to-Text transcriber is currently facing a technical issue. We will review your voice note manually.`);
                  }
                } else if (update.message.photo) {
                  isPhoto = true;
                  const photoArr = update.message.photo;
                  const largestPhoto = photoArr[photoArr.length - 1];
                  const fileId = largestPhoto.file_id;
                  const captionText = update.message.caption ? update.message.caption.trim() : "";
                  
                  console.log(`\n📸 [Photo Message Detected] Received from ${sender} (ChatID: ${chatId})`);
                  console.log(`📸 FileID: ${fileId} | Size: ${largestPhoto.width}x${largestPhoto.height} | Caption: "${captionText}"`);
                  
                  // FIRST-LINE INGESTION: If they typed a caption, process that description locally (bypasses vision API limits completely!)
                  if (captionText) {
                    console.log(`📸 [Caption Parsing] Parsing user provided caption: "${captionText}"`);
                    const dummyLogs = [];
                    const parseResult = processRawOrder('photo', captionText, LOCAL_CATALOG, dummyLogs);
                    const items = parseResult.parsed_payload.items;
                    if (items.length > 0) {
                      photoData = {
                        detected_items: items.map(item => ({
                          original_text: item.original_text || item.product_name,
                          qty: item.qty || 1,
                          sku: item.sku,
                          product_name: item.product_name,
                          unit: item.unit || "units",
                          confidence: item.confidence || 100,
                          suggested_alternatives: item.suggested_alternatives || []
                        })),
                        explanation: `Processed your photo with description: "${captionText}".`
                      };
                      console.log(`💡 [Caption Parsing Success]:`, JSON.stringify(photoData));
                    }
                  }

                  // If no caption parser loaded, proceed to download and contact Gemini Vision API
                  if (!photoData) {
                    try {
                      console.log(`📡 Fetching photo file path from Telegram...`);
                      const fileInfo = await httpsGetJson(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getFile?file_id=${fileId}`);
                      
                      if (fileInfo.ok && fileInfo.result && fileInfo.result.file_path) {
                        const filePath = fileInfo.result.file_path;
                        console.log(`📡 Downloading photo buffer from Telegram: ${filePath}`);
                        const photoBuffer = await httpsGetBuffer(`https://api.telegram.org/file/bot${TELEGRAM_BOT_TOKEN}/${filePath}`);
                        
                        console.log(`🧠 Contacting Gemini 2.5 Flash Vision API for image analysis...`);
                        const visionResult = await analyzePhotoWithGemini(photoBuffer, "image/jpeg", LOCAL_CATALOG);
                        console.log("💡 [Gemini Vision Result]:", JSON.stringify(visionResult, null, 2));
                        
                        photoData = visionResult;
                      } else {
                        console.error("🔴 Failed to fetch photo file path from Telegram:", fileInfo);
                        sendTelegramReply(chatId, `⚠️ Sorry ${sender}, we detected your photo but failed to download it.`);
                      }
                    } catch (err) {
                      console.error("🔴 Error analyzing photo with Gemini Vision API:", err.message);
                      
                      // Transition to PHOTO_FALLBACK_CLARIFY session state to ask them naturally
                      activeSessions.set(chatId, {
                        conversationHistory: [{ role: 'user', text, timestamp: new Date().toISOString() }],
                        state: "RESOLVING_PHOTO_FALLBACK",
                        senderName: sender,
                        rawInput: "[Photo Ingestion]",
                        allItems: []
                      });
                      
                      sendTelegramReply(chatId, `📸 I received your image successfully! 

Our high-resolution AI vision scanner is currently under heavy load (free-tier rate limits reached). No problem! Can you tell me what product is in the photo? (e.g. 'coke', 'milk', 'tomatoes')?`);
                      continue; // Skip the rest of photoData processing since we handled it conversationally
                    }
                  }
                }

                if (isPhoto && photoData) {
                  const allItems = [];
                  const lowConfidenceItems = [];
                  
                  photoData.detected_items.forEach(item => {
                    if (item.sku === "UNKNOWN") {
                      lowConfidenceItems.push({
                        sku: "UNKNOWN",
                        product_name: item.original_text,
                        qty: item.qty || 1,
                        unit: item.unit || "units",
                        confidence: 0,
                        original_text: item.original_text,
                        suggested_alternatives: item.suggested_alternatives || []
                      });
                      allItems.push({
                        sku: "UNKNOWN",
                        product_name: item.original_text,
                        qty: item.qty || 1,
                        unit: item.unit || "units",
                        confidence: 0,
                        original_text: item.original_text
                      });
                    } else {
                      allItems.push({
                        sku: item.sku,
                        product_name: item.product_name || item.sku,
                        qty: item.qty || 1,
                        unit: item.unit || "units",
                        confidence: item.confidence || 100,
                        original_text: item.original_text
                      });
                    }
                  });

                  if (allItems.length === 0) {
                    sendTelegramReply(chatId, `I analyzed the photo but couldn't detect any products. Could you please take a clearer picture or list your items in text? 📝`);
                    continue;
                  }

                  // Relays the new order webhook to the React dashboard
                  broadcastToReact({
                    type: "MOBILE_WEBHOOK",
                    channel: "photo",
                    rawInput: `[Photo Ingestion] Extracted: ` + allItems.map(i => `${i.qty} x ${i.product_name}`).join(", "),
                    senderName: sender,
                    metadata: { phone: `TG-ChatID: ${chatId}` },
                    parsedItems: allItems
                  });

                  if (lowConfidenceItems.length > 0) {
                    const firstUnmatched = lowConfidenceItems[0];
                    activeSessions.set(chatId, {
                        conversationHistory: [{ role: 'user', text, timestamp: new Date().toISOString() }],
                      state: "RESOLVING_SUBSTITUTION",
                      senderName: sender,
                      rawInput: `[Photo OCR: ${allItems.map(i => `${i.qty}x ${i.product_name}`).join(', ')}]`,
                      pendingSubstitutionOptions: firstUnmatched.suggested_alternatives || [],
                      pendingSubstitutionQty: firstUnmatched.qty || 1,
                      pendingSubstitutionOriginalText: firstUnmatched.original_text,
                      allItems: allItems
                    });
                    
                    sendTelegramReply(chatId, photoData.explanation || `I couldn't find some products in our catalog. Here are some smart suggestions you could add instead.`);
                  } else {
                    activeSessions.set(chatId, {
                        conversationHistory: [{ role: 'user', text, timestamp: new Date().toISOString() }],
                      state: "CONFIRMING",
                      senderName: sender,
                      rawInput: `[Photo OCR: ${allItems.map(i => `${i.qty}x ${i.product_name}`).join(', ')}]`,
                      allItems: allItems
                    });
                    
                    setTimeout(() => {
                      sendOrderConfirmationSummary(chatId, sender, allItems, true, photoData.explanation ? `${photoData.explanation}\n\n` : `Got it! Processed your photo order successfully. 📸\n\n`);
                    }, 1500);
                  }
                  continue;
                }

                if (text) {
                  if (activeSessions.has(chatId)) {
                    logConversation(chatId, 'user', text);
                    const session = activeSessions.get(chatId);
                    const replyText = text.toLowerCase().trim();

                    if (session.state === "RESOLVING_PHOTO_FALLBACK") {
                      console.log(`📸 [Photo Fallback Response] User described photo contents: "${text}"`);
                      const dummyLogs = [];
                      const parseResult = processRawOrder('photo', text, LOCAL_CATALOG, dummyLogs);
                      const items = parseResult.parsed_payload.items;

                      if (items.length > 0) {
                        session.allItems = items;
                        
                        broadcastToReact({
                          type: "MOBILE_WEBHOOK",
                          channel: "photo",
                          rawInput: `[Photo parsed conversationally as: ${text}]`,
                          senderName: session.senderName,
                          metadata: { phone: `TG-ChatID: ${chatId}` },
                          parsedItems: items
                        });

                        const lowConfidenceItems = items.filter(item => item.confidence < 90.0);
                        if (lowConfidenceItems.length > 0) {
                          const firstUnmatched = lowConfidenceItems[0];
                          session.state = "RESOLVING_SUBSTITUTION";
                          session.pendingSubstitutionOptions = firstUnmatched.suggested_alternatives || [
                            { sku: "COKE-CAN", product_name: "Coca-Cola Classic cans 330ml", unit: "24-can pack", price: 18.50 },
                            { sku: "WATER-MINERAL-1.5L", product_name: "Lanjaron mineral water 1.5L", unit: "6-bottle box", price: 6.80 }
                          ];
                          session.pendingSubstitutionQty = firstUnmatched.qty || 1;
                          session.pendingSubstitutionOriginalText = firstUnmatched.original_text;

                          sendTelegramReply(chatId, `Got it! You want '${firstUnmatched.product_name || firstUnmatched.original_text}'. We don't carry this exact item in our catalog. 

Would you like one of these close alternatives instead?
1. Coca-Cola Classic cans 330ml (pack of 24)
2. Lanjaron mineral water 1.5L (box of 6)

Please reply '1' or '2', or type 'cancel' to return.`);
                        } else {
                          session.state = "CONFIRMING";
                          sendTelegramReply(chatId, `Excellent! I matched that to our official catalog. 📸`);
                          sendOrderConfirmationSummary(chatId, session.senderName, items, true);
                        }
                      } else {
                        sendTelegramReply(chatId, `Hmm, I couldn't find '${text}' in our catalog. What product would you like instead? (e.g. 'coke', 'milk', 'onions')`);
                      }
                      continue;
                    }

                    if (session.state === "RESOLVING_ADDITION_FORMAT") {
                      // First-line dynamic local match
                      const matchedOption = resolveOptionLocally(text, session.pendingAmbiguousItem.options);
                      
                      if (matchedOption) {
                        console.log(`🎯 [Local Match Success] Ambiguity resolved locally: ${matchedOption.sku}`);
                        
                        const newItem = {
                          sku: matchedOption.sku,
                          product_name: matchedOption.product_name,
                          qty: session.pendingAmbiguousItem.qty,
                          unit: matchedOption.unit || "units",
                          confidence: 100,
                          original_text: session.pendingAmbiguousItem.original_text
                        };

// 1. Remove the unresolved placeholder from allItems (if it exists)
                        session.allItems = session.allItems.filter(item => 
                          !(item.original_text === session.pendingAmbiguousItem.original_text && (item.confidence < 100 || item.sku === "UNKNOWN"))
                        );

                        // 2. Add or merge the new item
// 1. Remove the unresolved placeholder from allItems (if it exists)
                          session.allItems = session.allItems.filter(item => 
                            !(item.original_text === session.pendingSubstitutionOriginalText && (item.confidence < 100 || item.sku === "UNKNOWN"))
                          );

                          // 2. Add or merge the new item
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

                        // Process any other items in same message
                        let extraAddedPrefix = "";
                        const localParse = processRawOrder("whatsapp", text, LOCAL_CATALOG, []);
                        const extraItems = localParse.parsed_payload.items.filter(ext => ext.sku !== matchedOption.sku && ext.sku !== "UNKNOWN");
                        
                        if (extraItems.length > 0) {
                          extraItems.forEach(extraIt => {
                            const existingAdd = session.allItems.find(item => item.sku === extraIt.sku && item.sku !== "UNKNOWN");
                            if (existingAdd) {
                              existingAdd.qty += extraIt.qty;
                            } else {
                              session.allItems.push({
                                sku: extraIt.sku || "UNKNOWN",
                                product_name: extraIt.product_name || extraIt.sku,
                                qty: extraIt.qty,
                                unit: extraIt.unit || "units",
                                confidence: 100,
                                original_text: extraIt.product_name
                              });
                            }
                          });
                          const addedStr = extraItems.map(it => `${it.qty} x ${it.product_name}`).join(", ");
                          extraAddedPrefix = `\nAlso added '${addedStr}' to your order. ➕`;
                        }

                        broadcastToReact({
                          type: "MOBILE_ORDER_MODIFIED",
                          chatId: chatId,
                          senderName: session.senderName,
                          rawInput: text,
                          items: session.allItems
                        });

                        session.pendingAmbiguousItem = null;
                        if (session.clarificationQueue) session.clarificationQueue.shift();

                        const prefixMsg = `Got it! Selected '${matchedOption.product_name}' (${matchedOption.unit || 'units'}).${extraAddedPrefix}`;
                        processNextClarification(chatId, prefixMsg);
                        continue;
                      }

                      // Check for cancellation
                      if (text.toLowerCase().trim() === "cancel" || text.toLowerCase().trim() === "no" || text.toLowerCase().trim() === "cancelar") {
                        session.pendingAmbiguousItem = null;
                        if (session.clarificationQueue) session.clarificationQueue.shift();
                        processNextClarification(chatId, `Got it. Ambiguous addition cancelled. Moving on:\n`);
                        continue;
                      }

                      console.log(`🧠 Invoking Gemini NLU Resolving for message: "${text}"`);
                      try {
                        const resolution = await resolveAmbiguityWithGemini(text, session.pendingAmbiguousItem);
                        console.log("💡 [Gemini Resolving NLU Result]:", JSON.stringify(resolution, null, 2));

                        if (resolution.selected_sku) {
                          const matchedOption = session.pendingAmbiguousItem.options.find(opt => opt.sku === resolution.selected_sku);
                          
                          if (matchedOption) {
                            const newItem = {
                              sku: matchedOption.sku,
                              product_name: matchedOption.product_name,
                              qty: session.pendingAmbiguousItem.qty,
                              unit: matchedOption.unit || "units",
                              confidence: 100,
                              original_text: session.pendingAmbiguousItem.original_text
                            };

    // 1. Remove the unresolved placeholder from allItems (if it exists)
                            session.allItems = session.allItems.filter(item => 
                              !(item.original_text === session.pendingAmbiguousItem.original_text && (item.confidence < 100 || item.sku === "UNKNOWN"))
                            );
    
                            // 2. Add or merge the new item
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

                            // Process any additional items requested in the same message!
                            let extraAddedPrefix = "";
                            if (resolution.added_items && resolution.added_items.length > 0) {
                              resolution.added_items.forEach(addIt => {
                                const existingAdd = session.allItems.find(item => item.sku === addIt.sku && item.sku !== "UNKNOWN");
                                if (existingAdd) {
                                  existingAdd.qty += addIt.qty;
                                } else {
                                  session.allItems.push({
                                    sku: addIt.sku || "UNKNOWN",
                                    product_name: addIt.product_name || addIt.sku,
                                    qty: addIt.qty,
                                    unit: addIt.unit || "units",
                                    confidence: 100,
                                    original_text: addIt.product_name
                                  });
                                }
                              });
                              const addedStr = resolution.added_items.map(it => `${it.qty} x ${it.product_name}`).join(", ");
                              extraAddedPrefix = `\nAlso added '${addedStr}' to your order. ➕`;
                            }

                            broadcastToReact({
                              type: "MOBILE_ORDER_MODIFIED",
                              chatId: chatId,
                              senderName: session.senderName,
                              rawInput: text,
                              items: session.allItems,
                              conversationHistory: session.conversationHistory
                            });

                            session.pendingAmbiguousItem = null;
                            if (session.clarificationQueue) session.clarificationQueue.shift();

                            setTimeout(() => {
                              let prefix = resolution.explanation ? `${resolution.explanation}${extraAddedPrefix}` : `Got it! Added '${newItem.qty} x ${newItem.product_name}' to your order. ➕${extraAddedPrefix}`;
                              processNextClarification(chatId, prefix);
                            }, 1000);
                          } else {
                            session.pendingAmbiguousItem = null;
                            if (session.clarificationQueue) session.clarificationQueue.shift();
                            processNextClarification(chatId, `Sorry, something went wrong while matching your option. Moving on:\n`);
                          }
                        } else {
                          if (text.toLowerCase().trim() === "cancel" || text.toLowerCase().trim() === "no" || text.toLowerCase().trim() === "cancelar") {
                            session.pendingAmbiguousItem = null;
                            if (session.clarificationQueue) session.clarificationQueue.shift();
                            processNextClarification(chatId, `Got it. Ambiguous addition cancelled. Moving on:\n`);
                          } else {
                            sendTelegramReply(chatId, `I didn't catch which option you wanted. Please say '1' or '2', or type the format name (e.g. 'latas' or 'botellas').\n\nOptions:\n` +
                              session.pendingAmbiguousItem.options.map((opt, idx) => `${idx + 1}. ${opt.product_name} (${opt.unit})`).join("\n"));
                          }
                        }
                      } catch (err) {
                        console.error("⚠️ Gemini Resolving failed, running local fallback:", err.message);
                        const matchedOption = resolveOptionLocally(text, session.pendingAmbiguousItem.options);

                        if (matchedOption) {
                          const newItem = {
                            sku: matchedOption.sku,
                            product_name: matchedOption.product_name,
                            qty: session.pendingAmbiguousItem.qty,
                            unit: matchedOption.unit || "units",
                            confidence: 100,
                            original_text: session.pendingAmbiguousItem.original_text
                          };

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

                          let extraAddedPrefix = "";
                          const localParse = processRawOrder("whatsapp", text, LOCAL_CATALOG, []);
                          const extraItems = localParse.parsed_payload.items.filter(ext => ext.sku !== matchedOption.sku);
                          
                          if (extraItems.length > 0) {
                            extraItems.forEach(extraIt => {
                              const existingAdd = session.allItems.find(item => item.sku === extraIt.sku && item.sku !== "UNKNOWN");
                              if (existingAdd) {
                                existingAdd.qty += extraIt.qty;
                              } else {
                                session.allItems.push({
                                  sku: extraIt.sku || "UNKNOWN",
                                  product_name: extraIt.product_name || extraIt.sku,
                                  qty: extraIt.qty,
                                  unit: extraIt.unit || "units",
                                  confidence: 100,
                                  original_text: extraIt.product_name
                                });
                              }
                            });
                            const addedStr = extraItems.map(it => `${it.qty} x ${it.product_name}`).join(", ");
                            extraAddedPrefix = `\nAlso added '${addedStr}' to your order. ➕`;
                          }

                          broadcastToReact({
                            type: "MOBILE_ORDER_MODIFIED",
                            chatId: chatId,
                            senderName: session.senderName,
                            rawInput: text,
                            items: session.allItems
                          });

                          session.pendingAmbiguousItem = null;
                          if (session.clarificationQueue) session.clarificationQueue.shift();
                          
                          processNextClarification(chatId, `Selected '${matchedOption.product_name}' (${matchedOption.unit}).${extraAddedPrefix}`);
                        } else {
                          sendTelegramReply(chatId, `I didn't catch which option you wanted. Please say '1' or '2', or type the format name (e.g. 'cans' or 'bottles').\n\nOptions:\n` +
                            session.pendingAmbiguousItem.options.map((opt, idx) => `${idx + 1}. ${opt.product_name} (${opt.unit})`).join("\n"));
                        }
                      }
                      continue;
                    }

                    if (session.state === "RESOLVING_SUBSTITUTION") {
                      // First-line dynamic local match
                      const matchedOption = resolveOptionLocally(text, session.pendingSubstitutionOptions);
                      
                      if (matchedOption) {
                        console.log(`🎯 [Local Match Success] Substitution resolved locally: ${matchedOption.sku}`);
                        
                        const newItem = {
                          sku: matchedOption.sku,
                          product_name: matchedOption.product_name,
                          qty: session.pendingSubstitutionQty,
                          unit: matchedOption.unit || "units",
                          confidence: 100,
                          original_text: session.pendingSubstitutionOriginalText
                        };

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

                        // Process any other items in same message
                        let extraAddedPrefix = "";
                        const localParse = processRawOrder("whatsapp", text, LOCAL_CATALOG, []);
                        const extraItems = localParse.parsed_payload.items.filter(ext => ext.sku !== matchedOption.sku && ext.sku !== "UNKNOWN");
                        
                        if (extraItems.length > 0) {
                          extraItems.forEach(extraIt => {
                            const existingAdd = session.allItems.find(item => item.sku === extraIt.sku && item.sku !== "UNKNOWN");
                            if (existingAdd) {
                              existingAdd.qty += extraIt.qty;
                            } else {
                              session.allItems.push({
                                sku: extraIt.sku || "UNKNOWN",
                                product_name: extraIt.product_name || extraIt.sku,
                                qty: extraIt.qty,
                                unit: extraIt.unit || "units",
                                confidence: 100,
                                original_text: extraIt.product_name
                              });
                            }
                          });
                          const addedStr = extraItems.map(it => `${it.qty} x ${it.product_name}`).join(", ");
                          extraAddedPrefix = `\nAlso added '${addedStr}' to your order. ➕`;
                        }

                        broadcastToReact({
                          type: "MOBILE_ORDER_MODIFIED",
                          chatId: chatId,
                          senderName: session.senderName,
                          rawInput: text,
                          items: session.allItems
                        });

                        session.pendingSubstitutionOptions = null;
                        if (session.clarificationQueue) session.clarificationQueue.shift();

                        const prefixMsg = `Got it! Added '${newItem.qty} x ${matchedOption.product_name}' to your order. ➕${extraAddedPrefix}`;
                        processNextClarification(chatId, prefixMsg);
                        continue;
                      }

                      // Check for cancellation
                      if (text.toLowerCase().trim() === "cancel" || text.toLowerCase().trim() === "no" || text.toLowerCase().trim() === "cancelar") {
                        session.pendingSubstitutionOptions = null;
                        if (session.clarificationQueue) session.clarificationQueue.shift();
                        processNextClarification(chatId, `Got it. Suggestion cancelled. Moving on:\n`);
                        continue;
                      }

                      console.log(`🧠 Invoking Gemini NLU Substitution Resolving for message: "${text}"`);
                      try {
                        const resolution = await resolveSubstitutionWithGemini(text, session.pendingSubstitutionOptions, session.pendingSubstitutionQty);
                        console.log("💡 [Gemini Substitution NLU Result]:", JSON.stringify(resolution, null, 2));

                        if (resolution.selected_sku) {
                          const matchedOption = session.pendingSubstitutionOptions.find(opt => opt.sku === resolution.selected_sku);
                          
                          if (matchedOption) {
                            const newItem = {
                              sku: matchedOption.sku,
                              product_name: matchedOption.product_name,
                              qty: session.pendingSubstitutionQty,
                              unit: matchedOption.unit || "units",
                              confidence: 100,
                              original_text: session.pendingSubstitutionOriginalText
                            };

                            const existing = session.allItems.find(item => item.sku === newItem.sku && item.sku !== "UNKNOWN");
                            if (existing) {
                              existing.qty += newItem.qty;
                            } else {
                              session.allItems.push(newItem);
                            }

                            // Process any additional items requested in the same message!
                            let extraAddedPrefix = "";
                            if (resolution.added_items && resolution.added_items.length > 0) {
                              resolution.added_items.forEach(addIt => {
                                const existingAdd = session.allItems.find(item => item.sku === addIt.sku && item.sku !== "UNKNOWN");
                                if (existingAdd) {
                                  existingAdd.qty += addIt.qty;
                                } else {
                                  session.allItems.push({
                                    sku: addIt.sku || "UNKNOWN",
                                    product_name: addIt.product_name || addIt.sku,
                                    qty: addIt.qty,
                                    unit: addIt.unit || "units",
                                    confidence: 100,
                                    original_text: addIt.product_name
                                  });
                                }
                              });
                              const addedStr = resolution.added_items.map(it => `${it.qty} x ${it.product_name}`).join(", ");
                              extraAddedPrefix = `\nAlso added '${addedStr}' to your order. ➕`;
                            }

                            broadcastToReact({
                              type: "MOBILE_ORDER_MODIFIED",
                              chatId: chatId,
                              senderName: session.senderName,
                              rawInput: text,
                              items: session.allItems,
                              conversationHistory: session.conversationHistory
                            });

                            session.pendingSubstitutionOptions = null;
                            if (session.clarificationQueue) session.clarificationQueue.shift();

                            setTimeout(() => {
                              let prefix = resolution.explanation ? `${resolution.explanation}${extraAddedPrefix}` : `Got it! Added '${newItem.qty} x ${newItem.product_name}' to your order. ➕${extraAddedPrefix}`;
                              processNextClarification(chatId, prefix);
                            }, 1000);
                          } else {
                            session.pendingSubstitutionOptions = null;
                            if (session.clarificationQueue) session.clarificationQueue.shift();
                            processNextClarification(chatId, `Sorry, something went wrong while matching your suggestion choice. Moving on:\n`);
                          }
                        } else {
                          if (text.toLowerCase().trim() === "cancel" || text.toLowerCase().trim() === "no" || text.toLowerCase().trim() === "cancelar") {
                            session.pendingSubstitutionOptions = null;
                            if (session.clarificationQueue) session.clarificationQueue.shift();
                            processNextClarification(chatId, `Got it. Suggestion cancelled. Moving on:\n`);
                          } else {
                            sendTelegramReply(chatId, `I didn't catch which suggestion you wanted. Please select one of the suggestions or type 'cancel' to return.\n\nSuggestions:\n` +
                              session.pendingSubstitutionOptions.map((opt, idx) => `${idx + 1}. ${opt.product_name} (${opt.unit || 'units'})`).join("\n"));
                            continue;
                          }
                        }
                      } catch (err) {
                        console.error("⚠️ Gemini Substitution Resolving failed, running local fallback:", err.message);
                        const matchedOption = resolveOptionLocally(text, session.pendingSubstitutionOptions);

                        if (matchedOption) {
                          const newItem = {
                            sku: matchedOption.sku,
                            product_name: matchedOption.product_name,
                            qty: session.pendingSubstitutionQty,
                            unit: matchedOption.unit || "units",
                            confidence: 100,
                            original_text: session.pendingSubstitutionOriginalText
                          };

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

                          // Process any additional items requested in the same message
                          let extraAddedPrefix = "";
                          const localParse = processRawOrder("whatsapp", text, LOCAL_CATALOG, []);
                          const extraItems = localParse.parsed_payload.items.filter(ext => ext.sku !== matchedOption.sku);
                          
                          if (extraItems.length > 0) {
                            extraItems.forEach(extraIt => {
                              const existingAdd = session.allItems.find(item => item.sku === extraIt.sku && item.sku !== "UNKNOWN");
                              if (existingAdd) {
                                existingAdd.qty += extraIt.qty;
                              } else {
                                session.allItems.push({
                                  sku: extraIt.sku || "UNKNOWN",
                                  product_name: extraIt.product_name || extraIt.sku,
                                  qty: extraIt.qty,
                                  unit: extraIt.unit || "units",
                                  confidence: 100,
                                  original_text: extraIt.product_name
                                });
                              }
                            });
                            const addedStr = extraItems.map(it => `${it.qty} x ${it.product_name}`).join(", ");
                            extraAddedPrefix = `\nAlso added '${addedStr}' to your order. ➕`;
                          }

                          broadcastToReact({
                            type: "MOBILE_ORDER_MODIFIED",
                            chatId: chatId,
                            senderName: session.senderName,
                            rawInput: text,
                            items: session.allItems
                          });

                          session.state = "CONFIRMING";
                          session.pendingSubstitutionOptions = null;
                          sendTelegramReply(chatId, `Selected suggestion '${matchedOption.product_name}' (${matchedOption.unit}).${extraAddedPrefix}`);
                          sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true);
                        } else {
                          sendTelegramReply(chatId, `I didn't catch which suggestion you wanted. Please select one of the suggestions or type 'cancel' to return.\n\nSuggestions:\n` +
                            session.pendingSubstitutionOptions.map((opt, idx) => `${idx + 1}. ${opt.product_name} (${opt.unit || 'units'})`).join("\n"));
                        }
                      }
                      continue;
                    }

                    if (session.state === "CONFIRMING") {
                      const cleanText = text.toLowerCase().trim().replace(/[^a-z0-9 ]/g, '');
                      if (["yes", "confirm", "ok", "sure", "si", "yes confirm", "yes please", "confirm it"].includes(cleanText)) {
                          broadcastToReact({
                            type: "MOBILE_REPLY_CONFIRM",
                            chatId: chatId,
                            senderName: session.senderName,
                            items: session.allItems,
                            conversationHistory: session.conversationHistory
                          });
                          sendTelegramReply(chatId, `Thank you, ${session.senderName}! ❤️ Your Horeca order has been successfully confirmed and sent to Odoo ERP! 🚀`);
                          activeSessions.delete(chatId);
                          continue;
                      } else if (["no", "cancel", "cancelar", "cancel order", "no cancel"].includes(cleanText)) {
                          broadcastToReact({
                            type: "MOBILE_REPLY_CANCEL",
                            chatId: chatId,
                            senderName: session.senderName
                          });
                          sendTelegramReply(chatId, `Order cancelled. We have flagged your request for manual review on the ODA Dashboard. 🛠️`);
                          activeSessions.delete(chatId);
                          continue;
                      }

                      console.log(`🧠 Invoking Gemini NLU Orchestrator for message: "${text}"`);
                      try {
                        const nluResult = await orchestrateConversationWithGemini(text, session.allItems, LOCAL_CATALOG);
                        console.log("💡 [Gemini Orchestrator NLU Result]:", JSON.stringify(nluResult, null, 2));

                        const intent = nluResult.intent;

                        if (intent === "confirm") {
                          broadcastToReact({
                            type: "MOBILE_REPLY_CONFIRM",
                            chatId: chatId,
                            senderName: session.senderName,
                            items: session.allItems
                          });
                          sendTelegramReply(chatId, nluResult.explanation || `Thank you, ${session.senderName}! ❤️ Your Horeca order has been successfully confirmed and sent to Odoo ERP! 🚀`);
                          activeSessions.delete(chatId);
                        } 
                        else if (intent === "cancel_all") {
                          broadcastToReact({
                            type: "MOBILE_REPLY_CANCEL",
                            chatId: chatId,
                            senderName: session.senderName
                          });
                          sendTelegramReply(chatId, nluResult.explanation || `Order cancelled. We have flagged your request for manual review on the ODA Dashboard. 🛠️`);
                          activeSessions.delete(chatId);
                        } 
                        else if (intent === "remove_item" && nluResult.removed_product_sku) {
                          const targetSku = nluResult.removed_product_sku;
                          const matchedItem = session.allItems.find(item => item.sku === targetSku);
                          
                          if (matchedItem) {
                            session.allItems = session.allItems.filter(item => item.sku !== targetSku);
                            
                            broadcastToReact({
                              type: "MOBILE_ORDER_MODIFIED",
                              chatId: chatId,
                              senderName: session.senderName,
                              rawInput: text,
                              items: session.allItems,
                              conversationHistory: session.conversationHistory
                            });

                            if (session.allItems.length === 0) {
                              sendTelegramReply(chatId, `We've removed '${matchedItem.product_name || matchedItem.sku}'. The order is now empty. Order cancelled. 🛠️`);
                              activeSessions.delete(chatId);
                            } else {
                              setTimeout(() => {
                                let prefix = nluResult.explanation ? `${nluResult.explanation}\n\n` : `Got it! Removed '${matchedItem.product_name}' from your order. ❌\n\n`;
                                sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true, prefix);
                              }, 1000);
                            }
                          } else {
                            sendTelegramReply(chatId, `I couldn't find that item in your current order summary. Please try again or specify the product name.`);
                          }
                        } 
                        else if (intent === "add_item" && nluResult.added_items && nluResult.added_items.length > 0) {
                          const addedList = nluResult.added_items;
                          
                          addedList.forEach(newItem => {
                            const existing = session.allItems.find(item => item.sku === newItem.sku && item.sku !== "UNKNOWN");
                            if (existing) {
                              existing.qty += newItem.qty;
                              existing.confidence = 100;
                            } else {
                              session.allItems.push({
                                sku: newItem.sku || "UNKNOWN",
                                product_name: newItem.product_name || newItem.sku,
                                qty: newItem.qty,
                                unit: newItem.unit || "units",
                                confidence: 100,
                                original_text: newItem.product_name
                              });
                            }
                          });

                          broadcastToReact({
                            type: "MOBILE_ORDER_MODIFIED",
                            chatId: chatId,
                            senderName: session.senderName,
                            rawInput: text,
                            items: session.allItems
                          });

                          setTimeout(() => {
                            let addedStr = addedList.map(it => `${it.qty} x ${it.product_name}`).join(", ");
                            let prefix = nluResult.explanation ? `${nluResult.explanation}\n\n` : `Got it! Added '${addedStr}' to your order. ➕\n\n`;
                            sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true, prefix);
                          }, 1000);
                        } 
                        else if (intent === "clarification_needed" && nluResult.clarifications_needed && nluResult.clarifications_needed.length > 0) {
                          let addedPrefix = "";
                          if (nluResult.added_items && nluResult.added_items.length > 0) {
                            nluResult.added_items.forEach(newItem => {
                              const existing = session.allItems.find(item => item.sku === newItem.sku && item.sku !== "UNKNOWN");
                              if (existing) {
                                existing.qty += newItem.qty;
                                existing.confidence = 100;
                              } else {
                                session.allItems.push({
                                  sku: newItem.sku || "UNKNOWN",
                                  product_name: newItem.product_name || newItem.sku,
                                  qty: newItem.qty,
                                  unit: newItem.unit || "units",
                                  confidence: 100,
                                  original_text: newItem.product_name
                                });
                              }
                            });

                            broadcastToReact({
                              type: "MOBILE_ORDER_MODIFIED",
                              chatId: chatId,
                              senderName: session.senderName,
                              rawInput: text,
                              items: session.allItems,
                              conversationHistory: session.conversationHistory
                            });

                            const addedStr = nluResult.added_items.map(it => `${it.qty} x ${it.product_name}`).join(", ");
                            addedPrefix = `Got it! Added '${addedStr}' to your order. ➕\n\n`;
                          }

                          session.clarificationQueue = nluResult.clarifications_needed;
                          if (nluResult.explanation) {
                            sendTelegramReply(chatId, addedPrefix + nluResult.explanation);
                            setTimeout(() => {
                              processNextClarification(chatId);
                            }, 1000);
                          } else {
                            processNextClarification(chatId, addedPrefix);
                          }
                        }
                        else if (intent === "greeting") {
                          sendTelegramReply(chatId, nluResult.explanation || `Hello! You have a pending order confirmation. Would you like to confirm it, cancel it, or modify anything? 😊`);
                        }
                        else if (intent === "ask_addition") {
                          sendTelegramReply(chatId, nluResult.explanation || `What product and quantity would you like to add? (For example: '3 whole milk') 🥛`);
                        } 
                        else {
                          sendTelegramReply(chatId, nluResult.explanation || `Hmm, I didn't quite catch that. Would you like to confirm this order, cancel it, or add/remove any products? Just tell me naturally! 😊`);
                        }
                      } catch (err) {
                        console.error("🔴 Conversational NLU Orchestrator failed:", err);
                        sendTelegramReply(chatId, `Sorry, I had trouble processing that choice. Would you like to confirm your order, cancel it, or add/remove something?`);
                      }
                      continue; // Continue to next update in the for...of loop
                    }
                  }

                  // --- 2. NEW ORDER PROCESSING & CONVERSATIONAL TRIGGERS ---
                  console.log(`🧠 [Pre-Session NLU] Analyzing message intent for new connection from ${sender}: "${text}"`);
                  try {
                    const nluResult = await orchestrateConversationWithGemini(text, [], LOCAL_CATALOG);
                    console.log("💡 [Pre-Session Gemini Intent Result]:", JSON.stringify(nluResult, null, 2));

                    if (nluResult.intent === "greeting") {
                      sendTelegramReply(chatId, nluResult.explanation || `Hello ${sender}! I'm ODA, your digital distributor assistant. 📝 You can place your order by listing what you need (e.g., '3 sacks of white onions and 2 boxes of tomatoes'). How can I help you today?`);
                      continue;
                    }
                    else if (nluResult.intent === "clarification_needed" && nluResult.clarifications_needed && nluResult.clarifications_needed.length > 0) {
                      const allItems = [];
                      let addedPrefix = "";
                      if (nluResult.added_items && nluResult.added_items.length > 0) {
                        nluResult.added_items.forEach(newItem => {
                          allItems.push({
                            sku: newItem.sku || "UNKNOWN",
                            product_name: newItem.product_name || newItem.sku,
                            qty: newItem.qty,
                            unit: newItem.unit || "units",
                            confidence: 100,
                            original_text: newItem.product_name
                          });
                        });
                        const addedStr = nluResult.added_items.map(it => `${it.qty} x ${it.product_name}`).join(", ");
                        addedPrefix = `Got it! Added '${addedStr}' to your order. ➕\n\n`;
                      }

                      activeSessions.set(chatId, {
                        conversationHistory: [{ role: 'user', text, timestamp: new Date().toISOString() }],
                        state: "PROCESSING_QUEUE",
                        senderName: sender,
                        rawInput: text,
                        clarificationQueue: nluResult.clarifications_needed,
                        allItems: allItems
                      });
                      
                      broadcastToReact({
                        type: "MOBILE_WEBHOOK",
                        channel: isVoice ? "voice" : "whatsapp",
                        rawInput: text,
                        senderName: sender,
                        conversationHistory: activeSessions.get(chatId)?.conversationHistory,
                        metadata: { phone: `TG-ChatID: ${chatId}`, voice_duration: isVoice ? `${voiceDuration}s` : undefined },
                        parsedItems: allItems
                      });

                      if (nluResult.explanation) {
                        sendTelegramReply(chatId, addedPrefix + nluResult.explanation);
                        setTimeout(() => {
                          processNextClarification(chatId);
                        }, 1000);
                      } else {
                        processNextClarification(chatId, addedPrefix);
                      }
                      continue;
                    }
                    else if (nluResult.intent === "add_item" && nluResult.added_items && nluResult.added_items.length > 0) {
                      const allItems = nluResult.added_items.map(newItem => ({
                        sku: newItem.sku || "UNKNOWN",
                        product_name: newItem.product_name || newItem.sku,
                        qty: newItem.qty,
                        unit: newItem.unit || "units",
                        confidence: 100,
                        original_text: newItem.product_name
                      }));

                      activeSessions.set(chatId, {
                        conversationHistory: [{ role: 'user', text, timestamp: new Date().toISOString() }],
                        state: "CONFIRMING",
                        senderName: sender,
                        rawInput: text,
                        allItems: allItems
                      });

                      broadcastToReact({
                        type: "MOBILE_WEBHOOK",
                        channel: isVoice ? "voice" : "whatsapp",
                        rawInput: text,
                        senderName: sender,
                        conversationHistory: activeSessions.get(chatId)?.conversationHistory,
                        metadata: { phone: `TG-ChatID: ${chatId}`, voice_duration: isVoice ? `${voiceDuration}s` : undefined },
                        parsedItems: allItems
                      });

                      setTimeout(() => {
                        sendOrderConfirmationSummary(chatId, sender, allItems, true);
                      }, 1500);
                      continue;
                    }
                    else if (nluResult.intent === "ask_addition" || nluResult.intent === "unclear") {
                      sendTelegramReply(chatId, nluResult.explanation || `Hello ${sender}! I'm ODA, your digital distributor assistant. 📝 You can place your order by listing what you need (e.g., '3 sacks of white onions and 2 boxes of tomatoes'). How can I help you today?`);
                      continue;
                    }
                  } catch (geminiErr) {
                    console.error("⚠️ Pre-Session Gemini NLU failed. Falling back to local regex pipeline:", geminiErr.message);
                  }

                  const dummyLogs = [];
                  const parseResult = processRawOrder(isVoice ? 'voice' : 'whatsapp', text, LOCAL_CATALOG, dummyLogs);
                  
                  if (parseResult.parsed_payload.items.length === 0) {
                    sendTelegramReply(chatId, `Hello ${sender}! I'm ODA, your digital distributor assistant. 📝 You can place your order by listing what you need (e.g., '3 sacks of white onions and 2 boxes of tomatoes'). How can I help you today?`);
                    continue;
                  }

                  // Relays the new order webhook to the React dashboard
                  broadcastToReact({
                    type: "MOBILE_WEBHOOK",
                    channel: isVoice ? "voice" : "whatsapp",
                    rawInput: text,
                    senderName: sender,
                    metadata: { phone: `TG-ChatID: ${chatId}`, voice_duration: isVoice ? `${voiceDuration}s` : undefined },
                    parsedItems: parseResult.parsed_payload.items
                  });

                  // Check if any parsed item is low confidence or UNKNOWN (threshold < 90%)
                  const lowConfidenceItems = parseResult.parsed_payload.items.filter(item => item.confidence < 90.0);
                  const hasAmbiguity = lowConfidenceItems.length > 0;

                  if (hasAmbiguity) {
                    const clarifications = lowConfidenceItems.map(item => {
                      if (item.sku !== "UNKNOWN") {
                        return {
                          type: "ambiguous",
                          original_text: item.original_text,
                          qty: item.qty || 1,
                          options: [ { sku: item.sku, product_name: item.product_name, unit: item.unit || "units" } ],
                          explanation: `Thanks, ${sender}! ODA is processing your order. We noticed '${item.original_text}' but need to clarify: did you mean '${item.product_name}'? Please reply 'yes' or specify your format.`
                        };
                      } else {
                        return {
                          type: "unmatched",
                          original_text: item.original_text,
                          qty: item.qty || 1,
                          options: item.suggested_alternatives || [],
                          explanation: `Thanks, ${sender}! ODA is processing your order. We noticed '${item.original_text}' but could not match it to our catalog. Could you please specify which product you meant?`
                        };
                      }
                    });

                    activeSessions.set(chatId, {
                        conversationHistory: [{ role: 'user', text, timestamp: new Date().toISOString() }],
                      state: "PROCESSING_QUEUE",
                      senderName: sender,
                      rawInput: text,
                      clarificationQueue: clarifications,
                      allItems: parseResult.parsed_payload.items
                    });

                    setTimeout(() => {
                      processNextClarification(chatId);
                    }, 1000);
                  } else {
                    // High confidence - Go straight to confirming
                    activeSessions.set(chatId, {
                        conversationHistory: [{ role: 'user', text, timestamp: new Date().toISOString() }],
                      state: "CONFIRMING",
                      senderName: sender,
                      rawInput: text,
                      allItems: parseResult.parsed_payload.items
                    });
                    
                    setTimeout(() => {
                      sendOrderConfirmationSummary(chatId, sender, parseResult.parsed_payload.items, true);
                    }, 1000);
                  }
                }
              }
            }
          })();
        }
      } catch (err) {
        console.error("Error parsing Telegram response:", err.message);
      }
      setTimeout(pollTelegram, 500);
    });
  }).on('error', (err) => {
    console.error("Connection error to Telegram API:", err.message);
    setTimeout(pollTelegram, 5000); // Retry in 5s
  });
}

// Telegram reply helper with response tracking
function logConversation(chatId, role, text) {
  if (activeSessions.has(chatId)) {
    const session = activeSessions.get(chatId);
    if (!session.conversationHistory) session.conversationHistory = [];
    session.conversationHistory.push({ role, text, timestamp: new Date().toISOString() });
  }
}

function sendTelegramReply(chatId, text) {
  logConversation(chatId, 'bot', text);
  console.log(`📡 [Telegram Outgoing] Sending reply to ChatID ${chatId}...`);
  const data = JSON.stringify({
    chat_id: chatId,
    text: text
  });

  const options = {
    hostname: 'api.telegram.org',
    port: 443,
    path: `/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data)
    }
  };

  const req = https.request(options, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
      try {
        const resp = JSON.parse(body);
        if (!resp.ok) {
          console.error(`🔴 Telegram API Error for ChatID ${chatId}:`, resp.description);
        } else {
          console.log(`🟢 Telegram Reply Delivered successfully to ChatID ${chatId}.`);
        }
      } catch (e) {
        console.error("Error parsing Telegram API response body:", body);
      }
    });
  });

  req.on('error', (err) => console.error("🔴 Telegram Network Connection Error:", err));
  req.write(data);
  req.end();
}

// Helper to process the next item in the clarification queue
function processNextClarification(chatId, addedPrefix = "") {
  const session = activeSessions.get(chatId);
  if (!session) return;

  if (!session.clarificationQueue || session.clarificationQueue.length === 0) {
    session.state = "CONFIRMING";
    sendOrderConfirmationSummary(chatId, session.senderName, session.allItems, true, addedPrefix);
    return;
  }

  const nextItem = session.clarificationQueue[0];
  if (nextItem.type === "ambiguous") {
    session.state = "RESOLVING_ADDITION_FORMAT";
    session.pendingAmbiguousItem = nextItem;
  } else {
    session.state = "RESOLVING_SUBSTITUTION";
    session.pendingSubstitutionOptions = nextItem.options;
    session.pendingSubstitutionQty = nextItem.qty || 1;
    session.pendingSubstitutionOriginalText = nextItem.original_text;
  }

  const optionsText = nextItem.options && nextItem.options.length > 0 
    ? "\n\nOptions:\n" + nextItem.options.map((opt, idx) => `${idx + 1}. ${opt.product_name} (${opt.unit || 'units'})`).join("\n") 
    : "";

  const msg = (addedPrefix ? (addedPrefix + "\n" + (nextItem.explanation || "")) : (nextItem.explanation || "Please select an option:")) + optionsText;
  sendTelegramReply(chatId, msg);
}

// Order confirmation and summary helper with safety checks and logging
function sendOrderConfirmationSummary(chatId, sender, items, requiresConfirmation = false, prefix = "") {
  console.log(`📋 [Summary Debug] Generating summary for ${sender}. Items count: ${items ? items.length : 'null'}`);
  
  let message = prefix;
  if (requiresConfirmation) {
    message += `📝 **Order Summary for ${sender}**:\n\n`;
  } else {
    message += `Thank you, ${sender}! ❤️ Your Horeca order has been successfully confirmed and sent to Odoo ERP! 🚀\n\n📝 **Order Summary**:\n`;
  }
  
  if (items && Array.isArray(items)) {
    items.forEach(item => {
      const qty = item.qty;
      const name = item.product_name || item.sku;
      const unit = item.unit || "units";
      message += `• ${qty} x ${name} (${unit})\n`;
    });
  } else {
    message += `(Details are being synchronized on the ODA Dashboard)\n`;
  }
  
  if (requiresConfirmation) {
    message += `\nWould you like to add anything else to your order, or should we go ahead and confirm it? You can also ask me to remove any item if needed! 🛒`;
  } else {
    message += `\nDelivery is scheduled for tomorrow. We appreciate your business! ✨`;
  }
  
  console.log(`📋 [Summary Debug] Summary text created:\n`, message);
  sendTelegramReply(chatId, message);
}

// Start Server
const PORT = process.env.PORT || 8080;
server.listen(PORT, () => {
  console.log("====================================================");
  console.log(`🚀 ODA Mobile Demo Gateway Server running on http://localhost:${PORT}`);
  console.log(`🔌 WebSocket Server listening for React on ws://localhost:${PORT}`);
  console.log("====================================================");
  console.log("\n📲 LIVE MOBILE DEMO INSTRUCTIONS:");
  console.log("1. Open your ODA Bot on Telegram.");
  console.log("2. Type a greeting + order: 'Hi Francis, please send me 3 whole milk and some coke'");
  console.log("3. Watch: the greeting gets discarded, milk maps, and coke triggers a clarification chatbot message on your phone!");
  console.log("4. Reply 'yes' on your phone and watch ODA auto-push to Odoo live!");
  console.log("====================================================\n");

  pollTelegram();
});
