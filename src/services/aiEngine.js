// AI Processing Pipeline for ODA (Translated to English)
// Simulates the four steps: Ingestion/Transcription, Entity Extraction, Catalog Matching, and Routing

// Simple Levenshtein distance implementation for English spelling mistakes
export function levenshteinDistance(a, b) {
  a = a.toLowerCase().trim();
  b = b.toLowerCase().trim();
  const matrix = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

// Text normalization helper for matching
function normalizeText(str) {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // remove accents
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "") // remove punctuation
    .trim();
}

/**
 * Step 1: Transcribe & Read (Simulates Whisper or Vision OCR)
 */
export function simulateTranscription(channel, rawInput, logs) {
  logs.push(`[Step 1 Ingestion] Channel identified: ${channel.toUpperCase()}`);
  
  if (channel === "voice") {
    logs.push("[Step 1 Whisper] Simulating Whisper Speech-to-Text translation...");
    logs.push(`[Step 1 Whisper] Audio sample decoded. Duration: 18s. Audio quality: 44.1kHz`);
    const transcript = rawInput || "Good afternoon, look, put me down for Thursday... uh... two sacks of those sweet white onions and... let me remember... yes, one box of those good tomatoes, nice and ripe for salad.";
    logs.push(`[Step 1 Whisper] Result: "${transcript}"`);
    return transcript;
  }
  
  if (channel === "photo") {
    logs.push("[Step 1 OCR] Simulating Multimodal OCR-vision reading receipt image...");
    logs.push("[Step 1 OCR] Image size: 1.2MB, resolution: 1080x1920. Detected text blocks with high layout confidence.");
    const transcript = rawInput || "Order Bella Italia:\n- 4 sack HAR-FUER\n- 2 block LEV-FRES\n- 1 box vine tomatoes\n- 2 ca olive oil 5l (urgent)";
    const lines = transcript.split("\n");
    lines.forEach((line, idx) => {
      logs.push(`[Step 1 OCR] Line ${idx + 1}: "${line}" (Confidence: 94%)`);
    });
    return transcript;
  }

  if (channel === "email") {
    logs.push("[Step 1 Email] Simulating HTML body parsing and signature removal...");
    const transcript = rawInput || "From: centralcafe@yahoo.com\nSubject: Order Tomorrow - Central Cafe\n\nDear Horeca Sur team,\nWe attach Central Cafe's order for tomorrow Tuesday:\n- 1 box of lanjaron water 1.5\n- 2 sacks of agria potatoes\n- 1 sack of sweet onions\nThank you very much.\nBest regards,\nLucía Santos";
    logs.push(`[Step 1 Email] Extracted text: "${transcript.replace(/\n/g, ' ')}"`);
    return transcript;
  }

  // WhatsApp is direct text
  logs.push(`[Step 1 Ingestion] Extracted text: "${rawInput}"`);
  return rawInput;
}

/**
 * Step 2: Entity & Quantity Extraction
 * Looks for patterns like "3 sacks", "2 kg", "one box" followed by product descriptors
 */
