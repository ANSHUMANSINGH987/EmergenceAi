/**
 * AI chat-related API calls with offline-first support
 */
import apiClient from './api';
import offlineService from './offlineService';

export const chatService = {
  /**
   * Send chat message and get AI response
   * Falls back to cached or offline responses if API fails
   */
  sendMessage: async (query) => {
    try {
      // Try online API first
      const response = await apiClient.post('/ai/chat', { query });
      
      // Cache successful response
      if (response.data) {
        offlineService.cacheResponse(query, response.data);
      }
      
      return response.data;
    } catch (error) {
      console.warn('Chat API failed, trying fallbacks:', error.message);
      
      // Try cached response first
      const cached = offlineService.getCachedResponse(query);
      if (cached) {
        console.log('✓ Using cached response');
        return {
          ...cached,
          cached: true
        };
      }
      
      // Fallback to offline response
      console.log('✓ Using offline response');
      return offlineService.getOfflineChatResponse(query);
    }
  },

  /**
   * Get all available help topics
   */
  getAllTopics: async () => {
    try {
      const response = await apiClient.get('/ai/topics');
      return response.data;
    } catch (error) {
      console.warn('Topics API failed:', error.message);
      
      // Return basic topics list
      return {
        stress: { explanation: 'Stress management tips' },
        sleep: { explanation: 'Sleep improvement advice' },
        general_help: { explanation: 'General health support' }
      };
    }
  },
};

export default chatService;
