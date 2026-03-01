"""
Places models for nearby services
"""
from pydantic import BaseModel, Field
from typing import List, Literal


class Location(BaseModel):
    """User location for nearby search"""
    latitude: float = Field(..., description="Latitude coordinate")
    longitude: float = Field(..., description="Longitude coordinate")


class PlaceInfo(BaseModel):
    """Information about a nearby place"""
    name: str
    type: Literal["hospital", "pharmacy"]
    address: str
    distance_km: float
    distance_text: str
    phone: str = ""
    is_open: bool = True
    maps_link: str


class NearbyPlacesRequest(BaseModel):
    """Request for nearby places"""
    latitude: float
    longitude: float
    radius_km: float = 5.0


class NearbyPlacesResponse(BaseModel):
    """Response with nearby places"""
    success: bool
    location: Location
    hospitals: List[PlaceInfo]
    pharmacies: List[PlaceInfo]
    total_results: int
