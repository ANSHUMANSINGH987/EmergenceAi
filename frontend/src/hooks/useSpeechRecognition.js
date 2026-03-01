/**
 * Custom hook for Web Speech API - Speech Recognition
 * Enhanced with continuous listening, real-time transcript, and fallback handling
 */
import { useEffect, useRef, useCallback, useState } from 'react';
import useStore from '../store/useStore';

export const useSpeechRecognition = () => {
  const recognitionRef = useRef(null);
  const continuousModeRef = useRef(false);
  const restartTimeoutRef = useRef(null);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [finalTranscript, setFinalTranscript] = useState('');
  const { isListening, setListening, transcript, setTranscript, setError } = useStore();

  useEffect(() => {
    // Check browser support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.warn('Speech Recognition not supported in this browser');
      setError('Voice input not supported in this browser. Please use text input.');
      return;
    }

    // Initialize recognition
    const recognition = new SpeechRecognition();
    recognition.continuous = true; // Enable continuous recognition
    recognition.interimResults = true; // Get real-time results
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
      setInterimTranscript('');
      setFinalTranscript('');
      setTranscript('');
    };

    recognition.onresult = (event) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          final += transcript + ' ';
        } else {
          interim += transcript;
        }
      }

      // Update interim transcript for real-time display
      if (interim) {
        setInterimTranscript(interim);
        setTranscript(interim);
      }

      // Update final transcript
      if (final) {
        const newFinal = finalTranscript + final;
        setFinalTranscript(newFinal);
        setTranscript(newFinal.trim());
        setInterimTranscript('');
        
        // If not in continuous mode, we can stop after getting final result
        if (!continuousModeRef.current) {
          // Wait a bit to see if there's more speech
          clearTimeout(restartTimeoutRef.current);
          restartTimeoutRef.current = setTimeout(() => {
            if (recognitionRef.current) {
              recognitionRef.current.stop();
            }
          }, 1500);
        }
      }
    };

    recognition.onend = () => {
      setListening(false);
      
      // Auto-restart in continuous mode
      if (continuousModeRef.current) {
        try {
          recognition.start();
        } catch (error) {
          console.error('Failed to restart recognition:', error);
        }
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      
      // Handle different error types
      switch (event.error) {
        case 'no-speech':
          // User didn't say anything, just restart if continuous
          if (continuousModeRef.current) {
            setTimeout(() => {
              try {
                recognition.start();
              } catch (e) {
                console.error('Failed to restart after no-speech:', e);
              }
            }, 100);
          } else {
            setListening(false);
          }
          break;
          
        case 'audio-capture':
          setListening(false);
          setError('Microphone not accessible. Please check permissions and try text input.');
          break;
          
        case 'not-allowed':
          setListening(false);
          setError('Microphone permission denied. Please enable and use text input meanwhile.');
          break;
          
        case 'aborted':
          // Normal stop, don't show error
          setListening(false);
          break;
          
        case 'network':
          setListening(false);
          setError('Network error. Voice input unavailable. Please use text input.');
          break;
          
        default:
          setListening(false);
          if (event.error !== 'no-speech' && event.error !== 'aborted') {
            setError(`Voice input error: ${event.error}. Falling back to text input.`);
          }
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
      }
      if (recognitionRef.current) {
        continuousModeRef.current = false;
        try {
          recognitionRef.current.stop();
        } catch (e) {
          // Already stopped
        }
      }
    };
  }, [setListening, setTranscript, setError, finalTranscript]);

  const startListening = useCallback((continuous = false) => {
    if (recognitionRef.current) {
      try {
        continuousModeRef.current = continuous;
        setFinalTranscript('');
        setInterimTranscript('');
        recognitionRef.current.start();
      } catch (error) {
        if (error.name !== 'InvalidStateError') {
          console.error('Failed to start recognition:', error);
          setError('Failed to start voice input. Please use text input.');
        }
      }
    }
  }, [setError]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      continuousModeRef.current = false;
      clearTimeout(restartTimeoutRef.current);
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.error('Failed to stop recognition:', error);
      }
    }
  }, []);

  const isSupported = useCallback(() => {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }, []);

  return {
    transcript,
    isListening,
    startListening,
    stopListening,
    isSupported,
    interimTranscript,
    finalTranscript,
  };
};

export default useSpeechRecognition;
