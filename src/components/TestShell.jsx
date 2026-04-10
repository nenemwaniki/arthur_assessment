import { useState } from 'react';
import './TestShell.css';

// ── Sub-components ────────────────────────────────────────────────────────────

function ProgressBar({ pct, index, total }) {
  return (
    <div className="ts-progress-wrap no-print">
      <div className="ts-progress-track">
        <div className="ts-progress-fill" style={{ width: `${pct}%` }} />
      </div>
      <span className="ts-progress-label">{index} / {total}</span>
    </div>
  );
}

function TestHeader({ section, label }) {
  return (
    <div className="ts-header">
      <span className="label">Section {section}</span>
      <h2 className="ts-title">{label}</h2>
    </div>
  );
}

// Shown before the test starts — instruction + Ready button
function InstructionScreen({ emoji, label, instruction, onReady }) {
  return (
    <div className="screen fade-in">
      <div className="card ts-instruction-card stack">
        <div className="ts-instruction-emoji">{emoji}</div>

        <div className="stack" style={{ gap: '.4rem' }}>
          <h2>{label}</h2>
          <p className="ts-instruction-text">{instruction}</p>
        </div>

        <div className="ts-instruction-hint">
          Take your time — there's no rush.
        </div>

        <button className="btn btn-primary btn-full ts-ready-btn" onClick={onReady}>
          I'm Ready →
        </button>
      </div>
    </div>
  );
}

// Nav bar shown during the active test phase
function NavBar({ onRetry, onSkip, onNext, nextEnabled }) {
  return (
    <div className="ts-nav no-print">
      <button
        className="btn btn-ghost ts-nav-btn"
        onClick={onRetry}
        title="Start this activity again"
      >
        ↩ Retry
      </button>
      <button
        className="btn btn-ghost ts-nav-btn"
        onClick={onSkip}
        title="Skip and move on"
      >
        Skip ⏭
      </button>
      <button
        className="btn ts-nav-btn ts-next-btn"
        onClick={onNext}
        disabled={!nextEnabled}
        title={nextEnabled ? 'Continue' : 'Complete the activity first'}
      >
        Next →
      </button>
    </div>
  );
}

// Score badge with contextual colour
function ScoreBadge({ score, status }) {
  const cls = status === 'success' ? 'high'
            : status === 'partial' ? 'mid'
            : status === 'fail'    ? 'low'
            : 'skip';
  const display = status === 'skip' ? '–' : `${score}`;
  return (
    <div className={`ts-score-badge score-badge ${cls}`}>
      <span className="ts-score-number">{display}</span>
      {status !== 'skip' && <span className="ts-score-denom">/10</span>}
    </div>
  );
}

