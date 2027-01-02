"""Stop Carrying, Module 3: The Long Game."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
from common import reuse, evaluation, close
POS = 3
OBJECTIVES = ["Protect your capacity as a team resource",
              "Decide responsibly when stepping away is the right boundary",
              "Leave well: orderly transitions and the duties that remain"]
LESSONS = []

LESSONS.append(dict(title="Lesson 3.1: Protect Your Capacity Like a Team Resource", kind="video", minutes=2, body=dict(
    summary="A depleted leader isn't noble; they're just unavailable in slow motion.",
    transcript=P(
        "Here's what the fixer never tells you, because they haven't admitted it yet: there's a bottom to the well.",
        "The people drawing from it almost never notice the level dropping until the day the bucket comes up empty. I hit that bottom. I remember a season when I was carrying so much that wasn't mine that I had nothing left for the things that actually were. And no one around me had any idea, because a competent fixer is very good at looking fine right up until they aren't.",
        "So protect your capacity like it's a team resource, because it is. A depleted leader isn't noble. They're just unavailable in slow motion.",
        "Rest, family, faith and reflection aren't signs that a leader has stopped caring. They're part of what makes thoughtful leadership possible. You can be generous without promising unlimited access to yourself.",
        "The single most generous thing you can do for the people who depend on you is to still be standing, clear-eyed and whole, next year."),
    after="<blockquote>The most generous thing you can do for the people who depend on you is to still be standing, clear-eyed and whole, next year.</blockquote><h3>Capacity check</h3><ul><li>What did I carry this week that wasn't mine?</li><li>What did I have nothing left for?</li><li>What protected time do I keep, and what keeps eating it?</li></ul>",
    check=[dict(q="Why is a leader's capacity a team resource?",
                options=["It isn't; it's personal", "A depleted leader becomes unavailable to the people who depend on them", "Teams pay for it", "It's in the job description"],
                answer=1, right="Right. Burnout doesn't just cost you; it costs everyone relying on you.", wrong="Not quite. Think about who's affected when the leader runs dry.")],
)))

LESSONS.append(dict(title="Lesson 3.2: When Stepping Away Is a Leadership Decision", kind="video", minutes=3, body=dict(
    summary="Not every table is yours to keep sitting at, and how to leave well.",
    transcript=P(
        "Sometimes a boundary means leaving a role or a relationship.",
        "I've taken that exit more than once. One of the cleanest was a leadership role in a group whose mission I believed in. The processes had broken down, member concerns were going unanswered, and there was behavior I couldn't, in good conscience, keep lending my name to.",
        "I didn't make a scene or fire off accusations. I thanked the people who deserved thanking and stepped down, because staying would have meant co-signing a dysfunction I'd already been unable to fix from the inside.",
        "But leaving shouldn't be your first reaction to every disagreement. First, separate ordinary difficulty from repeated violations. Look at your obligations to others, document your concerns, and consider getting advice or a review. Ask whether there's still a real chance to improve things from inside.",
        "And if you do leave, leave well. Finish an orderly transition. Safeguard records. Respect confidential information. Protect the people the organization serves. Don't turn uncertainty into public accusation. And never leave a preventable safety or compliance problem unaddressed.",
        "A boundary is strongest when you can explain both what you'll no longer do and what you'll keep honoring. Stepping away doesn't erase duties. It clarifies which duties remain."),
    after="<h3>Before you step away</h3><ul><li>Is this ordinary difficulty, or repeated violations?</li><li>Have I used the right channels and documented my concerns?</li><li>What obligations do I still have to others?</li><li>Is there still a real chance to improve it from inside?</li></ul><h3>Leaving well</h3><ul><li>An orderly transition</li><li>Records safeguarded, confidences respected</li><li>No public accusations built on uncertainty</li><li>No preventable safety or compliance issue left behind</li></ul>",
    check=[dict(q="You've decided to step down from a board over broken processes. What's responsible?",
                options=["Leave immediately and post about it", "Finish an orderly transition, safeguard records, and leave without public accusations", "Stay silent and keep the seat", "Take the records home"],
                answer=1, right="Right. Stepping away clarifies which duties remain.", wrong="Not quite. Leaving doesn't erase your obligations.")],
)))

LESSONS.append(reuse(8, 3, "From the Book: Lead Clear"))

LESSONS.append(dict(title="Practice: Stay or Go?", kind="scenario", minutes=4, body=dict(
    summary="Decide whether to stay and challenge, or step away.",
    setup=P("You volunteer as treasurer of a community nonprofit you love. For the third time, the board chair has asked you to approve a reimbursement without receipts. You've raised it twice in meetings, and nothing changed."),
    steps=[
        dict(q="What do you do first?", options=[
            dict(text="Resign immediately by email to the whole membership.", ok=False,
                 feedback="That skips the steps that protect the organization and turns a process concern into a public accusation."),
            dict(text="Decline to approve without documentation, put your concern in writing to the board, and ask about an independent review.", ok=True,
                 feedback="Right. Use the proper channels and keep a clean record before deciding anything else.")]),
        dict(q="The board decides to change nothing. What now?", options=[
            dict(text="Approve future requests anyway to keep the peace.", ok=False,
                 feedback="That's lending your name to something you can't responsibly support."),
            dict(text="Decide whether you can still act independently in the role. If not, plan to step down.", ok=True,
                 feedback="Not every table is yours to keep sitting at.")]),
        dict(q="You decide to step down. How?", options=[
            dict(text="Give notice, hand over the books in order, document the open concern for your successor, and thank the people who deserve it.", ok=True,
                 feedback="That's leaving well. Your duties are fulfilled, and nothing preventable is left behind."),
            dict(text="Stop showing up.", ok=False,
                 feedback="Stepping away doesn't erase duties. The records and the transition still matter.")]),
    ],
    close="<p><strong>The lesson:</strong> leadership doesn't require you to stay in every room. It requires you to act responsibly in the rooms you enter, and when it's time to leave.</p>",
)))

LESSONS.append(dict(title="Lesson 3.3: When Your Own Boss Hands You One More Thing", kind="reading", minutes=4, body=dict(
    summary="You can't always say no up the ladder. You can always show the trade-off.",
    html=P(
        "Handing work back to your team is one skill. What do you do when the work comes from above you?",
        "Many leaders say yes, say nothing, and drop something later. Your boss finds out about the trade-off after it's already happened. That isn't loyalty. It's a surprise with a delay on it.",
        "You don't have to refuse, and you don't have to complain. Put the choice where it belongs. Your boss decides what matters most, and your job is to show what it costs.")
      + "<h3>The trade-off conversation</h3><ol>"
      + "<li><strong>Say what you heard.</strong> “You'd like the report redone by Friday. Is that right?”</li>"
      + "<li><strong>Show what's on the table.</strong> “This week I'm also finishing the budget and two interviews.”</li>"
      + "<li><strong>Name the trade.</strong> “I can do the report by Friday if the budget moves to Tuesday.”</li>"
      + "<li><strong>Offer a choice.</strong> “Or I can give you a one-page version on Friday and the full report next week.”</li>"
      + "<li><strong>Ask for the decision.</strong> “Which would you rather have first?”</li>"
      + "<li><strong>Write it down.</strong> Send two lines that day, so both of you remember the same thing.</li></ol>"
      + P("Look at what's missing. There's no apology, no long story about how tired you are, and no “I'll figure it out.” There's only the truth about time, and a real choice."),
    after="<h3>If the answer is “all of it”</h3><p>Ask once more, and be specific: “I can do all three, but the interviews won't be prepared well. Are you comfortable with that?” If it's still yes, do your best work, and keep the note. Then look for the pattern. One heavy week is work. Every week is a staffing problem, and that's a different conversation.</p><p>Some things aren't a trade-off. If you're asked to skip a safety step, sign something that isn't true or break a policy, use the proper channel.</p>",
    check=[dict(q="Your boss adds a project, and your week is already full. What does this lesson ask you to do first?",
                options=["Say yes, and decide on your own which other work can wait", "Explain how tired you are, and ask for a lighter week", "Say no, and remind your boss that boundaries matter", "Show what will move if you take it, and ask them to choose"],
                answer=3, right="Right. The trade-off is now visible, and the right person is deciding.", wrong="Not quite. Who should decide which work matters most?")],
)))

LESSONS.append(dict(title="Your Turn: My Trade-Off Sheet", kind="activity", minutes=10, body=dict(
    summary="Get ready for the next “one more thing” before it arrives.",
    intro=P("Use a request you have now, or one you know is coming. Use initials or no names. Your sheet is saved and prints as a single page."),
    fields=[
        dict(id="request", label="The request, in one sentence"),
        dict(id="plate", label="What's already on my plate this week, with honest hours"),
        dict(id="move", label="What would have to move if I say yes"),
        dict(id="optiona", label="Option A: I can do it by (date) if (this) moves"),
        dict(id="optionb", label="Option B: a smaller version I can do without moving anything"),
        dict(id="ask", label="The sentence I'll use to ask for the decision"),
        dict(id="note", label="The two-line note I'll send afterward"),
        dict(id="pattern", label="How often does this happen?", choices=["This is rare", "About once a month", "Almost every week, so we need a bigger conversation"]),
    ],
)))

LESSONS.append(dict(title="Capstone: My Boundaries Plan", kind="activity", minutes=15, body=dict(
    summary="Pull the course together: what you'll decide, oversee, hand back and protect.",
    intro=P("Your plan is saved and prints as a single page. Use initials or no names."),
    fields=[
        dict(id="decide", label="MINE TO DECIDE: the decisions only my role can make"),
        dict(id="oversee", label="MINE TO OVERSEE: outcomes I'll keep accountable for while others do the work"),
        dict(id="handback", label="NOT MINE TO OWN: the one thing I'll hand back first, and to whom"),
        dict(id="handoff", label="The handoff: result, what they may decide, support, escalation point and review date"),
        dict(id="sentence", label="The boundary sentence I'll use"),
        dict(id="no", label="One automatic yes I'll stop giving"),
        dict(id="protect", label="The time I'll protect for rest, family, faith or reflection"),
        dict(id="table", label="Is there a table I need to reconsider sitting at? What would I need to check first?"),
        dict(id="measure", label="In 30 days, how I'll know it worked (decisions with the right owner, rework, my time)"),
        dict(id="reflect", label="What have I been calling service that has actually become avoidance of a necessary boundary?"),
    ],
)))

LESSONS.append(dict(title="Module 3 Quiz", kind="quiz", minutes=5, body=dict(
    summary="Six questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="“A depleted leader is not noble; they're just ______.”", options=["carrying what others won't", "unavailable in slow motion", "dedicated to the very end", "waiting for a little help"], answer=1,
             explain="Protect your capacity like a team resource."),
        dict(q="Why didn't anyone notice when Dr. K hit bottom?", options=["She was away when it happened, and told them later on", "Her team was too busy with their own work to look up", "A competent fixer looks fine right up until they aren't", "She had told people, but none of them took her seriously"], answer=2,
             explain="People drawing from the well rarely notice the level dropping."),
        dict(q="Rest, family, faith and reflection are:", options=["Part of what makes thoughtful leadership possible", "Signs that a leader is starting to lose their drive", "Rewards that a leader earns once the work is done", "Private matters that have nothing to do with leading"], answer=0,
             explain="You can be generous without promising unlimited access."),
        dict(q="Before stepping away from a role, what should you distinguish?", options=["Paid responsibilities from volunteer ones", "Tasks you enjoy from the ones that drain you", "The people who like you from those who don't", "Ordinary difficulty from repeated violations"], answer=3,
             explain="Leaving shouldn't be the first reaction to every disagreement."),
        dict(q="Which is part of leaving well?", options=["An orderly transition and safeguarded records", "Copies of the files, in case you need them later", "A quick exit, so that no one tries to stop you", "A full account of what everyone else did wrong"], answer=0,
             explain="Stepping away clarifies which duties remain."),
        dict(q="A strong boundary explains:", options=["What you need from them before you'll help them again", "What you'll no longer do, and why they made you do it", "What you've done for them already, and what it cost you", "What you'll no longer do, and what you'll keep honoring"], answer=3,
             explain="That's what makes it responsible, not abandonment."),
    ],
)))

LESSONS.append(evaluation("Stop Carrying What Isn't Yours"))
LESSONS.append(close("Stop Carrying What Isn't Yours",
    ["Remember: rescuing feels generous but builds dependence. Sort what's yours to decide, what's yours to oversee, and what isn't yours to own. Then hand it back with authority, support and a review date.",
     "Protect your capacity like a team resource. And if a table costs more than it should, leave well."],
    "hand back the one thing in your capstone plan this week, and keep your 30-day rescue audit going.",
    "If you want to go further, the full course, <em>The Art of Leading with Clarity</em>, covers all eight chapters of the book."))
