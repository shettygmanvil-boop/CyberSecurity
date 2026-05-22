from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
from sqlmodel import Session, select
import uvicorn

from database import create_db_and_tables, get_session, engine
from models import User, Simulation, SimulationResult
from services.profiler import calculate_risk, update_user_profile
from seed_data import seed_simulations

# --- NEW EXTENSION FEATURE IMPORTS ---
from services.deepfake_detector import analyze_video_for_deepfake
from services.call_simulation import evaluate_user_response

app = FastAPI(title="LogicLoop AI API")

# Configure CORS for Frontend React app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    create_db_and_tables()
    seed_simulations()

class OnboardingData(BaseModel):
    name: str
    risk_tolerance: int # 1-10 mapped to authority
    impulsiveness: int # 1-10 mapped to urgency
    trust_patterns: str # "High", "Low", "Medium"
    online_activity: List[str]

class RiskProfile(BaseModel):
    name: str
    vulnerability_score: float
    weaknesses: List[str]
    personality_assigned: str
    xp: int
    level: int
    badges: List[str]

class SimResultPayload(BaseModel):
    action: str
    caught: bool
    response_time: float

# --- NEW DATA SCHEMAS FOR EXTRA FEATURES ---
class DeepfakeAnalysisRequest(BaseModel):
    video_path: str

class CallEvaluationRequest(BaseModel):
    user_text: str
    scam_type: str

@app.get("/")
async def root():
    return {"message": "LogicLoop API is running"}

@app.post("/api/onboarding", response_model=RiskProfile)
async def process_onboarding(data: OnboardingData, session: Session = Depends(get_session)):
    # Calculate initial risk
    risk_data = calculate_risk({
        "urgency": data.impulsiveness,
        "authority": data.risk_tolerance,
        "trust": data.trust_patterns,
        "activity": data.online_activity
    })
    
    # Check if user exists
    user = session.exec(select(User).where(User.name == data.name)).first()
    if not user:
        user = User(
            name=data.name,
            vulnerability_score=risk_data["vulnerability_score"],
            personality_assigned=risk_data["personality_assigned"],
            weaknesses=risk_data["weaknesses"],
            badges=[]
        )
        session.add(user)
        session.commit()
        session.refresh(user)
    
    return {
        "name": user.name,
        "vulnerability_score": user.vulnerability_score,
        "weaknesses": user.weaknesses,
        "personality_assigned": user.personality_assigned,
        "xp": user.xp,
        "level": user.level,
        "badges": user.badges
    }

@app.get("/api/profile/{name}", response_model=RiskProfile)
async def get_profile(name: str, session: Session = Depends(get_session)):
    user = session.exec(select(User).where(User.name == name)).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "name": user.name,
        "vulnerability_score": user.vulnerability_score,
        "weaknesses": user.weaknesses,
        "personality_assigned": user.personality_assigned,
        "xp": user.xp,
        "level": user.level,
        "badges": user.badges
    }

@app.get("/api/simulations")
async def get_simulations(session: Session = Depends(get_session)):
    sims = session.exec(select(Simulation)).all()
    return sims

@app.post("/api/simulations/{sim_id}/result")
async def submit_simulation_result(
    sim_id: str, 
    data: SimResultPayload, 
    name: str, 
    session: Session = Depends(get_session)
):
    user = session.exec(select(User).where(User.name == name)).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    sim = session.exec(select(Simulation).where(Simulation.id == sim_id)).first()
    if not sim:
        raise HTTPException(status_code=404, detail="Simulation not found")

    xp_earned = sim.xp_reward if data.caught else 0
    
    # Record result
    result = SimulationResult(
        user_id=user.id,
        simulation_id=sim.id,
        action=data.action,
        caught=data.caught,
        response_time=data.response_time,
        xp_earned=xp_earned
    )
    session.add(result)
    
    # Update user profile
    update_user_profile(user, {
        "caught": data.caught,
        "response_time": data.response_time,
        "xp_earned": xp_earned
    })
    
    session.add(user)
    session.commit()
    session.refresh(user)
    
    return {
        "message": "Result saved",
        "xp_earned": xp_earned,
        "new_score": user.vulnerability_score,
        "new_level": user.level,
        "badges": user.badges
    }

# --- 4. BRAND NEW PRODUCTION FEATURE ENDPOINTS ---

@app.post("/api/v1/detect-deepfake")
async def detect_deepfake(payload: DeepfakeAnalysisRequest):
    """
    Exposes the deepfake video analytics pipeline permanently to your system dashboards.
    """
    result = analyze_video_for_deepfake(payload.video_path)
    if "error" in result:
        raise HTTPException(status_code=400, detail=result["error"])
    return result

@app.post("/api/v1/evaluate-call-response")
async def evaluate_call_response(payload: CallEvaluationRequest):
    """
    Exposes the simulated AI phone call analytical scoring model permanently.
    """
    result = evaluate_user_response(payload.user_text, payload.scam_type)
    return result

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

# Add this schema near your other BaseModel requests
class CallGenerationRequest(BaseModel):
    scam_script: str
    file_name: str

# Keep your existing deepfake and evaluation routes...

@app.post("/api/v1/generate-call-audio")
async def generate_call_audio(payload: CallGenerationRequest):
    """
    Dynamically converts a written text scam script into a permanent MP3 audio file.
    """
    try:
        # Import the function inside the endpoint to ensure clean execution
        from services.call_simulation import generate_audio_call_file
        
        saved_path = generate_audio_call_file(payload.scam_script, payload.file_name)
        return {
            "status": "Success",
            "message": "Audio call file generated permanently.",
            "saved_at_path": saved_path
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
 