"""Pydantic models for AI chat endpoints."""
from typing import List, Optional
from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    """Request model for AI chat."""
    query: str = Field(..., min_length=1, description="User's question or message")


class ChatResponse(BaseModel):
    """Response model for AI chat."""
    response: str
    steps: Optional[List[str]] = None
    warning: Optional[str] = None
    topic: Optional[str] = None


class AlertRequest(BaseModel):
    """Request model for sending emergency alert."""
    emergency_type: str
    user_location: Optional[dict] = None


class AlertResponse(BaseModel):
    """Response model for alert confirmation."""
    success: bool
    message: str
    alert_details: Optional[dict] = None
