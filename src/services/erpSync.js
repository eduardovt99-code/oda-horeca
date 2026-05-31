// ERP Integration Simulator (Odoo, SAP B1, Holded) - English Version
// Provides simulated API requests and full network logs for sync audits.

export function syncOrderToERP(order, supplier, customer, syncLogs = []) {
  const timestamp = new Date().toISOString();
  const erpType = supplier.erp_type || "odoo";
  
  syncLogs.push(`[${timestamp}] [ERP Sync] Initiating connection to ERP system: "${erpType.toUpperCase()}"`);
  syncLogs.push(`[${timestamp}] [ERP Sync] Target URL: ${supplier.erp_config?.url || 'https://api.odoo.com'}`);
  
  // Step 1: Authentication
  syncLogs.push(`[${timestamp}] [ERP Sync] Authentication details: Token Bearer based, executing handshake...`);
  syncLogs.push(`[${timestamp}] [ERP Sync] STATUS: 200 OK | Handshake successful. Session active.`);

  // Step 2: Serialization of payload to Odoo XML-RPC / JSON-RPC format
  syncLogs.push(`[${timestamp}] [ERP Sync] Serializing Horeca order payload...`);
  
  const odooPayload = {
    partner_id: customer ? customer.name : "Generic Horeca Customer",
    partner_shipping_id: customer ? customer.delivery_address : "Delivery Address",
    date_order: order.parsed_payload?.delivery_date || timestamp.split('T')[0],
    order_line: (order.parsed_payload?.items || []).map(item => [
      0, 0, {
        product_sku: item.sku,
        product_uom_qty: item.qty,
        price_unit: 0.0, // Calculated by Odoo price-list internally
        name: item.product_name
      }
    ]),
    origin: `ODA AI Automation - Channel: ${order.channel.toUpperCase()}`
  };

  syncLogs.push(`[${timestamp}] [ERP Sync] Payload generated:\n${JSON.stringify(odooPayload, null, 2)}`);

  // Step 3: Pushing Order Transaction
  syncLogs.push(`[${timestamp}] [ERP Sync] POST /api/v1/sale.order/create...`);
  
  const success = true; 
  const randomRefId = Math.floor(1000 + Math.random() * 9000);
  const erpReference = erpType === "odoo" 
    ? `SO-2026-${randomRefId}`
    : erpType === "sap_b1"
      ? `SAP-ORDR-${randomRefId}`
      : `HOLD-${randomRefId}`;

  if (success) {
    syncLogs.push(`[${timestamp}] [ERP Sync] STATUS: 201 Created | Order successfully created in Odoo.`);
    syncLogs.push(`[${timestamp}] [ERP Sync] Response received:`);
    const erpResponse = {
      id: randomRefId,
      name: erpReference,
      state: "sale",
      invoice_status: "no",
      amount_untaxed: (order.parsed_payload?.items || []).reduce((acc, curr) => acc + (curr.qty * 15), 0), // estimated pricing
      message: "Order queued and reserved in warehouse inventory."
    };
    syncLogs.push(JSON.stringify(erpResponse, null, 2));
    
    return {
      success: true,
      erpReference,
      logs: syncLogs
    };
  } else {
    syncLogs.push(`[${timestamp}] [ERP Sync] ERROR: 400 Bad Request | Odoo ERP validation failed.`);
    syncLogs.push(`[${timestamp}] [ERP Sync] Details: Product SKU Lack a defined tax code for this tenant.`);
    return {
      success: false,
      error: "Odoo SKU tax code validation failed.",
      logs: syncLogs
    };
  }
}
