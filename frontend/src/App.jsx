import { useState } from 'react';
import Onboarding from './components/Onboarding/Onboarding';
import Dashboard from './components/Dashboard/Dashboard';
import SimulationHub from './components/Simulation/SimulationHub';
import FeedbackModal from './components/Feedback/FeedbackModal';
import './index.css';

const VIEWS = { ONBOARDING: 'onboarding', DASHBOARD: 'dashboard', SIMULATION: 'simulation' };

function App() {
  const [view, setView] = useState(VIEWS.ONBOARDING);
  const [userProfile, setUserProfile] = useState(null);
  const [activeSimulation, setActiveSimulation] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const handleOnboardingComplete = (profile) => {
    setUserProfile(profile);
    setView(VIEWS.DASHBOARD);
  };

  const handleStartSimulation = (sim) => {
    setActiveSimulation(sim);
    setView(VIEWS.SIMULATION);
  };

  const handleSimulationResult = async (result) => {
    setFeedback(result);
    if (!userProfile) return;

    try {
      const payload = {
        action: result.action,
        caught: result.caught,
        response_time: result.responseTime
      };

      // Send result to backend
      const res = await fetch(`http://localhost:8000/api/simulations/${activeSimulation.id}/result?name=${encodeURIComponent(userProfile.name)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        // Fetch updated profile
        const profileRes = await fetch(`http://localhost:8000/api/profile/${encodeURIComponent(userProfile.name)}`);
        if (profileRes.ok) {
          const updatedProfile = await profileRes.json();
          setUserProfile(updatedProfile);
        }
      }
    } catch (err) {
      console.error("Failed to sync simulation result:", err);
    }
  };

  const closeFeedback = () => {
    setFeedback(null);
    setView(VIEWS.DASHBOARD);
  };

  return (
    <div className="app-wrapper">
      {view === VIEWS.ONBOARDING && (
        <Onboarding onComplete={handleOnboardingComplete} />
      )}
      {view === VIEWS.DASHBOARD && userProfile && (
        <Dashboard
          profile={userProfile}
          onStartSimulation={handleStartSimulation}
        />
      )}
      {view === VIEWS.SIMULATION && activeSimulation && (
        <SimulationHub
          simulation={activeSimulation}
          profile={userProfile}
          onResult={handleSimulationResult}
          onBack={() => setView(VIEWS.DASHBOARD)}
        />
      )}
      {feedback && (
        <FeedbackModal
          feedback={feedback}
          onClose={closeFeedback}
        />
      )}
    </div>
  );
}

export default App;
