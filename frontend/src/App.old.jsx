import { useState, useEffect, useRef } from 'react'
import axios from 'axios'

const API_BASE_URL = 'http://localhost:8000'

function App() {
  const [mode, setMode] = useState(null) // null, 'emergency', or 'daily'
  const [isListening, setIsListening] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [steps, setSteps] = useState([])
  const [currentStepIndex, setCurrentStepIndex] = useState(0)
  const [emergencyType, setEmergencyType] = useState('')
  const [messages, setMessages] = useState([]) // For chat interface
  const [transcript, setTranscript] = useState('')
  const [textInput, setTextInput] = useState('')
  const [showTextInput, setShowTextInput] = useState(false)
  const [speechSupported, setSpeechSupported] = useState(true)
  const [userLocation, setUserLocation] = useState(null)
  const [alertSent, setAlertSent] = useState(false)
  const [alertInfo, setAlertInfo] = useState(null)
  
  const recognitionRef = useRef(null)
  const synthRef = useRef(window.speechSynthesis)

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition()
      recognition.continuous = false
      recognition.interimResults = true
      recognition.lang = 'en-US'

      recognition.onstart = () => {
        setIsListening(true)
        setTranscript('')
        setStatusMessage('Listening...')
      }

      recognition.onresult = (event) => {
        let interimTranscript = ''
        let finalTranscript = ''

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcriptPiece = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcriptPiece
          } else {
            interimTranscript += transcriptPiece
          }
        }

        setTranscript(finalTranscript || interimTranscript)

        if (finalTranscript) {
          handleVoiceInput(finalTranscript)
        }
      }

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
        
        if (event.error === 'not-allowed' || event.error === 'no-speech') {
          setStatusMessage('Microphone access denied or no speech detected')
          setShowTextInput(true)
        } else {
          setStatusMessage('Voice input error. Try typing instead.')
          setShowTextInput(true)
        }
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      recognitionRef.current = recognition
    } else {
      setSpeechSupported(false)
      setShowTextInput(true)
      console.warn('Speech Recognition not supported in this browser')
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop()
      }
    }
  }, [])

  // Text-to-Speech function
  const speak = (text, isEmergency = false) => {
    if (!synthRef.current) return

    // Cancel any ongoing speech
    synthRef.current.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = isEmergency ? 0.85 : 0.9 // Slow and calm
    utterance.pitch = 1.0
    utterance.volume = 1.0
    utterance.lang = 'en-US'

    // Try to use a calm voice if available
    const voices = synthRef.current.getVoices()
    const preferredVoice = voices.find(voice => 
      voice.name.includes('Google') || 
      voice.name.includes('Female') ||
      voice.name.includes('Samantha')
    )
    
    if (preferredVoice) {
      utterance.voice = preferredVoice
    }

    synthRef.current.speak(utterance)
  }

  const handleVoiceInput = async (spokenText) => {
    setStatusMessage('Processing...')
    setTranscript(spokenText)
    setIsLoading(true)
    
    try {
      if (mode === 'emergency') {
        // Classify emergency and get steps in one call
        const classifyResponse = await axios.post(`${API_BASE_URL}/classify_emergency`, {
          text: spokenText
        })
        
        setSteps(classifyResponse.data.steps)
        setEmergencyType(classifyResponse.data.type)
        setCurrentStepIndex(0)
        setClassifyResponse(classifyResponse)
        setStatusMessage('')
        
        // Speak calming message first, then the first step
        if (classifyResponse.data.calming_message) {
          speak(classifyResponse.data.calming_message, true)
          
          // After calming message, speak the first step
          setTimeout(() => {
            if (classifyResponse.data.steps.length > 0) {
              speak(`Step 1: ${classifyResponse.data.steps[0]}`, true)
            }
          }, 3000) // Wait 3 seconds for calming message to finish
        } else if (classifyResponse.data.steps.length > 0) {
          speak(`${classifyResponse.data.steps[0]}`, true)
        }
      } else {
        // Daily help query - now gets structured response
        const queryResponse = await axios.post(`${API_BASE_URL}/daily_query`, {
          query: spokenText
        })
        
        // Add messages to chat
        const newMessages = [
          { type: 'user', text: spokenText },
          { type: 'assistant', text: queryResponse.data.response }
        ]
        
        // Add steps if available
        if (queryResponse.data.steps && queryResponse.data.steps.length > 0) {
          newMessages.push({
            type: 'assistant-steps',
            steps: queryResponse.data.steps
          })
        }
        
        // Add warning if available
        if (queryResponse.data.warning) {
          newMessages.push({
            type: 'warning',
            text: queryResponse.data.warning
          })
        }
        
        setMessages(prev => [...prev, ...newMessages])
        setStatusMessage('')
        
        // Speak the response
        speak(queryResponse.data.response)
      }
    } catch (error) {
      console.error('API Error:', error)
      setStatusMessage('Connection error. Please ensure the backend is running.')
      speak('Sorry, I encountered a connection error. Please try again.')
    } finally {
      setIsLoading(false)
      setTranscript('')
    }
  }

  const handleTextSubmit = () => {
    if (textInput.trim()) {
      handleVoiceInput(textInput.trim())
      setTextInput('')
    }
  }

  const handleModeSelect = (selectedMode) => {
    setMode(selectedMode)
    setSteps([])
    setCurrentStepIndex(0)
    setEmergencyType('')
    setStatusMessage('')
    setMessages([])
    setTranscript('')
    setTextInput('')
    setShowTextInput(false)
    setAlertSent(false)
    setAlertInfo(null)
  }

  const handleBackToHome = () => {
    setMode(null)
    setSteps([])
    setCurrentStepIndex(0)
    setEmergencyType('')
    setStatusMessage('')
    setMessages([])
    setIsListening(false)
    setTranscript('')
    setTextInput('')
    setAlertSent(false)
    setAlertInfo(null)
    
    // Stop any ongoing speech
    if (synthRef.current) {
      synthRef.current.cancel()
    }
    
    // Stop recognition if active
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
  }

  const handleNextStep = () => {
    if (currentStepIndex < steps.length - 1) {
      const nextIndex = currentStepIndex + 1
      setCurrentStepIndex(nextIndex)
      // Speak the next step
      speak(steps[nextIndex], true)
    }
  }

  const handlePreviousStep = () => {
    if (currentStepIndex > 0) {
      const prevIndex = currentStepIndex - 1
      setCurrentStepIndex(prevIndex)
      // Speak the previous step
      speak(steps[prevIndex], true)
    }
  }

  const getUserLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'))
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          }
          setUserLocation(location)
          resolve(location)
        },
        (error) => {
          console.error('Geolocation error:', error)
          reject(error)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        }
      )
    })
  }

  const handleSendAlert = async () => {
    setIsLoading(true)
    setStatusMessage('Getting your location...')

    try {
      // Get user's location
      let location = userLocation
      if (!location) {
        location = await getUserLocation()
      }

      setStatusMessage('Sending alert...')

      // Send alert to backend
      const response = await axios.post(`${API_BASE_URL}/send_alert`, {
        latitude: location.latitude,
        longitude: location.longitude,
        emergency_type: emergencyType || 'general',
        user_message: steps.length > 0 ? `Emergency: ${emergencyType}` : 'Emergency assistance needed'
      })

      setAlertSent(true)
      setAlertInfo(response.data)
      setStatusMessage('')
      
      // Speak confirmation
      speak('Alert sent. Emergency contacts have been notified with your location.', true)
    } catch (error) {
      console.error('Alert error:', error)
      if (error.message === 'Geolocation not supported') {
        setStatusMessage('Location services not available on this device.')
      } else if (error.code === 1) {
        setStatusMessage('Please allow location access to send alert.')
      } else {
        setStatusMessage('Failed to send alert. Please try again.')
      }
      speak('Unable to send alert. Please try again or call 911.', true)
    } finally {
      setIsLoading(false)
    }
  }

  const handleMicrophoneClick = () => {
    if (!speechSupported) {
      setShowTextInput(true)
      setStatusMessage('Voice input not supported. Please type your message.')
      return
    }

    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
    } else {
      try {
        recognitionRef.current?.start()
      } catch (error) {
        console.error('Failed to start recognition:', error)
        setShowTextInput(true)
        setStatusMessage('Could not start voice input. Please type instead.')
      }
    }
  }

  // Home Screen
  if (mode === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-calm-blue-50 via-white to-calm-green-50 flex flex-col items-center justify-center px-4">
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-4">
            AI Safety Companion
          </h1>
          <p className="text-xl md:text-2xl text-gray-600">
            I'm here to help, always
          </p>
        </div>

        {/* Large Microphone Button */}
        <div className="mb-16 animate-fade-in">
          <button
            className="w-56 h-56 md:w-64 md:h-64 rounded-full bg-gradient-to-br from-calm-blue-400 to-calm-green-400 shadow-2xl hover:shadow-3xl transition-all duration-500 hover:scale-105 flex items-center justify-center group animate-pulse-slow"
            onClick={() => setMode('daily')}
          >
            <span className="text-9xl group-hover:scale-110 transition-transform duration-300">
              🎤
            </span>
          </button>
          <p className="text-center text-gray-600 mt-6 text-lg">
            Tap to start
          </p>
        </div>

        {/* Mode Selection Buttons */}
        <div className="flex flex-col sm:flex-row gap-6 w-full max-w-2xl animate-slide-up">
          <button
            onClick={() => handleModeSelect('daily')}
            className="flex-1 py-8 px-10 rounded-3xl bg-white shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 border-2 border-calm-green-200 hover:border-calm-green-400 group"
          >
            <div className="text-6xl mb-4 group-hover:scale-110 transition-transform duration-300">
              💚
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Daily Help
            </h2>
            <p className="text-lg text-gray-600">
              Chat with me about anything
            </p>
          </button>

          <button
            onClick={() => handleModeSelect('emergency')}
            className="flex-1 py-8 px-10 rounded-3xl bg-white shadow-lg hover:shadow-2xl transition-all duration-300 hover:scale-105 border-2 border-soft-red-200 hover:border-soft-red-400 group"
          >
            <div className="text-6xl mb-4 group-hover:scale-110 transition-transform duration-300">
              🆘
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-2">
              Emergency Mode
            </h2>
            <p className="text-lg text-gray-600">
              Need immediate help
            </p>
          </button>
        </div>

        <footer className="absolute bottom-8 text-center text-gray-500">
          <p className="text-base">
            For real emergencies, call 911 • Always confidential
          </p>
        </footer>
      </div>
    )
  }

  // Emergency Mode Screen
  if (mode === 'emergency') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-soft-red-900 text-white flex flex-col">
        {/* Back Button */}
        <button
          onClick={handleBackToHome}
          className="absolute top-6 left-6 text-white/70 hover:text-white text-xl p-4 hover:bg-white/10 rounded-full transition-all duration-200"
        >
          ← Back
        </button>

        {/* Main Content */}
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          {steps.length === 0 ? (
            <>
              <h1 className="text-5xl md:text-7xl font-bold text-center mb-8 animate-fade-in leading-tight">
                I'm here. Don't panic.
              </h1>
              <p className="text-2xl md:text-3xl text-center text-white/80 mb-16 max-w-2xl animate-fade-in leading-relaxed">
                Take a deep breath. Let's work through this together.
              </p>

              {/* Large Microphone Button */}
              <button
                onClick={handleMicrophoneClick}
                disabled={isListening}
                className={`w-48 h-48 md:w-56 md:h-56 rounded-full shadow-2xl transition-all duration-300 flex items-center justify-center ${
                  isListening
                    ? 'bg-soft-red-500 animate-pulse scale-110'
                    : 'bg-soft-red-400 hover:bg-soft-red-300 hover:scale-105'
                }`}
              >
                <span className="text-8xl md:text-9xl">
                  {isListening ? '⏹️' : '🎤'}
                </span>
              </button>

              {/* Live Transcript */}
              {transcript && (
                <div className="mt-8 bg-white/10 backdrop-blur-sm rounded-2xl px-8 py-4 max-w-2xl animate-fade-in">
                  <p className="text-xl text-white/90">"{transcript}"</p>
                </div>
              )}

              {statusMessage && !transcript && (
                <p className="text-2xl mt-8 animate-fade-in">{statusMessage}</p>
              )}

              {/* Text Input Fallback */}
              {showTextInput && (
                <div className="mt-8 max-w-2xl w-full animate-fade-in">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={textInput}
                      onChange={(e) => setTextInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleTextSubmit()}
                      placeholder="Type your message here..."
                      className="flex-1 px-6 py-4 rounded-2xl text-lg text-gray-800 bg-white/90 focus:outline-none focus:ring-2 focus:ring-soft-red-300"
                    />
                    <button
                      onClick={handleTextSubmit}
                      className="px-8 py-4 bg-soft-red-400 hover:bg-soft-red-300 rounded-2xl text-xl font-semibold transition-all duration-200"
                    >
                      Send
                    </button>
                  </div>
                  <button
                    onClick={() => setShowTextInput(false)}
                    className="mt-3 text-white/60 hover:text-white text-sm underline"
                  >
                    Try voice input again
                  </button>
                </div>
              )}

              {!statusMessage && !transcript && !showTextInput && (
                <p className="text-xl text-white/70 mt-8">
                  Tap to tell me what's happening
                </p>
              )}
            </>
          ) : (
            <div className="w-full max-w-4xl animate-fade-in">
              {/* Emergency Type Badge */}
              <div className="text-center mb-6">
                <span className="inline-block px-8 py-3 bg-soft-red-400 rounded-full text-xl font-semibold uppercase tracking-wider">
                  {emergencyType.replace('_', ' ')}
                </span>
              </div>

              {/* Calming Message */}
              {classifyResponse?.data?.calming_message && (
                <div className="text-center mb-10 animate-fade-in" style={{ animationDelay: '200ms' }}>
                  <p className="text-2xl md:text-3xl text-white/95 font-light leading-[1.7] max-w-3xl mx-auto px-6">
                    💙 {classifyResponse.data.calming_message}
                  </p>
                </div>
              )}

              {/* Progress Indicator */}
              <div className="flex justify-center items-center gap-2 mb-8">
                {steps.map((_, index) => (
                  <div
                    key={index}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      index === currentStepIndex
                        ? 'w-12 bg-soft-red-300'
                        : index < currentStepIndex
                        ? 'w-8 bg-white/50'
                        : 'w-6 bg-white/20'
                    }`}
                  />
                ))}
              </div>

              {/* Current Step Display */}
              <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-12 border-2 border-white/30 mb-8 animate-slide-up transition-all duration-500">
                <div className="flex items-start gap-8">
                  <div className="flex-shrink-0 w-20 h-20 rounded-full bg-soft-red-400 flex items-center justify-center text-4xl font-bold shadow-lg">
                    {currentStepIndex + 1}
                  </div>
                  <div className="flex-1">
                    <p className="text-3xl md:text-4xl leading-[1.6]">
                      {steps[currentStepIndex]}
                    </p>
                  </div>
                </div>
              </div>

              {/* Navigation Buttons */}
              <div className="flex justify-center gap-6 mb-8">
                <button
                  onClick={handlePreviousStep}
                  disabled={currentStepIndex === 0}
                  className={`px-8 py-4 rounded-full text-xl font-semibold transition-all duration-300 ${
                    currentStepIndex === 0
                      ? 'bg-white/10 text-white/30 cursor-not-allowed'
                      : 'bg-white/20 hover:bg-white/30 border border-white/30 hover:scale-105'
                  }`}
                >
                  ← Previous
                </button>

                {currentStepIndex < steps.length - 1 ? (
                  <button
                    onClick={handleNextStep}
                    className="px-12 py-4 bg-soft-red-400 hover:bg-soft-red-300 rounded-full text-2xl font-bold transition-all duration-300 hover:scale-105 shadow-lg"
                  >
                    Next Step →
                  </button>
                ) : (
                  <button
                    onClick={handleBackToHome}
                    className="px-12 py-4 bg-calm-green-500 hover:bg-calm-green-400 rounded-full text-2xl font-bold transition-all duration-300 hover:scale-105 shadow-lg"
                  >
                    ✓ I'm Safe Now
                  </button>
                )}
              </div>

              {/* Step Counter */}
              <div className="text-center text-white/70 text-lg mb-4">
                Step {currentStepIndex + 1} of {steps.length}
              </div>

              {/* Alert Sent Confirmation */}
              {alertSent && alertInfo && (
                <div className="mb-6 bg-calm-green-500/90 backdrop-blur-sm rounded-2xl p-6 animate-fade-in border-2 border-white/30">
                  <div className="flex items-center justify-center gap-3 mb-2">
                    <span className="text-3xl">✅</span>
                    <h3 className="text-2xl font-bold">Alert Sent Successfully</h3>
                  </div>
                  <p className="text-center text-lg mb-2">
                    📍 Location shared with {alertInfo.contacts_notified} emergency contact{alertInfo.contacts_notified > 1 ? 's' : ''}
                  </p>
                  <p className="text-center text-sm text-white/80">
                    Alert ID: {alertInfo.alert_id}
                  </p>
                </div>
              )}

              {/* Send Alert Button */}
              {!alertSent && (
                <div className="mb-6 text-center">
                  <button
                    onClick={handleSendAlert}
                    disabled={isLoading}
                    className={`px-10 py-4 rounded-full text-xl font-bold transition-all duration-300 shadow-lg ${
                      isLoading
                        ? 'bg-gray-500 cursor-not-allowed'
                        : 'bg-amber-500 hover:bg-amber-400 hover:scale-105'
                    }`}
                  >
                    {isLoading ? '📍 Sending...' : '📍 Share Location & Alert Contacts'}
                  </button>
                  <p className="text-white/60 text-sm mt-2">
                    Sends your location to emergency contacts
                  </p>
                </div>
              )}

              {/* Additional Action Buttons */}
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => speak(steps[currentStepIndex], true)}
                  className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-full text-lg transition-all duration-200 border border-white/20"
                >
                  🔊 Repeat
                </button>
                <button
                  onClick={handleBackToHome}
                  className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-full text-lg transition-all duration-200 border border-white/20"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="py-6 text-center text-white/60 text-lg">
          <p>Emergency hotline: 911 • Crisis text line: Text HOME to 741741</p>
        </div>
      </div>
    )
  }

  // Daily Help Mode (Chat Interface)
  if (mode === 'daily') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-calm-blue-50 to-calm-green-50 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm py-4 px-6 flex items-center gap-4">
          <button
            onClick={handleBackToHome}
            className="text-gray-600 hover:text-gray-800 text-xl p-2 hover:bg-gray-100 rounded-full transition-all duration-200"
          >
            ← Back
          </button>
          <div className="flex-1 text-center">
            <h2 className="text-2xl font-bold text-gray-800">Daily Help</h2>
            <p className="text-sm text-gray-500">Here to support you</p>
          </div>
          <div className="w-10"></div> {/* Spacer for alignment */}
        </header>

        {/* Chat Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center transition-all duration-500">
              <div className="text-8xl mb-6 animate-bounce">💚</div>
              <h3 className="text-3xl font-bold text-gray-800 mb-4 animate-fade-in">
                How can I help you today?
              </h3>
              <p className="text-xl text-gray-600 max-w-md mb-6 animate-fade-in">
                I'm here to listen and help with whatever you need.
              </p>
              <p className="text-lg text-gray-500 max-w-lg italic animate-fade-in">
                💙 Take your time. There's no rush. You're doing great.
              </p>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-4">
              {messages.map((message, index) => (
                <div key={index} className="animate-slide-up">
                  {message.type === 'user' ? (
                    <div className="flex justify-end">
                      <div className="bg-calm-green-500 text-white rounded-3xl rounded-br-md px-6 py-4 max-w-md shadow-md">
                        <p className="text-lg">{message.text}</p>
                      </div>
                    </div>
                  ) : message.type === 'assistant' ? (
                    <div className="flex justify-start">
                      <div className="bg-white rounded-3xl rounded-bl-md px-6 py-4 max-w-md shadow-md border border-gray-200">
                        <p className="text-lg text-gray-800">{message.text}</p>
                      </div>
                    </div>
                  ) : message.type === 'warning' ? (
                    <div className="flex justify-start">
                      <div className="bg-amber-50 rounded-3xl px-6 py-4 max-w-2xl shadow-md border-2 border-amber-300">
                        <div className="flex items-start gap-3">
                          <span className="text-2xl">⚠️</span>
                          <div>
                            <p className="text-sm font-semibold text-amber-800 mb-1">Important Note:</p>
                            <p className="text-base text-amber-900">{message.text}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : message.type === 'assistant-steps' ? (
                    <div className="flex justify-start">
                      <div className="bg-white rounded-3xl px-6 py-6 max-w-2xl shadow-lg border border-calm-green-200">
                        <h4 className="text-xl font-bold text-gray-800 mb-4">
                          Here's what you can do:
                        </h4>
                        <ol className="space-y-3">
                          {message.steps.map((step, stepIndex) => (
                            <li key={stepIndex} className="flex items-start gap-3">
                              <span className="flex-shrink-0 w-8 h-8 rounded-full bg-calm-green-500 text-white flex items-center justify-center font-bold text-sm">
                                {stepIndex + 1}
                              </span>
                              <span className="text-lg text-gray-700 pt-0.5">
                                {step}
                              </span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  ) : null}
                </div>
              ))}
              
              {/* Loading Indicator */}
              {isLoading && (
                <div className="flex justify-start animate-fade-in">
                  <div className="bg-white rounded-3xl rounded-bl-md px-6 py-4 shadow-md border border-gray-200">
                    <div className="flex items-center gap-2">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-calm-green-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-2 h-2 bg-calm-green-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-2 h-2 bg-calm-green-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                      <span className="text-gray-500 text-sm ml-2">Thinking...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Input Area */}
        <div className="bg-white border-t border-gray-200 px-4 py-6">
          <div className="max-w-3xl mx-auto">
            {/* Live Transcript */}
            {transcript && (
              <div className="mb-4 bg-gray-100 rounded-2xl px-6 py-3 animate-fade-in">
                <p className="text-gray-700 text-lg">"{transcript}"</p>
              </div>
            )}

            {/* Text Input Fallback */}
            {showTextInput ? (
              <div className="animate-fade-in">
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && !isLoading && handleTextSubmit()}
                    placeholder="Type your message here..."
                    disabled={isLoading}
                    className="flex-1 px-6 py-4 rounded-2xl text-lg border-2 border-gray-300 focus:border-calm-green-500 focus:outline-none disabled:bg-gray-100 disabled:cursor-not-allowed"
                    autoFocus
                  />
                  <button
                    onClick={handleTextSubmit}
                    disabled={isLoading}
                    className="px-8 py-4 bg-calm-green-500 hover:bg-calm-green-600 text-white rounded-2xl text-lg font-semibold transition-all duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {isLoading ? 'Sending...' : 'Send'}
                  </button>
                </div>
                <div className="flex items-center justify-between mt-3">
                  <button
                    onClick={() => setShowTextInput(false)}
                    disabled={isLoading}
                    className="text-gray-500 hover:text-gray-700 text-sm underline disabled:text-gray-400"
                  >
                    Use voice input instead
                  </button>
                  {statusMessage && (
                    <p className="text-sm text-gray-500">{statusMessage}</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={handleMicrophoneClick}
                  disabled={isListening || isLoading}
                  className={`w-20 h-20 rounded-full shadow-lg transition-all duration-300 flex items-center justify-center ${
                    isListening
                      ? 'bg-soft-red-400 animate-pulse scale-110'
                      : isLoading
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-calm-green-500 hover:bg-calm-green-600 hover:scale-105'
                  }`}
                >
                  <span className="text-5xl">
                    {isListening ? '⏹️' : '🎤'}
                  </span>
                </button>
                {statusMessage && !transcript && (
                  <p className="text-lg text-gray-600 animate-fade-in">{statusMessage}</p>
                )}
              </div>
            )}

            {!showTextInput && (
              <div className="text-center mt-4">
                <p className="text-gray-500 text-sm">
                  {isLoading ? 'Processing your request...' : speechSupported ? 'Tap the microphone to speak' : 'Voice input not supported'}
                </p>
                <button
                  onClick={() => setShowTextInput(true)}
                  className="text-calm-green-600 hover:text-calm-green-700 text-sm underline mt-1"
                >
                  Type instead
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return null
}

export default App
