"""90-Day Program, Module 3: Days 31 to 60."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
POS = 3
OBJECTIVES = ["Check whether the change works without constant intervention",
              "Make sure managers apply the same expectation and people know where to raise concerns",
              "Adjust based on evidence, not on defending the original idea"]
LESSONS = [
 dict(title="Days 31 to 60: Make It Hold", kind="video", minutes=3, body=dict(
    summary="The next thirty days decide whether this becomes a standard or fades into another announcement.",
    transcript=P(
        "The first thirty days tested the cut. The next thirty decide whether it becomes a new standard, or fades into another announcement.",
        "So ask whether the process still works without constant executive intervention. Are managers applying the same expectation? Do people know where to raise a concern? Are outcomes improving for the people you serve?",
        "Then make the next adjustment based on evidence, not on a desire to defend your original idea.",
        "In the course this month, work through Modules 5 and 6: Say the Real Thing, and Ask, Then Let Them Teach You. You'll need both to make a change hold."),
    after="<h3>This month in the course</h3><p>Module 5, Say the Real Thing, and Module 6, Ask, Then Let Them Teach You.</p>")),
 dict(title="Day 60 Check", kind="activity", minutes=12, body=dict(
    summary="Does it hold without you?",
    intro=P("Answer with evidence where you can."),
    fields=[dict(id="without", label="Does the process work without my constant intervention?", choices=["Yes", "Mostly", "Not yet"]),
            dict(id="consistent", label="Are managers using the same expectation? Where not?"),
            dict(id="concerns", label="Do people know where to raise a concern? How do I know?"),
            dict(id="outcomes", label="Are outcomes improving for the people we serve? Measure vs. baseline"),
            dict(id="adjust", label="The next adjustment, based on evidence"),
            dict(id="handed", label="One thing I handed back to its owner this month")])),
 dict(title="A Second Cut (Optional)", kind="activity", minutes=10, body=dict(
    summary="If the first cut is holding, choose the next one.",
    intro=P("Only if the first cut is stable. One at a time."),
    fields=[dict(id="second", label="The next obstruction, and why"),
            dict(id="owner", label="Owner and baseline measure"),
            dict(id="protect", label="Safeguards to keep")])),
]
