"""90-Day Program, Module 1: Start, Your Baseline."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P, assessment_fields
from common import reuse
POS = 1
OBJECTIVES = ["Understand how the 90 days, the full course and the Toolkit fit together",
              "Record a baseline: your own snapshot and your team's CRAP Audit",
              "Go first: name your own contribution before asking anything of the team"]
LESSONS = []

LESSONS.append(dict(title="Welcome to the 90-Day Transformation Program", kind="video", minutes=4, is_preview=True, body=dict(
    summary="Ninety days, one honest cut at a time, measured from a real baseline.",
    transcript=P(
        "Hi, I'm Dr. Karen Hamilton. Welcome to the 90-Day Transformation Program.",
        "Most leadership training ends on an inspiring Friday. Then Monday comes, and nothing changes. This program is built for Monday.",
        "Here's how it works. You start with a baseline: your own CRAP snapshot, and a CRAP Audit with your team. In the first thirty days, you identify and test one cut. In the next thirty, you check whether it holds without your constant attention. And by Day 90, you decide to adopt, revise or reverse it, and you run the audit again so you can see what actually changed.",
        "Alongside the program, you have the full course, <em>The Art of Leading with Clarity</em>, and the Executive Leadership Toolkit. The course teaches the eight tools. The Toolkit gives you the audit, the facilitator guide and the scripts. This guide keeps you on track.",
        "The point isn't a one-time cleanup. It's a culture where leaders keep asking whether the work is clear, fair, necessary and useful. Let's begin."),
    after="<h3>What's included</h3><ul><li><strong>This Program Guide</strong>: baseline, Day 30, Day 60 and Day 90 checkpoints</li><li><strong>The Art of Leading with Clarity</strong>: the full 8-module course (in your dashboard)</li><li><strong>The Executive Leadership Toolkit</strong> and <strong>Digital Companion Workbook</strong>: in My downloads</li></ul><h3>Suggested rhythm</h3><table><thead><tr><th>Weeks</th><th>Program guide</th><th>Course</th></tr></thead><tbody><tr><td>1 to 2</td><td>Baseline and team audit</td><td>Modules 1 to 2</td></tr><tr><td>3 to 4</td><td>Day 30 report</td><td>Modules 3 to 4</td></tr><tr><td>5 to 8</td><td>Day 60 check</td><td>Modules 5 to 6</td></tr><tr><td>9 to 13</td><td>Day 90 decision and repeat audit</td><td>Modules 7 to 8</td></tr></tbody></table>",
)))

LESSONS.append(dict(title="Your Personal CRAP Snapshot: Day 0", kind="activity", minutes=8, body=dict(
    summary="Your own view of the team today. You'll retake it on Day 90.",
    intro=P("Think about your team over the last 60 to 90 days. <strong>1</strong> = rarely or never observed, <strong>5</strong> = consistently observed. Choose <strong>N/O</strong> if you can't judge."),
    assessment="baseline", fields=assessment_fields(),
)))

LESSONS.append(dict(title="How to Run the Team CRAP Audit", kind="reading", minutes=8, body=dict(
    summary="From the Executive Leadership Toolkit: running the audit safely, and the 60-minute session.",
    html=P("This audit isn't a personality test, a label for employees, or a weapon for performance reviews. It's a practical conversation about how the team operates. <strong>You take it too.</strong>",
           "Choose one team or workstream and a common review period, usually the last 60 to 90 days. Each person scores the twelve statements privately. Collect scores anonymously wherever possible, especially where trust is low. A facilitator from outside the reporting line can help. Discuss patterns, never who gave which score.",
           "For each letter, average the three statements, leaving out N/O. Always record the number of responses and the range, not just the average. And one rule overrides the math: a single serious concern about ethics, safety, money or retaliation goes promptly to the proper channel, whatever the average. Never use a group audit to investigate a particular complaint.")
         + "<h3>The 60-minute session</h3><table><thead><tr><th>Minutes</th><th>Focus</th></tr></thead><tbody><tr><td>0 to 10</td><td>Purpose, and one habit of your own you'll change</td></tr><tr><td>10 to 20</td><td>Private scoring</td></tr><tr><td>20 to 30</td><td>Find the pattern</td></tr><tr><td>30 to 40</td><td>Protect the essentials</td></tr><tr><td>40 to 50</td><td>Choose one cut, an owner and a measure</td></tr><tr><td>50 to 60</td><td>Commit and close</td></tr></tbody></table><p class=\"muted\">The full audit, facilitator guide and scoring sheet are in the Executive Leadership Toolkit under My downloads.</p>",
)))

LESSONS.append(dict(title="Go First", kind="activity", minutes=8, body=dict(
    summary="Name your own contribution before you ask the team for theirs.",
    intro=P("Before presenting the audit, you'll say aloud: <strong>“Here is one thing I have done that made your work harder. Here is what I am changing, and here is when you can hold me to it.”</strong> Prepare it here."),
    fields=[
        dict(id="thing", label="One thing I've done that made the team's work harder"),
        dict(id="impact", label="Its impact (without confidential details)"),
        dict(id="change", label="What I'm changing"),
        dict(id="when", label="When they can hold me to it"),
        dict(id="ask", label="The question I'll ask them: “What am I missing? What should I stop doing?”"),
    ],
)))

LESSONS.append(dict(title="Record Your Team Baseline", kind="activity", minutes=12, body=dict(
    summary="Enter the team's audit results. This is the baseline you'll compare at Day 90.",
    intro=P("After the team session, record the anonymous results here. Patterns only, never names."),
    fields=[
        dict(id="team", label="Team or workstream, and number of responses"),
        dict(id="dates", label="Review period and session date"),
        dict(id="c", label="C: Complacency, average and range"),
        dict(id="r", label="R: Red Tape, average and range"),
        dict(id="a", label="A: Assumptions, average and range"),
        dict(id="p", label="P: Politics, average and range"),
        dict(id="pattern", label="The pattern the team saw"),
        dict(id="essentials", label="Safeguards any change must keep"),
        dict(id="escalated", label="Did any serious concern need escalating? (Yes/No only, no details)", choices=["No", "Yes, routed to the proper channel"]),
    ],
)))
