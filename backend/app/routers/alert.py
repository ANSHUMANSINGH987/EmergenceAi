"""
Alert-related API endpoints.

Endpoints:
- POST /alert/send - Manual alert trigger
- POST /alert/auto - Auto-triggered alert (for critical emergencies)
- POST /alert/check-voice - Check if voice contains trigger keywords
- POST /alert/location/start - Start continuous location sharing
- POST /alert/location/stop - Stop location sharing
"""
from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import Optional, Dict, List
from app.models.chat import AlertRequest, AlertResponse
from app.services.alert_service import get_alert_service
from app.services.profile_service import get_profile_service

router = APIRouter(prefix="/alert", tags=["alert"])


class VoiceTriggerRequest(BaseModel):
    """Request to check for voice triggers."""
    text: str


class VoiceTriggerResponse(BaseModel):
    """Response for voice trigger check."""
    triggered: bool
    message: str


class LocationSharingRequest(BaseModel):
    """Request to start/stop location sharing."""
    user_id: str = "default_user"
    emergency_type: Optional[str] = "unknown"


class AutoAlertRequest(BaseModel):
    """Request for auto-triggered alert."""
    emergency_type: str
    emergency_state: Dict
    user_location: Optional[Dict] = None
    user_id: str = "default_user"


@router.post("/send", response_model=AlertResponse)
async def send_manual_alert(request: AlertRequest):
    """
    Send manual emergency alert to designated emergency contacts.
    
    Features:
    - Sends SMS via Twilio (if configured)
    - Uses user profile for personalized alerts
    - Includes location tracking
    - Implements cooldown to prevent spam
    
    Returns:
        AlertResponse with success status and alert details
    """
    try:
        alert_service = get_alert_service()
        profile_service = get_profile_service()
        
        # Get user profile (default user_id for now)
        user_id = "default_user"
        profile = profile_service.get_profile(user_id)
        
        # Extract profile data if available
        user_name = profile.name if profile else None
        emergency_contacts = None
        if profile and profile.emergency_contacts:
            emergency_contacts = [
                {
                    'name': contact.name,
                    'phone': contact.phone,
                    'relationship': contact.relationship or 'Contact'
                }
                for contact in profile.emergency_contacts
            ]
        
        # Send alert
        result = alert_service.send_alert(
            emergency_type=request.emergency_type,
            user_location=request.user_location,
            user_name=user_name,
            emergency_contacts=emergency_contacts,
            auto_triggered=False
        )
        
        return AlertResponse(
            success=result['success'],
            message=result['message'],
            alert_details=result.get('alert_details')
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Alert failed: {str(e)}")


@router.post("/auto")
async def send_auto_alert(request: AutoAlertRequest, background_tasks: BackgroundTasks):
    """
    Auto-trigger alert for critical emergencies.
    
    Triggered when:
    - breathing = NO
    - user unconscious
    - severe bleeding detected
    
    Also starts continuous location sharing in background.
    
    Returns:
        Alert result or message if not critical
    """
    try:
        alert_service = get_alert_service()
        profile_service = get_profile_service()
        
        # Get user profile
        profile = profile_service.get_profile(request.user_id)
        
        # Extract profile data
        user_name = profile.name if profile else None
        auto_alert_enabled = profile.auto_alert_enabled if profile else True
        emergency_contacts = None
        if profile and profile.emergency_contacts:
            emergency_contacts = [
                {
                    'name': contact.name,
                    'phone': contact.phone,
                    'relationship': contact.relationship or 'Contact'
                }
                for contact in profile.emergency_contacts
            ]
        
        # Try to auto-trigger
        result = alert_service.auto_trigger(
            emergency_type=request.emergency_type,
            emergency_state=request.emergency_state,
            user_location=request.user_location,
            user_name=user_name,
            emergency_contacts=emergency_contacts,
            auto_alert_enabled=auto_alert_enabled
        )
        
        if result:
            # Start continuous location sharing in background
            background_tasks.add_task(
                alert_service.start_location_sharing,
                request.user_id,
                request.emergency_type,
                user_name,
                emergency_contacts
            )
            
            return {
                "success": True,
                "message": "Auto-alert triggered. Location sharing started.",
                "alert_details": result.get('alert_details')
            }
        else:
            return {
                "success": False,
                "message": "Not a critical emergency. Auto-alert not triggered.",
                "alert_details": None
            }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Auto-alert failed: {str(e)}")


@router.post("/check-voice", response_model=VoiceTriggerResponse)
async def check_voice_trigger(request: VoiceTriggerRequest):
    """
    Check if user input contains emergency voice triggers.
    
    Triggers: "help me", "emergency", "save me", "call help", "need help"
    
    Returns:
        Boolean indicating if trigger detected
    """
    try:
        alert_service = get_alert_service()
        triggered = alert_service.check_voice_trigger(request.text)
        
        if triggered:
            return VoiceTriggerResponse(
                triggered=True,
                message="Emergency voice trigger detected. Alert recommended."
            )
        else:
            return VoiceTriggerResponse(
                triggered=False,
                message="No emergency trigger detected."
            )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Voice check failed: {str(e)}")


@router.post("/location/start")
async def start_location_sharing(request: LocationSharingRequest, background_tasks: BackgroundTasks):
    """
    Start continuous location sharing.
    
    Sends location updates every 30 seconds for 10 minutes.
    """
    try:
        alert_service = get_alert_service()
        profile_service = get_profile_service()
        
        profile = profile_service.get_profile(request.user_id)
        user_name = profile.name if profile else None
        emergency_contacts = None
        if profile and profile.emergency_contacts:
            emergency_contacts = [
                {
                    'name': contact.name,
                    'phone': contact.phone,
                    'relationship': contact.relationship or 'Contact'
                }
                for contact in profile.emergency_contacts
            ]
        
        # Start location sharing in background
        background_tasks.add_task(
            alert_service.start_location_sharing,
            request.user_id,
            request.emergency_type,
            user_name,
            emergency_contacts
        )
        
        return {
            "success": True,
            "message": "Continuous location sharing started",
            "duration_minutes": 10,
            "update_interval_seconds": 30
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Location sharing failed: {str(e)}")


@router.post("/location/stop")
async def stop_location_sharing(request: LocationSharingRequest):
    """Stop continuous location sharing for a user."""
    try:
        alert_service = get_alert_service()
        alert_service.stop_location_sharing(request.user_id)
        
        return {
            "success": True,
            "message": "Location sharing stopped"
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Stop location failed: {str(e)}")
