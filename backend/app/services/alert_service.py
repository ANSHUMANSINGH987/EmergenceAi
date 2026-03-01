"""
Advanced Emergency Alert Service with Twilio Integration.

Features:
- Real-time SMS alerts via Twilio
- Auto-trigger for critical emergencies
- Voice trigger detection
- Continuous location sharing
- Alert cooldown mechanism
"""

from datetime import datetime, timedelta
from typing import Dict, Optional, List
import time
import asyncio
from app.config import (
    TWILIO_ENABLED, TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN,
    TWILIO_PHONE_NUMBER, ALERT_COOLDOWN_SECONDS,
    LOCATION_UPDATE_INTERVAL_SECONDS, LOCATION_SHARE_DURATION_MINUTES
)


class AlertService:
    """
    Advanced emergency alert service.
    
    Handles:
    - SMS notifications via Twilio
    - Auto-triggering for critical situations
    - Voice-triggered alerts
    - Continuous location sharing
    - Alert cooldown to prevent spam
    """
    
    # Demo emergency contact (fallback if no profile)
    EMERGENCY_CONTACT = {
        'name': 'Emergency Contact (Demo)',
        'phone': '+1234567890',
        'relationship': 'Family'
    }
    
    # Critical emergency types that trigger auto-alert
    CRITICAL_EMERGENCIES = [
        'unconscious',
        'not_breathing',
        'severe_bleeding',
        'heart_attack',
        'stroke',
        'choking'
    ]
    
    # Voice trigger keywords
    VOICE_TRIGGERS = ['help me', 'emergency', 'save me', 'call help', 'need help']
    
    def __init__(self):
        """Initialize alert service with Twilio client."""
        self.twilio_client = None
        self.last_alert_time: Optional[datetime] = None
        self.active_location_tasks: Dict[str, bool] = {}
        
        # Initialize Twilio if credentials available
        if TWILIO_ENABLED:
            try:
                from twilio.rest import Client
                self.twilio_client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
                print("✓ Twilio SMS service initialized")
            except Exception as e:
                print(f"⚠ Twilio initialization failed: {e}")
                print("⚠ Alerts will run in DEMO mode (no actual SMS)")
        else:
            print("⚠ Twilio not configured - alerts will run in DEMO mode")
    
    def send_alert(
        self,
        emergency_type: str,
        user_location: Optional[Dict] = None,
        user_name: Optional[str] = None,
        emergency_contacts: Optional[List[Dict]] = None,
        auto_triggered: bool = False
    ) -> Dict:
        """
        Send emergency alert to designated contacts.
        
        Features:
        - Real SMS via Twilio (if configured)
        - Cooldown mechanism (prevents spam)
        - Fallback to demo mode
        - Location sharing link
        
        Args:
            emergency_type: Type of emergency
            user_location: Dict with latitude/longitude
            user_name: User's name from profile
            emergency_contacts: List of contact dicts from profile
            auto_triggered: Whether auto-triggered by system
            
        Returns:
            Dict with success status and alert details
        """
        # Check cooldown
        if not self._check_cooldown():
            return {
                'success': False,
                'message': f'Please wait {ALERT_COOLDOWN_SECONDS} seconds between alerts',
                'alert_details': None
            }
        
        # Use profile contacts or fallback to demo contact
        contacts_to_alert = emergency_contacts if emergency_contacts else [self.EMERGENCY_CONTACT]
        
        # Generate timestamp
        timestamp = datetime.now()
        timestamp_formatted = timestamp.strftime('%I:%M %p on %B %d, %Y')
        
        # Format location
        location_data = user_location or {}
        latitude = location_data.get('latitude')
        longitude = location_data.get('longitude')
        accuracy = location_data.get('accuracy')
        
        # Generate Google Maps link if location available
        maps_link = None
        if latitude and longitude:
            maps_link = f"https://maps.google.com/?q={latitude},{longitude}"
        
        # Generate SMS message content
        sms_content = self._generate_sms_message(
            emergency_type, 
            latitude, 
            longitude,
            timestamp_formatted,
            user_name
        )
        
        # Send actual SMS if Twilio enabled
        sms_results = []
        if self.twilio_client and TWILIO_ENABLED:
            sms_results = self._send_twilio_sms(contacts_to_alert, sms_content)
        else:
            # Demo mode - simulate success
            sms_results = [{'success': True, 'demo': True} for _ in contacts_to_alert]
        
        # Update last alert time
        self.last_alert_time = timestamp
        
        # Build alert details
        alert_details = {
            'emergency_type': emergency_type.replace('_', ' ').title(),
            'user_name': user_name or 'Unknown User',
            'location': {
                'latitude': latitude,
                'longitude': longitude,
                'accuracy_meters': accuracy,
                'maps_link': maps_link
            },
            'timestamp': timestamp.isoformat(),
            'timestamp_formatted': timestamp_formatted,
            'notification_sent': any(r['success'] for r in sms_results),
            'contacts_alerted': contacts_to_alert,
            'sms_preview': sms_content,
            'auto_triggered': auto_triggered,
            'sms_results': sms_results
        }
        
        # Log the alert
        self._log_alert(alert_details, contacts_to_alert)
        
        contact_names = ', '.join([c['name'] for c in contacts_to_alert])
        mode = "AUTO-TRIGGERED" if auto_triggered else "MANUAL"
        
        return {
            'success': True,
            'message': f'{mode} Alert sent to {contact_names}',
            'alert_details': alert_details
        }
    
    def auto_trigger(
        self,
        emergency_type: str,
        emergency_state: Dict,
        user_location: Optional[Dict] = None,
        user_name: Optional[str] = None,
        emergency_contacts: Optional[List[Dict]] = None,
        auto_alert_enabled: bool = True
    ) -> Optional[Dict]:
        """
        Auto-trigger alert for critical emergencies.
        
        Triggered when:
        - breathing = NO
        - user unconscious
        - severe bleeding detected
        
        Args:
            emergency_type: Type of emergency
            emergency_state: Dict with emergency details
            user_location: Location dict
            user_name: User's name
            emergency_contacts: List of contacts
            auto_alert_enabled: Whether auto-alert is enabled for user
            
        Returns:
            Alert result if triggered, None if not critical
        """
        # Check if this is a critical emergency
        is_critical = (
            emergency_type in self.CRITICAL_EMERGENCIES or
            emergency_state.get('breathing') == 'NO' or
            emergency_state.get('conscious') == False or
            emergency_state.get('severity') == 'critical'
        )
        
        if not is_critical:
            return None
        
        # Check if auto-alert is enabled
        if not auto_alert_enabled:
            print(f"⚠ Auto-alert skipped: disabled for user")
            return None
        
        print(f"🚨 AUTO-TRIGGER: Critical emergency detected ({emergency_type})")
        
        # Send alert automatically
        return self.send_alert(
            emergency_type=emergency_type,
            user_location=user_location,
            user_name=user_name,
            emergency_contacts=emergency_contacts,
            auto_triggered=True
        )
    
    def check_voice_trigger(self, text: str) -> bool:
        """
        Check if user input contains voice trigger keywords.
        
        Triggers: "help me", "emergency", "save me", "call help", "need help"
        
        Args:
            text: User's voice or text input
            
        Returns:
            True if trigger detected
        """
        text_lower = text.lower()
        for trigger in self.VOICE_TRIGGERS:
            if trigger in text_lower:
                print(f"🚨 VOICE TRIGGER detected: '{trigger}'")
                return True
        return False
    
    async def start_location_sharing(
        self,
        user_id: str,
        emergency_type: str,
        user_name: Optional[str],
        emergency_contacts: Optional[List[Dict]]
    ):
        """
        Start continuous location sharing in background.
        
        Sends location updates every 30 seconds for 10 minutes.
        
        Args:
            user_id: User identifier
            emergency_type: Type of emergency
            user_name: User's name
            emergency_contacts: List of contacts
        """
        # Mark this user as having active location sharing
        self.active_location_tasks[user_id] = True
        
        print(f"📍 Starting continuous location sharing for {user_id}")
        print(f"📍 Updates every {LOCATION_UPDATE_INTERVAL_SECONDS}s for {LOCATION_SHARE_DURATION_MINUTES} minutes")
        
        duration_seconds = LOCATION_SHARE_DURATION_MINUTES * 60
        elapsed = 0
        update_count = 0
        
        try:
            while elapsed < duration_seconds and self.active_location_tasks.get(user_id):
                await asyncio.sleep(LOCATION_UPDATE_INTERVAL_SECONDS)
                elapsed += LOCATION_UPDATE_INTERVAL_SECONDS
                update_count += 1
                
                # In production, get real-time location from device
                # For now, log the update
                print(f"📍 Location update #{update_count} for {user_id}")
                
                # Send location update SMS (optional)
                # self._send_location_update(emergency_contacts, user_name, location)
        
        finally:
            # Clean up
            if user_id in self.active_location_tasks:
                del self.active_location_tasks[user_id]
            print(f"📍 Location sharing ended for {user_id}")
    
    def stop_location_sharing(self, user_id: str):
        """Stop continuous location sharing for a user."""
        if user_id in self.active_location_tasks:
            self.active_location_tasks[user_id] = False
            print(f"📍 Location sharing stopped for {user_id}")
    
    def _check_cooldown(self) -> bool:
        """
        Check if enough time has passed since last alert.
        Prevents spam alerts.
        
        Returns:
            True if cooldown passed, False otherwise
        """
        if self.last_alert_time is None:
            return True
        
        time_since_last = datetime.now() - self.last_alert_time
        cooldown_remaining = ALERT_COOLDOWN_SECONDS - time_since_last.total_seconds()
        
        if cooldown_remaining > 0:
            print(f"⚠ Alert cooldown: {cooldown_remaining:.0f}s remaining")
            return False
        
        return True
    
    def _send_twilio_sms(self, contacts: List[Dict], message: str) -> List[Dict]:
        """
        Send SMS via Twilio to all contacts.
        
        Args:
            contacts: List of contact dicts with phone numbers
            message: SMS message content
            
        Returns:
            List of result dicts with success status
        """
        results = []
        
        for contact in contacts:
            phone = contact.get('phone', '')
            name = contact.get('name', 'Contact')
            
            try:
                # Send SMS via Twilio
                twilio_message = self.twilio_client.messages.create(
                    body=message,
                    from_=TWILIO_PHONE_NUMBER,
                    to=phone
                )
                
                results.append({
                    'contact': name,
                    'phone': phone,
                    'success': True,
                    'sid': twilio_message.sid,
                    'status': twilio_message.status
                })
                
                print(f"✓ SMS sent to {name} ({phone})")
                
            except Exception as e:
                results.append({
                    'contact': name,
                    'phone': phone,
                    'success': False,
                    'error': str(e)
                })
                
                print(f"✗ SMS failed for {name} ({phone}): {e}")
        
        return results
    
    def _log_alert(self, alert_details: Dict, contacts: List[Dict]):
        """
        Log alert details to console.
        
        Args:
            alert_details: Alert information dict
            contacts: List of contacts alerted
        """
        mode = "AUTO-TRIGGERED" if alert_details.get('auto_triggered') else "MANUAL"
        
        print("\n" + "="*60)
        print(f"🚨 EMERGENCY ALERT - {mode}")
        print("="*60)
        print(f"USER: {alert_details['user_name']}")
        print(f"EMERGENCY: {alert_details['emergency_type']}")
        print(f"TIME: {alert_details['timestamp_formatted']}")
        print("-"*60)
        print(f"SENDING TO {len(contacts)} CONTACT(S):")
        for contact in contacts:
            print(f"  • {contact['name']} - {contact['phone']}")
        print("-"*60)
        
        if alert_details['location']['maps_link']:
            print(f"LOCATION: {alert_details['location']['maps_link']}")
        else:
            print("LOCATION: Unavailable")
        
        print("-"*60)
        print(f"MESSAGE:\n{alert_details['sms_preview']}")
        print("="*60 + "\n")
    
    def _generate_sms_message(
        self, 
        emergency_type: str, 
        latitude: Optional[float],
        longitude: Optional[float],
        timestamp: str,
        user_name: Optional[str] = None
    ) -> str:
        """
        Generate SMS message content in clean format.
        
        Format:
        EMERGENCY ALERT 🚨
        Name: {name}
        Situation: {emergency_type}
        Location: https://maps.google.com/?q={lat},{lng}
        
        This is an automated alert.
        """
        emergency_name = emergency_type.replace('_', ' ').title()
        user_display = user_name or "Unknown User"
        
        message = f"""EMERGENCY ALERT 🚨
Name: {user_display}
Situation: {emergency_name}
Time: {timestamp}
"""
        
        if latitude and longitude:
            message += f"Location: https://maps.google.com/?q={latitude},{longitude}\n"
        else:
            message += "Location: Unavailable\n"
        
        message += "\nThis is an automated alert."
        
        return message


# Singleton instance
_alert_service: Optional[AlertService] = None


def get_alert_service() -> AlertService:
    """Get or create alert service singleton."""
    global _alert_service
    if _alert_service is None:
        _alert_service = AlertService()
    return _alert_service
