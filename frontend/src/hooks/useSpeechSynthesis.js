/**
 * Custom hook for Web Speech API - Text to Speech
 * Enhanced with callbacks, queue management, and better error handling
 */
import { useRef, useCallback, useEffect, useState } from 'react';
import useStore from '../store/useStore';

export const useSpeechSynthesis = () => {
  const synthRef = useRef(null);
  const utteranceQueueRef = useRef([]);
  const currentUtteranceRef = useRef(null);
  const [voicesLoaded, setVoicesLoaded] = useState(false);
  const { isSpeaking, setSpeaking, setError } = useStore();

  useEffect(() => {
    if ('speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
      
      // Load voices
      const loadVoices = () => {
        const voices = synthRef.current.getVoices();
        if (voices.length > 0) {
          setVoicesLoaded(true);
        }
      };
      
      loadVoices();
      
      // Some browsers load voices asynchronously
      if (synthRef.current.onvoiceschanged !== undefined) {
        synthRef.current.onvoiceschanged = loadVoices;
      }
    } else {
      console.warn('Speech Synthesis not supported in this browser');
    }

    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  const getPreferredVoice = useCallback(() => {
    if (!synthRef.current) return null;
    
    const voices = synthRef.current.getVoices();
    
    // Try to find a good English voice
    const preferredVoice = voices.find(voice => 
      voice.lang.startsWith('en') && (
        voice.name.includes('Google') || 
        voice.name.includes('Female') ||
        voice.name.includes('Samantha') ||
        voice.name.includes('Natural')
      )
    );
    
    // Fallback to any English voice
    if (!preferredVoice) {
      return voices.find(voice => voice.lang.startsWith('en'));
    }
    
    return preferredVoice;
  }, []);

  const speak = useCallback((text, options = {}) => {
    if (!synthRef.current) {
      setError('Speech synthesis not available');
      return Promise.reject(new Error('Speech synthesis not available'));
    }

    return new Promise((resolve, reject) => {
      // Cancel any ongoing speech if requested
      if (options.clearQueue) {
        synthRef.current.cancel();
        utteranceQueueRef.current = [];
      }

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Apply options
      utterance.rate = options.rate || 0.9;
      utterance.pitch = options.pitch || 1.0;
      utterance.volume = options.volume || 1.0;
      utterance.lang = options.lang || 'en-US';

      // Set voice
      const preferredVoice = getPreferredVoice();
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      utterance.onstart = () => {
        setSpeaking(true);
        currentUtteranceRef.current = utterance;
        if (options.onStart) options.onStart();
      };

      utterance.onend = () => {
        setSpeaking(false);
        currentUtteranceRef.current = null;
        if (options.onEnd) options.onEnd();
        resolve();
      };

      utterance.onerror = (event) => {
        console.error('Speech synthesis error:', event);
        setSpeaking(false);
        currentUtteranceRef.current = null;
        
        // Don't show error for interruption (user canceled)
        if (event.error !== 'interrupted' && event.error !== 'canceled') {
          setError(`Speech error: ${event.error}`);
        }
        
        if (options.onError) options.onError(event);
        reject(event);
      };

      // Add to queue or speak immediately
      if (options.queue && synthRef.current.speaking) {
        utteranceQueueRef.current.push(utterance);
      } else {
        synthRef.current.speak(utterance);
      }
    });
  }, [setSpeaking, setError, getPreferredVoice]);

  const speakMultiple = useCallback(async (texts, options = {}) => {
    for (const text of texts) {
      try {
        await speak(text, { ...options, clearQueue: false });
        // Small pause between utterances
        await new Promise(resolve => setTimeout(resolve, options.pauseBetween || 500));
      } catch (error) {
        console.error('Failed to speak text:', error);
        break;
      }
    }
  }, [speak]);

  const cancel = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
      utteranceQueueRef.current = [];
      currentUtteranceRef.current = null;
      setSpeaking(false);
    }
  }, [setSpeaking]);

  const pause = useCallback(() => {
    if (synthRef.current && synthRef.current.speaking) {
      synthRef.current.pause();
    }
  }, []);

  const resume = useCallback(() => {
    if (synthRef.current && synthRef.current.paused) {
      synthRef.current.resume();
    }
  }, []);

  const isSupported = useCallback(() => {
    return 'speechSynthesis' in window;
  }, []);

  return {
    speak,
    speakMultiple,
    cancel,
    pause,
    resume,
    isSupported,
    isSpeaking,
    voicesLoaded,
  };
};

export default useSpeechSynthesis;
