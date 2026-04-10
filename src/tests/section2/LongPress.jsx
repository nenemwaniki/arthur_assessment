import { useState, useRef, useEffect } from 'react';
import { scoreLongPress } from '../../utils/scoring';
import './LongPress.css';

const HOLD_MS        = 3000;  // target hold duration
const CIRCUMFERENCE  = 2 * Math.PI * 54; // r=54 in the SVG viewBox="0 0 120 120"

export default function LongPress({ onComplete }) {
  // phase: 'idle' | 'holding' | 'success'
  const [phase, setPhase]       = useState('idle');
  const [progress, setProgress] = useState(0);       // 0–100
  const [bestMs, setBestMs]     = useState(0);        // longest hold so far
  const [attempts, setAttempts] = useState(0);

  const pressStartRef  = useRef(null);
  const rafRef         = useRef(null);
  const bestMsRef      = useRef(0);
  const doneRef        = useRef(false); // guard against double-fire on success

  useEffect(() => () => {
    cancelAnimationFrame(rafRef.current);
  }, []);

  // ── Animation loop ────────────────────────────────────────────────────────
  function animate() {
    const elapsed = Date.now() - pressStartRef.current;
    const pct     = Math.min(100, (elapsed / HOLD_MS) * 100);
    setProgress(pct);

    if (elapsed >= HOLD_MS) {
      handleSuccess();
    } else {
      rafRef.current = requestAnimationFrame(animate);
    }
  }

  function handleSuccess() {
    if (doneRef.current) return;
    doneRef.current = true;
    cancelAnimationFrame(rafRef.current);
    bestMsRef.current = HOLD_MS;
    setBestMs(HOLD_MS);
    setProgress(100);
    setPhase('success');
    onComplete(10, 'Held for 3 seconds — full score');
  }

  // ── Pointer handlers ─────────────────────────────────────────────────────
  function handlePointerDown(e) {
    if (phase === 'success') return;
    e.preventDefault();
    // Capture the pointer so pointermove/up fire even if finger drifts slightly
    e.currentTarget.setPointerCapture(e.pointerId);
    pressStartRef.current = Date.now();
    setPhase('holding');
    rafRef.current = requestAnimationFrame(animate);
  }

  function handlePointerUp(e) {
    if (phase !== 'holding') return;
    cancelAnimationFrame(rafRef.current);
    const elapsed = Date.now() - pressStartRef.current;
    const best    = Math.max(bestMsRef.current, elapsed);
    bestMsRef.current = best;
    setBestMs(best);
    setProgress(0);
    setAttempts(a => a + 1);
    setPhase('idle');

    const score = scoreLongPress(best);
    const secs  = (best / 1000).toFixed(1);
    onComplete(score, `Best hold: ${secs}s`);
  }

  // ── Derived display values ────────────────────────────────────────────────
  const dashFilled  = (progress / 100) * CIRCUMFERENCE;
  const ringColor   = phase === 'success' ? 'var(--success)' : 'var(--accent)';
  const bestSecs    = (bestMs / 1000).toFixed(1);

  const btnLabel = phase === 'success' ? '✅'
                 : phase === 'holding' ? `${Math.round((progress / 100) * HOLD_MS / 1000 * 10) / 10}s`
                 : attempts > 0        ? 'Hold again'
                 : 'Hold';

  return (
    <div className="lp-wrap">
      {/* Instruction reminder */}
      <p className="lp-sub">
        {phase === 'success'
          ? 'Held for 3 seconds!'
          : phase === 'holding'
          ? 'Keep holding…'
          : attempts > 0
          ? `Best so far: ${bestSecs}s — hold for 3s to score full marks`
          : 'Press and hold the button for 3 seconds'}
      </p>

      {/* Ring + button */}
      <div className="lp-ring-wrap">
        <svg
          className="lp-ring-svg"
          viewBox="0 0 120 120"
          aria-hidden="true"
        >
          {/* Track */}
          <circle
            cx="60" cy="60" r="54"
            fill="none"
            stroke="var(--border)"
            strokeWidth="8"
          />
          {/* Progress arc */}
          <circle
            cx="60" cy="60" r="54"
            fill="none"
            stroke={ringColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${dashFilled} ${CIRCUMFERENCE}`}
            transform="rotate(-90 60 60)"
            style={{ transition: phase === 'idle' ? 'stroke-dasharray .25s ease' : 'none' }}
          />
        </svg>

        <button
          type="button"
          className={[
            'lp-btn',
            phase === 'holding' && 'lp-btn--holding',
            phase === 'success' && 'lp-btn--success',
          ].filter(Boolean).join(' ')}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onContextMenu={e => e.preventDefault()}
          disabled={phase === 'success'}
        >
          {btnLabel}
        </button>
      </div>

      {/* Attempt history dots */}
      {attempts > 0 && phase !== 'success' && (
        <div className="lp-attempts">
          {Array.from({ length: attempts }, (_, i) => (
            <div key={i} className="lp-attempt-dot" />
          ))}
          <span className="lp-attempt-lbl">
            {attempts} {attempts === 1 ? 'attempt' : 'attempts'}
          </span>
        </div>
      )}
    </div>
  );
}
