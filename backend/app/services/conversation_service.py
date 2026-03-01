"""
Unified Conversation Service - Real-time Voice Companion

Manages conversation flow, context, and dynamic responses.
Acts as a live assistant, not a static chatbot.
"""

from typing import Dict, List, Optional, Any
from datetime import datetime
import uuid
from app.services.ai_service import get_ai_service
from app.services.emergency_keywords import EMERGENCY_KEYWORDS
from app.services.alert_service import get_alert_service
from app.config import GEMINI_API_KEY, AI_MODEL


class ConversationSession:
    """Represents a single conversation session with state."""
    
    def __init__(self, session_id: str):
        self.session_id = session_id
        self.created_at = datetime.now()
        self.messages: List[Dict] = []
        self.context: Dict[str, Any] = {
            'emergency_active': False,
            'emergency_type': None,
            'severity': 'normal',
            'user_responses': {},
            'alert_sent': False,
            'critical_questions_asked': [],
            'breathing_status': None,
            'consciousness_status': None
        }
    
    def add_message(self, role: str, content: str, metadata: Optional[Dict] = None):
        """Add a message to conversation history."""
        message = {
            'role': role,
            'content': content,
            'timestamp': datetime.now().isoformat(),
            'metadata': metadata or {}
        }
        self.messages.append(message)
    
    def get_recent_context(self, limit: int = 5) -> List[Dict]:
        """Get recent conversation for context."""
        return self.messages[-limit:] if len(self.messages) > limit else self.messages
    
    def update_context(self, key: str, value: Any):
        """Update conversation context."""
        self.context[key] = value


class EmergencyDetector:
    """Intelligent emergency detection from user input."""
    
    # Critical emergency patterns
    CRITICAL_PATTERNS = {
        'not_breathing': [
            'not breathing', "isn't breathing", 'no breathing', 'stopped breathing',
            'cant breathe', "can't breathe", 'difficulty breathing', 'gasping'
        ],
        'unconscious': [
            'unconscious', 'passed out', 'fainted', 'not responding', 
            'unresponsive', 'collapsed', 'not waking up'
        ],
        'severe_bleeding': [
            'bleeding heavily', 'blood everywhere', 'severe bleeding', 
            'bleeding out', 'gushing blood', 'arterial bleeding'
        ],
        'heart_attack': [
            'heart attack', 'chest pain', 'crushing pain', 'heart hurts',
            'pain in chest', 'left arm pain'
        ],
        'stroke': [
            'stroke', 'face drooping', 'slurred speech', 'arm weakness',
            'sudden numbness', 'confusion', 'can\'t speak'
        ],
        'choking': [
            'choking', 'can\'t breathe', 'something stuck', 'throat blocked'
        ],
        'seizure': [
            'seizure', 'convulsing', 'shaking uncontrollably', 'having a fit'
        ],
        'severe_injury': [
            'broken bone', 'head injury', 'severe pain', 'injured badly'
        ]
    }
    
    # Help trigger words
    HELP_TRIGGERS = [
        'help me', 'emergency', 'save me', 'need help', 'call help',
        '911', 'ambulance', 'urgent'
    ]
    
    @classmethod
    def detect(cls, text: str) -> Dict[str, Any]:
        """
        Detect emergency from user input.
        
        Returns:
            Dict with emergency_detected, type, severity, confidence
        """
        text_lower = text.lower()
        
        # Check for critical patterns
        for emergency_type, patterns in cls.CRITICAL_PATTERNS.items():
            for pattern in patterns:
                if pattern in text_lower:
                    # Calculate severity
                    severity = cls._calculate_severity(emergency_type, text_lower)
                    
                    return {
                        'emergency_detected': True,
                        'type': emergency_type,
                        'severity': severity,
                        'confidence': 0.9,
                        'requires_immediate_action': severity == 'critical',
                        'auto_alert_recommended': severity == 'critical'
                    }
        
        # Check for general help triggers
        for trigger in cls.HELP_TRIGGERS:
            if trigger in text_lower:
                return {
                    'emergency_detected': True,
                    'type': 'general_emergency',
                    'severity': 'moderate',
                    'confidence': 0.7,
                    'requires_immediate_action': False,
                    'auto_alert_recommended': False
                }
        
        return {
            'emergency_detected': False,
            'type': None,
            'severity': 'normal',
            'confidence': 1.0,
            'requires_immediate_action': False,
            'auto_alert_recommended': False
        }
    
    @classmethod
    def _calculate_severity(cls, emergency_type: str, text: str) -> str:
        """Calculate emergency severity."""
        critical_types = ['not_breathing', 'unconscious', 'severe_bleeding', 'heart_attack', 'stroke', 'choking']
        
        if emergency_type in critical_types:
            return 'critical'
        elif emergency_type == 'seizure':
            return 'urgent'
        else:
            return 'moderate'


