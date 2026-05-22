import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

const FROM = `"TESFALEMSHOPPING" <${process.env.SMTP_USER}>`

// ── Order Confirmation ────────────────────────────────────────────────────────
export async function sendOrderConfirmation(to: string, order: any, items: any[]) {
  const itemRows = items.map(i => `
    <tr>
      <td style="padding:10px;border-bottom:1px solid #f0f0f0">${i.product_name || i.name}</td>
      <td style="padding:10px;border-bottom:1px solid #f0f0f0;text-align:center">${i.quantity}</td>
      <td style="padding:10px;border-bottom:1px solid #f0f0f0;text-align:right">$${parseFloat(i.price).toFixed(2)}</td>
      <td style="padding:10px;border-bottom:1px solid #f0f0f0;text-align:right">$${parseFloat(i.total).toFixed(2)}</td>
    </tr>`).join('')

  const addr = typeof order.shipping_address === 'string'
    ? JSON.parse(order.shipping_address) : order.shipping_address

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif">
  <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08)">
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#7c3aed,#2563eb);padding:32px;text-align:center">
      <h1 style="color:#fff;margin:0;font-size:24px">Order Confirmed! 🎉</h1>
      <p style="color:rgba(255,255,255,0.85);margin:8px 0 0">Thank you for shopping with TESFALEMSHOPPING</p>
    </div>
    <!-- Body -->
    <div style="padding:32px">
      <p style="color:#374151;font-size:16px">Hi ${addr?.first_name || 'there'},</p>
      <p style="color:#6b7280">Your order has been placed successfully. Here's your receipt:</p>

      <div style="background:#f9fafb;border-radius:8px;padding:16px;margin:20px 0">
        <div style="display:flex;justify-content:space-between;margin-bottom:8px">
          <span style="color:#6b7280;font-size:14px">Order Number</span>
          <strong style="color:#111827">${order.order_number}</strong>
        </div>
        <div style="display:flex;justify-content:space-between">
          <span style="color:#6b7280;font-size:14px">Order Date</span>
          <span style="color:#111827;font-size:14px">${new Date(order.created_at || Date.now()).toLocaleDateString()}</span>
        </div>
      </div>

      <!-- Items -->
      <table style="width:100%;border-collapse:collapse;margin:20px 0">
        <thead>
          <tr style="background:#f3f4f6">
            <th style="padding:10px;text-align:left;font-size:13px;color:#6b7280">Product</th>
            <th style="padding:10px;text-align:center;font-size:13px;color:#6b7280">Qty</th>
            <th style="padding:10px;text-align:right;font-size:13px;color:#6b7280">Price</th>
            <th style="padding:10px;text-align:right;font-size:13px;color:#6b7280">Total</th>
          </tr>
        </thead>
        <tbody>${itemRows}</tbody>
      </table>

      <!-- Totals -->
      <div style="border-top:2px solid #f0f0f0;padding-top:16px">
        <div style="display:flex;justify-content:space-between;margin-bottom:6px">
          <span style="color:#6b7280">Subtotal</span><span>$${parseFloat(order.subtotal).toFixed(2)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;margin-bottom:6px">
          <span style="color:#6b7280">Shipping</span><span>${parseFloat(order.shipping_amount) === 0 ? 'FREE' : '$' + parseFloat(order.shipping_amount).toFixed(2)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;margin-bottom:6px">
          <span style="color:#6b7280">Tax</span><span>$${parseFloat(order.tax_amount).toFixed(2)}</span>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:18px;font-weight:bold;margin-top:10px;padding-top:10px;border-top:1px solid #e5e7eb">
          <span>Total</span><span style="color:#7c3aed">$${parseFloat(order.total_amount).toFixed(2)}</span>
        </div>
      </div>

      <!-- Shipping address -->
      ${addr ? `
      <div style="margin-top:24px;padding:16px;background:#f9fafb;border-radius:8px">
        <h3 style="margin:0 0 8px;font-size:14px;color:#374151">Shipping To</h3>
        <p style="margin:0;color:#6b7280;font-size:14px;line-height:1.6">
          ${addr.first_name} ${addr.last_name}<br>
          ${addr.address}${addr.apartment ? ', ' + addr.apartment : ''}<br>
          ${addr.city}, ${addr.state} ${addr.zip_code}<br>
          ${addr.country}
        </p>
      </div>` : ''}

      <div style="margin-top:32px;text-align:center">
        <a href="${process.env.FRONTEND_URL || 'http://localhost:3005'}/orders"
          style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#2563eb);color:#fff;padding:12px 32px;border-radius:8px;text-decoration:none;font-weight:bold">
          Track Your Order
        </a>
      </div>
    </div>
    <!-- Footer -->
    <div style="background:#f9fafb;padding:20px;text-align:center;border-top:1px solid #e5e7eb">
      <p style="color:#9ca3af;font-size:12px;margin:0">© ${new Date().getFullYear()} TESFALEMSHOPPING · Addis Ababa, Ethiopia</p>
      <p style="color:#9ca3af;font-size:12px;margin:4px 0 0">Questions? <a href="mailto:tesfutesfalemmarkos@gmail.com" style="color:#7c3aed">tesfutesfalemmarkos@gmail.com</a></p>
    </div>
  </div>
</body>
</html>`

  await transporter.sendMail({ from: FROM, to, subject: `Order Confirmed — ${order.order_number}`, html })
}

// ── Password Reset ────────────────────────────────────────────────────────────
export async function sendPasswordReset(to: string, resetToken: string, firstName: string) {
  const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3005'}/reset-password?token=${resetToken}`

  const html = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,sans-serif">
  <div style="max-width:500px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.08)">
    <div style="background:linear-gradient(135deg,#7c3aed,#2563eb);padding:32px;text-align:center">
      <h1 style="color:#fff;margin:0;font-size:22px">Reset Your Password</h1>
    </div>
    <div style="padding:32px">
      <p style="color:#374151">Hi ${firstName},</p>
      <p style="color:#6b7280">We received a request to reset your password. Click the button below to create a new one.</p>
      <div style="text-align:center;margin:32px 0">
        <a href="${resetUrl}"
          style="display:inline-block;background:linear-gradient(135deg,#7c3aed,#2563eb);color:#fff;padding:14px 36px;border-radius:8px;text-decoration:none;font-weight:bold;font-size:16px">
          Reset Password
        </a>
      </div>
      <p style="color:#9ca3af;font-size:13px">This link expires in <strong>1 hour</strong>. If you didn't request this, ignore this email.</p>
      <p style="color:#9ca3af;font-size:12px;word-break:break-all">Or copy this link: ${resetUrl}</p>
    </div>
    <div style="background:#f9fafb;padding:16px;text-align:center;border-top:1px solid #e5e7eb">
      <p style="color:#9ca3af;font-size:12px;margin:0">© ${new Date().getFullYear()} TESFALEMSHOPPING</p>
    </div>
  </div>
</body>
</html>`

  await transporter.sendMail({ from: FROM, to, subject: 'Reset your TESFALEMSHOPPING password', html })
}
