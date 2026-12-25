// Home = one calm next step: the big "continue" button, today's plan, quick practice, the notebook and quests.
// Progress (level, memory strength) opens from the streak chip; Top players and the rest live in Me.
import { useState } from 'react';
import { motion } from 'motion/react';
import { useStore } from '../state/store.js';
import { liveStreak } from '../engine/streak.js';
import { weakestSection } from '../engine/mastery.js';
import { dayKey } from '../engine/dates.js';
import { sections, exam, themeOf, iconOf, accentOf } from '../data/index.js';
import { dueQuestionCount, greeting } from '../state/selectors.js';
import { continueLevel, routeForLevel, mapCleared, firstImperfectLevel, levelById, recentWorldOf } from '../state/gameSelectors.js';
import { latestRun } from '../state/runSession.js';
import { daysBetween } from '../engine/dates.js';
import { CountUp } from '../components/CountUp.jsx';
import { CoinChip } from '../components/game/CoinChip.jsx';
import { ParkIt } from '../components/ParkIt.jsx';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { MusicToggle } from '../components/MusicToggle.jsx';
import { openStartMenu } from '../lib/startMenu.js';
import { track } from '../lib/track.js';
import { StyleOffer } from '../components/style/StyleOffer.jsx';
import { StudyPlanCard } from '../components/plan/StudyPlanCard.jsx';
import { HomeShortcuts } from '../components/home/HomeShortcuts.jsx';
import { ProgressSheet } from '../components/game/ProgressSheet.jsx';
import { NeedsWorkLine } from '../components/knowledge/NeedsWorkLine.jsx';
import { Icon } from '../components/icons/Icon.jsx';
import { BossArt } from '../components/art/BossArt.jsx';
import { WorldEmblem } from '../components/art/WorldEmblem.jsx';
import { go } from '../hooks/useRoute.js';
import { useReducedMotion, useCalm } from '../hooks/useMotionPrefs.js';
import { sfx } from '../audio/sfx.js';
import { haptic } from '../audio/haptics.js';

/** A small icon for the greeting, by time of day. */
function greetingIcon(h = new Date().getHours()) {
  if (h < 5) return 'moon';
  if (h < 12) return 'sunrise';
  if (h < 18) return 'sun';
  return 'moon';
}

function ThreeStars() {
  return (
    <span className="play-stars" aria-hidden="true">
      {[0, 1, 2].map((k) => <Icon key={k} name="star" size="0.9em" fill />)}
    </span>
  );
}

/** After this many days away, Home opens with a short warm-up before the next step. */
const WELCOME_BACK_DAYS = 2;

/** Something left half done: a lesson, a Hard level or Boss, or a placement check. */
function unfinished() {
  const last = latestRun();
  if (!last) return null;
  const level = levelById[last.id];
  if (level) {
    const where = last.run.phase === 'cards' ? 'Pick up at the card you were on' : last.run.runner ? `Pick up at question ${last.run.runner.idx + 1}` : 'Pick up where you left off';
    return { label: `Continue: ${level.title}`, sub: <span className="play-sub"><WorldEmblem world={level.world} size={20} />{where}</span>, to: routeForLevel(level), art: <Icon name="play" fill />, title: level.title };
  }
  const m = /^placement-(.+)$/.exec(last.id);
  if (m && themeOf(m[1])) return { label: `Continue: ${themeOf(m[1]).name} placement`, sub: <span className="play-sub"><WorldEmblem world={m[1]} size={20} />Your answers so far are kept</span>, to: `/placement/${m[1]}`, art: <Icon name="play" fill />, title: `the ${themeOf(m[1]).name} placement` };
  return null;
}

/** The one big button: a warm-up after a break, else what's half done, else the next level in the world you're
 * working in, else (map cleared) keep crowns, reviews, or a mock. */
