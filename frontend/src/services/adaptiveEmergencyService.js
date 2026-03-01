/**
 * Adaptive Emergency Service - State-based decision tree API
 */
import apiClient from './api';

export const adaptiveEmergencyService = {
  /**
   * Start new emergency session
   */
  startSession: async (text) => {
    const response = await apiClient.post('/emergency/start', { text });
    return response.data;
  },

  /**
   * Answer question in emergency flow
   */
  answerQuestion: async (sessionId, questionId, answer) => {
    const response = await apiClient.post('/emergency/answer', {
      session_id: sessionId,
      question_id: questionId,
      answer: answer  // boolean: true=yes, false=no
    });
    return response.data;
  },

  /**
   * Get current session state
   */
  getSession: async (sessionId) => {
    const response = await apiClient.post('/emergency/session', {
      session_id: sessionId
    });
    return response.data;
  }
};

export default adaptiveEmergencyService;
