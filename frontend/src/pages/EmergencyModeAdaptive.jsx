/**
 * Emergency Mode Page - Adaptive Decision Tree System
 */
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import useStore from '../store/useStore';
import { useGeolocation } from '../hooks/useGeolocation';
import adaptiveEmergencyService from '../services/adaptiveEmergencyService';
import alertService from '../services/alert';
import { getProfile } from '../services/profileService';

export const EmergencyModeAdaptive = () => {
  const {
    isLoading,
    setCurrentPage,
    setLoading,
    alertSent,
    setAlertSent,
  } = useStore();

  // Adaptive state
  const [sessionId, setSessionId] = useState(null);
  const [emergencyType, setEmergencyType] = useState('');
  const [initialAction, setInitialAction] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [currentQuestionId, setCurrentQuestionId] = useState(null);
  const [actionHistory, setActionHistory] = useState([]);
  const [isComplete, setIsComplete] = useState(false);
  const [isCritical, setIsCritical] = useState(false);
  const [alertDetails, setAlertDetails] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Input state
  const [textInput, setTextInput] = useState('');
  
  const { getUserLocation } = useGeolocation();

  // Start emergency session
  const handleStartSession = async (input) => {
    if (!input.trim()) return;

    setLoading(true);
    try {
      const response = await adaptiveEmergencyService.startSession(input);
      
      setSessionId(response.session_id);
      setEmergencyType(response.emergency_type);
      setInitialAction(response.initial_action);
      setCurrentQuestion(response.first_question);
      setCurrentQuestionId(response.question_id);
      setIsCritical(response.critical || false);
      
      // Add initial action to history
      setActionHistory([{
        instruction: response.initial_action,
        critical: false
      }]);

      // Check for auto-alert
      await checkAndSendAutoAlert(response.emergency_type);
    } catch (error) {
      console.error('Failed to start session:', error);
    } finally {
      setLoading(false);
    }
  };

  // Check profile and send auto-alert if enabled
  const checkAndSendAutoAlert = async (emergencyType) => {
    try {
      const profileResponse = await getProfile();
      
      // If profile exists and auto-alert is enabled, send alert automatically
      if (profileResponse.exists && profileResponse.profile?.auto_alert_enabled) {
        console.log('Auto-alert enabled - sending alert automatically');
        const location = await getUserLocation();
        const response = await alertService.sendAlert(emergencyType, location);
        setAlertSent(true);
        setAlertDetails(response.alert_details);
        
        // Don't speak this to avoid interrupting emergency instructions
        console.log('Auto-alert sent successfully');
      }
    } catch (error) {
      console.error('Auto-alert failed:', error);
      // Don't block emergency flow if auto-alert fails
    }
  };

  // Answer question
  const handleAnswer = async (answer) => {
    if (!sessionId || !currentQuestionId) return;

    setIsProcessing(true);
    
    try {
      const response = await adaptiveEmergencyService.answerQuestion(
        sessionId,
        currentQuestionId,
        answer
      );

      // Add instruction to history
      setActionHistory(prev => [...prev, {
        instruction: response.instruction,
        critical: response.critical || false
      }]);

      setCurrentQuestion(response.next_question);
      setCurrentQuestionId(response.next_question_id);
      setIsComplete(response.is_complete);
      setIsCritical(response.critical || false);
    } catch (error) {
      console.error('Failed to process answer:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Send alert
  const handleSendAlert = async () => {
    setLoading(true);
    try {
      const location = await getUserLocation();
      const response = await alertService.sendAlert(emergencyType, location);
      setAlertSent(true);
      setAlertDetails(response.alert_details);
    } catch (error) {
      console.error('Failed to send alert:', error);
    } finally {
      setLoading(false);
    }
  };

  // Text input submit
  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (textInput.trim() && !sessionId) {
      handleStartSession(textInput);
      setTextInput('');
    }
  };

  // Back to dashboard
  const handleBack = () => {
    setSessionId(null);
    setEmergencyType('');
    setInitialAction('');
    setCurrentQuestion(null);
    setCurrentQuestionId(null);
    setActionHistory([]);
    setIsComplete(false);
    setIsCritical(false);
    setAlertDetails(null);
    setAlertSent(false);
    setCurrentPage('dashboard');
  };

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 overflow-y-auto">
      <div className="min-h-screen flex flex-col">
        {/* Header */}
        <motion.header
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="border-b border-gray-700/50"
        >
          <div className="max-w-4xl mx-auto px-8 py-6 flex items-center justify-between">
            <motion.button
              whileHover={{ x: -3 }}
              onClick={handleBack}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              <span className="font-medium">Back</span>
            </motion.button>

            {sessionId && (
              <div className="text-right">
                <div className="text-sm text-gray-500">Emergency Type</div>
                <div className="text-lg font-semibold text-white capitalize">
                  {emergencyType.replace('_', ' ')}
                </div>
              </div>
            )}
          </div>
        </motion.header>

        {/* Main Content */}
        <div className="flex-1 px-8 py-12">
          <div className="max-w-3xl mx-auto space-y-8">
            {!sessionId ? (
              /* Initial Input */
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                <div className="space-y-4">
                  <h1 className="text-5xl font-semibold text-white leading-tight">
                    Describe the<br />emergency
                  </h1>
                  <p className="text-xl text-gray-400">
                    We'll guide you through the necessary steps
                  </p>
                </div>

                <form onSubmit={handleTextSubmit} className="space-y-4">
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Someone is choking..."
                    className="w-full px-6 py-5 bg-gray-800 border border-gray-700 rounded-xl text-white text-lg placeholder-gray-500 focus:outline-none focus:border-gray-600 transition-colors"
                    autoFocus
                    disabled={isLoading}
                  />
                  <button
                    type="submit"
                    disabled={isLoading || !textInput.trim()}
                    className="w-full px-6 py-5 bg-white hover:bg-gray-100 text-gray-900 font-semibold rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                  >
                    {isLoading ? 'Processing...' : 'Get Help'}
                  </button>
                </form>
              </motion.div>
            ) : (
              /* Decision Tree Flow */
              <div className="space-y-6">
                {/* Action History */}
                <div className="space-y-4">
                  {actionHistory.map((action, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`
                        bg-gray-800 border rounded-2xl p-6
                        ${action.critical ? 'border-red-500/50' : 'border-gray-700/50'}
                      `}
                    >
                      <div className="flex items-start gap-4">
                        <div className={`
                          w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1
                          ${action.critical ? 'bg-red-500/20' : 'bg-gray-700'}
                        `}>
                          <div className="text-xl">{index + 1}</div>
                        </div>
                        <p className="text-lg text-white leading-relaxed flex-1">
                          {action.instruction}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Current Question */}
                {!isComplete && currentQuestion ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gray-800 border border-gray-700/50 rounded-2xl p-8 space-y-6"
                  >
                    <p className="text-2xl font-medium text-white leading-relaxed">
                      {currentQuestion}
                    </p>
                    <div className="flex gap-4">
                      <button
                        onClick={() => handleAnswer(true)}
                        disabled={isProcessing}
                        className="flex-1 px-6 py-4 bg-white hover:bg-gray-100 text-gray-900 font-semibold rounded-xl transition-colors disabled:opacity-50 text-lg"
                      >
                        Yes
                      </button>
                      <button
                        onClick={() => handleAnswer(false)}
                        disabled={isProcessing}
                        className="flex-1 px-6 py-4 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-xl transition-colors disabled:opacity-50 text-lg"
                      >
                        No
                      </button>
                    </div>
                  </motion.div>
                ) : isComplete ? (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center space-y-4 py-8"
                  >
                    <div className="w-16 h-16 mx-auto rounded-full bg-green-500/20 flex items-center justify-center border border-green-500/50">
                      <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-2xl font-semibold text-white">Assessment Complete</h3>
                    <p className="text-gray-400">Follow the steps above and stay safe</p>
                  </motion.div>
                ) : null}

                {/* Alert Button */}
                {sessionId && !alertSent && (
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    onClick={handleSendAlert}
                    disabled={isLoading}
                    className="w-full px-6 py-5 rounded-xl font-semibold transition-all bg-gray-800 hover:bg-gray-700 text-white border border-gray-700 disabled:opacity-50 text-lg"
                  >
                    Send Emergency Alert
                  </motion.button>
                )}

                {/* Alert Confirmation */}
                {alertSent && alertDetails && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center border border-green-500/50">
                        <svg className="w-6 h-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-white text-lg">Alert Sent</p>
                        <p className="text-sm text-gray-400">Your emergency contacts have been notified</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmergencyModeAdaptive;
