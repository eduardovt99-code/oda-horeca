const fs = require('fs');
const filePath = 'src/services/mockDatabase.js';
let content = fs.readFileSync(filePath, 'utf8');

const vendorsCode = `
const DISTRIBUTOR_VENDORS = [
  {
    id: "vend_agro",
    name: "AgroFarms Andalucía",
    contact_name: "Miguel Rojas",
    phone: "+34 600 111 222",
    email: "pedidos@agrofarms.es",
    address: "Polígono Sur, Nave 3, Almería",
    categories: ["Produce"],
    status: "active"
  },
  {
    id: "vend_meat",
    name: "Global Meats Ibérica",
    contact_name: "Elena Torres",
    phone: "+34 622 333 444",
    email: "logistica@globalmeats.com",
    address: "Ctra. Nacional km 12, Sevilla",
    categories: ["Fish & Meat"],
    status: "active"
  },
  {
    id: "vend_dairy",
    name: "Lácteos del Sur",
    contact_name: "Antonio Varela",
    phone: "+34 644 555 666",
    email: "distribucion@lacteosdelsur.es",
    address: "Parque Empresarial, Córdoba",
    categories: ["Dairy & Eggs"],
    status: "active"
  },
  {
    id: "vend_bev",
    name: "Iberia Beverages",
    contact_name: "Sofia Navarro",
    phone: "+34 666 777 888",
    email: "ventas@iberiabev.com",
    address: "Zona Franca, Cádiz",
    categories: ["Beverages"],
    status: "active"
  }
];
`;

// Insert vendorsCode before CORE_CATALOG
if (!content.includes('DISTRIBUTOR_VENDORS')) {
  content = content.replace('const CORE_CATALOG = [', vendorsCode + '\nconst CORE_CATALOG = [');
}

// Ensure the returned object contains vendors
const dbReturnOld = `  return {
    supplier: INITIAL_SUPPLIER,
    catalog: CORE_CATALOG,
    customers: INITIAL_CUSTOMERS,
    orders: []
  };`;

const dbReturnNew = `  return {
    supplier: INITIAL_SUPPLIER,
    vendors: DISTRIBUTOR_VENDORS,
    catalog: CORE_CATALOG,
    customers: INITIAL_CUSTOMERS,
    orders: []
  };`;
content = content.replace(dbReturnOld, dbReturnNew);

const resetReturnOld = `  return {
    supplier: INITIAL_SUPPLIER,
    catalog: CORE_CATALOG,
    customers: INITIAL_CUSTOMERS,
    orders: []
  };`;

const resetReturnNew = `  return {
    supplier: INITIAL_SUPPLIER,
    vendors: DISTRIBUTOR_VENDORS,
    catalog: CORE_CATALOG,
    customers: INITIAL_CUSTOMERS,
    orders: []
  };`;
content = content.replace(resetReturnOld, resetReturnNew); // Note: replace() replaces first match, which might be handled already by the first replace, so I'll use replaceAll just in case but safe is matching specific blocks

const dbObjOld = `    let db = {
      supplier: INITIAL_SUPPLIER,
      catalog: CORE_CATALOG,
      customers: INITIAL_CUSTOMERS,
      orders: []
    };`;
const dbObjNew = `    let db = {
      supplier: INITIAL_SUPPLIER,
      vendors: DISTRIBUTOR_VENDORS,
      catalog: CORE_CATALOG,
      customers: INITIAL_CUSTOMERS,
      orders: []
    };`;
content = content.replace(dbObjOld, dbObjNew);

fs.writeFileSync(filePath, content);
console.log("Updated mockDatabase.js with VENDORS.");
