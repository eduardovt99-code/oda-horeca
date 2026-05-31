// Mock Database Service for ODA: The Order Layer for Horeca
// Simulates a PostgreSQL database using localStorage with full relational schemas.
// VERSION 3.0: Version-forced auto-update and massively expanded English catalog.

const INITIAL_SUPPLIER = {
  id: "sup_01h8x1",
  name: "Horeca Sur Distributions S.L.",
  cif: "B88349201",
  email: "orders@horecasur.com",
  erp_type: "odoo",
  erp_config: {
    url: "https://horecasur.odoo.com",
    database: "horecasur_db",
    username: "api_oda_integration"
  }
};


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

const INITIAL_CUSTOMERS = [
  {
    id: "cust_campero",
    supplier_id: "sup_01h8x1",
    name: "El Campero Restaurant",
    contact_name: "Francisco Gómez",
    phone: "+34 611 223 344",
    email: "elcampero@gmail.com",
    delivery_address: "14 Constitucion Ave, Barbate, Cadiz",
    tax_id: "48922114A",
    preferred_language: "en"
  },
  {
    id: "cust_pepa",
    supplier_id: "sup_01h8x1",
    name: "La Pepa Taberna",
    contact_name: "María Mendoza",
    phone: "+34 655 889 900",
    email: "lapepataberna@hotmail.com",
    delivery_address: "3 Flores Square, Cadiz",
    tax_id: "B72034911",
    preferred_language: "en"
  },
  {
    id: "cust_bella_italia",
    supplier_id: "sup_01h8x1",
    name: "Bella Italia Pizzeria",
    contact_name: "Giovanni Rossi",
    phone: "+34 602 445 566",
    email: "bellaitalia.orders@gmail.com",
    delivery_address: "45 Ancha St, Jerez de la Frontera",
    tax_id: "X8922334Z",
    preferred_language: "en"
  },
  {
    id: "cust_central",
    supplier_id: "sup_01h8x1",
    name: "Central Cafe",
    contact_name: "Lucía Santos",
    phone: "+34 688 112 233",
    email: "centralcafe@yahoo.com",
    delivery_address: "82 Maritimo Blvd, Cadiz",
    tax_id: "31049281X",
    preferred_language: "en"
  }
];

