"""Module 6: Ask, Then Let Them Teach You."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build import P
POS = 6
OBJECTIVES = ["Coach instead of rescue, so people leave more capable, not more dependent",
              "Learn from the people closest to the work, including through reverse mentoring",
              "Use the Leadership Listening Guide in a twenty-minute coaching conversation"]
LESSONS = []

LESSONS.append(dict(title="Module 6 Opening: Coach Down, Learn Up", kind="video", minutes=2, body=dict(
    summary="The humblest move in leadership: coach your people, and let them coach you.",
    transcript=P(
        "The best leaders I know share two habits, and both grow from the same root.",
        "They develop their people by drawing the answer out of them instead of handing it over. And they keep themselves sharp by letting those same people teach them.",
        "Coaching down and learning up. Both come from the one thing an insecure leader can never fake: the security not to need to be the smartest person in the room.",
        "In this module, you'll learn the difference between rescuing and coaching, how to let the people closest to the work teach you, and your sixth tool: the Leadership Listening Guide."),
    after="<h3>By the end of this module, you will be able to</h3><ol><li>Coach instead of rescue, so people leave more capable, not more dependent.</li><li>Learn from the people closest to the work, including through reverse mentoring.</li><li>Use the Leadership Listening Guide in a twenty-minute coaching conversation.</li></ol>",
)))

LESSONS.append(dict(title="Lesson 6.1: Rescuing Feels Generous. Coaching Builds People.", kind="video", minutes=3, body=dict(
    summary="Why handing people the answer makes you the bottleneck, and what to ask instead.",
    transcript=P(
        "I'm a fixer. I can usually see the problem, I usually know the solution, and it's honestly faster in the moment to just tell you.",
        "That instinct made me good at a lot of things. For years it also made me a worse leader than I realized. Because the tenth time I hand you the answer, I haven't built a stronger person. I've built a more dependent one. I've made myself the bottleneck and called it help.",
        "Chairing more than a hundred doctoral candidates cured me of it. I remember one brilliant woman who was stuck. Every part of me wanted to hand her the way through. I made myself sit on my hands and ask instead: “What have you already tried, and what do you think is actually going on?” She talked herself to the answer in about ten minutes, an answer she now owned and could find again without me.",
        "That's the difference. A rescuing leader feels generous and produces a team that can't function without them. Coaching does the opposite, and unlike rescuing, it scales.",
        "Now, coaching isn't withholding help from someone who's overwhelmed or unprepared. If they don't have the training, authority or information to succeed, your questions won't fix that. Teach first. And if there's an urgent safety or legal risk, give direction.",
        "But when the matter is within their responsibility and ability, ask: “What would you do if I weren't here?” Nine times out of ten they already know. What they needed was permission to trust their own judgment."),
    after="<h3>Rescue or coach?</h3><table><thead><tr><th>When to teach or direct</th><th>When to coach</th></tr></thead><tbody><tr><td>They're new or untrained</td><td>The matter is within their role and ability</td></tr><tr><td>Urgent safety, legal or ethical risk</td><td>They need practice making the call</td></tr><tr><td>A decision reserved for your role</td><td>They have the information and authority</td></tr></tbody></table><blockquote>You've coached someone only when they leave more capable, not merely more encouraged.</blockquote>",
    check=[dict(q="A capable employee brings you a routine problem well within their role. What's your best first move?",
                options=["Give them the answer to save time", "Ask what they've tried and what they'd recommend", "Take the problem off their plate", "Tell them to figure it out alone"],
                answer=1, right="Right. Asking builds their judgment; you can still guide and set boundaries.",
                wrong="Not quite. Rescuing builds dependence and abandoning builds nothing. Coaching asks first.")],
)))

LESSONS.append(dict(title="Lesson 6.2: Experience Isn't the Same as Being Current", kind="video", minutes=3, body=dict(
    summary="Letting your people teach you, and reverse mentoring without the theater.",
    transcript=P(
        "Now the second half, the one most leaders never claim: letting your people teach you.",
        "I've led teams with four generations at once. The leaders who struggled all made the same mistake: they treated their own generation's way of working as normal and everyone else's as a problem to manage. The leaders who thrived let themselves be taught by the newest people in the room, on purpose.",
        "I remember the first time a young staff member walked me through how the people we were trying to reach actually made decisions now. The ground had completely shifted under a strategy I'd been confident about a month earlier. She wasn't more experienced than me. She was more current than me. And in that moment, those weren't the same thing.",
        "That's what stops most leaders. Reverse mentoring means admitting out loud that experience isn't the same as being current. If your ego can't take the student's seat, you'll keep leading your newest talent with yesterday's map, and then act surprised when they leave.",
        "When I built academic programs, I didn't design them behind a closed door. I brought in faculty, employers, community members and students, and ran the room as someone there to learn. When they told me a program needed something I hadn't considered, I didn't defend my draft. I changed it. “Thank you for this, and keep telling me what I'm missing.” The programs got stronger every time I let the room teach me.",
        "One caution: don't build reverse mentoring on stereotypes about who knows technology or who understands people. Let the learning need set the pairing, choose a real problem, and ask both people to teach something."),
    after="<h3>Reverse mentoring that isn't theater</h3><ul><li>Pick a real problem worth solving.</li><li>Pair people by learning need, not by age stereotype.</li><li>Agree what information may be shared, and meet a few times.</li><li>Each partner shows one insight they gained.</li><li><strong>Close the loop:</strong> say what you learned and what you'll actually change.</li></ul>",
    check=[dict(q="What does reverse mentoring require a leader to admit?",
                options=["That younger people are always right", "That experience isn't the same as being current", "That technology matters most", "That the leader should step down"],
                answer=1, right="Exactly. Someone can be less experienced and more current, and both perspectives matter.",
                wrong="Not quite. It's not about who's always right; it's about admitting what you may not know yet.")],
)))

LESSONS.append(dict(title="From the Book: The Coaching Meeting You Can Copy", kind="reading", minutes=2, body=dict(
    summary="A short reading from Chapter 6 of Cut the CRAP Leadership (pages 61 to 68).",
    html=P("Open with one question: <strong>“What is the decision you need to make?”</strong> Let the person describe the issue without interruption. Ask what success would look like, what facts they have, which options they've considered, and what risks they see.",
           "Before you give advice, ask: <strong>“What would you recommend if you were responsible for this decision?”</strong> That sentence isn't a trap. It gives the employee the dignity of an opinion. Respond to the idea with reasons, not a display of rank.",
           "Agree on an action, support, a boundary and a follow-up. At the next meeting, review what happened and what the person learned. If the outcome failed, don't rush to rescue or blame. Diagnose what was missing: ability, information, authority, time or judgment. Develop the right thing.",
           "There's a performance that passes for listening: the leader asks a question while quietly building a rebuttal. There's another that looks like coaching: the leader prompts until the employee repeats the leader's preferred answer. Neither builds judgment. Ask a question you don't already know the answer to.")
         + "<h3>Close with a decision right</h3><blockquote>“You may decide ___ within these boundaries. If ___ happens, escalate to me. We'll check results on ___.”</blockquote><p><strong>Leader's gut check:</strong> can that employee now explain the decision, the facts behind it, the authority they have, and when they must escalate? Can they handle the next similar problem without waiting for you?</p><p class=\"muted\">Go deeper: Chapter 6, “Ask, Then Let Them Teach You,” in <em>Cut the CRAP Leadership</em>.</p>",
)))

LESSONS.append(dict(title="Workplace Scenario: “Just Tell Me What to Do”", kind="scenario", minutes=4, body=dict(
    summary="Practice the coaching conversation. Choose what you would say, and see what happens next.",
    setup=P("Taylor, a supervisor on your team for a year, has to choose a vendor for a routine supply contract well within Taylor's approved budget.",
            "Taylor walks in: “I've got three quotes. Can you just tell me which one to pick?” You have a strong opinion."),
    steps=[
        dict(q="What do you say?", options=[
            dict(text="“Go with the second one.”", ok=False,
                 feedback="Fast, and Taylor learns nothing, except to bring the next decision to you too."),
            dict(text="“I'll support the decision, but first I want to hear your recommendation. What matters most here?”", ok=True,
                 feedback="Right. You're giving Taylor the dignity of an opinion while staying available."),
            dict(text="“It's your call. Don't bring me these.”", ok=False,
                 feedback="That isn't coaching; it's abandoning. Taylor leaves less confident, not more capable.")]),
        dict(q="Taylor leans toward the cheapest vendor but hasn't checked delivery reliability. You see the risk. What now?", options=[
            dict(text="“That's wrong. Pick the second one.”", ok=False,
                 feedback="You took the decision back. Taylor's judgment didn't get stronger."),
            dict(text="“What could go wrong with each option? How would you check delivery reliability?”", ok=True,
                 feedback="Exactly. One focused question surfaces the risk without taking over."),
            dict(text="Say nothing and let Taylor learn the hard way.", ok=False,
                 feedback="Growth doesn't come from throwing people into deep water and applauding from the shore.")]),
        dict(q="Taylor checks references and picks a vendor. How do you close?", options=[
            dict(text="“Great. You decide vendor contracts under $5,000 from now on. If delivery slips twice, bring it to me. We'll review in 60 days.”", ok=True,
                 feedback="That's a decision right: authority, a boundary, an escalation trigger and a review date."),
            dict(text="“Good choice. Let me know next time.”", ok=False,
                 feedback="Encouraging, but Taylor still doesn't know what they're allowed to decide without you.")]),
    ],
    close="<p><strong>The lesson:</strong> the test is whether your people can make sound decisions when you're not in the room.</p>",
)))

LESSONS.append(dict(title="Lesson 6.3: Your Tool, the Leadership Listening Guide", kind="video", minutes=2, body=dict(
    summary="A twenty-minute coaching conversation in four parts.",
    transcript=P(
        "Your tool for this module is the Leadership Listening Guide: a twenty-minute coaching conversation in four parts.",
        "<strong>First five minutes:</strong> ask them to explain the situation in their own words. “What outcome are you working toward? What have you tried so far?” Resist the reflex to rescue after the first sentence.",
        "<strong>Next five minutes:</strong> ask for at least two possible approaches, and help them see the trade-offs instead of announcing your favorite.",
        "<strong>Third five minutes:</strong> check the safeguards: the relevant policy, budget, privacy, approval authority or ethical obligation. Who else should be consulted? Then ask, “If this decision were yours within those safeguards, what would you do first?” Offer one focused piece of guidance, not a takeover.",
        "<strong>Last five minutes:</strong> let them state the next action, the owner and the review date in their own words.",
        "If they ask you to decide for them, clarify the limits of their authority and the help available. Offer a question and a checkpoint instead of taking the decision away, unless urgency or safety requires you to act.",
        "And where expertise runs the other way, flip it. Ask someone closer to a tool, a customer or a new practice to teach you.",
        "Take this question with you: Who has expertise that my title, tenure or assumptions have kept me from hearing?"),
    after="<h3>The twenty-minute coaching conversation</h3><table><thead><tr><th>Minutes</th><th>Focus</th></tr></thead><tbody><tr><td>0 to 5</td><td>Their account: outcome, what they've tried</td></tr><tr><td>5 to 10</td><td>Two or more options and trade-offs</td></tr><tr><td>10 to 15</td><td>Safeguards and authority; their recommendation</td></tr><tr><td>15 to 20</td><td>Their next action, owner and review date, in their words</td></tr></tbody></table>",
    check=[dict(q="How should a coaching conversation end?",
                options=["With the leader's decision", "With the employee stating the next action, owner and review date in their own words", "With a written warning", "With praise and no plan"],
                answer=1, right="Correct. If they can say it back, the expectation is clear.",
                wrong="Not quite. The person you're coaching should leave owning the next step.")],
)))

LESSONS.append(dict(title="Your Turn: Plan a Coaching Conversation", kind="activity", minutes=12, body=dict(
    summary="Prepare a real coaching conversation, and one thing you'll let someone teach you.",
    intro=P("Choose a decision someone on your team keeps bringing to you. Your answers are saved and printable."),
    fields=[
        dict(id="challenge", label="The challenge they keep bringing to me"),
        dict(id="ready", label="Do they have the training, information and authority to decide?", choices=["Yes, I'll coach", "Partly; I'll teach first, then coach", "No; I'll give direction this time"]),
        dict(id="questions", label="The questions I'll ask (outcome, what they've tried, options, risks)"),
        dict(id="boundaries", label="The safeguards and limits of their authority"),
        dict(id="decision_right", label="Decision right: “You may decide ___ within these boundaries. If ___ happens, escalate. We'll check on ___.”"),
        dict(id="teach_me", label="Someone who could teach me something I don't know, and what I'll ask them"),
        dict(id="reflect", label="Who has expertise that my title, tenure or assumptions have kept me from hearing?"),
    ],
)))

LESSONS.append(dict(title="Module 6 Quiz", kind="quiz", minutes=6, body=dict(
    summary="Eight questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="What happens when a leader keeps handing people the answer?", options=["The leader becomes the bottleneck and the team depends on them", "The leader earns trust, because people know who to go to", "The team grows more confident, because the answers are right", "The team gets faster, because no one has to wait for clarity"], answer=0,
             explain="Rescuing feels generous but builds dependence. Coaching scales."),
        dict(q="When should you teach or direct instead of coach?", options=["When you're short on time and already know what the answer should be", "When the person lacks training, or there's urgent safety or legal risk", "When the person is new and hasn't earned your confidence just yet", "When the person has asked you the same question more than one time"], answer=1,
             explain="Coaching isn't withholding help. Teach first when skills are missing; direct when risk demands it."),
        dict(q="What did Dr. K's young staff member teach her?", options=["Experience stops mattering once technology changes", "Young staff need more direction than they'll admit", "Being current isn't the same as being experienced", "Social media should be handled by younger staff"], answer=2,
             explain="She was more current, not more experienced, and in that moment those weren't the same thing."),
        dict(q="How should reverse mentoring pairs be chosen?", options=["By who already gets along with whom", "By seniority, starting with executives", "By age, pairing the oldest and youngest", "By the learning need and a real problem"], answer=3,
             explain="Don't build it on stereotypes. Let the learning need set the partnership."),
        dict(q="Which question gives an employee the dignity of an opinion?", options=["“What would you recommend if this decision were yours?”", "“Why didn't you come to me about this any sooner?”", "“Would you like me to just take care of it for you?”", "“Are you sure you've thought through all of this?”"], answer=0,
             explain="Asking for their recommendation invites thinking, not obedience disguised as development."),
        dict(q="In the 20-minute conversation, what happens in the last five minutes?", options=["The leader sums it up and tells them what to do next", "The leader writes an evaluation while it's still fresh", "The two of you agree to think about it and talk again", "The employee states the next action, owner and review date"], answer=3,
             explain="Let them state the next step in their own words. That's how you know it's clear."),
        dict(q="What is a “decision right”?", options=["The rule that says the most senior person in the room makes the final call", "What someone may decide, the limits, when to escalate and when you'll check", "A promise that you'll support whatever the person decides, no matter what", "A vote the team takes when no one is sure who should make the decision"], answer=1,
             explain="“You may decide ___ within these boundaries. If ___ happens, escalate. We'll check on ___.”"),
        dict(q="What is the real test of coaching?", options=["Whether you meet with each person on a regular schedule", "Whether people thank you and tell you the conversation helped", "Whether people make sound decisions when you're not in the room", "Whether people come to agree with the way you see things"], answer=2,
             explain="Coaching is measured by what people can do when you're not there."),
    ],
)))

LESSONS.append(dict(title="Module 6 Close: This Week's Assignment", kind="video", minutes=2, body=dict(
    summary="What to remember, and your assignment for this week.",
    transcript=P(
        "You've finished Module 6. Well done.",
        "Remember: every question you ask instead of answering is a deposit in someone else's competence. And experience isn't the same as being current.",
        "Your assignment this week: run one twenty-minute coaching conversation using the Listening Guide, and close it with a decision right. Then ask one person to teach you something you don't know.",
        "In the next module, we guard the standard, because what you tolerate becomes your standard.",
        "I'll see you there. Cut the CRAP. Keep the care. Do the work."),
    after="<h3>This week</h3><p>Run one twenty-minute coaching conversation and close with a decision right. Ask one person to teach you something.</p>",
)))
