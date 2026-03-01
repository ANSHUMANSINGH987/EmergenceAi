from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import json
import os

app = FastAPI(title="AI Safety Companion API")

# CORS configuration for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Vite default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load emergency protocols from JSON file
EMERGENCY_PROTOCOLS = {}
protocols_path = os.path.join(os.path.dirname(__file__), 'emergency_protocols.json')
try:
    with open(protocols_path, 'r', encoding='utf-8') as f:
        EMERGENCY_PROTOCOLS = json.load(f)
except Exception as e:
    print(f"Warning: Could not load emergency protocols: {e}")

# Load daily help responses from JSON file
DAILY_HELP_RESPONSES = {}
daily_help_path = os.path.join(os.path.dirname(__file__), 'daily_help_responses.json')
try:
    with open(daily_help_path, 'r', encoding='utf-8') as f:
        DAILY_HELP_RESPONSES = json.load(f)
except Exception as e:
    print(f"Warning: Could not load daily help responses: {e}")


class EmergencyRequest(BaseModel):
    text: str


class EmergencyResponse(BaseModel):
    is_emergency: bool
    type: str
    steps: List[str]
    calming_message: Optional[str] = None
    confidence: float = 1.0


class StepsRequest(BaseModel):
    situation: str
    mode: str  # "emergency" or "daily"


class StepsResponse(BaseModel):
    steps: List[str]
    additional_info: Optional[str] = None


class DailyQueryRequest(BaseModel):
    query: str


class DailyQueryResponse(BaseModel):
    response: str
    explanation: Optional[str] = None
    steps: Optional[List[str]] = None
    warning: Optional[str] = None
    topic: Optional[str] = None


class AlertRequest(BaseModel):
    latitude: float
    longitude: float
    emergency_type: str
    user_message: Optional[str] = None


class AlertResponse(BaseModel):
    success: bool
    message: str
    alert_id: str
    contacts_notified: int


def classify_daily_help_topic(text: str) -> dict:
    """
    Classify the daily help topic based on keywords.
    Returns structured response with explanation and steps.
    """
    text_lower = text.lower()
    
    # Check each daily help topic for keyword matches
    for topic_name, topic_data in DAILY_HELP_RESPONSES.items():
        keywords = topic_data.get('keywords', [])
        for keyword in keywords:
            if keyword in text_lower:
                return {
                    'topic': topic_name,
                    'response': topic_data.get('explanation', ''),
                    'explanation': topic_data.get('explanation', ''),
                    'steps': topic_data.get('steps', []),
                    'warning': topic_data.get('warning')
                }
    
    # If no specific topic detected, return general help
    if 'general_help' in DAILY_HELP_RESPONSES:
        general = DAILY_HELP_RESPONSES['general_help']
        return {
            'topic': 'general_help',
            'response': general.get('explanation', ''),
            'explanation': general.get('explanation', ''),
            'steps': general.get('steps', []),
            'warning': general.get('warning')
        }
    
    # Fallback if JSON not loaded
    return {
        'topic': 'general',
        'response': "I'm here to help you. Could you tell me more about what you need?",
        'explanation': "I'm here to help you. Could you tell me more about what you need?",
        'steps': [
            "Try describing your situation in more detail",
            "Let me know what specific help you're looking for",
            "I can provide guidance on health, stress, productivity, and more"
        ],
        'warning': None
    }


def classify_emergency_type(text: str) -> dict:
    """
    Classify the emergency type based on keywords.
    Returns deterministic results - no randomness.
    """
    text_lower = text.lower()
    
    # Check each emergency protocol for keyword matches
    for protocol_name, protocol_data in EMERGENCY_PROTOCOLS.items():
        keywords = protocol_data.get('keywords', [])
        for keyword in keywords:
            if keyword in text_lower:
                return {
                    'type': protocol_data['type'],
                    'steps': protocol_data['steps'],
                    'calming_message': protocol_data.get('calming_message'),
                    'is_emergency': protocol_name != 'general'
                }
    
    # If no specific emergency detected, return general help
    if 'general' in EMERGENCY_PROTOCOLS:
        return {
            'type': 'general',
            'steps': EMERGENCY_PROTOCOLS['general']['steps'],
            'calming_message': EMERGENCY_PROTOCOLS['general'].get('calming_message'),
            'is_emergency': True
        }
    
    # Fallback if JSON not loaded
    return {
        'type': 'general',
        'steps': [
            'Stay calm and take a deep breath',
            'If this is life-threatening, call 911 immediately',
            'Find a safe location',
            'Seek help from trusted people nearby'
        ],
        'calming_message': "I'm here with you. Take a breath. You're not alone.",
        'is_emergency': True
    }


