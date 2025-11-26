/**
 * Transactional Email Templates
 * HTML email templates for various user actions
 */

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

/**
 * Email verification template
 */
export function getEmailVerificationTemplate(
  userName: string,
  verificationLink: string,
  expirationHours: number = 24
): EmailTemplate {
  return {
    subject: 'Verify your Elixio Marketplace email',
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
    .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
    .footer { text-align: center; font-size: 12px; color: #999; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Welcome to Elixio Marketplace</h1>
    </div>
    <div class="content">
      <p>Hi ${userName},</p>
      <p>Thank you for signing up! Please verify your email address to get started.</p>
      <a href="${verificationLink}" class="button">Verify Email</a>
      <p>Or copy this link: <a href="${verificationLink}">${verificationLink}</a></p>
      <p><strong>Note:</strong> This link expires in ${expirationHours} hours.</p>
      <p>If you didn't create this account, please ignore this email.</p>
    </div>
    <div class="footer">
      <p>&copy; 2024 Elixio Marketplace. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    `,
    text: `
Welcome to Elixio Marketplace

Hi ${userName},

Thank you for signing up! Please verify your email address by clicking the link below:

${verificationLink}

This link expires in ${expirationHours} hours.

If you didn't create this account, please ignore this email.

© 2024 Elixio Marketplace. All rights reserved.
    `,
  };
}

/**
 * Welcome email template
 */
export function getWelcomeTemplate(userName: string, role: string): EmailTemplate {
  const roleMessage =
    role === 'creator'
      ? 'You can now start uploading your products and reaching buyers worldwide.'
      : 'You can now browse and purchase amazing digital products from talented creators.';

  return {
    subject: 'Welcome to Elixio Marketplace!',
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
    .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
    .footer { text-align: center; font-size: 12px; color: #999; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Welcome, ${userName}!</h1>
    </div>
    <div class="content">
      <p>We're excited to have you join Elixio Marketplace!</p>
      <p>${roleMessage}</p>
      <a href="https://elixio.marketplace/dashboard" class="button">Get Started</a>
      <p>If you have any questions, feel free to reach out to our support team.</p>
    </div>
    <div class="footer">
      <p>&copy; 2024 Elixio Marketplace. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    `,
    text: `
Welcome, ${userName}!

We're excited to have you join Elixio Marketplace!

${roleMessage}

Get started: https://elixio.marketplace/dashboard

If you have any questions, feel free to reach out to our support team.

© 2024 Elixio Marketplace. All rights reserved.
    `,
  };
}

/**
 * Password reset template
 */
export function getPasswordResetTemplate(
  userName: string,
  resetLink: string,
  expirationHours: number = 1
): EmailTemplate {
  return {
    subject: 'Reset your Elixio Marketplace password',
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
    .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
    .footer { text-align: center; font-size: 12px; color: #999; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Password Reset Request</h1>
    </div>
    <div class="content">
      <p>Hi ${userName},</p>
      <p>We received a request to reset your password. Click the button below to create a new password.</p>
      <a href="${resetLink}" class="button">Reset Password</a>
      <p><strong>Note:</strong> This link expires in ${expirationHours} hour(s).</p>
      <p>If you didn't request this, please ignore this email.</p>
    </div>
    <div class="footer">
      <p>&copy; 2024 Elixio Marketplace. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    `,
    text: `
Password Reset Request

Hi ${userName},

We received a request to reset your password. Click the link below to create a new password:

${resetLink}

This link expires in ${expirationHours} hour(s).

If you didn't request this, please ignore this email.

© 2024 Elixio Marketplace. All rights reserved.
    `,
  };
}

/**
 * Order confirmation template
 */
export function getOrderConfirmationTemplate(
  buyerName: string,
  orderId: string,
  products: Array<{ name: string; price: number; quantity: number }>,
  totalAmount: number
): EmailTemplate {
  const productList = products
    .map((p) => `${p.name} x${p.quantity} - $${(p.price * p.quantity).toFixed(2)}`)
    .join('<br>');

  return {
    subject: `Order Confirmation - #${orderId}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
    .order-details { background: white; padding: 15px; border-radius: 5px; margin: 20px 0; }
    .total { font-size: 18px; font-weight: bold; color: #667eea; margin-top: 15px; }
    .footer { text-align: center; font-size: 12px; color: #999; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Order Confirmed!</h1>
    </div>
    <div class="content">
      <p>Hi ${buyerName},</p>
      <p>Thank you for your purchase! Your order has been confirmed.</p>
      <div class="order-details">
        <p><strong>Order ID:</strong> ${orderId}</p>
        <p><strong>Products:</strong></p>
        <p>${productList}</p>
        <p class="total">Total: $${totalAmount.toFixed(2)}</p>
      </div>
      <p>You can download your products immediately from your account dashboard.</p>
      <p>If you have any questions, please contact our support team.</p>
    </div>
    <div class="footer">
      <p>&copy; 2024 Elixio Marketplace. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    `,
    text: `
Order Confirmed!

Hi ${buyerName},

Thank you for your purchase! Your order has been confirmed.

Order ID: ${orderId}

Products:
${products.map((p) => `${p.name} x${p.quantity} - $${(p.price * p.quantity).toFixed(2)}`).join('\n')}

Total: $${totalAmount.toFixed(2)}

You can download your products immediately from your account dashboard.

If you have any questions, please contact our support team.

© 2024 Elixio Marketplace. All rights reserved.
    `,
  };
}

/**
 * New message notification template
 */
export function getNewMessageTemplate(
  recipientName: string,
  senderName: string,
  messagePreview: string,
  messageLink: string
): EmailTemplate {
  return {
    subject: `New message from ${senderName}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
    .message-box { background: white; padding: 15px; border-left: 4px solid #667eea; margin: 20px 0; }
    .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
    .footer { text-align: center; font-size: 12px; color: #999; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>New Message</h1>
    </div>
    <div class="content">
      <p>Hi ${recipientName},</p>
      <p><strong>${senderName}</strong> sent you a message:</p>
      <div class="message-box">
        <p>${messagePreview}</p>
      </div>
      <a href="${messageLink}" class="button">View Message</a>
      <p>Reply to continue the conversation.</p>
    </div>
    <div class="footer">
      <p>&copy; 2024 Elixio Marketplace. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    `,
    text: `
New Message

Hi ${recipientName},

${senderName} sent you a message:

${messagePreview}

View message: ${messageLink}

Reply to continue the conversation.

© 2024 Elixio Marketplace. All rights reserved.
    `,
  };
}

/**
 * SLA breach notification template
 */
export function getSLABreachTemplate(
  adminName: string,
  metricName: string,
  currentValue: number,
  threshold: number,
  severity: 'warning' | 'critical'
): EmailTemplate {
  const severityColor = severity === 'critical' ? '#dc2626' : '#f59e0b';
  const severityText = severity === 'critical' ? 'CRITICAL' : 'WARNING';

  return {
    subject: `[${severityText}] SLA Breach: ${metricName}`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: ${severityColor}; color: white; padding: 20px; border-radius: 8px 8px 0 0; text-align: center; }
    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
    .alert-box { background: ${severityColor}20; border: 2px solid ${severityColor}; padding: 15px; border-radius: 5px; margin: 20px 0; }
    .footer { text-align: center; font-size: 12px; color: #999; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>[${severityText}] SLA Breach Alert</h1>
    </div>
    <div class="content">
      <p>Hi ${adminName},</p>
      <p>An SLA breach has been detected:</p>
      <div class="alert-box">
        <p><strong>Metric:</strong> ${metricName}</p>
        <p><strong>Current Value:</strong> ${currentValue}</p>
        <p><strong>Threshold:</strong> ${threshold}</p>
        <p><strong>Severity:</strong> ${severityText}</p>
      </div>
      <p>Please investigate and take appropriate action.</p>
    </div>
    <div class="footer">
      <p>&copy; 2024 Elixio Marketplace. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    `,
    text: `
[${severityText}] SLA Breach Alert

Hi ${adminName},

An SLA breach has been detected:

Metric: ${metricName}
Current Value: ${currentValue}
Threshold: ${threshold}
Severity: ${severityText}

Please investigate and take appropriate action.

© 2024 Elixio Marketplace. All rights reserved.
    `,
  };
}
