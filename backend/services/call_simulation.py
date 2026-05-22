import os
from gtts import gTTS

def generate_audio_call_file(scam_script: str, file_name: str) -> str:
    """
    Converts a written scam script into a permanent MP3 audio file.
    """
    # Create an assets directory if it doesn't exist yet
    output_dir = "backend/assets/audio"
    os.makedirs(output_dir, exist_ok=True)
    
    full_path = os.path.join(output_dir, f"{file_name}.mp3")
    
    # Generate the spoken audio layer from text strings
    tts = gTTS(text=scam_script, lang='en', tld='co.in') # Uses an Indian-English accent pitch
    tts.save(full_path)
    
    return full_path

def evaluate_user_response(user_text: str, audio_scam_type: str):
    """
    Analyzes the user's typed observations about a fake AI call.
    Returns a vulnerability score out of 10 and a detailed reasoning breakdown.
    """
    user_text_lowercase = user_text.lower()
    score = 0
    detected_indicators = []
    
    scam_keywords = {
        "urgency": ["fast", "quick", "hurry", "now", "immediately", "urgent"],
        "authority": ["bank manager", "police", "officer", "ceo", "customs"],
        "sensitive_data": ["otp", "password", "cvv", "pin", "card number"],
        "threat": ["block", "suspend", "freeze", "arrest", "legal action"]
    }
    
    if any(word in user_text_lowercase for word in scam_keywords["urgency"]):
        score += 3
        detected_indicators.append("Spotted Artificial Urgency Tactics")
        
    if any(word in user_text_lowercase for word in scam_keywords["authority"]):
        score += 2
        detected_indicators.append("Identified Authority Impersonation")
        
    if any(word in user_text_lowercase for word in scam_keywords["sensitive_data"]):
        score += 3
        detected_indicators.append("Recognized Illegal Data Harvesting Requests")
        
    if any(word in user_text_lowercase for word in scam_keywords["threat"]):
        score += 2
        detected_indicators.append("Detected Intimidation/Fear Tactics")

    if score >= 8:
        reasoning = f"Excellent cyber awareness. You accurately unmasked the core mechanics of the {audio_scam_type} attempt."
    elif 4 <= score < 8:
        reasoning = "Good observation, but you missed secondary threat indicators. Remember to check both the emotional tone and the exact data requested."
    else:
        reasoning = "High vulnerability risk. You failed to mention critical security indicators like forced urgency or unauthorized data requests."

    return {
        "score_out_of_10": score,
        "identified_indicators": detected_indicators,
        "reasoning_code": reasoning
    }