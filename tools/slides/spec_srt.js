const F5 = require('./spec_m5.js').videos;
const reuse = (file, module, lesson, fromFile, eyebrow) => { const slides = JSON.parse(JSON.stringify(F5.find(v => v.file === fromFile).slides)); slides[0].eyebrow = eyebrow; return { file, module, lesson, slides }; };
const M = { 1: 'Module 1 · Clarity Without Cruelty', 2: 'Module 2 · The Truth-to-Action Conversation', 3: 'Module 3 · When the Truth Comes Back to You' };
module.exports = { src: 'say-the-real-thing', course: 'Say the Real Thing', module: '', folder: 'Say the Real Thing', videos: [
  { file: 'S1-01 Welcome Clarity Is a Discipline', module: M[1], lesson: 'Welcome: Clarity Is a Discipline', slides: [
    { t: 'title', eyebrow: 'Welcome', title: 'Say the Real Thing', sub: 'Clear, kind, difficult conversations · with Dr. Karen Hamilton, DSL', icon: 'PiChatCircleTextBold', photo: 'women_talk', n: [0] },
    { t: 'statement', text: 'The conversation kept circling the problem, because naming it would require a decision.', icon: 'PiArrowsClockwiseBold', photo: 'boardroom_window', n: [1] },
    { t: 'statement', text: 'Be responsible for what happens after the room gets quiet.', sub: 'Ask the avoided question, listen, and say plainly what needs attention.', icon: 'PiMegaphoneBold', n: [2] },
    { t: 'steps', title: 'In three modules, you’ll learn to', items: [['Say it', 'Without softening it into nothing or sharpening it into a weapon', 'PiChatCircleTextBold'], ['Act on it', 'With the Truth-to-Action Conversation', 'PiArrowRightBold'], ['Receive it', 'Hard truths about your own leadership', 'PiEarBold']], n: [3] },
    { t: 'quote', text: '“Clarity is a discipline, not a personality trait.”', sub: 'And it is not permission to be cruel.', photo: 'coach_sofa', n: [4] } ] },
  reuse('S1-02 Lesson 1.1 The Price of Being Too Nice and Too Harsh', M[1], 'Lesson 1.1: The Price of Being Too Nice, and Too Harsh', 'M5-02 Lesson 5.1 The Price of Being Too Nice and Too Harsh', 'Lesson 1.1'),
  { file: 'S1-03 Lesson 1.2 The Words People Can Actually Act On', module: M[1], lesson: 'Lesson 1.2: The Words People Can Actually Act On', slides: [
    { t: 'title', eyebrow: 'Lesson 1.2', title: 'The Words People Can Actually Act On', icon: 'PiChatCircleTextBold', photo: 'man_woman_meeting', n: [0] },
    { t: 'steps', title: 'The compliment sandwich trap', items: [['Praise', 'A compliment', 'PiThumbsUpBold'], ['Hint', 'A vague concern', 'PiQuestionBold'], ['Praise', 'Three more compliments', 'PiThumbsUpBold'], ['Pretend', 'Both leave thinking it’s resolved', 'PiMaskHappyBold']], tool: 'Compassion has been confused with ambiguity.', n: [1] },
    { t: 'script', title: 'Plain, but humane', text: '“I value what you contribute. Two commitments were missed, and the rest of the team had to absorb the work. I want to hear what happened. We also need a plan for the next deadline.”', n: [2] },
    { t: 'choice', title: 'Teach them together', a: ['Assertiveness alone', 'can become intimidation'], b: ['Listening alone', 'can become avoidance'], pick: 'none', labels: ['Without listening', 'Without standards'], n: [3] },
    { t: 'signs', title: 'Be honest about the limits of your role', items: [['Don’t invent disciplinary steps', 'PiXCircleBold'], ['Don’t promise confidentiality you can’t guarantee', 'PiLockBold'], ['Don’t investigate serious allegations alone', 'PiShieldWarningBold']], n: [4] } ] },
  { file: 'S1-04 Lesson 1.3 Words Without Action Are Noise', module: M[1], lesson: 'Lesson 1.3: Words Without Action Are Noise', slides: [
    { t: 'title', eyebrow: 'Lesson 1.3', title: 'Words Without Action Are Noise', icon: 'PiSpeakerHighBold', photo: 'long_boardroom', n: [0] },
    { t: 'statement', text: 'Discussing accountability while avoiding the decisions that create it is delay dressed up as communication.', icon: 'PiHourglassBold', n: [1] },
    { t: 'grid4', title: 'Action shows you meant it', items: [['1', 'Needs training? Provide it', 'PiGraduationCapBold'], ['2', 'Process broken? Fix it', 'PiWrenchBold'], ['3', 'Unclear? Write it down', 'PiPencilLineBold'], ['4', 'Serious? Use the proper process', 'PiShieldCheckBold']], n: [2] },
    { t: 'board', title: 'A visible project log', cols: ['Open item', 'Owner', 'Status', 'Date', 'Done'], note: 'Nobody had to guess who was doing what, or when.', n: [3] },
    { t: 'question', eyebrow: 'The test for any instruction', text: 'Could someone who wasn’t in the meeting understand it and act on it?', n: [4] },
    { t: 'quote', text: '“I told them” is not “we got it done.”', sub: 'Understood, and done.', photo: 'team_board', n: [5] } ] },
  reuse('S2-01 Lesson 2.1 Three Conversations Three Purposes', M[2], 'Lesson 2.1: Three Conversations, Three Different Purposes', 'M5-03 Lesson 5.2 Three Conversations Three Purposes', 'Lesson 2.1'),
  reuse('S2-02 Lesson 2.2 Your Tool the Truth-to-Action Conversation', M[2], 'Lesson 2.2: Your Tool, the Truth-to-Action Conversation', 'M5-04 Lesson 5.3 Your Tool the Truth-to-Action Conversation', 'Lesson 2.2 · Your tool'),
  { file: 'S3-01 Lesson 3.1 When the Truth Comes Back Toward You', module: M[3], lesson: 'Lesson 3.1: When the Truth Comes Back Toward You', slides: [
    { t: 'title', eyebrow: 'Lesson 3.1', title: 'When the Truth Comes Back Toward You', icon: 'PiArrowUDownLeftBold', photo: 'men_discuss', n: [0] },
    { t: 'contrast', title: 'Both may be true', left: { head: 'You remember', icon: 'PiWarningBold', items: ['The emergency that required the change'] }, right: { head: 'The team remembers', icon: 'PiMoonBold', text: 'Nights of rework.' }, n: [1] },
    { t: 'statement', text: 'The moment calls for inquiry, not a speech about how hard leadership is.', icon: 'PiEarBold', n: [2] },
    { t: 'script', title: 'Try this', text: '“Give me an example so I understand the impact. What did you need from me at that point? Here’s what I was trying to accomplish, and here’s what I’ll change about the next transition.”', n: [3] },
    { t: 'steps', title: 'Receive it well', items: [['Listen', 'For a fact you can check', 'PiMagnifyingGlassBold'], ['Clarify', 'Intent, without erasing impact', 'PiLightbulbBold'], ['Commit', 'To something you can demonstrate', 'PiCheckCircleBold']], n: [4, 5] },
    { t: 'statement', text: 'Never punish the messenger.', sub: 'The fastest way to stop hearing the truth is to make telling it expensive.', icon: 'PiEnvelopeSimpleBold', photo: 'two_women_window', n: [6] } ] },
  { file: 'S3-02 Lesson 3.2 The First Conversation Happens Inside the Leader', module: M[3], lesson: 'Lesson 3.2: The First Conversation Happens Inside the Leader', slides: [
    { t: 'title', eyebrow: 'Lesson 3.2', title: 'The First Conversation Happens Inside the Leader', icon: 'PiHeartBold', photo: 'journal_window', n: [0] },
    { t: 'statement', text: 'The first difficult conversation may need to happen inside the leader.', sub: 'Before it happens across the desk.', icon: 'PiUserCircleBold', n: [1] },
    { t: 'signs', title: 'Ask yourself', items: [['Am I reacting to a fact, or to a fear?', 'PiQuestionBold'], ['Am I speaking from conviction, or an old wound?', 'PiHeartBold'], ['Am I correcting a problem, or proving I’m right?', 'PiScalesBold']], n: [2] },
    { t: 'statement', text: 'Some people agree with everything. Others want you to become the leader you’re capable of being.', sub: 'Receiving correction takes as much courage as offering it.', icon: 'PiUsersThreeBold', photo: 'mentor_pair', n: [3] },
    { t: 'grid4', title: 'Three sentences every leader must say', items: [['1', '“I was wrong.”', 'PiArrowCounterClockwiseBold'], ['2', '“I don’t know.”', 'PiQuestionBold'], ['3', '“I need to make this right.”', 'PiWrenchBold'], ['✓', 'Admit, then act decisively', 'PiCheckCircleBold']], n: [4, 5] } ] },
  { file: 'S3-03 Lesson 3.3 When the Stakes Get Higher', module: M[3], lesson: 'Lesson 3.3: When the Stakes Get Higher', slides: [
    { t: 'title', eyebrow: 'Lesson 3.3', title: 'When the Stakes Get Higher', icon: 'PiShieldWarningBold', photo: 'speaker_mic', n: [0] },
    { t: 'contrast', title: 'Speaking up has a cost, and a return', left: { head: 'I lost', icon: 'PiTrendDownBold', items: ['Some things along the way'] }, right: { head: 'I gained', icon: 'PiPlantBold', text: 'Character, clearer boundaries, and the leader I want to be.' }, n: [1] },
    { t: 'choice', title: 'With a sensitive concern, never', a: ['Jump to a verdict', 'from a report'], b: ['Dismiss it', 'because it’s inconvenient or influential'], pick: 'none', labels: ['Mistake 1', 'Mistake 2'], n: [2] },
    { t: 'grid4', title: 'Instead', items: [['1', 'Listen without promising outcomes', 'PiEarBold'], ['2', 'Preserve information', 'PiFolderOpenBold'], ['3', 'Follow the process, with retaliation protections', 'PiShieldCheckBold'], ['4', 'Get qualified guidance', 'PiCompassBold']], n: [3] },
    { t: 'statement', text: 'Truth spoken responsibly isn’t gossip.', sub: 'It’s communication tied to evidence, duty and appropriate action.', icon: 'PiSealCheckBold', n: [4] } ] },
  { file: 'S3-04 Course Close', module: M[3], lesson: 'Course Close', slides: [
    { t: 'title', eyebrow: 'Course close', title: 'Say the Real Thing', sub: 'You finished the course', icon: 'PiTrophyBold', photo: 'highfive_women', n: [0] },
    { t: 'signs', title: 'Remember', items: [['Warmth can’t replace a standard; harshness isn’t honesty', 'PiScalesBold'], ['Choose the right conversation, and use the five steps', 'PiChatsCircleBold'], ['Receive the truth the way you want yours received', 'PiEarBold']], n: [1, 2] },
    { t: 'steps', title: 'Your assignment', items: [['Talk', 'Have the capstone conversation within two weeks', 'PiChatCircleTextBold'], ['Schedule', 'Put the follow-up on your calendar today', 'PiCalendarCheckBold']], n: [3] },
    { t: 'statement', text: 'Go further with The Art of Leading with Clarity.', sub: 'All eight chapters of the book.', icon: 'PiBookOpenBold', photo: 'journal_window', n: [4] },
    { t: 'statement', text: 'Your certificate is waiting.', sub: 'Claim it, share it, and then go do the work.', icon: 'PiCertificateBold', n: [5] },
    { t: 'close', me: true, n: [6] } ] },
] };
