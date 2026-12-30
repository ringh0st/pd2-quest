// "See everything": the whole knowledge map as one big round poster to scroll around and zoom: pinch on a touch
// screen, pinch on a trackpad or Ctrl/⌘ + wheel on a laptop, drag with a mouse, the − / + / fit buttons, or the
// + − 0 keys. A zoom keeps the point under the fingers (or the pointer) still.
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '../icons/Icon.jsx';
import { posterLayout, shortTitle, wrapLabel } from '../../engine/knowledgeMap.js';
import { themeOf } from '../../data/index.js';
import { MapLabel } from './MapLabel.jsx';

const at = (c, r, a) => [c + r * Math.cos(a), c + r * Math.sin(a)];

function Curve({ c, r1, a1, r2, a2, className, width }) {
  const [x1, y1] = at(c, r1, a1), [x2, y2] = at(c, r2, a2), [xm, ym] = at(c, (r1 + r2) / 2, a2);
  return <path className={className} d={`M${x1},${y1} Q${xm},${ym} ${x2},${y2}`} strokeWidth={width} />;
}

/** Text that runs outward along its angle, turned so it never reads upside down. */
function RadialText({ c, r, a, children, size, className, middle }) {
  const [x, y] = at(c, r, a);
  const left = Math.cos(a) < 0;
  const deg = (a * 180) / Math.PI + (left ? 180 : 0);
  return <text className={className} x={x} y={y} transform={`rotate(${deg} ${x} ${y})`} textAnchor={middle ? 'middle' : left ? 'end' : 'start'} dominantBaseline="central" fontSize={size}>{children}</text>;
}

