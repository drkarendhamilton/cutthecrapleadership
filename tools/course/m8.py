"""Module 8: Stop Carrying What Isn't Yours, plus the course capstone."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build import P, assessment_fields
POS = 8
OBJECTIVES = ["Tell the difference between service and a missing boundary",
              "Hand work back with clear ownership, authority and support",
              "Use the Three-Column Handoff, and build your 90-day plan for visible change"]
LESSONS = []

LESSONS.append(dict(title="Module 8 Opening: Boundaries and the Long Game", kind="video", minutes=2, body=dict(
    summary="For most of her life, Dr. K was everyone's fixer. It nearly cost her everything worth having.",
    transcript=P(
        "I have a confession that will sound like a humblebrag until you feel the weight underneath it. For most of my life, I was everyone's fixer.",
        "Bring me the problem, any problem, and I'd carry it. Partly because I love watching people win. And partly, if I'm honest, because being needed felt like being valuable.",
        "It nearly cost me everything worth having.",
        "A leader who tries to rescue everyone burns out the team and themselves at the same time. The team, because every problem you lift off their desk is a muscle they never build. And yourself, because there's a bottom to the well, and the people drawing from it almost never notice the level dropping until the bucket comes up empty.",
        "In this final module, you'll learn to tell service from a missing boundary, to hand work back without abandoning people, and your eighth tool: the Three-Column Handoff. Then you'll pull the whole course together into your own 90-day plan."),
    after="<h3>By the end of this module, you will be able to</h3><ol><li>Tell the difference between service and a missing boundary.</li><li>Hand work back with clear ownership, authority and support.</li><li>Use the Three-Column Handoff, and build your 90-day plan for visible change.</li></ol>",
)))

LESSONS.append(dict(title="Lesson 8.1: The Debt You Invented", kind="video", minutes=3, body=dict(
    summary="Carrying people who aren't ready isn't loyalty, and constant availability isn't commitment.",
    transcript=P(
        "There's one version of this that nearly defined my career, because it disguises itself as loyalty.",
        "As I rose, I tried to take everyone with me, every person who'd been there early, whether or not they were ready for where we were going. I told myself it was loyalty. Some of it was fear of one word: sellout. I acted like I owed people a debt for training me and believing in me, and that I could pay it off by dragging everyone up the mountain behind me.",
        "It was a mistake, and not a small one. Carrying people who aren't ready doesn't help them. It exposes them, and it slows everyone around them. Keeping unready people in seats to keep the peace isn't loyalty. It may be avoidance disguised as generosity, and the whole team pays the bill.",
        "And the debt I thought I owed was one I'd invented. Being trained and developed doesn't obligate you to lower your standards forever out of gratitude. You honor the people who built you by becoming excellent.",
        "The same goes for availability. A team praises its leader for always being there. Every unfinished report lands on the leader's desk. Every vacation becomes a string of emergency calls. The leader feels useful, but the organization has quietly built a system that can't function without one person. What looks like dedication may be a warning light.",
        "Protect your capacity like it's a team resource, because it is. A depleted leader isn't noble. They're just unavailable in slow motion. The most generous thing you can do for the people who depend on you is still be standing, clear-eyed and whole, next year."),
    after="<blockquote>A depleted leader is not noble; they're just unavailable in slow motion.</blockquote><h3>Before you say yes, ask</h3><ul><li>What outcome does this serve?</li><li>Who should own it?</li><li>What must stop or change to make room?</li><li>What happens if I decline?</li></ul>",
    check=[dict(q="Which of these is most likely a missing boundary, not service?",
                options=["Reviewing a final approval that belongs to your role", "Rewriting a capable employee's reports every night", "Coaching someone through a new skill", "Protecting time for planning"],
                answer=1, right="Right. If a capable person's ordinary work keeps landing on you, a handoff or a conversation is missing.",
                wrong="Not quite. Look for the work that belongs to someone else but keeps coming back to you.")],
)))

LESSONS.append(dict(title="Lesson 8.2: How to Hand Work Back Without Abandoning People", kind="video", minutes=3, body=dict(
    summary="Delegation transfers the work, not your duty to support it. And sometimes the boundary is leaving.",
    transcript=P(
        "Start with the ownership question. Is this a decision my role must make, an outcome I must oversee, or a task someone else can responsibly do? Those are different. Delegation can't erase duties that belong to a leader.",
        "Next, check whether the person has the skills, resources, authority and time. If anything's missing, your handoff is incomplete. “You handle it” is not delegation. Neither is secretly rewriting the work after someone finishes.",
        "Use this script: “This decision belongs to your role. Here is the result we need and the deadline. You have the authority to choose the method within these safeguards. Tell me what support you need, and bring me an update on this date.” Then stop hovering.",
        "When the request truly isn't yours, say: “I can help you think through the next step, but I can't own this for you.” You don't need an apology long enough to undo your boundary.",
        "And sometimes a boundary means leaving. I once stepped down from a leadership role in a group whose mission I believed in. The processes had broken down, member concerns were going unanswered, and there was behavior I couldn't keep lending my name to. I didn't make a scene. I thanked the people who deserved thanking and removed myself. Not every problem is yours to solve, and not every table is yours to keep sitting at.",
        "Leaving shouldn't be your first reaction to every disagreement. Look at the facts, your obligations and the people who depend on you. And if you do go, finish an orderly transition. Stepping away doesn't erase duties; it clarifies which ones remain."),
    after="<h3>A complete handoff includes</h3><ul><li>The result and the standard</li><li>The deadline</li><li>Decision rights: what they may decide</li><li>Resources and support</li><li>An escalation point and a review date</li></ul><blockquote>“This decision belongs to your role. Here is the result we need and the deadline. You have the authority to choose the method within these safeguards. Tell me what support you need, and bring me an update on ___.”</blockquote>",
    check=[dict(q="Which is a complete handoff?",
                options=["“You handle it.”", "“Here's the result, deadline, what you may decide, the support you'll have, and when we'll check in.”", "“Do it, and I'll fix it after.”", "“Let me know if you need anything.”"],
                answer=1, right="Correct. Outcome, standard, deadline, decision rights, resources and a review date.",
                wrong="Not quite. A handoff needs the result, authority, support and a checkpoint.")],
)))

LESSONS.append(dict(title="From the Book: Lead Clear", kind="reading", minutes=2, body=dict(
    summary="A short reading from Chapter 8 and the Conclusion of Cut the CRAP Leadership (pages 78 to 87).",
    html=P("Let's go back to where we started. Cut complacency that excuses decline. Cut red tape that wastes time without protecting anyone. Cut assumptions that turn guesses into judgments. Cut politics that places appearances above integrity. But never cut standards, fairness or compassion. Those aren't the CRAP. Those are the reasons we lead.",
           "This work will make you uncomfortable. Name the problem anyway. Don't dress it up, but don't weaponize it either. Care is not the absence of consequences. It's making sure the consequences are honest, proportionate and tied to a legitimate responsibility.",
           "And here's what it pays, for years: teams that trust you because you've earned it, problems named while they're still small enough to fix, talent that stays because the air is finally clear enough to breathe, and a version of yourself you actually recognize.",
           "So don't try to do all of it at once. That's just a new kind of overwhelm. <strong>Pick one.</strong> One cut this week. One rule you'll kill. One assumption you'll turn into a question. One thing you've been softening that you'll finally say plainly. One weight that isn't yours that you'll hand back.",
           "Start with yourself. Before you ask a team to change, check the shortcuts, defensiveness, vague directions and avoidable delays you've brought into the room.")
         + "<h3>The 30-day rescue audit</h3><p>For the next month, each time someone brings a problem back to you, mark it: a decision only you can make, a situation that needs your oversight, or a task someone else can own with support. If you keep taking back the third kind, change the handoff.</p><p class=\"muted\">Go deeper: Chapter 8 and the Conclusion, plus “Final Field Guide: 90 Days of Visible Change,” in <em>Cut the CRAP Leadership</em>.</p>",
)))

LESSONS.append(dict(title="Workplace Scenario: The Report You Keep Rewriting", kind="scenario", minutes=4, body=dict(
    summary="Practice the handoff. Choose what you would do, and see what happens next.",
    setup=P("For months you've been staying late to rewrite Jamie's monthly client report. Jamie is capable, but the reports come in rough, and it's faster to fix them yourself.",
            "You're exhausted, and you've missed two of your own planning deadlines."),
    steps=[
        dict(q="What's your first move?", options=[
            dict(text="Keep rewriting; it's faster and the client is happy.", ok=False,
                 feedback="Faster today, and Jamie never learns the standard. You've become the permanent production department."),
            dict(text="Recognize this belongs to Jamie, and plan a proper handoff.", ok=True,
                 feedback="Right. The ownership question first: this is a task someone else can own with support."),
            dict(text="Tell Jamie, “From now on, you're on your own.”", ok=False,
                 feedback="That's abandonment, not a boundary. Jamie needs the standard and support to succeed.")]),
        dict(q="How do you set up the handoff?", options=[
            dict(text="Share a model report, spell out the quality standard, and set a draft review three days before it's due.", ok=True,
                 feedback="Exactly. A model, a standard and a checkpoint, while Jamie stays responsible for the revision."),
            dict(text="Ask Jamie to just try harder.", ok=False,
                 feedback="“Try harder” isn't a standard. Jamie can't hit a target nobody has described.")]),
        dict(q="Jamie's first draft has gaps. What do you do?", options=[
            dict(text="Rewrite it tonight, just this once.", ok=False,
                 feedback="Taking it back teaches dependency again, and the cycle restarts."),
            dict(text="Give specific feedback against the standard, and let Jamie revise it.", ok=True,
                 feedback="That's oversight without substitution. Check next month whether your evenings, and Jamie's skill, have changed.")]),
    ],
    close="<p><strong>The lesson:</strong> a boundary says, “I respect you enough to let you carry what belongs to you, and I respect this mission enough to carry what belongs to me.”</p>",
)))

LESSONS.append(dict(title="Lesson 8.3: Your Tool, the Three-Column Handoff", kind="video", minutes=2, body=dict(
    summary="Sort your obligations by accountability, not by who asked loudest.",
    transcript=P(
        "Your final tool is the Three-Column Handoff.",
        "<strong>Step one.</strong> Draw three columns: <em>Mine to Decide</em>, <em>Mine to Oversee</em> and <em>Not Mine to Own</em>. Sort your current obligations by accountability, not by who asked most loudly. Some duties stay yours to oversee even when someone else does the work.",
        "<strong>Step two.</strong> For an appropriate handoff, say: “This result belongs with you. Here's what success looks like, what you may decide, what you need to bring back for approval, and when we'll check progress.” Confirm they have the time, skill and resources.",
        "<strong>Step three.</strong> When the request isn't yours, offer a boundary instead of an apology marathon: “I can't take ownership of that, but I can point you to the person or process responsible.”",
        "If someone worries about failing after a handoff, agree on support, the limits of their authority, a draft review and an escalation point. A supported handoff isn't abandonment.",
        "Then make it count. Check how many decisions now sit with the right owner, whether errors or rework changed, and whether your time came back to the duties only you can do.",
        "Take this question with you: What have I been calling service that has actually become avoidance of a necessary boundary?"),
    after="<h3>The Three-Column Handoff</h3><table><thead><tr><th>Mine to Decide</th><th>Mine to Oversee</th><th>Not Mine to Own</th></tr></thead><tbody><tr><td>Decisions only my role can make</td><td>Outcomes I stay accountable for while others do the work</td><td>Work another person can carry with authority and support</td></tr></tbody></table>",
    check=[dict(q="You delegated a project but remain accountable for its outcome. Which column?",
                options=["Mine to Decide", "Mine to Oversee", "Not Mine to Own", "None of these"],
                answer=1, right="Correct. Delegation transfers the work, not your accountability to oversee it.",
                wrong="Not quite. You're not doing the work, but you're still accountable for monitoring it.")],
)))

LESSONS.append(dict(title="Your Turn: The Three-Column Handoff", kind="activity", minutes=12, body=dict(
    summary="Sort what you're carrying, and plan one handoff and one boundary.",
    intro=P("List what's on your plate right now. Your answers are saved and printable."),
    fields=[
        dict(id="decide", label="MINE TO DECIDE: decisions only my role can make"),
        dict(id="oversee", label="MINE TO OVERSEE: outcomes I remain accountable for"),
        dict(id="not_mine", label="NOT MINE TO OWN: work another person can carry"),
        dict(id="handoff", label="One handoff: who, the result, what they may decide, support, escalation point and review date"),
        dict(id="boundary", label="The boundary sentence I'll use"),
        dict(id="stop", label="What I'll stop doing to protect my capacity"),
        dict(id="reflect", label="What have I been calling service that has actually become avoidance of a necessary boundary?"),
    ],
)))

LESSONS.append(dict(title="Module 8 Quiz", kind="quiz", minutes=6, body=dict(
    summary="Eight questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="What happens when a leader tries to rescue everyone?", options=["People feel cared for and do more", "The team learns by watching the leader", "Results improve, but only for a while", "The leader and the team both burn out"], answer=3,
             explain="Rescuing burns out the team (who never build the muscle) and the leader (whose well runs dry)."),
        dict(q="What did Dr. K realize about the “debt” she felt she owed people who developed her?", options=["She had invented it; you honor them by becoming excellent", "She owed them her loyalty for as long as she led", "She could repay it by taking on some of their work", "She owed them a promotion once she had the authority"], answer=0,
             explain="Being developed doesn't obligate you to lower your standards forever out of gratitude."),
        dict(q="“A depleted leader is not noble; they're just ______.”", options=["carrying what others won't", "dedicated to the very end", "unavailable in slow motion", "waiting for a little help"], answer=2,
             explain="Protect your capacity like a team resource."),
        dict(q="Which statement is NOT real delegation?", options=["“Tell me what support you need to get this done.”", "“You handle it. I trust you with this one.”", "“Bring me an update on Friday before noon.”", "“Here's the result, the deadline and what you can decide.”"], answer=1,
             explain="“You handle it” isn't delegation. A handoff needs a result, authority, support and a checkpoint."),
        dict(q="A request truly isn't yours. What's a good boundary sentence?", options=["“That's not my problem, so you'll need to figure it out.”", "“I'm so sorry, I feel terrible, I just can't, please forgive me.”", "“I can't take that on, but I can point you to who's responsible.”", "“I'll do it this time, but next time please ask somebody else.”"], answer=2,
             explain="Offer a boundary instead of an apology marathon."),
        dict(q="Which column holds work you've delegated but are still accountable for?", options=["Not Mine to Own", "Mine Until Friday", "Mine to Decide", "Mine to Oversee"], answer=3,
             explain="Mine to Oversee: someone else does the work; you remain accountable for the outcome."),
        dict(q="When might stepping away from a role be a leadership decision?", options=["When you're tired, and stepping back quickly feels like the healthiest choice", "When you can't serve with integrity, and you've planned an orderly transition", "When you've disagreed with the people above you and they won't change course", "Never, because a leader who steps away has let down the people they serve"], answer=1,
             explain="Leaving shouldn't be the first reaction, and it doesn't erase duties. It clarifies which remain."),
        dict(q="What is the course's final advice about making change?", options=["Pick one cut, make it responsibly, and check whether the work is better", "Make every cut at once, so the team only has to go through it one time", "Wait for the new budget, so the changes you make are fully supported", "Bring the full list to the board and let them decide where to start"], answer=0,
             explain="Don't try to do it all at once. Pick one, start with yourself, and follow through."),
    ],
)))

LESSONS.append(dict(title="After the Course: Your CRAP Self-Assessment, Again", kind="activity", minutes=8, body=dict(
    summary="Retake the twelve statements. You'll see your scores from the start of the course side by side with today's.",
    intro=P("Think about the last few weeks, since you started using the tools. Score each statement for your team or area: <strong>1</strong> = rarely or never observed, <strong>5</strong> = consistently observed. Choose <strong>N/O</strong> if you haven't seen enough to judge.",
            "Save your answers to see how your results changed."),
    assessment="final",
    fields=assessment_fields(),
)))

LESSONS.append(dict(title="Capstone: Your 90 Days of Visible Change", kind="activity", minutes=20, body=dict(
    summary="Pull the course together into one plan you'll actually carry out.",
    intro=P("The first thirty days help you identify and test a cut. The next sixty decide whether it becomes a new standard or fades into another announcement. Choose measures that tell the truth, not ones that make the change look good.",
            "Your plan is saved here and prints as a single page you can share with your manager or team."),
    fields=[
        dict(id="cut", label="The one cut I'm committing to (which of the four, and what exactly)"),
        dict(id="tool", label="The course tool I'll use", choices=["The Coasting Audit", "The One-Sentence Rule Test", "The Assumption Check", "The Influence and Integrity Check", "The Truth-to-Action Conversation", "The Leadership Listening Guide", "The Standards Audit", "The Three-Column Handoff"]),
        dict(id="protect", label="What I'll protect: the safeguards and responsibilities this change must keep"),
        dict(id="owner", label="Who owns it, and who I'll consult"),
        dict(id="baseline", label="My baseline measure and today's number"),
        dict(id="day30", label="Day 30: what I'll report (what changed, who was affected, what evidence, what still needs fixing)"),
        dict(id="day60", label="Day 60: how I'll check whether it works without my constant intervention"),
        dict(id="day90", label="Day 90: how I'll decide to adopt, revise or reverse, and how I'll tell my team why"),
        dict(id="me_first", label="The leader goes first: the one thing I'll change in my own leadership"),
        dict(id="accountability", label="Who will hold me to this, and when we'll talk"),
    ],
)))

LESSONS.append(dict(title="Course Evaluation", kind="activity", minutes=4, body=dict(
    summary="Three minutes of honest feedback helps Dr. K make the course better.",
    intro=P("Your answers go to Dr. Karen Hamilton. Be candid; she can take it."),
    evaluation=True,
    fields=[
        dict(id="overall", label="Overall, how would you rate this course?", choices=["5: Excellent", "4: Very good", "3: Good", "2: Fair", "1: Poor"]),
        dict(id="useful", label="The most useful thing you learned"),
        dict(id="changed", label="One thing you've already done differently"),
        dict(id="improve", label="What would make the course better?"),
        dict(id="recommend", label="Would you recommend this course to another leader?", choices=["Yes, definitely", "Probably", "Not sure", "Probably not"]),
        dict(id="quote", label="A sentence Dr. K may quote (optional)"),
        dict(id="permission", label="May we share your words?", choices=["Yes, with my name and title", "Yes, without my name", "No, please don't quote me"]),
        dict(id="name_title", label="Your name and title, if you'd like to be credited"),
    ],
)))

LESSONS.append(dict(title="Course Close: Lead Clear", kind="video", minutes=2, body=dict(
    summary="Dr. K's closing words, and how to claim your certificate.",
    transcript=P(
        "You did it. You've finished all eight modules. I'm proud of you, and I mean that.",
        "Let's go back to where we started. Monday morning is the real test of leadership. You can finish this course inspired, walk into the same meeting, and hear the same excuses. Nothing changes, unless you change what happens next.",
        "So here's my last request. Don't try to do all of it at once. Pick one. One cut, this week. Make it responsibly. Then go back to the people affected and ask whether the work is actually better.",
        "Cut complacency. Cut red tape. Cut assumptions. Cut politics. But never cut standards, fairness or compassion. Those aren't the CRAP. Those are the reasons we lead.",
        "Who is paying the price for what you keep tolerating, and what will you have the courage to cut today?",
        "Your certificate is waiting for you. Claim it, share it, and then go do the work.",
        "Cut the CRAP. Keep the care. Do the work."),
    after="<h3>Claim your certificate</h3><p>Choose <strong>Your certificate</strong> at the bottom of the lesson list. Enter your name exactly as it should appear, then print it or save it as a PDF. Share the link with your employer; it shows that your certificate is verified.</p>",
)))
