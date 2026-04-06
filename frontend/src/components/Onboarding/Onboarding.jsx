import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import './Onboarding.css';

const questions = [
  {
    id: 'activity',
    type: 'multi',
    question: "What do you do most online?",
    emoji: '🌐',
    options: ['Shopping', 'Social Media', 'Banking', 'Work Email', 'Gaming'],
  },
  {
    id: 'trust',
    type: 'single',
    question: "Someone you don't know emails you a gift. Your reaction?",
    emoji: '🎁',
    options: ['Click immediately', 'Read carefully first', 'Ignore it', 'Report it'],
  },
  {
    id: 'urgency',
    type: 'slider',
    question: "How often do you act on 'Act NOW!' messages?",
    emoji: '⚡',
    min: 1,
    max: 10,
    label: ['Never', 'Sometimes', 'Always'],
  },
  {
    id: 'authority',
    type: 'slider',
    question: "How much do you trust emails from 'CEO' or 'IT Dept'?",
    emoji: '👔',
    min: 1,
    max: 10,
    label: ['Not at all', 'Somewhat', 'Completely'],
  },
  {
    id: 'name',
    type: 'text',
    question: "What should we call you, Agent?",
    emoji: '🕵️',
    placeholder: 'Enter your codename...',
  },
];

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({
    activity: [],
    trust: '',
    urgency: 5,
    authority: 5,
    name: '',
  });
  const [loading, setLoading] = useState(false);

  const current = questions[step];
  const progress = ((step) / questions.length) * 100;

  const updateAnswer = (key, value) => setAnswers(prev => ({ ...prev, [key]: value }));

  const toggleMulti = (key, option) => {
    setAnswers(prev => {
      const arr = prev[key];
      return { ...prev, [key]: arr.includes(option) ? arr.filter(o => o !== option) : [...arr, option] };
    });
  };

  const canAdvance = () => {
    if (current.type === 'multi') return answers[current.id].length > 0;
    if (current.type === 'single') return answers[current.id] !== '';
    if (current.type === 'text') return answers[current.id].trim().length > 0;
    return true;
  };

  const handleNext = async () => {
    if (step < questions.length - 1) {
      setStep(s => s + 1);
    } else {
      setLoading(true);
      try {
        const trustMap = { 'Click immediately': 'High', 'Read carefully first': 'Medium', 'Ignore it': 'Low', 'Report it': 'Low' };
        const payload = {
          risk_tolerance: answers.authority,
          impulsiveness: answers.urgency,
          trust_patterns: trustMap[answers.trust] || 'Medium',
          online_activity: answers.activity,
        };
        const res = await axios.post('http://localhost:8000/api/onboarding', payload);
        onComplete({ ...res.data, name: answers.name, xp: 0, level: 1, badges: [] });
      } catch {
        // If backend not available, use mock data
        const score = (answers.urgency + answers.authority) * 5;
        const weaknesses = [];
        if (answers.urgency > 6) weaknesses.push('Urgency Bias');
        if (answers.trust === 'Click immediately') weaknesses.push('Authority Bias');
        if (answers.activity.includes('Shopping')) weaknesses.push('Fake Deal Traps');
        onComplete({
          name: answers.name,
          vulnerability_score: Math.min(score, 95),
          weaknesses,
          personality_assigned: answers.urgency > 6 ? 'Aggressive Attacker' : 'Friendly Helper',
          xp: 0,
          level: 1,
          badges: [],
        });
      }
      setLoading(false);
    }
  };

  return (
    <div className="onboarding-page">
      <div className="onboarding-bg-grid" />
      <motion.div
        className="onboarding-card glass-card"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        {/* Header */}
        <div className="ob-header">
          <div className="ob-logo">
            <span className="ob-logo-icon">⚡</span>
            <span className="ob-logo-text">LogicLoop</span>
          </div>
          <p className="ob-subtitle">Building your cybersecurity profile...</p>
        </div>

        {/* Progress Bar */}
        <div className="ob-progress-track">
          <motion.div
            className="ob-progress-fill"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <p className="ob-step-count">Step {step + 1} of {questions.length}</p>

        {/* Question */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            className="ob-question-block"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.35 }}
          >
            <div className="ob-emoji">{current.emoji}</div>
            <h2 className="ob-question">{current.question}</h2>

            {/* Multi-select */}
            {current.type === 'multi' && (
              <div className="ob-options-grid">
                {current.options.map(opt => (
                  <button
                    key={opt}
                    className={`ob-option-chip ${answers[current.id].includes(opt) ? 'active' : ''}`}
                    onClick={() => toggleMulti(current.id, opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {/* Single-select */}
            {current.type === 'single' && (
              <div className="ob-options-list">
                {current.options.map(opt => (
                  <button
                    key={opt}
                    className={`ob-option-row ${answers[current.id] === opt ? 'active' : ''}`}
                    onClick={() => updateAnswer(current.id, opt)}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {/* Slider */}
            {current.type === 'slider' && (
              <div className="ob-slider-block">
                <div className="ob-slider-labels">
                  {current.label.map(l => <span key={l}>{l}</span>)}
                </div>
                <input
                  type="range" min={current.min} max={current.max}
                  value={answers[current.id]}
                  onChange={e => updateAnswer(current.id, Number(e.target.value))}
                  className="ob-slider"
                />
                <div className="ob-slider-value">{answers[current.id]} / {current.max}</div>
              </div>
            )}

            {/* Text */}
            {current.type === 'text' && (
              <input
                type="text"
                className="ob-text-input"
                placeholder={current.placeholder}
                value={answers[current.id]}
                onChange={e => updateAnswer(current.id, e.target.value)}
                onKeyDown={e => e.key === 'Enter' && canAdvance() && handleNext()}
              />
            )}
          </motion.div>
        </AnimatePresence>

        <button
          className="btn-primary ob-next-btn"
          onClick={handleNext}
          disabled={!canAdvance() || loading}
        >
          {loading ? 'Analyzing...' : step === questions.length - 1 ? '🚀 Launch Training' : 'Next →'}
        </button>
      </motion.div>
    </div>
  );
}
