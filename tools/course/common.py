"""Shared pieces for the focused courses."""
import copy, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build import P, load

FLAGSHIP = pathlib.Path(__file__).parent

def reuse(module, index, title=None, **changes):
    """Copy a lesson from a flagship module (index counts from 0)."""
    L = copy.deepcopy(load(module, FLAGSHIP).LESSONS[index])
    if title: L["title"] = title
    L.update(changes); return L

def evaluation(course_name):
    return dict(title="Course Evaluation", kind="activity", minutes=3, body=dict(
        summary="Two minutes of honest feedback helps Karen make the course better.",
        intro=P("Your answers go to Dr. Karen Hamilton. Be candid; she can take it."),
        evaluation=True,
        fields=[
            dict(id="overall", label=f"Overall, how would you rate {course_name}?", choices=["5: Excellent", "4: Very good", "3: Good", "2: Fair", "1: Poor"]),
            dict(id="useful", label="The most useful thing you learned"),
            dict(id="changed", label="One thing you've already done differently"),
            dict(id="improve", label="What would make the course better?"),
            dict(id="recommend", label="Would you recommend this course to another leader?", choices=["Yes, definitely", "Probably", "Not sure", "Probably not"]),
            dict(id="quote", label="A sentence Karen may quote (optional)"),
            dict(id="permission", label="May we share your words?", choices=["Yes, with my name and title", "Yes, without my name", "No, please don't quote me"]),
            dict(id="name_title", label="Your name and title, if you'd like to be credited"),
        ]))

def close(course_name, recap, assignment, next_step):
    return dict(title="Course Close", kind="video", minutes=3, body=dict(
        summary="Karen's closing words, and how to claim your certificate.",
        transcript=P(f"You've finished <em>{course_name}</em>. Well done.", *recap,
                     f"Your assignment: {assignment}", next_step,
                     "Your certificate is waiting. Claim it, share it, and then go do the work.",
                     "Cut the crap. Keep the care. Do the work."),
        after="<h3>Claim your certificate</h3><p>Choose <strong>Your certificate</strong> at the bottom of the lesson list. Enter your name exactly as it should appear, then print it or save it as a PDF.</p>"))
