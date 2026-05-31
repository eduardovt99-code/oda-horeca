const fs = require('fs');
const filePath = 'src/services/mockDatabase.js';
let content = fs.readFileSync(filePath, 'utf8');

if (!content.includes('c.vendor_id = ')) {
  content = content.replace('const CORE_CATALOG = [', 'const RAW_CATALOG = [');
  
  const mapLogic = `];

const CORE_CATALOG = RAW_CATALOG.map(c => {
  if (c.category === "Produce") c.vendor_id = "vend_agro";
  else if (c.category === "Fish & Meat") c.vendor_id = "vend_meat";
  else if (c.category === "Dairy & Eggs") c.vendor_id = "vend_dairy";
  else if (c.category === "Beverages") c.vendor_id = "vend_bev";
  else c.vendor_id = "vend_agro";
  return c;
});

export function getDB() {`;
  
  content = content.replace('];\n\nexport function getDB() {', mapLogic);
  fs.writeFileSync(filePath, content);
  console.log('Mapped vendors to CORE_CATALOG');
}
