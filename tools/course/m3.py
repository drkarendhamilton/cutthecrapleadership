"""Module 3: Cut Assumptions."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build import P
POS = 3
OBJECTIVES = ["Separate what you observed from the story you built around it",
              "Replace labels about people with fair, open questions",
              "Use the Assumption Check before a decision that affects someone's opportunity"]
LESSONS = []

LESSONS.append(dict(title="Module 3 Opening: Acting on What You Never Checked", kind="video", minutes=2, body=dict(
    summary="What an assumption really costs, from someone who has been on the receiving end.",
    transcript=P(
        "I was the youngest person in the room, and I could watch them do the math.",
        "I'd been asked to present a plan, a real one, in an area I knew cold. A few sentences in, a couple of the executives stopped looking at me. Then they turned and asked for the opinion of someone else in the room, someone with no background in what we were discussing, but who looked more like their idea of a person who should be talking.",
        "My feelings were hurt, yes. But what really got me was this: the whole room was losing time and insight, and I was the only one who seemed to notice. Every minute someone spent deciding I couldn't was a minute the actual work sat waiting.",
        "That's what an assumption costs. It's not just insulting. It's inefficient.",
        "An assumption is a conclusion accepted before the evidence has been checked. Experience can give you good instincts. But instincts should stay testable, especially when your decision affects someone's opportunity, assignment or reputation.",
        "In this module, you'll learn to separate what you saw from the story you built, to trade labels for questions, and to use your third tool: the Assumption Check."),
    after="<h3>By the end of this module, you will be able to</h3><ol><li>Separate what you observed from the story you built around it.</li><li>Replace labels about people with fair, open questions.</li><li>Use the Assumption Check before a decision that affects someone's opportunity.</li></ol>",
)))

LESSONS.append(dict(title="Lesson 3.1: How Do You Know?", kind="video", minutes=3, body=dict(
    summary="The one question that stops an assumption cold, learned from guiding more than a hundred doctoral candidates.",
    transcript=P(
        "I learned to cut this habit in the most demanding classroom I know: chairing doctoral candidates, more than a hundred of them, all the way to the finish line.",
        "Every one of them had to break the same habit before they could succeed. They'd come to me wanting to decide what the data meant before they'd collected it. They wanted to write the conclusion first and go find evidence to dress it up.",
        "My whole job was to keep asking one question. Not “What do you think?” but <strong>“How do you know?”</strong> Where is the evidence? What did you actually check? What would have to be true for you to be wrong, and did you look?",
        "The candidates who learned to answer that honestly finished and became formidable. You cannot out-clever reality.",
        "Leaders need that question just as much as researchers do. Not to embarrass people. To learn. Check the record. Ask the person concerned. Look for another explanation. And write down what changes your conclusion.",
        "Here's why it matters so much for leaders: you have the power to make an assumption permanent. A casual comment that someone is “not ready” can become a missed assignment, a lost promotion, a reputation that follows them into rooms they never enter. If the evidence is thin, the consequences shouldn't be heavy.",
        "And this applies to the assumptions that flatter us too. Confidence can sound like certainty even when a fact is missing. A caring leader isn't the one who never makes a wrong read. It's the one who catches it before a person pays the price."),
    after="<h3>Observation or story?</h3><table><thead><tr><th>Observation (checkable)</th><th>Story (needs inquiry)</th></tr></thead><tbody><tr><td>She missed two deadlines.</td><td>She doesn't care.</td></tr><tr><td>He questioned the rollout.</td><td>He's resistant because of his age.</td></tr><tr><td>He speaks rarely in meetings.</td><td>He's disengaged.</td></tr></tbody></table><blockquote>If the evidence is thin, the consequences should not be heavy.</blockquote>",
    check=[dict(q="Which of these is an observation, not a story?",
                options=["“She doesn't care about this project.”", "“He's resistant because he's older.”", "“She missed the last two deadlines.”", "“He isn't leadership material.”"],
                answer=2, right="Right. A missed deadline can be checked against the record. The others assign a motive.",
                wrong="Not quite. Look for the statement you could verify without guessing what's in someone's head.")],
)))

LESSONS.append(dict(title="Lesson 3.2: The Labels We Inherit", kind="video", minutes=3, body=dict(
    summary="Generations, late starters and “difficult” people: when a label does the work a conversation should do.",
    transcript=P(
        "Let me name the assumption costing organizations the most right now, because it's so common people don't even notice it. Generations.",
        "Somewhere it became acceptable to write off entire age groups with one lazy word. The young ones are entitled and distracted. The older ones are dinosaurs coasting to retirement. I've spent years studying how generations actually behave at work, and both reads are wrong, and expensive.",
        "The young employee you filed under “entitled” is very often someone desperate to do meaningful work, quietly frustrated that you keep handing them tasks and withholding purpose. The older employee you filed under “resistant” has usually watched your bold new idea fail twice already and is trying, clumsily, to save you from a third time. You lose both the moment you reach for the label instead of the person.",
        "The same assumption trails anyone who arrives “late.” Some of the best students I ever served were adults coming back to finish a degree they'd put off for years. The system treated them as behind. The opposite was true. They brought experience the twenty-two-year-olds didn't have. Talent doesn't run on your schedule.",
        "Here's what these situations have in common. The leader supplies a motive before asking a question. And once a motive is assigned, every behavior starts to look like proof.",
        "So trade labels for descriptions. “Difficult” becomes “raised two objections about the deadline.” “Not a team player” becomes “declined an extra shift after finishing the scheduled work.” That doesn't excuse poor performance. It gives you something real to look into.",
        "And try a better sentence: “What specifically worries you?” is better leadership than “People your age hate change.” An idea deserves examination. A person deserves dignity."),
    after="<h3>Trade the label for a description</h3><table><thead><tr><th>Label</th><th>Description you can check</th></tr></thead><tbody><tr><td>Difficult</td><td>Raised two objections about the deadline</td></tr><tr><td>Not a team player</td><td>Declined an extra shift after completing the scheduled work</td></tr><tr><td>Uncommitted</td><td>Leaves exactly on time (has any deadline actually been missed?)</td></tr></tbody></table>",
    check=[dict(q="An experienced employee questions a new digital tool. What's the best first response?",
                options=["“People your age always resist change.”", "“What specifically worries you?”", "Leave them out of the rollout", "Ask a younger employee to take over"],
                answer=1, right="Exactly. They may have spotted a real risk, need training, or be mistaken. You won't know until you ask.",
                wrong="Not quite. The answer that tests the concern instead of assigning a motive is the strongest.")],
)))

LESSONS.append(dict(title="From the Book: When a Label Becomes a Decision", kind="reading", minutes=2, body=dict(
    summary="A short reading from Chapter 3 of Cut the CRAP Leadership (pages 31 to 38).",
    html=P("A supervisor describes an employee as “difficult.” In the next meeting, the label becomes the explanation for every delay. Nobody asks what the employee actually said, what expectation was written down, or whether the work was properly resourced. Soon the person is left out of an assignment, and that exclusion is offered as proof they weren't ready. This is how an untested interpretation turns into an organizational fact.",
           "Then check the explanations you prefer. Do you believe resistance reflects attitude because it would be inconvenient to discover a flaw in your plan? Are you calling someone inexperienced because they speak differently from you? Have you confused confidence with capability, or quietness with agreement?",
           "Imagine a team member who rarely speaks in meetings but sends thoughtful written recommendations afterward. A leader might say, “I need you to be more engaged.” A better opening: <strong>“I've noticed you share most of your ideas after our meetings. I want to understand how we can make room for your thinking while still making decisions together. What would help?”</strong> The issue is still real. The assumption is gone.",
           "Changing your mind after new evidence isn't weakness. But don't stop at a private change of opinion. If your first judgment affected someone's assignment, reputation or opportunity, correct the record wherever your conclusion traveled. An apology that leaves the damage in place is not accountability.")
         + "<h3>The assumption interview</h3><ol><li>What am I assuming?</li><li>What have I actually seen?</li><li>What would change my mind?</li><li>Have I asked the person?</li><li>Am I applying the same standard to everyone?</li></ol><p class=\"muted\">Go deeper: Chapter 3, “Cut Assumptions,” in <em>Cut the CRAP Leadership</em>.</p>",
)))

LESSONS.append(dict(title="Workplace Scenario: The Quiet Employee", kind="scenario", minutes=4, body=dict(
    summary="Practice the decision. Choose what you would do, and see what happens next.",
    setup=P("You're choosing who will lead a new project. A colleague says, “Don't pick Jordan. Jordan never speaks up in meetings. Clearly not engaged.”",
            "Jordan has been on your team for two years. You realize you don't actually know much about Jordan's work beyond those meetings."),
    steps=[
        dict(q="What do you do first?", options=[
            dict(text="Take your colleague's word for it and pick someone else.", ok=False,
                 feedback="That turns one person's interpretation into a decision about someone's opportunity. The label is now doing the work a conversation should do."),
            dict(text="Separate what's been observed from the story: check Jordan's actual work, then talk with Jordan.", ok=True,
                 feedback="Right. “Rarely speaks in meetings” is an observation. “Not engaged” is a story. Check the evidence first."),
            dict(text="Ask the whole team what they think of Jordan.", ok=False,
                 feedback="That spreads the label further and invites gossip. Go to the record and to Jordan.")]),
        dict(q="Jordan's written recommendations turn out to be some of the best on the team. How do you open the conversation?", options=[
            dict(text="“I need you to be more engaged in meetings.”", ok=False,
                 feedback="It still assumes disengagement. Jordan will likely leave feeling accused despite contributing."),
            dict(text="“I've noticed your best ideas come in writing after our meetings. What would help you bring that thinking into the room?”", ok=True,
                 feedback="Strong. You named a real observation, removed the assumption, and invited Jordan to help design a fair expectation."),
            dict(text="Say nothing and just give Jordan the project.", ok=False,
                 feedback="Generous, but you've skipped the conversation that would make Jordan, and the meetings, better.")]),
        dict(q="Jordan says meetings move too fast and materials arrive late. What now?", options=[
            dict(text="Send materials a day ahead and add a quiet minute for written ideas, then review in a month how contributions and outcomes look.", ok=True,
                 feedback="Exactly. You fixed the system the assumption was hiding, and set a date to check the result."),
            dict(text="“Everyone else manages. You'll need to adjust.”", ok=False,
                 feedback="Maybe, but you'd be keeping a meeting design that may be costing you other quiet contributors too.")]),
    ],
    close="<p><strong>The lesson:</strong> cut the label, do the fact-check, and let the decision survive daylight.</p>",
)))

LESSONS.append(dict(title="Lesson 3.3: Your Tool, the Assumption Check", kind="video", minutes=2, body=dict(
    summary="Four steps to test a belief before it becomes a decision.",
    transcript=P(
        "Your tool for this module is the Assumption Check.",
        "<strong>Step one.</strong> Write the assumption in ordinary words. For example: “I believe this person is resisting the change.”",
        "<strong>Step two.</strong> Under it, write only what you directly observed. If you catch yourself using words like lazy, jealous, difficult or entitled, circle them. They're interpretations, not measurements.",
        "<strong>Step three.</strong> Ask two questions that don't accuse: “What has been hardest about this change?” and “What am I missing about the work from your position?” Then ask for a concrete example.",
        "<strong>Step four.</strong> Before you decide, name at least one other reasonable explanation. Decide what evidence would tell the explanations apart, gather it fairly, and tell the person what comes next.",
        "If a manager pushes back with “I know this person; I know what they meant,” separate familiarity from proof. Ask what observable evidence would justify the decision.",
        "Then make it count. Keep a simple record of the first concern, the evidence you gathered, and whether your decision changed. The point isn't to prove every assumption wrong. It's to make the decision fairer and more accurate.",
        "And take this question with you: Whose behavior have I already explained in my mind without first asking them?"),
    after="<h3>The Assumption Check at a glance</h3><ol><li>Write the assumption plainly.</li><li>List only what you observed. Circle the labels.</li><li>Ask: “What has been hardest?” and “What am I missing?”</li><li>Name another explanation, gather fair evidence, then decide.</li></ol>",
    check=[dict(q="In the Assumption Check, what do you do with words like “lazy” or “difficult”?",
                options=["Use them in the performance review", "Circle them, because they're interpretations, not measurements", "Replace them with stronger words", "Share them with HR right away"],
                answer=1, right="Correct. Labels are interpretations. Circle them and look for what you actually observed.",
                wrong="Not quite. Those words describe your interpretation, not something you can measure.")],
)))

LESSONS.append(dict(title="Your Turn: The Assumption Check", kind="activity", minutes=12, body=dict(
    summary="Test one belief you're holding about a person or situation at work. Use initials or no name at all.",
    intro=P("Choose a real situation where you've formed a view about someone. Keep it private: use initials or no name. Your answers are saved here, and you can print them."),
    fields=[
        dict(id="assumption", label="My assumption, in plain words"),
        dict(id="observed", label="What I directly observed"),
        dict(id="heard", label="What I heard from others"),
        dict(id="interpret", label="What I'm interpreting (circle the labels)"),
        dict(id="alternative", label="At least one other reasonable explanation"),
        dict(id="evidence", label="What evidence would tell the explanations apart?"),
        dict(id="question", label="The fair, open question I'll ask"),
        dict(id="decision", label="What I'll decide, and what I'll do if the evidence changes my mind"),
        dict(id="reflect", label="Whose behavior have I already explained in my mind without first asking them?"),
    ],
)))

LESSONS.append(dict(title="Module 3 Quiz", kind="quiz", minutes=6, body=dict(
    summary="Eight questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="What is an assumption, as defined in this module?", options=["An educated guess that experience has proven right", "A concern someone has but is afraid to raise", "A rule the team follows without writing it down", "A conclusion accepted before the evidence is checked"], answer=3,
             explain="An assumption is a conclusion accepted before the relevant evidence has been checked."),
        dict(q="Why does Dr. K say being underestimated is inefficient, not just insulting?", options=["It makes talented people quit before they ever get started", "Time spent deciding someone can't is time the work sits waiting", "It creates more meetings to talk about who should do the work", "It forces the leader to do the work alone in the end"], answer=1,
             explain="Every minute spent deciding someone couldn't was a minute the actual work sat waiting."),
        dict(q="What question did Dr. K ask her doctoral candidates over and over?", options=["Who agrees with you?", "When will you finish?", "How do you know?", "What do you think?"], answer=2,
             explain="“How do you know?” stops an assumption cold and keeps the work honest."),
        dict(q="Which is a fair way to rewrite the label “difficult”?", options=["Has a hard time being a team player", "Raised two objections about the deadline", "Brings a challenging personality to work", "Isn't the best fit for our culture"], answer=1,
             explain="A description you can check replaces a label you can't."),
        dict(q="What happens once a leader assigns a motive before asking a question?", options=["Every behavior starts to look like proof", "The person starts to explain themselves", "The real reason comes out a lot faster", "The team sees the leader as decisive"], answer=0,
             explain="Once a motive is assigned, every behavior begins to look like proof."),
        dict(q="If your evidence about a person is thin, the consequences should be:", options=["The same as if the evidence were strong", "Decided by the people who know them", "Light, until the evidence is stronger", "Heavy, so that no one is put at risk"], answer=2,
             explain="If the evidence is thin, the consequences should not be heavy."),
        dict(q="In the Assumption Check, what must you do before deciding?", options=["Write your conclusion in the person's file", "Wait ninety days to see if it happens again", "Get your own manager to agree with your view", "Name at least one other reasonable explanation"], answer=3,
             explain="Identify an alternative explanation and the evidence that would tell them apart."),
        dict(q="You realize your first judgment affected someone's assignment unfairly. What should you do?", options=["Correct the record wherever it traveled and tell the person", "Apologize in private and leave the decision the way it is", "Wait for them to bring it up so you don't embarrass them", "Change your opinion quietly and treat them better from now on"], answer=0,
             explain="An apology that leaves the damage in place is not accountability. Correct the record."),
    ],
)))

LESSONS.append(dict(title="Module 3 Close: This Week's Assignment", kind="video", minutes=2, body=dict(
    summary="What to remember, and your assignment for this week.",
    transcript=P(
        "You've finished Module 3. Well done.",
        "Here's what I want you to remember. An assumption isn't just unfair; it's expensive. Ask “How do you know?” Trade labels for descriptions. And when you get it wrong, correct the record, not just your opinion.",
        "Your assignment this week: run one Assumption Check before a decision that affects someone. Then have the conversation.",
        "In the next module, we cut politics: what happens when relationships and appearances start to outrank fairness.",
        "I'll see you there. Cut the CRAP. Keep the care. Do the work."),
    after="<h3>This week</h3><p>Run one Assumption Check before a decision that affects someone, then have the conversation.</p>",
)))
