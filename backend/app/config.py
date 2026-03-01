"""Application configuration and settings."""
import os
from pathlib import Path
from typing import List
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Base directory
BASE_DIR = Path(__file__).resolve().parent

# CORS settings
ALLOWED_ORIGINS: List[str] = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175",
    "http://localhost:5176",
    "http://localhost:5177",
    "http://localhost:5178",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://127.0.0.1:5175",
    "http://127.0.0.1:5176",
    "http://127.0.0.1:5177",
    "http://127.0.0.1:5178",
    "http://127.0.0.1:3000",
]

# Data file paths
EMERGENCY_PROTOCOLS_PATH = BASE_DIR / "data" / "emergency_protocols.json"
DAILY_HELP_RESPONSES_PATH = BASE_DIR / "data" / "daily_help_responses.json"

# API settings
API_VERSION = "v1"
API_PREFIX = "/api"

# Server settings
HOST = os.getenv("HOST", "0.0.0.0")
PORT = int(os.getenv("PORT", "8000"))
RELOAD = os.getenv("RELOAD", "True").lower() == "true"

# AI Configuration
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
USE_AI_MODE = os.getenv("USE_AI_MODE", "True").lower() == "true"

# AI model settings
AI_MODEL = "gemini-2.5-flash"  # Latest Gemini Flash model (fast and capable)
AI_TEMPERATURE = 0.7  # Balanced creativity
AI_MAX_TOKENS = 1024

# Twilio Configuration (for SMS Alerts)
TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID", "")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN", "")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER", "")
TWILIO_ENABLED = bool(TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN and TWILIO_PHONE_NUMBER)

# Alert System Configuration
ALERT_COOLDOWN_SECONDS = 30  # Prevent spam alerts
LOCATION_UPDATE_INTERVAL_SECONDS = 30  # Continuous location sharing interval
LOCATION_SHARE_DURATION_MINUTES = 10  # How long to share location after alert
