// Written analysis for My Leadership Report. Every sentence is fixed text chosen by score, so the same scores always
// get the same words, and nobody's answers leave the Academy. Leadership education, not a psychological assessment.
export const LETTERS = { C: 'Complacency', R: 'Red Tape', A: 'Assumptions', P: 'Politics' };
export const SCORE_NOTE = 'Scores run from 1 to 5, and lower is healthier. They come from your own answers about how your team works, not from anyone’s opinion of you. A few tenths either way is normal, so look for the bigger pattern.';
// Averages the three statements for each letter; needs at least two answers (same rule as the lesson page).
export const averages = (d) => Object.fromEntries(Object.keys(LETTERS).map(k => { const x = [1, 2, 3].map(i => Number(d?.[k + i])).filter(n => n >= 1 && n <= 5); return [k, x.length >= 2 ? x.reduce((a, b) => a + b, 0) / x.length : null]; }));
const level = (x) => x < 2 ? 0 : x < 3 ? 1 : 2;
const BAND = ['Healthy right now', 'Worth watching', 'Needs your attention'];
const TEXT = {
  C: { m: ['You look at results even when things feel comfortable. People around you probably know that “we’ve always done it” isn’t enough of an answer.',
           'Some work may be running on habit. People may have noticed it already, and they may be waiting to see whether you’ll say it first.',
           'Your answers point to familiar work and repeated problems that nobody is challenging. That wears on people. The ones who care the most often go quiet first, because they think nothing will change.'],
       p: ['Once a month, ask one person, “What are we still doing that doesn’t help anymore?” Then thank them for the answer.',
           'Pick one routine and ask the people who do it what result it gives. If nobody can name one, test a change.',
           'Choose one repeated problem. Say out loud that you’ve let it go too long, name an owner, and set a date to look at it again.'],
       n: 'This week, name one thing your team does only because it’s familiar, and ask the people who do it what they’d change.', c: 'To go deeper, see Module 1, Cut Complacency, in The Art of Leading with Clarity.' },
  R: { m: ['People can probably get a decision from you without chasing it. That tells them you trust them, and that you respect their time.',
           'Some steps may be slowing people down without protecting anyone. To the person who’s waiting, an extra approval can feel like you don’t trust their judgment.',
           'Your answers point to approvals, forms or steps that nobody can explain. People can feel managed by the process instead of led by a person, and good people stop offering ideas when every idea needs three signatures.'],
       p: ['Keep it that way. When you add a rule, say in one sentence what it protects.',
           'Ask your team for the one step that slows them down the most. Find out what it protects before you touch it.',
           'Take one approval and ask, “What does this protect?” Keep the safeguard, and test removing the rest for 30 days.'],
       n: 'This week, ask your team which one approval or form slows them down the most, and find out what it protects.', c: 'To go deeper, see Module 2, Cut Red Tape, in The Art of Leading with Clarity.' },
  A: { m: ['You tend to check before you conclude. People who work with you have a fair chance to be known for what they do, not for what someone said about them.',
           'Some decisions may be made about people before anyone asks them. They may feel it, even if they never say so.',
           'Your answers point to decisions made on titles, first impressions or what “everybody knows.” People who feel decided about stop correcting you. Then you lose the facts and the relationship together.'],
       p: ['Keep asking, “How do we know?” and ask it about your own first impressions too.',
           'Before your next decision about a person, ask them one question you don’t already know the answer to.',
           'Write down one thing you believe about a team member. Look for the evidence, and ask the person. Be ready to be wrong.'],
       n: 'Before your next decision about a person, ask them one honest question you don’t already know the answer to.', c: 'To go deeper, see Module 3, Cut Assumptions, in The Art of Leading with Clarity.' },
  P: { m: ['People can probably bring you bad news without paying for it. That’s trust, and it takes a long time to build.',
           'People may be choosing their words around you or around each other. Some concerns may be reaching you late or softened.',
           'Your answers point to people staying quiet because they fear the reaction, or decisions that lean on relationships. When that happens, people watch who gets protected, and they decide how honest to be.'],
       p: ['Protect it. The next time someone tells you something hard, thank them in front of the same people who heard it.',
           'When someone raises a concern, ask for an example, and tell them by a set day what you did with it.',
           'Before your next decision about a role, a project or money, write the reasons first. Then ask whether you could explain them to the person who wasn’t chosen.'],
       n: 'This week, ask one person, “What’s something people are afraid to tell me?” Listen, say thank you, and don’t defend yourself.', c: 'To go deeper, see the Fair by Design course, or Module 4, Cut Politics, in The Art of Leading with Clarity.' } };
const list = (x) => x.length < 2 ? x.join('') : x.slice(0, -1).join(', ') + ' and ' + x[x.length - 1];
// now, before: {C, R, A, P} averages. before is null until the second assessment is saved.
export function analyze(now, before) {
  const ks = Object.keys(LETTERS), have = ks.filter(k => now[k] != null).sort((a, b) => now[b] - now[a]), r = (x) => Math.round(x * 10) / 10;
  const moved = (k) => before && before[k] != null && now[k] != null ? r(r(now[k]) - r(before[k])) : 0;
  const best = have.filter(k => moved(k) <= -0.5).sort((a, b) => moved(a) - moved(b))[0];
  const areas = Object.fromEntries(ks.map(k => {
    if (now[k] == null) return [k, { band: 'Not enough answers' }];
    const l = level(r(now[k])), d = before && before[k] != null ? r(r(now[k]) - r(before[k])) : null;
    const change = d == null ? '' : d <= -0.5 ? `Your score went from ${before[k].toFixed(1)} to ${now[k].toFixed(1)}, which is the direction you want.${k === best ? ' It’s your biggest change. Ask your team whether they feel the difference too.' : ''}`
      : d >= 0.5 ? `Your score went from ${before[k].toFixed(1)} to ${now[k].toFixed(1)}. That can mean it got harder, or that you’re seeing it more clearly now. Ask your team which one it is.`
      : `Your score stayed about the same, from ${before[k].toFixed(1)} to ${now[k].toFixed(1)}.`;
    return [k, { band: BAND[l], meaning: TEXT[k].m[l], practice: TEXT[k].p[l], change }];
  }));
  const top = have[0], low = have[have.length - 1], same = r(now[top]) === r(now[low]);
  const highest = have.filter(k => r(now[k]) === r(now[top])).map(k => LETTERS[k].toLowerCase()), lowest = have.filter(k => r(now[k]) === r(now[low])).map(k => LETTERS[k].toLowerCase());
  let summary = same ? `Your scores are even across all ${have.length} areas, so no one area stands out. Start with the one your people mention the most.`
    : `Your healthiest ${lowest.length > 1 ? 'areas are' : 'area is'} ${list(lowest)}. The place to work next is ${list(highest)}.`;
  if (before) summary += best ? ` Since you started, the biggest improvement is in ${LETTERS[best].toLowerCase()}.` : ' Your scores haven’t moved much since you started, so pick one habit and stay with it.';
  return { summary, areas, order: have, next: { step: TEXT[top].n, course: TEXT[top].c } };
}
