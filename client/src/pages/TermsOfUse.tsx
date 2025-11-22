import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText, Clock, CheckCircle, Calendar } from 'lucide-react';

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
- You must not list products that violate intellectual property rights
- You must not list products that contain malware, viruses, or harmful code

### 4.2 Pricing and Payments
- Creators set their own product prices
- Elixio collects a service fee (percentage of each sale)
- Payments are processed through secure payment processors
- Creators receive payouts according to our payment schedule

### 4.3 Content Restrictions
- No illegal or harmful content
- No adult or explicit content (unless clearly labeled)
- No hate speech or discriminatory content
- No spam or misleading marketing

## 5. Buyer Rights and Responsibilities

### 5.1 Purchases
- By purchasing a product, you agree to the terms of use provided by the creator
- Digital products are non-refundable except in cases of technical issues
- You have the right to download your purchased products

### 5.2 Usage Rights
- You may use purchased products for personal or commercial use (as specified by creator)
- You may not redistribute or resell purchased products without permission
- You may not share your account or login credentials

### 5.3 Intellectual Property
- Purchased products remain the intellectual property of the creator
- You receive a license to use the product according to creator's terms

## 6. Intellectual Property Rights

### 6.1 Platform Content
- All content on Elixio (design, layout, functionality) is owned by Elixio
- You may not reproduce, modify, or distribute platform content

### 6.2 User Content
- You retain ownership of all content you upload
- By uploading content, you grant Elixio a license to host and display it
- You are responsible for ensuring you have the right to upload your content

## 7. Limitation of Liability

- Elixio is provided "as is" without warranties
- Elixio is not liable for indirect, incidental, or consequential damages
- Elixio's total liability is limited to the amount you paid for the product

## 8. Indemnification

You agree to indemnify and hold harmless Elixio from any claims arising from:
- Your use of the Service
- Your violation of these Terms
- Your violation of any laws or regulations
- Your infringement of third-party rights

## 9. Dispute Resolution

### 9.1 Informal Resolution
- Disputes will first be addressed through informal negotiation
- Contact our support team at support@elixio.com

### 9.2 Arbitration
- If informal resolution fails, disputes will be resolved through binding arbitration
- Arbitration will be conducted in English
- Each party bears its own costs

### 9.3 Governing Law
- These Terms are governed by applicable international law
- Disputes are subject to the jurisdiction of international arbitration

## 10. Termination

Elixio may terminate or suspend your account if:
- You violate these Terms
- You engage in fraudulent or illegal activity
- You infringe on intellectual property rights
- You violate applicable laws

## 11. Modifications to Terms

- Elixio may modify these Terms at any time
- Material changes will be communicated to users
- Continued use of the Service constitutes acceptance of modified Terms

## 12. Contact Information

For questions about these Terms, contact:

**Email:** support@elixio.com  
**Address:** [Company Address]  
**Support:** https://support.elixio.com

## 13. Severability

If any provision of these Terms is found to be unenforceable, the remaining provisions will continue in effect.

## 14. Entire Agreement

These Terms constitute the entire agreement between you and Elixio regarding the Service.

---

**Last Updated:** November 21, 2024 at 10:05 PM GMT+3  
**Version History:**
- v1.0.0 (November 14, 2024) - Initial release
`;

const LAST_UPDATED = new Date('2024-11-21T22:05:00+03:00');

export default function TermsOfUse() {
  const { t } = useTranslation();
  const [acknowledged, setAcknowledged] = useState(false);

  const handleAccept = () => {
    setAcknowledged(true);
    console.log('Terms of Use accepted');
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
            <FileText className="w-12 h-12 text-purple-300" />
            <h1 className="text-4xl font-bold text-white">Terms of Use</h1>
          </div>
          <p className="text-purple-200 text-lg">
            Please read these terms carefully before using Elixio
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
                {acknowledged ? (
                  <>
                    <CheckCircle className="w-6 h-6 text-green-400" />
                    <span className="text-white">You have accepted the Terms of Use</span>
                  </>
                ) : (
                  <span className="text-purple-200">
                    Please review and accept our terms
                  </span>
                )}
              </div>
              {!acknowledged && (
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