const RAW_CATALOG = [
  // ==========================================
  // --- 1. PRODUCE (Fruits & Vegetables) ---
  // ==========================================
  {
    id: "prod_tom_vine",
    supplier_id: "sup_01h8x1",
    sku: "TOM-VINE",
    name: "Vine-ripened tomatoes selected",
    category: "Produce",
    price_per_unit: 18.50,
    unit_type: "10kg box",
    aliases: ["vine tomatoes", "ripened tomatoes", "tomatoes", "vine tomato", "tomatoes on vine", "salad tomatoes", "fresh tomatoes", "red tomatoes", "tomato"],
    is_active: true
  },
  {
    id: "prod_onion_sweet",
    supplier_id: "sup_01h8x1",
    sku: "ONION-SWEET",
    name: "Sweet white onions",
    category: "Produce",
    price_per_unit: 14.20,
    unit_type: "20kg sack",
    aliases: ["sweet onions", "white onions", "onions", "sweet onion", "cooking onions", "white onion", "onion sack"],
    is_active: true
  },
  {
    id: "prod_potato_agria",
    supplier_id: "sup_01h8x1",
    sku: "POTATO-AGRIA",
    name: "Agria frying potatoes",
    category: "Produce",
    price_per_unit: 22.00,
    unit_type: "25kg sack",
    aliases: ["agria potatoes", "frying potatoes", "potatoes", "potato sack", "potato", "frying potato", "potatos", "sacks of potatoes"],
    is_active: true
  },
  {
    id: "prod_pepper_red",
    supplier_id: "sup_01h8x1",
    sku: "PEPPER-RED",
    name: "Red bell peppers selected",
    category: "Produce",
    price_per_unit: 12.50,
    unit_type: "5kg box",
    aliases: ["red peppers", "bell peppers", "red pepper", "peppers", "sweet peppers", "capsicum", "red bell pepper"],
    is_active: true
  },
  {
    id: "prod_pepper_green",
    supplier_id: "sup_01h8x1",
    sku: "PEPPER-GREEN",
    name: "Green bell peppers selected",
    category: "Produce",
    price_per_unit: 11.20,
    unit_type: "5kg box",
    aliases: ["green peppers", "green pepper", "peppers", "green capsicum", "bell peppers green"],
    is_active: true
  },
  {
    id: "prod_avocado_hass",
    supplier_id: "sup_01h8x1",
    sku: "AVOCADO-HASS",
    name: "Premium Hass avocados",
    category: "Produce",
    price_per_unit: 24.00,
    unit_type: "4kg box",
    aliases: ["avocados", "avocado", "hass avocados", "guacamole avocados", "fresh avocados", "green avocados"],
    is_active: true
  },
  {
    id: "prod_lemon_juicy",
    supplier_id: "sup_01h8x1",
    sku: "LEMON-JUICY",
    name: "Selected juicy lemons",
    category: "Produce",
    price_per_unit: 15.00,
    unit_type: "10kg box",
    aliases: ["lemons", "lemon", "fresh lemons", "citrus lemons", "yellow lemons"],
    is_active: true
  },
  {
    id: "prod_lime_citrus",
    supplier_id: "sup_01h8x1",
    sku: "LIME-CITRUS",
    name: "Fresh green limes",
    category: "Produce",
    price_per_unit: 18.00,
    unit_type: "5kg box",
    aliases: ["limes", "lime", "fresh limes", "green limes", "citrus limes"],
    is_active: true
  },
  {
    id: "prod_garlic_bulk",
    supplier_id: "sup_01h8x1",
    sku: "GARLIC-BULK",
    name: "Selected garlic bulbs",
    category: "Produce",
    price_per_unit: 16.50,
    unit_type: "5kg box",
    aliases: ["garlic", "garlic bulbs", "bulk garlic", "garlic heads", "fresh garlic"],
    is_active: true
  },
  {
    id: "prod_ginger_root",
    supplier_id: "sup_01h8x1",
    sku: "GINGER-ROOT",
    name: "Fresh ginger roots",
    category: "Produce",
    price_per_unit: 19.50,
    unit_type: "3kg box",
    aliases: ["ginger", "ginger root", "fresh ginger", "ginger roots"],
    is_active: true
  },
  {
    id: "prod_carrots_sweet",
    supplier_id: "sup_01h8x1",
    sku: "CARROTS-SWEET",
    name: "Sweet orange carrots",
    category: "Produce",
    price_per_unit: 9.80,
    unit_type: "10kg sack",
    aliases: ["carrots", "carrot", "sweet carrots", "orange carrots", "carrot sack"],
    is_active: true
  },
  {
    id: "prod_lettuce_ice",
    supplier_id: "sup_01h8x1",
    sku: "LETTUCE-ICEBERG",
    name: "Crisp iceberg lettuce",
    category: "Produce",
    price_per_unit: 14.50,
    unit_type: "12-unit box",
    aliases: ["lettuce", "iceberg lettuce", "crisp lettuce", "iceberg", "lettuces"],
    is_active: true
  },
  {
    id: "prod_spinach_baby",
    supplier_id: "sup_01h8x1",
    sku: "SPINACH-BABY",
    name: "Tender baby spinach leaves",
    category: "Produce",
    price_per_unit: 8.90,
    unit_type: "1kg bag",
    aliases: ["spinach", "baby spinach", "spinach bag", "fresh spinach", "spinach leaves"],
    is_active: true
  },
  {
    id: "prod_cucumber_green",
    supplier_id: "sup_01h8x1",
    sku: "CUCUMBER-GREEN",
    name: "Fresh green cucumbers",
    category: "Produce",
    price_per_unit: 8.50,
    unit_type: "5kg box",
    aliases: ["cucumbers", "cucumber", "green cucumbers", "salad cucumbers"],
    is_active: true
  },
  {
    id: "prod_mushroom_white",
    supplier_id: "sup_01h8x1",
    sku: "MUSHROOM-WHITE",
    name: "White button mushrooms",
    category: "Produce",
    price_per_unit: 11.80,
    unit_type: "3kg box",
    aliases: ["mushrooms", "white mushrooms", "button mushrooms", "mushroom", "fresh mushrooms"],
    is_active: true
  },
  {
    id: "prod_potato_sweet",
    supplier_id: "sup_01h8x1",
    sku: "POTATO-SWEET",
    name: "Sweet orange potatoes",
    category: "Produce",
    price_per_unit: 16.50,
    unit_type: "10kg sack",
    aliases: ["sweet potatoes", "sweet potato", "yams", "sweet potatos"],
    is_active: true
  },
  {
    id: "prod_onion_red",
    supplier_id: "sup_01h8x1",
    sku: "ONION-RED",
    name: "Spicy red onions",
    category: "Produce",
    price_per_unit: 12.00,
    unit_type: "10kg sack",
    aliases: ["red onions", "red onion", "purple onions", "onion red"],
    is_active: true
  },
  {
    id: "prod_tomato_cherry",
    supplier_id: "sup_01h8x1",
    sku: "TOMATO-CHERRY",
    name: "Selected cherry tomatoes",
    category: "Produce",
    price_per_unit: 11.50,
    unit_type: "2.5kg box",
    aliases: ["cherry tomatoes", "cherry tomato", "small tomatoes", "sweet cherry tomatoes"],
    is_active: true
  },
  {
    id: "prod_banana_cav",
    supplier_id: "sup_01h8x1",
    sku: "BANANAS-CAVENDISH",
    name: "Premium Cavendish bananas",
    category: "Produce",
    price_per_unit: 21.00,
    unit_type: "18kg box",
    aliases: ["bananas", "banana", "cavendish bananas", "yellow bananas"],
    is_active: true
  },
  {
    id: "prod_apple_gala",
    supplier_id: "sup_01h8x1",
    sku: "APPLES-GALA",
    name: "Gala red apples selected",
    category: "Produce",
    price_per_unit: 16.20,
    unit_type: "10kg box",
    aliases: ["apples", "apple", "gala apples", "red apples", "fresh apples"],
    is_active: true
  },
  {
    id: "prod_orange_juice",
    supplier_id: "sup_01h8x1",
    sku: "ORANGES-JUICE",
    name: "Selected oranges for juicing",
    category: "Produce",
    price_per_unit: 13.80,
    unit_type: "15kg sack",
    aliases: ["oranges", "orange", "juice oranges", "juicing oranges", "orange sack"],
    is_active: true
  },
  {
    id: "prod_pineapple_sw",
    supplier_id: "sup_01h8x1",
    sku: "PINEAPPLE-SWEET",
    name: "Premium sweet pineapples",
    category: "Produce",
    price_per_unit: 15.50,
    unit_type: "6-unit box",
    aliases: ["pineapples", "pineapple", "sweet pineapples", "fresh pineapples"],
    is_active: true
  },
  {
    id: "prod_berries_mix",
    supplier_id: "sup_01h8x1",
    sku: "BERRIES-MIXED",
    name: "Fresh mixed berries tray",
    category: "Produce",
    price_per_unit: 24.80,
    unit_type: "2kg box",
    aliases: ["mixed berries", "berries", "berry box", "strawberries blueberries", "raspberries"],
    is_active: true
  },

  // ==========================================
  // --- 2. FISH & MEAT ---
  // ==========================================
  {
    id: "prod_pollo_pech",
    supplier_id: "sup_01h8x1",
    sku: "CHICKEN-BREAST",
    name: "Boneless chicken breast",
    category: "Fish & Meat",
    price_per_unit: 32.00,
    unit_type: "5kg box",
    aliases: ["chicken breast", "chicken", "poultry", "fresh chicken", "pechuga", "chicken breasts", "boneless chicken"],
    is_active: true
  },
  {
    id: "prod_chicken_wings",
    supplier_id: "sup_01h8x1",
    sku: "CHICKEN-WINGS",
    name: "Crispy chicken wings",
    category: "Fish & Meat",
    price_per_unit: 26.50,
    unit_type: "10kg box",
    aliases: ["chicken wings", "wings", "poultry wings", "fresh wings"],
    is_active: true
  },
  {
    id: "prod_ter_hamb",
    supplier_id: "sup_01h8x1",
    sku: "BEEF-BURGER",
    name: "Gourmet beef burger patties",
    category: "Fish & Meat",
    price_per_unit: 45.00,
    unit_type: "30-unit box",
    aliases: ["beef burgers", "burgers", "burger patties", "hamburger patties", "beef burger", "meat", "burguer patties"],
    is_active: true
  },
  {
    id: "prod_beef_ribeye",
    supplier_id: "sup_01h8x1",
    sku: "BEEF-RIBEYE",
    name: "Selected Angus beef ribeye steak",
    category: "Fish & Meat",
    price_per_unit: 95.00,
    unit_type: "5kg box",
    aliases: ["ribeye steak", "ribeye", "angus ribeye", "beef ribeye", "rib-eye", "angus beef ribeye"],
    is_active: true
  },
  {
    id: "prod_beef_strip",
    supplier_id: "sup_01h8x1",
    sku: "BEEF-STRIPLOIN",
    name: "Striploin beef steak wholesale",
    category: "Fish & Meat",
    price_per_unit: 88.00,
    unit_type: "5kg box",
    aliases: ["striploin steak", "striploin", "beef striploin", "sirloin steak", "sirloin", "new york strip"],
    is_active: true
  },
  {
    id: "prod_pork_loin",
    supplier_id: "sup_01h8x1",
    sku: "PORK-LOIN",
    name: "Boneless pork loin center cut",
    category: "Fish & Meat",
    price_per_unit: 36.00,
    unit_type: "6kg box",
    aliases: ["pork loin", "boneless pork loin", "pork", "lomo de cerdo", "pork cutlet loin"],
    is_active: true
  },
  {
    id: "prod_pork_bacon",
    supplier_id: "sup_01h8x1",
    sku: "PORK-BACON",
    name: "Premium smoked bacon strips",
    category: "Fish & Meat",
    price_per_unit: 29.50,
    unit_type: "4kg box",
    aliases: ["bacon strips", "smoked bacon", "bacon", "pork bacon", "sliced bacon"],
    is_active: true
  },
  {
    id: "prod_salmon_fillet",
    supplier_id: "sup_01h8x1",
    sku: "SALMON-FILLET",
    name: "Fresh Atlantic salmon fillets",
    category: "Fish & Meat",
    price_per_unit: 78.00,
    unit_type: "5kg box",
    aliases: ["salmon fillets", "salmon", "fresh salmon", "atlantic salmon", "salmon fillet", "fish fillet salmon"],
    is_active: true
  },
  {
    id: "prod_bac_sal",
    supplier_id: "sup_01h8x1",
    sku: "COD-SALTED",
    name: "Salted cod loins desalated",
    category: "Fish & Meat",
    price_per_unit: 75.00,
    unit_type: "5kg box",
    aliases: ["salted cod", "cod loins", "cod", "fish", "bacalao", "fish loins"],
    is_active: true
  },
  {
    id: "prod_shrimp_peeled",
    supplier_id: "sup_01h8x1",
    sku: "SHRIMP-PEELED",
    name: "Peeled and deveined king shrimp",
    category: "Fish & Meat",
    price_per_unit: 62.00,
    unit_type: "5kg box",
    aliases: ["peeled shrimp", "king shrimp", "shrimps", "frozen shrimp", "prawns", "peeled prawns"],
    is_active: true
  },
  {
    id: "prod_tuna_canned",
    supplier_id: "sup_01h8x1",
    sku: "TUNA-CANNED",
    name: "Chunky light tuna in sunflower oil",
    category: "Fish & Meat",
    price_per_unit: 14.50,
    unit_type: "1.5kg tin",
    aliases: ["canned tuna", "tuna tin", "tuna in oil", "light tuna", "tuna cans", "catering tuna"],
    is_active: true
  },
  {
    id: "prod_pork_ribs",
    supplier_id: "sup_01h8x1",
    sku: "PORK-RIBS",
    name: "Heavy-cut baby back pork ribs",
    category: "Fish & Meat",
    price_per_unit: 58.00,
    unit_type: "10kg box",
    aliases: ["pork ribs", "baby back ribs", "ribs", "spare ribs", "bbq ribs"],
    is_active: true
  },
  {
    id: "prod_turkey_breast",
    supplier_id: "sup_01h8x1",
    sku: "TURKEY-BREAST",
    name: "Smoked turkey breast deli slices",
    category: "Fish & Meat",
    price_per_unit: 24.00,
    unit_type: "3kg pack",
    aliases: ["turkey breast", "sliced turkey", "turkey deli", "smoked turkey", "pechuga de pavo"],
    is_active: true
  },
  {
    id: "prod_lamb_chops",
    supplier_id: "sup_01h8x1",
    sku: "LAMB-CHOPS",
    name: "Selected wholesale lamb chops",
    category: "Fish & Meat",
    price_per_unit: 85.00,
    unit_type: "5kg box",
    aliases: ["lamb chops", "lamb cutlets", "lamb chop", "wholesale lamb", "lamb meat"],
    is_active: true
  },
  {
    id: "prod_meatballs_beef",
    supplier_id: "sup_01h8x1",
    sku: "MEATBALLS-BEEF",
    name: "Pre-cooked Italian beef meatballs",
    category: "Fish & Meat",
    price_per_unit: 34.00,
    unit_type: "5kg bag",
    aliases: ["beef meatballs", "meatballs", "italian meatballs", "cooked meatballs"],
    is_active: true
  },

  // ==========================================
  // --- 3. DAIRY & EGGS ---
  // ==========================================
  {
    id: "prod_lec_ente",
    supplier_id: "sup_01h8x1",
    sku: "MILK-WHOLE",
    name: "Premium whole milk 1L",
    category: "Dairy & Eggs",
    price_per_unit: 11.40,
    unit_type: "12-pack box",
    aliases: ["milk", "whole milk", "milk box", "cow milk", "full cream milk", "cartons of milk", "milk 12-pack"],
    is_active: true
  },
  {
    id: "prod_milk_semi",
    supplier_id: "sup_01h8x1",
    sku: "MILK-SEMI",
    name: "Semi-skimmed milk 1L",
    category: "Dairy & Eggs",
    price_per_unit: 10.80,
    unit_type: "12-pack box",
    aliases: ["semi milk", "semi-skimmed milk", "low fat milk", "semi skimmed milk box"],
    is_active: true
  },
  {
    id: "prod_milk_oat",
    supplier_id: "sup_01h8x1",
    sku: "MILK-OAT",
    name: "Barista organic oat milk 1L",
    category: "Dairy & Eggs",
    price_per_unit: 19.20,
    unit_type: "12-pack box",
    aliases: ["oat milk", "barista oat milk", "oat milk box", "organic oat milk", "barista oat"],
    is_active: true
  },
  {
    id: "prod_milk_almond",
    supplier_id: "sup_01h8x1",
    sku: "MILK-ALMOND",
    name: "Unsweetened almond milk 1L",
    category: "Dairy & Eggs",
    price_per_unit: 18.50,
    unit_type: "12-pack box",
    aliases: ["almond milk", "unsweetened almond milk", "almond milk box"],
    is_active: true
  },
  {
    id: "prod_eggs_m",
    supplier_id: "sup_01h8x1",
    sku: "EGGS-M-BULK",
    name: "Medium fresh eggs wholesale",
    category: "Dairy & Eggs",
    price_per_unit: 38.00,
    unit_type: "360-unit box",
    aliases: ["eggs", "fresh eggs", "medium eggs", "bulk eggs", "egg box", "wholesale eggs", "eggs medium"],
    is_active: true
  },
  {
    id: "prod_eggs_l",
    supplier_id: "sup_01h8x1",
    sku: "EGGS-L-BULK",
    name: "Large fresh eggs wholesale",
    category: "Dairy & Eggs",
    price_per_unit: 24.50,
    unit_type: "180-unit box",
    aliases: ["large eggs", "eggs large", "egg box large", "bulk large eggs"],
    is_active: true
  },
  {
    id: "prod_butter_unsalt",
    supplier_id: "sup_01h8x1",
    sku: "BUTTER-UNSALTED",
    name: "Premium unsalted butter block",
    category: "Dairy & Eggs",
    price_per_unit: 34.50,
    unit_type: "5kg box",
    aliases: ["unsalted butter", "butter block", "bulk butter", "butter", "cooking butter"],
    is_active: true
  },
  {
    id: "prod_cream_heavy",
    supplier_id: "sup_01h8x1",
    sku: "CREAM-HEAVY-35",
    name: "Whipping heavy cream 35% fat",
    category: "Dairy & Eggs",
    price_per_unit: 21.00,
    unit_type: "6-pack 1L",
    aliases: ["heavy cream", "whipping cream", "cream 35%", "cooking cream", "cream 1l", "cream pack"],
    is_active: true
  },
  {
    id: "prod_cheese_mozz",
    supplier_id: "sup_01h8x1",
    sku: "CHEESE-MOZZARELLA",
    name: "Shredded low-moisture mozzarella",
    category: "Dairy & Eggs",
    price_per_unit: 28.50,
    unit_type: "5kg bag",
    aliases: ["shredded mozzarella", "mozzarella cheese", "mozzarella pizza", "pizza cheese mozzarella", "bulk mozzarella"],
    is_active: true
  },
  {
    id: "prod_cheese_ched",
    supplier_id: "sup_01h8x1",
    sku: "CHEESE-CHEDDAR",
    name: "Mild white cheddar block",
    category: "Dairy & Eggs",
    price_per_unit: 32.00,
    unit_type: "5kg block",
    aliases: ["cheddar block", "cheddar cheese", "white cheddar", "cheddar cheese block", "mild cheddar"],
    is_active: true
  },
  {
    id: "prod_cheese_parm",
    supplier_id: "sup_01h8x1",
    sku: "CHEESE-PARMESAN",
    name: "Aged Grana Padano parmesan wheel",
    category: "Dairy & Eggs",
    price_per_unit: 64.00,
    unit_type: "4kg block",
    aliases: ["parmesan cheese", "parmesan block", "grana padano", "aged parmesan", "parmigiano reggiano"],
    is_active: true
  },
  {
    id: "prod_cheese_blue",
    supplier_id: "sup_01h8x1",
    sku: "CHEESE-BLUE",
    name: "Traditional creamy blue cheese",
    category: "Dairy & Eggs",
    price_per_unit: 22.00,
    unit_type: "2kg wheel",
    aliases: ["blue cheese", "creamy blue cheese", "cabrales", "roquefort", "gorgonzola"],
    is_active: true
  },
  {
    id: "prod_cheese_goat",
    supplier_id: "sup_01h8x1",
    sku: "CHEESE-GOAT",
    name: "Soft goat cheese log wholesale",
    category: "Dairy & Eggs",
    price_per_unit: 14.80,
    unit_type: "1kg log",
    aliases: ["goat cheese", "goat cheese log", "rulo de cabra", "soft goat cheese"],
    is_active: true
  },
  {
    id: "prod_cheese_cream",
    supplier_id: "sup_01h8x1",
    sku: "CHEESE-CREAM",
    name: "Cream cheese spread bulk tub",
    category: "Dairy & Eggs",
    price_per_unit: 12.50,
    unit_type: "2kg tub",
    aliases: ["cream cheese", "philadelphia cheese", "cream cheese tub", "cheesecake cheese", "bulk cream cheese"],
    is_active: true
  },
  {
    id: "prod_yogurt_greek",
    supplier_id: "sup_01h8x1",
    sku: "YOGURT-GREEK",
    name: "Authentic plain Greek yogurt",
    category: "Dairy & Eggs",
    price_per_unit: 16.00,
    unit_type: "5kg tub",
    aliases: ["greek yogurt", "plain yogurt", "yogurt tub", "greek yogurt bulk"],
    is_active: true
  },

  // ==========================================
  // --- 4. BEVERAGES ---
  // ==========================================
  {
    id: "prod_agu_lan",
    supplier_id: "sup_01h8x1",
    sku: "WATER-MINERAL-1.5L",
    name: "Lanjaron mineral water 1.5L",
    category: "Beverages",
    price_per_unit: 4.80,
    unit_type: "6-bottle box",
    aliases: ["lanjaron water", "lanjaron water box", "water 1.5l", "lanjaron", "waters", "lanjaron box", "mineral water"],
    is_active: true
  },
  {
    id: "prod_water_spark",
    supplier_id: "sup_01h8x1",
    sku: "WATER-SPARKLING-1L",
    name: "Sparkling mineral water 1L",
    category: "Beverages",
    price_per_unit: 7.20,
    unit_type: "12-bottle box",
    aliases: ["sparkling water", "fizzy water", "carbonated water", "sparkling water box", "water sparkling"],
    is_active: true
  },
  {
    id: "prod_coc_cola",
    supplier_id: "sup_01h8x1",
    sku: "COKE-CAN",
    name: "Coca-Cola Classic cans 330ml",
    category: "Beverages",
    price_per_unit: 16.80,
    unit_type: "24-can pack",
    aliases: ["coca cola", "coke", "coke cans", "coca-cola", "sodas", "soft drinks", "cokes", "coca cola cans", "classic coke"],
    is_active: true
  },
  {
    id: "prod_coc_cola_1l",
    supplier_id: "sup_01h8x1",
    sku: "COKE-1L",
    name: "Coca-Cola Classic 1L bottles",
    category: "Beverages",
    price_per_unit: 10.50,
    unit_type: "6-bottle pack",
    aliases: ["coke 1l", "coca cola 1l", "1 liter coke", "coke 1 liter", "coca-cola 1l", "1l coke", "coca cola bottles"],
    is_active: true
  },
  {
    id: "prod_coke_zero_can",
    supplier_id: "sup_01h8x1",
    sku: "COKE-ZERO-CAN",
    name: "Coca-Cola Zero Sugar cans 330ml",
    category: "Beverages",
    price_per_unit: 17.20,
    unit_type: "24-can pack",
    aliases: ["coke zero", "coca cola zero", "coke zero cans", "zero coke", "coca-cola zero sugar"],
    is_active: true
  },
  {
    id: "prod_sprite_can",
    supplier_id: "sup_01h8x1",
    sku: "SPRITE-CAN",
    name: "Sprite Lemon-Lime cans 330ml",
    category: "Beverages",
    price_per_unit: 16.80,
    unit_type: "24-can pack",
    aliases: ["sprite", "sprite cans", "lemon lime soda", "sprite pack"],
    is_active: true
  },
  {
    id: "prod_fanta_orange",
    supplier_id: "sup_01h8x1",
    sku: "FANTA-ORANGE-CAN",
    name: "Fanta Orange cans 330ml",
    category: "Beverages",
    price_per_unit: 16.80,
    unit_type: "24-can pack",
    aliases: ["fanta", "fanta orange", "orange fanta", "fanta cans"],
    is_active: true
  },
  {
    id: "prod_juice_orange",
    supplier_id: "sup_01h8x1",
    sku: "JUICE-ORANGE-1L",
    name: "Premium squeezed orange juice 1L",
    category: "Beverages",
    price_per_unit: 14.50,
    unit_type: "10-bottle box",
    aliases: ["orange juice", "squeezed orange juice", "oj juice", "orange juice bottles", "zumos de naranja"],
    is_active: true
  },
  {
    id: "prod_juice_apple",
    supplier_id: "sup_01h8x1",
    sku: "JUICE-APPLE-1L",
    name: "Clear apple juice 100% 1L",
    category: "Beverages",
    price_per_unit: 12.00,
    unit_type: "10-bottle box",
    aliases: ["apple juice", "juice apple", "apple juice box", "zumo de manzana"],
    is_active: true
  },
  {
    id: "prod_juice_pine",
    supplier_id: "sup_01h8x1",
    sku: "JUICE-PINEAPPLE-1L",
    name: "Sweet pineapple juice 1L",
    category: "Beverages",
    price_per_unit: 13.00,
    unit_type: "10-bottle box",
    aliases: ["pineapple juice", "zumo de pina", "pineapple juice box"],
    is_active: true
  },
  {
    id: "prod_red_bull",
    supplier_id: "sup_01h8x1",
    sku: "ENERGY-DRINK-250",
    name: "Red Bull Energy Drink cans 250ml",
    category: "Beverages",
    price_per_unit: 28.80,
    unit_type: "24-can pack",
    aliases: ["red bull", "redbull", "energy drinks", "red bull cans", "energy drink red bull"],
    is_active: true
  },
  {
    id: "prod_beer_lager",
    supplier_id: "sup_01h8x1",
    sku: "BEER-LAGER-CAN",
    name: "Premium lager beer cans 330ml",
    category: "Beverages",
    price_per_unit: 22.00,
    unit_type: "24-can pack",
    aliases: ["lager beer", "beer cans", "lager cans", "beers", "mahou", "estrellas"],
    is_active: true
  },
  {
    id: "prod_beer_ipa",
    supplier_id: "sup_01h8x1",
    sku: "BEER-IPA-BOTTLE",
    name: "Selected craft IPA bottles 330ml",
    category: "Beverages",
    price_per_unit: 36.00,
    unit_type: "24-bottle box",
    aliases: ["ipa beer", "craft beer", "ipa bottles", "ipa craft beer"],
    is_active: true
  },
  {
    id: "prod_coffee_beans",
    supplier_id: "sup_01h8x1",
    sku: "COFFEE-BEANS-1KG",
    name: "Dark roast Arabica coffee beans",
    category: "Beverages",
    price_per_unit: 18.50,
    unit_type: "1kg bag",
    aliases: ["coffee beans", "coffee bag", "espresso beans", "arabica coffee", "dark roast coffee"],
    is_active: true
  },
  {
    id: "prod_tea_english",
    supplier_id: "sup_01h8x1",
    sku: "TEA-ENGLISH-100",
    name: "English Breakfast tea bags",
    category: "Beverages",
    price_per_unit: 6.80,
    unit_type: "100-pack box",
    aliases: ["tea bags", "english breakfast tea", "tea box", "black tea", "breakfast tea"],
    is_active: true
  },

  // ==========================================
  // --- 5. OILS, FATS & CONDIMENTS ---
  // ==========================================
  {
    id: "prod_ace_oliv_5l",
    supplier_id: "sup_01h8x1",
    sku: "OIL-OLIVE-5L",
    name: "Extra virgin olive oil 5L",
    category: "Oils, Fats & Condiments",
    price_per_unit: 42.50,
    unit_type: "carboy",
    aliases: ["olive oil 5l", "5l olive oil", "evoo 5l", "ACE-OL-5", "olive oil", "evoo", "liquid gold", "oil", "cooking oil"],
    is_active: true
  },
  {
    id: "prod_ace_gira_25l",
    supplier_id: "sup_01h8x1",
    sku: "OIL-SUNFLOWER-25L",
    name: "Sunflower frying oil 25L",
    category: "Oils, Fats & Condiments",
    price_per_unit: 38.00,
    unit_type: "25L drum",
    aliases: ["sunflower oil", "sunflower oil 25l", "frying oil", "girasol oil", "sunflower", "seed oil"],
    is_active: true
  },
  {
    id: "prod_oil_pomace",
    supplier_id: "sup_01h8x1",
    sku: "OIL-POMACE-5L",
    name: "Olive pomace oil for frying 5L",
    category: "Oils, Fats & Condiments",
    price_per_unit: 24.50,
    unit_type: "carboy",
    aliases: ["pomace oil", "frying olive oil", "olive oil pomace", "aceite de orujo"],
    is_active: true
  },
  {
    id: "prod_vinegar_bal",
    supplier_id: "sup_01h8x1",
    sku: "VINEGAR-BALSAMIC",
    name: "Aged balsamic vinegar of Modena",
    category: "Oils, Fats & Condiments",
    price_per_unit: 16.20,
    unit_type: "6-pack 1L",
    aliases: ["balsamic vinegar", "balsamic Modena", "balsamic vinegar pack", "vinagre balsamico"],
    is_active: true
  },
  {
    id: "prod_vinegar_white",
    supplier_id: "sup_01h8x1",
    sku: "VINEGAR-WHITE",
    name: "Standard white wine vinegar",
    category: "Oils, Fats & Condiments",
    price_per_unit: 7.80,
    unit_type: "6-pack 1L",
    aliases: ["white vinegar", "wine vinegar", "white wine vinegar", "vinagre de vino"],
    is_active: true
  },
  {
    id: "prod_ketchup_bulk",
    supplier_id: "sup_01h8x1",
    sku: "KETCHUP-BULK",
    name: "Selected tomato ketchup squeeze bottle",
    category: "Oils, Fats & Condiments",
    price_per_unit: 11.50,
    unit_type: "5kg bottle",
    aliases: ["bulk ketchup", "ketchup tub", "tomato ketchup", "ketchup squeeze", "ketchup bottle"],
    is_active: true
  },
  {
    id: "prod_mayo_bulk",
    supplier_id: "sup_01h8x1",
    sku: "MAYONNAISE-BULK",
    name: "Real creamy mayonnaise catering tub",
    category: "Oils, Fats & Condiments",
    price_per_unit: 14.80,
    unit_type: "5kg tub",
    aliases: ["bulk mayo", "mayonnaise tub", "catering mayonnaise", "mayo tub", "creamy mayo"],
    is_active: true
  },
  {
    id: "prod_mustard_dijon",
    supplier_id: "sup_01h8x1",
    sku: "MUSTARD-DIJON",
    name: "Authentic Dijon mustard jar",
    category: "Oils, Fats & Condiments",
    price_per_unit: 9.20,
    unit_type: "1kg jar",
    aliases: ["dijon mustard", "french mustard", "dijon jar", "mustard jar"],
    is_active: true
  },
  {
    id: "prod_sauce_bbq",
    supplier_id: "sup_01h8x1",
    sku: "SAUCE-BBQ",
    name: "Hickory smoked BBQ sauce jug",
    category: "Oils, Fats & Condiments",
    price_per_unit: 13.50,
    unit_type: "5kg jug",
    aliases: ["bbq sauce", "barbecue sauce", "bbq jug", "catering bbq sauce"],
    is_active: true
  },
  {
    id: "prod_sauce_soy",
    supplier_id: "sup_01h8x1",
    sku: "SAUCE-SOY-5L",
    name: "Premium dark soy sauce bulk",
    category: "Oils, Fats & Condiments",
    price_per_unit: 18.00,
    unit_type: "5L carboy",
    aliases: ["soy sauce", "bulk soy sauce", "dark soy sauce", "soy sauce 5L"],
    is_active: true
  },
  {
    id: "prod_sriracha",
    supplier_id: "sup_01h8x1",
    sku: "SAUCE-HOT-SRIRACHA",
    name: "Spicy Sriracha chili sauce",
    category: "Oils, Fats & Condiments",
    price_per_unit: 38.00,
    unit_type: "12-pack 500ml",
    aliases: ["sriracha", "sriracha sauce", "hot sauce sriracha", "sriracha bottles", "spicy chili sauce"],
    is_active: true
  },
  {
    id: "prod_salt_fine",
    supplier_id: "sup_01h8x1",
    sku: "SALT-FINE-10K",
    name: "Fine sea salt food service grade",
    category: "Oils, Fats & Condiments",
    price_per_unit: 6.50,
    unit_type: "10kg sack",
    aliases: ["fine salt", "sea salt sack", "salt sack", "cooking salt", "bulk salt"],
    is_active: true
  },
  {
    id: "prod_pepper_black",
    supplier_id: "sup_01h8x1",
    sku: "PEPPER-BLACK-1K",
    name: "Whole black peppercorns",
    category: "Oils, Fats & Condiments",
    price_per_unit: 15.00,
    unit_type: "1kg jar",
    aliases: ["black pepper", "peppercorns", "whole black pepper", "pepper jar"],
    is_active: true
  },

  // ==========================================
  // --- 6. FLOUR, GRAINS & BAKING ---
  // ==========================================
  {
    id: "prod_har_fuer",
    supplier_id: "sup_01h8x1",
    sku: "FLOUR-STRONG",
    name: "High-gluten premium flour",
    category: "Flour, Grains & Baking",
    price_per_unit: 26.80,
    unit_type: "25kg sack",
    aliases: ["high-gluten flour", "flour sack", "flour", "strong flour", "premium flour", "wheat flour", "baking flour"],
    is_active: true
  },
  {
    id: "prod_sem_trig",
    supplier_id: "sup_01h8x1",
    sku: "SEMOLINA-DURUM",
    name: "Fine Durum wheat semolina",
    category: "Flour, Grains & Baking",
    price_per_unit: 28.50,
    unit_type: "25kg sack",
    aliases: ["semolina", "semolina flour", "pasta semolina", "durum flour", "durum wheat semolina"],
    is_active: true
  },
  {
    id: "prod_flour_pastry",
    supplier_id: "sup_01h8x1",
    sku: "FLOUR-PASTRY",
    name: "Fine pastry and sponge flour",
    category: "Flour, Grains & Baking",
    price_per_unit: 12.80,
    unit_type: "10kg bag",
    aliases: ["pastry flour", "sponge flour", "fine flour", "cake flour bag"],
    is_active: true
  },
  {
    id: "prod_lev_fres",
    supplier_id: "sup_01h8x1",
    sku: "YEAST-FRESH",
    name: "Fresh baker's yeast block",
    category: "Flour, Grains & Baking",
    price_per_unit: 5.40,
    unit_type: "1kg block",
    aliases: ["yeast", "fresh yeast", "yeast block", "baker yeast", "yeasts", "baking yeast"],
    is_active: true
  },
  {
    id: "prod_yeast_dry",
    supplier_id: "sup_01h8x1",
    sku: "YEAST-DRY-500",
    name: "Instant active dry yeast pack",
    category: "Flour, Grains & Baking",
    price_per_unit: 7.80,
    unit_type: "500g vacuum pack",
    aliases: ["dry yeast", "instant yeast", "active yeast pack", "baking dry yeast"],
    is_active: true
  },
  {
    id: "prod_rice_arb",
    supplier_id: "sup_01h8x1",
    sku: "RICE-ARBORIO",
    name: "Arborio risotto premium rice",
    category: "Flour, Grains & Baking",
    price_per_unit: 14.50,
    unit_type: "5kg bag",
    aliases: ["arborio rice", "risotto rice", "arborio bag", "italian rice"],
    is_active: true
  },
  {
    id: "prod_rice_jas",
    supplier_id: "sup_01h8x1",
    sku: "RICE-JASMINE",
    name: "Fragrant Jasmine white rice",
    category: "Flour, Grains & Baking",
    price_per_unit: 34.00,
    unit_type: "20kg sack",
    aliases: ["jasmine rice", "fragrant rice", "jasmine sack", "white rice sack"],
    is_active: true
  },
  {
    id: "prod_pasta_spag",
    supplier_id: "sup_01h8x1",
    sku: "PASTA-SPAGHETTI",
    name: "Bronze-cut Spaghetti semolina",
    category: "Flour, Grains & Baking",
    price_per_unit: 10.50,
    unit_type: "5kg box",
    aliases: ["spaghetti pasta", "spaghetti", "bulk spaghetti", "spaghetti box"],
    is_active: true
  },
  {
    id: "prod_pasta_penne",
    supplier_id: "sup_01h8x1",
    sku: "PASTA-PENNE",
    name: "Penne Rigate durum wheat pasta",
    category: "Flour, Grains & Baking",
    price_per_unit: 10.50,
    unit_type: "5kg box",
    aliases: ["penne rigate", "penne pasta", "penne", "bulk penne"],
    is_active: true
  },
  {
    id: "prod_pasta_macaroni",
    supplier_id: "sup_01h8x1",
    sku: "PASTA-MACARONI",
    name: "Traditional elbow macaroni",
    category: "Flour, Grains & Baking",
    price_per_unit: 10.50,
    unit_type: "5kg box",
    aliases: ["macaroni pasta", "macaroni", "elbow macaroni", "bulk macaroni"],
    is_active: true
  },
  {
    id: "prod_sugar_white",
    supplier_id: "sup_01h8x1",
    sku: "SUGAR-WHITE-25K",
    name: "Fine white granulated sugar",
    category: "Flour, Grains & Baking",
    price_per_unit: 22.00,
    unit_type: "25kg sack",
    aliases: ["white sugar", "sugar sack", "granulated sugar", "sugar 25kg", "bulk sugar"],
    is_active: true
  },
  {
    id: "prod_sugar_brown",
    supplier_id: "sup_01h8x1",
    sku: "SUGAR-BROWN-10K",
    name: "Golden brown cane sugar",
    category: "Flour, Grains & Baking",
    price_per_unit: 14.80,
    unit_type: "10kg bag",
    aliases: ["brown sugar", "cane sugar", "brown sugar bag", "golden sugar"],
    is_active: true
  },
  {
    id: "prod_choco_chips",
    supplier_id: "sup_01h8x1",
    sku: "CHOCOLATE-CHIPS",
    name: "Semi-sweet chocolate baking chips",
    category: "Flour, Grains & Baking",
    price_per_unit: 29.50,
    unit_type: "5kg bag",
    aliases: ["chocolate chips", "baking chips", "chocolate bag", "semi sweet chocolate"],
    is_active: true
  },

  // ==========================================
  // --- 7. CANNED & PANTRY STAPLES ---
  // ==========================================
  {
    id: "prod_tomato_crush",
    supplier_id: "sup_01h8x1",
    sku: "TOMATO-CRUSHED",
    name: "Crushed Italian tomatoes in juice",
    category: "Canned & Pantry Staples",
    price_per_unit: 8.50,
    unit_type: "3kg tin",
    aliases: ["crushed tomatoes", "canned tomatoes", "tomato tin", "italian tomatoes tin", "tomato pulp"],
    is_active: true
  },
  {
    id: "prod_tomato_paste",
    supplier_id: "sup_01h8x1",
    sku: "TOMATO-PASTE",
    name: "Concentrated double-refined tomato paste",
    category: "Canned & Pantry Staples",
    price_per_unit: 4.80,
    unit_type: "1kg tin",
    aliases: ["tomato paste", "concentrated tomato", "tomato paste tin"],
    is_active: true
  },
  {
    id: "prod_beans_kidney",
    supplier_id: "sup_01h8x1",
    sku: "BEANS-KIDNEY-BULK",
    name: "Red kidney beans cooked in water",
    category: "Canned & Pantry Staples",
    price_per_unit: 6.80,
    unit_type: "3kg tin",
    aliases: ["kidney beans", "red kidney beans", "canned beans", "bulk kidney beans"],
    is_active: true
  },
  {
    id: "prod_chickpeas_bulk",
    supplier_id: "sup_01h8x1",
    sku: "CHICKPEAS-BULK",
    name: "Premium cooked chickpeas",
    category: "Canned & Pantry Staples",
    price_per_unit: 6.20,
    unit_type: "3kg tin",
    aliases: ["cooked chickpeas", "chickpeas tin", "canned chickpeas", "bulk chickpeas"],
    is_active: true
  },
  {
    id: "prod_olives_green",
    supplier_id: "sup_01h8x1",
    sku: "OLIVES-GREEN-PITTED",
    name: "Pitted Manzanilla green olives",
    category: "Canned & Pantry Staples",
    price_per_unit: 16.50,
    unit_type: "5kg tub",
    aliases: ["green olives", "pitted olives", "manzanilla olives", "olives green bulk"],
    is_active: true
  },
  {
    id: "prod_olives_black",
    supplier_id: "sup_01h8x1",
    sku: "OLIVES-BLACK-SLICED",
    name: "Sliced Hojiblanca black olives",
    category: "Canned & Pantry Staples",
    price_per_unit: 9.80,
    unit_type: "3kg tin",
    aliases: ["black olives", "sliced olives", "canned olives black", "olives black sliced"],
    is_active: true
  },
  {
    id: "prod_artichoke",
    supplier_id: "sup_01h8x1",
    sku: "ARTICHOKE-HEARTS",
    name: "Artichoke hearts in brine",
    category: "Canned & Pantry Staples",
    price_per_unit: 18.20,
    unit_type: "3kg tin",
    aliases: ["artichoke hearts", "canned artichokes", "artichokes in brine", "artichoke tin"],
    is_active: true
  },
  {
    id: "prod_coconut_milk",
    supplier_id: "sup_01h8x1",
    sku: "COCONUT-MILK-BULK",
    name: "Premium rich coconut milk",
    category: "Canned & Pantry Staples",
    price_per_unit: 19.50,
    unit_type: "12-pack 400ml",
    aliases: ["coconut milk", "coconut milk tins", "coconut milk box", "creamy coconut milk"],
    is_active: true
  },
  {
    id: "prod_sweetcorn",
    supplier_id: "sup_01h8x1",
    sku: "SWEETCORN-BULK",
    name: "Sweet kernel corn in brine",
    category: "Canned & Pantry Staples",
    price_per_unit: 7.20,
    unit_type: "3kg tin",
    aliases: ["canned sweetcorn", "kernel corn", "sweetcorn tin", "bulk sweetcorn"],
    is_active: true
  },

  // ==========================================
  // --- 8. KITCHEN & CLEANING SUPPLIES ---
  // ==========================================
  {
    id: "prod_napkins_white",
    supplier_id: "sup_01h8x1",
    sku: "NAPKINS-WHITE",
    name: "Bulk 2-ply white table napkins",
    category: "Kitchen & Cleaning Supplies",
    price_per_unit: 22.00,
    unit_type: "2000-pack box",
    aliases: ["white napkins", "table napkins", "paper napkins", "bulk napkins", "napkins pack"],
    is_active: true
  },
  {
    id: "prod_foil_alum",
    supplier_id: "sup_01h8x1",
    sku: "FOIL-ALUMINUM",
    name: "Heavy-duty catering aluminum foil",
    category: "Kitchen & Cleaning Supplies",
    price_per_unit: 14.50,
    unit_type: "150m roll",
    aliases: ["aluminum foil", "tin foil", "catering foil", "foil roll", "silver foil"],
    is_active: true
  },
  {
    id: "prod_film_cling",
    supplier_id: "sup_01h8x1",
    sku: "FILM-CLING",
    name: "Professional PVC food wrap dispenser",
    category: "Kitchen & Cleaning Supplies",
    price_per_unit: 12.80,
    unit_type: "300m roll",
    aliases: ["cling film", "food wrap", "plastic wrap", "film roll", "saran wrap"],
    is_active: true
  },
  {
    id: "prod_trash_bags",
    supplier_id: "sup_01h8x1",
    sku: "TRASH-BAGS-120L",
    name: "Heavy-duty black garbage bags 120L",
    category: "Kitchen & Cleaning Supplies",
    price_per_unit: 16.50,
    unit_type: "100-pack box",
    aliases: ["trash bags", "garbage bags", "bin bags", "black sacks", "heavy duty bin liners"],
    is_active: true
  },
  {
    id: "prod_soap_dish",
    supplier_id: "sup_01h8x1",
    sku: "SOAP-DISH-5L",
    name: "Concentrated hand dishwashing liquid 5L",
    category: "Kitchen & Cleaning Supplies",
    price_per_unit: 9.80,
    unit_type: "5L carboy",
    aliases: ["dish soap", "washing up liquid", "dishwashing liquid bulk", "soap 5L", "dishwashing soap"],
    is_active: true
  },
  {
    id: "prod_cleaner_surf",
    supplier_id: "sup_01h8x1",
    sku: "CLEANER-SURFACE",
    name: "Multi-surface antibacterial cleaner spray",
    category: "Kitchen & Cleaning Supplies",
    price_per_unit: 13.80,
    unit_type: "6-pack 750ml",
    aliases: ["surface cleaner", "cleaning spray", "antibacterial spray", "multi surface spray"],
    is_active: true
  },
  {
    id: "prod_cleaner_floor",
    supplier_id: "sup_01h8x1",
    sku: "CLEANER-FLOOR-5L",
    name: "Professional pine floor liquid cleaner 5L",
    category: "Kitchen & Cleaning Supplies",
    price_per_unit: 10.20,
    unit_type: "5L carboy",
    aliases: ["floor cleaner", "pine floor cleaner", "liquid floor cleaner", "floor liquid bulk"],
    is_active: true
  },
  {
    id: "prod_gloves_nit",
    supplier_id: "sup_01h8x1",
    sku: "GLOVES-NITRILE",
    name: "Powder-free blue nitrile gloves size M",
    category: "Kitchen & Cleaning Supplies",
    price_per_unit: 29.50,
    unit_type: "1000-pack box",
    aliases: ["nitrile gloves", "blue gloves", "disposable gloves", "gloves box medium", "nitrile gloves M"],
    is_active: true
  }
];

