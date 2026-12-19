"""Builds a printable workbook (HTML, then PDF with tools/course/workbook_pdf.js) for each course.
It holds what a learner writes or thinks through: key points from each video, the short readings,
the Your Turn worksheets with room to write, the snapshot assessment and the workplace scenarios
(choices only, no answer key). Quiz questions and answers stay online.
Run: python3 tools/course/workbook.py OUTDIR [course-dir ...]"""
import sys, pathlib, html, re, datetime
HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))
import build
from build import load, load_course
from export_docs import NAMES

e = html.escape
ROOT = HERE.parent.parent

COURSES = {  # folder -> (folder with m<N>.py, how it reads on the cover)
    "art-of-leading-with-clarity": None,
    "essentials": None, "say-the-real-thing": None, "coach-down-learn-up": None,
    "fair-by-design": None, "stop-carrying": None, "challenge": None, "ninety-day": None,
}

def course_info(name):
    if name == "art-of-leading-with-clarity":
        return dict(dir=HERE, slug=name, title="Cut the CRAP Leadership™: The Art of Leading with Clarity",
                    summary="The complete signature course: cut Complacency, Red Tape, Assumptions and Politics, then lead with clarity.",
                    modules={n: NAMES[n] for n in range(1, 9)})
    d = HERE / name; c = load_course(d)
    return dict(dir=d, slug=c.SLUG, title=c.TITLE, summary=c.SUMMARY, modules=c.MODULES)

SHORT = re.compile(r"(owner|deadline|date|number of|responsible person|who i asked|team or workstream|\(role\)|your name|name and title|title)", re.I)

def lines(n):
    return '<div class="lines">' + '<span></span>' * n + '</div>'

def field_html(f):
    lab = e(f["label"])
    if f.get("choices"):
        return f'<div class="field"><p class="flabel">{lab}</p><p class="choices">' + "".join(f'<span class="box"></span>{e(c)}' for c in f["choices"]) + '</p></div>'
    return f'<div class="field"><p class="flabel">{lab}</p>{lines(1 if SHORT.search(f["label"]) else 3)}</div>'

def assessment_html(fields):
    rows = "".join(f'<tr><td>{e(f["label"])}</td>' + "".join('<td class="c"><span class="box"></span></td>' for _ in f["choices"]) + '</tr>' for f in fields)
    head = "".join(f'<th class="c">{e(c)}</th>' for c in fields[0]["choices"])
    return f'<table class="assess"><thead><tr><th>Statement</th>{head}</tr></thead><tbody>{rows}</tbody></table>' \
           '<table class="scores"><tr><th>Average</th><th>C · Complacency</th><th>R · Red Tape</th><th>A · Assumptions</th><th>P · Politics</th></tr><tr><td>Add the three scores in each letter, then divide by 3</td><td></td><td></td><td></td><td></td></tr></table>'

def is_evaluation(l):
    ids = {f.get("id") for f in l["body"].get("fields", [])}
    return "overall" in ids and "recommend" in ids

def lesson_html(l, mod_n, idx):
    b, k = l["body"], l["kind"]
    if k == "quiz" or (k == "activity" and is_evaluation(l)):
        return ""
    label = {"video": "Lesson", "reading": "From the Book", "scenario": "Workplace scenario", "activity": "Your Turn"}.get(k, "Lesson")
    out = [f'<section class="lesson {k}"><p class="kicker">Module {mod_n} · {label}</p><h3>{e(l["title"])}</h3>']
    if b.get("summary"): out.append(f'<p class="sum">{e(b["summary"])}</p>')
    if k == "video":
        if b.get("after"): out.append('<div class="keys">' + b["after"] + '</div>')
        out.append('<p class="flabel">My notes</p>' + lines(4))
    elif k == "reading":
        out.append('<div class="reading">' + b.get("html", "") + '</div>')
        out.append('<p class="flabel">What I want to remember</p>' + lines(3))
    elif k == "scenario":
        out.append('<div class="setup">' + b.get("setup", "") + '</div>')
        for i, s in enumerate(b.get("steps", []), 1):
            out.append(f'<p class="flabel">Decision {i}: {e(s["q"])}</p><ul class="opts">' + "".join(f'<li><span class="box"></span>{e(o["text"])}</li>' for o in s["options"]) + '</ul>')
        out.append('<p class="flabel">Why I chose what I did</p>' + lines(3))
        out.append('<p class="note">Work through this scenario in the Academy to see the feedback on each choice.</p>')
    elif k == "activity":
        if b.get("intro"): out.append('<div class="intro">' + b["intro"] + '</div>')
        fields = b.get("fields", [])
        if b.get("assessment"): out.append(assessment_html(fields))
        else: out.append("".join(field_html(f) for f in fields))
    out.append('</section>')
    return "".join(out)

