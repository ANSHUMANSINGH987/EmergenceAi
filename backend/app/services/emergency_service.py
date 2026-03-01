"""Service layer for emergency-related operations."""
import json
from typing import Dict, Optional
from pathlib import Path


class EmergencyService:
    """Handles emergency classification and protocol retrieval."""
    
    def __init__(self, protocols_path: Path):
        """Initialize with path to emergency protocols JSON."""
        self.protocols_path = protocols_path
        self.protocols: Dict = {}
        self._load_protocols()
    
    def _load_protocols(self) -> None:
        """Load emergency protocols from JSON file."""
        try:
            with open(self.protocols_path, 'r', encoding='utf-8') as f:
                self.protocols = json.load(f)
        except Exception as e:
            print(f"Error loading emergency protocols: {e}")
            self.protocols = {}
    
    def classify_emergency(self, text: str) -> Dict:
        """
        Classify emergency type based on keywords.
        Returns deterministic results - no randomness.
        
        Args:
            text: User's description of the emergency
            
        Returns:
            Dict with type, steps, calming_message, and is_emergency flag
        """
        text_lower = text.lower()
        
        # Check each emergency protocol for keyword matches
        for protocol_name, protocol_data in self.protocols.items():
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
        if 'general' in self.protocols:
            return {
                'type': 'general',
                'steps': self.protocols['general']['steps'],
                'calming_message': self.protocols['general'].get('calming_message'),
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
    
    def get_protocol(self, protocol_name: str) -> Optional[Dict]:
        """Get specific protocol by name."""
        return self.protocols.get(protocol_name)
    
    def get_all_protocols(self) -> Dict:
        """Get all available protocols."""
        return self.protocols


# Singleton instance
_emergency_service: Optional[EmergencyService] = None


def get_emergency_service(protocols_path: Path) -> EmergencyService:
    """Get or create emergency service singleton."""
    global _emergency_service
    if _emergency_service is None:
        _emergency_service = EmergencyService(protocols_path)
    return _emergency_service
