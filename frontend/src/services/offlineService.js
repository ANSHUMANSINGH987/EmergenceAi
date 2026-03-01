/**
 * Offline-First Service
 * Handles offline detection, local storage, and fallback logic
 */

// Emergency protocols stored locally (same as backend)
const EMERGENCY_PROTOCOLS = {
  fainting: {
    keywords: ["faint", "fainted", "fainting", "unconscious", "passed out", "collapse", "collapsed"],
    type: "fainting",
    calming_message: "I'm here with you. Stay calm, we'll handle this together.",
    steps: [
      "Check if the person is breathing",
      "Lay them flat on their back",
      "Raise their legs about 12 inches above heart level",
      "Loosen any tight clothing around neck and waist",
      "If not breathing, call 911 immediately and start CPR",
      "If they vomit, turn them on their side",
      "Stay with them until they fully recover or help arrives"
    ]
  },
  bleeding: {
    keywords: ["bleeding", "blood", "cut", "wound", "hemorrhage"],
    type: "bleeding",
    calming_message: "You're doing great. Take a deep breath, I'll guide you through this.",
    steps: [
      "Call 911 if bleeding is severe or won't stop",
      "Wash your hands if possible",
      "Apply direct pressure to the wound with a clean cloth",
      "Keep pressure on for at least 10 minutes without checking",
      "If blood soaks through, add more cloth on top",
      "Raise the injured area above the heart if possible",
      "Once bleeding stops, clean the wound and apply a bandage"
    ]
  },
  fire: {
    keywords: ["fire", "burning", "smoke", "flames", "burn"],
    type: "fire",
    calming_message: "Don't panic. I'm here to help you get to safety.",
    steps: [
      "Call 911 immediately",
      "Get everyone out of the building",
      "Stay low to the ground if there's smoke",
      "Feel doors before opening - if hot, find another exit",
      "Close doors behind you as you escape",
      "Never go back inside a burning building"
    ]
  },
  choking: {
    keywords: ["choking", "choke", "can't breathe", "cannot breathe"],
    type: "choking",
    calming_message: "Stay calm, you can do this. I'll walk you through it.",
    steps: [
      "Ask 'Are you choking?' - if they can't speak, they need help",
      "Call 911 or have someone else call",
      "Stand behind the person and wrap arms around waist",
      "Make a fist above their navel",
      "Give quick, upward thrusts to the abdomen",
      "Repeat until object is dislodged"
    ]
  },
  chest_pain: {
    keywords: ["chest pain", "heart attack", "heart", "cardiac", "crushing"],
    type: "chest_pain",
    calming_message: "I'm here with you. Help is on the way. Stay with me.",
    steps: [
      "Call 911 immediately - this could be a heart attack",
      "Have the person sit down and stay calm",
      "Loosen any tight clothing",
      "If they have aspirin and are not allergic, have them chew one",
      "Monitor their breathing and pulse",
      "Be prepared to perform CPR if needed"
    ]
  },
  seizure: {
    keywords: ["seizure", "seizing", "convulsing", "shaking", "epilepsy"],
    type: "seizure",
    calming_message: "You're doing great. I'll guide you through helping them safely.",
    steps: [
      "Stay calm and note the time",
      "Clear the area of hard or sharp objects",
      "Place something soft under their head",
      "Turn them on their side",
      "Do NOT put anything in their mouth",
      "Time the seizure - call 911 if it lasts more than 5 minutes"
    ]
  },
  poisoning: {
    keywords: ["poison", "poisoned", "overdose", "swallowed", "toxic"],
    type: "poisoning",
    calming_message: "Don't panic. I'm here to help.",
    steps: [
      "Call Poison Control: 1-800-222-1222",
      "Have the poison container nearby when you call",
      "Do NOT make the person vomit unless told to",
      "If unconscious or not breathing, call 911",
      "Follow poison control's instructions"
    ]
  },
  allergic_reaction: {
    keywords: ["allergic", "allergy", "anaphylaxis", "swelling", "hives", "epipen"],
    type: "allergic_reaction",
    calming_message: "I'm with you. Stay calm and breathe.",
    steps: [
      "Call 911 if severe reaction (difficulty breathing, swelling)",
      "If person has an EpiPen, help them use it immediately",
      "Inject into outer thigh, hold for 10 seconds",
      "Have them lie down with legs elevated",
      "A second dose may be needed after 5-15 minutes"
    ]
  },
  general: {
    keywords: ["help", "emergency", "urgent", "scared", "panic"],
    type: "general",
    calming_message: "I'm here with you. Take a breath. You're not alone.",
    steps: [
      "Take a deep breath",
      "If life-threatening, call 911 immediately",
      "Stay as calm as possible",
      "Find a safe location",
      "Wait for emergency services"
    ]
  }
};

