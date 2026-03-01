/**
 * API service for user profile operations
 */
import apiClient from './api';

/**
 * Create or update user profile
 */
export const saveProfile = async (profileData) => {
  try {
    const response = await apiClient.post('/profile/create', profileData);
    return response.data;
  } catch (error) {
    console.error('Error saving profile:', error);
    throw error;
  }
};

/**
 * Get user profile
 */
export const getProfile = async (userId = 'default_user') => {
  try {
    const response = await apiClient.get('/profile/get', {
      params: { user_id: userId }
    });
    return response.data;
  } catch (error) {
    console.error('Error getting profile:', error);
    throw error;
  }
};

/**
 * Delete user profile
 */
export const deleteProfile = async (userId = 'default_user') => {
  try {
    const response = await apiClient.delete('/profile/delete', {
      params: { user_id: userId }
    });
    return response.data;
  } catch (error) {
    console.error('Error deleting profile:', error);
    throw error;
  }
};
