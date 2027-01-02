"""Essentials Module 3: Run the CRAP Audit on Your Team."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
POS = 3
OBJECTIVES = ["Run the CRAP Audit with your team safely and anonymously",
              "Read the results without overreacting to an average",
              "Lead a 60-minute team session that ends with one owned action"]
LESSONS = []

LESSONS.append(dict(title="Lesson 3.1: How to Run the CRAP Audit", kind="video", minutes=2, body=dict(
    summary="A practical conversation about how the team works, not a personality test or a weapon.",
    transcript=P(
        "You've taken the CRAP snapshot yourself. Now let's take it to your team.",
        "First, what the audit is not. It's not a personality test. It's not a label for employees. And it's never something to use in a performance review. It's a practical conversation about how the team operates.",
        "Here's how to run it. Choose one team or workstream and a common review period, usually the last 60 to 90 days. Each person scores the same twelve statements privately, from 1 to 5. Use anonymous collection whenever you can, especially where trust is low. A facilitator from outside the reporting line can help.",
        "Ask people to score their actual experience, not what leadership intended. And take it yourself, too.",
        "Then hold a discussion about patterns, not about who gave which score.",
        "One more thing. If your team can't answer honestly without worrying about consequences, that's your first finding. Start there."),
    after="<h3>Running it well</h3><ul><li>One team, one review period (the last 60 to 90 days).</li><li>Private, anonymous scoring wherever possible.</li><li>The leader takes it too.</li><li>Discuss patterns, never who said what.</li><li>Score <strong>N/O</strong> (not observed), not 1, when someone hasn't seen enough to judge.</li></ul>",
    check=[dict(q="Which is an appropriate use of the CRAP Audit?",
                options=["Rating individual employees", "Evidence in a performance review", "A team conversation about how the work gets done", "Finding out who complained"],
                answer=2, right="Right. It's about systems and habits, not people.", wrong="Not quite. The audit is never a label for people or a performance tool.")],
)))

LESSONS.append(dict(title="Lesson 3.2: Reading the Results", kind="video", minutes=3, body=dict(
    summary="Averages, ranges and the one concern that can't wait.",
    transcript=P(
        "For each letter, average its three statements, leaving out any N/O answers. If fewer than two statements in a letter have usable scores, mark it “not enough information.”",
        "Here's a working guide. One to 1.9: low obstruction. Two to 2.9: an emerging concern. Three to 3.9: needs attention. Four to five: urgent review. These are practical discussion bands, not research cutoffs.",
        "Report how many people responded and the range of scores, not just the average. An average can hide very different experiences. If half the team scores Politics a 1 and half scores it a 5, the average of 3 tells you almost nothing.",
        "And one rule overrides the math: a single serious concern about ethics, safety, money or retaliation deserves prompt escalation through the proper channel, whatever the average says. Never use a group audit to investigate a particular complaint.",
        "Here's an illustration. A team of eight scores Red Tape at 4.1 and Assumptions at 2.6. They pick one approval delay, confirm which approvals are required, remove a duplicate handoff with permission, and track turnaround time for a month. The goal isn't to feel less frustrated. It's a shorter, safer, documented process."),
    after="<h3>Score bands for each letter</h3><table><thead><tr><th>Average</th><th>Meaning</th></tr></thead><tbody><tr><td>1.0 to 1.9</td><td>Low observed obstruction</td></tr><tr><td>2.0 to 2.9</td><td>Emerging concern</td></tr><tr><td>3.0 to 3.9</td><td>Needs attention</td></tr><tr><td>4.0 to 5.0</td><td>Urgent review</td></tr></tbody></table><p class=\"muted\">Always report the number of responses and the range, not just the average.</p>",
    check=[dict(q="One anonymous response mentions possible retaliation, but the Politics average is only 1.8. What do you do?",
                options=["Ignore it; the average is low", "Discuss it in the team meeting", "Route it promptly to the proper confidential channel", "Ask the team who wrote it"],
                answer=2, right="Correct. A serious concern deserves escalation, whatever the average.", wrong="Not quite. A single serious concern can't wait, and should never be investigated in a group.")],
)))

LESSONS.append(dict(title="From the Book: The Leader Goes First", kind="reading", minutes=2, body=dict(
    summary="A short reading from The CRAP Audit section of Cut the CRAP Leadership (pages 88 to 92).",
    html=P("Before presenting the audit, answer this aloud: <strong>“Here is one thing I have done that made your work harder. Here is what I am changing, and here is when you can hold me to it.”</strong> Then listen.",
           "Don't argue people out of their experience. You asked for the truth. Now show that you can carry it. The purpose of this audit isn't to prove who's wrong. It's to make the team stronger, one honest cut at a time.",
           "Going first means naming your own contribution before you ask anyone else to expose theirs. A vague “mistakes were made” isn't accountability. Name the decision, delay or behavior that created friction, explain its impact without revealing confidential details, and say what you'll change and when the team will see it.",
           "Then invite an honest response: “What am I missing? Where has my leadership made the work harder? What should I stop doing?” Listen without debating every example. And come back with evidence of what changed, not a speech about what you meant to do.")
         + "<p class=\"muted\">Go deeper: “The CRAP Audit: A Team Assessment That Leads to Action” in <em>Cut the CRAP Leadership</em>.</p>",
)))

LESSONS.append(dict(title="Lesson 3.3: The 60-Minute Team Session", kind="video", minutes=3, body=dict(
    summary="A minute-by-minute agenda you can run next week.",
    transcript=P(
        "Here's the session I recommend, in six ten-minute blocks.",
        "<strong>Minutes 0 to 10: tell the truth about the purpose.</strong> Explain the four obstructions, and name one leadership habit of your own you intend to change. The goal is one improvement, not a score that embarrasses anyone.",
        "<strong>10 to 20: individual scores.</strong> Everyone completes the audit privately.",
        "<strong>20 to 30: find the pattern.</strong> Discuss the letter with the greatest shared concern. Ask for process examples, not accusations.",
        "<strong>30 to 40: protect the essentials.</strong> Name the safeguards any change must keep, especially around money, safety, privacy, fair treatment and compliance.",
        "<strong>40 to 50: choose one cut.</strong> Something specific, achievable and within the team's authority, with an owner and a measure.",
        "<strong>50 to 60: commit and close.</strong> Agree on a written summary, support, a review date and how people can raise concerns safely. Close by naming one action you personally own.",
        "If things get tense, try this: “We're not going to decide an individual complaint in this room. Let's capture the systems issue we can address, and direct any confidential concern to the right channel.”"),
    after="<h3>The 60-minute session</h3><table><thead><tr><th>Minutes</th><th>Focus</th></tr></thead><tbody><tr><td>0 to 10</td><td>Purpose, and the leader's own habit to change</td></tr><tr><td>10 to 20</td><td>Private scoring</td></tr><tr><td>20 to 30</td><td>Find the pattern</td></tr><tr><td>30 to 40</td><td>Protect the essentials</td></tr><tr><td>40 to 50</td><td>Choose one cut, an owner and a measure</td></tr><tr><td>50 to 60</td><td>Commit and close</td></tr></tbody></table><blockquote>“We do not need to agree that the old way was foolish to agree that a better way is available.”</blockquote>",
)))

LESSONS.append(dict(title="Your Turn: Plan Your Team Session", kind="activity", minutes=10, body=dict(
    summary="Prepare to run the CRAP Audit with your team.",
    intro=P("Plan a real session. Your answers are saved and printable."),
    fields=[
        dict(id="team", label="Which team or workstream, and what review period?"),
        dict(id="anon", label="How will I collect scores anonymously?"),
        dict(id="facilitator", label="Who will facilitate? (Me, or someone outside the reporting line?)"),
        dict(id="go_first", label="Going first: “Here is one thing I have done that made your work harder. Here is what I am changing, and here is when you can hold me to it.”"),
        dict(id="essentials", label="Safeguards any change must protect"),
        dict(id="concerns", label="Where serious or confidential concerns will go"),
        dict(id="date", label="The date I'll run the session"),
    ],
)))

LESSONS.append(dict(title="Module 3 Quiz", kind="quiz", minutes=4, body=dict(
    summary="Five questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="How should team members score the audit?", options=["In pairs, so that no one has to score alone", "Privately, and anonymously where possible", "Through their manager, who adds the context", "Out loud, so that everyone hears the scores"], answer=1,
             explain="Private, anonymous scoring protects honesty, especially where trust is low."),
        dict(q="Someone hasn't seen enough to judge a statement. What should they mark?", options=["1, for strongly disagree", "3, for the middle", "N/O, for not observed", "5, for strongly agree"], answer=2,
             explain="N/O (not observed), not 1, so the average isn't distorted."),
        dict(q="Why report the range and the number of responses, not just the average?", options=["An average is too hard for most teams to read", "A range makes the final scores look higher", "A range shows which person gave the low score", "An average can hide very different experiences"], answer=3,
             explain="Half the team at 1 and half at 5 averages to 3, and tells you almost nothing."),
        dict(q="What does the leader do before presenting the audit?", options=["Explain that the scores are opinions and shouldn't be taken to heart", "Ask who gave the lowest scores, so that those concerns are heard first", "Name one thing they did that made the work harder, and what they'll change", "Remind the team how far they've come since the last time they did this"], answer=2,
             explain="The leader goes first."),
        dict(q="How should the 60-minute session end?", options=["With one cut, an owner, a measure and a review date", "With a new policy that covers everything discussed", "With a vote on which problem matters most to people", "With a promise to look at every item on the list"], answer=0,
             explain="Commit and close: a written summary, support, a review date, and the leader's own action."),
    ],
)))
