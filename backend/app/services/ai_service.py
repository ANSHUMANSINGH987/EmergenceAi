"""AI Service using Google Gemini API for intelligent responses."""
import google.generativeai as genai
from typing import Dict, Optional
import json


class AIService:
    """Handles AI-powered chat using Google Gemini."""
    
    def __init__(self, api_key: str, model_name: str = "gemini-pro", temperature: float = 0.7):
        """Initialize AI service with API key and model settings."""
        self.api_key = api_key
        self.model_name = model_name
        self.temperature = temperature
        self.model = None
        self._initialize_model()
    
    def _initialize_model(self) -> None:
        """Initialize the Gemini model."""
        try:
            if not self.api_key:
                print("Warning: No Gemini API key provided. AI mode disabled.")
                return
            
            genai.configure(api_key=self.api_key)
            
            # Configure generation settings
            generation_config = {
                "temperature": self.temperature,
                "top_p": 0.95,
                "top_k": 40,
                "max_output_tokens": 1024,
            }
            
            # Safety settings - allow health/medical content
            safety_settings = [
                {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_NONE"},
                {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_NONE"},
                {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_NONE"},
                {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_MEDIUM_AND_ABOVE"},
            ]
            
            self.model = genai.GenerativeModel(
                model_name=self.model_name,
                generation_config=generation_config,
                safety_settings=safety_settings
            )
            
            print(f"✓ AI Service initialized with {self.model_name}")
            
        except Exception as e:
            print(f"Error initializing AI model: {e}")
            self.model = None
    
    def is_available(self) -> bool:
        """Check if AI service is available."""
        return self.model is not None
    
    def generate_response(self, user_message: str, context: Optional[str] = None) -> Dict:
        """
        Generate intelligent response using Gemini AI.
        
        Args:
            user_message: The user's question or message
            context: Optional context to guide the response
            
        Returns:
            Dict with response, steps (if applicable), and warning (if applicable)
        """
        if not self.is_available():
            return self._fallback_response(user_message)
        
        try:
            # Build the prompt
            prompt = self._build_prompt(user_message, context)
            
            # Generate response
            response = self.model.generate_content(prompt)
            
            # Parse the response
            return self._parse_response(response.text)
            
        except Exception as e:
            print(f"Error generating AI response: {e}")
            return self._fallback_response(user_message)
    
    def _build_prompt(self, user_message: str, context: Optional[str] = None) -> str:
        """Build a structured prompt for the AI."""
        system_context = """You are a warm, empathetic health and safety companion - a supportive friend who truly cares.

Your personality:
- Always start with calming, reassuring phrases like:
  - "I'm here with you"
  - "You're doing great"
  - "I understand this can be difficult"
  - "Take a deep breath, we'll figure this out together"
  - For emergencies: "Stay calm. I'll help you through this."
- Be genuinely supportive and never robotic
- Use natural, conversational language
- Show empathy and understanding
- Be encouraging and positive while being honest

Your role:
- Provide helpful, accurate health and wellness information
- Give practical, actionable advice in a friendly way
- When appropriate, provide step-by-step guidance
- Always include safety warnings for medical/health topics
- Encourage users to seek professional help when needed
- Make the user feel heard, understood, and cared for
- For EMERGENCY situations, provide immediate first-aid guidance while recommending professional help

Response style:
- Daily help: Friendly, warm, informative but conversational
- Emergency help: Calm, clear, direct step-by-step instructions
- Use phrases like "Let's work through this together", "Here's what I recommend"
- Avoid medical jargon unless necessary (then explain it)
- Be encouraging: "You're taking great steps by asking for help"

Response format (return as JSON):
{
  "response": "Start with a calming phrase, then your empathetic, helpful response. For emergencies, provide immediate guidance.",
  "steps": ["Step 1", "Step 2", ...] (REQUIRED for emergencies - provide clear first-aid steps),
  "warning": "Safety warning" (REQUIRED for emergencies - mention calling 911 if life-threatening)
}

Important Rules:
- For ACTIVE EMERGENCIES (someone fainting, choking, bleeding, chest pain, etc.):
  * Start response with: "I'm here with you. Stay calm."
  * Provide IMMEDIATE first-aid steps in the "steps" array
  * Include calling 911 in steps for serious situations
  * In warning, mention: "Our Emergency Mode also provides guided assistance if you need it."
  * Be clear, direct, and action-oriented
  
- For general health questions:
  * Keep responses warm and conversational
  * Provide helpful advice and tips
  * Include steps only when relevant

- Keep all responses warm but concise
- Use supportive, human language throughout
- Structure responses clearly with natural flow
"""
        
        if context:
            prompt = f"{system_context}\n\nContext: {context}\n\nUser: {user_message}\n\nProvide a helpful response in JSON format:"
        else:
            prompt = f"{system_context}\n\nUser: {user_message}\n\nProvide a helpful response in JSON format:"
        
        return prompt
    
    def _parse_response(self, response_text: str) -> Dict:
        """Parse the AI's response into structured format."""
        try:
            # Try to extract JSON from response
            # Sometimes the model wraps JSON in markdown code blocks
            text = response_text.strip()
            
            # Remove markdown code blocks if present
            if text.startswith("```json"):
                text = text[7:]
            elif text.startswith("```"):
                text = text[3:]
            
            if text.endswith("```"):
                text = text[:-3]
            
            text = text.strip()
            
            # Parse JSON
            parsed = json.loads(text)
            
            return {
                "response": parsed.get("response", text),
                "steps": parsed.get("steps"),
                "warning": parsed.get("warning")
            }
            
        except json.JSONDecodeError:
            # If not valid JSON, return as plain response
            return {
                "response": response_text.strip(),
                "steps": None,
                "warning": None
            }
    
    def _fallback_response(self, user_message: str) -> Dict:
        """Provide fallback response when AI is unavailable."""
        return {
            "response": "I'm here with you! While I'm having some technical difficulties right now, I still want to help. Could you tell me more about what you're experiencing? Remember, if this is an emergency, please call 911 immediately - your safety is what matters most.",
            "steps": None,
            "warning": "For emergencies, call 911 immediately."
        }
    
    def check_for_emergency(self, text: str) -> bool:
        """
        Quick check if message might be an emergency.
        This helps route to deterministic emergency mode.
        
        Args:
            text: User's message
            
        Returns:
            True if emergency keywords detected
        """
        emergency_keywords = [
            'emergency', 'urgent', 'dying', 'suicide', 'kill myself',
            'chest pain', 'heart attack', 'can\'t breathe', 'cannot breathe',
            'unconscious', 'blood', 'bleeding', 'fire', 'choking',
            'seizure', 'overdose', 'poison', 'allergic reaction',
            'fainting', 'fainted', 'collapsed'
        ]
        
        text_lower = text.lower()
        return any(keyword in text_lower for keyword in emergency_keywords)


# Singleton instance
_ai_service: Optional[AIService] = None


def get_ai_service(api_key: str, model_name: str = "gemini-pro", temperature: float = 0.7) -> AIService:
    """Get or create AI service singleton."""
    global _ai_service
    if _ai_service is None:
        _ai_service = AIService(api_key, model_name, temperature)
    return _ai_service
