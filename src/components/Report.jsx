import { getSummaryText } from '../utils/report';

function scoreBadgeClass(score, isSkipped) {
  if (isSkipped || score === null) return 'skip';
  if (score >= 8) return 'high';
  if (score >= 4) return 'mid';
  return 'low';
}

function sectionAverage(sectionScores, skipped, sectionNum) {
  const entries = Object.entries(sectionScores);
  const counted = entries.filter(([k, v]) => {
    const id = `s${sectionNum}${k}`;
    return !skipped.includes(id) && v !== null;
  });
  if (counted.length === 0) return null;
  const sum = counted.reduce((acc, [, v]) => acc + v, 0);
  return Math.round(sum / counted.length);
}

function TestRow({ label, score, note, isSkipped }) {
  const cls = scoreBadgeClass(score, isSkipped);
  const displayScore = score !== null ? score : '–';
  const statusText = isSkipped ? 'Not Attempted' : score === null ? 'Not scored' : '';

  return (
    <div style={{
      display: 'flex',
      alignItems: 'flex-start',
      gap: '1rem',
      padding: '.75rem 0',
      borderBottom: '1px solid var(--border)',
    }}>
      <span className={`score-badge ${cls}`} style={{ flexShrink: 0 }}>
        {displayScore}{score !== null && !isSkipped ? '/10' : ''}
      </span>
      <div style={{ flex: 1, textAlign: 'left' }}>
        <p style={{ color: 'var(--text-primary)', fontWeight: 600, margin: 0, fontSize: '1rem' }}>
          {label}
        </p>
        {statusText && (
          <p style={{ fontSize: '.85rem', color: 'var(--text-muted)', margin: '.1rem 0 0' }}>
            {statusText}
          </p>
        )}
        {note && !isSkipped && (
          <p style={{ fontSize: '.85rem', color: 'var(--text-secondary)', margin: '.1rem 0 0', fontStyle: 'italic' }}>
            {note}
          </p>
        )}
      </div>
    </div>
  );
}

function SectionBlock({ title, sectionNum, sectionScores, sectionNotes, skipped, registry }) {
  const tests = registry.filter(t => t.section === sectionNum);
  const avg   = sectionAverage(sectionScores, skipped, sectionNum);
  const avgCls = avg === null ? 'skip' : avg >= 8 ? 'high' : avg >= 4 ? 'mid' : 'low';

  return (
    <div className="card" style={{ marginBottom: '1.5rem', textAlign: 'left' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <h3>Section {sectionNum}: {title}</h3>
        {avg !== null && (
          <div style={{ textAlign: 'right' }}>
            <span className="label" style={{ display: 'block' }}>Average</span>
            <span className={`score-badge ${avgCls}`} style={{ marginTop: '.25rem' }}>
              {avg}/10
            </span>
          </div>
        )}
      </div>

      {tests.map(t => (
        <TestRow
          key={t.key}
          label={t.label}
          score={sectionScores[t.key]}
          note={sectionNotes[t.key]}
          isSkipped={skipped.includes(`s${sectionNum}${t.key}`)}
        />
      ))}
    </div>
  );
}

export default function Report({ scores, notes, skipped, startTime, endTime, registry }) {
  const dateStr = startTime
    ? new Date(startTime).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  const s2Avg = sectionAverage(scores.section2, skipped, 2);
  const s3Avg = sectionAverage(scores.section3, skipped, 3);
  const overallAvg = [s2Avg, s3Avg].filter(v => v !== null);
  const overall = overallAvg.length > 0
    ? Math.round(overallAvg.reduce((a, b) => a + b, 0) / overallAvg.length)
    : null;

  const summaryText = getSummaryText(scores, skipped);

  return (
    <div className="screen fade-in" style={{ justifyContent: 'flex-start', paddingTop: '2rem' }}>
      {/* Report header */}
      <div style={{ width: '100%', maxWidth: 560, marginBottom: '2rem', textAlign: 'center' }}>
        <span className="label">Assistive Technology Assessment</span>
        <h1 style={{ marginTop: '.5rem' }}>Arthur's Report</h1>
        <p style={{ marginTop: '.25rem', fontSize: '.95rem' }}>{dateStr}</p>
        {overall !== null && (
          <div style={{ marginTop: '1rem' }}>
            <span className="label">Overall Average</span>
            <div className={`score-badge ${overall >= 8 ? 'high' : overall >= 4 ? 'mid' : 'low'}`}
              style={{ fontSize: '1.4rem', minWidth: '4rem', height: '4rem', margin: '.5rem auto 0', display: 'flex' }}>
              {overall}/10
            </div>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="card" style={{ width: '100%', maxWidth: 560, marginBottom: '1.5rem', textAlign: 'left' }}>
        <h3 style={{ marginBottom: '.5rem' }}>Summary</h3>
        <p style={{ lineHeight: 1.7 }}>{summaryText}</p>
      </div>

      {/* Section blocks */}
      <div style={{ width: '100%', maxWidth: 560 }}>
        <SectionBlock
          title="Fine Motor Skills"
          sectionNum={2}
          sectionScores={scores.section2}
          sectionNotes={notes.section2}
          skipped={skipped}
          registry={registry}
        />
        <SectionBlock
          title="Cognitive Skills"
          sectionNum={3}
          sectionScores={scores.section3}
          sectionNotes={notes.section3}
          skipped={skipped}
          registry={registry}
        />
      </div>

      {/* Print button */}
      <div className="no-print" style={{ width: '100%', maxWidth: 560, marginTop: '1rem' }}>
        <button
          className="btn btn-primary btn-full"
          onClick={() => window.print()}
        >
          🖨️ Print / Save as PDF
        </button>
      </div>

      {/* Print footer */}
      <div style={{ marginTop: '2rem', fontSize: '.8rem', color: 'var(--text-muted)', textAlign: 'center' }}>
        Arthur's AT Assessment &nbsp;·&nbsp; {dateStr}
      </div>
    </div>
  );
}