CSS = """
@page { size: Letter; margin: .7in .75in .8in; }
* { box-sizing: border-box; }
body { font-family: 'Jost', system-ui, sans-serif; color: #3B302A; font-size: 10.5pt; line-height: 1.5; margin: 0; }
h1, h2, h3 { font-family: 'Cormorant Garamond', Georgia, serif; color: #2A211B; font-weight: 600; }
.cover { height: 9.3in; display: flex; flex-direction: column; justify-content: space-between; border-top: 4px solid #C49A5E; padding-top: .6in; page-break-after: always; }
.cover img.logo { width: 3.1in; }
.cover > div:first-child { background: #F9EBE8; border-bottom: 1.5px solid #EFD3CE; padding: .3in .35in .22in; }
.cover .eyebrow { font-size: 10pt; letter-spacing: .28em; text-transform: uppercase; color: #A8703F; margin: 0 0 8px; }
.cover h1 { font-size: 34pt; line-height: 1.08; margin: 0 0 14px; }
.cover .sum { font-size: 13pt; color: #5c4d42; max-width: 5.6in; }
.cover .who { font-size: 10.5pt; color: #7D6E62; }
.cover .me { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; margin-top: 18px; }
.cover .me div { border-bottom: 1px solid #b9a594; padding-bottom: 4px; font-size: 9pt; letter-spacing: .16em; text-transform: uppercase; color: #7D6E62; height: 40px; display: flex; align-items: flex-end; }
.cover .by { font-size: 11pt; } .cover .by strong { font-weight: 600; color: #2A211B; }
.page { page-break-after: always; }
h2.mod { font-size: 26pt; margin: 0 0 4px; } .modhead { border-top: 3px solid #C49A5E; padding-top: 16px; margin-bottom: 14px; page-break-before: always; }
.modhead .kicker { margin: 0; }
.kicker { font-size: 8.5pt; letter-spacing: .22em; text-transform: uppercase; color: #A8703F; margin: 0 0 2px; font-weight: 500; }
.obj li { margin-bottom: 3px; }
.lesson { margin: 0 0 22px; padding-top: 14px; border-top: 1px solid #e3d6c6; }
.lesson h3 { font-size: 17pt; margin: 0 0 4px; line-height: 1.15; }
.sum { color: #7D6E62; font-style: italic; margin: 0 0 8px; }
.keys, .reading, .setup, .intro { margin: 6px 0 10px; }
.keys h3 { font-family: 'Jost', sans-serif; font-size: 10pt; letter-spacing: .14em; text-transform: uppercase; color: #8A5A31; margin: 10px 0 4px; font-weight: 500; }
.keys ul, .reading ul { margin: 4px 0 8px 18px; padding: 0; }
blockquote { margin: 8px 0; padding: 8px 14px; border-left: 3px solid #C49A5E; background: #F9EBE8; font-family: 'Cormorant Garamond', serif; font-size: 13pt; font-style: italic; }
p { margin: 0 0 7px; }
.flabel { font-size: 9pt; font-weight: 500; letter-spacing: .12em; text-transform: uppercase; color: #5c4d42; margin: 12px 0 2px; }
.field { break-inside: avoid; }
.lines span { display: block; height: 26px; border-bottom: 1px solid #c9b8a6; }
.choices { display: flex; flex-wrap: wrap; gap: 6px 18px; margin: 4px 0 0; }
.box { display: inline-block; width: 11px; height: 11px; border: 1.2px solid #8A5A31; margin-right: 7px; vertical-align: -1px; }
.opts { list-style: none; padding: 0; margin: 4px 0 0; } .opts li { margin: 0 0 5px; padding-left: 18px; text-indent: -18px; }
.note { font-size: 9pt; color: #7D6E62; font-style: italic; }
table { border-collapse: collapse; width: 100%; margin: 8px 0; font-size: 9.5pt; }
th, td { border: 1px solid #dccbb8; padding: 5px 6px; vertical-align: middle; text-align: left; }
th { background: #F9EBE8; font-weight: 500; } .c { text-align: center; width: 34px; }
.scores td { height: 30px; } table { break-inside: auto; } tr { break-inside: avoid; }
.howto h2 { font-size: 24pt; margin: 0 0 10px; } .howto ul { margin: 6px 0 12px 18px; padding: 0; } .howto li { margin-bottom: 5px; }
.sig { margin-top: 26px; } .sig img { height: 58px; } .sig p { margin: 0; font-size: 10pt; } .sig .t { color: #7D6E62; font-size: 9pt; }
.end { page-break-before: always; text-align: center; padding-top: 2.4in; }
.end img { width: 2.4in; } .end p { color: #7D6E62; }
"""

FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@400;500&display=swap" rel="stylesheet">'

def workbook(name):
    c = course_info(name); d = c["dir"]
    mods = [(n, t, load(n, d)) for n, t in c["modules"].items()]
    has_assess = any(l["body"].get("assessment") for _, _, m in mods for l in m.LESSONS)
    logo = (ROOT / "logo-3d.png").resolve().as_uri(); sig = (ROOT / "academy/assets/signature-certificate.png").resolve().as_uri()
    parts = [f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>{e(c["title"])} · Course Workbook</title>{FONTS}<style>{CSS}</style></head><body>',
      f'''<section class="cover"><div><img class="logo" src="{logo}" alt="Cut the Crap Leadership™"></div>
      <div><p class="eyebrow">Course Workbook</p><h1>{e(c["title"])}</h1><p class="sum">{e(c["summary"])}</p>
      <p class="who">For individual leaders, for organizations training their teams, and for professional development.</p></div>
      <div><p class="by"><strong>Dr. Karen Hamilton, DSL</strong> · Cut the Crap Leadership™ Academy</p>
      <div class="me"><div>Name</div><div>Organization or team</div><div>Date started</div><div>Date completed</div></div></div></section>''',
      f'''<section class="page howto"><h2>How to use this workbook</h2>
      <p>This workbook goes with the online course in the Cut the Crap Leadership™ Academy. Keep it beside you as you work through each module.</p>
      <ul><li><strong>Lessons:</strong> the key points from each video are here, with room for your notes.</li>
      <li><strong>From the Book:</strong> the short readings are printed in full.</li>
      <li><strong>Your Turn:</strong> the same worksheets you complete in the Academy, with room to write by hand. Your answers in the Academy are saved to your account; this copy is yours to keep, bring to a team meeting or file with your professional development records.</li>
      {'<li><strong>Snapshot:</strong> score the twelve statements, then average each letter. Higher scores mean more obstruction.</li>' if has_assess else ''}
      <li><strong>Workplace scenarios:</strong> mark the choice you would make. Work through the scenario in the Academy to see the feedback on each choice.</li>
      <li><strong>Quizzes</strong> are taken online and graded automatically.</li></ul>
      <p>Rate behaviors and systems, never people. Write what you have seen, not what you assume.</p>
      <div class="sig"><img src="{sig}" alt="Signature of Dr. Karen D. Hamilton"><p>Dr. Karen D. Hamilton, DSL</p><p class="t">Founder, Cut the Crap Leadership™ Academy</p></div></section>''']
    for n, t, m in mods:
        objs = getattr(m, "OBJECTIVES", [])
        parts.append(f'<header class="modhead"><p class="kicker">Module {n}</p><h2 class="mod">{e(t)}</h2>' +
                     ('<p class="flabel">In this module you will</p><ol class="obj">' + "".join(f"<li>{e(o)}</li>" for o in objs) + '</ol>' if objs else '') + '</header>')
        parts.extend(lesson_html(l, n, i) for i, l in enumerate(m.LESSONS, 1))
    parts.append(f'<section class="end"><img src="{logo}" alt=""><p>Cut the crap. Keep the care. Do the work.</p><p>cutthecrapleadership.com</p>'
                 f'<p style="font-size:8.5pt;margin-top:30px">© {datetime.date.today().year} Dr. Karen Hamilton. Cut the Crap Leadership™ is a trademark of Dr. Karen Hamilton. For the personal use of the learner named on the cover. Please don’t copy or share.</p></section></body></html>')
    return c, "".join(parts)

if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/workbooks"); out.mkdir(parents=True, exist_ok=True)
    for name in (sys.argv[2:] or COURSES):
        c, doc = workbook(name)
        (out / f'{c["slug"]}-workbook.html').write_text(doc); print(c["slug"], len(doc))
