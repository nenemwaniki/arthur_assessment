import { useState, useRef } from 'react';
import { scoreDragDrop } from '../../utils/scoring';
import './DragDrop.css';

const ITEMS = [
  { id: 'apple',  emoji: '🍎', correctZone: 'fruit'   },
  { id: 'car',    emoji: '🚗', correctZone: 'vehicle' },
  { id: 'ball',   emoji: '⚽', correctZone: 'sport'   },
];

const ZONES = [
  { id: 'fruit',   label: 'Fruit'   },
  { id: 'vehicle', label: 'Vehicle' },
  { id: 'sport',   label: 'Sport'   },
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function DragDrop({ onComplete }) {
  // Shuffle zone order so it's not always left-to-right in the "obvious" order
  const [zones]      = useState(() => shuffle(ZONES));
  const [items]      = useState(() => shuffle(ITEMS));

  // placements: { itemId: zoneId }
  const [placements, setPlacements] = useState({});
  const [dragging,   setDragging]   = useState(null); // itemId
  const [ghostPos,   setGhostPos]   = useState({ x: 0, y: 0 });

  const zoneRefs = useRef({});
  const doneRef  = useRef(false);

  // ── Drag lifecycle ────────────────────────────────────────────────────────
  function handlePointerDown(e, itemId) {
    // Allow re-dragging placed items (remove from zone)
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(itemId);
    setGhostPos({ x: e.clientX, y: e.clientY });
  }

  function handlePointerMove(e, itemId) {
    if (dragging !== itemId) return;
    setGhostPos({ x: e.clientX, y: e.clientY });
  }

  function handlePointerUp(e, itemId) {
    if (dragging !== itemId) return;

    // Check if pointer is over a drop zone
    let droppedZone = null;
    for (const zone of zones) {
      const el = zoneRefs.current[zone.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        e.clientX >= rect.left && e.clientX <= rect.right &&
        e.clientY >= rect.top  && e.clientY <= rect.bottom
      ) {
        droppedZone = zone.id;
        break;
      }
    }

    if (droppedZone) {
      setPlacements(prev => {
        // Remove any other item already in this zone (push it back to unplaced)
        const cleared = Object.fromEntries(
          Object.entries(prev).filter(([, z]) => z !== droppedZone)
        );
        const next = { ...cleared, [itemId]: droppedZone };

        // Check if all placed
        if (Object.keys(next).length >= ITEMS.length) {
          doneRef.current = true;
          const correct = ITEMS.filter(item => next[item.id] === item.correctZone).length;
          const score   = scoreDragDrop(correct);
          setTimeout(() => {
            onComplete(score, `Placed ${correct} of ${ITEMS.length} items correctly`);
          }, 600);
        }

        return next;
      });
    }

    setDragging(null);
  }

  const ghostItem = dragging ? ITEMS.find(i => i.id === dragging) : null;

  return (
    <div className="dd-wrap">

      {/* Source items */}
      <div className="dd-sources">
        {items.map(item => {
          const placed     = placements[item.id];
          const isDragging = dragging === item.id;
          return (
            <div
              key={item.id}
              className={`dd-source ${placed ? 'dd-source--placed' : ''} ${isDragging ? 'dd-source--dragging' : ''}`}
              onPointerDown={e => handlePointerDown(e, item.id)}
              onPointerMove={e => handlePointerMove(e, item.id)}
              onPointerUp={e => handlePointerUp(e, item.id)}
              onContextMenu={e => e.preventDefault()}
            >
              {placed ? <span className="dd-placed-check">✓</span> : item.emoji}
            </div>
          );
        })}
      </div>

      <div className="dd-arrow">↓ drag to the right box ↓</div>

      {/* Drop zones */}
      <div className="dd-zones">
        {zones.map(zone => {
          const placedItem = ITEMS.find(i => placements[i.id] === zone.id);
          const isCorrect  = placedItem && placedItem.correctZone === zone.id;
          return (
            <div
              key={zone.id}
              ref={el => { zoneRefs.current[zone.id] = el; }}
              className={`dd-zone ${placedItem ? (isCorrect ? 'dd-zone--correct' : 'dd-zone--wrong') : 'dd-zone--empty'}`}
            >
              <span className="dd-zone-emoji">
                {placedItem ? placedItem.emoji : '?'}
              </span>
              <span className="dd-zone-label">{zone.label}</span>
            </div>
          );
        })}
      </div>

      {/* Ghost element — follows pointer */}
      {ghostItem && (
        <div
          className="dd-ghost"
          style={{
            left: ghostPos.x - 40,
            top:  ghostPos.y - 40,
          }}
        >
          {ghostItem.emoji}
        </div>
      )}
    </div>
  );
}
