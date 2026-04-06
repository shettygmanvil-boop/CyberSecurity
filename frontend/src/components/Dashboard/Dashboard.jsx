import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldAlert, Target, Trophy, TrendingUp, Zap,
  Mail, MessageSquare, Smartphone, Play, Star, Lock
} from 'lucide-react';
import './Dashboard.css';

// ICONS mapping for dynamic simulations
const ICONS = {
  email: '📧',
  sms: '📱',
  chat: '💬',
  website: '🌐',
  deepfake: '🎥',
};

const DIFFICULTY_COLORS = {
  Beginner: '#22c55e',
  Intermediate: '#eab308',
  Advanced: '#ef4444',
};

const BADGES = [
  { id: 'first_catch', icon: '🛡️', name: 'First Shield', desc: 'Caught your first scam' },
  { id: 'phishing_detector', icon: '🎣', name: 'Phishing Detector', desc: 'Identified 3 phishing emails' },
  { id: 'social_expert', icon: '🧠', name: 'Social Eng. Expert', desc: 'Master of social engineering patterns' },
  { id: 'speed_demon', icon: '⚡', name: 'Speed Demon', desc: 'Respond in under 10 seconds' },
];

const XP_PER_LEVEL = 300;

function RiskMeter({ score }) {
  const color = score < 40 ? '#22c55e' : score < 70 ? '#eab308' : '#ef4444';
  const label = score < 40 ? 'Low Risk' : score < 70 ? 'Medium Risk' : 'High Risk';
  return (
    <div className="risk-meter-block">
      <div className="risk-meter-labels">
        <span>Vulnerability Score</span>
        <span style={{ color, fontWeight: 700 }}>{label}</span>
      </div>
      <div className="risk-track">
        <motion.div
          className="risk-fill"
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          style={{ background: `linear-gradient(90deg, #22c55e, #eab308, ${color})` }}
        />
      </div>
      <div className="risk-score-num" style={{ color }}>{score.toFixed(0)}%</div>
    </div>
  );
}

