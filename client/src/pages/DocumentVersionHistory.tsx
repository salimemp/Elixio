import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { History, FileText, Calendar, User, ChevronDown, ChevronUp, GitCompare } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface DocumentVersion {
  version: string;
  date: string;
  author: string;
  status: 'current' | 'archived';
  changes: string[];
  summary: string;
}

interface DocumentHistory {
  documentType: 'terms' | 'privacy';
  title: string;
  description: string;
  versions: DocumentVersion[];
}

const documentHistories: DocumentHistory[] = [
  {
    documentType: 'terms',
    title: 'Terms of Use',
    description: 'Complete version history of Elixio Terms of Use',
    versions: [
      {
        version: '1.0.0',
        date: 'November 14, 2024',
        author: 'Elixio Legal Team',
        status: 'current',
        summary: 'Initial release of Terms of Use for Elixio marketplace platform',
        changes: [
          'Established user account creation and management policies',
          'Defined creator and buyer obligations and responsibilities',
          'Set pricing, payment, and payout terms',
          'Outlined intellectual property rights and protections',
          'Established dispute resolution and arbitration procedures',
          'Set terms for account termination and service modifications',
        ],
      },
    ],
  },
  {
    documentType: 'privacy',
    title: 'Privacy Policy',
    description: 'Complete version history of Elixio Privacy Policy',
    versions: [
      {
        version: '1.0.0',
        date: 'November 14, 2024',
        author: 'Elixio Privacy & Compliance Team',
        status: 'current',
        summary: 'Initial release of comprehensive Privacy Policy with GDPR, PIPEDA, HIPAA, and CCPA compliance',
        changes: [
          'Comprehensive data collection and usage policies',
          'GDPR compliance with user rights and data processing basis',
          'PIPEDA compliance for Canadian users',
          'HIPAA compliance for health-related information',
          'CCPA compliance for California residents',
          'Data security measures including encryption and access controls',
          'Data retention and deletion policies',
          'Cookie management and tracking technologies',
          'International data transfer safeguards',
          'Data breach notification procedures',
          'Contact information for privacy inquiries',
        ],
      },
    ],
  },
];

function VersionCard({ version, isExpanded, onToggle }: { version: DocumentVersion; isExpanded: boolean; onToggle: () => void }) {
  return (
    <Card className="bg-white/10 border-white/20 hover:border-white/30 transition-colors">
      <CardHeader className="cursor-pointer" onClick={onToggle}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <CardTitle className="text-white text-lg">Version {version.version}</CardTitle>
              <Badge
                className={`${
                  version.status === 'current'
                    ? 'bg-green-500/30 text-green-300 border-green-500/50'
                    : 'bg-gray-500/30 text-gray-300 border-gray-500/50'
                } border`}
              >
                {version.status === 'current' ? 'Current' : 'Archived'}
              </Badge>
            </div>
            <CardDescription className="text-purple-300 mt-2">{version.summary}</CardDescription>
          </div>
          <button className="text-purple-300 hover:text-purple-100 transition-colors">
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent className="space-y-4 border-t border-white/10 pt-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex items-center gap-2 text-purple-300 mb-1">
                <Calendar className="w-4 h-4" />
                <span className="text-sm font-semibold">Release Date</span>
              </div>
              <p className="text-white">{version.date}</p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-purple-300 mb-1">
                <User className="w-4 h-4" />
                <span className="text-sm font-semibold">Author</span>
              </div>
              <p className="text-white">{version.author}</p>
            </div>
          </div>

          <div>
            <h4 className="text-purple-300 font-semibold mb-3 flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Key Changes & Additions
            </h4>
            <ul className="space-y-2">
              {version.changes.map((change, idx) => (
                <li key={idx} className="flex gap-3 text-purple-200">
                  <span className="text-purple-400 font-bold">•</span>
                  <span>{change}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-4">
            <p className="text-sm text-purple-300">
              <span className="font-semibold">Note:</span> This version is{' '}
              {version.status === 'current' ? 'currently in effect' : 'archived for reference'}.
              {version.status === 'current' && ' All users must comply with this version.'}
            </p>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

export default function DocumentVersionHistory() {
  const { t } = useTranslation();
  const [expandedVersions, setExpandedVersions] = useState<Set<string>>(new Set());

  const toggleExpanded = (versionKey: string) => {
    const newExpanded = new Set(expandedVersions);
    if (newExpanded.has(versionKey)) {
      newExpanded.delete(versionKey);
    } else {
      newExpanded.add(versionKey);
    }
    setExpandedVersions(newExpanded);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <History className="w-10 h-10 text-purple-300" />
            <h1 className="text-4xl font-bold text-white">Document Version History</h1>
          </div>
          <p className="text-purple-200 text-lg">
            Track all changes and updates to our legal documents
          </p>
        </div>

        {/* Tabs for different documents */}
        <Tabs defaultValue="terms" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-white/10 border-white/20 mb-8">
            <TabsTrigger value="terms" className="text-purple-200">
              Terms of Use
            </TabsTrigger>
            <TabsTrigger value="privacy" className="text-purple-200">
              Privacy Policy
            </TabsTrigger>
          </TabsList>

          {/* Terms of Use Tab */}
          <TabsContent value="terms" className="space-y-6">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white text-2xl">Terms of Use</CardTitle>
                <CardDescription className="text-purple-300">
                  {documentHistories[0].description}
                </CardDescription>
              </CardHeader>
            </Card>

            <div className="space-y-4">
              {documentHistories[0].versions.map((version, idx) => {
                const versionKey = `terms-${version.version}`;
                return (
                  <VersionCard
                    key={idx}
                    version={version}
                    isExpanded={expandedVersions.has(versionKey)}
                    onToggle={() => toggleExpanded(versionKey)}
                  />
                );
              })}
            </div>
          </TabsContent>

          {/* Privacy Policy Tab */}
          <TabsContent value="privacy" className="space-y-6">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white text-2xl">Privacy Policy</CardTitle>
                <CardDescription className="text-purple-300">
                  {documentHistories[1].description}
                </CardDescription>
              </CardHeader>
            </Card>

            <div className="space-y-4">
              {documentHistories[1].versions.map((version, idx) => {
                const versionKey = `privacy-${version.version}`;
                return (
                  <VersionCard
                    key={idx}
                    version={version}
                    isExpanded={expandedVersions.has(versionKey)}
                    onToggle={() => toggleExpanded(versionKey)}
                  />
                );
              })}
            </div>
          </TabsContent>
        </Tabs>

        {/* Information Card */}
        <Card className="bg-white/5 border-white/10 mt-12">
          <CardContent className="pt-6">
            <div className="space-y-4">
              <h3 className="text-white font-semibold text-lg">About Document Versioning</h3>
              <p className="text-purple-200">
                We maintain a complete history of all changes to our legal documents. This allows you to:
              </p>
              <ul className="space-y-2 text-purple-200">
                <li className="flex gap-3">
                  <span className="text-purple-400">✓</span>
                  <span>Review what has changed between versions</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-purple-400">✓</span>
                  <span>Understand the rationale behind updates</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-purple-400">✓</span>
                  <span>Access archived versions for reference</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-purple-400">✓</span>
                  <span>Stay informed about compliance improvements</span>
                </li>
              </ul>
              <p className="text-purple-300 text-sm pt-4">
                <span className="font-semibold">Note:</span> The current version is always the legally binding one. If you have questions about any changes, please contact our legal team at legal@elixio.com.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Action Button */}
        <div className="text-center mt-12">
          <Button
            onClick={() => window.history.back()}
            className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
          >
            Go Back
          </Button>
        </div>
      </div>
    </div>
  );
}
