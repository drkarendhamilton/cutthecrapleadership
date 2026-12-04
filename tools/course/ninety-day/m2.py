"""90-Day Program, Modules 2 to 4: the checkpoints."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
POS = 2
OBJECTIVES = ["Turn the team's top pattern into one specific, safe cut",
              "Set a baseline measure that tells the truth",
              "Report honestly at Day 30"]
LESSONS = [
 dict(title="Days 1 to 30: Identify and Test", kind="video", minutes=3, body=dict(
    summary="Your first thirty days: one cut, one owner, one honest measure.",
    transcript=P(
        "The first thirty days help you identify and test a cut.",
        "Choose something specific, achievable and within the team's authority. Name an owner. Write down the baseline measure, today's number and today's date. And choose a measure because it tells the truth, not because it makes the change look good.",
        "Measure the things that matter: time returned, errors prevented, fairer access, clearer decisions, greater ownership, safer reporting, or better service.",
        "While you work, keep going in the course. Modules 1 through 4 cover the four cuts, each with its own tool."),
    after="<h3>This month in the course</h3><p>Modules 1 to 4: Complacency, Red Tape, Assumptions and Politics.</p>")),
 dict(title="The Team Action Plan", kind="activity", minutes=15, body=dict(
    summary="The action plan from the book, for the cut your team chose.",
    intro=P("Systems and patterns only. No names or accusations."),
    fields=[dict(id="category", label="Highest-priority category", choices=["Complacency", "Red Tape", "Assumptions", "Politics"]),
            dict(id="evidence", label="Evidence we can verify (not rumors or labels)"),
            dict(id="cut", label="One obstruction we will stop or redesign"),
            dict(id="protect", label="Safeguards and responsibilities we must keep"),
            dict(id="owner", label="Named action owner, and people consulted"),
            dict(id="baseline", label="Baseline measure and date"),
            dict(id="day30", label="30-day action and due date"),
            dict(id="day90", label="90-day outcome target and review date"),
            dict(id="feedback", label="How we'll invite feedback without retaliation"),
            dict(id="risks", label="Unintended consequences or new risks to watch")])),
 dict(title="Day 30 Report", kind="activity", minutes=12, body=dict(
    summary="Report the first result honestly.",
    intro=P("Share this with your team. Acknowledge any harm or confusion the pilot created, and say how you'll respond."),
    fields=[dict(id="changed", label="What changed?"),
            dict(id="affected", label="Who was affected?"),
            dict(id="evidence", label="What evidence do we have? (measure vs. baseline)"),
            dict(id="safeguard", label="Which safeguards stayed in place?"),
            dict(id="fix", label="What still needs correcting?"),
            dict(id="harm", label="Any harm or confusion the pilot created, and our response"),
            dict(id="shared", label="When and how I shared this report with the team")])),
]
