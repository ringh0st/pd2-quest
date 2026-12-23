// Mock scores over time: the overall score (solid, round markers) and the score on what was already studied
// (dashed, square markers), on one 0–100% axis with the pass mark. Every point is a link to that attempt, with its
// own label for screen readers and a tooltip on hover or focus. The list under the chart is the table view.
import { useState } from 'react';

const W = 340, H = 190, L = 34, R = 66, T = 14, B = 26;

export function ScoreChart({ exams, passing, studiedScores, hrefOf }) {
  const [tip, setTip] = useState(null);
  if (exams.length < 2) return null;
  const n = exams.length;
  const x = (i) => L + (n === 1 ? 0 : (i / (n - 1)) * (W - L - R));
  const y = (v) => T + (1 - v / 100) * (H - T - B);
  const path = (vals) => vals.map((v, i) => (v == null ? null : `${x(i)},${y(v)}`)).filter(Boolean).map((p, k) => `${k ? 'L' : 'M'}${p}`).join(' ');
  const overall = exams.map((e) => e.score);
  const studied = studiedScores;
  const hasStudied = studied.some((v) => v != null);
  const lastOf = (vals) => { for (let i = vals.length - 1; i >= 0; i--) if (vals[i] != null) return i; return -1; };
  const date = (t) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  const ends = [{ vals: overall, label: 'Overall', cls: 'sc-all' }, ...(hasStudied ? [{ vals: studied, label: 'Studied', cls: 'sc-studied' }] : [])]
    .map((s) => ({ ...s, i: lastOf(s.vals) }));
  // keep the two end labels apart
  if (ends.length === 2 && Math.abs(y(ends[0].vals[ends[0].i]) - y(ends[1].vals[ends[1].i])) < 14) {
    const up = ends[0].vals[ends[0].i] >= ends[1].vals[ends[1].i] ? 0 : 1;
    ends[up].dy = -8; ends[1 - up].dy = 8;
  }
  return (
    <figure className="score-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Mock exam scores over time">
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line className="sc-grid" x1={L} x2={W - R} y1={y(v)} y2={y(v)} />
            <text className="sc-axis" x={L - 6} y={y(v)} textAnchor="end" dominantBaseline="central">{v}%</text>
          </g>
        ))}
        <line className="sc-pass" x1={L} x2={W - R} y1={y(passing)} y2={y(passing)} />
        <text className="sc-axis sc-pass-label" x={L + 2} y={y(passing) - 5}>pass {passing}%</text>
        <text className="sc-axis" x={x(0)} y={H - 6} textAnchor="start">{date(exams[0].at)}</text>
        <text className="sc-axis" x={x(n - 1)} y={H - 6} textAnchor="end">{date(exams[n - 1].at)}</text>
        {hasStudied && <path className="sc-line sc-studied" d={path(studied)} />}
        <path className="sc-line sc-all" d={path(overall)} />
        {exams.map((e, i) => (
          <a key={e.at} href={hrefOf(e)} className="sc-pt"
            aria-label={`${date(e.at)}: ${e.score}% overall${studied[i] != null ? `, ${studied[i]}% on what you'd studied` : ''}`}
            onMouseEnter={() => setTip(i)} onMouseLeave={() => setTip(null)} onFocus={() => setTip(i)} onBlur={() => setTip(null)}>
            <rect className="sc-hit" x={x(i) - 12} y={T} width={24} height={H - T - B} />
            {studied[i] != null && <rect className="sc-mark sc-studied" x={x(i) - 4} y={y(studied[i]) - 4} width={8} height={8} rx={1.5} />}
            <circle className="sc-mark sc-all" cx={x(i)} cy={y(e.score)} r={4.5} />
          </a>
        ))}
        {ends.map((s) => s.i >= 0 && (
          <text key={s.label} className="sc-end" x={x(s.i) + 9} y={y(s.vals[s.i]) + (s.dy ?? 0)} dominantBaseline="central">{s.label} {s.vals[s.i]}%</text>
        ))}
        {tip != null && (() => {
          const tx = Math.min(Math.max(x(tip), L + 52), W - R - 20);
          return (
            <g className="sc-tip" pointerEvents="none">
              <rect x={tx - 54} y={T} width={108} height={studied[tip] != null ? 40 : 26} rx={8} />
              <text x={tx} y={T + 13} textAnchor="middle">{date(exams[tip].at)} · {overall[tip]}%</text>
              {studied[tip] != null && <text x={tx} y={T + 29} textAnchor="middle">studied: {studied[tip]}%</text>}
            </g>
          );
        })()}
      </svg>
      {hasStudied && (
        <figcaption className="sc-legend small">
          <span><svg width="22" height="10" aria-hidden="true"><line className="sc-line sc-all" x1="1" x2="21" y1="5" y2="5" /><circle className="sc-mark sc-all" cx="11" cy="5" r="3.5" /></svg> Overall</span>
          <span><svg width="22" height="10" aria-hidden="true"><line className="sc-line sc-studied" x1="1" x2="21" y1="5" y2="5" /><rect className="sc-mark sc-studied" x="8" y="2" width="6" height="6" rx="1" /></svg> On what you’d studied</span>
        </figcaption>
      )}
    </figure>
  );
}
