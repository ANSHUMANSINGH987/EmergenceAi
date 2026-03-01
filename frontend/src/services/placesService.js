/**
 * Places Service - Find nearby hospitals and pharmacies
 */
import apiClient from './api';

/**
 * Find nearby emergency services
 * @param {number} latitude - User's latitude
 * @param {number} longitude - User's longitude
 * @param {number} radiusKm - Search radius in kilometers (default: 5)
 * @returns {Promise} Response with nearby hospitals and pharmacies
 */
export const findNearbyServices = async (latitude, longitude, radiusKm = 5.0) => {
  try {
    const response = await apiClient.post('/places/nearby', {
      latitude,
      longitude,
      radius_km: radiusKm
    });
    return response.data;
  } catch (error) {
    console.error('Error finding nearby services:', error);
    throw error;
  }
};

export default {
  findNearbyServices
};
