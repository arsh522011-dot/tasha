import { getCachedAccessToken } from './workspaceAuth';

function base64urlEncode(str: string): string {
  const utf8Bytes = new TextEncoder().encode(str);
  let binary = '';
  const len = utf8Bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  const base64 = btoa(binary);
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Builds standard RFC 2822 MIME message raw body
 */
function createMimeMessage(to: string, subject: string, bodyHtml: string): string {
  const headers = [
    `To: ${to}`,
    `Subject: =?UTF-8?B?${btoa(encodeURIComponent(subject).replace(/%([0-9A-F]{2})/g, (_, p1) => String.fromCharCode(parseInt(p1, 16))))}?=`,
    'Content-Type: text/html; charset=utf-8',
    'MIME-Version: 1.0',
    '',
    bodyHtml
  ];
  return headers.join('\r\n');
}

/**
 * Sends an email on behalf of the authenticated user via Gmail API
 */
export async function sendEmail({
  to,
  subject,
  bodyHtml
}: {
  to: string;
  subject: string;
  bodyHtml: string;
}): Promise<any> {
  const token = getCachedAccessToken();
  if (!token) {
    throw new Error('Gmail authorization token is missing in memory. Please sign in with Google to authorize notification emails.');
  }

  const rawMime = createMimeMessage(to, subject, bodyHtml);
  const base64urlRaw = base64urlEncode(rawMime);

  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      raw: base64urlRaw
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error('Gmail Send API Error details:', errorData);
    throw new Error(errorData.error?.message || 'Failed to send automated email via Gmail API.');
  }

  return response.json();
}

/**
 * Constructs and dispatches Customer and Owner confirmation emails
 */
