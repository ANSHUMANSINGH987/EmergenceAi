"""AI chat-related API endpoints - Hybrid AI System."""
from fastapi import APIRouter, HTTPException
from app.models.chat import ChatRequest, ChatResponse, AlertRequest, AlertResponse
from app.services.chat_service import get_chat_service
from app.services.ai_service import get_ai_service
from app.services.alert_service import get_alert_service
from app.config import DAILY_HELP_RESPONSES_PATH, GEMINI_API_KEY, AI_MODEL, AI_TEMPERATURE

router = APIRouter(prefix="/ai", tags=["ai"])


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Handle daily help chat queries using hybrid AI system.
    
    Mode Selection:
    - AI Mode: Uses Gemini API for intelligent, contextual responses
    - Fallback Mode: Uses predefined responses if AI unavailable
    
    Returns structured response with explanation, steps, and warnings.
    """
    try:
        # Initialize AI service
        ai_service = get_ai_service(GEMINI_API_KEY, AI_MODEL, AI_TEMPERATURE)
        
        # Initialize chat service with AI
        service = get_chat_service(DAILY_HELP_RESPONSES_PATH, ai_service)
        
        # Get response (hybrid approach)
        result = service.get_response(request.query)
        
        return ChatResponse(
            response=result['response'],
            steps=result.get('steps'),
            warning=result.get('warning'),
            topic=result.get('topic')
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")


@router.get("/status")
async def get_ai_status():
    """Get AI system status."""
    try:
        ai_service = get_ai_service(GEMINI_API_KEY, AI_MODEL, AI_TEMPERATURE)
        
        return {
            "ai_available": ai_service.is_available(),
            "model": AI_MODEL,
            "mode": "AI-powered" if ai_service.is_available() else "Fallback",
            "status": "operational"
        }
    except Exception as e:
        return {
            "ai_available": False,
            "model": None,
            "mode": "Fallback",
            "status": "error",
            "error": str(e)
        }


@router.get("/topics")
async def get_all_topics():
    """Get all available help topics (for reference/debugging)."""
    try:
        service = get_chat_service(DAILY_HELP_RESPONSES_PATH)
        return service.responses
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load topics: {str(e)}")
