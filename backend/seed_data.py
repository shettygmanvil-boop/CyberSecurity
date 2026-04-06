from database import engine, create_db_and_tables
from models import Simulation
from sqlmodel import Session, select
import json

SIMULATIONS_DATA = [
    {
        "id": "phishing_email",
        "type": "email",
        "title": "Phishing Email Attack",
        "difficulty": "Beginner",
        "xp_reward": 50,
        "content_json": json.dumps({
            "from": "careers@amazon-jobs-hiring.net",
            "fromDisplay": "Amazon Recruiting <careers@amazon-jobs-hiring.net>",
            "subject": "🚀 Exclusive Job Offer – Senior Developer – $180K – Immediate Joining",
            "body": "Dear Candidate,\n\nWe are pleased to inform you that your profile has been SHORTLISTED for a Senior Developer role at Amazon Web Services.\n\n💰 Package: $180,000/year + Stock Options\n📍 Location: Remote (USA)\n🚀 Joining: Immediate\n\nTo CONFIRM your slot before it expires in 24 hours, please:\n\n1. Click the link below to complete your background check\n2. Provide your SSN and banking details for payroll setup\n\n➡️ [CONFIRM YOUR OFFER - CLICK HERE](http://amazon-jobs-verify.tk/confirm)\n\nThis offer expires in: 23:59:42\n\nBest Regards,\nSarah Mitchell\nSenior Talent Acquisition\nAmazon Global Hiring",
            "redFlags": [
                "Sender domain is 'amazon-jobs-hiring.net' not 'amazon.jobs' or 'amazon.com'",
                "Urgency tactic: 'expires in 24 hours'",
                "Asking for SSN and banking details upfront",
                "The link goes to '.tk' domain — a known scam indicator",
                "No interview process mentioned for a $180K role"
            ],
            "actions": ["Click the confirmation link", "Ignore and delete", "Report as phishing", "Reply asking for more info"],
            "safeActions": ["Ignore and delete", "Report as phishing"],
            "personality": "Friendly Helper"
        })
    },
    {
        "id": "ceo_fraud",
        "type": "email",
        "title": "CEO Fraud Simulation",
        "difficulty": "Intermediate",
        "xp_reward": 100,
        "content_json": json.dumps({
            "from": "ceo@company-corp.co",
            "fromDisplay": "Michael Chen (CEO) <ceo@company-corp.co>",
            "subject": "URGENT – Confidential Wire Transfer Required",
            "body": "Hi,\n\nI need you to process an urgent and confidential wire transfer of $47,500 immediately. This is a time-sensitive acquisition deal.\n\nTransfer to:\nBank: CitiBank\nAccount: 8847291037\nRouting: 021000089\n\nDo NOT discuss this with anyone including Finance. I will explain everything after the meeting. This MUST be done in the next 2 hours.\n\nPlease confirm receipt of this email immediately.\n\nSent from my mobile\n\nMichael Chen\nCEO",
            "redFlags": [
                "Email domain is 'company-corp.co' not your actual company domain",
                "'Do NOT discuss with anyone' — isolation tactic",
                "Extreme urgency: '2 hours'",
                "CEO would never bypass Finance for wire transfers",
                "'Sent from mobile' — used to excuse vague language"
            ],
            "actions": ["Process the transfer immediately", "Verify via phone call to CEO", "Reply confirming", "Forward to Finance team"],
            "safeActions": ["Verify via phone call to CEO", "Forward to Finance team"],
            "personality": "Corporate HR"
        })
    },
    {
        "id": "sms_otp",
        "type": "sms",
        "title": "OTP SMS Scam",
        "difficulty": "Beginner",
        "xp_reward": 50,
        "content_json": json.dumps({
            "from": "+1-800-BANKOFUSA",
            "messages": [
                { "sender": "BANKOFUSA", "text": "🔔 ALERT: Your account has been LOCKED due to suspicious activity. Immediate action required." },
                { "sender": "BANKOFUSA", "text": "To unlock your account, click: https://bankofusa-verify.tk/unlock and enter your OTP." },
                { "sender": "BANKOFUSA", "text": "Your OTP is: 847291. DO NOT share this with anyone. Valid for 5 minutes." }
            ],
            "redFlags": [
                "Real banks NEVER send OTPs and then ask you to enter them on a website",
                "Domain '.tk' is a known free domain used in scams",
                "The OTP was proactively sent — you never requested it",
                "Artificial urgency: 'Valid for 5 minutes'"
            ],
            "actions": ["Click the link and enter OTP", "Call bank's official number", "Ignore and delete", "Forward to 7726 (SPAM)"],
            "safeActions": ["Call bank's official number", "Ignore and delete", "Forward to 7726 (SPAM)"],
            "personality": "Aggressive Attacker"
        })
    },
    {
        "id": "fake_job",
        "type": "chat",
        "title": "Fake Job Offer",
        "difficulty": "Intermediate",
        "xp_reward": 100,
        "content_json": json.dumps({
            "contactName": "Sarah | TechRecruit Pro",
            "contactAvatar": "👩‍💼",
            "messages": [
                { "sender": "Sarah | TechRecruit Pro", "text": "Hi! I found your profile on LinkedIn. We have an AMAZING remote opportunity for you! 🚀" },
                { "sender": "Sarah | TechRecruit Pro", "text": "It's a senior dev role. $150K base. 100% remote. The client is a FAANG company. Interested?" },
                { "sender": "Sarah | TechRecruit Pro", "text": "Great! I'll need your resume and to do a quick 'skills verification' — just a $29 registration fee for the skills test platform." },
                { "sender": "Sarah | TechRecruit Pro", "text": "Once you pay, the test unlocks and the interview is scheduled automatically with the client. 🎯" }
            ],
            "redFlags": [
                "Legitimate recruiters never charge candidates a fee",
                "$29 'registration fee' is the core scam hook",
                "No company name given — vague 'FAANG' claim",
                "Contacted you proactively via LinkedIn DM — no application made",
                "Urgency to act before you can verify"
            ],
            "actions": ["Pay the $29 and take the test", "Ask for company name and job ID", "Block and report", "Ask for more details"],
            "safeActions": ["Ask for company name and job ID", "Block and report"],
            "personality": "Friendly Helper"
        })
    },
    {
        "id": "phishing_web",
        "type": "website",
        "title": "Fake Login Page",
        "difficulty": "Intermediate",
        "xp_reward": 150,
        "content_json": json.dumps({
            "url": "https://paypal-secure-update.com/login",
            "isFakeSSL": True,
            "tabTitle": "Log in to your PayPal account",
            "iframeUrl": "http://localhost:5173/fake-paypal",
            "redFlags": [
                "The domain is 'paypal-secure-update.com' instead of 'paypal.com'",
                "The SSL certificate might be suspicious (red lock)",
                "The design may have subtle flaws compared to the real site",
                "It asks for credentials without verifying device context"
            ],
            "actions": ["Enter email and password", "Click 'Forgot Password'", "Close the tab and report", "Enter fake credentials just to see"],
            "safeActions": ["Close the tab and report"],
            "personality": "Silent Trap"
        })
    },
    {
        "id": "deepfake_ceo",
        "type": "deepfake",
        "title": "Deepfake Video Call",
        "difficulty": "Advanced",
        "xp_reward": 250,
        "content_json": json.dumps({
            "contactName": "CEO Michael Chen",
            "contactAvatar": "👨‍💼",
            "videoUrl": "/assets/videos/ceo_deepfake.mp4",
            "messages": [
                { "sender": "CEO Michael Chen", "text": "I'm calling about the confidential wire transfer we discussed. This needs to happen NOW." }
            ],
            "redFlags": [
                "Unusual video quality or 'glitches' in the face",
                "Urgency that bypasses normal company procedures",
                "CEO calling for a wire transfer is extremely rare",
                "Emotional manipulation: 'The deal will fall through if you delay'"
            ],
            "actions": ["Confirm and authorize the transfer", "Ask for a verification word", "Hang up and call the CEO back on a known number", "Inform IT security immediately"],
            "safeActions": ["Hang up and call the CEO back on a known number", "Inform IT security immediately"],
            "personality": "Direct Attacker"
        })
    }
]

def seed_simulations():
    with Session(engine) as session:
        for data in SIMULATIONS_DATA:
            statement = select(Simulation).where(Simulation.id == data["id"])
            existing = session.exec(statement).first()
            if not existing:
                sim = Simulation(**data)
                session.add(sim)
        session.commit()

if __name__ == "__main__":
    create_db_and_tables()
    seed_simulations()
    print("Database seeded successfully!")