export async function sendOrderNotificationEmails(orderData: any, ownerEmail: string = 'arsh522011@gmail.com') {
  const customerEmail = orderData.customerEmail;
  if (!customerEmail) {
    throw new Error('Customer email is required for confirmation dispatch.');
  }

  // 1. Send confirmation to Customer with warm greeting
  const customerSubject = "Order Confirmed - Tasha luxury perfume";
  const customerBodyHtml = `
<div style="font-family: 'Inter', system-ui, sans-serif; background-color: #050505; color: #ffffff; padding: 40px; border-radius: 12px; max-width: 600px; margin: auto; border: 1px solid rgba(212, 175, 55, 0.25); box-sizing: border-box;">
  <div style="text-align: center; margin-bottom: 35px;">
    <h1 style="color: #d4af37; font-size: 32px; font-weight: 300; font-family: serif; letter-spacing: 0.1em; margin: 0; text-transform: uppercase;">Maison Tasha</h1>
    <p style="color: rgba(255, 255, 255, 0.4); font-size: 10px; text-transform: uppercase; letter-spacing: 0.3em; margin: 8px 0 0 0; font-weight: bold;">Bespoke Luxury Olfactory Haus</p>
  </div>
  
  <p style="font-size: 15px; line-height: 1.6; color: #e4e4e7; font-weight: 400; margin: 0 0 20px 0;">Dear ${orderData.customerName},</p>
  
  <p style="font-size: 14px; line-height: 1.7; color: #c4c4c6; margin: 0 0 25px 0;">Thank you for reserving your fragrance code with Tasha luxury perfume. This receipt serves as an official confirmation that your reservation has been securely logged in our boutique archives.</p>
  
  <div style="background-color: #0b0b0d; border: 1px solid rgba(212, 175, 55, 0.15); padding: 24px; border-radius: 8px; margin: 30px 0; box-sizing: border-box;">
    <h3 style="color: #d4af37; font-size: 11px; text-transform: uppercase; letter-spacing: 0.25em; margin: 0 0 16px 0; border-bottom: 1px solid rgba(255, 255, 255, 0.08); padding-bottom: 12px;">Order Summary - ${orderData.orderId}</h3>
    
    <div style="display: flex; flex-direction: column; gap: 8px; margin-bottom: 16px;">
      <p style="font-size: 13px; color: rgba(255,255,255,0.6); margin: 4px 0;"><strong>Active Status:</strong> <span style="color: #34d399; font-weight: bold; text-transform: uppercase;">${orderData.status}</span></p>
      <p style="font-size: 13px; color: rgba(255,255,255,0.6); margin: 4px 0;"><strong>Bespoke Payment:</strong> <span style="text-transform: uppercase;">${orderData.paymentMethod}</span></p>
      <p style="font-size: 13px; color: rgba(255,255,255,0.6); margin: 4px 0;"><strong>Shipping Node:</strong> ${orderData.shippingAddress}</p>
    </div>

    <div style="border-top: 1px solid rgba(255, 255, 255, 0.08); padding-top: 16px;">
      <p style="font-size: 14px; color: #ffffff; margin: 0; display: flex; justify-content: space-between;">
        <span><strong>Total Investment:</strong></span> 
        <span style="color: #d4af37; font-weight: bold; font-size: 16px;">₹${Number(orderData.totalAmount).toLocaleString('en-IN')}</span>
      </p>
    </div>
  </div>

  <p style="font-size: 13px; line-height: 1.7; color: rgba(255,255,255,0.5); margin: 0 0 30px 0;">Our curation experts are preparing your sensory artifact. Each bottle is safely packed inside our signature satin black luxury presentation case and accompanied by a complimentary private selection discovery vial.</p>
  
  <div style="border-top: 1px solid rgba(255, 255, 255, 0.05); padding-top: 25px; text-align: center; margin-top: 35px;">
    <p style="font-size: 10px; color: rgba(255,255,255,0.3); margin: 0 0 5px 0; text-transform: uppercase; letter-spacing: 0.15em;">Maison Tasha © 1924 Live Archive</p>
    <p style="font-size: 9px; color: rgba(255,255,255,0.2); margin: 0;">Grasse • London • Mumbai</p>
  </div>
</div>
`;

  // 2. Send detailed notification to the Owner's Gmail
  const ownerSubject = `[Boutique Order Logged] ${orderData.orderId} - ₹${orderData.totalAmount}`;
  const ownerBodyHtml = `
<div style="font-family: 'JetBrains Mono', monospace, Courier; background-color: #050505; color: #34d399; padding: 30px; border-radius: 8px; max-width: 650px; margin: auto; border: 1px solid #34d399; box-sizing: border-box;">
  <div style="border-bottom: 2px dashed #34d399; padding-bottom: 15px; margin-bottom: 25px;">
    <h2 style="margin: 0; font-size: 18px; letter-spacing: 2px; color: #34d399; text-transform: uppercase;">MAISON_TASHA_REALTIME_MUTATION</h2>
    <p style="margin: 6px 0 0 0; font-size: 11px; color: rgba(255,255,255,0.4);">UTC_TIME: ${new Date().toISOString()}</p>
  </div>

  <h3 style="color: #ffffff; font-size: 13px; text-transform: uppercase; margin: 0 0 15px 0;">[SYSTEM_ORDER_OBJECT]</h3>
  
  <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 25px;">
    <tr>
      <td style="padding: 6px 0; color: rgba(255,255,255,0.4); width: 160px;">ORDER_ID:</td>
      <td style="padding: 6px 0; color: #ffffff; font-weight: bold;">${orderData.orderId}</td>
    </tr>
    <tr>
      <td style="padding: 6px 0; color: rgba(255,255,255,0.4);">CURRENT_STATUS:</td>
      <td style="padding: 6px 0; color: #34d399; font-weight: bold; text-transform: uppercase;">${orderData.status}</td>
    </tr>
    <tr>
      <td style="padding: 6px 0; color: rgba(255,255,255,0.4);">CUSTOMER_NAME:</td>
      <td style="padding: 6px 0; color: #ffffff;">${orderData.customerName}</td>
    </tr>
    <tr>
      <td style="padding: 6px 0; color: rgba(255,255,255,0.4);">CUSTOMER_EMAIL:</td>
      <td style="padding: 6px 0; color: #ffffff;">${orderData.customerEmail}</td>
    </tr>
    <tr>
      <td style="padding: 6px 0; color: rgba(255,255,255,0.4);">CUSTOMER_PHONE:</td>
      <td style="padding: 6px 0; color: #ffffff;">${orderData.customerPhone}</td>
    </tr>
    <tr>
      <td style="padding: 6px 0; color: rgba(255,255,255,0.4);">MAILING_COORDS:</td>
      <td style="padding: 6px 0; color: #ffffff;">${orderData.shippingAddress}</td>
    </tr>
    <tr>
      <td style="padding: 6px 0; color: rgba(255,255,255,0.4);">METHOD_ROUTING:</td>
      <td style="padding: 6px 0; color: #ffffff; text-transform: uppercase;">${orderData.paymentMethod}</td>
    </tr>
    <tr>
      <td style="padding: 6px 0; color: rgba(255,255,255,0.4);">TOTAL_YIELD:</td>
      <td style="padding: 6px 0; color: #34d399; font-weight: bold; font-size: 14px;">₹${Number(orderData.totalAmount).toLocaleString('en-IN')}</td>
    </tr>
  </table>

  <h3 style="color: #ffffff; font-size: 13px; text-transform: uppercase; border-top: 1px dashed #34d399; padding-top: 15px; margin: 15px 0 10px 0;">[ORDER_ITEMS_ARRAY]</h3>
  
  <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-bottom: 25px;">
    <thead>
      <tr style="border-bottom: 1px solid #34d399;">
        <th style="padding: 6px 0; text-align: left; color: rgba(255,255,255,0.4);">ITEM_NAME</th>
        <th style="padding: 6px 0; text-align: right; color: rgba(255,255,255,0.4); width: 60px;">QTY</th>
        <th style="padding: 6px 0; text-align: right; color: rgba(255,255,255,0.4); width: 100px;">PRICE</th>
      </tr>
    </thead>
    <tbody>
      ${orderData.items.map((item: any) => `
        <tr style="border-bottom: 1px solid rgba(52, 211, 153, 0.2);">
          <td style="padding: 8px 0; color: #ffffff;">${item.name} <span style="color: #a1a1aa; font-size: 10px;">[${item.id}]</span></td>
          <td style="padding: 8px 0; text-align: right; color: #ffffff;">${item.quantity}</td>
          <td style="padding: 8px 0; text-align: right; color: #34d399;">₹${item.price.toLocaleString('en-IN')}</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <div style="border-top: 2px dashed #34d399; padding-top: 15px; text-align: center; font-size: 10px; color: rgba(255,255,255,0.4);">
    === MAISON TASHA SYSTEMS REPORT END ===
  </div>
</div>
`;

  // Send to customer
  await sendEmail({
    to: customerEmail,
    subject: customerSubject,
    bodyHtml: customerBodyHtml
  });

  // Send to owner's Gmail (arsh522011@gmail.com)
  await sendEmail({
    to: ownerEmail,
    subject: ownerSubject,
    bodyHtml: ownerBodyHtml
  });
}

/**
 * Sends a status change email notification when the admin updates an order status.
 */
export async function sendOrderStatusUpdateEmail(orderData: any, newStatus: string, ownerEmail: string = 'arsh522011@gmail.com') {
  const customerEmail = orderData.customerEmail;
  if (!customerEmail) return;

  const subject = `Order Status Updated: ${orderData.orderId} - Maison Tasha`;
  const bodyHtml = `
<div style="font-family: 'Inter', system-ui, sans-serif; background-color: #050505; color: #ffffff; padding: 40px; border-radius: 12px; max-width: 600px; margin: auto; border: 1px solid rgba(212, 175, 55, 0.25); box-sizing: border-box;">
  <div style="text-align: center; margin-bottom: 35px;">
    <h1 style="color: #d4af37; font-size: 32px; font-weight: 300; font-family: serif; letter-spacing: 0.1em; margin: 0; text-transform: uppercase;">Maison Tasha</h1>
    <p style="color: rgba(255, 255, 255, 0.4); font-size: 10px; text-transform: uppercase; letter-spacing: 0.3em; margin: 8px 0 0 0; font-weight: bold;">Status Update Notification</p>
  </div>
  
  <p style="font-size: 15px; line-height: 1.6; color: #e4e4e7; margin: 0 0 20px 0;">Dear ${orderData.customerName},</p>
  
  <p style="font-size: 14px; line-height: 1.7; color: #c4c4c6; margin: 0 0 25px 0;">We are writing to update you on your fragrance reservation, order reference <strong style="color: #ffffff;">${orderData.orderId}</strong>.</p>
  
  <div style="background-color: #0b0b0d; border: 1px solid rgba(212, 175, 55, 0.15); padding: 24px; border-radius: 8px; margin: 30px 0; text-align: center;">
    <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.2em; color: rgba(255,255,255,0.4); margin: 0 0 10px 0;">New Order Status</p>
    <span style="font-size: 24px; color: #34d399; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; border: 1px solid rgba(52, 211, 153, 0.3); padding: 8px 24px; display: inline-block; border-radius: 4px; background-color: rgba(52, 211, 153, 0.05);">${newStatus}</span>
  </div>

  <p style="font-size: 13px; line-height: 1.7; color: rgba(255,255,255,0.5); margin: 0 0 30px 0;">If you have any questions feel free to reply directly or contact our concierge. We look forward to delivering your exquisite Maison Tasha experience.</p>
  
  <div style="border-top: 1px solid rgba(255, 255, 255, 0.05); padding-top: 25px; text-align: center; margin-top: 35px;">
    <p style="font-size: 10px; color: rgba(255,255,255,0.3); margin: 0 0 5px 0; text-transform: uppercase; letter-spacing: 0.15em;">Maison Tasha © 1924 Live Archive</p>
    <p style="font-size: 9px; color: rgba(255,255,255,0.2); margin: 0;">Grasse • London • Mumbai</p>
  </div>
</div>
`;

  // Send status change to customer
  await sendEmail({
    to: customerEmail,
    subject,
    bodyHtml
  });

  // Send copy to owner
  const ownerSubject = `[Status mutation log] ${orderData.orderId} updated to ${newStatus.toUpperCase()}`;
  const ownerBodyHtml = `
<div style="font-family: 'JetBrains Mono', monospace, Courier; background-color: #050505; color: #d4af37; padding: 30px; border-radius: 8px; max-width: 650px; margin: auto; border: 1px solid #d4af37; box-sizing: border-box;">
  <div style="border-bottom: 2px dashed #d4af37; padding-bottom: 15px; margin-bottom: 25px;">
    <h2 style="margin: 0; font-size: 18px; letter-spacing: 2px; color: #d4af37;">STATUS_REVISION_METRICS</h2>
    <p style="margin: 6px 0 0 0; font-size: 11px; color: rgba(255,255,255,0.4);">UTC_TIME: ${new Date().toISOString()}</p>
  </div>

  <p style="font-size: 13px; color: #ffffff;">Order <strong style="color: #d4af37;">${orderData.orderId}</strong> status updated by curators.</p>
  
  <p style="font-size: 13px; color: rgba(255,255,255,0.7); margin-top: 15px;">
    - Previous status: ${orderData.status || 'N/A'}<br>
    - Current updated status: <strong style="color: #34d399; text-transform: uppercase;">${newStatus}</strong><br>
    - Customer name: ${orderData.customerName}<br>
    - Total Yield value: ₹${Number(orderData.totalAmount).toLocaleString('en-IN')}
  </p>

  <div style="border-top: 2px dashed #d4af37; padding-top: 15px; text-align: center; margin-top: 25px; font-size: 10px; color: rgba(255,255,255,0.4);">
    === MAISON TASHA REPORT END ===
  </div>
</div>
`;

  await sendEmail({
    to: ownerEmail,
    subject: ownerSubject,
    bodyHtml: ownerBodyHtml
  });
}
