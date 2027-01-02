"""Essentials Module 2: The Four Cuts."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
POS = 2
OBJECTIVES = ["Recognize complacency, red tape, assumptions and politics in everyday work",
              "Ask the one question that exposes each obstruction",
              "Know what you never cut: standards, fairness and compassion"]
LESSONS = []

def cut(title, summary, paras, question, look, check, minutes=2):
    return dict(title=title, kind="video", minutes=minutes, body=dict(summary=summary, transcript=P(*paras),
        after=f"<h3>Look for</h3><p>{look}</p><h3>Ask</h3><blockquote>{question}</blockquote>", check=[check]))

LESSONS.append(cut("Cut 1: Complacency", "When comfort replaces an honest look at results.", [
    "Complacency is the most comfortable of the four, which is why it's so hard to spot.",
    "It sounds like: “We're doing fine.” “That's how we've always done it.” “It worked before.”",
    "Here's the trap. A successful season can quietly become a permanent standard. The program everyone loves keeps running because it used to work, and nobody checks whether it still does.",
    "Cutting complacency doesn't mean dismissing what people built. You can honor the effort and still ask for today's evidence. Respect the past, and review the present.",
    "Listen for three signs: problems that keep repeating because nobody wants to challenge the current approach, results nobody can clearly describe, and more celebrating of past wins than reviewing of current outcomes."],
    "“What are we protecting simply because it used to work?”",
    "Delayed improvements, recurring complaints, outdated services, missed milestones.",
    dict(q="A program has run for ten years and everyone loves it, but nobody can say what it achieved last year. What's the best first step?",
         options=["Cancel it", "Leave it alone because people love it", "Honor the history and ask for current evidence of what it delivers", "Double its budget"],
         answer=2, right="Right. Respect the past, and review the present.", wrong="Not quite. Neither dismissing nor protecting it blindly is fair. Ask for current evidence.")))

LESSONS.append(cut("Cut 2: Red Tape", "Steps that use energy without adding needed protection.", [
    "Not every process is sacred, and not every process is stupid. Red tape is the step that costs time without protecting anyone.",
    "It looks like the same information entered three times, an approval nobody can explain, or a decision that waits days for a signature from someone who never reads it.",
    "But here's the caution: some steps protect people, money, safety, privacy or the law. Those are safeguards, not stumbling blocks. Cutting a safeguard isn't leadership; it's risk.",
    "So before you cut, ask what the step protects. If nobody can say, find out who owns it. If it protects something real, keep the protection and look for a simpler way to provide it.",
    "And when you challenge a rule, start by respecting its purpose: “I want to keep what this protects. Can we find a faster way to do it?”"],
    "“What does this step protect?”",
    "Repeated handoffs, duplicate entry, unclear ownership, avoidable waiting. Keep legal, safety, financial and ethical safeguards.",
    dict(q="Your team wants to drop an approval step on purchases over $10,000. What do you ask first?",
         options=["Who's annoyed by it?", "What does this step protect, and who owns it?", "How fast can we remove it?", "Did another team remove theirs?"],
         answer=1, right="Exactly. Know what a step protects before you cut it.", wrong="Not quite. Some steps are safeguards. Find out what it protects first.")))

LESSONS.append(cut("Cut 3: Assumptions", "When guesses about people or work go unchecked.", [
    "An assumption is a guess that's been promoted to a fact without anyone checking.",
    "I've been on the receiving end. I was underestimated because I was young, judged before the work had been fairly considered. That experience taught me how expensive an unchecked story can be.",
    "Assumptions show up as labels: “She's not a team player.” “That generation doesn't want to work.” “Customers won't use that.” The label does the work that a conversation should have done.",
    "The fix is one question: <strong>“How do we know?”</strong> Separate what you actually observed from the story you built around it. Then go get the missing perspective before you decide.",
    "Titles, age, tenure and first impressions are not evidence. They're shortcuts."],
    "“What belief are we acting on that no one has verified?”",
    "Misunderstood needs, repeated rework, overlooked talent, preventable conflict.",
    dict(q="A manager says, “Jordan isn't leadership material.” What's the best response?",
         options=["Agree, the manager knows best", "Ask what was observed, and whether Jordan's perspective has been heard", "Promote Jordan to prove the manager wrong", "Ignore it"],
         answer=1, right="Right. Separate what was observed from the story, and check the missing perspective.", wrong="Not quite. Ask “How do we know?” before a label becomes a decision.")))

LESSONS.append(cut("Cut 4: Politics", "When relationships, image or access outrank fairness.", [
    "Politics doesn't begin or end with an election. It shows up wherever influence starts to outrank judgment.",
    "It looks like people staying quiet because they fear the reaction, decisions that depend on who you know, and bad news that gets softened or delayed before it reaches anyone who can act on it.",
    "Here's the test I use: <strong>a fair decision is one you can explain before you know who benefits.</strong> Write the criteria first. Apply them the same way to the well-connected person and the newcomer.",
    "Healthy loyalty tells the truth. Unhealthy loyalty protects the appearance of harmony.",
    "Cutting politics doesn't mean ignoring relationships. It means relationships never get to replace integrity."],
    "“Can people tell the truth here without being punished for it?”",
    "Inconsistent exceptions, unexplained decisions, silence in meetings, selective information.",
    dict(q="Which describes a fair decision?",
         options=["One the most senior person supports", "One you can explain before you know who benefits", "One that keeps everyone happy", "One made quickly"],
         answer=1, right="Correct. Write the criteria first and apply them the same way to everyone.", wrong="Not quite. Fairness means the criteria come before you know who benefits.")))

LESSONS.append(dict(title="What You Never Cut", kind="video", minutes=2, body=dict(
    summary="Standards, fairness and compassion aren't the CRAP. They're the reasons we lead.",
    transcript=P(
        "Before you pick up the scissors, let's be clear about what's off-limits.",
        "Never cut standards. Never cut fairness. Never cut compassion. Those aren't the CRAP. They're the reasons we lead.",
        "The same goes for safeguards that protect people, money, safety, privacy and fair treatment. Cutting red tape doesn't mean cutting the control that keeps a payment honest or a complaint confidential.",
        "And never cut people's dignity. You can address the behavior, protect the person, take the necessary action, and stay accountable for the result, all at once.",
        "If a cut would make someone less safe, less fairly treated or less able to raise a concern, it isn't a cut. It's a new problem."),
    after="<table><thead><tr><th>Cut</th><th>Never cut</th></tr></thead><tbody><tr><td>The delay that protects no one</td><td>Legal, safety, financial and ethical safeguards</td></tr><tr><td>The story you mistook for evidence</td><td>Fair treatment and due process</td></tr><tr><td>The silence that lets a problem grow</td><td>Confidential, safe ways to raise concerns</td></tr><tr><td>The habit that coasts on last year</td><td>Respect for the people who built it</td></tr></tbody></table>",
)))

LESSONS.append(dict(title="Workplace Scenario: Which Cut Is It?", kind="scenario", minutes=4, body=dict(
    summary="Three quick situations. Name the obstruction, and choose the best response.",
    setup=P("You're a new department head. In your first two weeks, three things land on your desk."),
    steps=[
        dict(q="Every client fills out the same intake information on three separate forms. Nobody knows why. Which cut is this, and what do you do?", options=[
            dict(text="Red tape. Find out what each form protects, keep anything required, and combine the rest.", ok=True,
                 feedback="Right. Know what a step protects, then simplify without losing the safeguard."),
            dict(text="Red tape. Throw out two of the forms today.", ok=False,
                 feedback="Right obstruction, risky response. One of those forms may protect privacy or meet a legal requirement.")]),
        dict(q="A supervisor tells you, “Don't bother asking the night shift. They never have useful ideas.”", options=[
            dict(text="Assumptions. Ask how they know, and go hear from the night shift yourself.", ok=True,
                 feedback="Exactly. The label is doing the work a conversation should do."),
            dict(text="Politics. Report the supervisor.", ok=False,
                 feedback="This is an unchecked assumption, not a conduct report. Start by checking the evidence.")]),
        dict(q="Your team's annual event costs more every year. Attendance has dropped for three years, but “everyone loves it.”", options=[
            dict(text="Complacency. Honor what it was, ask for current evidence, and decide whether to keep and improve, repair, or redesign it.", ok=True,
                 feedback="That's it. Respect the past, review the present."),
            dict(text="Complacency. Cancel it immediately.", ok=False,
                 feedback="Cancelling without evidence or conversation is its own kind of assumption. Review first.")]),
    ],
    close="<p><strong>The lesson:</strong> naming the obstruction is the first step. The response still has to protect safeguards, fairness and dignity.</p>",
)))

LESSONS.append(dict(title="Module 2 Quiz", kind="quiz", minutes=4, body=dict(
    summary="Five questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="“We've always done it this way” is most often a sign of:", options=["Assumptions", "Red tape", "Complacency", "Politics"], answer=2,
             explain="Complacency coasts on what used to work."),
        dict(q="Before cutting a process step, what should you ask?", options=["Who complained about this step?", "How old is this step by now?", "What does this step protect?", "Could we drop this step today?"], answer=2,
             explain="Some steps are safeguards. Keep the protection; simplify the path."),
        dict(q="Which question exposes an assumption?", options=["Who benefits?", "Who owns this?", "What did it cost?", "How do we know?"], answer=3,
             explain="Separate what was observed from the story built around it."),
        dict(q="A fair decision is one you can explain:", options=["To the people who agree with you", "After everyone has accepted it", "Before you know who benefits", "Once the results have come in"], answer=2,
             explain="Write the criteria first, and apply them the same way to everyone."),
        dict(q="Which should you never cut?", options=["Standards, fairness and compassion", "Habits that have been here for years", "Approvals that no one can explain", "Forms that ask for the same facts"], answer=0,
             explain="Those aren't the CRAP. They're the reasons we lead."),
    ],
)))
