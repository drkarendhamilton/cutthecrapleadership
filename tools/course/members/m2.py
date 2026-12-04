import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
POS = 2
OBJECTIVES = ["Use one practical leadership resource each month"]
LESSONS = [
 dict(title="December: The Year-End CRAP Review", kind="reading", minutes=8, body=dict(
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
]