// Feedback card shown after test completes / is skipped
function FeedbackCard({ result, onRetry, onAdvance }) {
  const { score, status, note, label } = result;

  const config = {
    success: {
      icon:    '✅',
      heading: 'Nice work!',
      message: `You scored well on ${label}.`,
      cls:     'ts-feedback--success',
      nextLabel: 'Continue →',
    },
    partial: {
      icon:    '⚠️',
      heading: 'Good effort',
      message: `You got a partial score on ${label}.`,
      cls:     'ts-feedback--partial',
      nextLabel: 'Continue →',
    },
    fail: {
      icon:    '❌',
      heading: 'Keep going',
      message: `${label} was tricky — that's okay.`,
      cls:     'ts-feedback--fail',
      nextLabel: 'Continue →',
    },
    skip: {
      icon:    '⏭️',
      heading: 'Skipped',
      message: `${label} was skipped.`,
      cls:     'ts-feedback--skip',
      nextLabel: 'Continue →',
    },
  };

  const { icon, heading, message, cls, nextLabel } = config[status] ?? config.fail;

  return (
    <div className="screen">
      <div className={`card ts-feedback ${cls} fade-in`}>
        {/* Top row: icon + text + score */}
        <div className="ts-feedback-top">
          <span className="ts-feedback-icon">{icon}</span>
          <div className="ts-feedback-body">
            <h3 className="ts-feedback-heading">{heading}</h3>
            <p  className="ts-feedback-message">{message}</p>
          </div>
          <ScoreBadge score={score} status={status} />
        </div>

        {/* Engagement note */}
        {note && note !== 'Not attempted' && (
          <p className="ts-feedback-note">{note}</p>
        )}

        {/* Score bar (visual representation) */}
        {status !== 'skip' && (
          <div className="ts-score-bar-wrap">
            <div className="ts-score-bar-track">
              <div
                className={`ts-score-bar-fill ts-score-bar--${status}`}
                style={{ width: `${score * 10}%` }}
              />
            </div>
            <span className="ts-score-bar-label">{score} out of 10</span>
          </div>
        )}

        {/* Actions */}
        <div className="ts-feedback-actions no-print">
          <button className="btn btn-ghost ts-feedback-retry" onClick={onRetry}>
            ↩ Retry
          </button>
          <button className="btn btn-primary ts-feedback-next" onClick={onAdvance}>
            {nextLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── TestShell ─────────────────────────────────────────────────────────────────
//
// Internal phases (per test instance — reset via React key prop in App.js):
//   'instruction' → 'active' → (parent sets screen='feedback')
//
// onComplete interception: TestShell renders TestComponent with its own
// handleTestComplete, stores the result, enables Next. Pressing Next calls
// the parent's onComplete to persist the score and trigger feedback.

export default function TestShell({
  screen,
  section,
  testIndex,
  testLabel,
  instruction,
  emoji,
  overallIndex,
  totalTests,
  progressPct,
  lastResult,
  TestComponent,
  onComplete,
  onSkip,
  onRetry,
  onAdvance,
}) {
  const [phase, setPhase] = useState('instruction'); // 'instruction' | 'active'
  const [pendingResult, setPendingResult] = useState(null); // { score, note }

  // Test component calls this when it's done
  function handleTestComplete(score, note = '') {
    setPendingResult({ score, note });
  }

  // Arthur presses Next — persists result and advances to feedback
  function handleNext() {
    if (!pendingResult) return;
    onComplete(pendingResult.score, pendingResult.note);
  }

  // ── Feedback screen ──────────────────────────────────────────────────────
  if (screen === 'feedback' && lastResult) {
    return (
      <FeedbackCard
        result={lastResult}
        onRetry={onRetry}
        onAdvance={onAdvance}
      />
    );
  }

  // ── Instruction screen ───────────────────────────────────────────────────
  if (phase === 'instruction') {
    return (
      <>
        <div className="ts-progress-container no-print">
          <ProgressBar pct={progressPct} index={overallIndex} total={totalTests} />
        </div>
        <InstructionScreen
          emoji={emoji}
          label={testLabel}
          instruction={instruction}
          onReady={() => setPhase('active')}
        />
      </>
    );
  }

  // ── Active test screen ───────────────────────────────────────────────────
  return (
    <div className="ts-active-screen screen fade-in">
      <div className="ts-active-inner">
        <ProgressBar pct={progressPct} index={overallIndex} total={totalTests} />
        <TestHeader section={section} label={testLabel} />

        {/* Test component — gets its own wrapped onComplete */}
        <div className="ts-content">
          <TestComponent onComplete={handleTestComplete} />
        </div>

        {/* Completion nudge — shown when test is done but Next not yet pressed */}
        {pendingResult && (
          <div className="ts-done-nudge fade-in no-print">
            Activity complete — press <strong>Next</strong> when you're ready.
          </div>
        )}

        <NavBar
          onRetry={onRetry}
          onSkip={onSkip}
          onNext={handleNext}
          nextEnabled={pendingResult !== null}
        />
      </div>
    </div>
  );
}
