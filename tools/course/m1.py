"""Module 1: Cut Complacency."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build import P, assessment_fields
POS = 1
OBJECTIVES = ["Recognize the signs of complacency on your team", "Ask for current evidence while respecting past effort", "Run a Coasting Audit and decide to keep and improve, repair, or review for redesign"]
lessons = []

lessons.append(dict(title="Welcome to the Course", kind="video", minutes=4, is_preview=True, body=dict(
    summary="Leadership as subtraction: what this course is, how it works, and the one thing to bring with you.",
    transcript=P(
        "Hi, I'm Dr. Karen Hamilton. Welcome to <em>Cut the CRAP Leadership: The Art of Leading with Clarity</em>.",
        "I'm glad you're here, and I want to start with something you already know. Monday morning is the real test of leadership. You can leave a great workshop inspired, walk into the same meeting, and hear the same excuses. Nothing changes, unless the leader changes what happens next.",
        "Too often, when something isn't working, we add something. Another committee. Another approval. Another slogan. Some of those are necessary. But a lot of the time, the most responsible thing a leader can do is take something away.",
        "That's what this course is about. Leadership as subtraction.",
        "In the first four modules, we'll cut the four things that quietly slow every team down: complacency, red tape, assumptions and politics. C. R. A. P. Yes, that's the joke. And it's also the point.",
        "In the last four, we'll fill that space with something better: saying the real thing, coaching your people and learning from them, guarding the standard, and putting down the work that isn't yours to carry.",
        "This isn't theory. I've spent more than twenty years leading in universities, government, nonprofits and businesses I helped build. I'll share what worked, and I'll tell you about the times I got it wrong, because those taught me the most.",
        "Every module gives you one tool you can use with your team that same week. You'll check your understanding as you go, and when you finish all eight modules, you'll earn your certificate.",
        "Here's my one request. Don't just watch. Pick one real situation on your team (one meeting, one process, one person you've been meaning to talk to) and bring it with you through this course.",
        "Cut the CRAP. Keep the care. Do the work. Let's begin."),
    after="<h3>How this course works</h3><ul><li><strong>Eight modules.</strong> Each has short videos, a reading, a workplace scenario, a practical tool and a quiz.</li><li><strong>Check yourself.</strong> Quick questions inside the lessons help you see what stuck. They don't count toward your grade.</li><li><strong>Module quizzes.</strong> You need 80% to pass each one. You can retake a quiz as many times as you need.</li><li><strong>Your certificate.</strong> Finish every lesson and pass all eight quizzes to earn your certificate of completion.</li></ul>",
)))

lessons.append(dict(title="Module 1 Opening: Coasting on Last Year's Win", kind="video", minutes=2, body=dict(
    summary="What complacency is, and what you'll be able to do by the end of this module.",
    transcript=P(
        "I've sat in a lot of meetings where people could tell me everything a program <em>used</em> to accomplish. Its reputation. Its history. The people who built it.",
        "Then I'd ask, “What is it delivering today?” and the room would go quiet.",
        "That's complacency. And it's tricky, because it doesn't look like failure. It looks like stability. It looks like a steady hand. In a culture that values calm, it can even look like good leadership.",
        "But here's how I define it: complacency is decline that hasn't shown up on the report yet. By the time it does, you've already lost the year it took to get there.",
        "In this module, you'll learn to spot it, to ask about it without insulting the people who built the work, and to make a real decision about what to keep, fix or let go. And you'll leave with your first tool: the Coasting Audit."),
    after="<h3>By the end of this module, you will be able to</h3><ol><li>Recognize the signs of complacency on your team.</li><li>Ask for current evidence while respecting past effort.</li><li>Run a Coasting Audit and decide to keep and improve, repair, or review for redesign.</li></ol>",
)))

lessons.append(dict(title="Lesson 1.1: What Complacency Really Looks Like", kind="video", minutes=3, body=dict(
    summary="Why “we're doing fine” may be the most dangerous sentence in your organization, and three signs to listen for.",
    transcript=P(
        "Let's start with a hard truth. Complacency rarely looks like a problem.",
        "It looks like stability. A steady hand. A team that isn't making noise. And because it looks calm, it can feel like good leadership.",
        "But complacency is decline that hasn't shown up on the report yet. By the time it shows up, you've already lost the year it took to get there.",
        "The most dangerous words in any organization are “we're doing fine.” Not because they're false, but because they're usually true right up until they're not.",
        "I learned this most clearly when I helped build programs from the ground up. There was no reputation to lean on and no glory days to point to. The work had to be built today. That kind of assignment cures you of complacency quickly. You define the purpose, find the right people, put the right standards in place, and keep testing whether your decisions are actually helping the people you serve.",
        "That taught me to value urgency. Not panic, and not reckless speed, but the discipline of doing what matters before the opportunity passes.",
        "Most of you can't burn the building down and start over, and you shouldn't. But you can borrow that feeling. You can lead your comfortable, “we're doing fine” team as if the cushion underneath it is thinner than everyone believes. Because it is.",
        "So listen for the signs. When the best stories about your team are all in the past tense. When you're measuring how busy people are instead of what changed for the people you serve. When the same problems keep coming back because no one wants to challenge how things are done."),
    after="<h3>Three signs of complacency</h3><ol><li><strong>The best stories are told in the past tense.</strong></li><li><strong>Busy is measured instead of results.</strong> Activity stands in for what actually changed for the people you serve.</li><li><strong>Problems repeat</strong> because no one wants to challenge the current approach.</li></ol><blockquote>Urgency is not panic. It is doing what matters before the opportunity passes.</blockquote>",
    check=[dict(q="Which of these is the clearest sign of complacency?",
                options=["A team that is busy every day", "A program described mostly by what it used to accomplish", "A leader who asks for current results", "A new process that is still being tested"],
                answer=1, right="Right. When a program is described by its history instead of its current results, comfort may be replacing honest review.",
                wrong="Not quite. Look for the answer where yesterday's success is standing in for today's evidence.")],
)))

lessons.append(dict(title="Lesson 1.2: When Yesterday's Reputation Meets Today's Results", kind="video", minutes=4, body=dict(
    summary="How to honor what people built and still ask what it delivers today, plus the time Dr. K waited too long.",
    transcript=P(
        "A hard question is not a personal insult. It only becomes personal when we confuse the work with our worth.",
        "Here's a meeting you may recognize. A long-running program still fills the agenda with stories about who it served years ago. A manager asks for more funding. Someone asks about current demand, and the room goes quiet.",
        "No one is being dishonest. The team has simply learned to use institutional memory in place of current evidence. And the leader has a choice: praise the history and approve the request, or honor the history and ask for a new plan.",
        "I recommend the second. Say it this way: “I respect what this program has meant to our people and our mission. That history deserves recognition. But we cannot make next year's investment based only on yesterday's success. Show me what is working now, what is not, and what you recommend we change.”",
        "That sentence protects dignity without protecting a failing decision.",
        "Now, I have to tell you about a time I didn't do this fast enough. I once worked with a highly accomplished senior colleague. Impressive credentials. Years of experience. When this person spoke, people listened, and so did I. But the day-to-day work told a different story. Responsibilities were being pushed onto other people. There were polished explanations for why important tasks hadn't moved. The past achievements were real. So was the present performance problem. And I let the first keep me from dealing with the second.",
        "I waited too long. Meanwhile, committed colleagues were carrying work they shouldn't have had to carry, and the team was learning an ugly lesson: that some people could rely on reputation while others had to produce. Every time I accepted another explanation without a clear expectation or follow-up, I helped that pattern continue.",
        "Here's what I learned. It's not disrespectful to tell an accomplished person that today's responsibilities still matter. It's unkind to let everyone around them quietly pay the price while you avoid the conversation.",
        "When everything feels urgent, try a priority board. One column for what must be protected. One for what must move. One for what can pause. One for what must stop. Give every item an owner, a next step and a review date.",
        "Then add a fifth column: “What people are carrying.” It's not a performance measure. It's a reminder that pressure lands on human beings. Performance without care will eventually undermine itself."),
    after="<h3>The sentence to borrow</h3><blockquote>“I respect what this program has meant to our people and our mission. That history deserves recognition. But we cannot make next year's investment based only on yesterday's success. Show me what is working now, what is not, and what you recommend we change.”</blockquote><h3>The priority board</h3><table><thead><tr><th>Protect</th><th>Move</th><th>Pause</th><th>Stop</th><th>What people are carrying</th></tr></thead><tbody><tr><td>Must be safeguarded</td><td>Must move now: owner, next step, review date</td><td>Can wait without harm</td><td>Should end</td><td>The human load. Not a metric.</td></tr></tbody></table>",
    check=[dict(q="A respected program leader keeps pointing to past success when you ask about current delays. What is the best next step?",
                options=["Approve the request out of respect for their history", "Question their commitment in front of the team", "Recognize their past contribution, then ask for current evidence and a plan", "Wait until the numbers get worse before saying anything"],
                answer=2, right="Exactly. Honor the history, then ask what is working now, what is not, and what they recommend.",
                wrong="Not quite. The goal is to protect dignity and the standard at the same time, without delay.")],
)))

lessons.append(dict(title="Workplace Scenario: The Program Everyone Loves", kind="scenario", minutes=5, body=dict(
    summary="Practice the conversation. Choose what you would say, and see what happens next.",
    setup=P("You lead a department. Its oldest program was started twelve years ago by a well-loved colleague who still runs it. It has a great reputation, but over the last two years enrollment has dropped by a third, and fewer participants finish.",
            "At the budget meeting, the program director asks for a 10% increase “to get back to where we were.” Everyone in the room is watching you."),
    steps=[
        dict(q="What do you say first?", options=[
            dict(text="“Of course. This program built our reputation. Approved.”", ok=False,
                 feedback="This protects the relationship today, but it uses yesterday's success to make next year's decision. The team learns that history outranks evidence."),
            dict(text="“I respect what this program has meant to us. Before we decide, show me what's working now, what isn't, and what you recommend we change.”", ok=True,
                 feedback="Strong. You honored the history and asked for current evidence in the same breath. Dignity and the standard are both intact."),
            dict(text="“Honestly, the numbers say this program is past its prime.”", ok=False,
                 feedback="It may be true, but saying it this way in public turns a question about the work into a judgment about the person. Expect defensiveness, not a plan.")]),
        dict(q="The director looks hurt: “After twelve years, you're questioning my program?” What now?", options=[
            dict(text="Back off: “You're right, let's not get into it today.”", ok=False,
                 feedback="Avoiding the conversation feels kind, but others quietly pay the price. The decline continues, and the next conversation will be harder."),
            dict(text="Acknowledge the years of effort, then ask: “What result would assure you this still works? Let's agree on a fair way to check.”", ok=True,
                 feedback="Exactly the move from the Coasting Audit. You separated the dignity of the person from the performance of the program, and invited them to define the evidence."),
            dict(text="“This isn't personal. The budget is tight.”", ok=False,
                 feedback="Shifting to the budget avoids the real issue. The question isn't money; it's whether the program still delivers what it promises.")]),
        dict(q="You agree to review it together. How do you close the meeting?", options=[
            dict(text="“Great discussion. Let's keep an eye on it.”", ok=False,
                 feedback="A meeting that ends with agreement that a problem exists, and no owner for the next step, has turned accountability into another meeting."),
            dict(text="“Maria owns the review. She'll bring enrollment, completion and participant feedback by March 15. We'll decide then: keep and improve, repair, or redesign.”", ok=True,
                 feedback="That's a finished audit sentence: an owner, evidence, a date and a decision. Well done.")]),
    ],
    close="<p><strong>The lesson:</strong> you can honor what people built without promising to preserve it forever. Caring leadership does not confuse compassion with avoidance.</p>",
)))

lessons.append(dict(title="Lesson 1.3: Your Tool, the Coasting Audit", kind="video", minutes=3, body=dict(
    summary="The four-step tool you'll use with your team this week.",
    transcript=P(
        "Now let's put this to work. Your tool for this module is the Coasting Audit.",
        "<strong>Step one.</strong> Choose one program, habit or service whose reputation may be stronger than its current results.",
        "<strong>Step two.</strong> Write down why the team is proud of it. Then write down what a participant, customer, employee or student actually experiences today.",
        "<strong>Step three.</strong> Ask three questions. Is it doing what we promised? What evidence would convince someone who wasn't in the room? And would we design it the same way if we started tomorrow?",
        "<strong>Step four.</strong> Classify what you found. <em>Keep and improve</em> if the results are still strong. <em>Repair</em> if there's a real gap with an owner and a realistic fix. <em>Review for redesign</em> if the model itself no longer meets the need.",
        "One caution: never use these labels to skip the people, contracts or finances that a real decision needs to consider.",
        "Someone may hear this audit as an insult. When that happens, acknowledge their years of effort first. Then return to the evidence and ask, “What result would assure you that this still works?” Agree on a fair way to check, rather than arguing about loyalty.",
        "Before your meeting ends, complete this sentence: “We will keep, improve or retire ___ because ___. ___ owns the next step by ___. We will review it on ___.” If your team can't finish that sentence, you haven't finished the audit.",
        "Then make it count. Record today's starting point, who owns it, and the date you'll check the change. And if one measure improves while another group quietly pays the cost, the audit isn't finished.",
        "Before you move on, sit with one question: What have I stopped questioning because I personally helped build it?"),
    after="<h3>The Coasting Audit at a glance</h3><ol><li>Choose one program, habit or service.</li><li>Why we're proud of it / what people experience today.</li><li>Is it doing what we promised? What evidence would convince someone who wasn't in the room? Would we design it the same way tomorrow?</li><li>Keep and improve · Repair · Review for redesign.</li></ol>",
    check=[dict(q="Your Coasting Audit shows a real gap in a program, and someone on the team is ready to own a realistic fix. How should you classify it?",
                options=["Keep and improve", "Repair", "Review for redesign", "Retire it immediately"], answer=1,
                right="Correct. A real gap with an owner and a realistic fix is a repair.",
                wrong="Not quite. Redesign is for when the model itself no longer meets the need, and keep-and-improve is for strong results.")],
)))

lessons.append(dict(title="Your Turn: Run a Coasting Audit", kind="activity", minutes=15, body=dict(
    summary="Use the tool on a real program, habit or service on your team. Your answers are saved here, and you can print them.",
    intro=P("Pick one real thing your team does. Be honest. Your answers are private to you."),
    fields=[
        dict(id="what", label="The program, habit or service, and its original purpose"),
        dict(id="proud", label="Why the team is proud of it"),
        dict(id="today", label="What people actually experience today"),
        dict(id="promise", label="Is it doing what we promised? What's the evidence?"),
        dict(id="convince", label="What evidence would convince someone who wasn't in the room?"),
        dict(id="tomorrow", label="Would we design it the same way if we started tomorrow? Why or why not?"),
        dict(id="label", label="My classification", choices=["Keep and improve", "Repair", "Review for redesign"]),
        dict(id="sentence", label="We will keep, improve or retire ___ because ___. ___ owns the next step by ___. We will review it on ___."),
        dict(id="reflect", label="What have I stopped questioning because I personally helped build it?"),
    ],
)))

lessons.append(dict(title="Module 1 Quiz", kind="quiz", minutes=6, body=dict(
    summary="Eight questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="According to this module, what is complacency?", options=["Decline that hasn't shown up on the report yet", "A shortage of talent that no one wants to admit", "Moving too fast on a plan no one has tested", "A team that argues more than it delivers"], answer=0,
             explain="Complacency looks like stability, but it is decline that hasn't shown up on the report yet."),
        dict(q="Why are the words “we're doing fine” so dangerous?", options=["They're usually a lie told to protect someone", "They insult the people who built the work", "They're usually true, right up until they're not", "They tell the team it's allowed to slow down"], answer=2,
             explain="The danger is that they are usually true, until suddenly they aren't, and by then a year is lost."),
        dict(q="Which is NOT one of the three signs of complacency?", options=["People ask for current evidence", "Busy is measured instead of results", "The best stories are told in the past tense", "Repeated problems go unchallenged"], answer=0,
             explain="Asking for current evidence is the cure, not a sign."),
        dict(q="A long-time manager asks for more funding based on the program's history. What should the leader do?", options=["Approve it now, because the program has earned that trust", "Deny it, because past results should never count", "Put it to a team vote so no one feels singled out", "Honor the history and ask for current evidence and a plan"], answer=3,
             explain="Honor the history, then ask what is working now, what is not, and what they recommend."),
        dict(q="In Dr. K's story about the accomplished colleague, what was her mistake?", options=["She promoted the person before they were ready for the role", "She let past achievements keep her from addressing present performance", "She confronted the person in front of the team instead of privately", "She shared what the person told her in confidence with others"], answer=1,
             explain="She respected the person's history and waited too long, while others carried work they shouldn't have."),
        dict(q="On a priority board, what is the “What people are carrying” column for?", options=["To track hours so the workload can be measured", "To list the tasks that are ready to be delegated", "To remind leaders that pressure lands on human beings", "To rank employees by how much work they can handle"], answer=2,
             explain="It isn't a metric. It reminds leaders that performance without care undermines itself."),
        dict(q="Your Coasting Audit shows the model itself no longer meets the need. Which label fits?", options=["Protect as it is", "Review for redesign", "Repair the process", "Keep and improve"], answer=1,
             explain="Review for redesign is for when the model itself no longer meets the need."),
        dict(q="When is a Coasting Audit finished?", options=["When everyone in the room agrees on which problem matters the most", "When the scores are in and the results are shared with leadership", "When the program that scored the lowest has been cancelled for good", "When the keep, improve or retire sentence has an owner and a review date"], answer=3,
             explain="If your team can't finish that sentence, with an owner and a review date, you haven't finished the audit."),
    ],
)))

lessons.append(dict(title="Module 1 Close: This Week's Assignment", kind="video", minutes=2, body=dict(
    summary="What to remember, and your assignment for this week.",
    transcript=P(
        "You've finished Module 1. Well done.",
        "Here's what I want you to remember. Complacency doesn't look like failure; it looks like “we're doing fine.” You can honor what people built and still ask what it's delivering today. Recognition and accountability belong in the same conversation.",
        "Now, your assignment. This week, run one Coasting Audit with your team. Pick one program, habit or service. Look at the evidence. Then finish the sentence (keep, improve or retire) with an owner and a review date.",
        "In the next module, we cut red tape. It asks whether the very process you trust might be slowing the people you serve.",
        "I'll see you there. Cut the CRAP. Keep the care. Do the work."),
    after="<h3>This week</h3><p>Run one Coasting Audit with your team. Finish the sentence with an owner and a review date.</p>",
)))


lessons.insert(1, dict(title="Before You Begin: Your CRAP Self-Assessment", kind="activity", minutes=8, body=dict(
    summary="Twelve statements about how your team works today. You'll take it again at the end of the course to see what changed.",
    intro=P("Think about the last 60 to 90 days. Score each statement for your team or area: <strong>1</strong> = rarely or never observed, <strong>5</strong> = consistently observed. Higher scores mean more obstruction. Choose <strong>N/O</strong> if you haven't seen enough to judge.",
            "Rate behaviors and systems, not personalities. Your answers are private to you."),
    assessment="baseline",
    fields=assessment_fields(),
)))

lessons.insert([i for i, L in enumerate(lessons) if L["kind"] == "scenario"][0], dict(title="From the Book: When a Successful Season Becomes a Shield", kind="reading", minutes=2, body=dict(
    summary="A short reading from Chapter 1 of Cut the CRAP Leadership (pages 12 to 21).",
    html=P("One of the easiest traps for an accomplished leader is using an old win to answer a new problem. The organization may have earned its reputation honestly. The founder may have built something extraordinary. None of that answers the question in front of us: <strong>are we still serving people as well as we should today?</strong>",
           "A leader can appreciate the past without letting it become a shield against the present. Gratitude for someone's contribution and accountability for today's responsibilities are not opposites. They belong in the same conversation.",
           "During the COVID-19 pandemic, Dr. K was serving as acting vice president of academic affairs. She could have treated the word <em>acting</em> as permission to wait for someone else to make the hard calls. She didn't. \u201cThe assignment was temporary; the obligation to lead was not.\u201d",
           "That season taught her a decision rule she still uses: <strong>name what must be protected, identify who can act, assign a deadline, and return to the people affected with an honest result.</strong>",
           "Your team should be able to answer three questions without asking you to interpret your last speech: What matters most this week? What belongs to me? Where do I go when something changes? If those answers are unclear, your leadership has work to do.")
         + "<h3>A five-minute reality check</h3><ul><li>What are we proud of that we haven't measured in a year?</li><li>Which result would a newcomer question first?</li><li>What would we stop if we were starting today?</li></ul><p class=\"muted\">Go deeper: Chapter 1, \u201cCut Complacency,\u201d in <em>Cut the CRAP Leadership</em>.</p>",
)))

LESSONS = lessons
