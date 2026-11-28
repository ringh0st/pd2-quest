// Zap, your study buddy: a small, slightly nerdy bolt. Calm and warm, dry rather than loud, honest about mistakes,
// never shames. Short lines that sound like one person; no hype words. These lines fit every exam; each exam adds its
// own topic jokes in exam.json (`zap`, same keys), passed in as `extra`.
const LINES = {
  hello: [
    'Hi. One lesson today is plenty. Two is showing off.',
    'I saved your spot. Nobody else sat there, I checked.',
    'Pick something small. We’ll make it count.',
    'Ready when you are. No rush, I’m a bolt, I wait fast.',
  ],
  back: ['There you are. Everything you learned waited for you.', 'Welcome back. No catching up, we start right where you are.'],
  correct: ['Yes. That’s the one.', 'Right, and for the right reason.', 'Clean.', 'Correct. I’d have hesitated there.', 'That’s it.', 'Good read.'],
  combo: ['Three in a row. Don’t look at me, keep going.', 'You’re on a streak. I’m staying quiet so I don’t jinx it.', 'Another one. I’m running out of ways to say yes.'],
  wrong: ['Not that one. Read the why: it’s short, and it’s the useful part.', 'Missed it. It’ll come back later, when it’s easier.', 'That one catches most people. Now it won’t catch you.', 'Close. The difference is in the explanation.'],
  boss: ['Boss round. Same things you know, just louder.', 'Deep breath. Read each one twice. We have hearts to spare.'],
  win: ['Boss done. Go stretch, you earned it.', 'Three stars. I’m putting that on the fridge.', 'Clean run. I didn’t even need to worry.', 'Done. Properly done.'],
  // a pass with misses: warm, honest, points at the review
  okwin: ['Passed. The ones you missed will be back, and they’ll be easier.', 'A pass is a pass. Try for three stars while it’s fresh?', 'Good. Read the whys you missed, that’s where the stars are.'],
  lose: ['Not this time. Every try makes the next one easier, that’s how memory works.', 'The boss won this round. It doesn’t get to keep winning.'],
  idle: [
    'Five minutes counts. I measured.',
    'Tap again for a terrible joke. I have a lot of them.',
    'Small bites aren’t cheating. They’re the method.',
  ],
  sleepy: ['It’s late. A short round, then sleep: your brain files things away overnight.'],
};

export function zapSays(kind, rand = Math.random, extra = {}) {
  const list = [...(LINES[kind] ?? LINES.hello), ...(extra[kind] ?? [])];
  return list[Math.floor(rand() * list.length)];
}
