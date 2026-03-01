# 🚨 Emergence.AI - Your Intelligent Safety Companion

> **Because every second counts when it matters most.**

A revolutionary AI-powered safety companion that combines cutting-edge AI technology with real-time emergency response. Talk to it like a friend, get help like a professional is beside you.

---

## 🌟 What Makes Emergence.AI Different?

Unlike traditional emergency apps that just dial 911, **Emergence.AI** is your intelligent companion that:

- 🎙️ **Listens & Understands** - Voice-first interaction powered by Google Gemini 2.5 Flash
- 🧠 **Thinks & Guides** - Real-time emergency detection and step-by-step guidance
- 📢 **Speaks & Responds** - Natural text-to-speech that feels like talking to a real person
- 🚨 **Acts Instantly** - Auto-alerts emergency contacts when critical situations are detected
- 💬 **Remembers Context** - Maintains conversation history throughout the emergency

**It's not a chatbot. It's a voice companion that stays with you through the crisis.**

---

## ✨ Core Features

### 🎯 Unified Conversational AI
- **Natural Voice Interface** - Speak naturally, no keywords needed
- **Context-Aware Conversations** - Remembers what you said and adapts responses
- **Emergency Auto-Detection** - Automatically recognizes 8+ critical emergency types
- **Real-Time Guidance** - Step-by-step first aid instructions spoken aloud

### 🚑 Smart Emergency System
- **Instant Recognition** - Detects heart attacks, choking, bleeding, and more
- **Auto-Alert Triggers** - Sends SMS to emergency contacts for critical situations
- **Location Sharing** - Continuous location updates every 30 seconds
- **Cooldown Protection** - Prevents alert spam (30-second cooldown)

### 💾 Intelligent Features
- **Chat History** - Review all previous conversations with timestamps
- **Emergency Markers** - Easily identify critical conversations with 🚨 indicators
- **Nearby Services** - Find hospitals, pharmacies, emergency services instantly
- **Offline Fallback** - Deterministic emergency responses when AI is unavailable

### 🎨 Premium Design
- **Minimal & Clean** - Focus on what matters during emergencies
- **Voice-First UI** - Optimized for hands-free interaction
- **Dark Mode Ready** - Easy on the eyes, professional look
- **Responsive Layout** - Works perfectly on mobile, tablet, and desktop

---

## 🚀 Quick Start

### 📋 Prerequisites
```bash
Node.js 18+
Python 3.10+
Google Gemini API Key (free tier available)
```

### ⚡ Installation

**1. Clone the repository**
```bash
git clone https://github.com/ANSHUMANSINGH987/EmergenceAi.git
cd EmergenceAi
```

**2. Backend Setup**
```bash
cd backend
pip install -r requirements.txt

# Create .env file
echo GEMINI_API_KEY=your_gemini_api_key > .env

# Start server
python run.py
```

**3. Frontend Setup** *(in a new terminal)*
```bash
cd frontend
npm install
npm run dev
```

**4. Open your browser**
```
http://localhost:5173
```

---

## 🎮 How to Use

### 🎤 Voice Mode (Recommended)
1. Click **"AI Companion"** from Dashboard
2. Click the **microphone button** 🎙️
3. **Speak naturally** - "My friend fainted" or "I need help"
4. **Listen** to real-time guidance
5. **Respond** to follow-up questions

### ⌨️ Text Mode
1. Type your message in the chat input
2. Get intelligent AI-powered responses
3. Toggle voice mode on/off anytime

### 🚨 Emergency Testing
Try saying:
- *"Someone is choking"* → Immediate choking protocol
- *"My chest hurts"* → Heart attack detection & guidance
- *"Help, someone fainted"* → Unconscious person protocol
- *"I feel anxious"* → Calming support and coping techniques

---

## 🛠️ Tech Stack

### Backend Powerhouse
- **FastAPI** - High-performance async Python framework
- **Google Gemini 2.5 Flash** - Latest AI model for intelligent responses
- **Twilio** - SMS alerting system (demo mode included)
- **Pydantic** - Type-safe data validation

