"""Stop Carrying, Module 1: The Cost of Being Everybody's Fixer."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
from common import reuse
POS = 1
OBJECTIVES = ["See how rescuing burns out both the team and the leader",
              "Recognize a system that has organized itself around your exhaustion",
              "Count the real cost of an automatic yes"]
LESSONS = []

LESSONS.append(dict(title="Welcome: Being Needed Isn't the Same as Being Valuable", kind="video", minutes=2, is_preview=True, body=dict(
    summary="For most of her life, Dr. K was everyone's fixer. This course is what she learned.",
    transcript=P(
        "Hi, I'm Dr. Karen Hamilton. Welcome to <em>Stop Carrying What Isn't Yours</em>.",
        "I have a confession that will sound like a humblebrag until you feel the weight underneath it. For most of my life, I was everyone's fixer. Bring me the problem, any problem, and I'd carry it. Partly because I love watching people win. And partly, if I'm honest, because being needed felt like being valuable.",
        "Those two things braided together so tightly that for years I couldn't tell where one ended and the other began. And it nearly cost me everything worth having.",
        "In this course, you'll learn what rescuing really costs, how to hand work back without abandoning people, and how to protect your capacity for the long game, including when stepping away is the responsible choice.",
        "Boundaries aren't abandonment. They're how you keep responsibility visible and sustainable. Let's begin."),
    after="<h3>How this course works</h3><ul><li><strong>3 modules</strong>: the cost of fixing, handing it back, and the long game.</li><li><strong>Practice scenarios</strong> and activities that save your answers.</li><li><strong>A quiz</strong> ends each module. You need 80% to pass.</li><li><strong>A certificate</strong> when you finish.</li></ul>",
)))

LESSONS.append(reuse(8, 1, "Lesson 1.1: The Debt You Invented"))

LESSONS.append(dict(title="Lesson 1.2: You Can't Empower People While Doing Their Thinking", kind="video", minutes=2, body=dict(
    summary="When the system quietly organizes itself around the leader's exhaustion.",
    transcript=P(
        "I've spent enough time developing people to know how attractive the rescuer role is.",
        "You're the one who sees the problem quickly, makes the call, smooths the conflict, and delivers the overdue work. People appreciate you. The crisis fades. Then another crisis arrives, and everyone waits for the same person to fix it. The system has quietly organized itself around the leader's exhaustion.",
        "Picture a manager who personally edits every presentation before it goes out. The work looks great. But the team never learns the standard. A better approach: define what a good presentation must contain, train people on that standard, review an early draft, and then let the owner finish. The leader keeps oversight without becoming the permanent production department.",
        "The question isn't “How do I stop caring?” It's “What does responsible support look like when I'm not doing another person's work?”",
        "Sometimes the answer is a clearer deadline. Sometimes it's training. Sometimes it's a difficult conversation about performance. Sometimes it's moving a decision to the person who's actually authorized and equipped to make it.",
        "The goal is a team that can function well, not a leader whose value depends on being indispensable."),
    after="<blockquote>What looks like dedication may be a warning light.</blockquote><h3>Signs the system runs on your exhaustion</h3><ul><li>Unfinished work lands on your desk by default.</li><li>Every uncomfortable conversation gets escalated to you.</li><li>Your vacations turn into a string of emergency calls.</li><li>You quietly rewrite other people's work after they finish.</li></ul>",
    check=[dict(q="A manager rewrites every team presentation. What's the better approach?",
                options=["Keep rewriting; quality matters", "Define the standard, train the team, review an early draft, then let the owner finish", "Stop reviewing presentations entirely", "Hire someone to rewrite them"],
                answer=1, right="Right. Oversight without becoming the permanent production department.", wrong="Not quite. Look for the option that builds the team's ability to meet the standard.")],
)))

LESSONS.append(dict(title="Lesson 1.3: The Real Cost of an Automatic Yes", kind="video", minutes=2, body=dict(
    summary="Every yes spends time, attention, credibility or resources that can't be spent twice.",
    transcript=P(
        "An entrepreneur learns quickly that every yes has a cost. Time spent rescuing work someone else could own is time taken from clients, from building the business, from developing people.",
        "So the question isn't just “Can I do this?” It's “Am I the right person to do this, and what important work will suffer if I keep saying yes?”",
        "Leaders in mission-driven work often feel especially guilty saying no, because the needs are real. But a program that promises everything and delivers inconsistently isn't serving people well. A thoughtful no can protect the commitments you've already made.",
        "Before accepting a request, ask: What outcome does it serve? Who should own it? What has to stop or change to make room? What obligations does it trigger? What happens if I decline?",
        "If it belongs elsewhere, make the handoff clear. If it's important but not urgent, schedule a decision. If it creates an unreasonable burden, say so without blaming the person who asked.",
        "And this applies to your personal life, too. Being available to everyone all the time can make you unavailable to the people you most want to serve. Rest, family, faith and reflection aren't signs that a leader has stopped caring. They're what make thoughtful leadership possible."),
    after="<h3>Before you say yes</h3><ol><li>What outcome does this serve?</li><li>Who should own it?</li><li>What must stop or change to make room?</li><li>What obligations does it trigger?</li><li>What happens if I decline?</li></ol><p>If nothing can stop, the answer may be “not now” or “not in that form.”</p>",
    check=[dict(q="A worthy new project lands on your plate, and nothing else can stop. What's a responsible answer?",
                options=["Yes, and work nights", "“Not now,” or “not in that form,” with a clear reason and handoff", "Say yes and quietly drop something else", "Ignore the request"],
                answer=1, right="Right. A thoughtful no protects the commitments you've already made.", wrong="Not quite. Every yes spends something that can't be spent twice.")],
)))

LESSONS.append(dict(title="Your Turn: Start Your 30-Day Rescue Audit", kind="activity", minutes=10, body=dict(
    summary="The audit from the book. Track what you take back, and why.",
    intro=P("For the next 30 days, each time someone brings a problem back to you, mark it as one of three things: a decision only you can make, a situation that needs your oversight, or a task someone else can own with support. Record what you actually did, not what you meant to do. Start here with the last week."),
    fields=[
        dict(id="mine", label="Decisions only I could make (last week)"),
        dict(id="oversee", label="Situations that needed my oversight"),
        dict(id="theirs", label="Tasks someone else could have owned with support"),
        dict(id="why", label="Why I took the third kind back (speed, control, guilt, being needed?)"),
        dict(id="yes", label="One automatic yes I'll stop giving, and what I'll say instead"),
        dict(id="checkin", label="The date I'll review my 30-day audit"),
    ],
)))

LESSONS.append(dict(title="Module 1 Quiz", kind="quiz", minutes=5, body=dict(
    summary="Six questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="What braided together in Dr. K's habit of fixing everything?", options=["Working faster than others, and being better at the details", "Fearing she would fail, and resenting the people who did", "Loving to see people win, and feeling valuable when needed", "Wanting to move up, and needing people to notice her work"], answer=2,
             explain="For years she couldn't tell where one ended and the other began."),
        dict(q="Carrying people who aren't ready for a role:", options=["Builds their confidence until they catch up", "Gives the rest of the team a good example", "Shows them the loyalty that they've earned", "Exposes them and slows everyone around them"], answer=3,
             explain="It may be avoidance disguised as generosity."),
        dict(q="Every vacation becomes a string of emergency calls. That's most likely:", options=["A system that can't function without one person", "A leader who is dedicated to doing the job well", "A busy season that will settle down by itself", "A team that respects the leader's judgment"], answer=0,
             explain="What looks like dedication may be a warning light."),
        dict(q="What's the better question than “How do I stop caring?”", options=["“Who else could I ask to carry this, so I don't have to?”", "“How can I get more done, so that there's enough of me?”", "“What does support look like when I'm not doing their work?”", "“What would happen if I simply stopped helping altogether?”"], answer=2,
             explain="Sometimes the answer is a deadline, training, a hard conversation, or moving the decision."),
        dict(q="Which is a question to ask before saying yes?", options=["Has somebody else already turned it down?", "What must stop or change to make room?", "Will they think less of me if I say no?", "Is this something I'd enjoy working on?"], answer=1,
             explain="If nothing can stop, the answer may be “not now” or “not in that form.”"),
        dict(q="In the 30-day rescue audit, what's the warning sign?", options=["Making the decisions that only you are able to make", "Telling someone that you can't take on one more thing", "Checking in on the work that you've delegated to others", "Repeatedly taking back tasks someone else could own"], answer=3,
             explain="If you keep taking back the third kind, you're teaching dependency."),
    ],
)))
