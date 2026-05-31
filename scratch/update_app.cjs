const fs = require('fs');
const filePath = 'src/App.jsx';
let content = fs.readFileSync(filePath, 'utf8');

// Import SuppliersView
if (!content.includes('import SuppliersView')) {
  content = content.replace(
    "import CustomersView from './components/CustomersView';",
    "import CustomersView from './components/CustomersView';\nimport SuppliersView from './components/SuppliersView';"
  );
}

// Add routing condition
const targetRouting = `          {activeTab === 'customers' && (
            <CustomersView 
              customers={db.customers}
              orders={db.orders}
              onUpdateCustomers={(updatedCustomers) => {
                updateDb({
                  ...db,
                  customers: updatedCustomers
                });
              }}
            />
          )}`;

const newRouting = `          {activeTab === 'customers' && (
            <CustomersView 
              customers={db.customers}
              orders={db.orders}
              onUpdateCustomers={(updatedCustomers) => {
                updateDb({
                  ...db,
                  customers: updatedCustomers
                });
              }}
            />
          )}

          {activeTab === 'suppliers' && (
            <SuppliersView 
              vendors={db.vendors}
              catalog={db.catalog}
            />
          )}`;

if (content.includes(targetRouting) && !content.includes('<SuppliersView')) {
  content = content.replace(targetRouting, newRouting);
}

fs.writeFileSync(filePath, content);
console.log("Updated App.jsx successfully.");
