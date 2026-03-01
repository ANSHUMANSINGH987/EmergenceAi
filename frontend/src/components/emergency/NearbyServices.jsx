/**
 * NearbyServices Component
 * Displays nearby hospitals and pharmacies with distance and maps links
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGeolocation } from '../../hooks/useGeolocation';
import { findNearbyServices } from '../../services/placesService';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { Card } from '../common/Card';

export const NearbyServices = ({ onClose }) => {
  const { getUserLocation } = useGeolocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [services, setServices] = useState(null);
  const [activeTab, setActiveTab] = useState('hospitals');

  useEffect(() => {
    loadNearbyServices();
  }, []);

  const loadNearbyServices = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get user's location
      const location = await getUserLocation();
      
      // Fetch nearby services
      const response = await findNearbyServices(
        location.latitude,
        location.longitude,
        5.0 // 5km radius
      );

      setServices(response);
    } catch (err) {
      console.error('Error loading nearby services:', err);
      setError('Unable to find nearby services. Please check location permissions.');
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceClick = (mapsLink) => {
    window.open(mapsLink, '_blank', 'noopener,noreferrer');
  };

  const PlaceCard = ({ place }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow border border-gray-200 cursor-pointer"
      onClick={() => handlePlaceClick(place.maps_link)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {/* Place Name */}
          <h3 className="font-semibold text-gray-900 text-base mb-1 flex items-center gap-2">
            {place.name}
            {place.is_open ? (
              <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                Open
              </span>
            ) : (
              <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                Closed
              </span>
            )}
          </h3>

          {/* Address */}
          <p className="text-sm text-gray-600 mb-2 line-clamp-2">
            {place.address}
          </p>

          {/* Phone */}
          {place.phone && (
            <p className="text-sm text-blue-600 font-medium mb-1">
              {place.phone}
            </p>
          )}

          {/* Distance */}
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>{place.distance_text}</span>
          </div>
        </div>

        {/* Go Arrow */}
        <div className="flex-shrink-0 pt-1">
          <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </motion.div>
  );

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-white border-b border-gray-200 p-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <svg className="w-7 h-7 text-emergency-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Nearby Help
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Click any location to open in maps
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Tabs */}
          {!loading && !error && services && (
            <div className="bg-white border-b border-gray-200 flex">
              <button
                onClick={() => setActiveTab('hospitals')}
                className={`flex-1 px-6 py-3 font-medium transition-colors ${
                  activeTab === 'hospitals'
                    ? 'text-emergency-600 border-b-2 border-emergency-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Hospitals ({services.hospitals.length})
                </span>
              </button>
              <button
                onClick={() => setActiveTab('pharmacies')}
                className={`flex-1 px-6 py-3 font-medium transition-colors ${
                  activeTab === 'pharmacies'
                    ? 'text-emergency-600 border-b-2 border-emergency-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                  Pharmacies ({services.pharmacies.length})
                </span>
              </button>
            </div>
          )}

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
            {loading && (
              <div className="flex flex-col items-center justify-center py-12">
                <LoadingSpinner size="large" />
                <p className="text-gray-600 mt-4">Finding nearby services...</p>
              </div>
            )}

            {error && (
              <Card className="bg-red-50 border-red-200 p-6">
                <div className="flex items-start gap-3">
                  <svg className="w-6 h-6 text-red-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <p className="text-red-800 font-medium">{error}</p>
                    <button
                      onClick={loadNearbyServices}
                      className="mt-3 text-sm text-red-600 hover:text-red-700 font-medium"
                    >
                      Try Again
                    </button>
                  </div>
                </div>
              </Card>
            )}

            {!loading && !error && services && (
              <div className="space-y-3">
                {activeTab === 'hospitals' && services.hospitals.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No hospitals found nearby</p>
                )}
                {activeTab === 'hospitals' && services.hospitals.map((hospital, index) => (
                  <PlaceCard key={index} place={hospital} />
                ))}

                {activeTab === 'pharmacies' && services.pharmacies.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No pharmacies found nearby</p>
                )}
                {activeTab === 'pharmacies' && services.pharmacies.map((pharmacy, index) => (
                  <PlaceCard key={index} place={pharmacy} />
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          {!loading && !error && services && (
            <div className="bg-white border-t border-gray-200 p-4 text-center text-sm text-gray-500">
              Showing results within 5km • Click to open in Google Maps
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