function primaryAction(s, dueQ) {
  const recent = recentWorldOf(s.lessons, (id) => levelById[id]?.world);
  const next = continueLevel(s.stars, s.unlockedWorlds, recent);
  const half = unfinished();
  const away = s.streak?.lastDay ? daysBetween(s.streak.lastDay, dayKey()) : 0;
  if (away >= WELCOME_BACK_DAYS && dueQ) {
    const then = half?.title ?? next?.title;
    return { label: 'Welcome back! 5-minute warm-up', sub: then ? `A quick refresh, then back to ${then}` : 'A quick refresh of what you studied', to: '/sprint?mode=review&min=5', art: <Icon name="review" /> };
  }
  if (half) return half;
  if (next) {
    const t = themeOf(next.world);
    return {
      label: next.kind === 'boss' ? `Fight ${t.boss.name}!` : next.kind === 'hard' ? `${next.title}: Hard level` : next.title,
      sub: <span className="play-sub"><WorldEmblem world={next.world} size={20} />{t.name}{next.kind === 'lesson' ? ` · ${next.minutes} min` : ''}</span>,
      to: routeForLevel(next),
      art: next.kind === 'boss' ? <BossArt world={next.world} size={44} /> : <Icon name={next.kind === 'hard' ? 'skull' : 'play'} fill={next.kind !== 'hard'} />,
    };
  }
  if (!mapCleared(s.stars)) return { label: 'Open the map', sub: 'Unlock the next world with stars or coins', to: '/map', art: <Icon name="map" /> };
  if (dueQ) return { label: 'Keep it fresh', sub: 'Map cleared! A 5-minute review keeps it sharp', to: '/sprint?mode=review&min=5', art: <Icon name="review" /> };
  const imperfect = firstImperfectLevel(s.stars);
  if (imperfect) return { label: <>Go for <ThreeStars /><span className="sr-only">3 stars</span>: {imperfect.title}</>, sub: 'Map cleared! Polish your crowns', to: routeForLevel(imperfect), art: <Icon name="star" fill /> };
  return { label: 'Exam training', sub: 'Every level at 3 stars! Take a timed mock exam', to: '/exam', art: <Icon name="exam" /> };
}

