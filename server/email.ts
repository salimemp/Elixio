import { invokeLLM } from "./_core/llm";

interface EmailTemplate {
  subject: string;
  htmlContent: string;
  textContent: string;
}

interface EmailOptions {
  to: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
}

/**
 * Generate email content using LLM for dynamic templates
 */
async function generateEmailContent(
  templateType: string,
  variables: Record<string, string>
): Promise<EmailTemplate> {
  const prompt = `Generate a professional transactional email for: ${templateType}
  
Variables available: ${JSON.stringify(variables)}

Return a JSON object with:
- subject: Email subject line
- htmlContent: Professional HTML email body
- textContent: Plain text version

Make it professional, branded for Elixio marketplace, and include all relevant variables.`;

  const response = await invokeLLM({
    messages: [
      {
        role: "system",
        content:
          "You are an expert email template designer. Generate professional, branded transactional emails.",
      },
      { role: "user", content: prompt },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "email_template",
        strict: true,
        schema: {
          type: "object",
          properties: {
            subject: { type: "string", description: "Email subject line" },
            htmlContent: {
              type: "string",
              description: "HTML email body",
            },
            textContent: {
              type: "string",
              description: "Plain text version",
            },
          },
          required: ["subject", "htmlContent", "textContent"],
          additionalProperties: false,
        },
      },
    },
  });

  const content = response.choices[0].message.content;
  if (!content) throw new Error("Failed to generate email content");

  const contentStr = typeof content === "string" ? content : JSON.stringify(content);
  return JSON.parse(contentStr);
}

/**
 * Send referral invitation email
 */
export async function sendReferralInvitationEmail(
  recipientEmail: string,
  recipientName: string,
  referrerName: string,
  referralLink: string,
  referralCode: string
): Promise<boolean> {
  try {
    const template = await generateEmailContent("referral_invitation", {
      recipientName,
      referrerName,
      referralLink,
      referralCode,
      platformName: "Elixio",
    });

    return await sendEmail({
      to: recipientEmail,
      subject: template.subject,
      htmlContent: template.htmlContent,
      textContent: template.textContent,
    });
  } catch (error) {
    console.error("[Email] Failed to send referral invitation:", error);
    return false;
  }
}

/**
 * Send legal document update notification email
 */
export async function sendLegalUpdateEmail(
  recipientEmail: string,
  recipientName: string,
  documentType: string,
  effectiveDate: string,
  documentUrl: string,
  updateSummary: string
): Promise<boolean> {
  try {
    const template = await generateEmailContent("legal_document_update", {
      recipientName,
      documentType,
      effectiveDate,
      documentUrl,
      updateSummary,
      platformName: "Elixio",
    });

    return await sendEmail({
      to: recipientEmail,
      subject: template.subject,
      htmlContent: template.htmlContent,
      textContent: template.textContent,
    });
  } catch (error) {
    console.error("[Email] Failed to send legal update notification:", error);
    return false;
  }
}

/**
 * Send 2FA setup confirmation email
 */
export async function send2FASetupEmail(
  recipientEmail: string,
  recipientName: string,
  backupCodesCount: number
): Promise<boolean> {
  try {
    const template = await generateEmailContent("2fa_setup_confirmation", {
      recipientName,
      backupCodesCount: backupCodesCount.toString(),
      platformName: "Elixio",
      supportEmail: "support@elixio.com",
    });

    return await sendEmail({
      to: recipientEmail,
      subject: template.subject,
      htmlContent: template.htmlContent,
      textContent: template.textContent,
    });
  } catch (error) {
    console.error("[Email] Failed to send 2FA setup email:", error);
    return false;
  }
}

/**
 * Send backup code usage alert email
 */
export async function sendBackupCodeUsageAlert(
  recipientEmail: string,
  recipientName: string,
  usedAt: string,
  remainingCodes: number
): Promise<boolean> {
  try {
    const template = await generateEmailContent("backup_code_usage_alert", {
      recipientName,
      usedAt,
      remainingCodes: remainingCodes.toString(),
      platformName: "Elixio",
      supportEmail: "support@elixio.com",
    });

    return await sendEmail({
      to: recipientEmail,
      subject: template.subject,
      htmlContent: template.htmlContent,
      textContent: template.textContent,
    });
  } catch (error) {
    console.error("[Email] Failed to send backup code usage alert:", error);
    return false;
  }
}

/**
 * Send suspicious login alert email
 */
export async function sendSuspiciousLoginAlert(
  recipientEmail: string,
  recipientName: string,
  loginTime: string,
  loginLocation: string,
  ipAddress: string
): Promise<boolean> {
  try {
    const template = await generateEmailContent("suspicious_login_alert", {
      recipientName,
      loginTime,
      loginLocation,
      ipAddress,
      platformName: "Elixio",
      supportEmail: "support@elixio.com",
    });

    return await sendEmail({
      to: recipientEmail,
      subject: template.subject,
      htmlContent: template.htmlContent,
      textContent: template.textContent,
    });
  } catch (error) {
    console.error("[Email] Failed to send suspicious login alert:", error);
    return false;
  }
}

/**
 * Core email sending function
 * In production, this would integrate with a service like SendGrid, AWS SES, or Resend
 */
async function sendEmail(options: EmailOptions): Promise<boolean> {
  try {
    // TODO: Integrate with actual email service provider
    // For now, log to console in development
    if (process.env.NODE_ENV === "development") {
      console.log("[Email] Would send email:", {
        to: options.to,
        subject: options.subject,
        preview: options.htmlContent.substring(0, 100) + "...",
      });
      return true;
    }

    // Production: Use email service like SendGrid
    // const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
    //   method: 'POST',
    //   headers: {
    //     'Authorization': `Bearer ${process.env.SENDGRID_API_KEY}`,
    //     'Content-Type': 'application/json',
    //   },
    //   body: JSON.stringify({
    //     personalizations: [{ to: [{ email: options.to }] }],
    //     from: { email: 'noreply@elixio.com' },
    //     subject: options.subject,
    //     content: [
    //       { type: 'text/html', value: options.htmlContent },
    //       { type: 'text/plain', value: options.textContent || '' },
    //     ],
    //   }),
    // });

    // return response.ok;
    return true;
  } catch (error) {
    console.error("[Email] Failed to send email:", error);
    return false;
  }
}

export default {
  sendReferralInvitationEmail,
  sendLegalUpdateEmail,
  send2FASetupEmail,
  sendBackupCodeUsageAlert,
  sendSuspiciousLoginAlert,
};
