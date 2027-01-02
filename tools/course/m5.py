"""Module 5: Say the Real Thing."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build import P
POS = 5
OBJECTIVES = ["Tell the truth clearly without cruelty or vagueness",
              "Choose the right conversation: coaching, accountability or a sensitive report",
              "Use the Truth-to-Action Conversation and follow it all the way to action"]
LESSONS = []

LESSONS.append(dict(title="Module 5 Opening: Clarity Is a Discipline", kind="video", minutes=2, body=dict(
    summary="Welcome to Part Two. Clearing the CRAP leaves space. Now we fill it with the truth.",
    transcript=P(
        "Welcome to the second half of the course. Everything you cut in Part One leaves room for something better.",
        "Remove complacency, red tape, assumptions and politics, and you still have a responsibility: tell people what's true, make a fair decision, and do the work that follows. Otherwise, all you've cleared is an empty space where confusion will grow back.",
        "I've stepped into a lot of complicated work across universities, government, nonprofits and businesses I've helped build. The settings were different. The challenge was usually the same. People knew something needed to change, but the conversation kept circling the problem, because naming it would require a decision.",
        "I don't walk into every room with every answer. But I've learned to ask the question people are avoiding, listen to the answer, and say plainly what needs attention.",
        "Clarity is a discipline, not a personality trait. And it is not permission to be cruel.",
        "In this module you'll learn to say the real thing without softening it into nothing or sharpening it into a weapon, and you'll get your fifth tool: the Truth-to-Action Conversation."),
    after="<h3>By the end of this module, you will be able to</h3><ol><li>Tell the truth clearly, without cruelty or vagueness.</li><li>Choose the right conversation: coaching, accountability or a sensitive report.</li><li>Use the Truth-to-Action Conversation and follow it all the way to action.</li></ol>",
)))

LESSONS.append(dict(title="Lesson 5.1: The Price of Being Too Nice, and Too Harsh", kind="video", minutes=3, body=dict(
    summary="Warmth can't replace a standard, and “brutal honesty” isn't courage.",
    transcript=P(
        "Early in my career, I wanted people to know I cared. I was accessible. I gave second chances. I worked hard to keep relationships intact. And I learned something I wish I'd known sooner: warmth cannot replace a standard.",
        "I once softened feedback so much that the person could leave believing everything was fine. I thought I'd preserved their dignity. What I'd actually preserved was confusion. The work stayed undone, other people carried more than their share, and I had to go back and have the conversation I should have had the first time.",
        "That failure was mine. I'd confused being liked with being trusted. I'd mistaken a peaceful meeting for a solved problem.",
        "Now the opposite extreme. Some leaders proudly say they're “just brutally honest.” They criticize in public, question people's intelligence, and call the damage transparency. That isn't courage. It's poor leadership dressed up as strength.",
        "If you have to destroy someone's dignity to prove you're telling the truth, you've missed the point.",
        "Here's what the middle sounds like. Not: “You never take initiative, and I'm tired of dealing with you.” Instead: “The last two project updates came after the deadline, and the team couldn't make the next decision on time. Tell me what's getting in the way. We need an agreed plan and an on-time update next week.”",
        "That second version isn't softer about the standard. It's clearer about the facts, and it gives the other person a chance to respond."),
    after="<h3>Three ways to say it</h3><table><thead><tr><th>Too vague</th><th>Too harsh</th><th>Clear</th></tr></thead><tbody><tr><td>“You need to be more professional.”</td><td>“You always let everyone down.”</td><td>“The last two deadlines were missed, which delayed the team. I want to understand what happened. We need a plan, an owner and a review date.”</td></tr></tbody></table><h3>Three sentences a leader must be able to say</h3><p><strong>“I was wrong.” “I don't know.” “I need to make this right.”</strong></p>",
    check=[dict(q="Which response is clear without being cruel?",
                options=["“You need to step it up.”", "“Honestly, you're the weak link here.”", "“The last two updates were late and delayed the team. What's getting in the way? We need a plan by Friday.”", "“It's fine, don't worry about it.”"],
                answer=2, right="Right. It names the fact, the impact, invites a response and sets the next step.",
                wrong="Not quite. Look for the answer with a fact, an impact, a question and a next step.")],
)))

LESSONS.append(dict(title="Lesson 5.2: Three Conversations, Three Different Purposes", kind="video", minutes=3, body=dict(
    summary="Coaching, accountability and a sensitive report each need a different approach.",
    transcript=P(
        "Here's a mistake I see all the time: using one style of conversation for every situation.",
        "<strong>The first conversation is coaching.</strong> The person is capable but hasn't yet seen the pattern. “I noticed the handoff often arrives without the information the next person needs. What's making that difficult? What would help?” You're helping someone grow. If there's a real skill gap, offer training.",
        "<strong>The second is accountability.</strong> Expectations were clear, support was available, and a commitment was missed. “We agreed on a deliverable for Friday. It didn't arrive, and the delay affected the team. Let's identify what prevented it and agree on a reliable plan. We'll check progress Wednesday.” You're not debating whether the person is good or bad. You're responding to a measurable gap.",
        "<strong>The third is a sensitive report.</strong> Someone raises a concern about misconduct, retaliation, money or a boundary crossed. “Thank you for telling me. I'm taking this seriously. I'll document what you've shared, avoid assumptions, and connect this to the right review process. I can't promise an outcome, but I can explain the next step and the protections against retaliation.” That is not ordinary coaching.",
        "An employee who needs development shouldn't be treated as guilty. A repeat accountability issue shouldn't disappear under endless encouragement. And a serious concern should never be turned into an informal chat designed to keep up appearances.",
        "One more thing. Words without action are noise. During the pandemic, I kept a visible project log: every open item had an owner, a status and a date. It wasn't glamorous. It worked, because nobody had to guess who was doing what. “I told them” is not the same as “we understood it and got it done.”"),
    after="<h3>Which conversation is this?</h3><table><thead><tr><th>Coaching</th><th>Accountability</th><th>Sensitive report</th></tr></thead><tbody><tr><td>Capable person, pattern not yet seen</td><td>Clear expectation, support given, commitment missed</td><td>Misconduct, retaliation, money, boundaries</td></tr><tr><td>Ask, explore, offer training</td><td>Name the gap, agree on a plan and a check-in</td><td>Listen, document, route to the proper process, protect against retaliation</td></tr></tbody></table>",
    check=[dict(q="An employee tells you a colleague made unwelcome comments. Which conversation is this?",
                options=["A coaching conversation", "An accountability conversation", "A sensitive report that belongs in the proper process", "A team discussion"],
                answer=2, right="Correct. Listen, document, avoid assumptions, and route it to the appropriate review process.",
                wrong="Not quite. A concern about conduct like this isn't ordinary coaching. It needs a fair, formal process.")],
)))

LESSONS.append(dict(title="From the Book: The Moment After You Say It", kind="reading", minutes=2, body=dict(
    summary="A short reading from Chapter 5 of Cut the CRAP Leadership (pages 51 to 60).",
    html=P("A difficult conversation has two parts: what the leader says, and what happens after the words land. Many leaders prepare the opening sentence, deliver it, and then either retreat or talk too much. The employee leaves confused about the expectation, and the leader mistakes relief for resolution.",
           "Begin with the behavior and its impact, then stop long enough to hear the answer. You may discover an obstacle, a misunderstanding, or a problem that does require accountability. Don't decide the motive before the conversation starts.",
           "Next, <strong>negotiate the action, not the truth.</strong> Ask what the person can do differently, what support is reasonable, and when you'll review progress.",
           "The hardest follow-up is often your own. Did you keep the appointment? Did you provide the help you promised? Did you address the same behavior the same way when someone you liked did it? Your integrity is part of the conversation, even when you think you're only discussing someone else's performance.",
           "And when the truth comes back toward you (“You change priorities without telling us what to stop”), don't give a speech about how hard leadership is. Ask for an example, listen for a fact you can check, and make a commitment you can show.")
         + "<h3>Before the conversation ends, ask yourself</h3><ul><li>Have I told the truth?</li><li>Have I respected this person?</li><li>Have I listened?</li><li>Have I set an action I will actually take?</li></ul><p class=\"muted\">Go deeper: Chapter 5, “Say the Real Thing,” in <em>Cut the CRAP Leadership</em>, and the Difficult Conversation Field Guide in Part Three.</p>",
)))

LESSONS.append(dict(title="Workplace Scenario: The Missed Deadline", kind="scenario", minutes=4, body=dict(
    summary="Practice the conversation. Choose what you would say, and see what happens next.",
    setup=P("Alex is a well-liked, capable team member. Alex's monthly report has come in late for the second month in a row, and the team couldn't finish its review on time either month.",
            "You've been putting off the conversation because Alex has a lot going on and everyone likes working with Alex."),
    steps=[
        dict(q="How do you open the conversation?", options=[
            dict(text="“You're doing great overall! Just maybe watch the timing a little?”", ok=False,
                 feedback="Too soft. Alex could leave believing everything is fine. You've preserved confusion, not dignity."),
            dict(text="“The last two reports came in after the deadline, and the team couldn't finish its review. What's getting in the way?”", ok=True,
                 feedback="Clear and fair: an observable fact, the impact, and an honest question."),
            dict(text="“Honestly, I can't keep covering for you.”", ok=False,
                 feedback="That's frustration, not clarity. It attacks the person and gives Alex nothing to act on.")]),
        dict(q="Alex says the data now arrives from another department two days later than it used to. What do you do?", options=[
            dict(text="“That's not my problem. The deadline is the deadline.”", ok=False,
                 feedback="The standard matters, but you've ignored a real obstacle you may be able to remove."),
            dict(text="Acknowledge it, keep the standard, and agree on what each of you will do: Alex flags risks early, and you fix the data timing with the other department.", ok=True,
                 feedback="Exactly. You negotiated the action, not the truth, and took on your own part."),
            dict(text="“Oh, then forget about the deadline.”", ok=False,
                 feedback="Removing the standard isn't kindness. The team still needs the report to do its work.")]),
        dict(q="How do you close?", options=[
            dict(text="“Great, I think we're on the same page.”", ok=False,
                 feedback="Relief isn't resolution. Without an owner and a date, the next late report is already scheduled."),
            dict(text="“Next report is due Thursday at noon. You'll flag any risk by Tuesday. I'll get the data moved up. Let's check in next Friday. Can you say back what we agreed?”", ok=True,
                 feedback="That's truth traveling all the way to action, and asking Alex to restate it checks that it was clear.")]),
    ],
    close="<p><strong>The lesson:</strong> the question isn't whether you had the courage to speak. It's whether the person knows the standard, the next step, and the date you'll revisit the result.</p>",
)))

LESSONS.append(dict(title="Lesson 5.3: Your Tool, the Truth-to-Action Conversation", kind="video", minutes=2, body=dict(
    summary="Five steps: fact, impact, listen, action, follow-through.",
    transcript=P(
        "Your tool for this module is the Truth-to-Action Conversation. Five steps.",
        "<strong>One: state the fact.</strong> What do you know firsthand? Name the behavior or result without labeling the person. “The report arrived after the agreed deadline the last two cycles.” Not “You don't care.”",
        "<strong>Two: explain the impact.</strong> Who or what was affected? Use evidence, not exaggeration. “That delay meant the team couldn't finish its review.”",
        "<strong>Three: listen with humility.</strong> “What got in the way?” Figure out whether the issue is skill, capacity, clarity, choice or something else. If it's a matter for a formal process, use that process.",
        "<strong>Four: establish the action.</strong> The next step, the owner, the support and the deadline. “The next report is due Thursday at noon. You'll flag a risk by Tuesday. I'll confirm your data access.”",
        "<strong>Five: follow through.</strong> Review whether it happened and whether it helped. A promise with no review date is too easy to forget.",
        "If the conversation gets defensive, repeat the fact and its impact, and ask what information is missing. Keep the standard in view without demanding agreement about motives.",
        "And take this question with you: What conversation have I delayed because I'm more concerned with being liked than being clear?"),
    after="<h3>The Truth-to-Action Conversation</h3><ol><li><strong>Fact</strong>: what you observed</li><li><strong>Impact</strong>: who or what it affected</li><li><strong>Listen</strong>: what got in the way?</li><li><strong>Action</strong>: owner, support, deadline</li><li><strong>Follow-through</strong>: when and how you'll check</li></ol>",
    check=[dict(q="Which is the best way to state the fact?",
                options=["“You don't take this seriously.”", "“People are saying you're difficult.”", "“In yesterday's meeting, you interrupted two colleagues before they finished.”", "“You always do this.”"],
                answer=2, right="Correct. Specific, observable, and free of labels.",
                wrong="Not quite. A fact is something specific you observed, not a motive or a rumor.")],
)))

LESSONS.append(dict(title="Your Turn: Plan Your Truth-to-Action Conversation", kind="activity", minutes=12, body=dict(
    summary="Prepare the conversation you've been putting off. Use initials or no name.",
    intro=P("Choose a real conversation you've been delaying. Keep it private: use initials or no name, and don't record confidential personnel details. Your answers are saved and printable."),
    fields=[
        dict(id="type", label="Which conversation is this?", choices=["Coaching", "Accountability", "A sensitive report (I'll use the proper process)"]),
        dict(id="fact", label="Fact: what I observed (no labels, no motives)"),
        dict(id="impact", label="Impact: who or what it affected"),
        dict(id="listen", label="Listen: what I need to hear before deciding"),
        dict(id="action", label="Action: owner, support and deadline"),
        dict(id="follow", label="Follow-through: when and how we'll check"),
        dict(id="mine", label="What I need to own as the leader"),
        dict(id="opening", label="My opening sentence"),
        dict(id="reflect", label="What conversation have I delayed because I'm more concerned with being liked than being clear?"),
    ],
)))

LESSONS.append(dict(title="Module 5 Quiz", kind="quiz", minutes=6, body=dict(
    summary="Eight questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="What did Dr. K learn from softening feedback too much?", options=["It preserved confusion, and the work stayed undone", "It works well with people who perform at a high level", "It keeps good people from leaving before they're ready", "It preserved dignity, and the work slowly improved"], answer=0,
             explain="Softened feedback left the person believing everything was fine. She'd confused being liked with being trusted."),
        dict(q="Why isn't “brutal honesty” courage?", options=["It takes too long to get to the real point", "It damages dignity and calls it transparency", "It only works on people who trust you already", "It leaves out the consequence the person faces"], answer=1,
             explain="If you have to destroy someone's dignity to prove you're telling the truth, you've missed the point."),
        dict(q="Which of these is NOT one of the three sentences a leader must be able to say?", options=["“I'm always right.”", "“I don't know.”", "“I need to make this right.”", "“I was wrong.”"], answer=0,
             explain="The three are: I was wrong. I don't know. I need to make this right."),
        dict(q="Expectations were clear, support was given, and a commitment was missed. Which conversation is this?", options=["Celebration", "Sensitive report", "Accountability", "Coaching"], answer=2,
             explain="That's accountability: name the measurable gap and agree on a reliable plan."),
        dict(q="What is the right first response to a report of possible misconduct?", options=["Look into it quietly yourself before you involve anyone else", "Thank them, document it and route it to the proper process", "Ask both people to sit down together and work through it", "Tell them you'll keep it between you until there's more proof"], answer=1,
             explain="A sensitive report needs a fair, formal process and protection against retaliation."),
        dict(q="In the Truth-to-Action Conversation, what comes right after stating the fact?", options=["The deadline", "The consequence", "The apology", "The impact"], answer=3,
             explain="Fact, impact, listen, action, follow-through."),
        dict(q="What does “negotiate the action, not the truth” mean?", options=["Let the facts stay open until both of you can agree on them", "Leave out the facts that upset people and focus on next steps", "Hold the facts and standard firm, and work out the plan together", "Let the employee set the standard, since they'll carry the work"], answer=2,
             explain="The truth stays; the plan, support and timing are what you work out together."),
        dict(q="When is a difficult conversation complete?", options=["When it's been written up and HR has a copy of it on file", "When both people leave the room feeling relieved and respected", "When you've finally said the hard thing you've been putting off", "When there's an action, an owner and a review date, and you follow up"], answer=3,
             explain="Naming is the first act of courage. Follow-through is the next."),
    ],
)))

LESSONS.append(dict(title="Module 5 Close: This Week's Assignment", kind="video", minutes=2, body=dict(
    summary="What to remember, and your assignment for this week.",
    transcript=P(
        "You've finished Module 5. Well done.",
        "Remember: warmth can't replace a standard, and harshness isn't honesty. Choose the right conversation. And make sure the truth travels all the way to action.",
        "Your assignment this week: have the conversation you've been putting off, using the Truth-to-Action steps. Then put the follow-up date on your calendar.",
        "In the next module, we turn from telling the truth to asking better questions: coaching your people, and letting them teach you.",
        "I'll see you there. Cut the CRAP. Keep the care. Do the work."),
    after="<h3>This week</h3><p>Have the conversation you've been delaying, using the five Truth-to-Action steps. Put the follow-up on your calendar.</p>",
)))
