// ── Report summary generation ─────────────────────────────────────────────────

const RANGE_TEXT = {
  high:    'Performed strongly — demonstrates clear ability',
  mid:     'Showed partial ability — some support may help',
  low:     'Found this challenging — recommend further observation',
  veryLow: 'Was unable to complete — not yet ready for this skill',
};

function rangeKey(avg) {
  if (avg === null) return null;
  if (avg >= 8) return 'high';
  if (avg >= 5) return 'mid';
  if (avg >= 2) return 'low';
  return 'veryLow';
}

function sectionAvg(sectionScores, skipped, sectionNum) {
  const counted = Object.entries(sectionScores).filter(([k, v]) => {
    return !skipped.includes(`s${sectionNum}${k}`) && v !== null;
  });
  if (counted.length === 0) return null;
  return Math.round(counted.reduce((sum, [, v]) => sum + v, 0) / counted.length);
}

/**
 * Generate a plain-English summary paragraph for the report.
 * @param {object} scores - { section2: {...}, section3: {...} }
 * @param {string[]} skipped - array of test IDs like "s2t1"
 * @returns {string}
 */
export function getSummaryText(scores, skipped) {
  const s2Avg = sectionAvg(scores.section2, skipped, 2);
  const s3Avg = sectionAvg(scores.section3, skipped, 3);

  const s2Key = rangeKey(s2Avg);
  const s3Key = rangeKey(s3Avg);

  const skippedCount = skipped.length;

  let parts = [];

  if (s2Key) {
    parts.push(`Fine motor skills: ${RANGE_TEXT[s2Key]} (average ${s2Avg}/10).`);
  }

  if (s3Key) {
    parts.push(`Cognitive skills: ${RANGE_TEXT[s3Key]} (average ${s3Avg}/10).`);
  }

  if (skippedCount > 0) {
    parts.push(`${skippedCount} ${skippedCount === 1 ? 'activity was' : 'activities were'} skipped and scored 0.`);
  }

  if (parts.length === 0) {
    return 'No activities were completed.';
  }

  // Add an overall recommendation line
  const allAvgs = [s2Avg, s3Avg].filter(v => v !== null);
  if (allAvgs.length > 0) {
    const overall = Math.round(allAvgs.reduce((a, b) => a + b, 0) / allAvgs.length);
    const okKey = rangeKey(overall);
    if (okKey === 'high') {
      parts.push('Overall: Arthur appears ready to benefit from a smartwatch-based AAC device.');
    } else if (okKey === 'mid') {
      parts.push('Overall: Arthur shows potential — targeted practice and a trial period are recommended.');
    } else {
      parts.push('Overall: Further assessment and preparation are advised before introducing a wearable AAC device.');
    }
  }

  return parts.join(' ');
}
