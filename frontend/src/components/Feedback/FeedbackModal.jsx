import { motion } from 'framer-motion';
import { ShieldAlert, ShieldCheck, ArrowRight, CheckCircle, XCircle } from 'lucide-react';
import './FeedbackModal.css';

export default function FeedbackModal({ feedback, onClose }) {
  const isSuccess = feedback.caught;

  return (
    <div className="feedback-overlay">
      <motion.div 
        className="feedback-modal glass-card"
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className={`feedback-header ${isSuccess ? 'success' : 'fail'}`}>
          <div className="feedback-icon">
            {isSuccess ? <ShieldCheck size={40} /> : <ShieldAlert size={40} />}
          </div>
          <h2>{isSuccess ? 'Threat Neutralized!' : 'Security Breach Detected!'}</h2>
          <p className="feedback-subtitle">
            {isSuccess 
              ? `Excellent work, Agent. You correctly identified the ${feedback.simulation}.` 
              : `You chose: "${feedback.action}". This was a trap.`}
          </p>
        </div>

        <div className="feedback-body">
          <div className="feedback-section">
            <h3>AI Analysis: Why this was a scam</h3>
            <ul className="red-flags-list">
              {feedback.redFlags?.map((flag, i) => (
                <motion.li 
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + (i * 0.1) }}
                >
                  <XCircle size={16} color="#ef4444" className="flag-icon" />
                  <span>{flag}</span>
                </motion.li>
              ))}
            </ul>
          </div>

          <div className="feedback-recommendations">
            <div className="rec-box do">
              <h4><CheckCircle size={14}/> What to do</h4>
              <p>Always verify the sender's actual address, not just the display name. Contact the source through official channels if unsure.</p>
            </div>
            <div className="rec-box dont">
              <h4><XCircle size={14}/> What NOT to do</h4>
              <p>Never rely on urgency cues or click links directly from unexpected messages, especially those asking for credentials.</p>
            </div>
          </div>

          <div className="feedback-stats">
            <div className="f-stat">
              <span className="f-label">Response Time</span>
              <span className="f-val">{feedback.responseTime?.toFixed(1)}s</span>
            </div>
            <div className="f-stat">
              <span className="f-label">XP Earned</span>
              <span className={`f-val ${isSuccess ? 'xp-positive' : 'xp-negative'}`}>
                {isSuccess ? `+${feedback.xpEarned} XP` : '0 XP'}
              </span>
            </div>
          </div>
        </div>

        <div className="feedback-footer">
          <button className="btn-primary feedback-btn" onClick={onClose}>
            Continue to Dashboard <ArrowRight size={16} />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
