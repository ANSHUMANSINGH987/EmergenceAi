"""
State-based adaptive emergency service with decision tree logic.
TRUE OFFLINE ENGINE - No external APIs, no file I/O required.
"""
import uuid
from typing import Dict, Optional, List, Any
from pathlib import Path
from .decision_trees import DECISION_TREES
from .offline_emergency_classifier import get_classifier


class AdaptiveEmergencyService:
    """
    Adaptive emergency service using decision trees.
    Maintains session state and provides dynamic guidance based on answers.
    
    TRUE OFFLINE MODE:
    - Keyword-based classification (no AI)
    - Decision tree logic (deterministic)
    - No external API calls
    - No randomness
    - Fast execution
    """
    
    def __init__(self, protocols_path: Optional[Path] = None):
        """
        Initialize offline emergency service.
        
        Args:
            protocols_path: Optional (kept for backward compatibility, not used)
        """
        self.sessions: Dict[str, Dict] = {}  # In-memory session storage
        self.classifier = get_classifier()  # Offline keyword classifier
        
        print("✓ Offline Emergency Engine initialized")
        print("  • Keyword-based classification")
        print("  • Decision tree logic")
        print("  • Zero external dependencies")
    
    def classify_emergency_type(self, text: str) -> str:
        """
        Classify emergency type using offline keyword matching.
        
        OFFLINE: Uses priority-scored keyword matching.
        No external APIs required.
        
        Args:
            text: User's description of emergency
            
        Returns:
            Emergency type string (e.g., 'choking', 'bleeding')
        """
        return self.classifier.classify(text)
    
    def start_emergency_session(self, text: str) -> Dict[str, Any]:
        """
        Start new emergency session and return initial state.
        
        Args:
            text: Emergency description
            
        Returns:
            Dict with session_id, emergency_type, initial_action, first_question
        """
        # Classify emergency
        emergency_type = self.classify_emergency_type(text)
        
        # Get decision tree
        tree = DECISION_TREES.get(emergency_type, DECISION_TREES['general'])
        
        # Create session
        session_id = str(uuid.uuid4())
        self.sessions[session_id] = {
            'session_id': session_id,
            'emergency_type': emergency_type,
            'answers': [],
            'current_question_id': None,
            'is_complete': False,
            'critical_alert': False
        }
        
        # Get first question
        first_question = tree['questions'][0] if tree['questions'] else None
        
        if first_question:
            self.sessions[session_id]['current_question_id'] = first_question['id']
            
            return {
                'session_id': session_id,
                'emergency_type': emergency_type,
                'initial_action': tree['initial_action'],
                'first_question': first_question['question'],
                'question_id': first_question['id'],
                'critical': False
            }
        else:
            # No questions, just initial action
            self.sessions[session_id]['is_complete'] = True
            return {
                'session_id': session_id,
                'emergency_type': emergency_type,
                'initial_action': tree['initial_action'],
                'first_question': None,
                'question_id': None,
                'critical': False
            }
    
    def answer_question(
        self, 
        session_id: str, 
        question_id: str, 
        answer: bool
    ) -> Dict[str, Any]:
        """
        Process answer and return next instruction/question.
        
        Args:
            session_id: Session identifier
            question_id: Current question ID
            answer: True for yes, False for no
            
        Returns:
            Dict with instruction, next_question, is_complete, critical
        """
        session = self.sessions.get(session_id)
        if not session:
            raise ValueError(f"Session {session_id} not found")
        
        emergency_type = session['emergency_type']
        tree = DECISION_TREES.get(emergency_type, DECISION_TREES['general'])
        
        # Find current question in tree
        current_q = None
        for q in tree['questions']:
            if q['id'] == question_id:
                current_q = q
                break
        
        if not current_q:
            raise ValueError(f"Question {question_id} not found in {emergency_type} tree")
        
        # Record answer
        session['answers'].append({
            'question_id': question_id,
            'question': current_q['question'],
            'answer': answer
        })
        
        # Get action based on answer
        action = current_q['yes_action'] if answer else current_q['no_action']
        instruction = action['instruction']
        is_terminal = action.get('terminal', False)
        is_critical = action.get('critical', False)
        
        if is_critical:
            session['critical_alert'] = True
        
        if is_terminal:
            session['is_complete'] = True
            session['current_question_id'] = None
            return {
                'instruction': instruction,
                'next_question': None,
                'next_question_id': None,
                'is_complete': True,
                'critical': is_critical
            }
        
        # Get next question
        next_question_id = action.get('next_question')
        if next_question_id:
            next_q = None
            for q in tree['questions']:
                if q['id'] == next_question_id:
                    next_q = q
                    break
            
            if next_q:
                session['current_question_id'] = next_q['id']
                return {
                    'instruction': instruction,
                    'next_question': next_q['question'],
                    'next_question_id': next_q['id'],
                    'is_complete': False,
                    'critical': is_critical
                }
        
        # No next question found, mark complete
        session['is_complete'] = True
        session['current_question_id'] = None
        return {
            'instruction': instruction,
            'next_question': None,
            'next_question_id': None,
            'is_complete': True,
            'critical': is_critical
        }
    
    def get_session(self, session_id: str) -> Optional[Dict]:
        """Get session state."""
        return self.sessions.get(session_id)
    
    def clear_session(self, session_id: str) -> None:
        """Clear/delete a session."""
        if session_id in self.sessions:
            del self.sessions[session_id]
    
    def is_critical_emergency(self, emergency_type: str) -> bool:
        """
        Check if emergency type is critical (requires immediate action).
        
        OFFLINE: Uses pre-defined priority scores.
        
        Args:
            emergency_type: Emergency type to check
            
        Returns:
            True if critical (priority >= 9)
        """
        return self.classifier.is_critical(emergency_type)
    
    def classify_with_confidence(self, text: str) -> tuple[str, float]:
        """
        Classify emergency with confidence score.
        
        OFFLINE: Pure keyword matching with scoring algorithm.
        
        Args:
            text: Emergency description
            
        Returns:
            Tuple of (emergency_type, confidence_score)
        """
        return self.classifier.classify_with_confidence(text)
    
    def get_available_types(self) -> List[str]:
        """
        Get list of all available emergency types.
        
        Returns:
            List of emergency type names
        """
        return list(DECISION_TREES.keys())


# Singleton for backward compatibility with old service
_adaptive_service: Optional[AdaptiveEmergencyService] = None


def get_adaptive_emergency_service(protocols_path: Optional[Path] = None) -> AdaptiveEmergencyService:
    """
    Get or create adaptive emergency service singleton.
    
    Args:
        protocols_path: Optional, kept for backward compatibility
    """
    global _adaptive_service
    if _adaptive_service is None:
        _adaptive_service = AdaptiveEmergencyService(protocols_path)
    return _adaptive_service
