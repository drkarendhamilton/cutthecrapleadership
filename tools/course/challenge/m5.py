"""30-Day Challenge, Week 4: Prove It."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1])); sys.path.insert(0, str(pathlib.Path(__file__).parent))
from days import day, checkpoint
POS = 5
OBJECTIVES = ["Compare results with your baseline","Correct openly and make the standard visible","Report honestly and set the next review"]
LESSONS = [day(n) for n in range(22, 31)] + [checkpoint(4, "22 to 30")]
from build import P, assessment_fields
from common import evaluation
LESSONS += [
 dict(title="Your CRAP Snapshot: Day 30", kind="activity", minutes=8, body=dict(
    summary="Retake the twelve statements and compare them with Day 0.",
    intro=P("Think about the last 30 days. Score each statement the same way you did on Day 0. Save to see your before-and-after scores."),
    assessment="final", fields=assessment_fields())),
 evaluation("the 30-Day Challenge"),
 dict(title="Challenge Complete: What Happens Next", kind="video", minutes=3, body=dict(
    summary="Karen's closing words, the 90-day follow-through, and your certificate.",
    transcript=P(
        "You did it. Thirty days. Well done.",
        "You chose one obstruction, looked at it honestly, made a responsible cut, and checked whether it worked. That's more than most leadership training ever produces.",
        "Now keep it going. At Day 60, ask whether the change still works without your constant attention. At Day 90, decide whether to adopt it, revise it or reverse it, and tell your team why. Then start the next audit.",
        "The point isn't a one-time cleanup. It's a culture where leaders keep asking whether the work is clear, fair, necessary and useful.",
        "Your certificate is waiting. Claim it, share it, and then go do the work.",
        "Cut the crap. Keep the care. Do the work."),
    after="<h3>After Day 30</h3><ul><li><strong>Day 60:</strong> does it work without constant intervention? Do people know where to raise a concern?</li><li><strong>Day 90:</strong> adopt, revise or reverse, and tell the team why. Repeat the CRAP snapshot.</li></ul><h3>Claim your certificate</h3><p>Choose <strong>Your certificate</strong> at the bottom of the lesson list.</p>")),
]
