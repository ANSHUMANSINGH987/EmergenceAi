"""Main FastAPI application - Unified Conversational Assistant."""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import ALLOWED_ORIGINS, API_PREFIX, GEMINI_API_KEY, AI_MODEL
from app.routers import emergency, ai, alert, profile, places, conversation
from app.services.ai_service import get_ai_service

# Create FastAPI app
app = FastAPI(
    title="AI Safety Companion API",
    description="Production-level API with hybrid AI system: Deterministic emergency mode + Intelligent AI chat",
    version="2.0.0",
    docs_url=f"{API_PREFIX}/docs",
    redoc_url=f"{API_PREFIX}/redoc",
    openapi_url=f"{API_PREFIX}/openapi.json"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event():
    """Initialize services on startup."""
    print("\n" + "="*60)
    print("AI Safety Companion - Unified Conversational Assistant")
    print("="*60)
    
    # Initialize AI service
    ai_service = get_ai_service(GEMINI_API_KEY, AI_MODEL)
    
    if ai_service.is_available():
        print("AI Mode: ENABLED (Gemini API)")
        print(f"  Model: {AI_MODEL}")
    else:
        print("AI Mode: OFFLINE FALLBACK")
        print("  To enable AI: Set GEMINI_API_KEY in .env file")
    
    print("\nSystem Features:")
    print("  - Unified Conversational Assistant")
    print("  - Real-time Emergency Detection")
    print("  - Auto-alert for Critical Situations")
    print("  - Voice-First Interaction")
    print("  - Continuous Context Management")
    print("="*60 + "\n")


# Include routers
app.include_router(conversation.router, prefix=API_PREFIX)  # Unified conversation system
app.include_router(emergency.router, prefix=API_PREFIX)
app.include_router(ai.router, prefix=API_PREFIX)
app.include_router(alert.router, prefix=API_PREFIX)
app.include_router(profile.router, prefix=API_PREFIX)
app.include_router(places.router, prefix=API_PREFIX)


@app.get("/")
async def root():
    """Health check endpoint."""
    ai_service = get_ai_service(GEMINI_API_KEY, AI_MODEL)
    
    return {
        "status": "online",
        "service": "AI Safety Companion API",
        "version": "2.0.0",
        "modes": {
            "emergency": "deterministic (JSON-based)",
            "ai_chat": "intelligent (AI-powered)" if ai_service.is_available() else "fallback (JSON-based)"
        },
        "docs": f"{API_PREFIX}/docs"
    }


@app.get("/health")
async def health_check():
    """Detailed health check."""
    ai_service = get_ai_service(GEMINI_API_KEY, AI_MODEL)
    
    return {
        "status": "healthy",
        "services": {
            "emergency": "operational (deterministic)",
            "ai_chat": f"operational ({'AI-powered' if ai_service.is_available() else 'fallback'})",
            "alerts": "operational"
        },
        "ai_status": {
            "enabled": ai_service.is_available(),
            "model": AI_MODEL if ai_service.is_available() else None
        }
    }