@app.get("/")
async def root():
    return {"message": "AI Safety Companion API", "status": "running"}


@app.post("/classify_emergency", response_model=EmergencyResponse)
async def classify_emergency(request: EmergencyRequest):
    """
    Classify the emergency type and return appropriate steps.
    Uses deterministic keyword-based classification from emergency protocols.
    """
    result = classify_emergency_type(request.text)
    
    return EmergencyResponse(
        is_emergency=result['is_emergency'],
        type=result['type'],
        steps=result['steps'],
        calming_message=result.get('calming_message'),
        confidence=1.0  # Deterministic - always 100% confident in keyword matches
    )


@app.post("/get_steps", response_model=StepsResponse)
async def get_steps(request: StepsRequest):
    """
    Provide step-by-step guidance based on the situation and mode.
    For emergency mode, uses emergency protocols. For daily mode, provides general guidance.
    """
    if request.mode == "emergency":
        # Use emergency classification to get specific steps
        result = classify_emergency_type(request.situation)
        steps = result['steps']
        additional_info = f"Emergency type: {result['type']} | Call 911 for life-threatening situations"
    else:
        steps = [
            "Take a moment to organize your thoughts",
            "Break down the task into smaller parts",
            "Start with the most important item",
            "Take breaks as needed",
            "Celebrate small progress"
        ]
        additional_info = "Remember: Progress over perfection"
    
    return StepsResponse(
        steps=steps,
        additional_info=additional_info
    )


@app.post("/daily_query", response_model=DailyQueryResponse)
async def daily_query(request: DailyQueryRequest):
    """
    Handle daily help queries with structured, helpful responses.
    Uses keyword-based classification to provide relevant guidance.
    """
    result = classify_daily_help_topic(request.query)
    
    return DailyQueryResponse(
        response=result['response'],
        explanation=result.get('explanation'),
        steps=result.get('steps'),
        warning=result.get('warning'),
        topic=result.get('topic')
    )


@app.post("/send_alert", response_model=AlertResponse)
async def send_alert(request: AlertRequest):
    """
    Send emergency alert with user's location to emergency contacts.
    In production, this would integrate with SMS/notification services.
    This is a mock implementation for demo purposes.
    """
    import uuid
    import datetime
    
    # Generate a unique alert ID
    alert_id = f"ALERT-{uuid.uuid4().hex[:8].upper()}"
    
    # Mock SMS sending - in production, integrate with Twilio, AWS SNS, etc.
    # Simulate sending to emergency contacts
    mock_contacts = [
        {"name": "Emergency Contact 1", "phone": "+1234567890"},
        {"name": "Emergency Contact 2", "phone": "+0987654321"}
    ]
    
    # Log the alert (in production, save to database)
    alert_log = {
        "alert_id": alert_id,
        "timestamp": datetime.datetime.now().isoformat(),
        "location": {
            "latitude": request.latitude,
            "longitude": request.longitude,
            "google_maps_url": f"https://www.google.com/maps?q={request.latitude},{request.longitude}"
        },
        "emergency_type": request.emergency_type,
        "user_message": request.user_message,
        "contacts_notified": len(mock_contacts)
    }
    
    print(f"\n🚨 EMERGENCY ALERT SENT:")
    print(f"Alert ID: {alert_id}")
    print(f"Type: {request.emergency_type}")
    print(f"Location: {request.latitude}, {request.longitude}")
    print(f"Map: {alert_log['location']['google_maps_url']}")
    print(f"Contacts notified: {len(mock_contacts)}")
    if request.user_message:
        print(f"Message: {request.user_message}")
    print()
    
    return AlertResponse(
        success=True,
        message="Emergency alert sent successfully. Help is on the way.",
        alert_id=alert_id,
        contacts_notified=len(mock_contacts)
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
