import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Mic, MicOff, Volume2, Languages, Command } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useLocation } from 'wouter';

/**
 * Voice Recognition Component
 * Provides speech-to-text, voice commands, and voice translation
 */

interface VoiceRecognitionProps {
  onTranscript?: (text: string) => void;
  enableCommands?: boolean;
  enableTranslation?: boolean;
}

export default function VoiceRecognition({
  onTranscript,
  enableCommands = true,
  enableTranslation = false,
}: VoiceRecognitionProps) {
  const { t, i18n } = useTranslation();
  const [, setLocation] = useLocation();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Language codes mapping
  const languageMap: Record<string, string> = {
    en: 'en-US',
    es: 'es-ES',
    fr: 'fr-FR',
    de: 'de-DE',
    tr: 'tr-TR',
    zh: 'zh-CN',
    ja: 'ja-JP',
    ko: 'ko-KR',
    ms: 'ms-MY',
    ar: 'ar-SA',
    he: 'he-IL',
    hi: 'hi-IN',
    ta: 'ta-IN',
    bn: 'bn-IN',
    it: 'it-IT',
  };

  useEffect(() => {
    // Check if Web Speech API is supported
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      setIsSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = languageMap[i18n.language] || 'en-US';

      recognition.onresult = (event: any) => {
        let interim = '';
        let final = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPart = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            final += transcriptPart + ' ';
          } else {
            interim += transcriptPart;
          }
        }

        setInterimTranscript(interim);
        
        if (final) {
          const newTranscript = transcript + final;
          setTranscript(newTranscript);
          setInterimTranscript('');
          
          if (onTranscript) {
            onTranscript(final.trim());
          }

          // Process voice commands
          if (enableCommands) {
            processVoiceCommand(final.trim());
          }
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'no-speech') {
          toast.error(t('voice.noSpeechDetected') || 'No speech detected');
        } else if (event.error === 'not-allowed') {
          toast.error(t('voice.permissionDenied') || 'Microphone permission denied');
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        if (isListening) {
          recognition.start(); // Restart if still supposed to be listening
        }
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [i18n.language, transcript, isListening, enableCommands, onTranscript, t]);

  const processVoiceCommand = (command: string) => {
    const lowerCommand = command.toLowerCase();

    // Navigation commands
    if (lowerCommand.includes('go to') || lowerCommand.includes('open') || lowerCommand.includes('navigate')) {
      if (lowerCommand.includes('home') || lowerCommand.includes('homepage')) {
        setLocation('/');
        toast.success(t('voice.navigatingToHome') || 'Navigating to home');
      } else if (lowerCommand.includes('marketplace') || lowerCommand.includes('market')) {
        setLocation('/marketplace');
        toast.success(t('voice.navigatingToMarketplace') || 'Navigating to marketplace');
      } else if (lowerCommand.includes('dashboard')) {
        setLocation('/creator-dashboard');
        toast.success(t('voice.navigatingToDashboard') || 'Navigating to dashboard');
      } else if (lowerCommand.includes('library') || lowerCommand.includes('my products')) {
        setLocation('/buyer-library');
        toast.success(t('voice.navigatingToLibrary') || 'Navigating to library');
      } else if (lowerCommand.includes('analytics')) {
        setLocation('/analytics');
        toast.success(t('voice.navigatingToAnalytics') || 'Navigating to analytics');
      }
    }

    // Search commands
    if (lowerCommand.includes('search for')) {
      const searchTerm = command.replace(/search for/i, '').trim();
      if (searchTerm) {
        setLocation(`/marketplace?search=${encodeURIComponent(searchTerm)}`);
        toast.success(`${t('voice.searching') || 'Searching for'}: ${searchTerm}`);
      }
    }

    // Help command
    if (lowerCommand.includes('help') || lowerCommand.includes('commands')) {
      showVoiceCommandsHelp();
    }

    // Stop listening command
    if (lowerCommand.includes('stop listening') || lowerCommand.includes('stop recording')) {
      stopListening();
      toast.info(t('voice.stoppedListening') || 'Stopped listening');
    }
  };

  const showVoiceCommandsHelp = () => {
    toast.info(
      <div className="space-y-2">
        <p className="font-semibold">{t('voice.availableCommands') || 'Available Voice Commands'}:</p>
        <ul className="text-sm space-y-1">
          <li>• "Go to home/marketplace/dashboard"</li>
          <li>• "Search for [product name]"</li>
          <li>• "Stop listening"</li>
          <li>• "Help" or "Commands"</li>
        </ul>
      </div>,
      { duration: 10000 }
    );
  };

  const startListening = () => {
    if (!isSupported) {
      toast.error(t('voice.notSupported') || 'Voice recognition not supported in this browser');
      return;
    }

    try {
      recognitionRef.current?.start();
      setIsListening(true);
      setTranscript('');
      setInterimTranscript('');
      toast.success(t('voice.listeningStarted') || 'Listening started');
    } catch (error) {
      console.error('Error starting recognition:', error);
      toast.error(t('voice.errorStarting') || 'Error starting voice recognition');
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
    setInterimTranscript('');
  };

  const clearTranscript = () => {
    setTranscript('');
    setInterimTranscript('');
    setTranslatedText('');
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = languageMap[i18n.language] || 'en-US';
      window.speechSynthesis.speak(utterance);
    }
  };

  if (!isSupported) {
    return null;
  }

  return (
    <Card className="p-4 space-y-4 bg-card/50 backdrop-blur-sm border-border/50">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Mic className="w-5 h-5" />
          {t('voice.title') || 'Voice Recognition'}
        </h3>
        <div className="flex gap-2">
          {isListening ? (
            <Button onClick={stopListening} variant="destructive" size="sm">
              <MicOff className="w-4 h-4 mr-2" />
              {t('voice.stop') || 'Stop'}
            </Button>
          ) : (
            <Button onClick={startListening} variant="default" size="sm">
              <Mic className="w-4 h-4 mr-2" />
              {t('voice.start') || 'Start'}
            </Button>
          )}
          {enableCommands && (
            <Button onClick={showVoiceCommandsHelp} variant="outline" size="sm">
              <Command className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {isListening && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <div className="flex gap-1">
            <div className="w-1 h-4 bg-primary animate-pulse" style={{ animationDelay: '0ms' }} />
            <div className="w-1 h-4 bg-primary animate-pulse" style={{ animationDelay: '150ms' }} />
            <div className="w-1 h-4 bg-primary animate-pulse" style={{ animationDelay: '300ms' }} />
          </div>
          {t('voice.listening') || 'Listening...'}
        </div>
      )}

      {(transcript || interimTranscript) && (
        <div className="space-y-2">
          <div className="p-3 bg-background/50 rounded-md border border-border/50">
            <p className="text-sm text-foreground">
              {transcript}
              {interimTranscript && (
                <span className="text-muted-foreground italic">{interimTranscript}</span>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={clearTranscript} variant="outline" size="sm">
              {t('voice.clear') || 'Clear'}
            </Button>
            <Button onClick={() => speakText(transcript)} variant="outline" size="sm">
              <Volume2 className="w-4 h-4 mr-2" />
              {t('voice.playback') || 'Playback'}
            </Button>
          </div>
        </div>
      )}

      {enableTranslation && translatedText && (
        <div className="p-3 bg-accent/20 rounded-md border border-accent">
          <div className="flex items-center gap-2 mb-2">
            <Languages className="w-4 h-4" />
            <span className="text-sm font-medium">{t('voice.translation') || 'Translation'}:</span>
          </div>
          <p className="text-sm">{translatedText}</p>
        </div>
      )}
    </Card>
  );
}
