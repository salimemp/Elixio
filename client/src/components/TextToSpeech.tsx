import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Volume2, VolumeX, Pause, Play, SkipForward, SkipBack } from 'lucide-react';

// Language to voice mapping for better pronunciation
const languageVoiceMap: Record<string, string[]> = {
  en: ['en-US', 'en-GB', 'en-AU'],
  es: ['es-ES', 'es-MX', 'es-AR'],
  fr: ['fr-FR', 'fr-CA'],
  de: ['de-DE'],
  tr: ['tr-TR'],
  zh: ['zh-CN', 'zh-TW', 'zh-HK'],
  ja: ['ja-JP'],
  ko: ['ko-KR'],
  ms: ['ms-MY'],
  ar: ['ar-SA', 'ar-EG'],
  he: ['he-IL'],
  hi: ['hi-IN'],
  ta: ['ta-IN'],
  bn: ['bn-IN', 'bn-BD'],
  it: ['it-IT'],
};

export default function TextToSpeech() {
  const { t, i18n } = useTranslation();
  const [isEnabled, setIsEnabled] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentUtterance, setCurrentUtterance] = useState<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    // Load TTS preference
    const prefs = localStorage.getItem('accessibilityPreferences');
    if (prefs) {
      try {
        const parsed = JSON.parse(prefs);
        setIsEnabled(parsed.textToSpeech || false);
      } catch (e) {
        console.error('Failed to load TTS preference');
      }
    }
  }, []);

  const getVoiceForLanguage = (lang: string): SpeechSynthesisVoice | null => {
    const voices = window.speechSynthesis.getVoices();
    const langCodes = languageVoiceMap[lang] || [lang];

    // Try to find a voice that matches the language
    for (const code of langCodes) {
      const voice = voices.find(v => v.lang.startsWith(code));
      if (voice) return voice;
    }

    // Fallback to any voice with the same language prefix
    return voices.find(v => v.lang.startsWith(lang.split('-')[0])) || voices[0] || null;
  };

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) {
      console.error('Speech synthesis not supported');
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voice = getVoiceForLanguage(i18n.language);
    
    if (voice) {
      utterance.voice = voice;
    }

    // Get speech rate from preferences
    const prefs = localStorage.getItem('accessibilityPreferences');
    if (prefs) {
      try {
        const parsed = JSON.parse(prefs);
        utterance.rate = parsed.speechRate || 1.0;
      } catch (e) {
        utterance.rate = 1.0;
      }
    }

    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentUtterance(null);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentUtterance(null);
    };

    setCurrentUtterance(utterance);
    window.speechSynthesis.speak(utterance);
  };

  const readPageContent = () => {
    // Get main content text
    const mainContent = document.querySelector('main');
    if (!mainContent) return;

    // Extract text content, excluding script and style tags
    const textContent = Array.from(mainContent.querySelectorAll('h1, h2, h3, p, li, button, a'))
      .map(el => el.textContent?.trim())
      .filter(text => text && text.length > 0)
      .join('. ');

    if (textContent) {
      speakText(textContent);
    }
  };

  const togglePlayPause = () => {
    if (!('speechSynthesis' in window)) return;

    if (isPlaying && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    } else if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      readPageContent();
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentUtterance(null);
    }
  };

  if (!isEnabled) return null;

  return (
    <div className="fixed bottom-40 right-6 z-40 flex flex-col gap-2">
      {/* Main TTS Button */}
      <Button
        onClick={togglePlayPause}
        className="w-14 h-14 rounded-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 shadow-2xl"
        aria-label={isPlaying && !isPaused ? t('tts.pause') : t('tts.play')}
      >
        {isPlaying && !isPaused ? (
          <Pause className="w-6 h-6 text-white" />
        ) : (
          <Volume2 className="w-6 h-6 text-white" />
        )}
      </Button>

      {/* Stop Button (shown when playing) */}
      {isPlaying && (
        <Button
          onClick={stopSpeaking}
          variant="outline"
          className="w-14 h-14 rounded-full border-white/20 bg-white/10 hover:bg-white/20"
          aria-label={t('tts.stop')}
        >
          <VolumeX className="w-5 h-5 text-white" />
        </Button>
      )}
    </div>
  );
}
