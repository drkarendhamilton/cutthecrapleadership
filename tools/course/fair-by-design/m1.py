"""Fair by Design, Module 1: When Influence Outranks Integrity."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
from common import reuse
POS = 1
OBJECTIVES = ["Recognize politics wherever influence starts to outrank judgment",
              "Tell healthy loyalty from loyalty that demands silence",
              "Spot the meeting after the meeting, and what it costs"]
LESSONS = []

LESSONS.append(dict(title="Welcome: Positions of Trust Belong to the Mission", kind="video", minutes=3, is_preview=True, body=dict(
    summary="Politics doesn't begin or end with an election. It shows up wherever influence outranks judgment.",
    transcript=P(
        "Hi, I'm Dr. Karen Hamilton. Welcome to <em>Fair by Design</em>.",
        "I've worked in government, higher education, nonprofits and civic leadership. I've been part of rooms where people were considered for leadership roles, boards and committees. And I learned something early: politics doesn't begin or end with an election. It shows up anywhere relationships, access or influence threaten to outrank sound judgment.",
        "You can see it in the questions people ask before a decision, and in the questions they suddenly stop asking once someone they know is involved.",
        "A seat at the table is not a reward for loyalty. A leadership position is not a favor to hand out. Positions of trust belong to the mission and to the people the organization exists to serve.",
        "In this course, you'll learn to recognize politics in everyday decisions, make decisions you can explain before you know who benefits, and handle serious concerns with both care and due process. Let's begin."),
    after="<h3>How this course works</h3><ul><li><strong>3 modules</strong>: recognizing politics, fair decisions, and serious concerns.</li><li><strong>Practice scenarios</strong> and activities that save your answers.</li><li><strong>A quiz</strong> ends each module. You need 80% to pass.</li><li><strong>A certificate</strong> when you finish.</li></ul>",
)))

LESSONS.append(reuse(4, 1, "Lesson 1.1: When Loyalty Becomes Silence"))

LESSONS.append(dict(title="Lesson 1.2: Four Obstacles, One Decision", kind="video", minutes=2, body=dict(
    summary="How complacency, red tape, assumptions and politics can meet in one ordinary choice.",
    transcript=P(
        "Watch how all four obstacles can show up in one ordinary decision, like choosing who gets a leadership role.",
        "Complacency says, “This is how we've always chosen people.” Red tape hides the criteria behind a process nobody questions. Assumptions say, “We know this person, so we know what they'll do.” And politics says, “Don't risk the relationship by challenging the decision.”",
        "Cut through all four and the question becomes simple. What's fair? What does the evidence support? And what serves the people who trusted us to lead?",
        "I've been in conversations where the room got quiet the moment someone asked how a decision would be justified. Nobody yelled. Someone shifted to how it would look. Someone else worried about who might be offended. And the central question, whether the decision was fair and defensible, sat there unanswered.",
        "So I learned to ask plainly. What criteria are we using? Who benefits? Has a conflict been disclosed? Would the decision be the same if a different person were involved?",
        "Those questions aren't accusations. They're the work."),
    after="<h3>Four questions that are the work, not an accusation</h3><ol><li>What criteria are we using?</li><li>Who benefits?</li><li>Has any conflict been disclosed?</li><li>Would the decision be the same if a different person were involved?</li></ol>",
    check=[dict(q="Someone asks, “What criteria are we using for this appointment?” How should a leader hear that?",
                options=["As an accusation", "As disloyalty", "As a fair question that's part of the work", "As a sign they want the job"],
                answer=2, right="Right. Asking about criteria isn't an accusation. It's the work.", wrong="Not quite. Fair questions about process protect everyone, including the leader.")],
)))

LESSONS.append(dict(title="Lesson 1.3: The Meeting After the Meeting", kind="video", minutes=2, body=dict(
    summary="When the real decision happens among a few insiders after the official one.",
    transcript=P(
        "There's a kind of politics that almost never appears on an agenda.",
        "A decision is supposedly made in an open meeting. But the real discussion happens afterward, among a few insiders. By the time staff hear the announcement, the reasons are unclear, the criteria have shifted, and asking a question sounds like disloyalty.",
        "People learn to spend more energy reading relationships than doing the work.",
        "Leaders sometimes defend this as practical reality. Relationships matter, they say. Of course they do. But there's a difference between building trust and using access to secure a private advantage. You can value collaboration and still insist that decisions about people, money or opportunity follow criteria you could explain without embarrassment.",
        "If you suspect an unfair process, start with what you can establish. Which role had the authority? What standards were supposed to apply? Was the decision and its reasoning recorded? Is there a route for raising a concern? Don't treat rumor as evidence, and don't turn an ethical question into a personal feud.",
        "The strongest challenge to politics isn't another faction. It's a fair process."),
    after="<h3>If you suspect an unfair process, ask</h3><ul><li>Which role had authority to decide?</li><li>What standards were supposed to apply?</li><li>Was the decision and its reasoning recorded?</li><li>What route exists to raise a concern?</li></ul><blockquote>The strongest challenge to politics is a fair process, not another faction.</blockquote>",
    check=[dict(q="You suspect a promotion was decided privately by insiders. What's the best first step?",
                options=["Start your own group to push back", "Spread what you've heard", "Start with what you can establish: authority, standards, records and the route for concerns", "Say nothing"],
                answer=2, right="Right. Evidence and process, not rumor or factions.", wrong="Not quite. Rumors and factions just add more politics.")],
)))

LESSONS.append(dict(title="Your Turn: Where Influence Shows Up Here", kind="activity", minutes=10, body=dict(
    summary="Look honestly at how decisions get made in your area. Patterns only, no names.",
    intro=P("Describe patterns, not people. Don't record allegations or confidential matters here. Your answers are saved and printable."),
    fields=[
        dict(id="decisions", label="Which decisions in my area involve people, money or opportunity?"),
        dict(id="criteria", label="Which of those have written criteria? Which don't?"),
        dict(id="after", label="Where does the real decision happen after the official one?"),
        dict(id="silence", label="When do people go quiet? What does that tell me?"),
        dict(id="mine", label="Where might my own relationships be influencing my judgment?"),
        dict(id="one", label="One decision I'll make fairer, and how"),
    ],
)))

LESSONS.append(dict(title="Module 1 Quiz", kind="quiz", minutes=5, body=dict(
    summary="Six questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="Where does politics show up, according to this course?", options=["Anywhere relationships or influence threaten to outrank sound judgment", "Only at the executive level, where budgets and titles get decided", "Anywhere two people want different things and neither will back down", "Only in government, where people have to campaign for their positions"], answer=0,
             explain="Politics doesn't begin or end with an election."),
        dict(q="Who do positions of trust belong to?", options=["The board, which has the power to take them back", "The people who earned them by staying loyal", "The mission and the people the organization serves", "The leader, for as long as they hold the title"], answer=2,
             explain="A seat at the table isn't a reward for loyalty."),
        dict(q="Healthy loyalty:", options=["Defends the leader in public, no matter what they've done", "Saves its concerns until the leader asks to hear them", "Protects the appearance of harmony when things are tense", "Tells the truth because the mission and people matter"], answer=3,
             explain="Unhealthy loyalty demands silence. Healthy loyalty tells the truth."),
        dict(q="Complaints dropped after people who raised concerns were told to be “team players.” What does that mean?", options=["The team learned to get along", "The reporting pathway failed", "The problems were finally solved", "The complaints were never serious"], answer=1,
             explain="Numbers can improve only because people stopped reporting."),
        dict(q="Which is one of the four questions that are “the work”?", options=["Would the people closest to us be upset with this decision?", "Would this decision look good to the people above us?", "Would we be able to change this decision later if we had to?", "Would the decision be the same if it were a different person?"], answer=3,
             explain="Criteria, who benefits, disclosed conflicts, and the swap question."),
        dict(q="What's the strongest challenge to politics?", options=["A fair process", "A stronger faction", "A public statement", "A popular leader"], answer=0,
             explain="Make reasoning fair, visible where appropriate, and consistent under pressure."),
    ],
)))
