const SECTION_META = {
  2: {
    emoji:    '🖐️',
    title:    'Fine Motor Skills',
    subtitle: 'Section 1 of 2',
    description: 'These activities check how you tap, press, and scroll on a touchscreen.',
    tests: ['Reaction Tap', 'Accuracy Tap', 'Scroll Test', 'Long Press'],
  },
  3: {
    emoji:    '🧠',
    title:    'Cognitive Skills',
    subtitle: 'Section 2 of 2',
    description: 'These activities check how you recognise, match, and respond to things on screen.',
    tests: ['Image Recall', 'Symbol Matching', 'Preference (2)', 'Preference (4)', 'Verb–Noun', 'Verb–Noun–Adj', 'Audio Wait'],
  },
};

export default function SectionHeader({ section, onBegin }) {
  const meta = SECTION_META[section];

  return (
    <div className="screen fade-in">
      <div className="card stack" style={{ gap: '1.5rem' }}>
        <div className="emoji-xl">{meta.emoji}</div>

        <div className="stack" style={{ gap: '.4rem' }}>
          <span className="label">{meta.subtitle}</span>
          <h2>{meta.title}</h2>
          <p>{meta.description}</p>
        </div>

        <ul style={{ listStyle: 'none', textAlign: 'left', padding: 0 }}>
          {meta.tests.map((t, i) => (
            <li key={t} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '.75rem',
              padding: '.5rem 0',
              borderBottom: i < meta.tests.length - 1 ? '1px solid var(--border)' : 'none',
              color: 'var(--text-secondary)',
              fontSize: '.95rem',
            }}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '1.6rem',
                height: '1.6rem',
                borderRadius: '50%',
                background: 'var(--accent-light)',
                color: 'var(--accent)',
                fontSize: '.75rem',
                fontWeight: '700',
                flexShrink: 0,
              }}>{i + 1}</span>
              {t}
            </li>
          ))}
        </ul>

        <button className="btn btn-primary btn-full" onClick={onBegin}>
          Begin →
        </button>
      </div>
    </div>
  );
}
