"""Emergency-related API endpoints with adaptive decision tree support."""
from fastapi import APIRouter, HTTPException
from app.models.emergency import (
    EmergencyClassifyRequest,
    EmergencyClassifyResponse,
    EmergencyStepsRequest,
    EmergencyStepsResponse,
    StartEmergencyRequest,
    StartEmergencyResponse,
    AnswerQuestionRequest,
    AnswerQuestionResponse,
    GetSessionRequest,
    GetSessionResponse,
    EmergencySession
)
from app.services.emergency_service import get_emergency_service
from app.services.adaptive_emergency_service import get_adaptive_emergency_service
from app.config import EMERGENCY_PROTOCOLS_PATH

router = APIRouter(prefix="/emergency", tags=["emergency"])


# New Adaptive Decision Tree Endpoints

@router.post("/start", response_model=StartEmergencyResponse)
async def start_emergency_session(request: StartEmergencyRequest):
    """
    Start adaptive emergency session with decision tree logic.
    Returns initial action and first critical question.
    """
    try:
        service = get_adaptive_emergency_service(EMERGENCY_PROTOCOLS_PATH)
        result = service.start_emergency_session(request.text)
        
        return StartEmergencyResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to start session: {str(e)}")


@router.post("/answer", response_model=AnswerQuestionResponse)
async def answer_emergency_question(request: AnswerQuestionRequest):
    """
    Answer question in emergency flow and get next instruction.
    Uses decision tree to determine appropriate next step.
    """
    try:
        service = get_adaptive_emergency_service(EMERGENCY_PROTOCOLS_PATH)
        result = service.answer_question(
            request.session_id,
            request.question_id,
            request.answer
        )
        
        return AnswerQuestionResponse(**result)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process answer: {str(e)}")


@router.post("/session", response_model=GetSessionResponse)
async def get_emergency_session(request: GetSessionRequest):
    """Get current emergency session state."""
    try:
        service = get_adaptive_emergency_service(EMERGENCY_PROTOCOLS_PATH)
        session = service.get_session(request.session_id)
        
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return GetSessionResponse(
            session=EmergencySession(**session),
            current_instruction=None,  # Could be enhanced
            current_question=None  # Could be enhanced
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get session: {str(e)}")


# Legacy Endpoints (Backward Compatibility)

@router.post("/classify", response_model=EmergencyClassifyResponse)
async def classify_emergency(request: EmergencyClassifyRequest):
    """
    Classify emergency type based on user's description.
    Uses keyword-based deterministic classification.
    
    Legacy endpoint - maintained for backward compatibility.
    """
    try:
        service = get_emergency_service(EMERGENCY_PROTOCOLS_PATH)
        result = service.classify_emergency(request.text)
        
        return EmergencyClassifyResponse(
            is_emergency=result['is_emergency'],
            type=result['type'],
            steps=result['steps'],
            calming_message=result.get('calming_message'),
            confidence=1.0
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Classification failed: {str(e)}")


@router.post("/steps", response_model=EmergencyStepsResponse)
async def get_emergency_steps(request: EmergencyStepsRequest):
    """
    Get step-by-step guidance for a specific situation.
    Legacy endpoint maintained for backward compatibility.
    """
    try:
        service = get_emergency_service(EMERGENCY_PROTOCOLS_PATH)
        result = service.classify_emergency(request.situation)
        
        return EmergencyStepsResponse(
            steps=result['steps'],
            additional_info="For life-threatening emergencies, call 911 immediately"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get steps: {str(e)}")


@router.get("/protocols")
async def get_all_protocols():
    """Get all available emergency protocols (for reference/debugging)."""
    try:
        service = get_emergency_service(EMERGENCY_PROTOCOLS_PATH)
        return service.get_all_protocols()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load protocols: {str(e)}")
