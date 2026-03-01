"""Profile-related API endpoints."""
from fastapi import APIRouter, HTTPException
from app.models.profile import (
    ProfileCreateRequest,
    ProfileResponse,
    ProfileGetResponse,
    UserProfile
)
from app.services.profile_service import get_profile_service

router = APIRouter(prefix="/profile", tags=["profile"])


@router.post("/create", response_model=ProfileResponse)
async def create_profile(request: ProfileCreateRequest):
    """
    Create or update user profile.
    
    Stores user information for emergency alerts.
    """
    try:
        service = get_profile_service()
        
        # Use default user_id (in production, get from auth token)
        user_id = "default_user"
        
        profile = service.create_or_update_profile(
            user_id=user_id,
            name=request.name,
            blood_group=request.blood_group,
            emergency_contacts=[contact.dict() for contact in request.emergency_contacts],
            auto_alert_enabled=request.auto_alert_enabled
        )
        
        return ProfileResponse(
            success=True,
            message="Profile saved successfully",
            profile=profile
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save profile: {str(e)}")


@router.get("/get", response_model=ProfileGetResponse)
async def get_profile(user_id: str = "default_user"):
    """
    Get user profile.
    
    Returns profile if exists, otherwise returns empty response.
    """
    try:
        service = get_profile_service()
        profile = service.get_profile(user_id)
        
        return ProfileGetResponse(
            exists=profile is not None,
            profile=profile
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get profile: {str(e)}")


@router.delete("/delete", response_model=ProfileResponse)
async def delete_profile(user_id: str = "default_user"):
    """
    Delete user profile.
    """
    try:
        service = get_profile_service()
        deleted = service.delete_profile(user_id)
        
        if deleted:
            return ProfileResponse(
                success=True,
                message="Profile deleted successfully",
                profile=None
            )
        else:
            return ProfileResponse(
                success=False,
                message="Profile not found",
                profile=None
            )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to delete profile: {str(e)}")
