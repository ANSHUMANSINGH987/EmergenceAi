"""
Offline emergency classifier using keyword matching and priority scoring.
No external APIs - 100% deterministic and fast.
"""
from typing import Dict, List, Tuple
from .emergency_keywords import EMERGENCY_KEYWORDS


class OfflineEmergencyClassifier:
    """
    Fast, deterministic emergency type classifier.
    Uses keyword matching with priority-based scoring.
    """
    
    def __init__(self):
        """Initialize classifier with keyword definitions."""
        self.emergency_types = EMERGENCY_KEYWORDS
        self._preprocess_keywords()
    
    def _preprocess_keywords(self) -> None:
        """Preprocess keywords for faster matching."""
        # Create flat list of (keyword, type, priority) for efficient lookup
        self.keyword_map: List[Tuple[str, str, int]] = []
        
        for etype, data in self.emergency_types.items():
            priority = data['priority']
            for keyword in data['keywords']:
                self.keyword_map.append((keyword.lower(), etype, priority))
        
        # Sort by keyword length (descending) for longest-match-first
        self.keyword_map.sort(key=lambda x: len(x[0]), reverse=True)
    
    def classify(self, text: str) -> str:
        """
        Classify emergency type from text description.
        
        Algorithm:
        1. Find all matching keywords in text
        2. Score each emergency type by:
           - Number of matches × priority weight
           - Prefer longer/more specific keywords
        3. Return highest scoring type
        
        Args:
            text: User's emergency description
            
        Returns:
            Emergency type string (e.g., 'choking', 'bleeding')
        """
        if not text or not text.strip():
            return 'general'
        
        text_lower = text.lower()
        
        # Track scores for each emergency type
        scores: Dict[str, float] = {}
        
        # Find all matching keywords
        for keyword, etype, priority in self.keyword_map:
            if keyword in text_lower:
                # Score = priority × keyword_length × match_count
                # Longer keywords = more specific = better match
                match_count = text_lower.count(keyword)
                keyword_specificity = len(keyword) / 10.0  # Normalize
                
                score = priority * (1 + keyword_specificity) * match_count
                
                if etype in scores:
                    scores[etype] += score
                else:
                    scores[etype] = score
        
        # No matches found
        if not scores:
            return 'general'
        
        # Return highest scoring type
        best_type = max(scores.items(), key=lambda x: x[1])
        
        # If score is very low, default to general
        if best_type[1] < 5:
            return 'general'
        
        return best_type[0]
    
    def classify_with_confidence(self, text: str) -> Tuple[str, float]:
        """
        Classify with confidence score.
        
        Args:
            text: Emergency description
            
        Returns:
            Tuple of (emergency_type, confidence_score)
            Confidence is 0.0 to 1.0
        """
        if not text or not text.strip():
            return ('general', 0.5)
        
        text_lower = text.lower()
        scores: Dict[str, float] = {}
        
        # Calculate scores
        for keyword, etype, priority in self.keyword_map:
            if keyword in text_lower:
                match_count = text_lower.count(keyword)
                keyword_specificity = len(keyword) / 10.0
                score = priority * (1 + keyword_specificity) * match_count
                
                if etype in scores:
                    scores[etype] += score
                else:
                    scores[etype] = score
        
        if not scores:
            return ('general', 0.3)
        
        # Get best match
        best_type, best_score = max(scores.items(), key=lambda x: x[1])
        
        # Calculate confidence based on score and gap to second-best
        total_score = sum(scores.values())
        confidence = min(best_score / max(total_score, 1.0), 1.0)
        
        # Boost confidence if score is high
        if best_score >= 20:
            confidence = min(confidence * 1.2, 0.99)
        
        return (best_type, confidence)
    
    def get_multiple_matches(self, text: str, top_n: int = 3) -> List[Tuple[str, float]]:
        """
        Get top N possible emergency types with scores.
        
        Args:
            text: Emergency description
            top_n: Number of top matches to return
            
        Returns:
            List of (emergency_type, score) tuples, sorted by score
        """
        if not text or not text.strip():
            return [('general', 1.0)]
        
        text_lower = text.lower()
        scores: Dict[str, float] = {}
        
        for keyword, etype, priority in self.keyword_map:
            if keyword in text_lower:
                match_count = text_lower.count(keyword)
                keyword_specificity = len(keyword) / 10.0
                score = priority * (1 + keyword_specificity) * match_count
                
                if etype in scores:
                    scores[etype] += score
                else:
                    scores[etype] = score
        
        if not scores:
            return [('general', 1.0)]
        
        # Sort by score and return top N
        sorted_scores = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        return sorted_scores[:top_n]
    
    def is_critical(self, emergency_type: str) -> bool:
        """
        Check if emergency type is critical (high priority).
        
        Args:
            emergency_type: Type returned by classify()
            
        Returns:
            True if critical (priority >= 9)
        """
        if emergency_type not in self.emergency_types:
            return False
        
        return self.emergency_types[emergency_type]['priority'] >= 9
    
    def get_priority(self, emergency_type: str) -> int:
        """
        Get priority score for emergency type.
        
        Args:
            emergency_type: Emergency type name
            
        Returns:
            Priority score (1-10), or 1 if unknown
        """
        if emergency_type not in self.emergency_types:
            return 1
        
        return self.emergency_types[emergency_type]['priority']


# Singleton instance for global use
_classifier_instance = None


def get_classifier() -> OfflineEmergencyClassifier:
    """
    Get singleton classifier instance.
    
    Returns:
        Shared OfflineEmergencyClassifier instance
    """
    global _classifier_instance
    if _classifier_instance is None:
        _classifier_instance = OfflineEmergencyClassifier()
    return _classifier_instance
