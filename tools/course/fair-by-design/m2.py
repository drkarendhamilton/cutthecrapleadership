"""Fair by Design, Module 2: Decisions You Can Explain."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
from common import reuse
POS = 2
OBJECTIVES = ["Write the criteria before the preferred candidate appears",
              "Keep a clean record that separates what you saw from what you heard",
              "Respond to a challenged decision without treating it as a threat"]
LESSONS = []

LESSONS.append(reuse(4, 2, "Lesson 2.1: A Fair Decision Is One You Can Explain Before You Know Who Benefits"))
LESSONS.append(reuse(4, 5, "Lesson 2.2: Your Tool, the Influence and Integrity Check"))

LESSONS.append(dict(title="Lesson 2.3: The Courage of a Clean Record", kind="video", minutes=3, body=dict(
    summary="In high-conflict situations, the record matters as much as the meeting.",
    transcript=P(
        "When things get tense, the record becomes as important as the meeting.",
        "Write down the date, the concern, the relevant standard, who's authorized to respond, the next step, and any follow-up that was promised. Separate what you observed firsthand from what others told you.",
        "Don't embellish the facts to make a concern sound more urgent. And don't leave out inconvenient facts to make yourself look better.",
        "Here's a sentence you can use: “Here's what I observed. Here's what was reported to me. Here's what I haven't verified. Here's the process I believe we should follow.” That may not win the room. It protects the possibility of a fair decision.",
        "I learned this the hard way. In one professional dispute, a concern I'd raised was later described in a way that didn't match my recollection. Others saw it differently. Indignation wasn't going to settle it. What helped was keeping records made at the time, knowing what I knew firsthand, separating allegations from findings, and letting the proper review evaluate the disputed facts.",
        "And examine yourself, too. Are you raising this to protect people and the mission, or to settle a personal score? Could you accept an impartial finding that's different from what you expected? Integrity can't be a rule only for people we dislike."),
    after="<h3>A clean record</h3><table><thead><tr><th>Write down</th><th>Keep separate</th></tr></thead><tbody><tr><td>Date and concern</td><td>What I observed firsthand</td></tr><tr><td>The relevant standard</td><td>What others reported</td></tr><tr><td>Who is authorized to respond</td><td>What I haven't verified</td></tr><tr><td>Next step and promised follow-up</td><td>My interpretation</td></tr></tbody></table><blockquote>“Here's what I observed. Here's what was reported to me. Here's what I haven't verified. Here's the process I believe we should follow.”</blockquote>",
    check=[dict(q="Which belongs in a clean record?",
                options=["Your guess about someone's motives", "Facts that make your case stronger, leaving out the rest", "What you observed, kept separate from what others reported", "Colorful language so people take it seriously"],
                answer=2, right="Right. Accurate, disciplined, and clear about what's verified.", wrong="Not quite. A clean record neither embellishes nor omits.")],
)))

LESSONS.append(reuse(4, 3))
LESSONS.append(reuse(4, 4, "Practice 1: The Well-Connected Candidate"))

LESSONS.append(dict(title="Practice 2: The Question in Front of Everyone", kind="scenario", minutes=4, body=dict(
    summary="Someone challenges your decision in a team meeting.",
    setup=P("You announce that the new client account is going to Team B. Riley from Team A asks, in front of everyone: “How was that decided? Team B's lead is your former colleague.”",
            "The room watches your face."),
    steps=[
        dict(q="What's your first response?", options=[
            dict(text="“We've already decided. Bring concerns to me privately.”", ok=False,
                 feedback="Used automatically, that teaches the team that speaking up is dangerous."),
            dict(text="“Fair question. Here are the criteria we used: capacity, experience with this client type, and the timeline.”", ok=True,
                 feedback="Right. You explained the criteria in plain language and treated the question as fair."),
            dict(text="“Are you accusing me of something?”", ok=False,
                 feedback="That treats a process question as a personal attack.")]),
        dict(q="Riley says Team A has more experience with this client type, which you didn't know. What now?", options=[
            dict(text="“I didn't have that information. I'll check it before we finalize, and I'll share what I find by Friday.”", ok=True,
                 feedback="Exactly. New facts deserve a real review with a deadline."),
            dict(text="“The decision stands.”", ok=False,
                 feedback="If the facts might change the decision, refusing to look is pride, not leadership.")]),
        dict(q="You review it. Team B is still the better fit on capacity. How do you close the loop?", options=[
            dict(text="Tell Riley and the team what you checked, why the decision holds, and that you've disclosed your past connection to Team B's lead.", ok=True,
                 feedback="That's fair, visible and consistent. Riley also learns that speaking up was worth it."),
            dict(text="Quietly leave it as is and stop inviting Riley to planning meetings.", ok=False,
                 feedback="People judge the climate for honesty by what happens after someone speaks.")]),
    ],
    close="<p><strong>The lesson:</strong> you don't have to reverse every decision to show you're willing to listen. You do have to be willing to reconsider if the facts change.</p>",
)))

LESSONS.append(reuse(4, 6, "Your Turn: The Influence and Integrity Check"))

LESSONS.append(dict(title="Module 2 Quiz", kind="quiz", minutes=5, body=dict(
    summary="Six questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="When should you write the criteria for a promotion or opportunity?", options=["After you've met everyone who applied", "Only when two candidates are very close", "Before the preferred candidate appears", "As soon as someone questions the choice"], answer=2,
             explain="If you can't describe what qualifies someone without naming them, you may not have a defensible process."),
        dict(q="What is the swap test?", options=["Having two people trade jobs to see who does it better", "Offering one side a favor in return for their support", "Switching reviewers halfway through, so that no one is biased", "Asking if the decision would change for a different person"], answer=3,
             explain="If the standard would change with the name, stop and review."),
        dict(q="What should a clean record keep separate?", options=["What you observed and what others reported", "What went well and what needs improvement", "What was said in email and what was said aloud", "What happened this year and what happened last"], answer=0,
             explain="Separate firsthand observations, reports, and what's unverified."),
        dict(q="Someone questions your decision with facts you didn't have. What should you do?", options=["Reverse it on the spot, so that no one can say you weren't listening", "Thank them, say what you'll verify, and share the outcome by a set date", "Ask them to hold on to it until the decision has had time to work", "Thank them, and explain why the decision was right when you made it"], answer=1,
             explain="People judge the climate for honesty by what happens after someone speaks."),
        dict(q="Which self-check applies when you raise a concern?", options=["Am I raising this with enough people already on my side?", "Am I raising this in a way that guarantees I'll be right?", "Am I raising this to protect people, or to settle a score?", "Am I raising this early enough to get credit for finding it?"], answer=2,
             explain="Integrity can't be a rule only for people we dislike."),
        dict(q="What does “use influence responsibly” mean?", options=["Keep relationships out of your work completely", "Agree in the room, and work on people afterward", "Use your relationships to win when it matters", "Build relationships without selling your judgment"], answer=3,
             explain="Cutting politics isn't naive about influence; it refuses to trade judgment for it."),
    ],
)))
