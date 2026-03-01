/**
 * Alert service for emergency notifications
 */
import apiClient from './api';

export const alertService = {
  /**
   * Send emergency alert with location
   * @param {string} emergencyType - Type of emergency
   * @param {object} userLocation - Location object with latitude, longitude, accuracy
   * @returns {Promise} Alert response with details
   */
  sendAlert: async (emergencyType, userLocation = null) => {
    try {
      const response = await apiClient.post('/alert/send', {
        emergency_type: emergencyType,
        user_location: userLocation,
      });
      return response.data;
    } catch (error) {
      console.error('Alert service error:', error);
      throw error;
    }
  },
};

export default alertService;