export function extractEntities(text, logs) {
  logs.push("[Step 2 Extraction] Running LLM Entity Extraction Regex & Tokenizer patterns...");
  
  // Normalization for matching
  const lines = text.split(/\n|,| and | & | and also | also /i);
  const items = [];

  const englishNumbers = {
    "one": 1, "a": 1, "an": 1, "first": 1,
    "two": 2, "three": 3, "four": 4,
    "five": 5, "six": 6, "seven": 7,
    "eight": 8, "nine": 9, "ten": 10
  };

  lines.forEach((line) => {
    let cleanLine = line.replace(/^[-*•\s]+/g, "").trim();
    if (!cleanLine || cleanLine.toLowerCase().includes("order") || cleanLine.toLowerCase().includes("regards") || cleanLine.toLowerCase().includes("thanks") || cleanLine.toLowerCase().includes("thank you")) {
      return;
    }

    // DISCARD CONVERSATIONAL GREETINGS & INTRODUCTIONS
    const lowercaseLine = cleanLine.toLowerCase().trim();
    const isGreeting = /^(hi|hello|hey|dear|good\s+morning|good\s+afternoon|good\s+evening|hola|buenas|buenas\s+tardes|buenos\s+dias)/i.test(lowercaseLine);
    
    // If it is a greeting and contains no digits (quantities), discard it!
    if (isGreeting && !/\d+/.test(lowercaseLine)) {
      logs.push(`[Step 2 Extraction] Discarding conversational greeting line: "${cleanLine}"`);
      return;
    }

    // Discard conversational filler phrases that don't have numbers
    if ((lowercaseLine.startsWith("please") || lowercaseLine.includes("put me down") || lowercaseLine.includes("send me") || lowercaseLine.includes("we attach")) && !/\d+/.test(lowercaseLine)) {
      logs.push(`[Step 2 Extraction] Discarding conversational filler line: "${cleanLine}"`);
      return;
    }

    let qty = 1;
    let unit = "";
    let itemText = cleanLine;

    // Regex for numbers and units in English
    const numRegex = /^(\d+)\s*(sacks|sack|boxes|box|ca|kg|kilos|kilo|carboys|carboy|blocks|block|bottles|bottle|uds|units|unit)?\s*(?:of)?\s*(.+)$/i;
    const writtenNumRegex = /^(one|two|three|four|five|six|seven|eight|nine|ten|a|an)\s*(sacks|sack|boxes|box|ca|kg|kilos|kilo|carboys|carboy|blocks|block|bottles|bottle|uds|units|unit)?\s*(?:of)?\s*(.+)$/i;

    let match = cleanLine.match(numRegex);
    if (match) {
      qty = parseInt(match[1]);
      unit = match[2] || "";
      itemText = match[3];
    } else {
      match = cleanLine.match(writtenNumRegex);
      if (match) {
        qty = englishNumbers[match[1].toLowerCase()] || 1;
        unit = match[2] || "";
        itemText = match[3];
      }
    }

    // Clean up units
    unit = unit.toLowerCase();
    if (unit === "sack") unit = "sacks";
    if (unit === "box") unit = "boxes";
    if (unit === "ca") unit = "carboys/boxes";
    if (unit === "block") unit = "blocks";
    if (unit === "bottle") unit = "bottles";
    if (unit === "unit") unit = "units";

    logs.push(`[Step 2 Extraction] Extracted candidate: Qty: ${qty}, Unit: "${unit || 'units'}", Text: "${itemText}"`);
    items.push({
      qty,
      unit: unit || "unit",
      raw_text: itemText.trim(),
      original_line: cleanLine
    });
  });

  return items;
}

/**
 * Step 3: Match to Catalog (using Fuzzy Dictionary)
 */
