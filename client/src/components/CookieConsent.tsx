import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { X, Cookie, Settings } from 'lucide-react';
import { useLocation } from 'wouter';
import CookieManagementCenter from './CookieManagementCenter';

export default function CookieConsent() {
  const { t } = useTranslation();
  const [showBanner, setShowBanner] = useState(false);
  const [showManagementCenter, setShowManagementCenter] = useState(false);
  const [, navigate] = useLocation();

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent');
    if (!consent) {
      // Show banner after a short delay for better UX
      setTimeout(() => setShowBanner(true), 1000);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookieConsent', 'accepted');
    setShowBanner(false);
  };

  const handleDecline = () => {
    localStorage.setItem('cookieConsent', 'declined');
    setShowBanner(false);
  };

  const handlePrivacyPolicy = () => {
    navigate('/privacy-policy');
  };

  if (!showBanner) return null;

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6 animate-in slide-in-from-bottom"
      role="dialog"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-description"
    >
      <div className="container max-w-6xl">
        <div className="glassmorphism rounded-2xl p-6 md:p-8 border border-white/20 shadow-2xl">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-purple-600/30 flex items-center justify-center">
                <Cookie className="w-6 h-6 text-purple-300" />
              </div>
            </div>
            
            <div className="flex-1">
              <h3 
                id="cookie-consent-title" 
                className="text-lg font-semibold text-white mb-2"
              >
                {t('cookie.title')}
              </h3>
              <p 
                id="cookie-consent-description" 
                className="text-purple-200 text-sm leading-relaxed"
              >
                {t('cookie.description')}{' '}
                <button
                  onClick={handlePrivacyPolicy}
                  className="text-purple-300 hover:text-purple-100 underline font-semibold transition-colors"
                  aria-label="View privacy policy"
                >
                  {t('cookie.privacyPolicy') || 'Privacy Policy'}
                </button>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <Button
                onClick={() => setShowManagementCenter(true)}
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10"
              >
                <Settings className="w-4 h-4 mr-2" />
                {t('cookie.manage') || 'Manage'}
              </Button>
              <Button
                onClick={handleAccept}
                className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white"
              >
                {t('cookie.accept')}
              </Button>
              <Button
                onClick={handleDecline}
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10"
              >
                {t('cookie.decline')}
              </Button>
            </div>

            <button
              onClick={handleDecline}
              className="absolute top-4 right-4 text-purple-300 hover:text-white transition-colors"
              aria-label={t('cookie.close')}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
      
      <CookieManagementCenter 
        open={showManagementCenter} 
        onOpenChange={setShowManagementCenter}
      />
    </div>
  );
}
