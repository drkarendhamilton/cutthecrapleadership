"""Module 4: Cut Politics."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build import P
POS = 4
OBJECTIVES = ["Recognize when relationships, access or appearances are outranking fairness",
              "Make decisions you can explain before you know who benefits",
              "Use the Influence and Integrity Check, including the swap test"]
LESSONS = []

LESSONS.append(dict(title="Module 4 Opening: When Influence Outranks Integrity", kind="video", minutes=2, body=dict(
    summary="Politics doesn't begin or end with an election. It shows up wherever influence starts to outrank judgment.",
    transcript=P(
        "I've worked in government, higher education, nonprofits and civic leadership. And here's what all of it taught me: politics doesn't begin or end with an election.",
        "It shows up anywhere relationships, access or influence start to outrank sound judgment. You see it in the questions people ask before a decision, and in the questions they suddenly stop asking once someone they know is involved.",
        "People talk passionately about fairness when they're seeking an opportunity. The harder test comes afterward, when a decision affects a friend, a colleague, or someone who helped open a door.",
        "A seat at the table is not a reward for loyalty. A leadership position is not a favor to hand out. Positions of trust belong to the mission and the people it serves.",
        "In this module, you'll learn to spot politics in ordinary decisions, to set criteria before you know who benefits, and to use your fourth tool: the Influence and Integrity Check."),
    after="<h3>By the end of this module, you will be able to</h3><ol><li>Recognize when relationships, access or appearances are outranking fairness.</li><li>Make decisions you can explain before you know who benefits.</li><li>Use the Influence and Integrity Check, including the swap test.</li></ol>",
)))

LESSONS.append(dict(title="Lesson 4.1: When Loyalty Becomes Silence", kind="video", minutes=3, body=dict(
    summary="Healthy loyalty tells the truth. Unhealthy loyalty protects the appearance of harmony.",
    transcript=P(
        "Long before I wrote this book, I wrote about organizational silence in my doctoral work. It troubled me then, and it still does.",
        "People can become so committed to protecting a leader, a relationship or an institution's reputation that they stop saying what the institution needs to hear. And the language sounds noble: loyalty, unity, professionalism, teamwork.",
        "So let's separate two kinds of loyalty. Healthy loyalty tells the truth because the mission and the people matter. Unhealthy loyalty demands that the appearance of harmony be protected even when something needs attention.",
        "Picture an organization that celebrates openness in public but rewards only agreeable reports in private. A manager notices that promised services keep running late. In one meeting, she's told the timing isn't right. In the next, she's told to be “a team player.” Her next report has fewer details. The delays continue. And then leadership proudly announces that complaints are down. The numbers improved only because the reporting pathway failed.",
        "That's why politics is not a harmless personality issue. It distorts the information decision-makers need.",
        "And silence is a decision too. There were seasons when the easiest thing would have been to smile through the meeting and stop asking uncomfortable questions. I know that temptation. But my job was to stay professional, speak to what I could establish, make the needed report, and follow through."),
    after="<h3>Two kinds of loyalty</h3><table><thead><tr><th>Healthy loyalty</th><th>Unhealthy loyalty</th></tr></thead><tbody><tr><td>Tells the truth because the mission and the people matter</td><td>Protects the appearance of harmony even when something needs attention</td></tr><tr><td>Raises a concern respectfully and through the right channel</td><td>Teaches people to calculate the personal cost of honesty</td></tr></tbody></table><blockquote>When the message matters, the messenger should not become the target.</blockquote>",
    check=[dict(q="Complaints dropped after a manager was told to be “a team player.” What's the most likely explanation?",
                options=["Service got better", "The reporting pathway stopped working", "Customers got used to delays", "The manager was wrong all along"],
                answer=1, right="Right. The numbers improved only because people stopped reporting. That's politics distorting information.",
                wrong="Not quite. Ask what happened to the people who were raising the concern.")],
)))

LESSONS.append(dict(title="Lesson 4.2: A Fair Decision Is One You Can Explain Before You Know Who Benefits", kind="video", minutes=3, body=dict(
    summary="Write the criteria first, and handle concerns with care and due process.",
    transcript=P(
        "Here's a useful standard for promotions, contracts, appointments and any opportunity you control: <strong>write the criteria before the preferred candidate appears.</strong> If you can't describe what qualifies someone without naming the person, you may not have a defensible process.",
        "Relationships aren't automatically corrupt. People build trust through years of work. But trust should never replace fair selection, a conflict review, or documented reasons.",
        "Imagine two employees up for a development opportunity. One has personal access to a senior leader. The other has stronger documented performance in the skills the role requires. A leader who wants to avoid controversy hands out the assignment quietly and hopes no one asks. A leader who wants to build trust names the skills that matter, asks for comparable evidence, handles any conflict, documents the decision, and explains the process. The second approach may still disappoint someone. It's far easier to defend.",
        "The same discipline applies when someone brings you a serious concern: unwelcome conduct, a conflict of interest, money that may have been mishandled. None of these should become gossip or a popularity contest. None should be dismissed because the people involved are influential. And none should be declared proven without a fair review.",
        "You can say it plainly: “I take this concern seriously. I won't speculate or take sides. We'll follow the process, protect the people involved, and decide based on evidence.” That's not a weak answer. It's the answer of a leader who knows care and due process belong in the same room.",
        "Titles don't grant exemptions. Friendships don't erase boundaries. And a worthy mission doesn't justify mishandling entrusted resources."),
    after="<h3>The words to use when a concern is raised</h3><blockquote>“I take this concern seriously. I won't speculate or take sides. We'll follow the process, protect the people involved, and make a decision based on evidence.”</blockquote><h3>Before any discretionary decision</h3><ul><li>Write the criteria before names come up.</li><li>Disclose relationships that could affect the decision.</li><li>Decide who should step out, and who decides.</li><li>Document the reasons. Explain the process fairly.</li></ul>",
    check=[dict(q="When should you write the criteria for a promotion or opportunity?",
                options=["After you've picked your preferred candidate", "Before the preferred candidate appears", "Only if someone complains", "Never; trust your judgment"],
                answer=1, right="Exactly. Criteria written first make the decision explainable no matter who benefits.",
                wrong="Not quite. If the criteria come after the candidate, the candidate is shaping the criteria.")],
)))

LESSONS.append(dict(title="From the Book: When Someone Challenges Your Decision", kind="reading", minutes=2, body=dict(
    summary="A short reading from Chapter 4 of Cut the CRAP Leadership (pages 39 to 49).",
    html=P("You make a decision, explain it to the team, and someone asks a question you didn't expect. The room changes. A few people watch your face instead of your answer. Suddenly you have a choice between protecting the decision and protecting your reputation. They aren't always the same thing.",
           "A leader driven by politics treats the question as a threat: “We've already decided,” or “You should have brought this to me privately.” Used automatically, those responses teach the team that speaking up is dangerous.",
           "Instead, separate the challenge into three possibilities. <strong>The person may be missing information</strong>: explain the criteria and constraints in ordinary language, and if confidentiality limits what you can say, say so honestly. <strong>The person may have facts you missed</strong>: thank them, name what you'll verify, and set a real deadline. <strong>The person may genuinely disagree</strong>: acknowledge it without surrendering responsibility.",
           "“I understand why you prefer the other approach. We considered it. I'm accountable for the final decision, and this is what we're proceeding with. If implementation shows the risk you identified, we'll review the evidence and correct course.”",
           "Don't praise openness in public and then quietly exclude the person from future decisions. People judge the climate for honesty by what happens after someone speaks.")
         + "<h3>Keep a clean record</h3><p>Write down the date, the concern, the standard that applies, who is authorized to respond, the next step and any follow-up promised. Separate what you saw yourself from what others reported. Don't embellish, and don't leave out inconvenient facts.</p><p class=\"muted\">Go deeper: Chapter 4, “Cut Politics,” in <em>Cut the CRAP Leadership</em>.</p>",
)))

LESSONS.append(dict(title="Workplace Scenario: The Well-Connected Candidate", kind="scenario", minutes=4, body=dict(
    summary="Practice the decision. Choose what you would do, and see what happens next.",
    setup=P("A high-visibility project lead role opens on your team. Two people want it. Sam golfs with your boss and is well liked by senior leaders. Priya has the strongest documented results in exactly the skills the project needs.",
            "Your boss stops by: “Sam would be a great fit, don't you think?”"),
    steps=[
        dict(q="What do you do first?", options=[
            dict(text="“Absolutely.” Give Sam the role to keep the peace.", ok=False,
                 feedback="That lets access decide instead of qualifications. The team will notice long before anyone says it aloud."),
            dict(text="Write down the skills the role requires, before comparing candidates.", ok=True,
                 feedback="Right. Criteria first makes the decision explainable no matter who benefits."),
            dict(text="Tell your boss, “That would be favoritism.”", ok=False,
                 feedback="It may feel honest, but it's an accusation, not a process. Bring the conversation back to criteria instead.")]),
        dict(q="Your boss is close friends with Sam. How do you handle that?", options=[
            dict(text="Ignore it; everyone knows everyone here.", ok=False,
                 feedback="Unmanaged conflicts are how politics hides in plain sight."),
            dict(text="Ask that the relationship be disclosed, and that your boss not control the final call.", ok=True,
                 feedback="Exactly. Disclosure and recusal protect Sam, Priya, your boss and the decision itself."),
            dict(text="Quietly tell Priya what's going on.", ok=False,
                 feedback="That spreads information informally and builds a side channel. Use the proper process instead.")]),
        dict(q="Priya gets the role on documented criteria. Sam asks why. What do you say?", options=[
            dict(text="“We used published criteria: these three skills and these results. Here's what would strengthen your case next time.”", ok=True,
                 feedback="That's a decision that can survive daylight, with a path forward for Sam."),
            dict(text="“It was a tough call; it could have gone either way.”", ok=False,
                 feedback="Vague answers invite suspicion. People accept a clear standard more readily than a shrug."),
            dict(text="“You'll have to ask HR.”", ok=False,
                 feedback="You made the decision. Own the explanation.")]),
    ],
    close="<p><strong>The lesson:</strong> keep the process fair, keep the care, then do the work. A decision you couldn't explain if the names were reversed is not a decision you should make.</p>",
)))

LESSONS.append(dict(title="Lesson 4.3: Your Tool, the Influence and Integrity Check", kind="video", minutes=2, body=dict(
    summary="A private decision card and the swap test.",
    transcript=P(
        "Your tool for this module is the Influence and Integrity Check.",
        "<strong>Step one.</strong> For a sensitive decision, make a private, factual decision card. What decision is required? Who has the authority? What policy or obligation applies? What facts are verified? What's still disputed?",
        "<strong>Step two.</strong> Take the swap test. If the same facts involved a different person (less connected, more connected, or someone you personally disliked) would the standard or the process change? If it would, stop and review.",
        "<strong>Step three.</strong> Document the legitimate reasons for the decision and the proper next step.",
        "<strong>Step four.</strong> Send serious ethical or legal concerns to the authorized professionals or channels. Not to rumor networks. Not to informal punishment.",
        "If someone calls the fairness check “political,” bring the conversation back to the documented criteria and ask whether the decision would still make sense if the names and relationships were different.",
        "Then make it count. Watch for decisions that need off-record exceptions, repeated explanations or quiet appeals to influence. Use the same criteria next time, and check whether people understand how to raise concerns fairly."),
    after="<h3>The decision card</h3><table><tbody><tr><td><strong>Decision required</strong></td><td></td></tr><tr><td><strong>Who has authority</strong></td><td></td></tr><tr><td><strong>Policy or obligation</strong></td><td></td></tr><tr><td><strong>Verified facts</strong></td><td></td></tr><tr><td><strong>Still disputed</strong></td><td></td></tr></tbody></table><blockquote>The swap test: would the standard change if the names were different?</blockquote>",
    check=[dict(q="What does the swap test ask?",
                options=["Whether you could swap the decision-maker", "Whether the standard would change if a different person were involved", "Whether you could trade one candidate for another", "Whether the deadline could move"],
                answer=1, right="Correct. If the standard would change for someone less connected, more connected or disliked, stop and review.",
                wrong="Not quite. The swap test replaces the people, not the process, and checks whether your standard holds.")],
)))

LESSONS.append(dict(title="Your Turn: The Influence and Integrity Check", kind="activity", minutes=12, body=dict(
    summary="Use the decision card and the swap test on one real decision.",
    intro=P("Choose a decision you're facing that involves people, money or opportunity. Don't record confidential personnel details or allegations here. Your answers are saved and printable."),
    fields=[
        dict(id="decision", label="The decision required"),
        dict(id="authority", label="Who has authority to make it"),
        dict(id="criteria", label="The criteria, written before considering names"),
        dict(id="facts", label="Verified facts"),
        dict(id="disputed", label="What remains disputed or unverified"),
        dict(id="conflicts", label="Relationships or conflicts to disclose, and who should step out"),
        dict(id="swap", label="The swap test: would the standard change if a different person were involved?", choices=["No, the standard holds", "Yes, I need to stop and review", "I'm not sure yet"]),
        dict(id="record", label="How the reasons will be documented and explained"),
        dict(id="reflect", label="Is there a decision I've been avoiding because of who it would affect?"),
    ],
)))

LESSONS.append(dict(title="Module 4 Quiz", kind="quiz", minutes=6, body=dict(
    summary="Eight questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="According to this module, where does politics show up?", options=["Mostly in government, elections and publicly funded organizations", "Mostly at the executive level, where the big decisions are made", "Anywhere relationships, access or influence outrank sound judgment", "Anywhere people disagree strongly about what should happen next"], answer=2,
             explain="Politics shows up anywhere relationships, access or influence threaten to outrank sound judgment."),
        dict(q="What is healthy loyalty?", options=["Agreeing in public and saving the disagreement for private", "Telling the truth because the mission and the people matter", "Keeping concerns to yourself until you're asked about them", "Protecting the leader's image when people are watching closely"], answer=1,
             explain="Healthy loyalty tells the truth because the mission and the people matter."),
        dict(q="Complaints fell after people were told to be “team players.” What does that most likely show?", options=["A team that trusts its leaders", "Better hiring and training", "A real drop in problems", "A broken reporting pathway"], answer=3,
             explain="The numbers improved only because the reporting pathway failed."),
        dict(q="When should criteria for an opportunity be written?", options=["After the interviews, when you know the pool", "When someone asks why they weren't chosen", "Before the preferred candidate appears", "Once the team agrees on who should get it"], answer=2,
             explain="If you can't describe what qualifies someone without naming them, you may not have a defensible process."),
        dict(q="Someone reports unwelcome conduct by an influential colleague. What's the right first response?", options=["Take it seriously, follow the process and protect the people involved", "Bring it to the next team meeting so that everything is in the open", "Hold off until a second person reports the same thing about them", "Talk to both people yourself and decide quickly who is telling the truth"], answer=0,
             explain="Care and due process belong in the same room: protect people, prevent retaliation, route to the proper process."),
        dict(q="A team member challenges your decision with facts you didn't have. What should you do?", options=["Thank them, and explain that the decision has already been made", "Reverse the decision right away so the team knows you listened", "Ask them to bring it to you privately next time, not in the meeting", "Thank them, name what you'll verify, and set a deadline to review"], answer=3,
             explain="When new facts emerge, verify them on a real timeline and share the outcome."),
        dict(q="What is the swap test?", options=["Asking whether the standard would change for a different person", "Trading one approval for another so that both sides win", "Having two candidates try each other's roles for a week", "Rotating who makes the decision so no one holds it too long"], answer=0,
             explain="If the standard would change for someone less or more connected, stop and review."),
        dict(q="Where do serious ethical or legal concerns belong?", options=["With the whole team, so that nothing is hidden", "With authorized professionals and proper channels", "With trusted coworkers who can confirm the story", "With the leader, who can handle it informally"], answer=1,
             explain="Serious concerns go to authorized, impartial channels, not rumor or informal punishment."),
    ],
)))

LESSONS.append(dict(title="Module 4 Close: Halfway There", kind="video", minutes=2, body=dict(
    summary="You've finished Part One: the four cuts. What's next.",
    transcript=P(
        "You've finished Module 4, and with it, all four cuts: complacency, red tape, assumptions and politics. That's a big step. Well done.",
        "Here's what I want you to remember from this one. Write the criteria before you know who benefits. Take every concern seriously without declaring a verdict. And run the swap test: would your standard change if the names were different?",
        "Your assignment this week: use the Influence and Integrity Check on one real decision.",
        "Now that we've cleared the way, the second half of this course is about what you build in that space. Next up, Module 5: Say the Real Thing.",
        "I'll see you there. Cut the CRAP. Keep the care. Do the work."),
    after="<h3>This week</h3><p>Use the Influence and Integrity Check, including the swap test, on one real decision.</p>",
)))