class ConversationService:
    """
    Unified conversation service - the brain of the assistant.
    
    Manages:
    - Conversation state and context
    - Emergency detection and handling
    - Dynamic response generation
    - Alert triggering
    """
    
    def __init__(self):
        self.sessions: Dict[str, ConversationSession] = {}
        self.ai_service = get_ai_service(GEMINI_API_KEY, AI_MODEL)
        self.alert_service = get_alert_service()
        print("✓ Conversation Service initialized")
    
    def create_session(self) -> str:
        """Create a new conversation session."""
        session_id = str(uuid.uuid4())
        self.sessions[session_id] = ConversationSession(session_id)
        return session_id
    
    def get_session(self, session_id: str) -> Optional[ConversationSession]:
        """Get existing session."""
        return self.sessions.get(session_id)
    
    async def process_message(
        self,
        session_id: str,
        user_message: str,
        user_profile: Optional[Dict] = None,
        user_location: Optional[Dict] = None
    ) -> Dict:
        """
        Process user message and generate intelligent response.
        
        This is the core method that:
        1. Detects emergencies
        2. Maintains context
        3. Generates adaptive responses
        4. Triggers alerts if needed
        5. Asks follow-up questions
        """
        # Get or create session
        session = self.get_session(session_id)
        if not session:
            session_id = self.create_session()
            session = self.get_session(session_id)
        
        # Add user message to history
        session.add_message('user', user_message)
        
        # Detect emergency
        emergency_info = EmergencyDetector.detect(user_message)
        
        # Handle emergency detection
        if emergency_info['emergency_detected'] and not session.context['emergency_active']:
            session.update_context('emergency_active', True)
            session.update_context('emergency_type', emergency_info['type'])
            session.update_context('severity', emergency_info['severity'])
            
            print(f"🚨 Emergency detected: {emergency_info['type']} (severity: {emergency_info['severity']})")
        
        # Build context for AI
        conversation_context = {
            'session_history': session.get_recent_context(),
            'emergency_context': session.context if session.context['emergency_active'] else None,
            'user_profile': user_profile
        }
        
        # Generate AI response
        ai_response = await self._generate_response(
            user_message,
            conversation_context,
            emergency_info
        )
        
        # Add AI response to history
        session.add_message('assistant', ai_response['message'], {
            'emergency_info': emergency_info,
            'requires_action': ai_response.get('requires_action', False)
        })
        
        # Auto-trigger alert for critical emergencies
        alert_triggered = False
        if emergency_info['auto_alert_recommended'] and not session.context['alert_sent']:
            if user_profile and user_profile.get('auto_alert_enabled'):
                alert_result = await self._trigger_auto_alert(
                    emergency_info,
                    user_profile,
                    user_location
                )
                alert_triggered = alert_result.get('success', False)
                if alert_triggered:
                    session.update_context('alert_sent', True)
        
        # Build response
        return {
            'session_id': session_id,
            'message': ai_response['message'],
            'emergency_detected': emergency_info['emergency_detected'],
            'emergency_type': emergency_info.get('type'),
            'severity': emergency_info.get('severity'),
            'alert_triggered': alert_triggered,
            'requires_action': ai_response.get('requires_action', False),
            'next_question': ai_response.get('next_question'),
            'instructions': ai_response.get('instructions', []),
            'context': session.context
        }
    
    async def _generate_response(
        self,
        user_message: str,
        conversation_context: Dict,
        emergency_info: Dict
    ) -> Dict:
        """Generate intelligent, context-aware response."""
        
        # If emergency, use structured emergency response
        if emergency_info['emergency_detected']:
            return self._generate_emergency_response(
                user_message,
                conversation_context,
                emergency_info
            )
        
        # Normal conversation - use AI
        try:
            # Build enhanced prompt for conversational assistant
            prompt = self._build_conversational_prompt(user_message, conversation_context)
            ai_result = self.ai_service.generate_response(prompt, str(conversation_context))
            
            return {
                'message': ai_result.get('response', "I'm here to help. How can I assist you?"),
                'requires_action': False,
                'mode': 'ai'
            }
        
        except Exception as e:
            print(f"⚠ AI failed: {e}")
            # Friendly fallback
            return {
                'message': "I'm having a bit of trouble connecting right now. Could you tell me more about what you need help with?",
                'requires_action': False,
                'mode': 'fallback'
            }
    
    def _generate_emergency_response(
        self,
        user_message: str,
        conversation_context: Dict,
        emergency_info: Dict
    ) -> Dict:
        """Generate emergency-specific response with step-by-step guidance."""
        
        emergency_type = emergency_info['type']
        session_context = conversation_context.get('emergency_context', {})
        
        # Critical emergency responses
        if emergency_type == 'not_breathing':
            return {
                'message': "Check if their chest is moving. Is the person breathing?",
                'requires_action': True,
                'next_question': "breathing_check",
                'instructions': [
                    "Look at their chest",
                    "Listen for breathing sounds",
                    "Feel for breath on your cheek"
                ]
            }
        
        elif emergency_type == 'unconscious':
            return {
                'message': "Check their breathing immediately. Is their chest moving? Are they breathing?",
                'requires_action': True,
                'next_question': "breathing_check",
                'instructions': [
                    "Gently shake their shoulders",
                    "Call their name loudly",
                    "Check if chest is rising"
                ]
            }
        
        elif emergency_type == 'severe_bleeding':
            return {
                'message': "Apply direct pressure to the wound immediately. Use a clean cloth or your hand. Press hard and don't let go.",
                'requires_action': True,
                'next_question': "pressure_applied",
                'instructions': [
                    "Find a clean cloth, towel, or shirt",
                    "Place it directly on the wound",
                    "Press down firmly with both hands",
                    "Keep pressing - don't lift to check"
                ]
            }
        
        elif emergency_type == 'heart_attack':
            return {
                'message': "Call 911 immediately. Have them sit down and rest. If they have aspirin, give them one to chew. Is the person conscious and can they speak?",
                'requires_action': True,
                'next_question': "consciousness_check",
                'instructions': [
                    "Call 911 now",
                    "Help them sit or lie down",
                    "Give aspirin if available (chew, don't swallow)",
                    "Loosen tight clothing"
                ]
            }
        
        elif emergency_type == 'choking':
            return {
                'message': "Can they cough or make any sounds? If they can't breathe or speak, start the Heimlich maneuver immediately.",
                'requires_action': True,
                'next_question': "choking_severity",
                'instructions': [
                    "Stand behind them",
                    "Make a fist above their belly button",
                    "Grab your fist with your other hand",
                    "Give quick upward thrusts"
                ]
            }
        
        # General emergency
        return {
            'message': "I'm here to help. Can you describe what's happening?",
            'requires_action': False,
            'next_question': "situation_details"
        }
    
    def _build_conversational_prompt(self, user_message: str, context: Dict) -> str:
        """Build prompt for conversational AI."""
        
        base_prompt = """You are a helpful, calm, and concise voice assistant. 

Key behaviors:
- Give SHORT, actionable responses (2-3 sentences max)
- Be conversational and natural
- Ask follow-up questions when needed
- Never repeat yourself
- No long paragraphs
- Sound like someone on a phone call

"""
        
        # Add conversation history if available
        if context.get('session_history'):
            recent = context['session_history'][-3:]
            history_text = "\n".join([
                f"{'User' if m['role'] == 'user' else 'Assistant'}: {m['content']}"
                for m in recent
            ])
            base_prompt += f"\nRecent conversation:\n{history_text}\n\n"
        
        base_prompt += f"User: {user_message}\n\nAssistant:"
        
        return base_prompt
    
    async def _trigger_auto_alert(
        self,
        emergency_info: Dict,
        user_profile: Dict,
        user_location: Optional[Dict]
    ) -> Dict:
        """Trigger automatic emergency alert."""
        
        try:
            result = self.alert_service.auto_trigger(
                emergency_type=emergency_info['type'],
                emergency_state={'severity': emergency_info['severity']},
                user_location=user_location,
                user_name=user_profile.get('name'),
                emergency_contacts=[
                    {
                        'name': c.get('name'),
                        'phone': c.get('phone'),
                        'relationship': c.get('relationship')
                    }
                    for c in user_profile.get('emergency_contacts', [])
                ],
                auto_alert_enabled=True
            )
            
            return result if result else {'success': False}
        
        except Exception as e:
            print(f"❌ Auto-alert failed: {e}")
            return {'success': False, 'error': str(e)}


# Singleton instance
_conversation_service: Optional[ConversationService] = None


def get_conversation_service() -> ConversationService:
    """Get or create conversation service singleton."""
    global _conversation_service
    if _conversation_service is None:
        _conversation_service = ConversationService()
    return _conversation_service
