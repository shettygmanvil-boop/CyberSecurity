from sqlmodel import SQLModel, Field, Relationship
from typing import List, Optional, Dict
import json

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str = Field(index=True, unique=True)
    vulnerability_score: float = 50.0
    xp: int = 0
    level: int = 1
    personality_assigned: str = "TBD"
    weaknesses_json: str = "[]" # Store as JSON string
    badges_json: str = "[]" # Store as JSON string

    @property
    def weaknesses(self) -> List[str]:
        return json.loads(self.weaknesses_json)
    
    @weaknesses.setter
    def weaknesses(self, value: List[str]):
        self.weaknesses_json = json.dumps(value)

    @property
    def badges(self) -> List[str]:
        return json.loads(self.badges_json)
    
    @badges.setter
    def badges(self, value: List[str]):
        self.badges_json = json.dumps(value)

class Simulation(SQLModel, table=True):
    id: str = Field(primary_key=True)
    type: str # email, sms, chat, website, deepfake
    title: str
    difficulty: str # Beginner, Intermediate, Advanced
    xp_reward: int
    content_json: str # Store full simulation data (fromDisplay, body, etc.)

    @property
    def content(self) -> Dict:
        return json.loads(self.content_json)
    
    @content.setter
    def content(self, value: Dict):
        self.content_json = json.dumps(value)

class SimulationResult(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    simulation_id: str = Field(foreign_key="simulation.id")
    action: str
    caught: bool
    response_time: float
    xp_earned: int
