/**
 * Maison Tasha - Automated Luxury WhatsApp Dispatcher Service
 */

/**
 * Clean and format phone numbers to the E.164 standard required by WhatsApp
 * Defaults to adding '91' (Indian country code) if no country code is present on 10-digit numbers.
 */
export function formatPhoneForWhatsapp(phone: string, defaultCountryCode: string = '91'): string {
  // Remove all non-numeric characters
  let clean = phone.replace(/\D/g, '');
  
  if (!clean) return '';

  // If it's a standard Indian 10-digit number and doesn't start with country code, add the default
  if (clean.length === 10) {
    return `${defaultCountryCode}${clean}`;
  }

  // If it starts with '0', strip it and prepend default country code
  if (clean.length === 11 && clean.startsWith('0')) {
    return `${defaultCountryCode}${clean.substring(1)}`;
  }

  return clean;
}

export interface WhatsappOrderPayload {
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  totalAmount: number;
  status: string;
  paymentMethod: string;
}

/**
 * Builds the bespoke luxury customer notification message
 */
export function buildCustomerWhatsappMessage(order: WhatsappOrderPayload): string {
  const itemsList = order.items
    .map(item => `• *${item.name}* (x${item.quantity}) — ₹${item.price.toLocaleString('en-IN')}`)
    .join('\n');

  return `⚜️ *Maison Tasha — Order Confirmed* ⚜️\n\nDear *${order.customerName}*,\n\nThank you for choosing *Maison Tasha*. Your exquisite luxury fragrance reservation has been successfully verified and logged.\n\n👑 *Order Identifier:* ${order.orderId}\n💰 *Total Investment:* ₹${Number(order.totalAmount).toLocaleString('en-IN')}\n📊 *Current Status:* ${order.status.toUpperCase()}\n💳 *Bespoke Payment:* ${order.paymentMethod.toUpperCase()}\n\n📍 *Shipping Node:*\n${order.shippingAddress}\n\n📦 *Sensory Artifacts:*\n${itemsList}\n\nOur curation experts are preparing your sensory package inside our signature satin black luxury presentation case with a complimentary discovery vial.\n\n_Bespoke Luxury Olfactory Haus_\n_Grasse • London • Mumbai_`;
}

/**
 * Builds the detailed administrative notification message
 */
export function buildAdminWhatsappMessage(order: WhatsappOrderPayload): string {
  const itemsList = order.items
    .map(item => `• *${item.name}* — ${item.quantity} units [Ref: ${item.id}]`)
    .join('\n');

  return `🚨 *[Maison Tasha] New Order Alert!* 🚨\n\nA new luxury fragrance reservation has been logged in the boutique archives instantly!\n\n👑 *Order ID:* ${order.orderId}\n💰 *Total Yield Value:* ₹${Number(order.totalAmount).toLocaleString('en-IN')}\n📊 *Status Mapping:* ${order.status.toUpperCase()}\n\n👤 *Customer Info:* \n- *Name:* ${order.customerName}\n- *Email:* ${order.customerEmail}\n- *Phone:* ${order.customerPhone}\n- *Routing:* ${order.paymentMethod.toUpperCase()}\n\n📍 *Mailing Coordinates:* \n${order.shippingAddress}\n\n🛍️ *Reserved Items:* \n${itemsList}\n\n⚡ _Real-time Automated Dispatch Service_`;
}

/**
 * Generates official click-to-chat deep links that open in mobile/desktop apps seamlessly
 */
export function generateWhatsappLink(phone: string, text: string): string {
  const formattedPhone = formatPhoneForWhatsapp(phone);
  const encodedText = encodeURIComponent(text);
  return `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodedText}`;
}

export const ADMIN_WHATSAPP_NUMBER = "9568596674";

/**
 * Dispatches background logs and makes external HTTP queries if custom gateways are provided in the environment.
 */
