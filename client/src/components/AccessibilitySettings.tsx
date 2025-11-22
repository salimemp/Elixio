import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { 
  Settings, 
  X, 
  Volume2, 
  Eye, 
  Type, 
  Keyboard,
  Contrast
} from 'lucide-react';

interface AccessibilityPreferences {
  highContrast: boolean;
  largeText: boolean;
  reduceMotion: boolean;
  keyboardNavigation: boolean;
  screenReaderMode: boolean;
  textToSpeech: boolean;
  speechRate: number;
}

const defaultPreferences: AccessibilityPreferences = {
  highContrast: false,
  largeText: false,
  reduceMotion: false,
  keyboardNavigation: true,
  screenReaderMode: false,
  textToSpeech: false,
  speechRate: 1.0,
};

export default function AccessibilitySettings() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [preferences, setPreferences] = useState<AccessibilityPreferences>(defaultPreferences);

  useEffect(() => {
    // Load preferences from localStorage
    const saved = localStorage.getItem('accessibilityPreferences');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPreferences({ ...defaultPreferences, ...parsed });
        applyPreferences({ ...defaultPreferences, ...parsed });
      } catch (e) {
        console.error('Failed to load accessibility preferences');
      }
    }
  }, []);

  const applyPreferences = (prefs: AccessibilityPreferences) => {
    const root = document.documentElement;
    
    // High contrast
    if (prefs.highContrast) {
      root.classList.add('high-contrast');
    } else {
      root.classList.remove('high-contrast');
    }

    // Large text
    if (prefs.largeText) {
      root.style.fontSize = '120%';
    } else {
      root.style.fontSize = '';
    }

    // Reduce motion
    if (prefs.reduceMotion) {
      root.style.setProperty('--animation-duration', '0.01ms');
    } else {
      root.style.removeProperty('--animation-duration');
    }

    // Screen reader mode
    if (prefs.screenReaderMode) {
      root.setAttribute('aria-live', 'polite');
    } else {
      root.removeAttribute('aria-live');
    }
  };

  const updatePreference = (key: keyof AccessibilityPreferences, value: any) => {
    const updated = { ...preferences, [key]: value };
    setPreferences(updated);
    localStorage.setItem('accessibilityPreferences', JSON.stringify(updated));
    applyPreferences(updated);
  };

  return (
    <>
      {/* Floating Settings Button - Positioned on LEFT side */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 left-6 z-50 w-14 h-14 rounded-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-2xl flex items-center justify-center transition-transform hover:scale-110"
        aria-label={t('accessibility.openSettings')}
        title="Accessibility Settings"
      >
        <Settings className="w-6 h-6 text-white" />
      </button>

      {/* Settings Panel */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto glassmorphism border-white/20">
            <CardHeader className="flex flex-row items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-600/30 flex items-center justify-center">
                  <Settings className="w-6 h-6 text-blue-300" />
                </div>
                <CardTitle className="text-white text-xl">{t('accessibility.title')}</CardTitle>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-purple-300 hover:text-white transition-colors"
                aria-label={t('accessibility.close')}
              >
                <X className="w-5 h-5" />
              </button>
            </CardHeader>

            <CardContent className="p-6 space-y-6">
              {/* Visual Settings */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Eye className="w-5 h-5" />
                  {t('accessibility.visual')}
                </h3>

                <div className="flex items-center justify-between">
                  <Label htmlFor="high-contrast" className="text-purple-200 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <Contrast className="w-4 h-4" />
                      {t('accessibility.highContrast')}
                    </div>
                    <p className="text-xs text-purple-300 mt-1">
                      {t('accessibility.highContrastDesc')}
                    </p>
                  </Label>
                  <Switch
                    id="high-contrast"
                    checked={preferences.highContrast}
                    onCheckedChange={(checked) => updatePreference('highContrast', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="large-text" className="text-purple-200 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <Type className="w-4 h-4" />
                      {t('accessibility.largeText')}
                    </div>
                    <p className="text-xs text-purple-300 mt-1">
                      {t('accessibility.largeTextDesc')}
                    </p>
                  </Label>
                  <Switch
                    id="large-text"
                    checked={preferences.largeText}
                    onCheckedChange={(checked) => updatePreference('largeText', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="reduce-motion" className="text-purple-200 cursor-pointer">
                    {t('accessibility.reduceMotion')}
                    <p className="text-xs text-purple-300 mt-1">
                      {t('accessibility.reduceMotionDesc')}
                    </p>
                  </Label>
                  <Switch
                    id="reduce-motion"
                    checked={preferences.reduceMotion}
                    onCheckedChange={(checked) => updatePreference('reduceMotion', checked)}
                  />
                </div>
              </div>

              {/* Navigation Settings */}
              <div className="space-y-4 pt-4 border-t border-white/10">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Keyboard className="w-5 h-5" />
                  {t('accessibility.navigation')}
                </h3>

                <div className="flex items-center justify-between">
                  <Label htmlFor="keyboard-nav" className="text-purple-200 cursor-pointer">
                    {t('accessibility.keyboardNav')}
                    <p className="text-xs text-purple-300 mt-1">
                      {t('accessibility.keyboardNavDesc')}
                    </p>
                  </Label>
                  <Switch
                    id="keyboard-nav"
                    checked={preferences.keyboardNavigation}
                    onCheckedChange={(checked) => updatePreference('keyboardNavigation', checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="screen-reader" className="text-purple-200 cursor-pointer">
                    <div className="flex items-center gap-2">
                      <Volume2 className="w-4 h-4" />
                      {t('accessibility.screenReader')}
                    </div>
                    <p className="text-xs text-purple-300 mt-1">
                      {t('accessibility.screenReaderDesc')}
                    </p>
                  </Label>
                  <Switch
                    id="screen-reader"
                    checked={preferences.screenReaderMode}
                    onCheckedChange={(checked) => updatePreference('screenReaderMode', checked)}
                  />
                </div>
              </div>

              {/* Text-to-Speech Settings */}
              <div className="space-y-4 pt-4 border-t border-white/10">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Volume2 className="w-5 h-5" />
                  {t('accessibility.textToSpeech')}
                </h3>

                <div className="flex items-center justify-between">
                  <Label htmlFor="tts" className="text-purple-200 cursor-pointer">
                    {t('accessibility.enableTTS')}
                    <p className="text-xs text-purple-300 mt-1">
                      {t('accessibility.enableTTSDesc')}
                    </p>
                  </Label>
                  <Switch
                    id="tts"
                    checked={preferences.textToSpeech}
                    onCheckedChange={(checked) => updatePreference('textToSpeech', checked)}
                  />
                </div>

                {preferences.textToSpeech && (
                  <div className="space-y-2">
                    <Label htmlFor="speech-rate" className="text-purple-200">
                      {t('accessibility.speechRate')}
                    </Label>
                    <Slider
                      id="speech-rate"
                      min={0.5}
                      max={2}
                      step={0.1}
                      value={[preferences.speechRate]}
                      onValueChange={(value) => updatePreference('speechRate', value[0])}
                      className="w-full"
                    />
                    <p className="text-xs text-purple-300">{preferences.speechRate.toFixed(1)}x</p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-white/10">
                <Button
                  onClick={() => {
                    setPreferences(defaultPreferences);
                    localStorage.removeItem('accessibilityPreferences');
                    applyPreferences(defaultPreferences);
                  }}
                  variant="outline"
                  className="flex-1 border-white/20 text-white hover:bg-white/10"
                >
                  {t('accessibility.reset')}
                </Button>
                <Button
                  onClick={() => setIsOpen(false)}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                >
                  {t('accessibility.close')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