### Frontend Excellence
- **React 18** - Modern component architecture
- **Vite** - Lightning-fast development & build
- **Tailwind CSS** - Utility-first styling
- **Framer Motion** - Smooth animations
- **Zustand** - Lightweight state management
- **Web Speech API** - Native voice recognition & synthesis

---

## 🔐 Environment Configuration

### Backend `.env` File
```env
# Required
GEMINI_API_KEY=your_gemini_api_key_here

# Optional (for SMS alerts)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=your_twilio_number

# Server Config (optional)
HOST=0.0.0.0
PORT=8000
RELOAD=True
```

### Get Your Gemini API Key
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key (free tier: 60 requests/minute)
3. Add to `.env` file

---

## 📚 API Documentation

Once running, visit:
- **Interactive API Docs**: `http://localhost:8000/api/docs`
- **ReDoc**: `http://localhost:8000/api/redoc`

### Key Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/conversation/message` | POST | Main conversational endpoint |
| `/api/conversation/session/new` | POST | Create new chat session |
| `/api/alert/send` | POST | Manual emergency alert |
| `/api/alert/auto` | POST | Auto-trigger alert |
| `/api/profile/get` | GET | Get user profile |
| `/api/places/nearby` | GET | Find nearby services |

---

## 🌐 Browser Compatibility

| Feature | Chrome/Edge | Firefox | Safari |
|---------|-------------|---------|--------|
| Voice Recognition | ✅ | ✅ | ✅ |
| Text-to-Speech | ✅ | ✅ | ✅ |
| Geolocation | ✅ | ✅ | ✅ |
| WebSockets | ✅ | ✅ | ✅ |

**Best Experience**: Chrome/Edge (optimized speech recognition)

---

## 🎯 Project Structure

```
EmergenceAi/
├── backend/
│   ├── app/
│   │   ├── routers/          # API endpoints
│   │   ├── services/         # Business logic
│   │   ├── models/           # Data models
│   │   └── config.py         # Configuration
│   ├── run.py                # Server entry point
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── pages/            # Main pages/routes
│   │   ├── components/       # Reusable components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── services/         # API clients
│   │   └── store/            # State management
│   ├── index.html
│   └── package.json
│
├── README.md                 # You are here!
└── WALKTHROUGH.md           # Detailed feature guide
```

---

## 🚨 Emergency Disclaimer

**⚠️ IMPORTANT:** Emergence.AI provides guidance and support but is **NOT a replacement** for professional medical services.

- **Life-threatening emergencies**: ALWAYS call 911 or your local emergency services first
- **This app supplements, not replaces**, professional emergency response
- **Use responsibly**: Test the app in non-emergency situations to familiarize yourself

---

## 🤝 Contributing

We welcome contributions! Whether it's:
- 🐛 Bug reports
- ✨ Feature requests
- 📝 Documentation improvements
- 🔧 Code contributions

**Please open an issue or pull request on GitHub.**

---

## 📄 License

MIT License - feel free to use this in your own projects!

---

## 💡 Future Roadmap

- [ ] Multi-language support
- [ ] Mobile apps (iOS & Android)
- [ ] Wearable device integration
- [ ] AI-powered triage system
- [ ] Video call integration with medical professionals
- [ ] Offline-first architecture with on-device AI

---

## 🙏 Acknowledgments

- **Google Gemini AI** - For powering intelligent conversations
- **Twilio** - For reliable SMS alerting
- **React & Vite** - For amazing developer experience
- **Open-source community** - For inspiration and tools

---

<div align="center">

### 💖 Built with care for when seconds matter

**[View Demo](#) • [Report Bug](https://github.com/ANSHUMANSINGH987/EmergenceAi/issues) • [Request Feature](https://github.com/ANSHUMANSINGH987/EmergenceAi/issues)**

---

**Made with ❤️ by the Emergence.AI Team**

*Stay safe. Stay prepared. Stay connected.*

</div>