export async function dispatchBackgroundWhatsapp(order: WhatsappOrderPayload): Promise<{ success: boolean; error?: string }> {
  console.log(`[WhatsApp Dispatcher] Initiating real-time alerts. Customer: ${order.customerPhone}, Admin: ${ADMIN_WHATSAPP_NUMBER}`);
  
  const customerMsg = buildCustomerWhatsappMessage(order);
  const adminMsg = buildAdminWhatsappMessage(order);

  // Print templates to development server console for logs/diagnostics
  console.log("=== OUTBOUND CUSTOMER WHATSAPP TEMPLATE ===\n", customerMsg);
  console.log("=== OUTBOUND OWNER WHATSAPP TEMPLATE ===\n", adminMsg);

  // 1. Check if user configured a WhatsApp Gateway API URL in their Environment Variables
  const gatewayUrl = (import.meta as any).env.VITE_WHATSAPP_GATEWAY_URL;
  const gatewayApiKey = (import.meta as any).env.VITE_WHATSAPP_API_KEY;

  if (gatewayUrl) {
    try {
      // Direct call to customer
      await fetch(gatewayUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': gatewayApiKey ? `Bearer ${gatewayApiKey}` : ''
        },
        body: JSON.stringify({
          phone: formatPhoneForWhatsapp(order.customerPhone),
          message: customerMsg
        })
      });

      // Direct call to admin
      await fetch(gatewayUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': gatewayApiKey ? `Bearer ${gatewayApiKey}` : ''
        },
        body: JSON.stringify({
          phone: formatPhoneForWhatsapp(ADMIN_WHATSAPP_NUMBER),
          message: adminMsg
        })
      });
      
      return { success: true };
    } catch (err: any) {
      console.warn("Background HTTP WhatsApp Gateway call warning:", err);
      return { success: false, error: err?.message || String(err) };
    }
  }

  // No remote webhook configured -> we will use our beautiful client-side interactive fallback to complete dispatching.
  return { success: true };
}

/**
 * Builds the WhatsApp status change customer notification message
 */
export function buildStatusUpdateCustomerWhatsappMessage(order: any, newStatus: string): string {
  return `⚜️ *Maison Tasha — Order Update* ⚜️\n\nDear *${order.customerName}*,\n\nWe are pleased to inform you that your fragrance reservation status for order *${order.id || order.orderId}* has been updated by our master curators.\n\n⚜️ *New Order Status:* _${newStatus.toUpperCase()}_\n💰 *Total Investment:* ₹${Number(order.totalAmount).toLocaleString('en-IN')}\n\n📍 *Shipping Node:* ${order.shippingAddress}\n\nIf you have any questions, feel free to contact our concierge. We look forward to delivering your exquisite sensory selection.\n\n_Bespoke Luxury Olfactory Haus_\n_Grasse • London • Mumbai_`;
}

/**
 * Builds the WhatsApp status change owner notification message
 */
export function buildStatusUpdateAdminWhatsappMessage(order: any, newStatus: string): string {
  return `🚨 *[Maison Tasha] Status Update Mutation* 🚨\n\nAn order status has been updated in the boutique console!\n\n👑 *Order ID:* ${order.id || order.orderId}\n⚜️ *Previous Status:* ${order.status?.toUpperCase() || 'N/A'}\n📈 *Updated Status:* *${newStatus.toUpperCase()}*\n💰 *Total Yield:* ₹${Number(order.totalAmount).toLocaleString('en-IN')}\n\n👤 *Customer:* ${order.customerName} (${order.customerPhone})\n\n⚡ _Real-time Automated Dispatch Service_`;
}

/**
 * Dispatches background logs and makes external HTTP queries when an order status is updated.
 */
export async function dispatchStatusUpdateWhatsapp(order: any, newStatus: string): Promise<{ success: boolean; error?: string }> {
  console.log(`[WhatsApp Dispatcher] Initiating status mutation alerts. Customer: ${order.customerPhone}, Admin: ${ADMIN_WHATSAPP_NUMBER}`);
  
  const customerMsg = buildStatusUpdateCustomerWhatsappMessage(order, newStatus);
  const adminMsg = buildStatusUpdateAdminWhatsappMessage(order, newStatus);

  console.log("=== OUTBOUND STATUS CUSTOMER WHATSAPP ===\n", customerMsg);
  console.log("=== OUTBOUND STATUS OWNER WHATSAPP ===\n", adminMsg);

  // 1. WhatsApp Webhook Gateway
  const gatewayUrl = (import.meta as any).env.VITE_WHATSAPP_GATEWAY_URL;
  const gatewayApiKey = (import.meta as any).env.VITE_WHATSAPP_API_KEY;

  if (gatewayUrl) {
    try {
      await fetch(gatewayUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': gatewayApiKey ? `Bearer ${gatewayApiKey}` : ''
        },
        body: JSON.stringify({
          phone: formatPhoneForWhatsapp(order.customerPhone),
          message: customerMsg
        })
      });

      await fetch(gatewayUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': gatewayApiKey ? `Bearer ${gatewayApiKey}` : ''
        },
        body: JSON.stringify({
          phone: formatPhoneForWhatsapp(ADMIN_WHATSAPP_NUMBER),
          message: adminMsg
        })
      });
      return { success: true };
    } catch (err: any) {
      console.warn("Background HTTP Status Gateway call error:", err);
    }
  }

  return { success: true };
}
