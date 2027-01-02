"""Coach Down, Learn Up, Module 2: The Coaching Conversation."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
from common import reuse
POS = 2
OBJECTIVES = ["Run the twenty-minute coaching conversation",
              "Ask questions you don't already know the answer to",
              "Close every coaching conversation with a decision right"]
LESSONS = []

LESSONS.append(reuse(6, 5, "Lesson 2.1: The Twenty-Minute Coaching Conversation"))

LESSONS.append(dict(title="Lesson 2.2: Ask a Question You Don't Already Know the Answer To", kind="video", minutes=2, body=dict(
    summary="Two performances that pass for coaching, and what real coaching sounds like.",
    transcript=P(
        "There's a performance that passes for listening: the leader asks a question while quietly building a rebuttal.",
        "There's another that looks like coaching: the leader keeps prompting until the employee repeats the leader's preferred answer.",
        "Neither builds judgment. The point of asking isn't to make your instructions sound collaborative. It's to learn something, and to help someone think.",
        "So when a team member brings you a problem, try: “What have you already tried, and what happened?” Then, “What outcome matters most?” And, “Where do you need a decision from me?”",
        "You're still accountable for setting a clear standard and stepping in when risk demands it. But you don't need to occupy every inch of the other person's thinking.",
        "And if they say, “Just tell me what to do,” don't turn it into a power struggle. Try: “I'll support the decision, but first I want to hear your recommendation.”"),
    after="<h3>Coaching, or a performance of it?</h3><table><thead><tr><th>Performance</th><th>Real coaching</th></tr></thead><tbody><tr><td>Asking while building your rebuttal</td><td>Asking because you want to learn something</td></tr><tr><td>Prompting until they say your answer</td><td>Responding to their idea with reasons, not rank</td></tr><tr><td>Taking the decision back at the end</td><td>Ending with a decision they own</td></tr></tbody></table>",
    check=[dict(q="Which is a real coaching question?",
                options=["“Don't you think option B is better?”", "“What have you already tried, and what happened?”", "“Why would you do it that way?”", "“You know what I'd do, right?”"],
                answer=1, right="Right. It invites their thinking rather than steering to your answer.", wrong="Not quite. Look for the question you don't already know the answer to.")],
)))

LESSONS.append(reuse(6, 3))

LESSONS.append(dict(title="Lesson 2.3: Closing with a Decision Right", kind="video", minutes=2, body=dict(
    summary="Clarity is what turns coaching into capability.",
    transcript=P(
        "A coaching conversation that ends with “Great talk” hasn't finished its job. The person needs to know what they're now allowed to decide.",
        "Close with a decision right: “You may decide this, within these boundaries. If this happens, escalate to me. We'll check results on this date.”",
        "Then ask them to summarize the next move in their own words. That simple act tells you whether the expectation is clear.",
        "At the next meeting, review what happened and what they learned. If it didn't work, don't rush to rescue or blame. Diagnose what was missing: ability, information, authority, time or judgment. Then develop the right thing.",
        "Here's your gut check. Can that person now explain the decision, the facts behind it, the authority they have, and the point where they must escalate? Can they handle the next similar problem without waiting for you? If not, find the missing training or support, and try again.",
        "Coaching isn't measured by how often people thank you. It's measured by what they can do when you're not in the room."),
    after="<h3>The decision right</h3><blockquote>“You may decide <strong>___</strong> within these boundaries. If <strong>___</strong> happens, escalate to me. We'll check results on <strong>___</strong>.”</blockquote><h3>If it didn't work, diagnose what was missing</h3><p>Ability · Information · Authority · Time · Judgment</p>",
    check=[dict(q="A coached decision didn't work out. What's the best response?",
                options=["Take the decision back permanently", "Blame the employee", "Diagnose what was missing (ability, information, authority, time or judgment) and develop that", "Pretend it worked"],
                answer=2, right="Right. Don't rescue or blame. Develop the missing piece.", wrong="Not quite. Look for the response that builds capability.")],
)))

LESSONS.append(reuse(6, 4, "Practice 1: “Just Tell Me What to Do”"))

LESSONS.append(dict(title="Practice 2: The Leading Question", kind="scenario", minutes=3, body=dict(
    summary="Catch yourself steering instead of coaching.",
    setup=P("Priya is proposing a new process for onboarding volunteers. You've already decided you prefer a different approach. You start asking questions."),
    steps=[
        dict(q="Which question do you ask?", options=[
            dict(text="“Don't you think it would be simpler to just use the old checklist?”", ok=False,
                 feedback="That's a leading question. Priya will hear your answer and repeat it back."),
            dict(text="“What outcome matters most to you with this process, and how will you know it's working?”", ok=True,
                 feedback="Right. You're learning how Priya is thinking, not steering.")]),
        dict(q="Priya's plan has a gap you can see: no one checks background clearances. What do you do?", options=[
            dict(text="“What safeguards does volunteer onboarding have to keep?”", ok=True,
                 feedback="One focused question surfaces the safeguard without taking over."),
            dict(text="“This won't work. Use my approach.”", ok=False,
                 feedback="You took the decision back, and Priya learned to wait for your answer next time.")]),
        dict(q="Priya adds the clearance check. Her plan is different from yours but sound. What now?", options=[
            dict(text="Approve it with a decision right and a 60-day review, even though it's not how you'd do it.", ok=True,
                 feedback="Exactly. Different isn't wrong. Let competence grow."),
            dict(text="Quietly rewrite it the way you prefer.", ok=False,
                 feedback="Secretly rewriting the work teaches people their thinking doesn't count.")]),
    ],
    close="<p><strong>The lesson:</strong> a leader who can ask a better question but can't hear a different answer is still controlling the room.</p>",
)))

LESSONS.append(reuse(6, 6, "Your Turn: Plan a Coaching Conversation"))

LESSONS.append(dict(title="Module 2 Quiz", kind="quiz", minutes=5, body=dict(
    summary="Six questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="What happens in the first five minutes of the coaching conversation?", options=["The leader reviews how the person has been doing", "The person explains the situation in their own words", "The leader shares advice while it's still fresh", "The two of you catch up, so the person can relax"], answer=1,
             explain="Resist the reflex to rescue after the first sentence."),
        dict(q="What's wrong with prompting until the employee repeats your answer?", options=["It works, but only with experienced employees", "It takes longer than most leaders can afford", "It gives the employee too much control over it", "It looks like coaching but builds no judgment"], answer=3,
             explain="Ask a question you don't already know the answer to."),
        dict(q="An employee says, “Just tell me what to do.” A good response is:", options=["“That's fine. Here's what I'd do, step by step, if I were you.”", "“You're ready for this one, so go and figure it out yourself.”", "“I'll support you, but first I want to hear your recommendation.”", "“Why are you asking me, when you already know how to do it?”"], answer=2,
             explain="Avoid a power struggle and give them the dignity of an opinion."),
        dict(q="What does a decision right include?", options=["What they may decide, the limits, when to escalate and a review date", "Their job title, their team, their salary and who they report to", "A promise of support, a deadline, a budget and a bonus if it works", "Your advice, your preferred answer and a date to report the result"], answer=0,
             explain="“You may decide ___ within these boundaries. If ___ happens, escalate. We'll check on ___.”"),
        dict(q="How do you check a coaching conversation was clear?", options=["Ask them whether everything you said made sense", "Ask them to say the next move in their own words", "Send them a memo that covers what you decided", "Give them a few days, and see what they do next"], answer=1,
             explain="If they can say it back, it's clear."),
        dict(q="How is coaching measured?", options=["By how much time you spend with each person", "By how many good questions you learn to ask", "By how often people tell you that it helped them", "By what people can do when you're not in the room"], answer=3,
             explain="Coaching is measured by capability, not gratitude."),
    ],
)))
