"""
Test script for Advanced Emergency Alert System

Run this script to test all alert system features:
- Manual alerts
- Auto-triggered alerts
- Voice trigger detection
- Location sharing
- Cooldown mechanism
"""

import requests
import time
import json

BASE_URL = "http://localhost:8000/api"

def print_response(title, response):
    """Pretty print API response."""
    print(f"\n{'='*60}")
    print(f"TEST: {title}")
    print(f"{'='*60}")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
    print(f"{'='*60}\n")

def test_manual_alert():
    """Test manual alert trigger."""
    payload = {
        "emergency_type": "heart_attack",
        "user_location": {
            "latitude": 37.7749,
            "longitude": -122.4194,
            "accuracy": 10
        }
    }
    
    response = requests.post(f"{BASE_URL}/alert/send", json=payload)
    print_response("Manual Alert", response)
    return response.json()

def test_voice_trigger_positive():
    """Test voice trigger with emergency keywords."""
    payload = {"text": "Help me! I need emergency assistance!"}
    
    response = requests.post(f"{BASE_URL}/alert/check-voice", json=payload)
    print_response("Voice Trigger - Emergency Detected", response)
    return response.json()

def test_voice_trigger_negative():
    """Test voice trigger with normal text."""
    payload = {"text": "How are you doing today?"}
    
    response = requests.post(f"{BASE_URL}/alert/check-voice", json=payload)
    print_response("Voice Trigger - Normal Text", response)
    return response.json()

def test_auto_alert_critical():
    """Test auto-alert for critical emergency."""
    payload = {
        "user_id": "default_user",
        "emergency_type": "unconscious",
        "emergency_state": {
            "breathing": "NO",
            "conscious": False,
            "severity": "critical"
        },
        "user_location": {
            "latitude": 37.7749,
            "longitude": -122.4194
        }
    }
    
    response = requests.post(f"{BASE_URL}/alert/auto", json=payload)
    print_response("Auto-Alert - Critical Emergency", response)
    return response.json()

def test_auto_alert_non_critical():
    """Test auto-alert for non-critical situation."""
    payload = {
        "user_id": "default_user",
        "emergency_type": "stress",
        "emergency_state": {
            "severity": "low"
        },
        "user_location": {
            "latitude": 37.7749,
            "longitude": -122.4194
        }
    }
    
    response = requests.post(f"{BASE_URL}/alert/auto", json=payload)
    print_response("Auto-Alert - Non-Critical", response)
    return response.json()

def test_cooldown():
    """Test alert cooldown mechanism."""
    print("\n" + "="*60)
    print("TEST: Alert Cooldown Mechanism")
    print("="*60)
    
    # First alert
    print("Sending first alert...")
    payload = {
        "emergency_type": "test",
        "user_location": {"latitude": 37.7749, "longitude": -122.4194}
    }
    response1 = requests.post(f"{BASE_URL}/alert/send", json=payload)
    print(f"First alert: {response1.json()['message']}")
    
    # Second alert (should be blocked)
    print("\nSending second alert immediately...")
    response2 = requests.post(f"{BASE_URL}/alert/send", json=payload)
    print(f"Second alert: {response2.json()['message']}")
    
    # Wait for cooldown
    print("\nWaiting 31 seconds for cooldown...")
    time.sleep(31)
    
    # Third alert (should succeed)
    print("Sending third alert after cooldown...")
    response3 = requests.post(f"{BASE_URL}/alert/send", json=payload)
    print(f"Third alert: {response3.json()['message']}")
    
    print("="*60 + "\n")

def test_location_sharing():
    """Test location sharing start/stop."""
    # Start location sharing
    payload = {
        "user_id": "test_user",
        "emergency_type": "heart_attack"
    }
    
    response = requests.post(f"{BASE_URL}/alert/location/start", json=payload)
    print_response("Start Location Sharing", response)
    
    # Wait a bit
    print("Waiting 5 seconds...")
    time.sleep(5)
    
    # Stop location sharing
    response = requests.post(f"{BASE_URL}/alert/location/stop", json=payload)
    print_response("Stop Location Sharing", response)

def run_all_tests():
    """Run all test cases."""
    print("\n" + "="*60)
    print("ADVANCED EMERGENCY ALERT SYSTEM - TEST SUITE")
    print("="*60)
    
    try:
        # Test 1: Voice Triggers
        print("\n>>> Testing Voice Trigger Detection...")
        test_voice_trigger_positive()
        test_voice_trigger_negative()
        
        # Test 2: Manual Alert
        print("\n>>> Testing Manual Alert...")
        test_manual_alert()
        
        # Wait for cooldown
        print("\nWaiting 31 seconds for cooldown before next tests...")
        time.sleep(31)
        
        # Test 3: Auto-Alert
        print("\n>>> Testing Auto-Alert System...")
        test_auto_alert_critical()
        test_auto_alert_non_critical()
        
        # Wait for cooldown
        print("\nWaiting 31 seconds for cooldown...")
        time.sleep(31)
        
        # Test 4: Cooldown
        print("\n>>> Testing Cooldown Mechanism...")
        test_cooldown()
        
        # Test 5: Location Sharing
        print("\n>>> Testing Location Sharing...")
        test_location_sharing()
        
        print("\n" + "="*60)
        print("ALL TESTS COMPLETED!")
        print("="*60)
        
    except requests.exceptions.ConnectionError:
        print("\n❌ ERROR: Cannot connect to backend at", BASE_URL)
        print("Make sure the backend is running:")
        print("  cd backend")
        print("  python run.py")
    except Exception as e:
        print(f"\n❌ ERROR: {e}")

if __name__ == "__main__":
    # Run all tests
    run_all_tests()
    
    # Or run individual tests:
    # test_manual_alert()
    # test_voice_trigger_positive()
    # test_auto_alert_critical()
    # test_cooldown()
    # test_location_sharing()
