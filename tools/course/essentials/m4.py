"""Essentials Module 4: Choose Your First Cut."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
POS = 4
OBJECTIVES = ["Choose the smallest useful cut within your authority",
              "Pick a measure that tells the truth, not one that flatters the change",
              "Complete a team action plan with a 30- and 90-day follow-through"]
LESSONS = []

LESSONS.append(dict(title="Lesson 4.1: Choose the Smallest Useful Cut", kind="video", minutes=2, body=dict(
    summary="Don't try to do it all at once. Pick one.",
    transcript=P(
        "By now you've probably spotted more than one obstruction. Good. Now resist the urge to fix all of them.",
        "Trying to do everything at once is just a new kind of overwhelm. I want you clear, not buried under your own to-do list.",
        "So pick one. One cut this week. One rule you'll kill. One assumption you'll turn into a question. One thing you've been softening that you'll finally say plainly.",
        "The best first cut has four qualities. It's <strong>real</strong>: people would notice if it went away. It's <strong>within your authority</strong>, or the team's. It's <strong>safe</strong>: it keeps every safeguard that matters. And it's <strong>small enough to test</strong> in thirty days.",
        "Use your CRAP snapshot from Module 1. Your highest letter is a good place to look. But the right cut isn't always the biggest problem. It's the one you can actually move, prove and build on."),
    after="<h3>A good first cut is</h3><ul><li><strong>Real</strong>: people would notice the difference.</li><li><strong>Within your authority</strong>, or the team's.</li><li><strong>Safe</strong>: every needed safeguard stays.</li><li><strong>Testable</strong> in thirty days.</li></ul>",
    check=[dict(q="Which is the best first cut?",
                options=["Restructure the whole department", "Remove one duplicate form your team controls, keeping any required information", "Eliminate all approvals", "Change the company's values statement"],
                answer=1, right="Right. Real, within your authority, safe and testable.", wrong="Not quite. Start with something small enough to test and prove in thirty days.")],
)))

LESSONS.append(dict(title="Lesson 4.2: A Measure That Tells the Truth", kind="video", minutes=2, body=dict(
    summary="Choose the metric because it's honest, not because it makes the change look good.",
    transcript=P(
        "Every cut needs a way to know whether it worked. And the measure you choose says a lot about your integrity.",
        "Measure the things that actually matter: time returned, errors prevented, fairer access, clearer decisions, greater ownership, safer reporting, better service.",
        "Don't choose a metric because it makes the change look good. Choose it because it tells the truth.",
        "Record a baseline before you start: today's number and today's date. At thirty days, report what changed, who was affected, what the evidence shows, which safeguards stayed in place, and what still needs fixing. Admit any confusion the change created.",
        "At ninety days, decide whether to adopt, revise or reverse the change, and tell your team why. Then run the audit again with the same twelve statements.",
        "And one warning: if you finish with a folder of completed forms and no behavior changed, you've created new red tape in the name of cutting it."),
    after="<h3>Measures that tell the truth</h3><ul><li>Turnaround time, before and after</li><li>Errors or rework</li><li>Who gets access, and how fairly</li><li>Whether people know how to raise a concern</li><li>The same twelve audit statements, repeated at 90 days</li></ul>",
    check=[dict(q="You cut a duplicate approval. Which measure tells the truth?",
                options=["How many people said they liked it", "Average turnaround time before and after, plus any errors", "Number of meetings held about it", "Whether your boss noticed"],
                answer=1, right="Exactly. A real outcome, with a baseline, and a check for new problems.", wrong="Not quite. Choose a measure of the actual outcome, not of how the change looks.")],
)))

LESSONS.append(dict(title="Workplace Scenario: The Cut That Looked Good", kind="scenario", minutes=4, body=dict(
    summary="Practice the follow-through. Choose what you would do, and see what happens next.",
    setup=P("Your team removed a second sign-off on routine supply orders. Thirty days later, orders go out two days faster and the team is thrilled.",
            "But one person quietly mentions that two orders went to the wrong vendor this month."),
    steps=[
        dict(q="How do you report the 30-day result?", options=[
            dict(text="“Two days faster! Huge success.”", ok=False,
                 feedback="That reports the flattering number and hides the new risk. The measure has to tell the truth."),
            dict(text="“Orders are two days faster. We also had two vendor errors, so we need to look at what the second sign-off was catching.”", ok=True,
                 feedback="Right. Honest reporting includes what got worse.")]),
        dict(q="What's your next move?", options=[
            dict(text="Put the second sign-off back exactly as it was.", ok=False,
                 feedback="Possibly, but first find out what it actually protected. There may be a faster way to keep that protection."),
            dict(text="Find what the sign-off was protecting, add a simple vendor check, and keep measuring speed and errors.", ok=True,
                 feedback="That's it. Keep the protection, simplify the path, and keep measuring.")]),
        dict(q="At 90 days, errors are back to zero and orders are still faster. What do you do?", options=[
            dict(text="Adopt the change, tell the team why, and thank the person who spoke up about the errors.", ok=True,
                 feedback="Exactly. Recognize the people who protected the standard, then start the next audit."),
            dict(text="Quietly move on to the next project.", ok=False,
                 feedback="Close the loop. The team needs to see that honest reporting was heard and that the change is now the standard.")]),
    ],
    close="<p><strong>The lesson:</strong> a cut isn't finished when it's made. It's finished when you've proved it helped, kept the safeguards, and told the team the truth.</p>",
)))

LESSONS.append(dict(title="Your Turn: Your Team Action Plan", kind="activity", minutes=15, body=dict(
    summary="The action plan from the book. Your first cut, from evidence to a 90-day review.",
    intro=P("Use your CRAP snapshot from Module 1, or your team's audit results if you've run it. Record systems and patterns only, never names or accusations. Your plan is saved and prints as a single page."),
    fields=[
        dict(id="category", label="Highest-priority category", choices=["Complacency", "Red Tape", "Assumptions", "Politics"]),
        dict(id="team", label="Team or workstream"),
        dict(id="evidence", label="Evidence we can verify (not rumors or labels)"),
        dict(id="cut", label="One obstruction we will stop or redesign"),
        dict(id="protect", label="Safeguards and responsibilities we must keep"),
        dict(id="owner", label="Named action owner, and people consulted"),
        dict(id="baseline", label="Baseline measure and date"),
        dict(id="day30", label="30-day action and due date"),
        dict(id="day90", label="90-day outcome target and review date"),
        dict(id="feedback", label="How we'll invite feedback without retaliation"),
        dict(id="risks", label="Unintended consequences or new risks to watch"),
        dict(id="mine", label="The leader goes first: the one action I personally own"),
    ],
)))

LESSONS.append(dict(title="Module 4 Quiz", kind="quiz", minutes=4, body=dict(
    summary="Five questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="What's the best approach when you spot several obstructions?", options=["Pick one cut you can test and prove", "Fix them all while energy is high", "Wait until the new budget is set", "Start with the one that's hardest"], answer=0,
             explain="Trying to do it all at once is just a new kind of overwhelm."),
        dict(q="Which is NOT a quality of a good first cut?", options=["Is within your authority", "Removes a needed safeguard", "Solves a problem that's real", "Can be tested in thirty days"], answer=1,
             explain="A good cut keeps every safeguard that matters."),
        dict(q="How should you choose a measure?", options=["Pick one that tells the truth about the outcome", "Pick the one that's easiest for the team to collect", "Pick one that makes the change look successful", "Pick the one that leadership already likes to see"], answer=0,
             explain="Choose it because it tells the truth."),
        dict(q="What happens at 90 days?", options=["Write a report for the file and wait for the next audit", "Close the project out and move on to something different", "Hand the change to a committee that can keep watching it", "Adopt, revise or reverse the change, and tell the team why"], answer=3,
             explain="Decide based on evidence, explain why, and audit again."),
        dict(q="Finishing with a folder of completed forms and no changed behavior is:", options=["A good start that will pay off later on", "The documentation every change requires", "New red tape in the name of cutting it", "Proof that the team took the audit seriously"], answer=2,
             explain="Use what helps. Cut what doesn't."),
    ],
)))

LESSONS.append(dict(title="Course Evaluation", kind="activity", minutes=3, body=dict(
    summary="Two minutes of honest feedback helps Dr. K make the course better.",
    intro=P("Your answers go to Dr. Karen Hamilton. Be candid; she can take it."),
    evaluation=True,
    fields=[
        dict(id="overall", label="Overall, how would you rate this course?", choices=["5: Excellent", "4: Very good", "3: Good", "2: Fair", "1: Poor"]),
        dict(id="useful", label="The most useful thing you learned"),
        dict(id="improve", label="What would make the course better?"),
        dict(id="recommend", label="Would you recommend this course to another leader?", choices=["Yes, definitely", "Probably", "Not sure", "Probably not"]),
        dict(id="next", label="Interested in going deeper?", choices=["Yes, tell me about the full course", "Yes, tell me about workshops for my team", "Not right now"]),
        dict(id="quote", label="A sentence Dr. K may quote (optional)"),
        dict(id="permission", label="May we share your words?", choices=["Yes, with my name and title", "Yes, without my name", "No, please don't quote me"]),
        dict(id="name_title", label="Your name and title, if you'd like to be credited"),
    ],
)))

LESSONS.append(dict(title="Course Close: One Cut This Week", kind="video", minutes=2, body=dict(
    summary="Dr. K's closing words, what's next, and how to claim your certificate.",
    transcript=P(
        "You've finished <em>Cut the CRAP Essentials</em>. Well done.",
        "You've learned that leadership is often a subtraction problem. You can name the four obstructions: complacency, red tape, assumptions and politics. You know how to run the CRAP Audit with your team. And you have a plan for your first cut.",
        "Now the real test: Monday morning. Make one cut, this week. Make it responsibly. Then go back to the people affected and ask whether the work is actually better.",
        "If you want to go deeper, the full course, <em>The Art of Leading with Clarity</em>, takes you through all eight chapters of the book with a tool for each one.",
        "Your certificate is waiting. Claim it, share it, and then go do the work.",
        "Cut the CRAP. Keep the care. Do the work."),
    after="<h3>Claim your certificate</h3><p>Choose <strong>Your certificate</strong> at the bottom of the lesson list. Enter your name exactly as it should appear, then print it or save it as a PDF.</p>",
)))
