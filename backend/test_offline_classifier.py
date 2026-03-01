"""
Test script for offline emergency classifier.
Verifies keyword-based classification accuracy and reliability.
"""
from app.services.offline_emergency_classifier import get_classifier


def test_classifier():
    """Test offline classifier with various emergency scenarios."""
    
    classifier = get_classifier()
    
    test_cases = [
        # (input_text, expected_type, description)
        ("Someone fainted and is not breathing", "fainting", "Fainting scenario"),
        ("Person collapsed unconscious", "fainting", "Collapse scenario"),
        ("Heavy bleeding from cut", "bleeding", "Bleeding scenario"),
        ("Blood won't stop", "bleeding", "Severe bleeding"),
        ("Can't breathe choking on food", "choking", "Choking scenario"),
        ("Something stuck in throat", "choking", "Airway obstruction"),
        ("Chest pain radiating to left arm", "chest_pain", "Heart attack symptoms"),
        ("Crushing chest pressure", "chest_pain", "Cardiac emergency"),
        ("Having a seizure", "seizure", "Seizure scenario"),
        ("Convulsing and shaking", "seizure", "Convulsion"),
        ("House on fire", "fire", "Fire emergency"),
        ("Smoke everywhere", "fire", "Smoke detected"),
        ("Severe allergic reaction", "allergic_reaction", "Allergy emergency"),
        ("Throat swelling after eating peanuts", "allergic_reaction", "Anaphylaxis"),
        ("Swallowed poison", "poisoning", "Poisoning scenario"),
        ("Child ate pills", "poisoning", "Medication overdose"),
        ("Need help", "general", "General help"),
        ("Emergency", "general", "Generic emergency"),
    ]
    
    print("\n" + "="*80)
    print("OFFLINE EMERGENCY CLASSIFIER TEST")
    print("="*80)
    
    passed = 0
    failed = 0
    
    for text, expected, description in test_cases:
        # Test basic classification
        result = classifier.classify(text)
        
        # Test with confidence
        result_conf, confidence = classifier.classify_with_confidence(text)
        
        # Check if correct
        match = "✓" if result == expected else "✗"
        status = "PASS" if result == expected else "FAIL"
        
        if result == expected:
            passed += 1
        else:
            failed += 1
        
        print(f"\n{match} {status}: {description}")
        print(f"   Input: '{text}'")
        print(f"   Expected: {expected}")
        print(f"   Got: {result} (confidence: {confidence:.2f})")
        
        # Show if critical
        is_critical = classifier.is_critical(result)
        if is_critical:
            print(f"   ⚠️  CRITICAL PRIORITY")
    
    print("\n" + "="*80)
    print(f"RESULTS: {passed} passed, {failed} failed ({passed}/{len(test_cases)})")
    print(f"Accuracy: {100*passed/len(test_cases):.1f}%")
    print("="*80 + "\n")
    
    # Test multiple matches
    print("\nTesting multiple match detection:")
    text = "Person fainted, bleeding from head"
    matches = classifier.get_multiple_matches(text, top_n=3)
    print(f"Input: '{text}'")
    print("Top 3 matches:")
    for i, (etype, score) in enumerate(matches, 1):
        print(f"  {i}. {etype} (score: {score:.2f})")
    
    return passed == len(test_cases)


if __name__ == "__main__":
    success = test_classifier()
    exit(0 if success else 1)
