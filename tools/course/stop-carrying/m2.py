"""Stop Carrying, Module 2: Hand It Back."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
from common import reuse
POS = 2
OBJECTIVES = ["Make a complete handoff: result, authority, support and a review date",
              "Sort obligations with the Three-Column Handoff",
              "Reset expectations after you've trained people to expect unlimited access"]
LESSONS = []

LESSONS.append(reuse(8, 2, "Lesson 2.1: How to Hand Work Back Without Abandoning People"))
LESSONS.append(reuse(8, 5, "Lesson 2.2: Your Tool, the Three-Column Handoff"))

LESSONS.append(dict(title="Lesson 2.3: Resetting Expectations Gracefully", kind="video", minutes=2, body=dict(
    summary="The hardest boundary comes after you've trained people to expect unlimited access to you.",
    transcript=P(
        "The hardest boundary often comes after you've trained people to expect unlimited access to you.",
        "They may be disappointed when you change the pattern. That's normal. A firm boundary can still be gracious. Explain what you'll own, what they'll own, and when you're available for an escalation.",
        "You're not rejecting the person. You're refusing a system in which their growth depends on your exhaustion.",
        "A good boundary is specific and respectful. “I can review your plan, but I can't write the report for you.” “I'm responsible for the final approval, so I need the required evidence before I sign.” “I'm not available for an unscheduled meeting today. Send me the urgent facts, and we'll agree on the next appropriate time.”",
        "Those sentences keep you serving while making responsibility visible.",
        "Here's a practical test: can the person act with the information, authority and support you've given them? If not, your handoff is incomplete. If yes, resist the urge to take the work back just because they do it differently from you. Set the review date, then let competence grow."),
    after="<h3>Boundary sentences that still serve</h3><ul><li>“I can review your plan, but I can't write the report for you.”</li><li>“I'm responsible for the final approval, so I need the required evidence before I sign.”</li><li>“I'm not available for an unscheduled meeting today. Send me the urgent facts, and we'll agree on the next appropriate time.”</li><li>“I can help you think through the next step, but I can't own this for you.”</li></ul>",
    check=[dict(q="Someone does a delegated task well, but differently from how you would. What should you do?",
                options=["Take it back and redo it your way", "Let them keep it, set a review date, and let competence grow", "Criticize the method publicly", "Stop delegating to them"],
                answer=1, right="Right. Different isn't wrong.", wrong="Not quite. Taking work back because it's different teaches dependency.")],
)))

LESSONS.append(reuse(8, 4, "Practice 1: The Report You Keep Rewriting"))

LESSONS.append(dict(title="Practice 2: The Request That Isn't Yours", kind="scenario", minutes=4, body=dict(
    summary="Say a clear no without an apology marathon.",
    setup=P("A peer in another department asks you to take over planning their team's annual conference because “you're so good at events.” You've done it twice before as a favor. It isn't part of your role, and your own team has a major deadline the same month."),
    steps=[
        dict(q="How do you respond?", options=[
            dict(text="“I'm so sorry, I really wish I could, I feel terrible, maybe I could do part of it...”", ok=False,
                 feedback="An apology marathon undoes your boundary and invites negotiation."),
            dict(text="“I can't take ownership of the conference this year. I can share my planning templates and spend thirty minutes walking your lead through them.”", ok=True,
                 feedback="Right. A clear no, plus support that doesn't make you the owner.")]),
        dict(q="The peer says, “But no one else knows how.” What now?", options=[
            dict(text="“That's exactly why I'd like to help someone on your team learn it. Who should I meet with?”", ok=True,
                 feedback="You turned dependence into capacity-building."),
            dict(text="“Fine. I'll do it one more time.”", ok=False,
                 feedback="“One more time” is how the third year happens.")]),
        dict(q="After the walkthrough, their lead emails you questions every day. What do you do?", options=[
            dict(text="Answer each one in detail, as fast as you can.", ok=False,
                 feedback="You're quietly taking ownership back."),
            dict(text="Suggest a 20-minute weekly check-in for questions, and point them to their own manager for decisions.", ok=True,
                 feedback="Support with a boundary. They own it; you're available on a schedule.")]),
    ],
    close="<p><strong>The lesson:</strong> protecting your capacity isn't withdrawing care. It's making responsible care sustainable.</p>",
)))

LESSONS.append(reuse(8, 6, "Your Turn: The Three-Column Handoff"))

LESSONS.append(dict(title="Module 2 Quiz", kind="quiz", minutes=5, body=dict(
    summary="Six questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="Which is a complete handoff?", options=["“Do what you can, and I'll fix whatever's left at the end.”", "Result, deadline, decision rights, support and review date", "“You handle it. I trust you, so do it however you like.”", "“Let me know if you need any help once you get started.”"], answer=1,
             explain="“You handle it” isn't delegation."),
        dict(q="What are the three columns?", options=["Urgent Today, Important Soon, Nice to Have", "Do It Now, Do It Later, Give It to Someone Else", "Mine to Decide, Mine to Oversee, Not Mine to Own", "My Work, Your Work, Work We Do Together"], answer=2,
             explain="Sort by accountability, not by who asked loudest."),
        dict(q="Does delegation erase your accountability?", options=["Only when the person is newer than the rest of the team", "Only when it's written into the person's job description", "Yes; once they've accepted it, the result is theirs", "No; you still have a duty to oversee and support it"], answer=3,
             explain="Some duties stay yours to oversee even when someone else does the work."),
        dict(q="How should you reset expectations after years of unlimited access?", options=["Explain what you'll own, what they'll own, and when you're available", "Send a policy to the whole team, so that no one feels singled out", "Keep helping the people who need you most, and cut off the rest", "Stop answering for a while, and let them get used to it slowly"], answer=0,
             explain="A firm boundary can still be gracious."),
        dict(q="What's the practical boundary test?", options=["Is the work being done the way that you would have done it?", "Can they act with the information, authority and support they have?", "Are they comfortable with the way the work's been divided up?", "Have they told you that they appreciate being trusted with it?"], answer=1,
             explain="If not, the handoff is incomplete. If yes, let competence grow."),
        dict(q="What's wrong with an “apology marathon”?", options=["It makes you look unprepared", "It's too short to be sincere", "It undoes your boundary", "It keeps them from responding"], answer=2,
             explain="Offer a boundary instead of an apology marathon."),
    ],
)))
