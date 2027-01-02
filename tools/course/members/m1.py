import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
POS = 1
OBJECTIVES = ["Know what your membership includes and how to use it each month"]
LESSONS = [dict(title="Welcome, Executive Member", kind="video", minutes=2, is_preview=True, body=dict(
    summary="What your membership includes, and a simple monthly rhythm.",
    transcript=P(
        "Hi, I'm Dr. Karen Hamilton. Welcome to the Executive Membership.",
        "While you're a member, every course in the Academy is open to you: the full course, <em>The Art of Leading with Clarity</em>, Cut the CRAP Essentials, and the four focused courses. They're all in your dashboard.",
        "And each month, a new resource appears here in the Member Library: a short tool, a team exercise or a field guide you can use that week.",
        "Here's the rhythm I recommend. In the first week of the month, open the new resource and use it once. Then pick one course lesson to go deeper. At the end of the month, ask yourself the four questions: What are we tolerating? What is it costing? What must we stop, repair or protect? Who owns the change?",
        "You can manage or cancel your membership anytime from your dashboard. Cut the CRAP. Keep the care. Do the work."),
    after="<h3>Your membership includes</h3><ul><li><strong>Every Academy course</strong> while you're a member (see My courses)</li><li><strong>A new resource each month</strong> in this Member Library</li><li><strong>A three-month minimum</strong>, then month to month. You can cancel online at any time from My membership on your dashboard. If you cancel in the first three months, your membership ends after the third month.</li></ul><h3>A monthly rhythm</h3><ol><li>Week 1: use the new resource once.</li><li>Weeks 2 and 3: go deeper with one course lesson.</li><li>Week 4: ask the four questions and record one action.</li></ol>"))]
