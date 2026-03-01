"""
Places router for nearby emergency services
"""
from fastapi import APIRouter, HTTPException
from app.models.places import (
    NearbyPlacesRequest,
    NearbyPlacesResponse,
    Location
)
from app.services.places_service import get_places_service

router = APIRouter(prefix="/places", tags=["Places"])


@router.post("/nearby", response_model=NearbyPlacesResponse)
async def find_nearby_services(request: NearbyPlacesRequest):
    """
    Find nearby hospitals and pharmacies
    
    - **latitude**: User's latitude coordinate
    - **longitude**: User's longitude coordinate
    - **radius_km**: Search radius in kilometers (default: 5.0)
    
    Returns list of nearby hospitals and pharmacies with:
    - Name and address
    - Distance from user
    - Phone number
    - Open/closed status
    - Google Maps link
    """
    try:
        places_service = get_places_service()
        
        # Find nearby services
        hospitals, pharmacies = places_service.find_nearby_services(
            latitude=request.latitude,
            longitude=request.longitude,
            radius_km=request.radius_km
        )
        
        return NearbyPlacesResponse(
            success=True,
            location=Location(
                latitude=request.latitude,
                longitude=request.longitude
            ),
            hospitals=hospitals,
            pharmacies=pharmacies,
            total_results=len(hospitals) + len(pharmacies)
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to find nearby services: {str(e)}"
        )
