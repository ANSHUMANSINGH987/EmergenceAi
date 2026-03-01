"""Enhanced Pydantic models for state-based emergency system."""
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


# Session State Models
class EmergencySession(BaseModel):
    """Session state for adaptive emergency flow."""
    session_id: str
    emergency_type: str
    answers: List[Dict[str, Any]] = []
    current_question_id: Optional[str] = None
    is_complete: bool = False
    critical_alert: bool = False


# Request/Response Models for Decision Tree Flow
class StartEmergencyRequest(BaseModel):
    """Request to start emergency session."""
    text: str = Field(..., min_length=1, description="Emergency description")


class StartEmergencyResponse(BaseModel):
    """Response when starting emergency session."""
    session_id: str
    emergency_type: str
    initial_action: str
    first_question: Optional[str] = None
    question_id: Optional[str] = None
    critical: bool = False


class AnswerQuestionRequest(BaseModel):
    """Request to answer a question in emergency flow."""
    session_id: str
    question_id: str
    answer: bool  # yes=True, no=False


class AnswerQuestionResponse(BaseModel):
    """Response after answering a question."""
    instruction: str
    next_question: Optional[str] = None
    next_question_id: Optional[str] = None
    is_complete: bool = False
    critical: bool = False


class GetSessionRequest(BaseModel):
    """Request to get current session state."""
    session_id: str


class GetSessionResponse(BaseModel):
    """Response with session state."""
    session: EmergencySession
    current_instruction: Optional[str] = None
    current_question: Optional[str] = None


# Legacy models (kept for backward compatibility)
class EmergencyClassifyRequest(BaseModel):
    """Request model for emergency classification."""
    text: str = Field(..., min_length=1, description="User's emergency description")


class EmergencyClassifyResponse(BaseModel):
    """Response model for emergency classification."""
    is_emergency: bool
    type: str
    steps: List[str]
    calming_message: Optional[str] = None
    confidence: float = 1.0


class EmergencyStepsRequest(BaseModel):
    """Request model for getting emergency steps."""
    situation: str = Field(..., min_length=1)
    mode: str = Field(default="emergency")


class EmergencyStepsResponse(BaseModel):
    """Response model for emergency steps."""
    steps: List[str]
    additional_info: Optional[str] = None
