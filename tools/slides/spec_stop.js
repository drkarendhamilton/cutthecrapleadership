const reuse = require('./reuse.js'), { courseEnd } = reuse;
const M = { 1: 'Module 1 · The Cost of Rescuing', 2: 'Module 2 · Hand It Back', 3: 'Module 3 · The Long Game' };
module.exports = { src: 'stop-carrying', course: 'Stop Carrying What Isn’t Yours', module: '', folder: 'Stop Carrying What Isnt Yours', videos: [
  { file: 'B1-01 Welcome', module: M[1], lesson: 'Welcome: Being Needed Isn\'t the Same as Being Valuable', slides: [
    { t: 'title', eyebrow: 'Welcome', title: 'Stop Carrying What Isn’t Yours', sub: 'Boundaries and delegation · with Dr. Karen Hamilton, DSL', icon: 'PiBackpackBold', photo: 'exhausted_desk', n: [0] },
    { t: 'contrast', title: 'Why I carried everything', left: { head: 'Partly', icon: 'PiHeartBold', items: ['I love watching people win'] }, right: { head: 'And partly', icon: 'PiUserCircleBold', text: 'Being needed felt like being valuable.' }, n: [1] },
    { t: 'quote', text: '“It nearly cost me everything worth having.”', sub: 'For years I couldn’t tell where one ended and the other began.', photo: 'head_in_hands', n: [2] },
    { t: 'steps', title: 'In this course, you’ll learn', items: [['Cost', 'What rescuing really costs', 'PiCurrencyDollarBold'], ['Hand back', 'Work, without abandoning people', 'PiHandshakeBold'], ['Protect', 'Your capacity for the long game', 'PiBatteryHighBold']], n: [3] },
    { t: 'statement', text: 'Boundaries aren’t abandonment.', sub: 'They keep responsibility visible and sustainable.', icon: 'PiShieldCheckBold', n: [4] } ] },
  reuse('B1-02 Lesson 1.1 The Debt You Invented', M[1], 'Lesson 1.1: The Debt You Invented', 'M8-02 Lesson 8.1 The Debt You Invented', 'Lesson 1.1'),
  { file: 'B1-03 Lesson 1.2 You Cant Empower People While Doing Their Thinking', module: M[1], lesson: 'Lesson 1.2: You Can\'t Empower People While Doing Their Thinking', slides: [
    { t: 'title', eyebrow: 'Lesson 1.2', title: 'You Can’t Empower People While Doing Their Thinking', icon: 'PiLightbulbBold', photo: 'stressed_man', n: [0] },
    { t: 'steps', title: 'How the rescuer trap works', items: [['Rescue', 'You see it, decide, smooth it, deliver', 'PiLifebuoyBold'], ['Applause', 'People appreciate you', 'PiHandsClappingBold'], ['Repeat', 'Everyone waits for you next time', 'PiArrowsClockwiseBold']], tool: 'The system organizes itself around the leader’s exhaustion.', n: [1] },
    { t: 'steps', title: 'The manager who edits every presentation', items: [['Define', 'What good must contain', 'PiListChecksBold'], ['Train', 'People on that standard', 'PiGraduationCapBold'], ['Review', 'An early draft', 'PiFileTextBold'], ['Release', 'Let the owner finish', 'PiFlagBold']], n: [2] },
    { t: 'question', eyebrow: 'The real question', text: 'What does responsible support look like when I’m not doing their work?', n: [3] },
    { t: 'grid4', title: 'Sometimes the answer is', items: [['1', 'A clearer deadline', 'PiCalendarBold'], ['2', 'Training', 'PiGraduationCapBold'], ['3', 'A performance conversation', 'PiChatCircleTextBold'], ['4', 'Moving the decision to its owner', 'PiArrowBendUpRightBold']], n: [4] },
    { t: 'statement', text: 'The goal is a team that functions well.', sub: 'Not a leader whose value depends on being indispensable.', icon: 'PiUsersThreeBold', photo: 'team_huddle', n: [5] } ] },
  { file: 'B1-04 Lesson 1.3 The Real Cost of an Automatic Yes', module: M[1], lesson: 'Lesson 1.3: The Real Cost of an Automatic Yes', slides: [
    { t: 'title', eyebrow: 'Lesson 1.3', title: 'The Real Cost of an Automatic Yes', icon: 'PiCheckBold', photo: 'calendar', n: [0] },
    { t: 'question', eyebrow: 'Not just “Can I do this?”', text: 'Am I the right person, and what important work will suffer if I keep saying yes?', n: [1] },
    { t: 'statement', text: 'A thoughtful no can protect the commitments you’ve already made.', sub: 'Promising everything and delivering inconsistently isn’t serving people well.', icon: 'PiHandPalmBold', n: [2] },
    { t: 'grid4', title: 'Before you accept, ask', items: [['1', 'What outcome does it serve?', 'PiTargetBold'], ['2', 'Who should own it?', 'PiUserCircleBold'], ['3', 'What has to stop to make room?', 'PiStopCircleBold'], ['4', 'What happens if I decline?', 'PiQuestionBold']], n: [3] },
    { t: 'cards3', title: 'Then choose', items: [['Hand off', 'It belongs elsewhere: make it clear', 'PiArrowBendUpRightBold'], ['Schedule', 'Important, not urgent: decide later', 'PiCalendarBold'], ['Say so', 'Unreasonable burden: without blame', 'PiChatCircleTextBold']], n: [4] },
    { t: 'statement', text: 'Rest, family, faith and reflection make thoughtful leadership possible.', sub: 'Being available to everyone can make you unavailable to the people you most want to serve.', icon: 'PiSunHorizonBold', photo: 'coffee_notebook', n: [5] } ] },
  reuse('B2-01 Lesson 2.1 How to Hand Work Back', M[2], 'Lesson 2.1: How to Hand Work Back Without Abandoning People', 'M8-03 Lesson 8.2 How to Hand Work Back', 'Lesson 2.1'),
  reuse('B2-02 Lesson 2.2 Your Tool the Three-Column Handoff', M[2], 'Lesson 2.2: Your Tool, the Three-Column Handoff', 'M8-04 Lesson 8.3 Your Tool the Three-Column Handoff', 'Lesson 2.2 · Your tool'),
  { file: 'B2-03 Lesson 2.3 Resetting Expectations Gracefully', module: M[2], lesson: 'Lesson 2.3: Resetting Expectations Gracefully', slides: [
    { t: 'title', eyebrow: 'Lesson 2.3', title: 'Resetting Expectations Gracefully', icon: 'PiArrowCounterClockwiseBold', photo: 'two_women_window', n: [0] },
    { t: 'steps', title: 'A firm boundary can still be gracious', items: [['Yours', 'What you’ll own', 'PiUserCircleBold'], ['Theirs', 'What they’ll own', 'PiUsersBold'], ['Escalate', 'When you’re available', 'PiClockBold']], tool: 'Disappointment is normal when you change the pattern.', n: [1] },
    { t: 'statement', text: 'You’re not rejecting the person.', sub: 'You’re refusing a system where their growth depends on your exhaustion.', icon: 'PiHandHeartBold', n: [2] },
    { t: 'signs', title: 'Specific and respectful', items: [['“I can review your plan, but I can’t write the report for you.”', 'PiFileTextBold'], ['“I need the required evidence before I sign.”', 'PiSealCheckBold'], ['“Send me the urgent facts, and we’ll agree on the next time.”', 'PiCalendarBold']], n: [3, 4] },
    { t: 'question', eyebrow: 'The practical test', text: 'Can they act with the information, authority and support you’ve given?', sub: 'If yes, don’t take it back just because they do it differently.', n: [5] } ] },
  { file: 'B3-01 Lesson 3.1 Protect Your Capacity Like a Team Resource', module: M[3], lesson: 'Lesson 3.1: Protect Your Capacity Like a Team Resource', slides: [
    { t: 'title', eyebrow: 'Lesson 3.1', title: 'Protect Your Capacity Like a Team Resource', icon: 'PiBatteryHighBold', photo: 'coffee_window', n: [0] },
    { t: 'statement', text: 'A competent fixer is very good at looking fine, right up until they aren’t.', sub: 'I had nothing left for the things that were actually mine.', icon: 'PiMaskHappyBold', photo: 'head_in_hands', n: [1] },
    { t: 'quote', text: '“A depleted leader is unavailable in slow motion.”', sub: 'Protect your capacity like a team resource, because it is.', photo: 'exhausted_desk', n: [2] },
    { t: 'grid4', title: 'Not signs you’ve stopped caring', items: [['1', 'Rest', 'PiMoonBold'], ['2', 'Family', 'PiHeartBold'], ['3', 'Faith', 'PiSunHorizonBold'], ['4', 'Reflection', 'PiNotePencilBold']], n: [3] },
    { t: 'statement', text: 'Still be standing, clear-eyed and whole, next year.', sub: 'The most generous thing you can do for the people who depend on you.', icon: 'PiPlantBold', n: [4] } ] },
  { file: 'B3-02 Lesson 3.2 When Stepping Away Is a Leadership Decision', module: M[3], lesson: 'Lesson 3.2: When Stepping Away Is a Leadership Decision', slides: [
    { t: 'title', eyebrow: 'Lesson 3.2', title: 'When Stepping Away Is a Leadership Decision', icon: 'PiDoorOpenBold', photo: 'boardroom_window', n: [0] },
    { t: 'statement', text: 'There was behavior I couldn’t keep lending my name to.', sub: 'Processes broken, member concerns unanswered.', icon: 'PiWarningBold', n: [1] },
    { t: 'statement', text: 'I thanked the people who deserved thanking, and stepped down.', sub: 'Staying would have meant co-signing a dysfunction I couldn’t fix from inside.', icon: 'PiHandshakeBold', photo: 'handshake_men', n: [2] },
    { t: 'steps', title: 'Leaving shouldn’t be your first reaction', items: [['Separate', 'Ordinary difficulty from repeated violations', 'PiScalesBold'], ['Document', 'Your concerns, and get advice', 'PiFileTextBold'], ['Ask', 'Can it still improve from inside?', 'PiQuestionBold']], n: [3] },
    { t: 'grid4', title: 'If you leave, leave well', items: [['1', 'An orderly transition', 'PiArrowsLeftRightBold'], ['2', 'Safeguard records and confidences', 'PiLockBold'], ['3', 'Protect the people served', 'PiHandHeartBold'], ['4', 'No public accusations', 'PiSpeakerSlashBold']], n: [4] },
    { t: 'statement', text: 'Stepping away doesn’t erase duties. It clarifies which ones remain.', icon: 'PiSignpostBold', n: [5] } ] },
  { file: 'B3-03 Course Close', module: M[3], lesson: 'Course Close', slides: [
    { t: 'title', eyebrow: 'Course close', title: 'Stop Carrying What Isn’t Yours', sub: 'You finished the course', icon: 'PiTrophyBold', photo: 'team_celebrate', n: [0] },
    { t: 'cards3', title: 'Remember: sort, then hand back', items: [['Mine to Decide', 'Choices my role must make', 'PiScalesBold'], ['Mine to Oversee', 'Others do it; I stay accountable', 'PiEyeglassesBold'], ['Not Mine to Own', 'Hand it back with authority and support', 'PiHandPalmBold']], note: 'Rescuing feels generous but builds dependence.', n: [1] },
    { t: 'statement', text: 'Protect your capacity like a team resource.', sub: 'And if a table costs more than it should, leave well.', icon: 'PiBatteryHighBold', n: [2] },
    { t: 'steps', title: 'Your assignment', items: [['Hand back', 'The one thing in your capstone plan, this week', 'PiHandshakeBold'], ['Audit', 'Keep your 30-day rescue audit going', 'PiClipboardTextBold']], n: [3] },
    ...courseEnd(4) ] },
] };
