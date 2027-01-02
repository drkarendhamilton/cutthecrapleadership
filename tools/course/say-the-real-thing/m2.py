"""Say the Real Thing, Module 2: The Truth-to-Action Conversation."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
from common import reuse
POS = 2
OBJECTIVES = ["Choose the right conversation: coaching, accountability or a sensitive report",
              "Use the five steps of the Truth-to-Action Conversation",
              "Hold the standard with a respected high performer"]
LESSONS = []

LESSONS.append(reuse(5, 2, "Lesson 2.1: Three Conversations, Three Different Purposes"))
LESSONS.append(reuse(5, 5, "Lesson 2.2: Your Tool, the Truth-to-Action Conversation"))
LESSONS.append(reuse(5, 3))
LESSONS.append(reuse(5, 4, "Practice 1: The Missed Deadline"))

LESSONS.append(dict(title="Practice 2: The Respected High Performer", kind="scenario", minutes=4, body=dict(
    summary="The standard has to hold when the person has an impressive reputation.",
    setup=P("Jordan has been your best salesperson for six years and is admired across the company. Lately, Jordan has been skipping the required client follow-up notes. Two newer reps were written up last quarter for the same thing.",
            "Your own manager says, “Jordan brings in the numbers. Don't rock the boat.”"),
    steps=[
        dict(q="How do you open with Jordan?", options=[
            dict(text="“Your past contributions matter, and I value them. Today's role still requires the follow-up notes, and they've been missing for six weeks. I want to talk about that gap.”", ok=True,
                 feedback="Right. You honored the record and still named the gap plainly."),
            dict(text="“Hey, no big deal, but if you get a chance, maybe do the notes?”", ok=False,
                 feedback="That's the exception everyone notices. The newer reps were written up for the same thing."),
            dict(text="“You think the rules don't apply to you.”", ok=False,
                 feedback="That's a motive, not a fact. It turns the person into the problem.")]),
        dict(q="Jordan says, “The notes are busywork. My numbers speak for themselves.”", options=[
            dict(text="“Maybe you're right. Skip them.”", ok=False,
                 feedback="If the notes really are busywork, fix the process for everyone. Don't create a private exception."),
            dict(text="“The notes protect the client when someone else picks up the account. If they're busywork, help me improve them for the whole team. Until then, the standard applies to everyone.”", ok=True,
                 feedback="Exactly. You negotiated the action, not the truth, and invited Jordan to help fix the process.")]),
        dict(q="How do you close?", options=[
            dict(text="“Notes are current by Friday. Bring me two ideas to make them faster by the 15th. We'll review both then.”", ok=True,
                 feedback="An action, an owner, a deadline and a review, applied the same way you'd apply it to anyone."),
            dict(text="“Glad we talked. I trust you'll sort it out.”", ok=False,
                 feedback="Relief isn't resolution. Without a date, nothing changes.")]),
    ],
    close="<p><strong>The lesson:</strong> use the same standard you would use for someone without an impressive reputation.</p>",
)))

LESSONS.append(dict(title="From the Field Guide: Six Openings to Practice", kind="reading", minutes=2, body=dict(
    summary="Opening lines from The Difficult Conversation Field Guide in Part Three of the book (pages 98 to 100).",
    html=P("A script is a starting point, not a substitute for judgment. Practice one sentence aloud, adapt it to your own voice, and record the agreed next step.")
       + "<h3>Missed commitments</h3><blockquote>“We agreed this would be finished on ___. It wasn't, and the delay affected ___. Help me understand what got in the way. We need a plan you can own and a date we can check.”</blockquote><p><strong>Then:</strong> ask what support was missing, agree on a corrective step, and put the next check-in in writing.</p>"
       + "<h3>The process no one can explain</h3><blockquote>“I want to understand what this step protects. If it's required, we'll honor it. If it's duplication, let's test a better way.”</blockquote>"
       + "<h3>The person you may have underestimated</h3><blockquote>“I've been making an assumption about your readiness for this assignment. I want to test that fairly. Tell me about your experience and what you'd need to succeed.”</blockquote>"
       + "<h3>Pushback on a needed change</h3><blockquote>“I hear that this change worries you. What specific risk do you see? We'll look at it before moving ahead. We still need to address the current problem.”</blockquote>"
       + "<h3>Giving a clear no</h3><blockquote>“I can't take responsibility for that assignment. I can tell you who owns it and what information they need from me.”</blockquote>"
       + "<h3>A complaint without confirmed facts</h3><blockquote>“I can't determine what happened from one conversation. I can make sure the concern is documented and handled fairly.”</blockquote>"
       + "<p class=\"muted\">The complete set of twelve situations is in the Difficult Conversation Field Guide download and in Part Three of <em>Cut the CRAP Leadership</em>.</p>",
)))

LESSONS.append(reuse(5, 6, "Your Turn: Plan Your Truth-to-Action Conversation"))

LESSONS.append(dict(title="Module 2 Quiz", kind="quiz", minutes=5, body=dict(
    summary="Six questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="Expectations were clear, support was given, and a commitment was missed. Which conversation is this?", options=["Coaching", "Accountability", "Celebration", "Sensitive report"], answer=1,
             explain="Name the measurable gap and agree on a reliable plan."),
        dict(q="An employee reports possible harassment. What's the right first response?", options=["Ask questions until you're sure of what happened, then act", "Have a quiet word with the person they've named, to coach them", "Thank them, document it and route it to the proper process", "Keep an eye on it, and step in if it happens a second time"], answer=2,
             explain="A sensitive report needs a fair, formal process and protection against retaliation."),
        dict(q="Put the Truth-to-Action steps in order.", options=["Fact, impact, listen, action, follow-through", "Listen, fact, action, impact, follow-through", "Impact, fact, follow-through, action, listen", "Action, fact, impact, listen, follow-through"], answer=0,
             explain="Fact, impact, listen, action, follow-through."),
        dict(q="What does “negotiate the action, not the truth” mean?", options=["The facts stay open until both people can agree on what happened", "The leader leaves out the facts that are likely to upset the person", "The employee sets the standard, and the leader sets the deadline", "The standard stays firm; the plan and support are worked out together"], answer=3,
             explain="The truth stays. The plan is what you build together."),
        dict(q="A top performer ignores a rule others were disciplined for. What's fair?", options=["Ask HR to handle it quietly, so you don't lose the relationship", "Discipline them harder, so the whole team sees you're serious", "Hold them to the same standard, and fix the rule if it's flawed", "Let it go this time, because their results are carrying the team"], answer=2,
             explain="The standard has to hold when the person is admired."),
        dict(q="What's the best way to check the conversation was clear?", options=["Send them a detailed email that covers what you discussed", "Ask them to say the next step back in their own words", "Watch their face, and assume that a nod means they agree", "Ask them whether they have any questions before they go"], answer=1,
             explain="If they can't say it back, your message may not have been clear enough."),
    ],
)))
