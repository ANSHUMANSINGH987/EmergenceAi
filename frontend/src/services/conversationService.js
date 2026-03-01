/**
 * Unified Conversation Service
 * 
 * Handles communication with the conversation API.
 */
import apiClient from './api';

export const conversationService = {
  /**
   * Send message to the conversational assistant
   * @param {string} message - User message
   * @param {string} sessionId - Conversation session ID (optional)
   * @param {object} location - User location (optional)
   * @returns {Promise} Response from assistant
   */
  sendMessage: async (message, sessionId = null, location = null) => {
    try {
      const response = await apiClient.post('/conversation/message', {
        session_id: sessionId,
        message: message,
        user_id: 'default_user',
        user_location: location,
      });
      return response.data;
    } catch (error) {
      console.error('Conversation error:', error);
      throw error;
    }
  },

  /**
   * Create a new conversation session
   * @returns {Promise} New session ID
   */
  createSession: async () => {
    try {
      const response = await apiClient.post('/conversation/session/new');
      return response.data;
    } catch (error) {
      console.error('Session creation error:', error);
      throw error;
    }
  },

  /**
   * Get conversation session details
   * @param {string} sessionId - Session ID
   * @returns {Promise} Session details
   */
  getSession: async (sessionId) => {
    try {
      const response = await apiClient.get(`/conversation/session/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error('Get session error:', error);
      throw error;
    }
  },
};

export default conversationService;
