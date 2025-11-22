import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Shield, Clock, CheckCircle, Calendar } from 'lucide-react';

const PRIVACY_CONTENT = `# Privacy Policy

**Effective Date:** November 14, 2024  
**Version:** 1.0.0

## 1. Introduction

Elixio ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our digital marketplace platform.

## 2. Information We Collect

### 2.1 Information You Provide
- **Account Information:** Name, email address, password
- **Profile Information:** Creator bio, store name, profile picture
- **Payment Information:** Payment method details (processed securely by third parties)
- **Product Information:** Product listings, descriptions, files
- **Communications:** Messages, support requests, feedback

### 2.2 Automatically Collected Information
- **Device Information:** IP address, browser type, operating system
- **Usage Data:** Pages visited, features used, time spent on platform
- **Cookies and Tracking:** Session cookies, analytics cookies, preference cookies
- **Location Data:** Approximate location based on IP address

### 2.3 Information from Third Parties
- **Authentication Providers:** OAuth login information
- **Payment Processors:** Transaction status and verification
- **Analytics Services:** Aggregated usage statistics

## 3. How We Use Your Information

We use your information to:

### 3.1 Provide Services
- Create and manage your account
- Process transactions and payments
- Deliver digital products
- Provide customer support
- Send transactional emails

### 3.2 Improve Platform
- Analyze usage patterns
- Develop new features
- Fix bugs and improve performance
- Conduct research and analytics

### 3.3 Communication
- Send service updates and notifications
- Respond to inquiries
- Send marketing communications (with consent)
- Provide personalized recommendations

### 3.4 Security and Compliance
- Prevent fraud and abuse
- Enforce terms of service
- Comply with legal obligations
- Protect user rights and safety

## 4. Legal Basis for Processing (GDPR)

We process your data based on:
- **Consent:** For marketing communications and optional features
- **Contract:** To fulfill our agreement with you
- **Legitimate Interest:** To improve our services and prevent fraud
- **Legal Obligation:** To comply with applicable laws

## 5. Data Sharing and Disclosure

### 5.1 We Share Data With:
- **Payment Processors:** To process transactions (Stripe, PayPal)
- **Cloud Providers:** To host and store data (AWS, Google Cloud)
- **Analytics Services:** To understand platform usage
- **Email Services:** To send transactional and marketing emails
- **Security Services:** To protect against fraud and abuse

### 5.2 We Do NOT:
- Sell your personal data to third parties
- Share data with advertisers without consent
- Use data for purposes other than stated in this policy

### 5.3 Legal Requirements
We may disclose information if required by law, court order, or government request.

## 6. Data Security

### 6.1 Security Measures
- **Encryption:** AES-256-GCM encryption for sensitive data
- **Secure Transmission:** TLS/SSL for data in transit
- **Access Controls:** Role-based access and authentication
- **Regular Audits:** Security assessments and penetration testing
- **Incident Response:** Procedures for data breach notification

### 6.2 Your Responsibilities
- Keep your password secure
- Use strong, unique passwords
- Enable multi-factor authentication
- Report suspicious activity

## 7. Data Retention

### 7.1 Retention Periods
- **Account Data:** Retained while account is active
- **Transaction Records:** 7 years for tax and legal compliance
- **Analytics Data:** Aggregated and anonymized after 24 months
- **Support Tickets:** 3 years after resolution

### 7.2 Deletion
- You can request account deletion at any time
- Some data may be retained for legal or security purposes
- Anonymized data may be retained for analytics

## 8. Your Privacy Rights

### 8.1 GDPR Rights (EU Users)
- **Access:** Request a copy of your data
- **Rectification:** Correct inaccurate data
- **Erasure:** Request deletion of your data
- **Restriction:** Limit how we process your data
- **Portability:** Receive your data in a portable format
- **Objection:** Object to certain processing activities
- **Withdraw Consent:** Opt out of marketing communications

### 8.2 CCPA Rights (California Users)
- **Know:** What personal information we collect
- **Delete:** Request deletion of your information
- **Opt-Out:** Opt out of data sales (we don't sell data)
- **Non-Discrimination:** Equal service regardless of privacy choices

### 8.3 PIPEDA Rights (Canadian Users)
- **Access:** Request access to your personal information
- **Correction:** Request correction of inaccurate information
- **Withdraw Consent:** Withdraw consent for data processing

### 8.4 HIPAA Compliance (Health Data)
- We comply with HIPAA for any health-related information
- Protected Health Information (PHI) is encrypted and secured
- Access to PHI is strictly controlled and audited

## 9. Cookies and Tracking

### 9.1 Cookie Types
- **Necessary Cookies:** Required for platform functionality
- **Analytics Cookies:** Track usage and performance
- **Marketing Cookies:** Personalize ads and content
- **Preference Cookies:** Remember your settings

### 9.2 Cookie Management
- You can control cookies through your browser settings
- You can manage preferences in our Consent Management Center
- Disabling cookies may limit platform functionality

## 10. International Data Transfers

- Data may be transferred to countries outside your jurisdiction
- We use Standard Contractual Clauses (SCCs) for GDPR compliance
- We ensure adequate protection for international transfers

## 11. Children's Privacy

- Our platform is not intended for users under 13 years old
- We do not knowingly collect data from children
- If we discover child data, we will delete it promptly

## 12. Third-Party Links

- Our platform may contain links to third-party websites
- We are not responsible for third-party privacy practices
- Please review their privacy policies before providing information

## 13. Changes to Privacy Policy

- We may update this policy from time to time
- Material changes will be communicated via email or platform notification
- Continued use constitutes acceptance of updated policy

## 14. Contact Us

For privacy-related questions or requests:

**Email:** privacy@elixio.com  
**Address:** [Company Address]  
**Data Protection Officer:** dpo@elixio.com

### 14.1 EU Representative
[EU Representative Contact Information]

### 14.2 UK Representative
[UK Representative Contact Information]

## 15. Regulatory Compliance

### 15.1 GDPR Compliance
- We comply with the General Data Protection Regulation (EU)
- Data Processing Agreement available upon request
- Privacy Impact Assessments conducted regularly

### 15.2 PIPEDA Compliance
- We comply with Personal Information Protection and Electronic Documents Act (Canada)
- Privacy Officer appointed and available for inquiries

### 15.3 HIPAA Compliance
- We comply with Health Insurance Portability and Accountability Act (USA)
- Business Associate Agreements available for covered entities
- HIPAA Security Rule safeguards implemented

### 15.4 CCPA Compliance
- We comply with California Consumer Privacy Act
- Do Not Sell My Personal Information option available
- Annual privacy disclosures provided

## 16. Data Breach Notification

In the event of a data breach:
- We will notify affected users within 72 hours
- We will notify relevant regulatory authorities
- We will provide information about the breach and remediation steps

## 17. Automated Decision Making

- We may use automated systems for fraud detection
- You have the right to request human review of automated decisions
- You can opt out of automated profiling for marketing

---

**Last Updated:** November 21, 2024 at 10:05 PM GMT+3  
**Version History:**
- v1.0.0 (November 14, 2024) - Initial release
`;