const CORE_CATALOG = RAW_CATALOG.map(c => {
  if (c.category === "Produce") c.vendor_id = "vend_agro";
  else if (c.category === "Fish & Meat") c.vendor_id = "vend_meat";
  else if (c.category === "Dairy & Eggs") c.vendor_id = "vend_dairy";
  else if (c.category === "Beverages") c.vendor_id = "vend_bev";
  else c.vendor_id = "vend_agro";
  return c;
});

function generateMegaCatalog() {
  const catalog = [...CORE_CATALOG];
  const targetCount = 1050;
  
  const generatorSpecs = {
    "Produce": {
      descriptors: ["Organic", "Premium", "Fresh", "Selected", "Jumbo", "Sweet", "Mini", "Local-farm", "Green", "Red"],
      nouns: ["Garlic", "Ginger", "Carrots", "Lettuce", "Spinach", "Cucumbers", "Mushrooms", "Sweet Potatoes", "Bananas", "Apples", "Oranges", "Pineapples", "Strawberries", "Blueberries", "Broccoli", "Cauliflower", "Zucchini", "Eggplant", "Celery", "Asparagus", "Kale", "Mint", "Cilantro", "Onions", "Tomatoes", "Potatoes", "Avocados", "Lemons", "Limes", "Peppers"],
      brands: ["Nature's Finest", "SunGrow Farms", "Earth's Bounty", "Fresh Valley", "Green Harvest"],
      units: ["5kg box", "10kg box", "15kg crate", "20kg sack", "2.5kg tray", "12-unit crate"],
      basePriceMin: 3.50,
      basePriceMax: 28.00
    },
    "Fish & Meat": {
      descriptors: ["Premium", "Selected", "Smoked", "Cured", "Halal", "Organic", "Catering-cut", "Gourmet", "Tender", "Boneless"],
      nouns: ["Chicken Breast", "Chicken Wings", "Beef Burger patties", "Ribeye Steak", "Striploin Steak", "Pork Loin", "Bacon strips", "Salmon Fillet", "Desalated Cod", "King Shrimp", "Baby back pork ribs", "Turkey Breast slices", "Lamb chops", "Beef meatballs", "Pork Belly", "Duck Breast", "Pork chops", "Ground beef", "Veal cutlets", "Sea bass fillet"],
      brands: ["Angus Gold", "Ocean Harvest", "Valley Farms", "Iberian Premium", "Highland Meats"],
      units: ["5kg box", "10kg box", "6kg box", "4kg box", "3kg pack", "5kg bag", "10kg crate"],
      basePriceMin: 22.00,
      basePriceMax: 110.00
    },
    "Dairy & Eggs": {
      descriptors: ["Premium", "Whole", "Semi-skimmed", "Organic", "Salted", "Unsalted", "Aged", "Creamy", "Shredded", "Soft"],
      nouns: ["Whole Milk", "Semi-skimmed Milk", "Oat Milk", "Almond Milk", "Medium Eggs", "Large Eggs", "Butter block", "Heavy Whipping Cream", "Mozzarella cheese", "Cheddar block", "Parmesan block", "Blue cheese", "Goat cheese log", "Cream cheese", "Greek Yogurt", "Gouda Cheese", "Brie Cheese", "Feta Cheese", "Sour Cream", "Mascarpone cheese"],
      brands: ["Alpine Dairy", "Lactalis Bulk", "Happy Hens Farms", "Catering Choice", "Golden Creamery"],
      units: ["12-pack box", "360-unit box", "180-unit box", "5kg box", "6-pack 1L", "5kg bag", "5kg block", "4kg block", "2kg wheel", "1kg log", "2kg tub", "5kg tub"],
      basePriceMin: 5.50,
      basePriceMax: 65.00
    },
    "Beverages": {
      descriptors: ["Classic", "Zero Sugar", "Organic", "Premium", "Cold-pressed", "Selected", "Dark Roast", "Pure", "Artisan", "Sparkling"],
      nouns: ["Mineral Water", "Sparkling Water", "Classic Cola", "Zero Cola", "Sprite Soda", "Fanta Orange", "Orange Juice", "Apple Juice", "Pineapple Juice", "Energy Drink", "Lager Beer", "Craft IPA", "Coffee Beans", "Breakfast Tea", "Ginger Ale", "Tonic Water", "Lemon Tea", "Grape Juice", "Cranberry Juice", "Barista Espresso"],
      brands: ["ODA Beverage", "Horeca Hydrate", "Sip&Enjoy", "Royal Botanic", "Roasters Select"],
      units: ["6-bottle box", "12-bottle box", "24-can pack", "6-bottle pack", "10-bottle box", "24-bottle box", "1kg bag", "100-pack box"],
      basePriceMin: 4.50,
      basePriceMax: 38.00
    },
    "Oils, Fats & Condiments": {
      descriptors: ["Extra Virgin", "Refined", "Aged", "Catering", "Hickory Smoked", "Spicy", "Fine", "Whole", "Creamy", "Traditional"],
      nouns: ["Olive Oil", "Sunflower Oil", "Pomace Oil", "Balsamic Vinegar", "White Wine Vinegar", "Ketchup", "Mayonnaise", "Dijon Mustard", "BBQ Sauce", "Soy Sauce", "Sriracha Hot Sauce", "Fine Sea Salt", "Black Peppercorns", "Coconut Oil", "Sesame Oil", "Garlic Powder", "Oregano Spice", "Chili Flakes", "Apple Cider Vinegar", "Brown Gravy mix"],
      brands: ["Mediterranean Sun", "Chef's Pantry", "Modena Gold", "BulkMaster", "Spice&Co"],
      units: ["5L carboy", "25L drum", "6-pack 1L", "5kg bottle", "5kg tub", "1kg jar", "5kg jug", "12-pack 500ml", "10kg sack", "1kg bag"],
      basePriceMin: 6.00,
      basePriceMax: 48.00
    },
    "Flour, Grains & Baking": {
      descriptors: ["High-gluten", "Fine", "Instant", "Premium", "Vacuum-pack", "Fragrant", "Bronze-cut", "Granulated", "Semi-sweet", "Organic"],
      nouns: ["Strong Flour", "Durum Semolina", "Pastry Flour", "Baker Yeast fresh", "Dry Yeast", "Arborio Rice", "Jasmine Rice", "Spaghetti Pasta", "Penne Pasta", "Macaroni Pasta", "White Sugar", "Brown Sugar", "Chocolate Chips", "Baking Powder", "Basmati Rice", "Whole Wheat Flour", "Cornstarch", "Cocoa Powder", "Oat Flakes wholesale", "Couscous grains"],
      brands: ["Millstone Premium", "Pasta Royale", "Sweet Life", "Bakers Secret", "Grainlands Bulk"],
      units: ["25kg sack", "10kg bag", "1kg block", "500g pack", "5kg bag", "20kg sack", "5kg box", "10kg sack"],
      basePriceMin: 5.00,
      basePriceMax: 35.00
    },
    "Canned & Pantry Staples": {
      descriptors: ["Italian", "Concentrated", "Cooked", "Premium", "Sliced", "Pitted", "Organic", "Selected", "In Brine", "Canned"],
      nouns: ["Crushed Tomatoes", "Tomato Paste", "Red Kidney Beans", "Cooked Chickpeas", "Pitted Green Olives", "Sliced Black Olives", "Artichoke Hearts", "Creamy Coconut Milk", "Sweet Kernel Corn", "White Beans", "Lentils canned", "Peaches in syrup", "Pineapple slices canned", "Jalapeno slices", "Capers in vinegar"],
      brands: ["Canned Bounty", "Italian Chef", "Manzanilla Sun", "Pantry Queen", "Select Harvest"],
      units: ["3kg tin", "1kg tin", "5kg tub", "12-pack 400ml", "3kg can", "6-pack 3kg"],
      basePriceMin: 4.50,
      basePriceMax: 20.00
    },
    "Kitchen & Cleaning Supplies": {
      descriptors: ["Bulk", "Heavy-duty", "Professional", "Powder-free", "Concentrated", "Multi-surface", "Industrial", "Catering", "Extra strong", "Food-grade"],
      nouns: ["White Table Napkins", "Aluminum Foil", "PVC Cling Film", "Trash Bags 120L", "Dishwashing Liquid", "Antibacterial spray", "Floor Liquid cleaner", "Nitrile Gloves M", "Paper Towels roll", "Bleach disinfectant", "Degreaser spray", "Scouring pads", "Nitrile Gloves L", "Nitrile Gloves S", "Hand Sanitizer bulk"],
      brands: ["CleanPRO", "WrapTech", "GreenGuard", "ToughTrash", "HygieneFirst"],
      units: ["2000-pack box", "150m roll", "300m roll", "100-pack box", "5L carboy", "6-pack 750ml", "1000-pack box", "12-roll crate", "6-pack 1L"],
      basePriceMin: 9.00,
      basePriceMax: 32.00
    }
  };

  const categories = Object.keys(generatorSpecs);
  let idCounter = 1;
  const existingSkus = new Set(catalog.map(p => p.sku));

  while (catalog.length < targetCount) {
    const cat = categories[Math.floor(Math.random() * categories.length)];
    const spec = generatorSpecs[cat];

    const desc = spec.descriptors[Math.floor(Math.random() * spec.descriptors.length)];
    const noun = spec.nouns[Math.floor(Math.random() * spec.nouns.length)];
    const brand = spec.brands[Math.floor(Math.random() * spec.brands.length)];
    const unit = spec.units[Math.floor(Math.random() * spec.units.length)];

    const productName = `${desc} ${noun} by ${brand}`;
    const rawSku = `${noun.split(" ")[0]}-${desc}-${unit.split(" ")[0]}`.toUpperCase().replace(/[^A-Z0-9\-]/g, "");
    
    if (existingSkus.has(rawSku)) {
      const fallbackSku = `${rawSku}-${idCounter++}`;
      if (existingSkus.has(fallbackSku)) continue;
      existingSkus.add(fallbackSku);
      
      const price = parseFloat((spec.basePriceMin + Math.random() * (spec.basePriceMax - spec.basePriceMin)).toFixed(2));
      const cleanNoun = noun.toLowerCase();
      const cleanDesc = desc.toLowerCase();
      const cleanBrand = brand.toLowerCase();
      
      const aliases = Array.from(new Set([
        cleanNoun,
        `${cleanDesc} ${cleanNoun}`,
        `${cleanNoun} ${cleanBrand}`,
        fallbackSku.toLowerCase(),
        cleanBrand
      ])).filter(a => a.length > 2);

      catalog.push({
        id: `prod_gen_${Date.now()}_${idCounter}`,
        supplier_id: "sup_01h8x1",
        sku: fallbackSku,
        name: productName,
        category: cat,
        price_per_unit: price,
        unit_type: unit,
        aliases: aliases,
        is_active: true
      });
    } else {
      existingSkus.add(rawSku);
      const price = parseFloat((spec.basePriceMin + Math.random() * (spec.basePriceMax - spec.basePriceMin)).toFixed(2));
      const cleanNoun = noun.toLowerCase();
      const cleanDesc = desc.toLowerCase();
      const cleanBrand = brand.toLowerCase();
      
      const aliases = Array.from(new Set([
        cleanNoun,
        `${cleanDesc} ${cleanNoun}`,
        `${cleanNoun} ${cleanBrand}`,
        rawSku.toLowerCase(),
        cleanBrand
      ])).filter(a => a.length > 2);

      catalog.push({
        id: `prod_gen_${Date.now()}_${idCounter++}`,
        supplier_id: "sup_01h8x1",
        sku: rawSku,
        name: productName,
        category: cat,
        price_per_unit: price,
        unit_type: unit,
        aliases: aliases,
        is_active: true
      });
    }
  }

  return catalog;
}

