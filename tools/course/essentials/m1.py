"""Essentials Module 1: The Job Is Subtraction."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P, assessment_fields
POS = 1
OBJECTIVES = ["Explain why leadership is often a subtraction problem, not an addition problem",
              "Name the four obstructions: Complacency, Red Tape, Assumptions and Politics",
              "Use the four leadership questions, starting with yourself"]
LESSONS = []

LESSONS.append(dict(title="Welcome to Cut the CRAP Essentials", kind="video", minutes=3, is_preview=True, body=dict(
    summary="What this short course is, how it works, and what you'll walk away with.",
    transcript=P(
        "Hi, I'm Dr. Karen Hamilton. Welcome to <em>Cut the CRAP Essentials</em>.",
        "Monday morning is the real test of leadership. You can leave a great training inspired, walk into the same meeting, and hear the same excuses. Nothing changes, unless the leader changes what happens next.",
        "This course is short on purpose. In about two hours, you'll learn the core idea of my book: leadership is often a subtraction problem. You'll learn the four obstructions I see again and again, how to measure them on your own team, and how to choose one responsible cut and prove it worked.",
        "You'll find short videos, a reading from the book, a workplace scenario, activities that save your answers, and a quick quiz at the end of each module. Pass the quizzes and you'll earn a certificate.",
        "One promise before we start: cutting the CRAP never means cutting people down. We remove the obstacle. We protect the standard. We treat people with dignity.",
        "Let's begin."),
    after="<h3>How this course works</h3><ul><li><strong>4 short modules</strong>, about two hours in total.</li><li><strong>Activities</strong> save your answers so you can print them or come back later.</li><li><strong>A short quiz</strong> ends each module. You need 80% to pass, and you can retake it.</li><li><strong>A certificate</strong> when you finish.</li></ul>",
)))

LESSONS.append(dict(title="Before You Begin: Your CRAP Snapshot", kind="activity", minutes=8, body=dict(
    summary="Twelve statements about how your team works today. You'll use your scores in Module 4 to choose your first cut.",
    intro=P("Think about your team or area over the last 60 to 90 days. Score each statement: <strong>1</strong> = rarely or never observed, <strong>5</strong> = consistently observed. Higher scores mean more obstruction. Choose <strong>N/O</strong> if you haven't seen enough to judge.",
            "Rate behaviors and systems, not personalities. There are no wrong answers, and only you can see your responses."),
    assessment="baseline",
    fields=assessment_fields(),
)))

LESSONS.append(dict(title="Lesson 1.1: Leadership Is Not Always an Addition Problem", kind="video", minutes=2, body=dict(
    summary="Why the most responsible move is sometimes to take something away.",
    transcript=P(
        "When something isn't working, most of us reach for something new. Another committee. Another approval. Another slogan. Another training session.",
        "Some of those are necessary. But adding more to a system that's already clogged can make the real problem harder to see.",
        "So I want to ask a harder question: what is already in the way, and what will you stop doing about it?",
        "I call those obstructions CRAP. <strong>Complacency</strong>: coasting on what used to work. <strong>Red tape</strong>: steps that cost time without protecting anyone. <strong>Assumptions</strong>: guesses we treat as facts. And <strong>politics</strong>: when relationships, image or access outrank fairness.",
        "None of them announces itself as a problem. They hide inside traditions, forms, certainty and relationships. Together they cost people time, trust, opportunity and results.",
        "And here's the part that's easy to miss: the cost isn't only what fails. It's the good work that never gets the chance to happen. A capable team can work for years under a system that quietly punishes initiative.",
        "So sometimes the responsible move is subtraction. Take away the delay that protects no one, the story you've mistaken for evidence, or the silence that lets a problem grow. Not the safeguard. Not the person. The obstacle."),
    after="<blockquote>Not the safeguard. Not the person. The obstacle.</blockquote><h3>The four obstructions</h3><table><thead><tr><th>C</th><th>R</th><th>A</th><th>P</th></tr></thead><tbody><tr><td><strong>Complacency</strong><br>Comfort has replaced an honest look at results.</td><td><strong>Red tape</strong><br>Steps use energy without adding needed protection.</td><td><strong>Assumptions</strong><br>Unchecked beliefs shape decisions about people or work.</td><td><strong>Politics</strong><br>Image, access or favoritism gets in the way of honest work.</td></tr></tbody></table>",
    check=[dict(q="What does “cutting the CRAP” remove?",
                options=["People who disagree", "Every rule and approval", "The obstacle, while keeping the safeguard and the person's dignity", "Anything that slows you down"],
                answer=2, right="Exactly. Subtraction targets the obstacle, never the safeguard or the person.",
                wrong="Not quite. Cutting the CRAP never means cutting people down or removing needed protections.")],
)))

LESSONS.append(dict(title="Lesson 1.2: Four Questions, and the Leader Goes First", kind="video", minutes=2, body=dict(
    summary="The four-question test that stops a team from talking around a problem.",
    transcript=P(
        "I got my first team at fifteen, running a crew at a theme park before I had the title or the vocabulary for any of it. Since then I've turned failing programs into growing ones, built a university from zero students, and walked more than a hundred people across the finish line of a doctorate.",
        "Along the way I've sat in every seat in the room: the seat where the CRAP gets done to you, and the seat where you decide whether to keep doing it to someone else.",
        "Here's the test I keep coming back to. Four questions.",
        "<strong>One: What are we tolerating?</strong> <strong>Two: What is it costing the people we serve?</strong> <strong>Three: What must we stop, repair or protect?</strong> <strong>Four: Who will own the change and report back?</strong>",
        "These aren't another layer of bureaucracy. They're a way to stop talking around the problem.",
        "And one rule comes before all the others: the leader goes first. If you want honesty, receive it. If you want accountability, follow through. If you want people to take responsibility, stop doing their thinking for them.",
        "You can be firm without being cruel, and compassionate without being vague.",
        "So here's the question to sit with this week: where have you been most comfortable? That may be the first place you need to cut."),
    after="<h3>The four leadership questions</h3><ol><li>What are we tolerating?</li><li>What is it costing the people we serve?</li><li>What must we stop, repair or protect?</li><li>Who will own the change and report back?</li></ol><blockquote>The leader goes first.</blockquote>",
    check=[dict(q="According to this lesson, what comes before every other rule?",
                options=["Get leadership buy-in", "The leader goes first", "Survey the team", "Write a new policy"],
                answer=1, right="Right. If you want honesty, receive it. If you want accountability, follow through.",
                wrong="Not quite. Before asking anything of the team, the leader goes first.")],
)))

LESSONS.append(dict(title="From the Book: The Job Is Subtraction", kind="reading", minutes=2, body=dict(
    summary="A short reading from The Big Idea and the Introduction of Cut the CRAP Leadership (pages 8 to 10).",
    html=P("Most leadership books ask you to add something: another habit, another meeting, another framework. This one asks a harder question. What's already in the way, and what will you stop doing about it?",
           "Complacency, unnecessary red tape, unchecked assumptions and politics rarely look like problems from the inside. They hide in traditions everyone respects, in forms nobody questions, in confident opinions and in relationships we value. That's exactly why they last.",
           "The promise is practical: stop accepting the excuse, name the cost, make a responsible change, and check the result. A speech without follow-through is just one more thing on the calendar.",
           "A principle runs underneath all of it: <strong>as the head goes, so goes the body.</strong> Leaders must correct their own conduct before demanding better from others. That means telling the truth in love. Not softening it until it disappears, and not using it as a weapon. Address the behavior. Protect the person's dignity. Take the necessary action. Then stay accountable for the result.",
           "Cut those four obstacles and you make room for clarity. Not every problem disappears. But people can finally see the work, own the decision, and tell the truth about what happens next.")
         + "<p class=\"muted\">Go deeper: The Big Idea and the Introduction, “The Job Is Subtraction,” in <em>Cut the CRAP Leadership</em>.</p>",
)))

LESSONS.append(dict(title="Your Turn: Where Am I Most Comfortable?", kind="activity", minutes=8, body=dict(
    summary="Apply the four questions to your own area before you ask anything of your team.",
    intro=P("Answer for your own team or area. Keep it private: use initials or no names. Your answers are saved and printable."),
    fields=[
        dict(id="tolerating", label="What are we tolerating?"),
        dict(id="cost", label="What is it costing the people we serve?"),
        dict(id="stop", label="What must we stop, repair or protect?"),
        dict(id="owner", label="Who should own the change and report back?"),
        dict(id="comfortable", label="Where have I been most comfortable? What might I need to cut in my own leadership first?"),
    ],
)))

LESSONS.append(dict(title="Module 1 Quiz", kind="quiz", minutes=4, body=dict(
    summary="Five questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="What is the core idea of this course?", options=["Leadership is mostly a personality problem", "Strong teams need fewer rules and no limits", "Leadership is often a subtraction problem", "Good leaders add structure before people"], answer=2,
             explain="Sometimes the responsible move is to take away what's in the way, not add more."),
        dict(q="What do the letters C, R, A and P stand for?", options=["Complacency, Red tape, Assumptions, Politics", "Courage, Respect, Accountability, Purpose", "Conflict, Resistance, Absence, Pressure", "Culture, Rules, Authority, Power"], answer=0,
             explain="The four obstructions: Complacency, Red tape, Assumptions and Politics."),
        dict(q="Besides what fails, what is the hidden cost of these obstructions?", options=["The meetings it takes to explain what went wrong", "The good work that never gets the chance to happen", "The extra salaries it takes to cover the delays", "The paperwork that piles up at the end of the year"], answer=1,
             explain="A capable team can work for years under a system that quietly punishes initiative."),
        dict(q="Which is one of the four leadership questions?", options=["What are we tolerating?", "What did we do last year?", "How will this look to others?", "Who let this happen?"], answer=0,
             explain="What are we tolerating? What is it costing? What must we stop, repair or protect? Who will own it?"),
        dict(q="What does “the leader goes first” mean?", options=["They speak first in the meeting so the direction is clear", "They take the first turn at every task they plan to assign", "They make the hard decisions so the team doesn't have to", "They correct their own conduct before asking better of others"], answer=3,
             explain="As the head goes, so goes the body."),
    ],
)))
