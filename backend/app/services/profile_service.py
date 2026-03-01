"""User profile service for in-memory storage."""
from typing import Dict, Optional
from app.models.profile import UserProfile, EmergencyContact


class ProfileService:
    """
    In-memory user profile storage.
    In production, this would use a database (PostgreSQL, MongoDB, etc.)
    """
    
    def __init__(self):
        """Initialize with in-memory storage."""
        self.profiles: Dict[str, UserProfile] = {}
        print("✓ Profile Service initialized (in-memory storage)")
    
    def create_or_update_profile(
        self,
        user_id: str,
        name: str,
        blood_group: Optional[str] = None,
        emergency_contacts: list = None,
        auto_alert_enabled: bool = True
    ) -> UserProfile:
        """
        Create or update user profile.
        
        Args:
            user_id: User identifier
            name: User's full name
            blood_group: Blood type
            emergency_contacts: List of emergency contact dicts
            auto_alert_enabled: Auto-alert toggle
            
        Returns:
            UserProfile object
        """
        # Parse emergency contacts
        contacts = []
        if emergency_contacts:
            for contact in emergency_contacts:
                if isinstance(contact, dict):
                    contacts.append(EmergencyContact(**contact))
                elif isinstance(contact, EmergencyContact):
                    contacts.append(contact)
        
        # Create profile
        profile = UserProfile(
            user_id=user_id,
            name=name,
            blood_group=blood_group,
            emergency_contacts=contacts,
            auto_alert_enabled=auto_alert_enabled
        )
        
        # Store in memory
        self.profiles[user_id] = profile
        
        print(f"✓ Profile saved for user: {user_id} (Name: {name})")
        return profile
    
    def get_profile(self, user_id: str) -> Optional[UserProfile]:
        """
        Get user profile by ID.
        
        Args:
            user_id: User identifier
            
        Returns:
            UserProfile if exists, None otherwise
        """
        return self.profiles.get(user_id)
    
    def delete_profile(self, user_id: str) -> bool:
        """
        Delete user profile.
        
        Args:
            user_id: User identifier
            
        Returns:
            True if deleted, False if not found
        """
        if user_id in self.profiles:
            del self.profiles[user_id]
            print(f"✓ Profile deleted for user: {user_id}")
            return True
        return False
    
    def profile_exists(self, user_id: str) -> bool:
        """
        Check if profile exists.
        
        Args:
            user_id: User identifier
            
        Returns:
            True if profile exists
        """
        return user_id in self.profiles
    
    def get_emergency_contacts(self, user_id: str) -> list:
        """
        Get emergency contacts for user.
        
        Args:
            user_id: User identifier
            
        Returns:
            List of emergency contacts or empty list
        """
        profile = self.get_profile(user_id)
        if profile:
            return profile.emergency_contacts
        return []
    
    def is_auto_alert_enabled(self, user_id: str) -> bool:
        """
        Check if auto-alert is enabled for user.
        
        Args:
            user_id: User identifier
            
        Returns:
            True if enabled (default: False if no profile)
        """
        profile = self.get_profile(user_id)
        if profile:
            return profile.auto_alert_enabled
        return False


# Singleton instance
_profile_service: Optional[ProfileService] = None


def get_profile_service() -> ProfileService:
    """
    Get or create profile service singleton.
    
    Returns:
        ProfileService instance
    """
    global _profile_service
    if _profile_service is None:
        _profile_service = ProfileService()
    return _profile_service
