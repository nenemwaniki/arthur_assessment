import { useState } from 'react';
import './Placeholder.css';

// Generic placeholder used by all stub test components.
// Simulates a real test: shows an activity area, lets Arthur tap
// "Complete Activity" to signal done (calls onComplete), then shows
// a done state. The Next button in TestShell becomes enabled.
export default function Placeholder({ label, emoji, onComplete, defaultScore = 7 }) {
  const [done, setDone] = useState(false);

  function handleComplete() {
    setDone(true);
    onComplete(defaultScore, `Simulated result for ${label}`);
  }

  if (done) {
    return (
      <div className="ph-card ph-card--done fade-in">
        <span className="ph-emoji">✅</span>
        <p className="ph-done-text">Activity recorded — press <strong>Next</strong> to continue.</p>
      </div>
    );
  }

  return (
    <div className="ph-card fade-in">
      <span className="ph-emoji">{emoji}</span>
      <p className="ph-label">{label}</p>
      <p className="ph-sub">This activity is coming soon. Tap the button below to simulate completing it.</p>
      <button className="btn btn-primary ph-btn" onClick={handleComplete}>
        Complete Activity
      </button>
    </div>
  );
}
