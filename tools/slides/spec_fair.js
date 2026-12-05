const reuse = require('./reuse.js'), { courseEnd } = reuse;
const M = { 1: 'Module 1 · How Politics Hides', 2: 'Module 2 · Decisions You Can Explain', 3: 'Module 3 · When the Stakes Are Serious' };
module.exports = { src: 'fair-by-design', course: 'Fair by Design', module: '', folder: 'Fair by Design', videos: [
  { file: 'F1-01 Welcome', module: M[1], lesson: 'Welcome: Positions of Trust Belong to the Mission', slides: [
    { t: 'title', eyebrow: 'Welcome', title: 'Fair by Design', sub: 'Cutting politics from decisions · with Dr. Karen Hamilton, DSL', icon: 'PiScalesBold', photo: 'long_boardroom', n: [0] },
    { t: 'statement', text: 'Politics doesn’t begin or end with an election.', sub: 'It shows up anywhere relationships, access or influence outrank sound judgment.', icon: 'PiUsersThreeBold', photo: 'office_whisper', n: [1] },
    { t: 'question', eyebrow: 'Watch for it', text: 'Which questions stop being asked once someone they know is involved?', n: [2] },
    { t: 'statement', text: 'A seat at the table is not a reward for loyalty.', sub: 'Positions of trust belong to the mission and the people it serves.', icon: 'PiArmchairBold', n: [3] },
    { t: 'steps', title: 'In this course, you’ll learn to', items: [['Recognize', 'Politics in everyday decisions', 'PiMagnifyingGlassBold'], ['Explain', 'Decisions before you know who benefits', 'PiListChecksBold'], ['Handle', 'Serious concerns with care and due process', 'PiShieldCheckBold']], n: [4] } ] },
  reuse('F1-02 Lesson 1.1 When Loyalty Becomes Silence', M[1], 'Lesson 1.1: When Loyalty Becomes Silence', 'M4-02 Lesson 4.1 When Loyalty Becomes Silence', 'Lesson 1.1'),
  { file: 'F1-03 Lesson 1.2 Four Obstacles One Decision', module: M[1], lesson: 'Lesson 1.2: Four Obstacles, One Decision', slides: [
    { t: 'title', eyebrow: 'Lesson 1.2', title: 'Four Obstacles, One Decision', sub: 'Choosing who gets a leadership role', icon: 'PiUserCircleBold', photo: 'bw_meeting', n: [0] },
    { t: 'grid4', title: 'All four show up', big: true, items: [['C', '“This is how we’ve always chosen.”'], ['R', 'Criteria hidden behind a process'], ['A', '“We know this person.”'], ['P', '“Don’t risk the relationship.”']], n: [1] },
    { t: 'grid4', title: 'Then the question becomes simple', items: [['1', 'What’s fair?', 'PiScalesBold'], ['2', 'What does the evidence support?', 'PiMagnifyingGlassBold'], ['3', 'What serves the people who trusted us?', 'PiHandHeartBold'], ['✓', 'Ask it plainly', 'PiMegaphoneBold']], n: [2] },
    { t: 'statement', text: 'The room got quiet the moment someone asked how it would be justified.', sub: 'Nobody yelled. The central question just sat there unanswered.', icon: 'PiSpeakerSlashBold', photo: 'boardroom_window', n: [3] },
    { t: 'signs', title: 'So ask plainly', numbered: true, items: ['What criteria are we using, and who benefits?', 'Has a conflict been disclosed?', 'Would it be the same if a different person were involved?'], n: [4] },
    { t: 'statement', text: 'Those questions aren’t accusations. They’re the work.', icon: 'PiWrenchBold', n: [5] } ] },
  { file: 'F1-04 Lesson 1.3 The Meeting After the Meeting', module: M[1], lesson: 'Lesson 1.3: The Meeting After the Meeting', slides: [
    { t: 'title', eyebrow: 'Lesson 1.3', title: 'The Meeting After the Meeting', icon: 'PiDoorBold', photo: 'politics_lean', n: [0] },
    { t: 'steps', title: 'How it happens', items: [['Meet', 'A decision is “made” in the open', 'PiUsersThreeBold'], ['Huddle', 'The real talk happens among insiders', 'PiSpeakerSlashBold'], ['Announce', 'Reasons unclear, criteria shifted', 'PiMegaphoneBold']], tool: 'Asking a question starts to sound like disloyalty.', n: [1] },
    { t: 'statement', text: 'People spend more energy reading relationships than doing the work.', icon: 'PiEyeglassesBold', photo: 'office_whisper', n: [2] },
    { t: 'contrast', title: 'Relationships matter. Here’s the line.', left: { head: 'Building trust', icon: 'PiHandshakeBold', items: ['Collaboration', 'Real relationships'] }, right: { head: 'Not this', icon: 'PiLockBold', text: 'Using access to secure a private advantage.' }, n: [3] },
    { t: 'grid4', title: 'Start with what you can establish', items: [['1', 'Which role had the authority?', 'PiKeyBold'], ['2', 'What standards applied?', 'PiRulerBold'], ['3', 'Was the reasoning recorded?', 'PiFileTextBold'], ['4', 'Is there a route to raise a concern?', 'PiSignpostBold']], n: [4] },
    { t: 'quote', text: '“The strongest challenge to politics is a fair process.”', sub: 'Not another faction.', photo: 'reviewing_docs', n: [5] } ] },
  reuse('F2-01 Lesson 2.1 A Fair Decision You Can Explain', M[2], 'Lesson 2.1: A Fair Decision Is One You Can Explain Before You Know Who Benefits', 'M4-03 Lesson 4.2 A Fair Decision You Can Explain', 'Lesson 2.1'),
  reuse('F2-02 Lesson 2.2 Your Tool the Influence and Integrity Check', M[2], 'Lesson 2.2: Your Tool, the Influence and Integrity Check', 'M4-04 Lesson 4.3 Your Tool the Influence and Integrity Check', 'Lesson 2.2 · Your tool'),
  { file: 'F2-03 Lesson 2.3 The Courage of a Clean Record', module: M[2], lesson: 'Lesson 2.3: The Courage of a Clean Record', slides: [
    { t: 'title', eyebrow: 'Lesson 2.3', title: 'The Courage of a Clean Record', icon: 'PiFileTextBold', photo: 'journal', n: [0] },
    { t: 'grid4', title: 'Write it down', items: [['1', 'Date and concern', 'PiCalendarBold'], ['2', 'The relevant standard', 'PiRulerBold'], ['3', 'Who can respond, and the next step', 'PiKeyBold'], ['4', 'Seen firsthand vs. told to you', 'PiEyeglassesBold']], n: [1] },
    { t: 'contrast', title: 'Keep it honest both ways', left: { head: 'Don’t embellish', icon: 'PiArrowUpBold', items: ['To make it sound more urgent'] }, right: { head: 'Don’t omit', icon: 'PiEraserBold', text: 'Inconvenient facts to look better.' }, n: [2] },
    { t: 'script', title: 'A sentence you can use', text: '“Here’s what I observed. Here’s what was reported to me. Here’s what I haven’t verified. Here’s the process I believe we should follow.”', sub: 'It protects the possibility of a fair decision.', n: [3] },
    { t: 'statement', text: 'Indignation wasn’t going to settle it. Records made at the time did.', sub: 'Separate allegations from findings, and let the proper review decide.', icon: 'PiFolderOpenBold', photo: 'paperpile', n: [4] },
    { t: 'question', eyebrow: 'Examine yourself', text: 'Am I protecting people and the mission, or settling a score?', sub: 'Integrity can’t be a rule only for people we dislike.', n: [5] } ] },
  { file: 'F3-01 Lesson 3.1 Neither Innocent nor Guilty Before the Facts', module: M[3], lesson: 'Lesson 3.1: Neither Innocent nor Guilty Before the Facts', slides: [
    { t: 'title', eyebrow: 'Lesson 3.1', title: 'Neither Innocent nor Guilty Before the Facts', icon: 'PiScalesBold', photo: 'thoughtful_woman', n: [0] },
    { t: 'choice', title: 'Two wrong responses', a: ['“They would never do that.”', 'prejudges innocence'], b: ['“Everyone knows what they’re like.”', 'prejudges guilt'], pick: 'none', labels: ['Wrong', 'Also wrong'], n: [1, 2] },
    { t: 'script', title: 'The better response', text: '“Thank you for raising this. I take it seriously. I can’t promise a particular finding before the facts are reviewed, but I’ll make sure it goes through the appropriate process and that retaliation isn’t tolerated.”', n: [3] },
    { t: 'grid4', title: 'Then follow through', items: [['1', 'Protect the people involved', 'PiShieldCheckBold'], ['2', 'Preserve information', 'PiFolderOpenBold'], ['3', 'Avoid gossip', 'PiSpeakerSlashBold'], ['4', 'Route it to an impartial process', 'PiScalesBold']], n: [4] },
    { t: 'quote', text: '“Care isn’t covering for people.”', sub: 'Care refuses to let power decide who deserves due process.', photo: 'hands_unity', n: [5] } ] },
  { file: 'F3-02 Lesson 3.2 Conflicts of Interest and Entrusted Money', module: M[3], lesson: 'Lesson 3.2: Conflicts of Interest and Entrusted Money', slides: [
    { t: 'title', eyebrow: 'Lesson 3.2', title: 'Conflicts of Interest and Entrusted Money', icon: 'PiCurrencyDollarBold', photo: 'signing', n: [0] },
    { t: 'grid4', title: 'A relationship can create a conflict', items: [['1', 'Disclose it', 'PiMegaphoneBold'], ['2', 'Manage supervisory power', 'PiKeyBold'], ['3', 'Step aside where needed', 'PiArrowBendUpRightBold'], ['4', 'Treat everyone fairly', 'PiScalesBold']], n: [1] },
    { t: 'choice', title: 'Money: replace personality with evidence', a: ['Announcing fraud', 'because a discrepancy exists'], b: ['Ignoring a discrepancy', 'because the person is respected'], pick: 'none', labels: ['Don’t', 'Don’t'], n: [2] },
    { t: 'grid4', title: 'No exemptions', items: [['1', 'Titles don’t grant exemptions', 'PiCrownBold'], ['2', 'Friendships don’t erase boundaries', 'PiUsersBold'], ['3', 'A worthy mission doesn’t excuse misused money', 'PiCurrencyDollarBold'], ['✓', 'Evidence over personality', 'PiMagnifyingGlassBold']], n: [3] },
    { t: 'statement', text: 'Doing the right thing usually looks like nothing dramatic.', sub: 'Record it. Refer it. Disclose it. Ask who authorized it. Make sure someone impartial hears it.', icon: 'PiCheckCircleBold', n: [4] } ] },
  { file: 'F3-03 Lesson 3.3 When the Seat at the Table Costs Too Much', module: M[3], lesson: 'Lesson 3.3: When the Seat at the Table Costs Too Much', slides: [
    { t: 'title', eyebrow: 'Lesson 3.3', title: 'When the Seat at the Table Costs Too Much', icon: 'PiArmchairBold', photo: 'boardroom_window', n: [0] },
    { t: 'statement', text: 'I saw and heard things that troubled me.', sub: 'My own observations and concerns, not claims that anything was proved.', icon: 'PiEyeglassesBold', photo: 'thoughtful_woman', n: [1] },
    { t: 'choice', title: 'An uncomfortable choice', a: ['Keep the access', 'and tell myself it was worth the price'], b: ['Step down', 'a decision about what I could put my name behind'], pick: 'b', labels: ['Stay', 'What I chose'], n: [2] },
    { t: 'signs', title: 'Before you stay or leave, ask', items: [['Have I used the right channel and recorded what I know?', 'PiSignpostBold'], ['Have I listened to the response?', 'PiEarBold'], ['Would leaving put someone at risk, or abandon a duty?', 'PiWarningBold']], n: [3] },
    { t: 'script', title: 'Saying no without theatrics', text: '“I respect the people involved, but I can’t support this decision as it stands. My concerns are about the process and the criteria.”', n: [4] },
    { t: 'statement', text: 'A seat at the table isn’t worth selling your judgment.', sub: 'Hiding behind a title and calling silence loyalty isn’t leadership.', icon: 'PiScalesBold', n: [5] } ] },
  { file: 'F3-04 Course Close', module: M[3], lesson: 'Course Close', slides: [
    { t: 'title', eyebrow: 'Course close', title: 'Fair by Design', sub: 'You finished the course', icon: 'PiTrophyBold', photo: 'highfive_women', n: [0] },
    { t: 'steps', title: 'Remember', items: [['Criteria', 'Write them first', 'PiListChecksBold'], ['Swap test', 'Would the names change it?', 'PiArrowsLeftRightBold'], ['Record', 'Keep it clean', 'PiFileTextBold']], tool: 'Explain it before you know who benefits.', n: [1] },
    { t: 'statement', text: 'Care and due process belong in the same room.', sub: 'Don’t prejudge innocence, and don’t prejudge guilt.', icon: 'PiScalesBold', n: [2] },
    { t: 'statement', text: 'Your assignment: use your capstone plan on one real decision in the next 30 days.', icon: 'PiCalendarCheckBold', n: [3] },
    ...courseEnd(4) ] },
] };
