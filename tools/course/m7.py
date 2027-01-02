"""Module 7: Guard the Standard."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build import P
POS = 7
OBJECTIVES = ["Recognize how standards drift through the exceptions leaders permit",
              "Apply the standard with equal hands, starting with yourself",
              "Use the Standards Audit to test one standard that protects people, resources or trust"]
LESSONS = []

LESSONS.append(dict(title="Module 7 Opening: What You Tolerate Becomes Your Standard", kind="video", minutes=2, body=dict(
    summary="Your policy can say “respect” while your exceptions say “power wins.” The team will believe the exceptions.",
    transcript=P(
        "Early in my career, working in a large, highly structured environment, I watched how quickly capable people felt pressured to become smaller versions of themselves just to fit the room.",
        "Some became guarded. Others stopped asking questions or competed for approval. I understood the pressure; I felt it too. But I decided that advancing didn't require diminishing someone else, and belonging didn't require surrendering my integrity.",
        "Here's what I've seen across government, academic and nonprofit settings: people learn what leadership rewards and quietly reproduce it. Whatever a culture tolerates becomes its standard, even when the policy on the wall says something else.",
        "Guarding the standard isn't about being the toughest person in the building. It's about refusing to let convenience become policy.",
        "In this module, you'll learn how standards drift, how to hold them with equal hands (starting with your own), and your seventh tool: the Standards Audit."),
    after="<h3>By the end of this module, you will be able to</h3><ol><li>Recognize how standards drift through the exceptions leaders permit.</li><li>Apply the standard with equal hands, starting with yourself.</li><li>Use the Standards Audit to test one standard that protects people, resources or trust.</li></ol>",
)))

LESSONS.append(dict(title="Lesson 7.1: How Standards Drift", kind="video", minutes=3, body=dict(
    summary="Compromise rarely announces itself. One day you discover the boundary has moved.",
    transcript=P(
        "Here's how standards drift. A complaint is called “drama” before anyone has listened. A workplace relationship is excused because the people involved are well liked. Financial records are treated as optional because the purpose is charitable. A policy applies to junior staff but somehow bends around executives.",
        "None of those feels like a crisis in the moment. That's the danger. Compromise rarely announces itself. The first exception seems small enough to excuse. Then another follows. And one day you discover the boundary has moved, and you have to decide whether you'll move with it.",
        "I've learned this outside the workplace too. I've had to step away from people and places I genuinely loved, not because I thought I was better than anyone, but because we bend toward the company we keep. Stay close enough to compromise, long enough, and it stops being their compromise. It becomes the water you swim in without noticing you're wet.",
        "Picture two employees making similar errors. One is well connected; the other is new. The connected employee gets a private excuse. The newcomer gets public criticism. Everyone sees the lesson: relationships outrank rules. From that moment, the culture starts organizing around protection instead of performance.",
        "Sometimes circumstances really do differ. A first mistake isn't the same as a pattern, and an accident isn't the same as intent. If they differ, document why. If they don't, correct the inconsistency.",
        "So ask the hard question at your next leadership meeting, privately: “Would we handle this the same way if a less influential person were involved?”"),
    after="<blockquote>Your policy can say “respect” while your exceptions say “power wins.” The team will believe the exceptions.</blockquote><h3>Signs a standard is drifting</h3><ul><li>Concerns are labeled “drama” before anyone listens.</li><li>Rules bend for the popular, the senior or the friend.</li><li>Records are “optional” because the cause is good.</li><li>People stop reporting because they've seen what honesty costs.</li></ul>",
    check=[dict(q="A respected supervisor skips a required approval and nothing happens. A new employee is warned for a smaller miss. What does the team learn?",
                options=["The supervisor is trusted", "The standard depends on who you are", "Approvals don't matter", "New employees need more training"],
                answer=1, right="Exactly. Selective enforcement teaches people that relationships outrank rules.",
                wrong="Not quite. Think about the message the difference in treatment sends to everyone watching.")],
)))

LESSONS.append(dict(title="Lesson 7.2: The Standard Must Apply to Me First", kind="video", minutes=3, body=dict(
    summary="Checks and balances on the leader, and owning the promotion that wasn't ready.",
    transcript=P(
        "I've never believed the person at the top should be the one person nobody can question.",
        "I've deliberately put checks and balances around my own work: accountability to a board, quarterly reviews, regular one-on-ones with senior leaders, and trusted people willing to challenge my thinking. I've stood in staff meetings and admitted when I got something wrong or needed help. That's not an embarrassment. Pretending you never need correction is.",
        "I've also made mistakes promoting people. I saw potential, believed someone was ready, and learned the new role demanded more than they could deliver yet. The uncomfortable part was recognizing that my decision helped create the situation.",
        "I wasn't going to punish people for my mistake. But I also wasn't going to leave them drowning in a job they weren't ready for, just to protect my pride. That isn't kindness. That's avoidance dressed up as loyalty. They deserved honest expectations, support and a fair chance to show readiness. The team deserved someone equipped for the role. I owed both an honest correction.",
        "So before you correct someone else, ask what part of the problem belongs to you. Did you state the standard? Did you assess readiness, or just reward potential? Did you provide the authority, training and resources? If your decision created the gap, put your own corrective action on the plan.",
        "And when a serious concern reaches you, use an escalation card: What was observed? What was reported by someone else? Is anyone at immediate risk? What policy applies? Who has authority to review it? What records should be kept? How will the person who raised it hear the next step?"),
    after="<h3>The ethical escalation card</h3><ol><li>What exactly was observed?</li><li>What was reported by someone else?</li><li>Is anyone facing an immediate safety or retaliation risk?</li><li>What policy or legal reporting requirement applies?</li><li>Who has authority to review or investigate?</li><li>What records should be preserved?</li><li>How will the person who reported it learn the next step?</li></ol><blockquote>We do not protect people by hiding concerns. We protect them by responding fairly, confidentially and consistently.</blockquote>",
    check=[dict(q="You promoted someone who isn't ready yet, and the team is struggling. What's the most responsible response?",
                options=["Leave it alone to protect their pride", "Blame the employee publicly", "Own your part, and give honest expectations, support and a fair path, adjusting the role if needed", "Quietly do their work yourself"],
                answer=2, right="Right. You owe both the person and the team an honest correction, starting with your own part.",
                wrong="Not quite. Avoidance and blame both skip the leader's own responsibility.")],
)))

LESSONS.append(dict(title="From the Book: The Exception Everyone Notices", kind="reading", minutes=2, body=dict(
    summary="A short reading from Chapter 7 of Cut the CRAP Leadership (pages 69 to 77).",
    html=P("An organization's values are tested less by the speeches leaders give than by the exceptions they permit.",
           "Imagine a professional organization that proudly displays “integrity” in its lobby. An employee notices an inconsistent approval and asks about it. She's told to stop stirring things up. Another employee hears that exchange and says nothing when a separate problem appears. This is how silence spreads: not always through an order, but through observation. People see the reaction and learn what honesty costs.",
           "A responsible leader responds differently. The leader acknowledges the concern, identifies who is authorized to evaluate it, preserves the relevant records, and makes clear that fair reporting won't be punished. The leader doesn't declare guilt before the facts are established. A person accused of wrongdoing deserves fairness too. Integrity can't be selective and still be integrity.",
           "Afterward, look at what the team sees. Did leaders follow through? Did they share what they responsibly could? Did they fix a policy gap if there was one? An organization can't ask people to report concerns and then leave them wondering whether anyone heard.")
         + "<h3>The tolerance check (ask privately, about patterns, never names)</h3><blockquote>“What behavior do we say we don't tolerate but still make excuses for?”</blockquote><p>Choose one pattern you can address safely. Define the standard in observable terms, agree on a reporting route and a decision-maker, and set a check-in date.</p><p class=\"muted\">Go deeper: Chapter 7, “Guard the Standard,” in <em>Cut the CRAP Leadership</em>.</p>",
)))

LESSONS.append(dict(title="Workplace Scenario: The Complaint About the Star", kind="scenario", minutes=4, body=dict(
    summary="Practice the decision. Choose what you would do, and see what happens next.",
    setup=P("Morgan is your top performer and well liked by senior leadership. A newer employee quietly tells you that Morgan regularly belittles them in meetings and once made a comment that made them very uncomfortable.",
            "A colleague who overhears says, “Morgan? No way. That's just drama.”"),
    steps=[
        dict(q="What do you say to the employee who came to you?", options=[
            dict(text="“Morgan's great. I'm sure you misunderstood.”", ok=False,
                 feedback="That dismisses the concern because of Morgan's reputation. Everyone watching learns what reporting costs."),
            dict(text="“Thank you for telling me. I'm taking this seriously. I won't jump to conclusions, and I'll explain the next step and the protections against retaliation.”", ok=True,
                 feedback="Right. You took it seriously without declaring a verdict, and you protected the person who spoke up."),
            dict(text="“That's unacceptable. Morgan's done here.”", ok=False,
                 feedback="Acting on one account before a fair review isn't accountability either. Morgan deserves a fair process too.")]),
        dict(q="Because the concern includes an uncomfortable comment, what's your next step?", options=[
            dict(text="Talk to Morgan yourself and sort it out informally.", ok=False,
                 feedback="A concern like this belongs with the designated, impartial process, not an improvised hallway conversation."),
            dict(text="Route it to HR or the designated reviewer, preserve any records, and watch for retaliation.", ok=True,
                 feedback="Exactly. The same documented, impartial process that would apply to anyone else."),
            dict(text="Wait and see whether it happens again.", ok=False,
                 feedback="Waiting lets the standard drift and tells the employee their concern didn't matter.")]),
        dict(q="Your boss asks you to “go easy” because Morgan brings in big results. What do you say?", options=[
            dict(text="“Okay, I'll let it slide this time.”", ok=False,
                 feedback="That's the exception everyone notices. The policy says respect; the exception says power wins."),
            dict(text="“We'll follow the same process we'd use for anyone. Morgan gets a fair review, and so does the person who raised it.”", ok=True,
                 feedback="That's holding the standard with equal hands. Fairness isn't softness, and accountability isn't revenge.")]),
    ],
    close="<p><strong>The lesson:</strong> refuse both shortcuts, treating the allegation as proven and dismissing it because of someone's reputation. The standard has to work when the person is popular.</p>",
)))

LESSONS.append(dict(title="Lesson 7.3: Your Tool, the Standards Audit", kind="video", minutes=2, body=dict(
    summary="Test one standard: is it clear, findable, and applied the same way to everyone?",
    transcript=P(
        "Your tool for this module is the Standards Audit.",
        "<strong>Step one.</strong> Choose one standard that protects people, resources or trust. Write what following it looks like on an ordinary workday. List who owns the policy and how concerns are raised and reviewed.",
        "<strong>Step two.</strong> Walk a hypothetical concern through the process. What's observed? What needs checking? Who has authority to investigate? Who needs protection from retaliation? What records must be kept? When must the leader step aside because of a conflict?",
        "<strong>Step three.</strong> Check the real experience of the people affected. Can employees find the policy? Do they know how to ask questions? Does the process give the same consideration to an admired executive and a new hire? Fix gaps through the proper channels.",
        "If a popular person expects an exception, explain the same standard and review path you'd use for anyone. Protect privacy, and never debate an unverified allegation in a public meeting.",
        "Then make it count. Track whether people know the reporting route, whether reviews happen promptly, and whether corrective steps get completed. Raw complaint counts alone don't prove a healthy culture.",
        "Take this question with you: Would the least powerful person in this organization believe the standard protects them too?"),
    after="<h3>The Standards Audit at a glance</h3><ol><li>Pick one standard. Describe it in everyday behavior. Name its owner and the reporting route.</li><li>Walk a hypothetical concern through the process.</li><li>Check the real experience: can people find it, use it, and trust it to apply equally?</li></ol>",
    check=[dict(q="Why don't low complaint numbers alone prove a healthy culture?",
                options=["Complaints are always fake", "People may have stopped reporting because they don't trust the process", "Numbers are never useful", "HR loses complaints"],
                answer=1, right="Correct. Silence can mean the reporting pathway has failed, not that problems disappeared.",
                wrong="Not quite. Think back to the organization where complaints fell because people stopped speaking up.")],
)))

LESSONS.append(dict(title="Your Turn: The Standards Audit", kind="activity", minutes=12, body=dict(
    summary="Audit one standard that protects people, resources or trust in your organization.",
    intro=P("Choose a standard, such as respectful conduct, expense approvals, response times or how concerns are raised. Don't record names, confidential cases or allegations here. Your answers are saved and printable."),
    fields=[
        dict(id="standard", label="The standard, and who it protects"),
        dict(id="everyday", label="What following it looks like on an ordinary workday"),
        dict(id="owner", label="Who owns the policy, and how concerns are raised"),
        dict(id="walk", label="Walking a hypothetical concern through: who verifies, who decides, who's protected, what records are kept"),
        dict(id="experience", label="The real experience: can people find it, use it, and trust it to apply equally?"),
        dict(id="gap", label="One gap I found, and the proper channel to fix it"),
        dict(id="mine", label="Where the standard needs to apply to me first"),
        dict(id="reflect", label="Would the least powerful person here believe this standard protects them too?"),
    ],
)))

LESSONS.append(dict(title="Module 7 Quiz", kind="quiz", minutes=6, body=dict(
    summary="Eight questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="According to this module, what becomes a team's real standard?", options=["What leaders tolerate", "What the board approves", "What new hires are taught", "What the handbook says"], answer=0,
             explain="What you tolerate becomes your standard, even when the policy on the wall says something else."),
        dict(q="Why is drift so dangerous?", options=["It's caused by people who mean to do harm", "It usually happens all at once, with no warning", "It only affects the people at the very top", "The boundary moves one small exception at a time"], answer=3,
             explain="The first exception seems small enough to excuse. Then another follows."),
        dict(q="When different situations really do justify different responses, what should a leader do?", options=["Let the most senior person make the call", "Treat everyone the same way regardless", "Document the distinctions and the reasons", "Keep the reasons private to avoid conflict"], answer=2,
             explain="If circumstances differ, document why. If they don't, correct the inconsistency."),
        dict(q="What did Dr. K do about her own leadership to apply the standard to herself?", options=["Kept her mistakes private so the team wouldn't lose its confidence", "Put checks and balances around her work and admitted her mistakes", "Hired someone outside the organization to manage how she was seen", "Asked her team to trust her, because she had earned it over the years"], answer=1,
             explain="Board accountability, quarterly reviews, one-on-ones and trusted challengers, plus admitting when she was wrong."),
        dict(q="A serious concern reaches you. Which question belongs on the escalation card?", options=["Is anyone facing an immediate safety or retaliation risk?", "How many people already know about this concern?", "Is the person who raised it usually reliable or not?", "How do we keep this from getting outside the team?"], answer=0,
             explain="Check for immediate risk, the applicable policy, who has authority, and what records to preserve."),
        dict(q="A popular employee expects an exception. What's your response?", options=["Say you'll think about it, and hope that they let it go", "Turn it down in front of the team so that everyone gets the message", "Explain the same standard and review path you'd use for anyone", "Grant it quietly this one time, and ask them not to mention it"], answer=2,
             explain="The standard must work when the person is popular."),
        dict(q="What are the two shortcuts a leader must refuse when a complaint names a respected person?", options=["Thanking the person, or asking them what they saw firsthand", "Telling the right official, or protecting against retaliation", "Writing it down too early, or sending it on for a review", "Treating it as proven, or dismissing it because of reputation"], answer=3,
             explain="Refuse both: no instant verdict, and no dismissal because of reputation."),
        dict(q="What is the closing question of this module?", options=["Would the person who wrote this standard still agree with it today?", "Would the least powerful person here believe the standard protects them?", "Would our attorney be comfortable defending this standard if asked?", "Would our strongest performer stay here if we enforced this standard?"], answer=1,
             explain="A standard that only protects powerful people isn't one the whole organization can trust."),
    ],
)))

LESSONS.append(dict(title="Module 7 Close: This Week's Assignment", kind="video", minutes=1, body=dict(
    summary="What to remember, and your assignment for this week.",
    transcript=P(
        "You've finished Module 7. Well done.",
        "Remember: the exceptions you permit teach more than the policies you write. Hold the standard with equal hands, and start with yourself.",
        "Your assignment this week: run a Standards Audit on one standard, and ask yourself privately what you've been making excuses for.",
        "One module to go. Next, we put down what isn't ours to carry, and lead for the long game.",
        "I'll see you there. Cut the CRAP. Keep the care. Do the work."),
    after="<h3>This week</h3><p>Run a Standards Audit on one standard. Ask privately: what behavior do we say we don't tolerate but still excuse?</p>",
)))
