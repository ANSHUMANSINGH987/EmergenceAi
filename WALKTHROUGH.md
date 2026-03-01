# 🎯 Emergence.AI - Complete Walkthrough

This comprehensive guide will walk you through every feature of Emergence.AI and show you how to use the system effectively.

---

## 📖 Table of Contents

1. [Getting Started](#getting-started)
2. [Dashboard Overview](#dashboard-overview)
3. [AI Companion (Main Feature)](#ai-companion-main-feature)
4. [Emergency Detection System](#emergency-detection-system)
5. [Alert System](#alert-system)
6. [Chat History](#chat-history)
7. [Nearby Services](#nearby-services)
8. [Voice Features](#voice-features)
9. [Developer Guide](#developer-guide)
10. [Troubleshooting](#troubleshooting)

---

## 🚀 Getting Started

### Initial Setup

#### Backend Configuration

1. **Install Python dependencies**:
```bash
cd backend
pip install -r requirements.txt
```

2. **Create environment file** (`backend/.env`):
```env
GEMINI_API_KEY=your_api_key_here
TWILIO_ACCOUNT_SID=optional
TWILIO_AUTH_TOKEN=optional
TWILIO_PHONE_NUMBER=optional
```

3. **Get Gemini API Key** (Free):
   - Visit: https://makersuite.google.com/app/apikey
   - Click "Create API Key"
   - Copy and paste into `.env` file

4. **Start backend server**:
```bash
python run.py
```

You should see:
```
✓ AI Service initialized with gemini-2.5-flash
✓ Conversation Service initialized
INFO: Uvicorn running on http://0.0.0.0:8000
```

#### Frontend Configuration

1. **Install Node.js dependencies**:
```bash
cd frontend
npm install
```

2. **Start development server**:
```bash
npm run dev
```

You should see:
```
VITE v5.4.21  ready in 500 ms
➜  Local:   http://localhost:5173/
```

3. **Open in browser**: Navigate to `http://localhost:5173`

---

## 🏠 Dashboard Overview

The Dashboard is your central hub with three main cards:

### 1. 🎙️ AI Companion
**Purpose**: Main conversational interface  
**Use case**: All interactions - normal chat, emergencies, questions  
**Features**:
- Voice-first interaction
- Real-time emergency detection
- Context-aware responses
- Auto-alert for critical situations

### 2. 📍 Find Nearby Help
**Purpose**: Locate emergency services  
**Use case**: Finding hospitals, pharmacies, emergency rooms  
**Features**:
- Real-time geolocation
- Distance calculation
- Google Maps integration
- Opening hours display

### 3. 💬 Chat History
**Purpose**: Review past conversations  
**Use case**: Check previous interactions, emergency logs  
**Features**:
- Session-based history
- Emergency markers (🚨)
- Timestamp tracking
- Full message replay

---

## 🎙️ AI Companion (Main Feature)

### Overview
The AI Companion is the heart of Emergence.AI. It's a unified conversational interface that adapts to your needs in real-time.

### Starting a Conversation

1. **Click "AI Companion"** from Dashboard
2. You'll see a welcoming message:
   > *"Hi, I'm your AI safety companion. How can I help you today?"*

### Interaction Modes

#### 🎤 Voice Mode (Recommended)

**Activating Voice Mode**:
1. Click the **microphone button** in the header
2. Grant microphone permissions if prompted
3. Start speaking naturally

**Voice Mode Features**:
- ✅ Real-time speech-to-text
- ✅ Natural language understanding
- ✅ AI speaks responses aloud
- ✅ Hands-free operation
- ✅ Auto-listening in emergencies

**Pro Tips**:
- Speak clearly but naturally
- Wait for AI to finish speaking before responding
- In emergencies, the mic auto-activates for continuous guidance

#### ⌨️ Text Mode

**Using Text Mode**:
1. Click the voice toggle to disable voice
2. Type your message in the input box
3. Press Enter or click Send

**When to use**:
- Quiet environments
- Privacy concerns
- No microphone available
- Prefer reading responses

### Example Conversations

#### Normal Conversation
```
You: "Hi, how are you?"
AI: "I'm here with you, and I'm doing well, thank you for asking! 
     How can I support you today?"

You: "I have a headache"
AI: "I understand headaches can be really uncomfortable. Let me help 
     you with that. Have you had any water recently? Dehydration is 
     a common cause."
```

#### Emergency Conversation
```
You: "Someone fainted!"
AI: [EMERGENCY DETECTED]
AI: "I'm here with you. Stay calm. Check if their chest is moving. 
     Is the person breathing?"

You: "I don't think so"
AI: "Call 911 immediately. Then place your hands on the center of 
     their chest and push hard and fast - about 100-120 compressions 
     per minute. I'll guide you through CPR."
```

---

## 🚨 Emergency Detection System

### How It Works

The system continuously monitors conversations for emergency keywords and patterns:

#### Critical Emergency Types Detected

1. **Not Breathing**
   - Keywords: "not breathing", "stopped breathing", "gasping"
   - Response: Immediate CPR guidance
   - Auto-alert: ✅ Yes

2. **Unconscious**
   - Keywords: "fainted", "passed out", "unresponsive"
   - Response: Breathing check → CPR if needed
   - Auto-alert: ✅ Yes

3. **Severe Bleeding**
   - Keywords: "bleeding heavily", "blood everywhere"
   - Response: Direct pressure instructions
   - Auto-alert: ✅ Yes

4. **Heart Attack**
   - Keywords: "chest pain", "heart attack", "crushing pain"
   - Response: Call 911, aspirin if available, keep calm
   - Auto-alert: ✅ Yes

5. **Choking**
   - Keywords: "choking", "can't breathe", "something stuck"
   - Response: Heimlich maneuver instructions
   - Auto-alert: ✅ Yes

6. **Seizure**
   - Keywords: "seizure", "convulsing", "shaking uncontrollably"
   - Response: Clear space, protect head, time duration
   - Auto-alert: Depends on severity

7. **Stroke**
   - Keywords: "face drooping", "slurred speech", "arm weakness"
   - Response: FAST test, immediate 911 call
   - Auto-alert: ✅ Yes

8. **Severe Injury**
   - Keywords: "broken bone", "head injury", "severe pain"
   - Response: Immobilize, don't move, call 911
   - Auto-alert: Depends on severity

### Emergency Response Flow

```
1. User mentions emergency
   ↓
2. AI detects emergency pattern
   ↓
3. Emergency mode activated
   ↓
4. Calming message delivered
   ↓
5. Step-by-step guidance begins
   ↓
6. Auto-alert triggered (if critical)
   ↓
7. Continuous support until help arrives
```

### Visual Indicators

When emergency is detected:
- 🚨 **Red border** around messages
- **"Emergency Mode Active"** in header
- **Alert button** becomes prominent
- **Auto-listening** activates (voice stays on)

---

## 📢 Alert System

### Manual Emergency Alert

**How to Send**:
1. Click the **"🚨 Alert"** button in header
2. Location is automatically captured
3. SMS sent to emergency contacts

**What's Sent**:
```
EMERGENCY ALERT 🚨
Name: [Your Name]
Situation: Emergency
Time: 08:30 PM on March 01, 2026
Location: https://maps.google.com/?q=26.105,81.391

This is an automated alert.
```

### Auto-Alert System

**Triggers Automatically** when:
- Critical emergency detected (not breathing, unconscious, etc.)
- User confirms emergency in conversation
- Severity level is "critical"

**Features**:
- ✅ No manual action needed
- ✅ Instant SMS to contacts
- ✅ Continuous location updates (every 30 seconds)
- ✅ 30-second cooldown to prevent spam

### Configuring Emergency Contacts

Currently using demo contacts. To add real contacts:

1. Navigate to Profile (future feature)
2. Add contact name, phone, relationship
3. Enable auto-alerts in settings

**Demo Mode**: Currently all alerts are simulated (no real SMS sent unless Twilio is configured)

---

## 💾 Chat History

### Viewing Chat History

1. **Click "Chat History"** from Dashboard
2. See all previous conversation sessions
3. Click any session to view details

### Features

#### Session List (Left Panel)
- **Session type indicators**:
  - 💬 Normal conversation
  - 🚨 Emergency session (red highlight)
- **Message count**: Shows total messages
- **First message preview**
- **Timestamp**: When conversation started

#### Session Details (Right Panel)
- **Full conversation replay**
- **Message bubbles**:
  - Blue/purple: Your messages
  - Gray: AI responses
  - Red border: Emergency messages
- **Emergency context**:
  - Emergency type detected
  - Severity level
  - Alert status

### Managing History

**Clear All History**:
- Click "Clear All History" button
- Confirms before deleting
- Removes all local storage data

**Data Storage**:
- Stored locally in browser (localStorage)
- Persists across sessions
- Private (not sent to server)
- ~5MB storage limit

---

## 📍 Nearby Services

### Finding Help

1. **Click "Find Nearby Help"** from Dashboard
2. Grant location permission if prompted
3. Services load automatically

### Service Categories

- 🏥 **Hospitals**: Emergency rooms, general hospitals
- 💊 **Pharmacies**: 24/7 pharmacies, drug stores
- 🚑 **Emergency Services**: Trauma centers, urgent care

### Service Information

Each service shows:
- **Name**: Full facility name
- **Distance**: Miles from your location
- **Address**: Street address
- **Status**: Open/Closed
- **Phone**: Direct contact number
- **Directions**: Click for Google Maps

---

## 🎤 Voice Features

### Speech Recognition (Speech-to-Text)

**How it works**:
- Uses Web Speech API (built into browsers)
- Continuous listening mode
- Real-time transcription
- Interim results shown as you speak

**Supported Languages**:
- English (US) - Primary
- More languages coming soon

**Best Practices**:
- Use in quiet environment
- Speak clearly and naturally
- Wait for AI to finish before speaking
- Check interim transcription for accuracy

### Speech Synthesis (Text-to-Speech)

**How it works**:
- Natural-sounding AI voice
- Adjustable speech rate (0.9x default)
- Auto-speaks all AI responses
- Can be toggled on/off

**Voice Characteristics**:
- Gender: Female (preferred)
- Accent: American English
- Rate: Slightly slower for clarity
- Pitch: Natural

**Controls**:
- Toggle voice in header
- Cancel speech anytime
- Pause/resume capability

---

## 👨‍💻 Developer Guide

### Architecture Overview

```
Frontend (React)          Backend (FastAPI)
     ↓                           ↓
[Conversation.jsx] ←→ [/api/conversation/message]
     ↓                           ↓
[conversationService] ←→ [ConversationService]
                                ↓
                          [Gemini AI API]
```

### Key Backend Services

#### 1. Conversation Service
**File**: `backend/app/services/conversation_service.py`

**Key Classes**:
```python
class ConversationSession:
    - Manages single conversation
    - Tracks message history
    - Maintains context

class EmergencyDetector:
    - Pattern-based detection
    - Critical patterns dictionary
    - Severity assessment

class ConversationService:
    - Main business logic
    - AI integration
    - Alert triggering
```

#### 2. AI Service
**File**: `backend/app/services/ai_service.py`

**Features**:
- Gemini 2.5 Flash integration
- Conversational prompts
- Fallback handling
- Safety settings

#### 3. Alert Service
**File**: `backend/app/services/alert_service.py`

**Features**:
- Twilio SMS integration
- Location sharing
- Cooldown management
- Auto-alert logic

### Key Frontend Components

#### 1. Conversation Page
**File**: `frontend/src/pages/Conversation.jsx`

**State Management**:
```javascript
- messages: Message history
- sessionId: Current session
- voiceMode: Voice on/off
- emergencyActive: Emergency state
- autoListen: Auto-mic activation
```

#### 2. Custom Hooks
**Files**: 
- `frontend/src/hooks/useSpeechRecognition.js`
- `frontend/src/hooks/useSpeechSynthesis.js`

**Features**:
- Web Speech API wrapper
- State management integration
- Error handling
- Browser compatibility

### API Endpoints Reference

#### Conversation API

**Create Session**:
```http
POST /api/conversation/session/new
Response: { session_id: "uuid" }
```

**Send Message**:
```http
POST /api/conversation/message
Body: {
  session_id: "uuid",
  message: "Hello",
  user_id: "default_user",
  user_location: { latitude: 0, longitude: 0 }
}
Response: {
  message: "AI response",
  emergency_detected: false,
  alert_triggered: false,
  ...
}
```

#### Alert API

**Manual Alert**:
```http
POST /api/alert/send
Body: {
  emergency_type: "heart_attack",
  user_location: { latitude: 0, longitude: 0 }
}
```

**Auto-Alert**:
```http
POST /api/alert/auto
Body: {
  emergency_type: "unconscious",
  severity: "critical",
  user_id: "default_user",
  user_location: { ... }
}
```

---

## ❓ Troubleshooting

### Common Issues

#### 1. Backend Won't Start

**Symptom**: `ModuleNotFoundError` or import errors

**Solution**:
```bash
# Reinstall dependencies
pip install -r requirements.txt

# Check Python version
python --version  # Should be 3.10+

# Verify Gemini API key
cat .env  # Check GEMINI_API_KEY
```

#### 2. Voice Not Working

**Symptom**: Microphone button does nothing

**Solutions**:
- Grant microphone permission in browser
- Use Chrome/Edge for best support
- Check browser console for errors
- Try HTTPS (required for some browsers)

#### 3. AI Responses Are Slow

**Symptom**: Long wait times for responses

**Solutions**:
- Check internet connection
- Verify Gemini API key is valid
- Check API quota (free tier: 60/min)
- Look for backend errors in console

#### 4. Alert System Not Working

**Symptom**: Alerts don't send

**Solutions**:
- Check if Twilio is configured (optional)
- Verify demo mode is active (no Twilio needed)
- Check browser console for location errors
- Grant location permission

#### 5. Chat History Empty

**Symptom**: No conversations showing

**Solutions**:
- Have at least one conversation first
- Check browser localStorage isn't cleared
- Try different browser
- Check for JavaScript errors

### Debug Mode

**Enable verbose logging**:

Backend:
```bash
# In backend/app/config.py
DEBUG = True
LOG_LEVEL = "DEBUG"
```

Frontend:
```javascript
// In browser console
localStorage.debug = 'app:*'
```

### Browser Console Errors

Common errors and fixes:

**"SpeechRecognition is not defined"**:
- Use Chrome/Edge browser
- Enable microphone

**"Network Error"**:
- Check backend is running
- Verify CORS settings
- Check firewall

**"Quota exceeded"**:
- Gemini API rate limit hit
- Wait 60 seconds
- Upgrade to paid tier

---

## 🎓 Advanced Usage

### Custom Emergency Contacts

Edit `backend/app/services/profile_service.py`:

```python
default_contacts = [
    {
        "name": "Your Name",
        "phone": "+1234567890",
        "relationship": "Emergency Contact"
    }
]
```

### Adjusting AI Behavior

Edit `backend/app/services/conversation_service.py`:

```python
def _build_conversational_prompt(...):
base_prompt = """
    Your custom instructions here
    - Be more concise
    - Use specific terminology
    - Adjust personality
"""
```

### Custom Voice Settings

Edit `frontend/src/hooks/useSpeechSynthesis.js`:

```javascript
utterance.rate = 1.0;  // Faster (default 0.9)
utterance.pitch = 1.2; // Higher pitch
utterance.volume = 0.8; // Quieter
```

---

## 📞 Support

Need help?

- 📧 **Email**: support@emergence.ai (placeholder)
- 💬 **GitHub Issues**: [Report a bug](https://github.com/ANSHUMANSINGH987/EmergenceAi/issues)
- 📖 **Documentation**: Check README.md
- 💡 **Feature Requests**: Open GitHub issue

---

<div align="center">

**🎉 Congratulations! You're now an Emergence.AI expert!**

*Stay safe. Stay prepared. Stay connected.*

</div>
