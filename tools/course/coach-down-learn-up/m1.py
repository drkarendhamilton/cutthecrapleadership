"""Coach Down, Learn Up, Module 1: Stop Rescuing, Start Coaching."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
from common import reuse
POS = 1
OBJECTIVES = ["See how rescuing creates dependence and makes you the bottleneck",
              "Ask questions that transfer thinking without abandoning people",
              "Decide when to coach, when to teach and when to direct"]
LESSONS = []

LESSONS.append(dict(title="Welcome: The Security Not to Be the Smartest Person in the Room", kind="video", minutes=2, is_preview=True, body=dict(
    summary="Two habits that grow from the same root: coach your people, and let them coach you.",
    transcript=P(
        "Hi, I'm Dr. Karen Hamilton. Welcome to <em>Ask, Then Let Them Teach You</em>.",
        "The best leaders I know share two habits. They develop their people by drawing the answer out of them instead of handing it over. And they keep themselves sharp by letting those same people teach them.",
        "Coaching down and learning up. Both grow from the one thing an insecure leader can never fake: the security not to need to be the smartest person in the room.",
        "In this course, you'll learn to stop rescuing and start coaching, to run a twenty-minute coaching conversation that ends with a clear decision right, and to let the people closest to the work teach you what you can't see from the top.",
        "None of this is soft. It's humility with a standard. Let's begin."),
    after="<h3>How this course works</h3><ul><li><strong>3 modules</strong>: stop rescuing, the coaching conversation, and learning up.</li><li><strong>Practice scenarios</strong> and activities that save your answers.</li><li><strong>A quiz</strong> ends each module. You need 80% to pass.</li><li><strong>A certificate</strong> when you finish.</li></ul>",
)))

LESSONS.append(reuse(6, 1, "Lesson 1.1: Rescuing Feels Generous. Coaching Builds People."))

LESSONS.append(dict(title="Lesson 1.2: Questions That Make People Stronger", kind="video", minutes=2, body=dict(
    summary="A good coaching question transfers responsibility for thinking without abandoning the person.",
    transcript=P(
        "My doctoral work on coaching kept coming back to the power of good questions.",
        "An answer-oriented leader can be highly competent and still become a bottleneck. The team learns to bring every problem to the top, because the top has trained them to wait. The leader is exhausted, everyone else is hesitant, and the organization mistakes constant escalation for careful oversight.",
        "A useful coaching question does more than sound encouraging. It transfers responsibility for thinking without abandoning the person.",
        "Try this sequence. “What do you believe is happening?” Then, “What evidence supports that?” Then, “What options have you considered, and what might each one cost?”",
        "The person practices judgment. And you get to see how that judgment is developing, which tells you what support they still need.",
        "The simplest questions are often the most useful. What do you want to accomplish? What have you tried? What's standing in the way? What step can you own before we meet again?",
        "Every question you ask instead of answering is a small deposit in someone else's competence. Those deposits compound."),
    after="<h3>Questions that build judgment</h3><ol><li>What do you believe is happening?</li><li>What evidence supports that?</li><li>What options have you considered, and what might each cost?</li><li>What would you do if I weren't here?</li><li>What step can you own before we meet again?</li></ol>",
    check=[dict(q="Your team brings every decision to you. What is that most likely a sign of?",
                options=["Careful oversight", "A team that's been trained to wait for your answers", "A lazy team", "Strong leadership"],
                answer=1, right="Right. Constant escalation can be a habit you've taught, not a sign of care.", wrong="Not quite. Consider what your own habits have taught the team to do.")],
)))

LESSONS.append(dict(title="Lesson 1.3: Teach, Coach or Direct?", kind="video", minutes=2, body=dict(
    summary="Coaching isn't a clever way to pass off leadership responsibility.",
    transcript=P(
        "Let's not romanticize coaching.",
        "Coaching isn't withholding help from someone who's overwhelmed or unprepared. Before I coach, I have to ask whether the person has the training, authority, information and support they need. If those pieces are missing, my questions won't fix the problem. I owe them the conditions for competent action. They owe the work their best honest effort.",
        "So there are really three moves. <strong>Teach</strong> when someone is new or a real skill is missing: show them how you'd approach it and explain your reasoning. Next time, let them take the first step. <strong>Direct</strong> when there's an urgent hazard, unlawful conduct, a risk to vulnerable people, or a decision reserved for your role. And <strong>coach</strong> when the matter is within their responsibility and ability.",
        "Growth doesn't come from throwing people into deep water and applauding from the shore.",
        "And one more boundary. Coaching has to be honest about what it is. Tell the person what the conversation is for, what authority you hold, what can stay private and what must be escalated. Never disguise a formal performance investigation as a casual coaching session."),
    after="<h3>Teach, coach or direct?</h3><table><thead><tr><th>Teach</th><th>Coach</th><th>Direct</th></tr></thead><tbody><tr><td>They're new, or a skill is missing</td><td>It's within their role and ability</td><td>Urgent hazard, unlawful conduct, risk to vulnerable people, or a decision reserved for you</td></tr><tr><td>Show how you'd approach it and why</td><td>Ask, then let them decide within limits</td><td>Give a clear instruction now; debrief later</td></tr></tbody></table><blockquote>Never disguise a formal performance investigation as a casual coaching session.</blockquote>",
    check=[dict(q="A new employee in their first week asks how to handle a routine customer refund. What's the best move?",
                options=["Coach: ask what they think", "Teach: show how you'd approach it and why, then let them lead next time", "Direct and move on", "Tell them to figure it out"],
                answer=1, right="Right. Teach first when the skill or information is missing.", wrong="Not quite. Coaching assumes the person already has what they need to succeed.")],
)))

LESSONS.append(dict(title="Practice: The Overwhelmed New Supervisor", kind="scenario", minutes=4, body=dict(
    summary="Choose between teaching, coaching and directing.",
    setup=P("Sam was promoted to supervisor three weeks ago. Sam comes to you looking exhausted: “Two of my team called out, the schedule is a mess, and a customer just complained about a safety issue in the warehouse. I don't know where to start.”"),
    steps=[
        dict(q="What do you address first?", options=[
            dict(text="The safety issue. Make sure the hazard is handled right now, with a clear instruction.", ok=True,
                 feedback="Right. An urgent hazard calls for direction, not a coaching conversation."),
            dict(text="Ask Sam, “What do you think you should do first?”", ok=False,
                 feedback="Good instinct for later, but a safety risk can't wait for a coaching conversation.")]),
        dict(q="The hazard is handled. Sam has never built a schedule with call-outs before. What now?", options=[
            dict(text="Teach: walk through how you'd rebuild today's schedule, explaining your reasoning.", ok=True,
                 feedback="Exactly. Sam is missing a skill, so teach first. Next time, Sam takes the first step."),
            dict(text="Build the schedule yourself and send Sam home.", ok=False,
                 feedback="Kind in the moment, but Sam learns nothing and you become the permanent scheduler.")]),
        dict(q="Two weeks later, Sam has another call-out and asks you to fix the schedule. What do you say?", options=[
            dict(text="“Walk me through how you'd rebuild it. I'll check it with you before it goes out.”", ok=True,
                 feedback="Now Sam has the skill, so you coach, with a safety net."),
            dict(text="“Sure, send it over and I'll do it.”", ok=False,
                 feedback="That's the rescue habit again. Sam already knows how.")]),
    ],
    close="<p><strong>The lesson:</strong> direct when risk demands it, teach when the skill is missing, and coach once the person is ready to own it.</p>",
)))

LESSONS.append(dict(title="Your Turn: My Rescue Audit", kind="activity", minutes=10, body=dict(
    summary="Find where your helpfulness is creating dependence.",
    intro=P("Think about the last two weeks. Only you can see your answers."),
    fields=[
        dict(id="brought", label="Problems people brought me that they could have solved themselves"),
        dict(id="why", label="Why I solved them anyway (speed? control? being needed?)"),
        dict(id="missing", label="For each, what was missing: training, information, authority, time or confidence?"),
        dict(id="person", label="One person I'll coach instead of rescue next time (initials)"),
        dict(id="question", label="The first question I'll ask them"),
    ],
)))

LESSONS.append(dict(title="Module 1 Quiz", kind="quiz", minutes=5, body=dict(
    summary="Six questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="What happens the tenth time a leader hands someone the answer?", options=["They trust the leader more and start to bring better questions", "They finally learn the pattern and begin to answer it by themselves", "They get frustrated and go looking for the answer somewhere else", "They depend on the leader more, and the leader becomes the bottleneck"], answer=3,
             explain="Rescuing feels generous but builds dependence."),
        dict(q="What did Dr. K do with the doctoral candidate who was stuck?", options=["Moved her to an advisor who knew more about her subject", "Asked what she'd tried and what she thought was going on", "Gave her more reading and asked her to come back in a week", "Gave her the answer so she could keep her momentum going"], answer=1,
             explain="She talked herself to an answer she now owned."),
        dict(q="Which question transfers responsibility for thinking?", options=["“What options have you considered, and what might each cost?”", "“Who told you that this was the right way to do it?”", "“Why didn't you come to me before it reached this point?”", "“Would it be easier if I just handled this one for you?”"], answer=0,
             explain="Good questions build judgment and show you how it's developing."),
        dict(q="When should a leader direct instead of coach?", options=["When the leader has a busy week and already knows what the answer is", "When the person has less experience than everybody else on the team", "When there's urgent hazard, unlawful conduct or risk to vulnerable people", "When the person asks for an answer and seems frustrated by questions"], answer=2,
             explain="Coaching isn't a way to pass off leadership responsibility."),
        dict(q="Someone lacks the training to do a task safely. What do you owe them?", options=["Instruction and support", "Space to figure it out", "Questions that make them think", "A warning before they start"], answer=0,
             explain="If the conditions for competent action are missing, questions alone won't fix it."),
        dict(q="Which is an ethical coaching boundary?", options=["Coach only the people who've shown they want to grow", "Always promise that what's said will stay between you", "Never disguise a formal investigation as casual coaching", "Keep the purpose vague, so the person will stay relaxed"], answer=2,
             explain="Be clear about the purpose, your authority, and what must be escalated."),
    ],
)))