export function Home() {
  const s = useStore();
  const reduced = useReducedMotion();
  const calm = useCalm();
  const [progress, setProgress] = useState(false);
  const streak = liveStreak(s.streak);
  const dueQ = dueQuestionCount(s.items);
  const weak = weakestSection(sections, s.items);
  const boltDone = s.bolt.day === dayKey();
  const primary = primaryAction(s, dueQ);

  const enter = (i) => (reduced ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.05 * i, duration: 0.35, ease: [0.2, 0, 0, 1] } });
  const tap = (to) => () => { sfx.tap(); haptic('light'); go(to); };

  return (
    <main className="screen" id="main">
      <motion.header className="spread wrap" {...enter(0)}>
        <p className="muted small" style={{ fontWeight: 700, flex: '1 1 140px' }}><Icon name={greetingIcon()} className="ic-gold" /> {greeting()}{s.name ? `, ${s.name}` : ''}</p>
        <div className="row wrap" style={{ gap: 8 }}>
          <button
            type="button" className="chip exam-chip" onClick={() => { sfx.tap(); haptic('light'); openStartMenu(); }}
            aria-label={`Studying for ${track.name}. Change exam`} aria-haspopup="dialog"
          >
            {track.short}<Icon name="down" />
          </button>
          <button className="chip" style={{ border: 0, minHeight: 44, fontSize: 17 }} onClick={() => { sfx.tap(); haptic('light'); setProgress(true); }} aria-haspopup="dialog">
            <span className="sr-only">Streak: </span>
            <motion.span aria-hidden="true" style={{ display: 'inline-grid' }} animate={reduced || !streak || calm ? {} : { scale: [1, 1.15, 1], rotate: [0, -5, 5, 0] }} transition={{ duration: 1.6, repeat: 1 }}><Icon name="flame" className={streak ? 'ic-flame' : ''} /></motion.span>
            <CountUp value={streak} />
            <span className="sr-only"> days, {s.streak.freezes} freezes. Your progress</span>
            {s.streak.freezes > 0 && <span aria-hidden="true" className="ic-label" style={{ fontSize: 'calc(14px * var(--text-scale))', gap: 2 }}><Icon name="freeze" className="ic-freeze" />{s.streak.freezes}</span>}
          </button>
          <CoinChip />
          <MusicToggle />
          <ThemeToggle />
          <ParkIt />
        </div>
      </motion.header>
      <ProgressSheet open={progress} onClose={() => setProgress(false)} />

      <motion.button
        className="btn primary block big play-btn"
        onClick={tap(primary.to)}
        whileTap={reduced ? undefined : { scale: 0.97 }}
        animate={reduced || calm ? {} : { y: [0, -3, 0] }}
        transition={{ duration: 2.4, repeat: 2, ease: 'easeInOut' }}
      >
        <span className="play-emoji" aria-hidden="true">{primary.art}</span>
        <span className="stack-s" style={{ gap: 0, textAlign: 'left' }}>
          <span style={{ fontSize: 'calc(19px * var(--text-scale))' }}>{primary.label}</span>
          <span style={{ fontSize: 'var(--fs-small)', fontWeight: 400 }}>{primary.sub}</span>
        </span>
      </motion.button>

      <motion.div {...enter(2)}><NeedsWorkLine /></motion.div>

      <motion.div {...enter(2)}><StudyPlanCard /></motion.div>

      <StyleOffer />

      <motion.div className="stat-row" {...enter(3)}>
        <a className={`stat card link ${boltDone ? '' : 'glow'}`} href="#/bolt" onClick={() => sfx.tap()}>
          <span className={`ic-tile ${boltDone ? 'correct' : 'gold'}`} aria-hidden="true"><Icon name={boltDone ? 'ok' : 'bolt'} fill={!boltDone} /></span><span className="lbl">Daily Bolt{boltDone && <span className="sr-only">, done today</span>}</span>
        </a>
        <a className="stat card link" href={dueQ ? (dueQ > 10 ? '#/sprint?mode=review&min=5' : '#/sprint?mode=review') : '#/sprint'} onClick={() => sfx.tap()} aria-label={dueQ ? (dueQ > 10 ? '5-minute catch-up. Start' : `${dueQ} reviews due. Start`) : 'Quick sprint'}>
          {dueQ && dueQ <= 10
            ? <span className="num">{dueQ}</span>
            : <span className="ic-tile" aria-hidden="true"><Icon name={dueQ ? 'review' : 'bolt'} /></span>}<span className="lbl">{dueQ ? (dueQ > 10 ? '5-min catch-up' : 'Reviews due') : 'Quick sprint'}</span>
        </a>
        <a className="stat card link" href={`#/sprint?section=${weak?.id}`} onClick={() => sfx.tap()} aria-label={`Weak spot: ${weak?.title}. Practice it`}>
          <span className="ic-tile" style={{ '--tile-accent': accentOf(weak?.id) }} aria-hidden="true"><Icon name={iconOf(weak?.id)} /></span><span className="lbl">Weak spot</span>
        </a>
      </motion.div>

      <motion.div {...enter(4)}><HomeShortcuts /></motion.div>

      {track.lang && (
        <motion.a className="card link row" href="#/write" onClick={() => sfx.tap()} {...enter(3)}>
          <span className="ic-tile" aria-hidden="true"><Icon name="pen" /></span>
          <span className="grow"><strong>Writing desk</strong><br /><span className="small muted">Practise YKI writing: messages, emails and opinions</span></span>
          <Icon name="chevron" />
        </motion.a>
      )}

      {track.playground && (
        <motion.a className="card link row" href="#/playground" onClick={() => sfx.tap()} {...enter(3)}>
          <span className="ic-tile" aria-hidden="true"><Icon name="code" /></span>
          <span className="grow"><strong>Playground</strong><br /><span className="small muted">Write JavaScript and run it right here</span></span>
          <Icon name="chevron" />
        </motion.a>
      )}

    </main>
  );
}
