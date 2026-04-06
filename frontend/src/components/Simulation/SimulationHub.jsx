import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Clock, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import EmailSimulation from './EmailSimulation';
import SMSSimulation from './SMSSimulation';
import ChatSimulation from './ChatSimulation';
import WebSimulation from './WebSimulation';
import DeepfakeSimulation from './DeepfakeSimulation';
import './SimulationHub.css';

const DIFFICULTY_COLORS = {
  Beginner: '#22c55e',
  Intermediate: '#eab308',
  Advanced: '#ef4444',
};

export default function SimulationHub({ simulation, profile, onResult, onBack }) {
  const [timeLeft, setTimeLeft] = useState(120);
  const [phase, setPhase] = useState('active'); // active | result
  const [chosenAction, setChosenAction] = useState(null);
  const startTime = useRef(Date.now());

  // Parse dynamic data from the backend
  const content = JSON.parse(simulation.content_json || "{}");
  const simData = { type: simulation.type, ...content };

  useEffect(() => {
    if (phase !== 'active') return;
    const interval = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(interval);
          handleAction('Time ran out — no action taken');
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [phase]);

  const handleAction = (action) => {
    setChosenAction(action);
    const responseTime = (Date.now() - startTime.current) / 1000;
    const caught = simData.safeActions.includes(action);
    setPhase('result');
    onResult({
      simulation: simulation.title,
      action,
      caught,
      responseTime,
      redFlags: simData.redFlags,
      xpEarned: caught ? simulation.xp_reward : 0,
    });
  };

  const urgencyColor = timeLeft < 30 ? '#ef4444' : timeLeft < 60 ? '#eab308' : '#22c55e';
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="sim-page">
      <div className="sim-topbar">
        <button className="sim-back-btn" onClick={onBack}>
          <ArrowLeft size={16} /> Dashboard
        </button>
        <div className="sim-title-bar">
          <AlertTriangle size={16} color="#eab308" />
          <span>SIMULATION: {simulation.title}</span>
        </div>
        <div className="sim-timer" style={{ color: urgencyColor, borderColor: urgencyColor }}>
          <Clock size={14} />
          <span>{minutes}:{seconds.toString().padStart(2, '0')}</span>
        </div>
      </div>

      <div className="sim-body">
        <div className="sim-content-panel glass-card">
          <div className="sim-platform-label">
            {simData.type === 'email' && '📧 Email Client — Inbox'}
            {simData.type === 'sms' && '📱 Messages'}
            {simData.type === 'chat' && '💬 Messenger'}
            {simData.type === 'website' && '🌐 Web Browser'}
            {simData.type === 'deepfake' && '🎥 Video Call'}
          </div>

          <AnimatePresence mode="wait">
            {simData.type === 'email' && (
              <EmailSimulation key="email" data={simData} />
            )}
            {simData.type === 'sms' && (
              <SMSSimulation key="sms" data={simData} />
            )}
            {simData.type === 'chat' && (
              <ChatSimulation key="chat" data={simData} />
            )}
            {simData.type === 'website' && (
              <WebSimulation key="website" data={simData} />
            )}
            {simData.type === 'deepfake' && (
              <DeepfakeSimulation key="deepfake" data={simData} />
            )}
          </AnimatePresence>
        </div>

        <div className="sim-action-panel">
          <div className="glass-card sim-action-card">
            <h3 className="sim-action-title">⚡ What do you do?</h3>
            <p className="sim-action-sub">Choose carefully — your response is being analyzed.</p>
            <div className="sim-actions-list">
              {simData.actions.map((action, i) => (
                <motion.button
                  key={action}
                  className="sim-action-btn"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleAction(action)}
                >
                  {action}
                </motion.button>
              ))}
            </div>
          </div>

          <div className="glass-card sim-profile-card">
            <div className="sim-profile-header">
              <div className="sim-agent-dot" />
              <span>Agent: {profile?.name}</span>
            </div>
            <div className="sim-profile-row">
              <span>AI Personality:</span>
              <span className="sim-personality">{simData.personality}</span>
            </div>
            <div className="sim-profile-row">
              <span>Difficulty:</span>
              <span style={{ color: DIFFICULTY_COLORS[simulation.difficulty] || '#fff' }}>{simulation.difficulty}</span>
            </div>
            <div className="sim-profile-row">
              <span>XP Reward:</span>
              <span className="sim-xp">+{simulation.xp_reward} XP</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
