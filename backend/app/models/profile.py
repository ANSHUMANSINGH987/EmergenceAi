"""User profile models."""
from typing import List, Optional
from pydantic import BaseModel, Field


class EmergencyContact(BaseModel):
    """Emergency contact information."""
    name: str = Field(..., min_length=1, max_length=100, description="Contact name")
    phone: str = Field(..., min_length=10, max_length=20, description="Phone number")
    relationship: Optional[str] = Field(None, max_length=50, description="Relationship (e.g., Family, Friend)")


class UserProfile(BaseModel):
    """User profile with emergency information."""
    user_id: str = Field(default="default_user", description="User identifier")
    name: str = Field(..., min_length=1, max_length=100, description="User's full name")
    blood_group: Optional[str] = Field(None, description="Blood type (A+, A-, B+, B-, AB+, AB-, O+, O-)")
    emergency_contacts: List[EmergencyContact] = Field(default_factory=list, description="List of emergency contacts")
    auto_alert_enabled: bool = Field(default=True, description="Automatically send alerts on emergency")


class ProfileCreateRequest(BaseModel):
    """Request to create/update profile."""
    name: str = Field(..., min_length=1, max_length=100)
    blood_group: Optional[str] = None
    emergency_contacts: List[EmergencyContact] = Field(default_factory=list)
    auto_alert_enabled: bool = True


class ProfileResponse(BaseModel):
    """Profile response."""
    success: bool
    message: str
    profile: Optional[UserProfile] = None


class ProfileGetResponse(BaseModel):
    """Get profile response."""
    exists: bool
    profile: Optional[UserProfile] = None