const INITIAL_CATALOG = generateMegaCatalog();

const INITIAL_ORDERS = [
  {
    id: "ord_001",
    supplier_id: "sup_01h8x1",
    customer_id: "cust_campero",
    channel: "whatsapp",
    raw_input_url: null, // text input
    raw_text_transcript: "Hi, put me down for tomorrow 3 sacks of agria potatoes and 2 carboys of olive oil 5L.",
    parsed_payload: {
      items: [
        { sku: "POTATO-AGRIA", product_name: "Agria frying potatoes", qty: 3, unit: "25kg sack", confidence: 100, original_text: "3 sacks of agria potatoes" },
        { sku: "OIL-OLIVE-5L", product_name: "Extra virgin olive oil 5L", qty: 2, unit: "carboy", confidence: 100, original_text: "2 carboys of olive oil 5L" }
      ],
      delivery_date: "2026-05-26",
      metadata: { phone: "+34 611 223 344" }
    },
    confidence_score: 100,
    status: "pushed",
    erp_reference: "SO-2026-0034",
    error_log: null,
    created_at: "2026-05-25T08:30:00Z",
    updated_at: "2026-05-25T08:31:30Z"
  },
  {
    id: "ord_002",
    supplier_id: "sup_01h8x1",
    customer_id: "cust_pepa",
    channel: "voice",
    raw_input_url: "audio_voice_pepa.mp3", 
    raw_text_transcript: "Good afternoon, look, put me down for Thursday... uh... two sacks of those sweet white onions and... let me remember... yes, one box of those good tomatoes, nice and ripe for salad.",
    parsed_payload: {
      items: [
        { sku: "ONION-SWEET", product_name: "Sweet white onions", qty: 2, unit: "20kg sack", confidence: 96, original_text: "two sacks of sweet white onions" },
        { sku: "TOM-VINE", product_name: "Vine-ripened tomatoes selected", qty: 1, unit: "10kg box", confidence: 85, original_text: "one box of those good tomatoes" }
      ],
      delivery_date: "2026-05-28",
      metadata: { phone: "+34 655 889 900", audio_duration: "18s" }
    },
    confidence_score: 90.5,
    status: "review",
    erp_reference: null,
    error_log: null,
    created_at: "2026-05-25T09:12:00Z",
    updated_at: "2026-05-25T09:12:00Z"
  },
  {
    id: "ord_003",
    supplier_id: "sup_01h8x1",
    customer_id: "cust_bella_italia",
    channel: "photo",
    raw_input_url: "handwritten_bella_italia.png", 
    raw_text_transcript: "Order Bella Italia:\n- 4 sack HAR-FUER\n- 2 block LEV-FRES\n- 1 box vine tomatoes\n- 2 ca olive oil 5l (urgent)",
    parsed_payload: {
      items: [
        { sku: "FLOUR-STRONG", product_name: "High-gluten premium flour", qty: 4, unit: "25kg sack", confidence: 100, original_text: "4 sack HAR-FUER" },
        { sku: "YEAST-FRESH", product_name: "Fresh baker's yeast block", qty: 2, unit: "1kg block", confidence: 100, original_text: "2 block LEV-FRES" },
        { sku: "TOM-VINE", product_name: "Vine-ripened tomatoes selected", qty: 1, unit: "10kg box", confidence: 98, original_text: "1 box vine tomatoes" },
        { sku: "OIL-OLIVE-5L", product_name: "Extra virgin olive oil 5L", qty: 2, unit: "carboy", confidence: 75, original_text: "2 ca olive oil 5l (urgent)" }
      ],
      delivery_date: "2026-05-26",
      metadata: { phone: "+34 602 445 566", image_size: "1.2MB" }
    },
    confidence_score: 93.25,
    status: "review",
    erp_reference: null,
    error_log: null,
    created_at: "2026-05-25T10:05:00Z",
    updated_at: "2026-05-25T10:05:00Z"
  },
  {
    id: "ord_004",
    supplier_id: "sup_01h8x1",
    customer_id: "cust_central",
    channel: "email",
    raw_input_url: "email_central_023.eml",
    raw_text_transcript: "From: centralcafe@yahoo.com\nSubject: Tomorrow's Order - Central Cafe\n\nDear Horeca Sur team,\nWe attach Central Cafe's order for tomorrow Tuesday:\n- 1 box of lanjaron water 1.5\n- 2 sacks of agria potatoes\n- 1 sack of sweet onions\nThank you very much.\nBest regards,\nLucía Santos",
    parsed_payload: {
      items: [
        { sku: "WATER-MINERAL-1.5L", product_name: "Lanjaron mineral water 1.5L", qty: 1, unit: "6-bottle box", confidence: 98, original_text: "1 box of lanjaron water 1.5" },
        { sku: "POTATO-AGRIA", product_name: "Agria frying potatoes", qty: 2, unit: "25kg sack", confidence: 100, original_text: "2 sacks of agria potatoes" },
        { sku: "ONION-SWEET", product_name: "Sweet white onions", qty: 1, unit: "20kg sack", confidence: 97, original_text: "1 sack of sweet onions" }
      ],
      delivery_date: "2026-05-26",
      metadata: { email_subject: "Tomorrow's Order - Central Cafe" }
    },
    confidence_score: 98.3,
    status: "auto_approved",
    erp_reference: null,
    error_log: null,
    created_at: "2026-05-25T10:45:00Z",
    updated_at: "2026-05-25T10:45:00Z"
  }
];

