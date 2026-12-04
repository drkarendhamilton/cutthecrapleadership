"""30-Day Challenge, Module 1: Before You Start."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1])); sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build import P, assessment_fields
POS = 1
OBJECTIVES = ["Choose one genuine obstruction and one measurable improvement",
              "Take a CRAP snapshot to compare at Day 30",
              "Set up an accountability partner and check-in rhythm"]
LESSONS = [
 dict(title="Welcome to the 30-Day Challenge", kind="video", minutes=3, is_preview=True, body=dict(
    summary="One obstruction, one improvement, thirty short days.",
    transcript=P(
        "Hi, I'm Dr. Karen Hamilton. Welcome to the 30-Day Cut the Crap Leadership Challenge.",
        "A book isn't finished when you agree with it. It's finished when someone on your team experiences better leadership because you changed something. This challenge is how you make that happen.",
        "Here's how it works. You choose one genuine obstruction and one measurable improvement. Each day, you get one short, practical prompt. About ten minutes. At the end of each week, you record your action, the owner, and the review date.",
        "Week one, you find and frame the problem. Week two, you look closer. Week three, you make the cut. Week four, you prove it worked, or you correct it honestly.",
        "Your team should experience less friction, not more paperwork. And remember: cutting the crap never means cutting people down. We remove the obstruction, protect the essential standard, and treat people with dignity.",
        "Let's begin."),
    after="<h3>How the challenge works</h3><ul><li><strong>One</strong> genuine obstruction, <strong>one</strong> measurable improvement.</li><li><strong>One prompt a day</strong>, about ten minutes.</li><li><strong>A checkpoint each week</strong>: action, owner, review date.</li><li><strong>Day 30</strong>: an honest report, and your CRAP snapshot again.</li></ul><p class=\"muted\">Keep real personnel complaints, private records and unresolved allegations out of the challenge. Route those through the appropriate channels.</p>")),
 dict(title="Your CRAP Snapshot: Day 0", kind="activity", minutes=8, body=dict(
    summary="Twelve statements about how your team works today. You'll retake them on Day 30.",
    intro=P("Think about your team over the last 60 to 90 days. <strong>1</strong> = rarely or never observed, <strong>5</strong> = consistently observed. Higher scores mean more obstruction. Choose <strong>N/O</strong> if you can't judge."),
    assessment="baseline", fields=assessment_fields())),
 dict(title="Choose Your One Obstruction", kind="activity", minutes=10, body=dict(
    summary="Pick one thing that's real, yours, small enough to test, and measurable.",
    intro=P("A good choice is <strong>real</strong> (it costs people time, trust or opportunity now), <strong>yours</strong> (within your authority, or you know who can approve a change), <strong>small enough</strong> to test in 30 days, and <strong>measurable</strong> (you can count handoffs, days of waiting, repeat entries or missed decisions).",
            "Your highest letter from the snapshot is a good place to look."),
    fields=[dict(id="letter", label="Which of the four is it?", choices=["Complacency", "Red Tape", "Assumptions", "Politics"]),
            dict(id="obstruction", label="The obstruction, described as a step or a habit (not a person)"),
            dict(id="measure", label="How I'll measure it"),
            dict(id="partner", label="My accountability partner, and how often we'll check in"),
            dict(id="time", label="The ten minutes a day I'll protect for this")])),
]
