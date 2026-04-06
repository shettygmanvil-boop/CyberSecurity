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
    # Return everything for the frontend to render the dashboard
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

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