const MAX_ZOOM = 2.5;
/** Where the map starts in the box: it sits in the middle while it is smaller than the box. */
const offset = (el, z, size = el.firstElementChild?.viewBox?.baseVal?.width ?? 0) => [Math.max(0, (el.clientWidth - size * z) / 2), Math.max(0, (el.clientHeight - size * z) / 2)];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function MapPoster({ sections, progress, isDone, examName }) {
  const map = useMemo(() => posterLayout(sections), [sections]);
  const box = useRef(null);
  const { center: c, radii } = map;
  const size = c * 2;
  const [zoom, setZoom] = useState(1);
  const [minZoom, setMinZoom] = useState(0.2);
  const zoomRef = useRef(1);
  const focus = useRef(null); // { fx, fy, px, py }: the map point that must stay under (px, py) after a zoom

  // Smallest zoom shows the whole map in the box
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    // The box fills the screen down to the bottom bar (or the window's bottom on a laptop), then fits the map in it
    const fill = () => {
      const nav = document.querySelector('.bottom-nav');
      const r = nav?.getBoundingClientRect();
      const navH = r && r.height && r.top > window.innerHeight * 0.6 ? window.innerHeight - r.top : 0; // only a bar along the bottom (a laptop's is a sidebar)
      const h = Math.max(320, Math.round(window.innerHeight - el.getBoundingClientRect().top - window.scrollY - navH - 16));
      if (Math.abs(el.clientHeight - h) > 2) el.style.height = `${h}px`;
    };
    const fit = () => setMinZoom(Math.min(1, Math.min(el.clientWidth, el.clientHeight) / size));
    fill(); fit();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
    ro?.observe(el);
    window.addEventListener('resize', fill);
    return () => { ro?.disconnect(); window.removeEventListener('resize', fill); };
  }, [size]);

  // Open on the whole map, centred; zoom in from there
  const opened = useRef(false);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el || opened.current || minZoom === 0.2) return;
    opened.current = true;
    zoomRef.current = minZoom; setZoom(minZoom);
    focus.current = { fx: c, fy: c, px: el.clientWidth / 2, py: el.clientHeight / 2 };
  }, [c, minZoom]);

  /** Zoom to `next`, keeping the point at (px, py) in the box (default: its middle) where it is. */
  const zoomTo = useCallback((next, px, py) => {
    const el = box.current;
    if (!el) return;
    const z = clamp(next, minZoom, MAX_ZOOM);
    const x = px ?? el.clientWidth / 2, y = py ?? el.clientHeight / 2;
    const [ox, oy] = offset(el, zoomRef.current);
    focus.current = { fx: (el.scrollLeft + x - ox) / zoomRef.current, fy: (el.scrollTop + y - oy) / zoomRef.current, px: x, py: y };
    zoomRef.current = z;
    setZoom(z);
  }, [minZoom]);

  useLayoutEffect(() => {
    const el = box.current, f = focus.current;
    if (!el || !f) return;
    const [ox, oy] = offset(el, zoom);
    el.scrollLeft = f.fx * zoom + ox - f.px;
    el.scrollTop = f.fy * zoom + oy - f.py;
    focus.current = null;
  }, [zoom]);

  // Pinch (touch), trackpad pinch and Ctrl/⌘ + wheel, mouse drag. Listeners are not passive, so the page itself
  // doesn't zoom or scroll instead.
  useEffect(() => {
    const el = box.current;
    if (!el) return undefined;
    const local = (x, y) => { const r = el.getBoundingClientRect(); return [x - r.left, y - r.top]; };
    const onWheel = (e) => {
      if (!e.ctrlKey && !e.metaKey) return; // a plain wheel scrolls
      e.preventDefault();
      const [x, y] = local(e.clientX, e.clientY);
      zoomTo(zoomRef.current * Math.exp(-e.deltaY * 0.01), x, y);
    };
    let pinch = null;
    const spread = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const mid = (t) => local((t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
    const onTouchStart = (e) => { if (e.touches.length === 2) pinch = { d: spread(e.touches), z: zoomRef.current }; };
    const onTouchMove = (e) => {
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      const [x, y] = mid(e.touches);
      zoomTo(pinch.z * (spread(e.touches) / pinch.d), x, y);
    };
    const onTouchEnd = (e) => { if (e.touches.length < 2) pinch = null; };
    let drag = null;
    const onDown = (e) => { if (e.pointerType === 'mouse' && e.button === 0) { drag = { x: e.clientX, y: e.clientY, l: el.scrollLeft, t: el.scrollTop }; el.classList.add('dragging'); } };
    const onMove = (e) => { if (drag) { el.scrollLeft = drag.l - (e.clientX - drag.x); el.scrollTop = drag.t - (e.clientY - drag.y); } };
    const onUp = () => { drag = null; el.classList.remove('dragging'); };
    // Safari's own trackpad pinch
    let gz = 1;
    const onGestureStart = (e) => { e.preventDefault(); gz = zoomRef.current; };
    const onGesture = (e) => { e.preventDefault(); const [x, y] = local(e.clientX, e.clientY); zoomTo(gz * e.scale, x, y); };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd);
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('gesturestart', onGestureStart);
    el.addEventListener('gesturechange', onGesture);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      el.removeEventListener('gesturestart', onGestureStart);
      el.removeEventListener('gesturechange', onGesture);
    };
  }, [zoomTo]);

  const onKey = (e) => {
    if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomTo(zoomRef.current * 1.25); }
    else if (e.key === '-' || e.key === '_') { e.preventDefault(); zoomTo(zoomRef.current / 1.25); }
    else if (e.key === '0') { e.preventDefault(); zoomTo(minZoom); }
  };
  const pct = Math.round(zoom * 100);

  return (
    <div className="km-poster-wrap">
    <div className="km-poster" ref={box} tabIndex={0} onKeyDown={onKey} aria-label="The whole map. Scroll or drag to look around; pinch, or press plus and minus, to zoom.">
      <svg width={size * zoom} height={size * zoom} viewBox={`0 0 ${c * 2} ${c * 2}`} role="img" aria-label={`${examName}: ${progress.ideas} of ${progress.total} ideas on your map`}>
        {map.worlds.map((w, wi) => {
          const lit = progress.worlds[wi].done > 0;
          return (
            <g key={w.id} style={{ '--km-c': `var(--km-${wi % 7})` }}>
              <Curve c={c} r1={80} a1={w.angle} r2={radii.world - 60} a2={w.angle} width={14} className={`km-branch${lit ? '' : ' faded'}`} />
              {w.lessons.map((l) => {
                const done = isDone(l.id);
                const [x1, y1] = at(c, radii.lesson, l.angle), [x2, y2] = at(c, radii.lesson + 150, l.angle);
                return (
                  <g key={l.id}>
                    <Curve c={c} r1={radii.world + 60} a1={w.angle} r2={radii.lesson} a2={l.angle} width={5} className={`km-branch${done ? '' : ' faded'}`} />
                    {l.terms.map((t) => <Curve key={t.term} c={c} r1={radii.lesson + 150} a1={l.angle} r2={radii.term - 8} a2={t.angle} width={1.5} className={`km-twig${done ? '' : ' faded'}`} />)}
                    {l.terms.map((t) => <RadialText key={t.term} c={c} r={radii.term} a={t.angle} size={10} className={`km-poster-term${done ? '' : ' faded'}`}>{t.term}</RadialText>)}
                    <line className={`km-pill${done ? '' : ' faded'}`} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={26} strokeLinecap="round" />
                    <RadialText c={c} r={radii.lesson + 75} a={l.angle} size={10.5} middle className={`km-pill-text${done ? '' : ' faded'}`}>{wrapLabel(shortTitle(l.title), 22, 1)[0]}</RadialText>
                  </g>
                );
              })}
              <g className={`km-node${lit ? ' lit' : ' faded'}`}>
                <circle className="km-shape" cx={at(c, radii.world, w.angle)[0]} cy={at(c, radii.world, w.angle)[1]} r={62} />
                <MapLabel x={at(c, radii.world, w.angle)[0]} y={at(c, radii.world, w.angle)[1]} lines={wrapLabel(themeOf(w.id).name, 9, 3)} size={17} />
              </g>
            </g>
          );
        })}
        <g className="km-center">
          <circle className="km-center-face" cx={c} cy={c} r={84} />
          <MapLabel x={c} y={c - 6} lines={wrapLabel(examName, 8, 2)} size={36} />
          <text className="km-center-sub" x={c} y={c + 32} textAnchor="middle" fontSize={15} fontWeight={800}>{progress.ideas} of {progress.total} ideas</text>
        </g>
      </svg>
    </div>
    <div className="km-zoom" role="group" aria-label="Zoom">
      <button type="button" className="icon-btn" onClick={() => zoomTo(zoomRef.current / 1.25)} disabled={zoom <= minZoom + 0.001} aria-label="Zoom out"><Icon name="minus" /></button>
      <span className="small km-zoom-pct" aria-live="polite">{pct}%</span>
      <button type="button" className="icon-btn" onClick={() => zoomTo(zoomRef.current * 1.25)} disabled={zoom >= MAX_ZOOM - 0.001} aria-label="Zoom in"><Icon name="plus" /></button>
      <button type="button" className="icon-btn" onClick={() => zoomTo(minZoom)} aria-label="Show the whole map"><Icon name="fit" /></button>
    </div>
    </div>
  );
}