export function matchCatalog(extractedItems, catalog, logs) {
  logs.push("[Step 3 Matching] Initiating Horeca Fuzzy Match Engine...");
  
  const matchedItems = [];

  extractedItems.forEach((item) => {
    const rawTextNormalized = normalizeText(item.raw_text);
    
    // Size check rule: if large Coke is requested, trigger size mismatch substitution
    const isCokeLarge = /coke|coca|cola/i.test(rawTextNormalized) && 
                        (/(1\.5|15|grande|large|big)/i.test(rawTextNormalized));
                        
    if (isCokeLarge) {
      logs.push(`[Step 3 Matching] Detected Coca-Cola 1.5L size request. SKU not available in catalog. Triggering unmatched suggestion.`);
      matchedItems.push({
        sku: "UNKNOWN",
        product_name: "Coca-Cola 1.5L",
        qty: item.qty,
        unit: "bottle",
        confidence: 40,
        original_text: item.original_line,
        matching_strategy: "size_mismatch",
        suggested_alternatives: [
          { sku: "COKE-1L", product_name: "Coca-Cola Classic 1L bottles", unit: "6-bottle pack", price: 12.50 },
          { sku: "COKE-CAN", product_name: "Coca-Cola Classic cans 330ml", unit: "24-can pack", price: 18.50 }
        ]
      });
      return;
    }

    // Intercept bread or pan requests to avoid fuzzy matching on unrelated items (like chicken breast) and suggest baking alternatives
    const isBread = /\b(bread|pan)\b/i.test(rawTextNormalized);
    if (isBread) {
      logs.push(`[Step 3 Matching] Detected Bread/Pan request. Not available in catalog. Triggering unmatched baking alternatives.`);
      matchedItems.push({
        sku: "UNKNOWN",
        product_name: "Bread",
        qty: item.qty,
        unit: "unit",
        confidence: 40,
        original_text: item.original_line,
        matching_strategy: "unmatched_addition",
        suggested_alternatives: [
          { sku: "FLOUR-STRONG", product_name: "High-gluten premium flour", unit: "25kg sack", price: 18.50 },
          { sku: "YEAST-FRESH", product_name: "Fresh baker's yeast block", unit: "1kg block", price: 6.20 }
        ]
      });
      return;
    }

    let bestMatch = null;
    let maxScore = 0;
    let strategy = "none";

    logs.push(`[Step 3 Matching] Finding match for raw item: "${item.raw_text}"`);

    for (const product of catalog) {
      const productSkuNorm = normalizeText(product.sku);
      const productNameNorm = normalizeText(product.name);

      // Strategy 1: Direct SKU match
      if (rawTextNormalized.includes(productSkuNorm) || productSkuNorm.includes(rawTextNormalized)) {
        bestMatch = product;
        maxScore = 100;
        strategy = "direct_sku";
        break; 
      }

      // Strategy 2: Direct Name match
      if (rawTextNormalized === productNameNorm) {
        bestMatch = product;
        maxScore = 100;
        strategy = "direct_name";
        break;
      }

      // Strategy 3: Word Overlap Match on Name and Aliases
      const rawWords = rawTextNormalized.split(/\s+/).filter(w => w.length >= 2);
      
      // Check name word overlap
      const prodNameWords = productNameNorm.split(/\s+/).filter(w => w.length >= 2);
      let nameOverlapCount = 0;
      prodNameWords.forEach(pw => {
        if (rawWords.includes(pw) || rawWords.some(rw => levenshteinDistance(rw, pw) <= (pw.length >= 6 ? 1 : 0))) {
          nameOverlapCount++;
        }
      });
      
      if (prodNameWords.length > 0 && nameOverlapCount > 0) {
        const nameOverlapRatio = nameOverlapCount / prodNameWords.length;
        const nameScore = nameOverlapRatio * 95;
        if (nameScore > maxScore) {
          bestMatch = product;
          maxScore = nameScore;
          strategy = "name_word_overlap";
        }
      }

      // Check aliases word overlap
      if (product.aliases) {
        for (const alias of product.aliases) {
          const aliasNorm = normalizeText(alias);
          const aliasWords = aliasNorm.split(/\s+/).filter(w => w.length >= 2);
          
          let aliasOverlapCount = 0;
          aliasWords.forEach(aw => {
            if (rawWords.includes(aw) || rawWords.some(rw => levenshteinDistance(rw, aw) <= (aw.length >= 6 ? 1 : 0))) {
              aliasOverlapCount++;
            }
          });
          
          if (aliasWords.length > 0 && aliasOverlapCount > 0) {
            const aliasOverlapRatio = aliasOverlapCount / aliasWords.length;
            const aliasScore = aliasOverlapRatio * 90;
            if (aliasScore > maxScore) {
              bestMatch = product;
              maxScore = aliasScore;
              strategy = "alias_word_overlap";
            }
          }
        }
      }

      // Strategy 4: Levenshtein distance fallback for typo correction
      const words = rawTextNormalized.split(" ");
      const productWords = productNameNorm.split(" ");
      for (const w of words) {
        if (w.length < 4) continue;
        for (const pw of productWords) {
          if (pw.length < 4) continue;
          const distance = levenshteinDistance(w, pw);
          const maxAllowedDistance = (w.length >= 6 && pw.length >= 6) ? 2 : 1;
          if (distance <= maxAllowedDistance) {
            const score = 85 - (distance * 5);
            if (score > maxScore) {
              bestMatch = product;
              maxScore = score;
              strategy = "levenshtein_typo_correction";
            }
          }
        }
      }
    }

    if (bestMatch && maxScore > 60) {
      logs.push(`[Step 3 Matching] Matches to product: "${bestMatch.name}" (${bestMatch.sku}) | Strategy: ${strategy} | Match Confidence: ${maxScore.toFixed(0)}%`);
      matchedItems.push({
        sku: bestMatch.sku,
        product_name: bestMatch.name,
        qty: item.qty,
        unit: bestMatch.unit_type,
        confidence: parseFloat(maxScore.toFixed(2)),
        original_text: item.original_line,
        matching_strategy: strategy
      });
    } else {
      logs.push(`[Step 3 Matching] WARNING: No reliable catalog match found for "${item.raw_text}"`);
      matchedItems.push({
        sku: "UNKNOWN",
        product_name: `[Unmatched] ${item.raw_text}`,
        qty: item.qty,
        unit: item.unit,
        confidence: 40,
        original_text: item.original_line,
        matching_strategy: "none"
      });
    }
  });

  return matchedItems;
}