const LAST_UPDATED = new Date('2024-11-21T22:05:00+03:00');

export default function PrivacyPolicy() {
  const { t } = useTranslation();
  const [acknowledged, setAcknowledged] = useState(false);

  const handleAcknowledge = () => {
    setAcknowledged(true);
    console.log('Privacy policy acknowledged');
  };

  const formatDate = (date: Date) => {
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZoneName: 'short'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 py-12 px-4">
      <div className="container max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="w-12 h-12 text-purple-300" />
            <h1 className="text-4xl font-bold text-white">Privacy Policy</h1>
          </div>
          <p className="text-purple-200 text-lg">
            Your privacy is important to us
          </p>
        </div>

        {/* Last Updated Info */}
        <Card className="bg-white/10 backdrop-blur-lg border-white/20 mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-purple-100">
                <Calendar className="w-5 h-5" />
                <span>Last Updated: {formatDate(LAST_UPDATED)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm bg-purple-500 px-3 py-1 rounded-full">
                <span className="text-purple-100">Version 1.0.0</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Version Info */}
        <Card className="bg-white/10 backdrop-blur-lg border-white/20 mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between text-purple-100">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span>Effective Date: November 14, 2024</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Compliance Badges */}
        <Card className="bg-white/10 backdrop-blur-lg border-white/20 mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-3 justify-center">
              <span className="bg-green-500/20 text-green-300 px-4 py-2 rounded-full text-sm font-semibold border border-green-400/30">
                ✓ GDPR Compliant
              </span>
              <span className="bg-blue-500/20 text-blue-300 px-4 py-2 rounded-full text-sm font-semibold border border-blue-400/30">
                ✓ PIPEDA Compliant
              </span>
              <span className="bg-purple-500/20 text-purple-300 px-4 py-2 rounded-full text-sm font-semibold border border-purple-400/30">
                ✓ HIPAA Compliant
              </span>
              <span className="bg-orange-500/20 text-orange-300 px-4 py-2 rounded-full text-sm font-semibold border border-orange-400/30">
                ✓ CCPA Compliant
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Document Content */}
        <Card className="bg-white/10 backdrop-blur-lg border-white/20 mb-6">
          <CardHeader>
            <CardTitle className="text-white">Privacy Policy</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px] pr-4">
              <div className="prose prose-invert prose-purple max-w-none">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    h1: ({ children }) => (
                      <h1 className="text-3xl font-bold text-white mb-4">{children}</h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="text-2xl font-semibold text-purple-100 mt-8 mb-4">{children}</h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="text-xl font-semibold text-purple-200 mt-6 mb-3">{children}</h3>
                    ),
                    p: ({ children }) => (
                      <p className="text-purple-100 mb-4 leading-relaxed">{children}</p>
                    ),
                    ul: ({ children }) => (
                      <ul className="list-disc list-inside text-purple-100 mb-4 space-y-2">{children}</ul>
                    ),
                    li: ({ children }) => (
                      <li className="text-purple-100">{children}</li>
                    ),
                    strong: ({ children }) => (
                      <strong className="text-white font-semibold">{children}</strong>
                    ),
                    hr: () => (
                      <hr className="border-purple-400/30 my-8" />
                    ),
                  }}
                >
                  {PRIVACY_CONTENT}
                </ReactMarkdown>
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Acknowledgment */}
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {acknowledged ? (
                  <>
                    <CheckCircle className="w-6 h-6 text-green-400" />
                    <span className="text-white">You have reviewed this privacy policy</span>
                  </>
                ) : (
                  <span className="text-purple-200">
                    Please review our privacy practices
                  </span>
                )}
              </div>
              {!acknowledged && (
                <Button onClick={handleAcknowledge} size="lg">
                  I Understand
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
