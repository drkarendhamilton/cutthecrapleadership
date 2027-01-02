import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
POS = 2
OBJECTIVES = ["Use one practical leadership resource each month"]
LESSONS = [
 dict(title="December: The Year-End CRAP Review", kind="reading", minutes=2, body=dict(
    summary="Before you plan next year, look honestly at what this year carried forward.",
    html=P("Most year-end reviews add things: new goals, new initiatives, new priorities. This one subtracts first.",
           "Block 45 minutes. Look back at the year and ask one question for each letter of CRAP.")
       + "<table><thead><tr><th>Letter</th><th>Ask</th></tr></thead><tbody><tr><td><strong>C</strong>omplacency</td><td>What did we keep doing this year only because we did it last year?</td></tr><tr><td><strong>R</strong>ed tape</td><td>Which step slowed us down most often, and what does it actually protect?</td></tr><tr><td><strong>A</strong>ssumptions</td><td>Which belief shaped a big decision without anyone checking it?</td></tr><tr><td><strong>P</strong>olitics</td><td>Where did relationships or appearances outweigh the criteria we said we'd use?</td></tr></tbody></table>"
       + P("Then choose <strong>one</strong> thing not to carry into next year. Not five. One. Name what you'll protect while you cut it, who owns the change, and the date in the first quarter when you'll check whether it worked.",
           "And the leader goes first: name one habit of your own you won't carry forward.")
       + "<p class=\"muted\">This exercise works alone or as a 45-minute team conversation. If you use it with your team, collect answers anonymously and discuss patterns, not people.</p>")),
 dict(title="December: Your Year-End Review", kind="activity", minutes=12, body=dict(
    summary="Record your year-end review and the one thing you won't carry forward.",
    intro=P("Your answers are saved and printable. Patterns only, no names."),
    fields=[dict(id="c", label="Complacency: what we kept doing only because we did it last year"),
            dict(id="r", label="Red tape: the step that slowed us most, and what it protects"),
            dict(id="a", label="Assumptions: a belief that shaped a decision without being checked"),
            dict(id="p", label="Politics: where relationships or appearances outweighed our criteria"),
            dict(id="cut", label="The ONE thing we won't carry into next year"),
            dict(id="protect", label="What we'll protect while we cut it"),
            dict(id="owner", label="Owner, and the first-quarter check date"),
            dict(id="mine", label="One habit of my own I won't carry forward")])),
 dict(title="January: The Priority Board", kind="reading", minutes=3, body=dict(
    summary="When everything feels urgent, sort it. One board, five columns, and one thing that stops.",
    html=P("January has a way of handing you last year's work and this year's goals on the same day. Nobody took anything off your plate. They just set more on it.",
           "So before you add one more priority, put everything you already have on a board. All of it. Then give each item a column.")
       + "<table><thead><tr><th>Column</th><th>What goes here</th><th>Ask</th></tr></thead><tbody>"
         "<tr><td><strong>Protect</strong></td><td>Work that must be safeguarded, whatever else changes</td><td>Who gets hurt if we drop this?</td></tr>"
         "<tr><td><strong>Move</strong></td><td>Work that must move now</td><td>What is the very next step, and who owns it?</td></tr>"
         "<tr><td><strong>Pause</strong></td><td>Good work that can wait</td><td>On what date will we look at this again?</td></tr>"
         "<tr><td><strong>Stop</strong></td><td>Work that no longer earns its place</td><td>Are we keeping this only because it's familiar?</td></tr>"
         "<tr><td><strong>What people are carrying</strong></td><td>The pressure behind the list</td><td>Who is already full, and what would help?</td></tr></tbody></table>"
       + "<h3>Three rules that keep it honest</h3><ol><li><strong>Everything in Move has one owner, a next step and a review date.</strong> Two owners usually means no owner.</li><li><strong>Something has to go in Stop.</strong> If that column is empty, you made a list, not a decision.</li><li><strong>The last column isn't a scorecard.</strong> It's there to remind you that pressure lands on human beings. Ask people what they're carrying. Don't guess, and don't write down anything private.</li></ol>"
       + "<h3>Use it with your team in 30 minutes</h3><table><thead><tr><th>Minutes</th><th>Do this</th></tr></thead><tbody><tr><td>0 to 5</td><td>Go first. Name one thing of your own that you're moving to Stop.</td></tr><tr><td>5 to 15</td><td>Everyone adds their work to the board, one item at a time.</td></tr><tr><td>15 to 25</td><td>Sort it together. When you disagree, ask what the item protects.</td></tr><tr><td>25 to 30</td><td>Give every item in Move an owner, a next step and a review date. Say out loud what stops.</td></tr></tbody></table>"
       + P("Before you stop anything, check what it protects and who has the authority to change it. Then tell the people who were counting on it.",
           "<strong>Your one thing this week:</strong> pick one item, move it to Stop, and tell your team why."))),
 dict(title="January: Your Priority Board", kind="activity", minutes=12, body=dict(
    summary="Build your board for the first quarter, and choose the one thing that stops.",
    intro=P("Your answers are saved and printable. Write about work and pressure, not private details about people."),
    fields=[dict(id="protect", label="Protect: what must be safeguarded this quarter, whatever else changes"),
            dict(id="move", label="Move: what must move now. Add one owner, the next step and a review date for each"),
            dict(id="pause", label="Pause: what can wait, and the date you'll look at it again"),
            dict(id="stop", label="Stop: what no longer earns its place"),
            dict(id="safeguard", label="Before it stops: what does it protect, and who has the authority to change it?"),
            dict(id="carrying", label="What people are carrying: who is already full, and what would help?"),
            dict(id="tell", label="Who needs to hear that this is stopping, and how you'll tell them"),
            dict(id="mine", label="Leader first: the one thing of my own that I'm moving to Stop this week")])),
]