// Micro Levenshtein Distance score evaluator
function LevenshteinDistanceScore(a, b) {
  return levenshteinDistance(a, b);
}

/**
 * Step 4: Confidence Score Calculation & Routing
 */
export function calculateRouting(matchedItems, logs) {
  logs.push("[Step 4 Routing] Calculating average confidence and final routing...");
  
  if (matchedItems.length === 0) {
    logs.push("[Step 4 Routing] Empty item list. Routing: flagging for human review.");
    return {
      confidenceScore: 0,
      status: "review"
    };
  }

  const sumConfidence = matchedItems.reduce((acc, curr) => acc + curr.confidence, 0);
  const avgConfidence = parseFloat((sumConfidence / matchedItems.length).toFixed(2));

  logs.push(`[Step 4 Routing] Average order confidence: ${avgConfidence}%`);

  let routingStatus = "review";
  if (avgConfidence >= 90.0) {
    routingStatus = "auto_approved";
    logs.push(`[Step 4 Routing] Confidence >= 90%. Routing: AUTO-APPROVED & ENQUEUED FOR ERP PUSH.`);
  } else {
    routingStatus = "review";
    logs.push(`[Step 4 Routing] Confidence < 90%. Routing: FLAGGED FOR HUMAN REVIEW.`);
  }

  return {
    confidenceScore: avgConfidence,
    status: routingStatus
  };
}

/**
 * Main Executable AI Engine Pipeline
 */
export function processRawOrder(channel, rawInput, catalog, logs = []) {
  try {
    logs.push(`========== ODA AI PIPELINE ENGINE START ==========`);
    
    // Step 1: Ingestion
    const transcript = simulateTranscription(channel, rawInput, logs);
    
    // Step 2: Entity Extraction
    const extracted = extractEntities(transcript, logs);
    
    // Step 3: Match to Catalog
    const matched = matchCatalog(extracted, catalog, logs);
    
    // Step 4: Routing
    const { confidenceScore, status } = calculateRouting(matched, logs);
    
    logs.push(`========== ODA AI PIPELINE ENGINE COMPLETED ==========`);
    
    return {
      raw_text_transcript: transcript,
      parsed_payload: {
        items: matched,
        delivery_date: new Date(Date.now() + 86400000).toISOString().split('T')[0] // tomorrow
      },
      confidence_score: confidenceScore,
      status,
      logs
    };
  } catch (error) {
    logs.push(`[Fatal AI Error] Pipeline execution failed: ${error.message}`);
    return {
      raw_text_transcript: typeof rawInput === 'string' ? rawInput : "Error",
      parsed_payload: { items: [] },
      confidence_score: 0,
      status: "review",
      logs
    };
  }
}
