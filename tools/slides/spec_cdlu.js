const reuse = require('./reuse.js');
const M = { 1: 'Module 1 · Stop Rescuing, Start Coaching', 2: 'Module 2 · The Coaching Conversation', 3: 'Module 3 · Learn Up' };
const closeCourse = (sub) => [
  { t: 'statement', text: 'Go further with The Art of Leading with Clarity.', sub: 'All eight chapters of the book.', icon: 'PiBookOpenBold', photo: 'journal_window' },
  { t: 'statement', text: 'Your certificate is waiting.', sub: 'Claim it, share it, and then go do the work.', icon: 'PiCertificateBold' },
  { t: 'close', me: true }];
module.exports = { src: 'coach-down-learn-up', course: 'Ask, Then Let Them Teach You', module: '', folder: 'Ask Then Let Them Teach You', videos: [
  { file: 'C1-01 Welcome', module: M[1], lesson: 'Welcome: The Security Not to Be the Smartest Person in the Room', slides: [
    { t: 'title', eyebrow: 'Welcome', title: 'Ask, Then Let Them Teach You', sub: 'Coach down, learn up · with Dr. Karen Hamilton, DSL', icon: 'PiArrowsDownUpBold', photo: 'coach_sofa', n: [0] },
    { t: 'contrast', title: 'Two habits of the best leaders', left: { head: 'They develop people', icon: 'PiPlantBold', items: ['By drawing the answer out', 'Instead of handing it over'] }, right: { head: 'They stay sharp', icon: 'PiArrowUpBold', text: 'By letting those same people teach them.' }, n: [1] },
    { t: 'quote', text: '“The security not to be the smartest person in the room.”', sub: 'The one thing an insecure leader can never fake.', photo: 'team_whiteboard', n: [2] },
    { t: 'steps', title: 'In this course, you’ll learn to', items: [['Coach', 'Stop rescuing and start coaching', 'PiPlantBold'], ['Converse', 'A 20-minute conversation ending in a decision right', 'PiTimerBold'], ['Learn up', 'From the people closest to the work', 'PiArrowUpBold']], n: [3] },
    { t: 'statement', text: 'None of this is soft. It’s humility with a standard.', icon: 'PiShieldCheckBold', n: [4] } ] },
  reuse('C1-02 Lesson 1.1 Rescuing Feels Generous', M[1], 'Lesson 1.1: Rescuing Feels Generous. Coaching Builds People.', 'M6-02 Lesson 6.1 Rescuing Feels Generous', 'Lesson 1.1'),
  { file: 'C1-03 Lesson 1.2 Questions That Make People Stronger', module: M[1], lesson: 'Lesson 1.2: Questions That Make People Stronger', slides: [
    { t: 'title', eyebrow: 'Lesson 1.2', title: 'Questions That Make People Stronger', icon: 'PiQuestionBold', photo: 'mentor_pair', n: [0] },
    { t: 'statement', text: 'The organization mistakes constant escalation for careful oversight.', sub: 'The team learns to bring every problem to the top, because the top trained them to wait.', icon: 'PiFunnelBold', photo: 'stressed_man', n: [1] },
    { t: 'statement', text: 'A good question transfers responsibility for thinking without abandoning the person.', icon: 'PiHandshakeBold', n: [2] },
    { t: 'steps', title: 'Try this sequence', items: [['Diagnose', '“What do you believe is happening?”', 'PiMagnifyingGlassBold'], ['Evidence', '“What evidence supports that?”', 'PiFolderOpenBold'], ['Options', '“What options, and what might each cost?”', 'PiArrowsSplitBold']], tool: 'They practice judgment, and you see what support they still need.', n: [3, 4] },
    { t: 'grid4', title: 'The simplest questions', items: [['1', 'What do you want to accomplish?', 'PiTargetBold'], ['2', 'What have you tried?', 'PiWrenchBold'], ['3', 'What’s standing in the way?', 'PiWallBold'], ['4', 'What step can you own before we meet again?', 'PiFlagBold']], n: [5] },
    { t: 'stat', value: '+1', label: 'deposit per question', items: [['Ask', 'PiQuestionBold'], ['Don’t answer', 'PiHandPalmBold'], ['Compound', 'PiChartLineUpBold'], ['Competence', 'PiPlantBold']], note: 'Those deposits compound.', n: [6] } ] },
  { file: 'C1-04 Lesson 1.3 Teach Coach or Direct', module: M[1], lesson: 'Lesson 1.3: Teach, Coach or Direct?', slides: [
    { t: 'title', eyebrow: 'Lesson 1.3', title: 'Teach, Coach or Direct?', sub: 'Let’s not romanticize coaching.', icon: 'PiSignpostBold', photo: 'coach_table', n: [0] },
    { t: 'grid4', title: 'Before I coach, do they have', items: [['1', 'Training', 'PiGraduationCapBold'], ['2', 'Authority', 'PiKeyBold'], ['3', 'Information', 'PiInfoBold'], ['4', 'Support', 'PiLifebuoyBold']], n: [1] },
    { t: 'cards3', title: 'Three moves', items: [['Teach', 'Someone new, or a real skill is missing', 'PiGraduationCapBold'], ['Direct', 'Urgent hazard, unlawful conduct, risk, or your decision', 'PiWarningBold'], ['Coach', 'Within their responsibility and ability', 'PiPlantBold']], n: [2] },
    { t: 'quote', text: '“Growth doesn’t come from deep water and applause.”', sub: 'Don’t throw people in and applaud from the shore.', photo: 'hands_unity', n: [3] },
    { t: 'signs', title: 'Be honest about what coaching is', items: [['Say what the conversation is for, and your authority', 'PiInfoBold'], ['Say what stays private and what must be escalated', 'PiLockBold'], ['Never disguise an investigation as casual coaching', 'PiShieldWarningBold']], n: [4] } ] },
  reuse('C2-01 Lesson 2.1 The Twenty-Minute Coaching Conversation', M[2], 'Lesson 2.1: The Twenty-Minute Coaching Conversation', 'M6-04 Lesson 6.3 Your Tool the Leadership Listening Guide', 'Lesson 2.1 · Your tool'),
  { file: 'C2-02 Lesson 2.2 Ask a Question You Dont Already Know the Answer To', module: M[2], lesson: 'Lesson 2.2: Ask a Question You Don\'t Already Know the Answer To', slides: [
    { t: 'title', eyebrow: 'Lesson 2.2', title: 'Ask a Question You Don’t Already Know the Answer To', icon: 'PiEarBold', photo: 'women_talk', n: [0] },
    { t: 'choice', title: 'Two performances of listening', a: ['Asking a question', 'while building a rebuttal'], b: ['Prompting until they repeat', 'your preferred answer'], pick: 'none', labels: ['Fake listening', 'Fake coaching'], n: [1] },
    { t: 'statement', text: 'Ask to learn something, and to help someone think.', sub: 'Not to make your instructions sound collaborative.', icon: 'PiLightbulbBold', n: [2] },
    { t: 'steps', title: 'When they bring you a problem', items: [['Tried', '“What have you tried, and what happened?”', 'PiWrenchBold'], ['Outcome', '“What outcome matters most?”', 'PiTargetBold'], ['Decision', '“Where do you need a decision from me?”', 'PiKeyBold']], tool: 'You still set the standard and step in when risk demands it.', n: [3, 4] },
    { t: 'script', title: 'If they say, “Just tell me what to do”', text: '“I’ll support the decision, but first I want to hear your recommendation.”', sub: 'No power struggle.', n: [5] } ] },
  { file: 'C2-03 Lesson 2.3 Closing with a Decision Right', module: M[2], lesson: 'Lesson 2.3: Closing with a Decision Right', slides: [
    { t: 'title', eyebrow: 'Lesson 2.3', title: 'Closing with a Decision Right', icon: 'PiKeyBold', photo: 'handshake_women', n: [0] },
    { t: 'script', title: 'Close with a decision right', text: '“You may decide this, within these boundaries. If this happens, escalate to me. We’ll check results on this date.”', sub: 'Then ask them to summarize the next move in their own words.', n: [1, 2] },
    { t: 'grid4', title: 'Didn’t work? Diagnose what was missing', items: [['1', 'Ability or information', 'PiGraduationCapBold'], ['2', 'Authority', 'PiKeyBold'], ['3', 'Time', 'PiClockBold'], ['4', 'Judgment', 'PiScalesBold']], n: [3] },
    { t: 'signs', title: 'Gut check: can they now', items: [['Explain the decision and the facts behind it', 'PiChatCircleTextBold'], ['Name their authority and when to escalate', 'PiKeyBold'], ['Handle the next one without waiting for you', 'PiCheckCircleBold']], n: [4] },
    { t: 'statement', text: 'Coaching is measured by what they can do when you’re not in the room.', sub: 'Not by how often people thank you.', icon: 'PiDoorOpenBold', photo: 'team_huddle', n: [5] } ] },
  reuse('C3-01 Lesson 3.1 Experience Isnt the Same as Being Current', M[3], 'Lesson 3.1: Experience Isn\'t the Same as Being Current', 'M6-03 Lesson 6.2 Experience Isnt the Same as Being Current', 'Lesson 3.1'),
  { file: 'C3-02 Lesson 3.2 Reverse Mentoring Without Theater', module: M[3], lesson: 'Lesson 3.2: Reverse Mentoring Without Theater', slides: [
    { t: 'title', eyebrow: 'Lesson 3.2', title: 'Reverse Mentoring Without Theater', icon: 'PiArrowsLeftRightBold', photo: 'two_women_laptop', n: [0] },
    { t: 'contrast', title: 'Let the learning need set the partnership', left: { head: 'A newer employee', icon: 'PiLaptopBold', items: ['May know a software tool'] }, right: { head: 'An experienced colleague', icon: 'PiTreeStructureBold', text: 'May know how a decision really travels.' }, n: [1] },
    { t: 'grid4', title: 'Set it up so it isn’t theater', items: [['1', 'Choose a problem worth solving', 'PiTargetBold'], ['2', 'Agree what can be shared', 'PiLockBold'], ['3', 'Set a few meetings', 'PiCalendarBold'], ['4', 'Both show one insight', 'PiLightbulbBold']], n: [2] },
    { t: 'signs', title: 'What it can produce', items: [['A clearer intake form', 'PiFileTextBold'], ['A more accessible way to communicate', 'PiChatsCircleBold'], ['An honest view of why a team resists change', 'PiEyeglassesBold']], n: [3] },
    { t: 'question', eyebrow: 'The leader joins in', text: 'Which part of my explanation was confusing?', sub: 'Then listen, without demanding applause for asking.', photo: 'men_discuss', n: [4] } ] },
  { file: 'C3-03 Lesson 3.3 Staying Teachable', module: M[3], lesson: 'Lesson 3.3: Staying Teachable', slides: [
    { t: 'title', eyebrow: 'Lesson 3.3', title: 'Staying Teachable', icon: 'PiPlantBold', photo: 'mentor_pair', n: [0] },
    { t: 'statement', text: 'He never acted as though he was the only person worth learning from.', sub: 'Approachable to the newest employee and senior management alike.', icon: 'PiEarBold', photo: 'men_laptop', n: [1] },
    { t: 'statement', text: 'People rarely teach upward if every correction becomes a threat.', sub: 'Asking for input isn’t enough on its own.', icon: 'PiWarningBold', n: [2] },
    { t: 'steps', title: 'Build a teachable culture', items: [['Invite', 'Correction, without rewarding disrespect', 'PiDoorOpenBold'], ['Respect', 'Don’t demand emotional labor', 'PiHandHeartBold'], ['Close the loop', 'Say what you learned and will change', 'PiArrowCounterClockwiseBold']], n: [3] },
    { t: 'question', eyebrow: 'Sit with this', text: 'Who has expertise my title, tenure or assumptions have kept me from hearing?', n: [4] } ] },
  { file: 'C3-04 Course Close', module: M[3], lesson: 'Course Close', slides: [
    { t: 'title', eyebrow: 'Course close', title: 'Ask, Then Let Them Teach You', sub: 'You finished the course', icon: 'PiTrophyBold', photo: 'team_smile', n: [0] },
    { t: 'cards3', title: 'Remember', items: [['Teach', 'When the skill is missing', 'PiGraduationCapBold'], ['Direct', 'When risk demands it', 'PiWarningBold'], ['Coach', 'When the person is ready', 'PiPlantBold']], note: 'Every question is a deposit in someone else’s competence.', n: [1] },
    { t: 'statement', text: 'Keep learning up.', sub: 'Experience isn’t the same as being current.', icon: 'PiArrowUpBold', n: [2] },
    { t: 'steps', title: 'Your assignment', items: [['Coach', 'One 20-minute conversation ending in a decision right', 'PiTimerBold'], ['Learn', 'Ask one person to teach you something this week', 'PiArrowUpBold']], n: [3] },
    ...closeCourse().map((s, i) => Object.assign(s, { n: [4 + i] })) ] },
] };
