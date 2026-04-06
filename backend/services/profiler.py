from typing import List, Dict
import json

def calculate_risk(onboarding_answers: Dict) -> Dict:
    """
    Initial risk calculation based on onboarding
    """
    # Simple logic to start, can be expanded
    score = (onboarding_answers.get("urgency", 5) * 0.4) + (onboarding_answers.get("authority", 5) * 0.6)
    vulnerability = min(score * 10, 100.0)
    
    weaknesses = []
    if onboarding_answers.get("urgency", 5) > 7:
        weaknesses.append("Urgency Bias")
    if onboarding_answers.get("trust") == "High":
        weaknesses.append("Authority Bias")
    if "Shopping" in onboarding_answers.get("activity", []):
        weaknesses.append("Fake Deal Traps")
    
    personality = "Friendly Helper" if onboarding_answers.get("trust") == "High" else "Direct Attacker"
    
    return {
        "vulnerability_score": vulnerability,
        "weaknesses": weaknesses,
        "personality_assigned": personality
    }

def update_user_profile(user, result: Dict) -> None:
    """
    Update user profile based on simulation result
    """
    delta = -5 if not result["caught"] else 10 # Gain vulnerability if caught, lose if safe (paradoxical but realistic)
    # Actually, caught = failed the simulation, safe = passed.
    # In my SimulationHub.jsx: caught = simData.safeActions.includes(action);
    # Wait, in SimulationHub.jsx:
    # const caught = simData.safeActions.includes(action);
    # This is confusing name. Let's fix it.
    # If caught is TRUE, it means they chose a SAFE action. 
    # Let's change the logic to be more clear.
    
    is_safe = result["caught"] # Using the existing name for now
    
    if is_safe:
        user.vulnerability_score = max(0, user.vulnerability_score - 10)
        user.xp += result.get("xp_earned", 0)
    else:
        user.vulnerability_score = min(100, user.vulnerability_score + 15)
        # Maybe add a new weakness if they failed
        if "Urgency Bias" not in user.weaknesses and result.get("response_time", 0) < 5:
             w = user.weaknesses
             w.append("Impulse Action")
             user.weaknesses = w

    # Update level
    user.level = (user.xp // 300) + 1
    
    # Check for badges
    badges = user.badges
    if is_safe and "first_catch" not in badges:
        badges.append("first_catch")
    if result.get("response_time", 0) < 10 and "speed_demon" not in badges:
        badges.append("speed_demon")
    user.badges = badges