function XPBar({ xp, level }) {
  const currentXP = xp % XP_PER_LEVEL;
  const pct = (currentXP / XP_PER_LEVEL) * 100;
  return (
    <div className="xp-bar-block">
      <div className="xp-labels">
        <span>⭐ Level {level}</span>
        <span className="xp-text">{currentXP} / {XP_PER_LEVEL} XP</span>
      </div>
      <div className="xp-track">
        <motion.div
          className="xp-fill"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

function WeaknessBadge({ label }) {
  const icons = {
    'Urgency Bias': '⚡',
    'Authority Bias': '👔',
    'Fake Deal Traps': '🛍️',
    'Curiosity Traps': '🎣',
    'Social Proof': '👥',
  };
  return (
    <div className="weakness-badge">
      <span>{icons[label] || '⚠️'}</span>
      <span>{label}</span>
    </div>
  );
}

export default function Dashboard({ profile, onStartSimulation }) {
  const [tab, setTab] = useState('missions');
  const [simulations, setSimulations] = useState([]);
  const level = Math.floor(profile.xp / XP_PER_LEVEL) + 1;

  useEffect(() => {
    const fetchSimulations = async () => {
      try {
        const res = await fetch('http://localhost:8000/api/simulations');
        if (res.ok) {
          const data = await res.json();
          setSimulations(data);
        }
      } catch (err) {
        console.error("Failed to load simulations", err);
      }
    };
    fetchSimulations();
  }, []);

  return (
    <div className="dashboard-page">
      <div className="dashboard-bg-orbs">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
      </div>

      {/* Sidebar */}
      <aside className="sidebar glass-card">
        <div className="sidebar-logo">
          <span className="sidebar-logo-icon">⚡</span>
          <span className="sidebar-logo-text">LogicLoop</span>
        </div>

        <div className="agent-card">
          <div className="agent-avatar">
            {profile.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div>
            <div className="agent-name">{profile.name || 'Agent'}</div>
            <div className="agent-rank">Cyber Trainee</div>
          </div>
        </div>

        <XPBar xp={profile.xp || 0} level={level} />

        <nav className="sidebar-nav">
          {[
            { key: 'missions', icon: <Target size={18} />, label: 'Missions' },
            { key: 'analytics', icon: <TrendingUp size={18} />, label: 'Analytics' },
            { key: 'badges', icon: <Trophy size={18} />, label: 'Badges' },
          ].map(item => (
            <button
              key={item.key}
              className={`nav-item ${tab === item.key ? 'active' : ''}`}
              onClick={() => setTab(item.key)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-threat-badge">
          <ShieldAlert size={14} />
          <span>Real-time threat mode ON</span>
        </div>
      </aside>

      {/* Main Content */}
      <main className="dashboard-main">
        {/* Stats bar */}
        <div className="stats-bar">
          {[
            { icon: <ShieldAlert size={20} color="#ef4444" />, label: 'Vulnerability', val: `${profile.vulnerability_score?.toFixed(0)}%` },
            { icon: <Zap size={20} color="#eab308" />, label: 'Personality', val: profile.personality_assigned },
            { icon: <Star size={20} color="#a855f7" />, label: 'XP Earned', val: `${profile.xp || 0} XP` },
            { icon: <Lock size={20} color="#22d3ee" />, label: 'Scam Shield', val: level >= 3 ? 'Active' : 'Upgrade' },
          ].map(s => (
            <div key={s.label} className="stat-pill glass-card">
              {s.icon}
              <div>
                <div className="stat-label">{s.label}</div>
                <div className="stat-val">{s.val}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Missions Tab */}
        {tab === 'missions' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <h2 className="section-title">🎯 Active Missions</h2>
            <div className="missions-grid">
              {simulations.map((sim, i) => {
                const isLocked = sim.difficulty === 'Advanced' && level < 3;
                return (
                  <motion.div
                    key={sim.id}
                    className={`mission-card glass-card ${isLocked ? 'locked' : ''}`}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                    whileHover={!isLocked ? { y: -4, scale: 1.02 } : {}}
                  >
                    <div className="mission-icon">{ICONS[sim.type] || '🎯'}</div>
                    <div className="mission-info">
                      <div className="mission-header">
                        <h3>{sim.title}</h3>
                        <span className="difficulty-tag" style={{ color: DIFFICULTY_COLORS[sim.difficulty] || '#ffffff', borderColor: DIFFICULTY_COLORS[sim.difficulty] || '#ffffff' }}>
                          {sim.difficulty}
                        </span>
                      </div>
                      <p className="mission-desc">Type: {sim.type.toUpperCase()}</p>
                      <div className="mission-footer">
                        <span className="xp-reward">+{sim.xp_reward} XP</span>
                        <button
                          className={`btn-primary mission-btn ${isLocked ? '' : ''}`}
                          onClick={() => !isLocked && onStartSimulation(sim)}
                          disabled={isLocked}
                        >
                          {isLocked ? '🔒 Locked' : <><Play size={14} /> Start</>}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Analytics Tab */}
        {tab === 'analytics' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <h2 className="section-title">📊 Risk Analytics</h2>
            <div className="analytics-grid">
              <div className="analytics-card glass-card">
                <h3>Vulnerability Profile</h3>
                <RiskMeter score={profile.vulnerability_score || 50} />
                <div className="weaknesses-section">
                  <p className="section-sub">Detected Weaknesses:</p>
                  <div className="weaknesses-list">
                    {(profile.weaknesses?.length > 0 ? profile.weaknesses : ['No critical weaknesses detected']).map(w => (
                      <WeaknessBadge key={w} label={w} />
                    ))}
                  </div>
                </div>
              </div>

              <div className="analytics-card glass-card">
                <h3>Attack Surface Breakdown</h3>
                {[
                  { label: 'Email Scams', value: 72, icon: <Mail size={14} /> },
                  { label: 'SMS / OTP Scams', value: 55, icon: <Smartphone size={14} /> },
                  { label: 'Chat Manipulation', value: 43, icon: <MessageSquare size={14} /> },
                ].map(item => (
                  <div key={item.label} className="breakdown-item">
                    <div className="breakdown-label">
                      {item.icon} <span>{item.label}</span>
                    </div>
                    <div className="breakdown-track">
                      <motion.div
                        className="breakdown-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${item.value}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                      />
                    </div>
                    <span className="breakdown-pct">{item.value}%</span>
                  </div>
                ))}
              </div>

              <div className="analytics-card glass-card scam-style-card">
                <h3>AI Scam Personality Assigned</h3>
                <div className="personality-display">
                  <div className="personality-icon">🤖</div>
                  <div className="personality-name">{profile.personality_assigned}</div>
                  <p className="personality-desc">
                    The AI will attack you using <strong>{profile.personality_assigned}</strong> tactics, 
                    specifically targeting your identified weaknesses.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Badges Tab */}
        {tab === 'badges' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <h2 className="section-title">🏆 Achievement Badges</h2>
            <div className="badges-grid">
              {BADGES.map((badge, i) => {
                const earned = profile.badges?.includes(badge.id);
                return (
                  <motion.div
                    key={badge.id}
                    className={`badge-card glass-card ${earned ? 'earned' : 'locked-badge'}`}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <div className="badge-icon">{earned ? badge.icon : '🔒'}</div>
                    <div className="badge-name">{badge.name}</div>
                    <div className="badge-desc">{badge.desc}</div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}
