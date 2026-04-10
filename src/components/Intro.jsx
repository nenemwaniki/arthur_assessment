export default function Intro({ onStart }) {
  return (
    <div className="screen fade-in">
      <div className="card stack" style={{ gap: '1.5rem' }}>
        <div className="emoji-xl">🎯</div>

        <div className="stack" style={{ gap: '.5rem' }}>
          <span className="label">Assistive Technology Assessment</span>
          <h1>Hi Arthur</h1>
          <p style={{ fontSize: '1.1rem' }}>
            This is a short set of activities to help find the best tech tools for you.
            Take your time — there are no wrong answers.
          </p>
        </div>

        <div className="card" style={{ background: 'var(--accent-light)', border: 'none', padding: '1rem 1.25rem' }}>
          <p style={{ color: 'var(--accent-dark)', fontSize: '.95rem' }}>
            You'll do <strong>11 short activities</strong>. Each one takes about a minute.
            You can retry or skip any activity at any time.
          </p>
        </div>

        <button className="btn btn-primary btn-full" onClick={onStart}>
          Let's Start →
        </button>
      </div>
    </div>
  );
}
