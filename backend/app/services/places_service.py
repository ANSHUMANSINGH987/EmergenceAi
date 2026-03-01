"""
Places service for finding nearby emergency services
Uses mock data for demonstration (can be replaced with Google Places API)
"""
import math
from typing import List, Tuple
from app.models.places import PlaceInfo


class PlacesService:
    """Service for finding nearby hospitals and pharmacies"""
    
    def __init__(self):
        """Initialize places service"""
        pass
    
    def calculate_distance(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """
        Calculate distance between two coordinates using Haversine formula
        Returns distance in kilometers
        """
        R = 6371  # Earth's radius in kilometers
        
        # Convert to radians
        lat1_rad = math.radians(lat1)
        lat2_rad = math.radians(lat2)
        delta_lat = math.radians(lat2 - lat1)
        delta_lon = math.radians(lon2 - lon1)
        
        # Haversine formula
        a = math.sin(delta_lat / 2) ** 2 + math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lon / 2) ** 2
        c = 2 * math.asin(math.sqrt(a))
        
        return R * c
    
    def format_distance(self, distance_km: float) -> str:
        """Format distance for display"""
        if distance_km < 1:
            return f"{int(distance_km * 1000)}m away"
        else:
            return f"{distance_km:.1f}km away"
    
    def generate_maps_link(self, place_name: str, lat: float, lon: float) -> str:
        """Generate Google Maps link for a place"""
        # Using search query format for better results
        encoded_name = place_name.replace(' ', '+')
        return f"https://www.google.com/maps/search/?api=1&query={encoded_name}&query={lat},{lon}"
    
    def get_mock_hospitals(self, user_lat: float, user_lon: float) -> List[PlaceInfo]:
        """
        Generate mock hospital data around user's location
        In production, this would call Google Places API
        """
        # Mock hospitals with realistic offsets from user location
        mock_hospitals = [
            {
                "name": "City General Hospital",
                "offset_lat": 0.02,
                "offset_lon": 0.01,
                "address": "123 Main Street, Emergency Department",
                "phone": "+1-555-0100",
                "is_open": True
            },
            {
                "name": "St. Mary's Medical Center",
                "offset_lat": -0.015,
                "offset_lon": 0.025,
                "address": "456 Healthcare Drive",
                "phone": "+1-555-0200",
                "is_open": True
            },
            {
                "name": "Memorial Hospital",
                "offset_lat": 0.03,
                "offset_lon": -0.02,
                "address": "789 Medical Plaza, 24/7 Emergency Care",
                "phone": "+1-555-0300",
                "is_open": True
            },
            {
                "name": "Community Health Clinic",
                "offset_lat": -0.01,
                "offset_lon": -0.015,
                "address": "321 Wellness Avenue",
                "phone": "+1-555-0400",
                "is_open": False
            }
        ]
        
        hospitals = []
        for mock in mock_hospitals:
            place_lat = user_lat + mock["offset_lat"]
            place_lon = user_lon + mock["offset_lon"]
            distance_km = self.calculate_distance(user_lat, user_lon, place_lat, place_lon)
            
            hospitals.append(PlaceInfo(
                name=mock["name"],
                type="hospital",
                address=mock["address"],
                distance_km=round(distance_km, 2),
                distance_text=self.format_distance(distance_km),
                phone=mock["phone"],
                is_open=mock["is_open"],
                maps_link=self.generate_maps_link(mock["name"], place_lat, place_lon)
            ))
        
        # Sort by distance
        hospitals.sort(key=lambda x: x.distance_km)
        return hospitals
    
    def get_mock_pharmacies(self, user_lat: float, user_lon: float) -> List[PlaceInfo]:
        """
        Generate mock pharmacy data around user's location
        In production, this would call Google Places API
        """
        mock_pharmacies = [
            {
                "name": "24/7 Pharmacy",
                "offset_lat": 0.005,
                "offset_lon": 0.008,
                "address": "555 Quick Care Street",
                "phone": "+1-555-0500",
                "is_open": True
            },
            {
                "name": "HealthPlus Pharmacy",
                "offset_lat": -0.012,
                "offset_lon": 0.015,
                "address": "888 Retail Center",
                "phone": "+1-555-0600",
                "is_open": True
            },
            {
                "name": "Express Drugstore",
                "offset_lat": 0.018,
                "offset_lon": -0.01,
                "address": "999 Shopping District",
                "phone": "+1-555-0700",
                "is_open": False
            },
            {
                "name": "Corner Pharmacy",
                "offset_lat": -0.008,
                "offset_lon": -0.012,
                "address": "111 Neighborhood Lane",
                "phone": "+1-555-0800",
                "is_open": True
            }
        ]
        
        pharmacies = []
        for mock in mock_pharmacies:
            place_lat = user_lat + mock["offset_lat"]
            place_lon = user_lon + mock["offset_lon"]
            distance_km = self.calculate_distance(user_lat, user_lon, place_lat, place_lon)
            
            pharmacies.append(PlaceInfo(
                name=mock["name"],
                type="pharmacy",
                address=mock["address"],
                distance_km=round(distance_km, 2),
                distance_text=self.format_distance(distance_km),
                phone=mock["phone"],
                is_open=mock["is_open"],
                maps_link=self.generate_maps_link(mock["name"], place_lat, place_lon)
            ))
        
        # Sort by distance
        pharmacies.sort(key=lambda x: x.distance_km)
        return pharmacies
    
    def find_nearby_services(self, latitude: float, longitude: float, radius_km: float = 5.0) -> Tuple[List[PlaceInfo], List[PlaceInfo]]:
        """
        Find nearby hospitals and pharmacies
        
        Args:
            latitude: User's latitude
            longitude: User's longitude
            radius_km: Search radius in kilometers
            
        Returns:
            Tuple of (hospitals, pharmacies)
        """
        hospitals = self.get_mock_hospitals(latitude, longitude)
        pharmacies = self.get_mock_pharmacies(latitude, longitude)
        
        # Filter by radius
        hospitals = [h for h in hospitals if h.distance_km <= radius_km]
        pharmacies = [p for p in pharmacies if p.distance_km <= radius_km]
        
        return hospitals, pharmacies


# Singleton instance
_places_service = None


def get_places_service() -> PlacesService:
    """Get or create places service singleton"""
    global _places_service
    if _places_service is None:
        _places_service = PlacesService()
    return _places_service