const STORAGE_KEYS = {
  EMERGENCY_PROTOCOLS: 'emergence_emergency_protocols',
  CHAT_CACHE: 'emergence_chat_cache',
  OFFLINE_MODE: 'emergence_offline_mode',
  LAST_ONLINE: 'emergence_last_online'
};

class OfflineService {
  constructor() {
    this.isOnline = navigator.onLine;
    this.listeners = [];
    this._setupEventListeners();
    this._initializeStorage();
  }

  /**
   * Initialize local storage with emergency protocols
   */
  _initializeStorage() {
    try {
      // Store emergency protocols locally
      if (!localStorage.getItem(STORAGE_KEYS.EMERGENCY_PROTOCOLS)) {
        localStorage.setItem(
          STORAGE_KEYS.EMERGENCY_PROTOCOLS, 
          JSON.stringify(EMERGENCY_PROTOCOLS)
        );
      }

      // Initialize cache if not exists
      if (!localStorage.getItem(STORAGE_KEYS.CHAT_CACHE)) {
        localStorage.setItem(STORAGE_KEYS.CHAT_CACHE, JSON.stringify({}));
      }

      console.log('✓ Offline storage initialized');
    } catch (error) {
      console.error('Failed to initialize offline storage:', error);
    }
  }

  /**
   * Setup online/offline event listeners
   */
  _setupEventListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      localStorage.setItem(STORAGE_KEYS.LAST_ONLINE, new Date().toISOString());
      this._notifyListeners();
      console.log('✓ Connection restored - Online mode');
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this._notifyListeners();
      console.log('⚠ Connection lost - Offline mode active');
    });
  }

  /**
   * Subscribe to online/offline changes
   */
  onConnectionChange(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  _notifyListeners() {
    this.listeners.forEach(callback => callback(this.isOnline));
  }

  /**
   * Check if online
   */
  checkOnline() {
    return navigator.onLine;
  }

  /**
   * Classify emergency using local protocols
   */
  classifyEmergencyOffline(text) {
    try {
      const protocols = JSON.parse(
        localStorage.getItem(STORAGE_KEYS.EMERGENCY_PROTOCOLS)
      ) || EMERGENCY_PROTOCOLS;

      const textLower = text.toLowerCase();

      // Check each protocol for keyword matches
      for (const [protocolName, protocolData] of Object.entries(protocols)) {
        const keywords = protocolData.keywords || [];
        for (const keyword of keywords) {
          if (textLower.includes(keyword)) {
            return {
              type: protocolData.type,
              steps: protocolData.steps,
              calming_message: protocolData.calming_message,
              is_emergency: protocolName !== 'general',
              offline: true
            };
          }
        }
      }

      // Return general protocol if no match
      return {
        type: 'general',
        steps: protocols.general.steps,
        calming_message: protocols.general.calming_message,
        is_emergency: true,
        offline: true
      };
    } catch (error) {
      console.error('Offline classification error:', error);
      // Fallback to hardcoded general protocol
      return {
        type: 'general',
        steps: EMERGENCY_PROTOCOLS.general.steps,
        calming_message: EMERGENCY_PROTOCOLS.general.calming_message,
        is_emergency: true,
        offline: true
      };
    }
  }

  /**
   * Get cached chat response
   */
  getCachedResponse(query) {
    try {
      const cache = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHAT_CACHE) || '{}');
      const cacheKey = query.toLowerCase().trim();
      return cache[cacheKey];
    } catch (error) {
      console.error('Error reading cache:', error);
      return null;
    }
  }

  /**
   * Cache chat response
   */
  cacheResponse(query, response) {
    try {
      const cache = JSON.parse(localStorage.getItem(STORAGE_KEYS.CHAT_CACHE) || '{}');
      const cacheKey = query.toLowerCase().trim();
      
      // Limit cache size to 50 entries
      const entries = Object.entries(cache);
      if (entries.length >= 50) {
        // Remove oldest entry
        delete cache[entries[0][0]];
      }

      cache[cacheKey] = {
        ...response,
        cached_at: new Date().toISOString()
      };

      localStorage.setItem(STORAGE_KEYS.CHAT_CACHE, JSON.stringify(cache));
    } catch (error) {
      console.error('Error caching response:', error);
    }
  }

  /**
   * Get offline fallback response for chat
   */
  getOfflineChatResponse(query) {
    const queryLower = query.toLowerCase();

    // Check for emergency keywords - redirect
    if (this._containsEmergencyKeywords(queryLower)) {
      return {
        response: "I'm detecting this might be an emergency. Please use Emergency Mode for immediate help.",
        steps: ["Tap 'Emergency Mode' on the dashboard"],
        warning: "For life-threatening emergencies, call 911 immediately",
        topic: 'emergency_redirect',
        offline: true
      };
    }

    // Basic keyword matching for common topics
    if (queryLower.includes('stress') || queryLower.includes('anxious')) {
      return {
        response: "Managing stress is important. Here are some evidence-based strategies:",
        steps: [
          "Practice deep breathing: inhale for 4, hold for 4, exhale for 4",
          "Take a short walk or do light exercise",
          "Try a 5-minute meditation or mindfulness exercise",
          "Reach out to a friend or family member",
          "Consider speaking with a healthcare professional if stress persists"
        ],
        warning: "If stress is overwhelming, seek professional help",
        topic: 'stress',
        offline: true
      };
    }

    if (queryLower.includes('sleep') || queryLower.includes('insomnia')) {
      return {
        response: "Good sleep is crucial for health. Try these tips:",
        steps: [
          "Maintain a consistent sleep schedule",
          "Avoid screens 1 hour before bed",
          "Keep your bedroom cool and dark",
          "Avoid caffeine after 2 PM",
          "Try relaxation techniques before sleep"
        ],
        topic: 'sleep',
        offline: true
      };
    }

    // Generic offline response
    return {
      response: "I'm currently in offline mode with limited capabilities. I can help with emergency situations using offline protocols. For detailed health advice, please check your connection and try again, or consult with a healthcare professional.",
      steps: ["Check your internet connection", "Use Emergency Mode if this is urgent", "Try again when online"],
      topic: 'offline',
      offline: true
    };
  }

  _containsEmergencyKeywords(text) {
    const emergencyKeywords = [
      'emergency', 'dying', 'suicide', 'chest pain', 'heart attack',
      'can\'t breathe', 'cannot breathe', 'unconscious', 'bleeding',
      'fire', 'choking', 'seizure', 'poison', 'allergic'
    ];
    return emergencyKeywords.some(keyword => text.includes(keyword));
  }

  /**
   * Update local protocols from server (when online)
   */
  async syncProtocols() {
    if (!this.isOnline) return false;

    try {
      const response = await fetch('/api/emergency/protocols');
      if (response.ok) {
        const protocols = await response.json();
        localStorage.setItem(
          STORAGE_KEYS.EMERGENCY_PROTOCOLS,
          JSON.stringify(protocols)
        );
        console.log('✓ Emergency protocols synced');
        return true;
      }
    } catch (error) {
      console.warn('Failed to sync protocols:', error);
    }
    return false;
  }

  /**
   * Clear cache
   */
  clearCache() {
    try {
      localStorage.setItem(STORAGE_KEYS.CHAT_CACHE, JSON.stringify({}));
      console.log('✓ Cache cleared');
    } catch (error) {
      console.error('Error clearing cache:', error);
    }
  }
}

// Singleton instance
const offlineService = new OfflineService();

export default offlineService;
