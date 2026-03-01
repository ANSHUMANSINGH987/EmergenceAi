/**
 * Offline Indicator Component
 * Shows when the app is in offline mode
 */
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import offlineService from '../../services/offlineService';
import useStore from '../../store/useStore';

export const OfflineIndicator = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showIndicator, setShowIndicator] = useState(false);
  const { setOffline } = useStore();

  useEffect(() => {
    // Subscribe to connection changes
    const unsubscribe = offlineService.onConnectionChange((online) => {
      setIsOnline(online);
      setOffline(!online);
      
      // Show indicator for both online and offline changes
      setShowIndicator(true);
      
      // Sync protocols when coming back online
      if (online) {
        offlineService.syncProtocols().then((synced) => {
          if (synced) {
            console.log('✓ Protocols synced from server');
          }
        });
        
        // Auto-hide after 5 seconds for online status
        setTimeout(() => setShowIndicator(false), 5000);
      }
    });

    // Show initially if offline
    if (!navigator.onLine) {
      setShowIndicator(true);
      setOffline(true);
    }

    return unsubscribe;
  }, [setOffline]);

  // Always show when offline, only temporarily when coming online
  const shouldShow = !isOnline || showIndicator;

  return (
    <AnimatePresence>
      {shouldShow && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50"
        >
          <div
            className={`
              px-6 py-3 rounded-2xl shadow-2xl backdrop-blur-xl border
              flex items-center gap-3
              ${isOnline 
                ? 'bg-emerald-500/90 border-emerald-400/50' 
                : 'bg-orange-500/90 border-orange-400/50'
              }
            `}
          >
            {/* Status Icon */}
            <motion.div
              animate={!isOnline ? { scale: [1, 1.2, 1] } : {}}
              transition={{ repeat: !isOnline ? Infinity : 0, duration: 2 }}
            >
              {isOnline ? (
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a9 9 0 010 12.728m0 0l-2.829-2.829m2.829 2.829L21 21M15.536 8.464a5 5 0 010 7.072m0 0l-2.829-2.829m-4.243 2.829a4.978 4.978 0 01-1.414-2.83m-1.414 5.658a9 9 0 01-2.167-9.238m7.824 2.167a1 1 0 111.414 1.414m-1.414-1.414L3 3" />
                </svg>
              )}
            </motion.div>

            {/* Status Text */}
            <div className="flex flex-col">
              <span className="text-white font-semibold text-sm">
                {isOnline ? 'Connection Restored' : 'Offline Mode Active'}
              </span>
              <span className="text-white/80 text-xs">
                {isOnline 
                  ? 'All features available' 
                  : 'Emergency protocols available offline'
                }
              </span>
            </div>

            {/* Close button (only when online) */}
            {isOnline && (
              <button
                onClick={() => setShowIndicator(false)}
                className="ml-2 text-white/80 hover:text-white transition-colors"
                aria-label="Dismiss"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default OfflineIndicator;
