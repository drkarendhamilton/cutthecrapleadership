"""90-Day Program, Module 4: Days 61 to 90."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P, assessment_fields
from common import evaluation
POS = 4
OBJECTIVES = ["Adopt, revise or reverse the change, and explain why",
              "Repeat the audit and compare it with your baseline",
              "Recognize the people who made it work, and start the next cycle"]
LESSONS = [
 dict(title="Days 61 to 90: Decide and Repeat", kind="video", minutes=3, body=dict(
    summary="Adopt, revise or reverse. Tell the team why. Then begin the next audit.",
    transcript=P(
        "At Day 90, you decide whether to adopt the change, revise it or reverse it. And you tell the team why.",
        "Recognize the people who challenged an assumption or protected a necessary standard. Then repeat the same twelve audit statements, with the same review period, and compare the patterns alongside your real results.",
        "If the score improves but people still experience harm, the job isn't finished. If it doesn't improve, stop congratulating yourself for the effort, and revise the action.",
        "In the course, finish Modules 7 and 8: Guard the Standard, and Stop Carrying What Isn't Yours. And use the Module 8 capstone to plan your next ninety days."),
    after="<h3>This month in the course</h3><p>Module 7, Guard the Standard, and Module 8, Stop Carrying What Isn't Yours, including the capstone.</p>")),
 dict(title="Day 90 Decision", kind="activity", minutes=12, body=dict(
    summary="Adopt, revise or reverse, with reasons.",
    intro=P("Base this on the evidence from Days 30 and 60."),
    fields=[dict(id="decision", label="My decision", choices=["Adopt", "Revise", "Reverse"]),
            dict(id="why", label="Why, based on the evidence"),
            dict(id="told", label="How and when I told the team"),
            dict(id="recognized", label="Who I recognized, and for what (roles)"),
            dict(id="standard", label="Where the new standard now lives, in plain language")])),
 dict(title="Your Personal CRAP Snapshot: Day 90", kind="activity", minutes=8, body=dict(
    summary="Retake the twelve statements and compare them with Day 0.",
    intro=P("Score the same way you did on Day 0. Save to see your before-and-after scores."),
    assessment="final", fields=assessment_fields())),
 dict(title="Record the Repeat Team Audit", kind="activity", minutes=10, body=dict(
    summary="Run the team audit again with the same review period, and compare.",
    intro=P("Patterns only, never names."),
    fields=[dict(id="responses", label="Number of responses"),
            dict(id="c", label="C: average and range (baseline → now)"),
            dict(id="r", label="R: average and range (baseline → now)"),
            dict(id="a", label="A: average and range (baseline → now)"),
            dict(id="p", label="P: average and range (baseline → now)"),
            dict(id="results", label="Real results alongside the scores"),
            dict(id="harm", label="Anyone still experiencing harm? What will we do?"),
            dict(id="next", label="The next cut, and the next 90-day review date")])),
 evaluation("the 90-Day Transformation Program"),
 dict(title="Program Complete", kind="video", minutes=3, body=dict(
    summary="Dr. K's closing words, and your certificate.",
    transcript=P(
        "You've finished the 90-Day Transformation Program. Well done.",
        "You set a real baseline, went first, made a responsible cut, checked whether it held, and told your team the truth about the results. That's what leadership looks like on Monday morning.",
        "If you finish with a folder of completed forms and no behavior changed, you've created new red tape in the name of cutting it. So use what helps, and cut what doesn't.",
        "Then begin the next ninety days.",
        "Your certificate is waiting. Cut the crap. Keep the care. Do the work."),
    after="<h3>Claim your certificate</h3><p>Choose <strong>Your certificate</strong> at the bottom of the lesson list. Your course certificate for <em>The Art of Leading with Clarity</em> is separate; claim it from that course.</p>")),
]
