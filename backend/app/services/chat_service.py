"""Service layer for AI chat operations - Hybrid AI System."""
import json
from typing import Dict, Optional
from pathlib import Path
from .ai_service import AIService


class ChatService:
    """
    Hybrid AI Chat Service.
    
    Modes:
    1. AI Mode (default): Uses Gemini API for intelligent, contextual responses
    2. Fallback Mode: Uses predefined responses when AI unavailable
    """
    
    def __init__(self, responses_path: Path, ai_service: Optional[AIService] = None):
        """Initialize with path to daily help responses JSON and optional AI service."""
        self.responses_path = responses_path
        self.responses: Dict = {}
        self.ai_service = ai_service
        self._load_responses()
    
    def _load_responses(self) -> None:
        """Load daily help responses from JSON file (used as fallback)."""
        try:
            with open(self.responses_path, 'r', encoding='utf-8') as f:
                self.responses = json.load(f)
        except Exception as e:
            print(f"Error loading daily help responses: {e}")
            self.responses = {}
    
    def classify_topic(self, query: str) -> str:
        """
        Classify the user's query into a help topic.
        Used for fallback mode or context.
        
        Args:
            query: User's question or concern
            
        Returns:
            Topic name (e.g., 'headache', 'stress', 'general_help')
        """
        query_lower = query.lower()
        
        # Check each topic for keyword matches
        for topic_name, topic_data in self.responses.items():
            keywords = topic_data.get('keywords', [])
            for keyword in keywords:
                if keyword in query_lower:
                    return topic_name
        
        # Default to general_help if no match
        return 'general_help'
    
    def get_response(self, query: str) -> Dict:
        """
        Get response for user's query using hybrid approach.
        
        Priority:
        1. Try AI service (Gemini) for intelligent response
        2. Fall back to predefined responses if AI unavailable
        
        Args:
            query: User's question or concern
            
        Returns:
            Dict with response, steps, warning, and topic
        """
        # Try AI mode first - let Gemini handle all queries intelligently, including emergencies
        if self.ai_service and self.ai_service.is_available():
            try:
                # Get topic for context
                topic = self.classify_topic(query)
                context = f"User seems to be asking about: {topic}"
                
                # Generate AI response
                ai_response = self.ai_service.generate_response(query, context)
                
                return {
                    'response': ai_response['response'],
                    'steps': ai_response.get('steps'),
                    'warning': ai_response.get('warning'),
                    'topic': topic,
                    'ai_powered': True
                }
                
            except Exception as e:
                print(f"AI service error, falling back: {e}")
                # Fall through to fallback mode
        
        # Fallback to predefined responses
        return self._get_fallback_response(query)
    
    def _get_fallback_response(self, query: str) -> Dict:
        """
        Get predefined response when AI is unavailable.
        
        Args:
            query: User's question
            
        Returns:
            Dict with response, steps, warning, and topic
        """
        topic = self.classify_topic(query)
        topic_data = self.responses.get(topic, self.responses.get('general_help', {}))
        
        # Add supportive prefix to explanation
        explanation = topic_data.get('explanation', "I'm here to help. Could you tell me more?")
        if not explanation.startswith(("I'm here", "You're doing", "I understand")):
            explanation = f"I'm here with you. {explanation}"
        
        return {
            'response': explanation,
            'steps': topic_data.get('steps'),
            'warning': topic_data.get('warning'),
            'topic': topic,
            'ai_powered': False
        }
    
    def get_topic_info(self, topic_name: str) -> Optional[Dict]:
        """Get specific topic information by name."""
        return self.responses.get(topic_name)


# Singleton instance
_chat_service: Optional[ChatService] = None


def get_chat_service(responses_path: Path, ai_service: Optional[AIService] = None) -> ChatService:
    """Get or create chat service singleton."""
    global _chat_service
    if _chat_service is None:
        _chat_service = ChatService(responses_path, ai_service)
    return _chat_service
