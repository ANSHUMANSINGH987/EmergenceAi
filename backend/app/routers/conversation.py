"""
Unified Conversation API Endpoint.

Handles real-time conversational interaction.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, Dict, List
from app.services.conversation_service import get_conversation_service
from app.services.profile_service import get_profile_service

router = APIRouter(prefix="/conversation", tags=["conversation"])


class ConversationMessage(BaseModel):
    """User message to the assistant."""
    session_id: Optional[str] = None
    message: str
    user_id: str = "default_user"
    user_location: Optional[Dict] = None


class ConversationResponse(BaseModel):
    """Assistant response."""
    session_id: str
    message: str
    emergency_detected: bool
    emergency_type: Optional[str] = None
    severity: Optional[str] = None
    alert_triggered: bool
    requires_action: bool
    next_question: Optional[str] = None
    instructions: Optional[List[str]] = None
    context: Dict


@router.post("/message", response_model=ConversationResponse)
async def send_message(request: ConversationMessage):
    """
    Send message to the conversational assistant.
    
    This is the main endpoint for the unified assistant.
    It handles:
    - Normal conversation
    - Emergency detection
    - Context management
    - Auto-alert triggering
    """
    try:
        conversation_service = get_conversation_service()
        profile_service = get_profile_service()
        
        # Get user profile
        profile = profile_service.get_profile(request.user_id)
        user_profile = None
        if profile:
            user_profile = {
                'name': profile.name,
                'auto_alert_enabled': profile.auto_alert_enabled,
                'emergency_contacts': [
                    {
                        'name': c.name,
                        'phone': c.phone,
                        'relationship': c.relationship
                    }
                    for c in profile.emergency_contacts
                ]
            }
        
        # Process message
        response = await conversation_service.process_message(
            session_id=request.session_id,
            user_message=request.message,
            user_profile=user_profile,
            user_location=request.user_location
        )
        
        return ConversationResponse(**response)
    
    except Exception as e:
        print(f"❌ Conversation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/session/new")
async def create_session():
    """Create a new conversation session."""
    try:
        conversation_service = get_conversation_service()
        session_id = conversation_service.create_session()
        
        return {
            "session_id": session_id,
            "message": "New session created"
        }
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/session/{session_id}")
async def get_session(session_id: str):
    """Get conversation session details."""
    try:
        conversation_service = get_conversation_service()
        session = conversation_service.get_session(session_id)
        
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return {
            "session_id": session.session_id,
            "created_at": session.created_at.isoformat(),
            "messages": session.messages,
            "context": session.context
        }
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