export const getDB = () => {
  // FORCE OVERWRITE WIPE VERSION TO UPGRADE LOCAL STORAGE TO EXPANDED ENGLISH CATALOG
  const CURRENT_DB_VERSION = "10.0_suppliers";
  const storedDbVersion = localStorage.getItem("oda_db_version");

  if (storedDbVersion !== CURRENT_DB_VERSION) {
    localStorage.clear();
    localStorage.setItem("oda_db_version", CURRENT_DB_VERSION);
    localStorage.setItem("oda_supplier", JSON.stringify(INITIAL_SUPPLIER));
    localStorage.setItem("oda_vendors", JSON.stringify(DISTRIBUTOR_VENDORS));
    localStorage.setItem("oda_customers", JSON.stringify(INITIAL_CUSTOMERS));
    localStorage.setItem("oda_catalog", JSON.stringify(INITIAL_CATALOG));
    localStorage.setItem("oda_orders", JSON.stringify(INITIAL_ORDERS));
  }

  // Safe JSON parse helper to avoid "undefined" strings crashing the app
  const safeParse = (key, fallback) => {
    try {
      const val = localStorage.getItem(key);
      if (!val || val === "undefined" || val === "null") return fallback;
      const parsed = JSON.parse(val);
      if (parsed === null || parsed === undefined) return fallback;
      return parsed;
    } catch (e) {
      return fallback;
    }
  };

  return {
    supplier: safeParse("oda_supplier", INITIAL_SUPPLIER),
    vendors: safeParse("oda_vendors", DISTRIBUTOR_VENDORS),
    customers: safeParse("oda_customers", INITIAL_CUSTOMERS),
    catalog: safeParse("oda_catalog", INITIAL_CATALOG),
    orders: safeParse("oda_orders", INITIAL_ORDERS)
  };
};

export const saveDB = (db) => {
  localStorage.setItem("oda_supplier", JSON.stringify(db.supplier));
  if (db.vendors) localStorage.setItem("oda_vendors", JSON.stringify(db.vendors));
  localStorage.setItem("oda_customers", JSON.stringify(db.customers));
  localStorage.setItem("oda_catalog", JSON.stringify(db.catalog));
  localStorage.setItem("oda_orders", JSON.stringify(db.orders));
};

export const resetDB = () => {
  localStorage.removeItem("oda_supplier");
  localStorage.removeItem("oda_vendors");
  localStorage.removeItem("oda_customers");
  localStorage.removeItem("oda_catalog");
  localStorage.removeItem("oda_orders");
  localStorage.removeItem("oda_db_version");
  return getDB();
};
