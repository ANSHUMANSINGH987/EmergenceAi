/**
 * Emergency-related API calls with offline-first support
 */
import apiClient from './api';
import offlineService from './offlineService';

export const emergencyService = {
  /**
   * Classify emergency type from user input
   * Falls back to offline mode if API fails
   */
  classifyEmergency: async (text) => {
    try {
      // Try online API first
      const response = await apiClient.post('/emergency/classify', { text });
      return response.data;
    } catch (error) {
      console.warn('Emergency API failed, using offline mode:', error.message);
      
      // Fallback to offline classification
      return offlineService.classifyEmergencyOffline(text);
    }
  },

  /**
   * Get emergency steps for a situation
   * Falls back to offline mode if API fails
   */
  getSteps: async (situation, mode = 'emergency') => {
    try {
      const response = await apiClient.post('/emergency/steps', {
        situation,
        mode,
      });
      return response.data;
    } catch (error) {
      console.warn('Emergency steps API failed, using offline mode:', error.message);
      
      // Fallback to offline classification
      return offlineService.classifyEmergencyOffline(situation);
    }
  },

  /**
   * Get all emergency protocols (for reference)
   */
  getAllProtocols: async () => {
    try {
      const response = await apiClient.get('/emergency/protocols');
      
      // Cache protocols for offline use
      if (response.data) {
        localStorage.setItem(
          'emergence_emergency_protocols',
          JSON.stringify(response.data)
        );
      }
      
      return response.data;
    } catch (error) {
      console.warn('Protocols API failed, using offline storage:', error.message);
      
      // Return cached protocols
      const cached = localStorage.getItem('emergence_emergency_protocols');
      if (cached) {
        return JSON.parse(cached);
      }
      
      throw error;
    }
  },
};

export default emergencyService;
