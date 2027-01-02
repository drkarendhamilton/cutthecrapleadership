"""Say the Real Thing, Module 3: When the Truth Comes Back to You."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
from common import evaluation, close
POS = 3
OBJECTIVES = ["Receive a hard truth about your own leadership without defending or retaliating",
              "Have the first difficult conversation inside yourself",
              "Speak up responsibly when the stakes are high"]
LESSONS = []

LESSONS.append(dict(title="Lesson 3.1: When the Truth Comes Back Toward You", kind="video", minutes=2, body=dict(
    summary="A leader who asks for honest feedback must be able to receive it.",
    transcript=P(
        "If you tell others to accept honest feedback, you have to be willing to receive it.",
        "Suppose someone says, “You change priorities without telling us which work should stop.” You may remember the emergency that required the change. The team remembers nights of rework. Both may be true.",
        "The moment calls for inquiry, not a speech about how hard leadership is.",
        "Try this: “Give me an example so I understand the impact. What did you need from me at that point? Here's what I was trying to accomplish, and here's what I'll change about the next transition.”",
        "If the feedback is accurate, acknowledge it. If it's based on incomplete information, explain what you responsibly can. Either way, show that feedback isn't a one-way road.",
        "Listen for a fact you can check. Clarify your intent without using intent to erase the impact. Then make a commitment you can demonstrate.",
        "And never punish the messenger for respectful feedback. The fastest way to stop hearing the truth is to make telling it expensive."),
    after="<h3>Receiving a hard truth</h3><ol><li><strong>Thank them:</strong> “Thank you for telling me directly.”</li><li><strong>Ask for an example</strong> so you understand the impact.</li><li><strong>Separate intent from impact.</strong> Explain your intent without using it to erase what they experienced.</li><li><strong>Commit</strong> to something they'll be able to see.</li><li><strong>Report back</strong> on what you found and what changed.</li></ol>",
    check=[dict(q="A team member says your last-minute changes cause rework. What's the best first response?",
                options=["Explain how much pressure you're under", "“Give me an example so I understand the impact.”", "“That's just how leadership works.”", "Change the subject"],
                answer=1, right="Right. Inquiry first. Then a commitment you can show.", wrong="Not quite. The moment calls for inquiry, not a defense.")],
)))

LESSONS.append(dict(title="Lesson 3.2: The First Conversation Happens Inside the Leader", kind="video", minutes=3, body=dict(
    summary="Am I reacting to a fact or a fear? And the three sentences every leader must be able to say.",
    transcript=P(
        "One of the people who has sharpened my leadership is Dr. Janice Blakemore Gresser, a valued mentor and accountability partner. Her LOVE Method is her work, and I mention it with gratitude and clear credit.",
        "The lesson I've drawn from her approach is this: the first difficult conversation may need to happen inside the leader before it happens across the desk.",
        "Am I reacting to a fact, or to a fear? Am I speaking from conviction, or from an old wound? Am I determined to correct a problem, or am I trying to prove I'm right?",
        "I value accountability that doesn't flatter me into standing still. There's a difference between someone who agrees with everything you say and someone who wants you to become the leader you're capable of being. Receiving that kind of correction takes as much courage as offering it.",
        "And that brings me to three sentences every leader must be able to say. “I was wrong.” “I don't know.” “I need to make this right.”",
        "If those sentences threaten your authority, you may be protecting your ego more than your people. They don't erase a mistake, but they open the way to correct it. A leader who can admit an error and still act decisively earns a different kind of trust than one who must always appear certain."),
    after="<h3>Before the conversation, ask yourself</h3><ul><li>Am I reacting to a fact, or to a fear?</li><li>Am I speaking from conviction, or from an old wound?</li><li>Am I trying to correct a problem, or to prove I'm right?</li></ul><blockquote><strong>“I was wrong.” “I don't know.” “I need to make this right.”</strong></blockquote><p class=\"muted\">The LOVE Method is the work of Dr. Janice Blakemore Gresser, Hon. D.</p>",
    check=[dict(q="Which question helps you check yourself before a hard conversation?",
                options=["How can I win this?", "Am I reacting to a fact, or to a fear?", "Who else agrees with me?", "How fast can I get this over with?"],
                answer=1, right="Right. The first conversation happens inside the leader.", wrong="Not quite. Look for the question that examines your own motive.")],
)))

LESSONS.append(dict(title="Lesson 3.3: When the Stakes Get Higher", kind="video", minutes=3, body=dict(
    summary="Speaking up responsibly about sensitive concerns, and what it can cost.",
    transcript=P(
        "I've spoken up more than once, in different fields and in my own businesses. Sometimes that meant challenging a process. Sometimes it meant raising a concern about how a decision was being made, or whether people were being treated fairly.",
        "I won't pretend every decision to speak up brought an immediate reward. I've experienced losses along the way. I've also gained something harder to put on a résumé: character, clearer boundaries, and a deeper understanding of the kind of leader I want to be.",
        "When the subject is sensitive, the discipline matters even more. A concern may involve harassment, a relationship that crosses professional boundaries, a conflict of interest, entrusted funds, or unequal treatment. A leader must not jump from a report to a verdict. And a leader must not dismiss a credible concern because it's inconvenient or involves someone influential.",
        "Listen without promising an outcome you can't guarantee. Preserve information. Follow the reporting process, including protections against retaliation. Get qualified guidance. Protect confidentiality as far as you can, but never use confidentiality as an excuse for doing nothing.",
        "And don't confuse speaking up with broadcasting every concern. There's a time for a direct question, a time for formal channels, a time to step aside, and a time to seek independent review. Truth spoken responsibly isn't gossip. It's communication tied to evidence, duty and appropriate action."),
    after="<h3>Speaking up responsibly</h3><table><thead><tr><th>Do</th><th>Don't</th></tr></thead><tbody><tr><td>Listen and take it seriously</td><td>Jump from a report to a verdict</td></tr><tr><td>Preserve information and records</td><td>Dismiss it because someone is influential</td></tr><tr><td>Use the proper reporting process</td><td>Investigate alone in a hallway conversation</td></tr><tr><td>Protect against retaliation</td><td>Promise an outcome you can't guarantee</td></tr><tr><td>Get qualified guidance</td><td>Broadcast it or let it become gossip</td></tr></tbody></table>",
    check=[dict(q="A concern involves someone very senior. What's the responsible path?",
                options=["Drop it; it's too risky", "Tell colleagues so there's pressure to act", "Use the proper reporting process, preserve information, and protect against retaliation", "Confront the person in a meeting"],
                answer=2, right="Right. Fair process, whatever the person's position.", wrong="Not quite. Neither silence nor broadcasting is responsible.")],
)))

LESSONS.append(dict(title="Practice 3: “You Change Priorities Without Telling Us”", kind="scenario", minutes=4, body=dict(
    summary="The hard truth is about you this time.",
    setup=P("In your team meeting, a respected team member says in front of everyone: “Honestly, you keep changing priorities without telling us what to stop. We redid the launch plan three times last month.”",
            "You remember why each change was necessary. The room goes quiet."),
    steps=[
        dict(q="What do you say first?", options=[
            dict(text="“Those changes came from above. There was nothing I could do.”", ok=False,
                 feedback="That may be partly true, but it changes the subject. The team is telling you about the impact."),
            dict(text="“Thank you for saying that directly. Give me an example so I understand what it cost the team.”", ok=True,
                 feedback="Right. Gratitude and inquiry. You've shown the room it's safe to tell you the truth."),
            dict(text="“Let's take this offline.”", ok=False,
                 feedback="Sometimes appropriate, but here it signals that honesty in meetings isn't welcome.")]),
        dict(q="The example is accurate. What now?", options=[
            dict(text="“You're right. When priorities change, I haven't been telling you what to stop. Starting now, every change comes with a list of what's paused, and I'll check the workload with you before I commit.”", ok=True,
                 feedback="That's “I was wrong” plus a commitment the team can see."),
            dict(text="“I'll try to do better.”", ok=False,
                 feedback="Vague. The team can't tell whether anything changed.")]),
        dict(q="Two weeks later, what do you do?", options=[
            dict(text="Nothing. You said you'd change, and that should be enough.", ok=False,
                 feedback="Words without action are noise. Show them."),
            dict(text="Ask the team whether the new approach is working, and thank the person who spoke up.", ok=True,
                 feedback="Exactly. Report back, check the impact, and recognize the honesty.")]),
    ],
    close="<p><strong>The lesson:</strong> the fastest way to stop hearing the truth is to make telling it expensive. The fastest way to keep hearing it is to act on it.</p>",
)))

LESSONS.append(dict(title="Lesson 3.4: When the Conversation Goes Sideways", kind="reading", minutes=4, body=dict(
    summary="Silence, tears, anger or excuses. How to stay kind without letting go of the point.",
    html=P(
        "You can prepare well and still watch the conversation leave the road. The person goes quiet. They cry. They get loud. They hand you a reason for everything. None of that means you did it wrong. It means the news landed.",
        "Most leaders do one of two things here. They back out of what they came to say, or they push harder. Both lose the truth. Backing out teaches people that a big reaction ends the conversation. Pushing harder teaches them that you weren't listening.",
        "There's a third way. Pause. Name what you see without judging it. Then go back to the one fact you came to talk about.")
      + "<h3>Four reactions, four reset lines</h3><table><thead><tr><th>What happens</th><th>What it may mean</th><th>What you can say</th></tr></thead><tbody>"
      + "<tr><td><strong>Silence</strong></td><td>They're surprised, thinking, or afraid to answer</td><td>“Take a minute. I'm not in a hurry. What's going through your mind?”</td></tr>"
      + "<tr><td><strong>Tears</strong></td><td>This matters to them, or they're already worn out</td><td>“I can see this is hard. Do you want a few minutes, or would you like to keep going?”</td></tr>"
      + "<tr><td><strong>Anger</strong></td><td>They feel blamed, or something feels unfair</td><td>“I want to hear what feels unfair. Let's take it one piece at a time.”</td></tr>"
      + "<tr><td><strong>Excuses</strong></td><td>They're protecting themselves, or there's a real barrier</td><td>“Some of that may be real, and I want to fix what I can. What part of this is yours to change?”</td></tr>"
      + "</tbody></table>"
      + P("Notice what the lines have in common. They're short. They don't argue with the feeling. And not one of them takes the truth back."),
    after="<h3>When to stop</h3><p>Sometimes the kind thing is to pause and finish later. Stop if either of you can't listen, if voices keep rising, or if something new comes up that needs a formal process. Before you leave the room, set the time to finish: “Let's stop here and finish tomorrow at ten.” A pause with a time on it is care. A pause without one is avoidance.</p><p>If you hear about harassment, a safety risk or someone in danger, the coaching conversation is over. Use your organization's reporting process right away.</p>",
    check=[dict(q="A team member starts to cry while you're naming a missed standard. What fits this lesson?",
                options=["Take the concern back, and tell them it isn't a big deal", "Name what you see, offer a few minutes, then return to the fact", "Keep talking at the same pace until you've said everything", "End the meeting, and send the rest of it in an email"],
                answer=1, right="Right. You made room for the feeling and kept the truth.", wrong="Not quite. Look for the choice that keeps both the care and the truth.")],
)))

LESSONS.append(dict(title="Your Turn: My Reset-Line Card", kind="activity", minutes=8, body=dict(
    summary="Write your own words now, so you don't have to find them in the moment.",
    intro=P("Use the lines in the lesson as a start, then make them sound like you. Save your card, print it, and read it before your next hard conversation. Use initials or no names."),
    fields=[
        dict(id="mine", label="Which reaction throws me off the most?", choices=["Silence", "Tears", "Anger", "Excuses"]),
        dict(id="habit", label="What I usually do when it happens (back out, push harder, or something else)"),
        dict(id="silence", label="My reset line for silence"),
        dict(id="tears", label="My reset line for tears"),
        dict(id="anger", label="My reset line for anger"),
        dict(id="excuses", label="My reset line for excuses"),
        dict(id="fact", label="The one fact I'll come back to in my next hard conversation"),
        dict(id="pause", label="If we need to pause, the sentence I'll use to set the time to finish"),
    ],
)))

LESSONS.append(dict(title="Capstone: My 30-Day Clarity Plan", kind="activity", minutes=15, body=dict(
    summary="Put the whole course to work on one real conversation and one habit.",
    intro=P("Pick a real conversation you'll have in the next two weeks, and one habit you'll change. Use initials or no names. Your plan is saved and prints as a single page."),
    fields=[
        dict(id="who", label="The conversation (initials only) and why it matters"),
        dict(id="type", label="Which conversation is it?", choices=["Coaching", "Accountability", "A sensitive report (I'll use the proper process)"]),
        dict(id="inside", label="The conversation inside me first: fact or fear? conviction or old wound?"),
        dict(id="fact", label="Fact and impact, in one or two sentences"),
        dict(id="listen", label="What I need to hear before deciding"),
        dict(id="action", label="The action: owner, support, deadline and review date"),
        dict(id="feedback", label="One person I'll ask for honest feedback about my leadership, and the question I'll ask"),
        dict(id="sentence", label="Which of the three sentences do I most need to say, and to whom?", choices=["“I was wrong.”", "“I don't know.”", "“I need to make this right.”"]),
        dict(id="habit", label="The one habit I'll change in the next 30 days"),
        dict(id="check", label="How and when I'll check whether it worked"),
    ],
)))

LESSONS.append(dict(title="Module 3 Quiz", kind="quiz", minutes=5, body=dict(
    summary="Six questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="Someone criticizes your leadership. What does the moment call for?", options=["Inquiry: ask for an example, and listen", "Clarity: explain what you meant to do", "Patience: say nothing until it passes", "Context: explain how hard the job can be"], answer=0,
             explain="Listen for a fact you can check, then make a commitment you can show."),
        dict(q="How should you use your intent when you receive feedback?", options=["To open the conversation, so they hear your side of it first", "To keep it out of the conversation, because it never matters", "To explain it, without erasing the impact they experienced", "To show them that what they felt isn't what really happened"], answer=2,
             explain="Clarify your intent without using it to erase the impact."),
        dict(q="Which is NOT one of the three sentences a leader must be able to say?", options=["“I need to make this right.”", "“I'm always in control.”", "“I was wrong.”", "“I don't know.”"], answer=1,
             explain="I was wrong. I don't know. I need to make this right."),
        dict(q="Whose work is the LOVE Method?", options=["Robert Greenleaf's", "No one knows who wrote it", "Dr. Janice Blakemore Gresser's", "Dr. Karen Hamilton's"], answer=2,
             explain="Dr. K credits the LOVE Method to her mentor, Dr. Janice Blakemore Gresser."),
        dict(q="A credible concern involves an influential person. What must a leader avoid?", options=["Protecting the person who raised it", "Following the process you'd use for anyone", "Asking someone qualified for guidance", "Dismissing it because it's inconvenient"], answer=3,
             explain="Never jump to a verdict, and never dismiss a credible concern because of who it involves."),
        dict(q="What's the difference between speaking up and gossip?", options=["Speaking up is tied to evidence, duty and the right action", "Speaking up is done in public, and gossip is done in private", "Speaking up is about big problems, and gossip is about small ones", "Speaking up comes from leaders, and gossip comes from the team"], answer=0,
             explain="Truth spoken responsibly is communication tied to evidence, duty and appropriate action."),
    ],
)))

LESSONS.append(evaluation("Say the Real Thing"))
LESSONS.append(close("Say the Real Thing",
    ["Remember: warmth can't replace a standard, and harshness isn't honesty. Choose the right conversation, use the five steps, and make sure the truth travels all the way to action.",
     "And when the truth comes back toward you, receive it the way you'd want others to receive yours."],
    "have the conversation in your capstone plan within the next two weeks, and put the follow-up on your calendar today.",
    "If you want to go further, the full course, <em>The Art of Leading with Clarity</em>, covers all eight chapters of the book."))
