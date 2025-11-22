import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Copy, RefreshCw, AlertCircle, CheckCircle2, Shield } from 'lucide-react';
import QRCode from 'qrcode';

interface MFASetupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onMFAEnabled?: () => void;
}

export default function MFASetup({ open, onOpenChange, onMFAEnabled }: MFASetupProps) {
  const [step, setStep] = useState<'intro' | 'setup' | 'verify' | 'backup'>('intro');
  const [qrCode, setQrCode] = useState<string>('');
  const [secret, setSecret] = useState<string>('');
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [verificationCode, setVerificationCode] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const generateSecret = async () => {
    setLoading(true);
    try {
      // In a real app, this would call your backend to generate a TOTP secret
      // For now, we'll generate a mock secret
      const mockSecret = 'JBSWY3DPEBLW64TMMQ======';
      setSecret(mockSecret);

      // Generate QR code
      const qrDataUrl = await QRCode.toDataURL(
        `otpauth://totp/Elixio:user@example.com?secret=${mockSecret}&issuer=Elixio`,
        { width: 300 }
      );
      setQrCode(qrDataUrl);

      // Generate backup codes
      const codes = Array.from({ length: 10 }, () =>
        Math.random().toString(36).substring(2, 10).toUpperCase()
      );
      setBackupCodes(codes);

      setStep('setup');
    } catch (error) {
      console.error('Failed to generate secret:', error);
      toast.error('Failed to generate 2FA setup');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (verificationCode.length !== 6) {
      toast.error('Please enter a 6-digit code');
      return;
    }

    setLoading(true);
    try {
      // In a real app, this would call your backend to verify the code
      // For now, we'll just accept any 6-digit code
      setStep('backup');
    } catch (error) {
      console.error('Failed to verify code:', error);
      toast.error('Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    try {
      // In a real app, this would call your backend to enable MFA
      toast.success('2FA has been enabled successfully');
      onMFAEnabled?.();
      onOpenChange(false);
      setStep('intro');
    } catch (error) {
      console.error('Failed to enable MFA:', error);
      toast.error('Failed to enable 2FA');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const downloadBackupCodes = () => {
    const content = `Elixio 2FA Backup Codes\n\nSave these codes in a secure location. Each code can only be used once.\n\n${backupCodes.join('\n')}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'elixio-backup-codes.txt';
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Backup codes downloaded');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-800 border-white/20">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-purple-300" />
            <DialogTitle className="text-white text-2xl">Set Up Two-Factor Authentication</DialogTitle>
          </div>
          <DialogDescription className="text-purple-200">
            Add an extra layer of security to your account
          </DialogDescription>
        </DialogHeader>

        {/* Intro Step */}
        {step === 'intro' && (
          <div className="space-y-4 py-4">
            <Card className="bg-white/10 border-white/20">
              <CardHeader>
                <CardTitle className="text-white">Why 2FA?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-purple-200">
                <p>Two-factor authentication adds an extra layer of security to your account by requiring a second verification method beyond your password.</p>
                <ul className="space-y-2">
                  <li className="flex gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Protect your digital assets from unauthorized access</span>
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Receive time-based codes on your authenticator app</span>
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <span>Get backup codes for account recovery</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-blue-500/20 border-blue-500/30">
              <CardContent className="pt-6 flex gap-3">
                <AlertCircle className="w-5 h-5 text-blue-300 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-blue-200">
                  You'll need an authenticator app like Google Authenticator, Microsoft Authenticator, or Authy.
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Setup Step */}
        {step === 'setup' && qrCode && (
          <div className="space-y-4 py-4">
            <div className="space-y-3">
              <Label className="text-white">Step 1: Scan QR Code</Label>
              <p className="text-sm text-purple-200">
                Use your authenticator app to scan this QR code:
              </p>
              <div className="flex justify-center p-4 bg-white/10 rounded-lg">
                <img src={qrCode} alt="2FA QR Code" className="w-48 h-48" />
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-white">Step 2: Manual Entry (if QR doesn't work)</Label>
              <div className="flex gap-2">
                <Input
                  value={secret}
                  readOnly
                  className="bg-white/10 border-white/20 text-white"
                />
                <Button
                  onClick={() => copyToClipboard(secret)}
                  variant="outline"
                  className="border-white/20 text-purple-200 hover:bg-white/10"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="verificationCode" className="text-white">
                Step 3: Enter 6-Digit Code
              </Label>
              <p className="text-sm text-purple-200">
                Enter the code from your authenticator app:
              </p>
              <Input
                id="verificationCode"
                placeholder="000000"
                maxLength={6}
                value={verificationCode}
                onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ''))}
                className="bg-white/10 border-white/20 text-white text-center text-2xl tracking-widest"
              />
            </div>
          </div>
        )}

        {/* Backup Codes Step */}
        {step === 'backup' && (
          <div className="space-y-4 py-4">
            <Card className="bg-orange-500/20 border-orange-500/30">
              <CardContent className="pt-6 flex gap-3">
                <AlertCircle className="w-5 h-5 text-orange-300 flex-shrink-0 mt-0.5" />
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-orange-200">Save Your Backup Codes</p>
                  <p className="text-sm text-orange-200">
                    Store these codes in a safe place. You can use them to access your account if you lose access to your authenticator app.
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="bg-white/5 border border-white/10 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-2">
                {backupCodes.map((code, idx) => (
                  <div key={idx} className="text-sm text-purple-200 font-mono">
                    {code}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={downloadBackupCodes}
                variant="outline"
                className="flex-1 border-white/20 text-purple-200 hover:bg-white/10"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Download Codes
              </Button>
              <Button
                onClick={() => copyToClipboard(backupCodes.join('\n'))}
                variant="outline"
                className="flex-1 border-white/20 text-purple-200 hover:bg-white/10"
              >
                <Copy className="w-4 h-4 mr-2" />
                Copy All
              </Button>
            </div>
          </div>
        )}

        <DialogFooter className="flex gap-2 mt-6">
          {step === 'intro' && (
            <>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="border-white/20 text-purple-200 hover:bg-white/10"
              >
                Cancel
              </Button>
              <Button
                onClick={generateSecret}
                disabled={loading}
                className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
              >
                Get Started
              </Button>
            </>
          )}

          {step === 'setup' && (
            <>
              <Button
                variant="outline"
                onClick={() => setStep('intro')}
                className="border-white/20 text-purple-200 hover:bg-white/10"
              >
                Back
              </Button>
              <Button
                onClick={handleVerify}
                disabled={loading || verificationCode.length !== 6}
                className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
              >
                Verify Code
              </Button>
            </>
          )}

          {step === 'backup' && (
            <>
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="border-white/20 text-purple-200 hover:bg-white/10"
              >
                Cancel
              </Button>
              <Button
                onClick={handleComplete}
                disabled={loading}
                className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white"
              >
                Complete Setup
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
