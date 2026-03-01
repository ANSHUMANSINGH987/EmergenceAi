"""
Emergency keyword definitions for offline classification.
Pure Python - no external dependencies or file I/O required.
"""
from typing import Dict, List


# Keyword definitions with priority weights
# Higher priority = more specific/urgent match
EMERGENCY_KEYWORDS: Dict[str, Dict[str, any]] = {
    'fainting': {
        'priority': 8,
        'keywords': [
            'faint', 'fainted', 'fainting',
            'unconscious', 'passed out', 
            'collapse', 'collapsed', 'collapsing',
            'unresponsive', 'not responding'
        ]
    },
    
    'bleeding': {
        'priority': 9,
        'keywords': [
            'bleeding', 'blood', 'hemorrhage', 'hemorrhaging',
            'cut', 'wound', 'gash', 'laceration',
            'puncture', 'stabbed', 'stabbing'
        ]
    },
    
    'choking': {
        'priority': 10,  # Highest priority - immediate life threat
        'keywords': [
            'choking', 'choke', 'choked',
            'can\'t breathe', 'cannot breathe', 'can not breathe',
            'swallowed wrong', 'something stuck',
            'throat blocked', 'airway blocked'
        ]
    },
    
    'chest_pain': {
        'priority': 10,  # Highest priority - potential heart attack
        'keywords': [
            'chest pain', 'chest hurts', 'chest pressure',
            'heart attack', 'heart pain', 'cardiac',
            'crushing chest', 'tight chest',
            'pain in chest', 'pain radiating',
            'left arm pain', 'jaw pain'
        ]
    },
    
    'seizure': {
        'priority': 9,
        'keywords': [
            'seizure', 'seizing', 'having a seizure',
            'convulsion', 'convulsing',
            'shaking uncontrollably', 'jerking',
            'epilepsy', 'epileptic'
        ]
    },
    
    'fire': {
        'priority': 10,  # Highest priority - immediate danger
        'keywords': [
            'fire', 'burning', 'flames', 'smoke',
            'burn', 'burned', 'burns',
            'building fire', 'house fire',
            'on fire', 'caught fire'
        ]
    },
    
    'allergic_reaction': {
        'priority': 10,  # Highest priority - anaphylaxis risk
        'keywords': [
            'allergic', 'allergy', 'allergic reaction',
            'anaphylaxis', 'anaphylactic',
            'swelling', 'throat swelling', 'face swelling',
            'hives', 'rash spreading',
            'epipen', 'epinephrine',
            'difficulty breathing', 'trouble breathing'
        ]
    },
    
    'poisoning': {
        'priority': 9,
        'keywords': [
            'poison', 'poisoned', 'poisoning',
            'overdose', 'ingested', 'swallowed',
            'toxic', 'toxin',
            'pills', 'medication overdose',
            'chemical exposure', 'ate something'
        ]
    },
    
    'breathing': {
        'priority': 10,  # Respiratory distress
        'keywords': [
            'can\'t breathe', 'cannot breathe',
            'difficulty breathing', 'trouble breathing',
            'shortness of breath', 'gasping',
            'wheezing', 'respiratory',
            'suffocating', 'asthma attack'
        ]
    },
    
    'general': {
        'priority': 1,  # Lowest priority - catch-all
        'keywords': [
            'help', 'emergency', 'urgent',
            'scared', 'panic', 'worried',
            'hurt', 'pain', 'need help'
        ]
    }
}


def get_all_keywords() -> Dict[str, List[str]]:
    """
    Get all keywords organized by emergency type.
    
    Returns:
        Dict mapping emergency_type to list of keywords
    """
    return {
        etype: data['keywords']
        for etype, data in EMERGENCY_KEYWORDS.items()
    }


def get_keyword_priorities() -> Dict[str, int]:
    """
    Get priority scores for each emergency type.
    
    Returns:
        Dict mapping emergency_type to priority score
    """
    return {
        etype: data['priority']
        for etype, data in EMERGENCY_KEYWORDS.items()
    }


def get_high_priority_types() -> List[str]:
    """
    Get list of emergency types requiring immediate action.
    
    Returns:
        List of emergency type names with priority >= 9
    """
    return [
        etype for etype, data in EMERGENCY_KEYWORDS.items()
        if data['priority'] >= 9
    ]
