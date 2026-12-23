// Centered lines of text for a node on the knowledge map.
export function MapLabel({ x, y, lines, size = 13, weight = 900, className }) {
  const step = size + 3;
  return lines.map((line, i) => (
    <text key={i} className={className} x={x} y={y + (i - (lines.length - 1) / 2) * step} textAnchor="middle" dominantBaseline="central" fontSize={size} fontWeight={weight}>{line}</text>
  ));
}

/** A small gold star: something from here is in the Notebook. */
export function SavedStar({ x, y }) {
  return (
    <g className="km-star" aria-hidden="true">
      <circle cx={x} cy={y} r={10} />
      <text x={x} y={y + 0.5} textAnchor="middle" dominantBaseline="central" fontSize={11}>★</text>
    </g>
  );
}
