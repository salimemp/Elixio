import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText, Clock, CheckCircle } from 'lucide-react';

const TERMS_CONTENT = `# Terms of Use

**Effective Date:** November 14, 2024  
**Version:** 1.0.0

## 1. Acceptance of Terms

By accessing or using the Elixio digital marketplace platform ("Service"), you agree to be bound by these Terms of Use ("Terms"). If you do not agree to these Terms, please do not use the Service.

## 2. Description of Service

Elixio is a digital marketplace platform that connects creators with buyers for the purchase and sale of digital products, including but not limited to:

- Digital downloads (PDFs, eBooks, templates)
- Software and applications
- Digital art and graphics
- Audio and music files
- Video content
- Educational materials

## 3. User Accounts

### 3.1 Account Creation
- You must create an account to access certain features of the Service
- You must provide accurate, current, and complete information
- You are responsible for maintaining the confidentiality of your account credentials
- You are responsible for all activities that occur under your account

### 3.2 Account Types
- **Buyer Account:** Allows you to browse, purchase, and download digital products
- **Creator Account:** Allows you to list, sell, and manage digital products

### 3.3 Account Termination
- You may terminate your account at any time
- We reserve the right to suspend or terminate accounts that violate these Terms

## 4. Creator Obligations

### 4.1 Product Listings
- You must own or have the right to sell all products you list
- Product descriptions must be accurate and not misleading
- You must deliver products as described
- You are responsible for customer support for your products

### 4.2 Prohibited Content
Creators may not list products that:
- Infringe on intellectual property rights
- Contain malware, viruses, or harmful code
- Promote illegal activities
- Contain hate speech, harassment, or discriminatory content
- Violate privacy or data protection laws

### 4.3 Pricing and Payments
- You set your own prices for products
- Elixio charges a platform fee on each transaction
- Payments are processed securely through our payment partners
- Payouts are made according to the payout schedule

## 5. Buyer Obligations

### 5.1 Purchases
- All purchases are final unless otherwise stated
- You receive a license to use the product according to the creator's terms
- You may not redistribute, resell, or share purchased products

### 5.2 Refunds
- Refund policies are set by individual creators
- Disputes should be resolved directly with the creator
- Elixio may mediate disputes at its discretion

## 6. Intellectual Property

### 6.1 Platform Content
- Elixio owns all rights to the platform, including design, code, and branding
- You may not copy, modify, or distribute platform content without permission

### 6.2 User Content
- You retain ownership of content you upload
- You grant Elixio a license to display and distribute your content on the platform
- You represent that you have all necessary rights to your content

## 7. Payment Terms

### 7.1 Platform Fees
- Elixio charges a percentage fee on each transaction
- Fees are clearly disclosed before completing a transaction
- Fees are non-refundable

### 7.2 Payment Processing
- Payments are processed through secure third-party payment processors
- You agree to the terms of our payment processors
- Payment information is encrypted and stored securely

## 8. Privacy and Data Protection

- Your use of the Service is subject to our Privacy Policy
- We comply with GDPR, PIPEDA, and HIPAA regulations
- You have the right to access, modify, and delete your personal data

## 9. Security

### 9.1 Platform Security
- We implement industry-standard security measures
- We use AES-256-GCM encryption for sensitive data
- We employ rate limiting and fraud detection

### 9.2 User Responsibilities
- You must keep your account credentials secure
- You must report security vulnerabilities responsibly
- You must not attempt to breach platform security

## 10. Prohibited Activities

You may not:
- Use the Service for illegal purposes
- Interfere with platform operations
- Attempt to gain unauthorized access
- Scrape or harvest data from the platform
- Impersonate other users or entities
- Engage in fraudulent activities

## 11. Disclaimer of Warranties

THE SERVICE IS PROVIDED "AS IS" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR SECURE.

## 12. Limitation of Liability

TO THE MAXIMUM EXTENT PERMITTED BY LAW, ELIXIO SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING OUT OF YOUR USE OF THE SERVICE.

## 13. Indemnification

You agree to indemnify and hold Elixio harmless from any claims, damages, or expenses arising from your use of the Service or violation of these Terms.

## 14. Dispute Resolution

### 14.1 Governing Law
These Terms are governed by the laws of [Jurisdiction]

### 14.2 Arbitration
Disputes shall be resolved through binding arbitration

### 14.3 Class Action Waiver
You waive the right to participate in class action lawsuits

## 15. Changes to Terms

- We may update these Terms at any time
- Material changes will be communicated via email or platform notification
- Continued use of the Service constitutes acceptance of updated Terms

## 16. Contact Information

For questions about these Terms, please contact:
- Email: legal@elixio.com
- Address: [Company Address]

## 17. Severability

If any provision of these Terms is found to be unenforceable, the remaining provisions shall remain in full effect.

## 18. Entire Agreement

These Terms constitute the entire agreement between you and Elixio regarding the Service.

---

**Last Updated:** November 14, 2024  
**Version History:**
- v1.0.0 (November 14, 2024) - Initial release
`;

export default function TermsOfUse() {
  const { t } = useTranslation();
  const [accepted, setAccepted] = useState(false);

  const handleAccept = () => {
    setAccepted(true);
    // TODO: Track acceptance in database
    console.log('Terms accepted');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 py-12 px-4">
      <div className="container max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <FileText className="w-12 h-12 text-purple-300" />
            <h1 className="text-4xl font-bold text-white">Terms of Use</h1>
          </div>
          <p className="text-purple-200 text-lg">
            Please read these terms carefully before using Elixio
          </p>
        </div>

        {/* Version Info */}
        <Card className="bg-white/10 backdrop-blur-lg border-white/20 mb-6">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between text-purple-100">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span>Effective Date: November 14, 2024</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm bg-purple-500 px-3 py-1 rounded-full">
                  Version 1.0.0
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Document Content */}
        <Card className="bg-white/10 backdrop-blur-lg border-white/20 mb-6">
          <CardHeader>
            <CardTitle className="text-white">Terms and Conditions</CardTitle>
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
                  {TERMS_CONTENT}
                </ReactMarkdown>
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Acceptance */}
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {accepted ? (
                  <>
                    <CheckCircle className="w-6 h-6 text-green-400" />
                    <span className="text-white">You have accepted these terms</span>
                  </>
                ) : (
                  <span className="text-purple-200">
                    By using Elixio, you agree to these terms
                  </span>
                )}
              </div>
              {!accepted && (
                <Button onClick={handleAccept} size="lg">
                  I Accept
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
