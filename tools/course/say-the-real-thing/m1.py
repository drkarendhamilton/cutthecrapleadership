"""Say the Real Thing, Module 1: Clarity Without Cruelty."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
from common import reuse
POS = 1
OBJECTIVES = ["Recognize the two failures: too vague and too harsh",
              "Say what needs to change in words a person can act on",
              "Turn a conversation into action someone outside the room could follow"]
LESSONS = []

LESSONS.append(dict(title="Welcome: Clarity Is a Discipline", kind="video", minutes=3, is_preview=True, body=dict(
    summary="What this course is, and why the hardest part of a hard conversation is what happens after it.",
    transcript=P(
        "Hi, I'm Dr. Karen Hamilton. Welcome to <em>Say the Real Thing</em>.",
        "I've stepped into a lot of complicated work across universities, government, nonprofits and businesses I've helped build. The settings changed. The challenge didn't. People knew something needed to change, but the conversation kept circling the problem, because naming it would require a decision.",
        "I don't walk into every room with every answer. But I've learned to ask the question people are avoiding, listen to the answer, and say plainly what needs attention. That isn't being the loudest person in the room. It's being responsible for what happens after the room gets quiet.",
        "This course goes deep on one chapter of my book. In three modules, you'll learn to say the real thing without softening it into nothing or sharpening it into a weapon, to use the Truth-to-Action Conversation, and to receive hard truths about your own leadership.",
        "Clarity is a discipline, not a personality trait. And it is not permission to be cruel. Let's begin."),
    after="<h3>How this course works</h3><ul><li><strong>3 modules</strong> with short videos, readings and practice scenarios.</li><li><strong>Activities</strong> save your answers so you can print them.</li><li><strong>A quiz</strong> ends each module. You need 80% to pass.</li><li><strong>A certificate</strong> when you finish.</li></ul>",
)))

LESSONS.append(reuse(5, 1, "Lesson 1.1: The Price of Being Too Nice, and Too Harsh"))

LESSONS.append(dict(title="Lesson 1.2: The Words People Can Actually Act On", kind="video", minutes=3, body=dict(
    summary="Compassion confused with ambiguity, and why assertiveness and listening belong together.",
    transcript=P(
        "A leader can talk for twenty minutes and still never tell a person what needs to change.",
        "I know how tempting that is when the person is respected, the relationship matters, or the conversation is likely to be uncomfortable. We compliment the employee, mention a vague concern, add three more compliments, and both people leave pretending the issue is resolved. Compassion has been confused with ambiguity.",
        "The better approach is plain but humane: “I value what you contribute. Two commitments were missed, and the rest of the team had to absorb the work. I want to hear what happened. We also need a plan for the next deadline.” Those words aren't cruel. They name the behavior, the effect on others, a chance to respond, and the action that must follow.",
        "In my training work, I've always taught assertiveness and listening together. Assertiveness without listening can become intimidation. Listening without standards can become avoidance. Strong leadership uses both: state the concern clearly, hear the person's account, check the facts, and choose a fair next step.",
        "And be honest about what you can and can't decide. Don't invent disciplinary steps, promise confidentiality you can't guarantee, or investigate serious allegations alone when your organization has a process for that. Saying the real thing includes being honest about the limits of your role."),
    after="<h3>Plain but humane</h3><table><thead><tr><th>Vague</th><th>Clear</th></tr></thead><tbody><tr><td>“You're doing great! Maybe just watch the timing a little?”</td><td>“I value what you contribute. Two commitments were missed, and the team absorbed the work. What happened? We need a plan for the next deadline.”</td></tr></tbody></table><blockquote>Assertiveness without listening can become intimidation. Listening without standards can become avoidance.</blockquote>",
    check=[dict(q="What's the problem with a “compliment sandwich” that buries the concern?",
                options=["It takes too long", "The person may leave believing everything is fine", "Compliments are unprofessional", "Nothing; it's the best approach"],
                answer=1, right="Right. Compassion confused with ambiguity leaves the problem in place.", wrong="Not quite. Think about what the person walks away believing.")],
)))

LESSONS.append(dict(title="Lesson 1.3: Words Without Action Are Noise", kind="video", minutes=2, body=dict(
    summary="A conversation opens the door. Action shows whether you meant it.",
    transcript=P(
        "Stop confusing a difficult conversation with a completed responsibility.",
        "You can hold a meeting, name a problem and promise to do better. None of that proves anything changed. Some leaders become experts at discussing accountability while avoiding the decisions that would create it. That's delay dressed up as communication.",
        "If someone needs training, provide it. If the process is broken, fix it. If expectations are unclear, write them down. If a concern needs investigating, send it through the proper process. The conversation opens the door. Action shows whether you meant what you said.",
        "During the pandemic, I was in academic executive leadership, and teams were juggling shifting demands and several projects at once. I kept a visible project log: every open item had an owner, a status and a date. It wasn't glamorous. It worked, because nobody had to guess who was doing what or when a decision was needed.",
        "Here's a test for any instruction you give: could a person who wasn't in the meeting understand it and act on it? If not, it isn't clear yet.",
        "“I told them” is not the same as “we understood it and got it done.”"),
    after="<h3>The outside-the-room test</h3><p>Could someone who wasn't in the meeting understand the instruction and act on it? If not, add the missing piece:</p><ul><li><strong>What</strong> exactly needs to happen</li><li><strong>Who</strong> owns it</li><li><strong>What support</strong> they'll have</li><li><strong>When</strong> it's due, and when you'll check</li></ul>",
    check=[dict(q="Which instruction passes the outside-the-room test?",
                options=["“Let's tighten things up.”", "“Everyone needs to communicate better.”", "“Maria will send the client update every Friday by noon, starting this week. I'll review it with her on the 20th.”", "“We talked about this already.”"],
                answer=2, right="Exactly. What, who, when and a check-in.", wrong="Not quite. Look for the one someone could act on without having been in the room.")],
)))

LESSONS.append(dict(title="Your Turn: My Conversation Habits", kind="activity", minutes=10, body=dict(
    summary="An honest look at how you handle hard conversations now.",
    intro=P("Only you can see your answers. Use initials or no names."),
    fields=[
        dict(id="lean", label="Under pressure, I tend to be", choices=["Too vague: I soften until the message disappears", "Too harsh: I get blunt and it lands as an attack", "It depends on the person", "I avoid the conversation entirely"]),
        dict(id="example", label="A recent conversation where that happened, and what it cost"),
        dict(id="avoiding", label="A conversation I've been putting off (initials only)"),
        dict(id="clear", label="Rewrite the key message so someone outside the room could act on it"),
        dict(id="action", label="The action that must follow: what, who, support, and when I'll check"),
    ],
)))

LESSONS.append(dict(title="Module 1 Quiz", kind="quiz", minutes=5, body=dict(
    summary="Six questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="What did Dr. K learn from softening feedback too much?", options=["It protected the relationship, and the work improved", "It motivated people who were already doing their best", "It gave people the time they needed to work it out", "It preserved confusion, and the work stayed undone"], answer=3,
             explain="She'd confused being liked with being trusted."),
        dict(q="Why isn't “brutal honesty” courage?", options=["It takes more time than most leaders have", "It only works with people who know you well", "It damages dignity and calls it transparency", "It makes the message too formal to hear"], answer=2,
             explain="If you have to destroy someone's dignity to prove you're telling the truth, you've missed the point."),
        dict(q="Assertiveness without listening can become:", options=["Coaching", "Intimidation", "Avoidance", "Confidence"], answer=1,
             explain="And listening without standards can become avoidance. Strong leaders use both."),
        dict(q="Which is honest about the limits of your role?", options=["Routing a serious allegation to the designated process", "Looking into a harassment allegation by yourself first", "Promising to keep a serious complaint just between you two", "Creating a new disciplinary step to fit the situation"], answer=0,
             explain="Saying the real thing includes being honest about what you can and can't decide."),
        dict(q="What does “words without action are noise” mean?", options=["Nothing counts until it's been written down and signed", "People only listen when there's a consequence attached", "The conversation isn't finished until the agreed action happens", "Leaders should spend less time talking and more time working"], answer=2,
             explain="The conversation opens the door. Action shows whether you meant it."),
        dict(q="What's the outside-the-room test?", options=["Could someone who wasn't there understand it and act on it?", "Would someone who wasn't there agree with what you decided?", "Did everyone who was there agree to keep it in the room?", "Did everyone who was there feel good about how it went?"], answer=0,
             explain="If they couldn't act on it, it isn't clear yet."),
    ],
)))
