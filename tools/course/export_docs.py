"""Exports each module as an HTML document (for Google Docs): lessons, video scripts, readings,
scenarios, activities and the quiz answer key. Run: python3 tools/course/export_docs.py OUTDIR"""
import sys, pathlib, html
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build import load, load_course

NAMES = {1: "Cut Complacency", 2: "Cut Red Tape", 3: "Cut Assumptions", 4: "Cut Politics",
         5: "Say the Real Thing", 6: "Ask, Then Let Them Teach You", 7: "Guard the Standard",
         8: "Stop Carrying What Isn't Yours"}
KIND = {"video": "Video", "reading": "Reading", "scenario": "Workplace scenario", "activity": "Activity", "quiz": "Quiz"}
CSS = """body{font-family:Georgia,serif;color:#3B302A;font-size:11pt;line-height:1.5}
h1{font-family:Georgia,serif;color:#2A211B;font-size:24pt;margin-bottom:2pt}
h2{color:#8A5A31;font-size:16pt;border-bottom:1px solid #DCC3A6;padding-bottom:3pt;margin-top:22pt}
h3{color:#2A211B;font-size:12pt;margin-bottom:2pt}.meta{color:#7D6E62;font-size:9.5pt}
.label{color:#A8703F;font-size:9pt;font-weight:bold;letter-spacing:1pt;text-transform:uppercase;margin-top:12pt}
table{border-collapse:collapse}td,th{border:1px solid #DCC3A6;padding:4pt;vertical-align:top}th{background:#F4ECE0}
blockquote{border-left:3px solid #C49A5E;margin-left:0;padding-left:10pt;color:#3B302A}.key{color:#2E6B3F;font-weight:bold}"""
e = html.escape

def lesson_html(l):
    b, out = l["body"], []
    out.append(f'<h2>{e(l["title"])}</h2><p class="meta">{KIND.get(l["kind"], l["kind"])} · {l["minutes"]} min</p>')
    if b.get("summary"): out.append(f'<p><em>{e(b["summary"])}</em></p>')
    if l["kind"] == "video":
        out.append('<p class="label">Video script (read aloud)</p>' + b.get("transcript", ""))
        if b.get("after"): out.append('<p class="label">On-screen notes below the video</p>' + b["after"])
        for c in b.get("check", []):
            out.append('<p class="label">Quick check</p><p><strong>' + e(c["q"]) + '</strong></p><ol type="A">' +
                       "".join(f'<li{" class=\"key\"" if i == c["answer"] else ""}>{e(o)}{" ✓" if i == c["answer"] else ""}</li>' for i, o in enumerate(c["options"])) +
                       f'</ol><p class="meta">If right: {e(c["right"])}<br>If wrong: {e(c["wrong"])}</p>')
    elif l["kind"] == "reading":
        out.append(b.get("html", ""))
    elif l["kind"] == "scenario":
        out.append('<p class="label">Setup</p>' + b.get("setup", ""))
        for i, s in enumerate(b.get("steps", []), 1):
            out.append(f'<h3>Decision {i}: {e(s["q"])}</h3><ul>' + "".join(
                f'<li{" class=\"key\"" if o["ok"] else ""}>{e(o["text"])}{" ✓ (best choice)" if o["ok"] else ""}<br><span class="meta">{e(o["feedback"])}</span></li>' for o in s["options"]) + '</ul>')
        out.append(b.get("close", ""))
    elif l["kind"] == "activity":
        out.append(b.get("intro", ""))
        out.append('<table><tr><th>Prompt</th><th>Response</th></tr>' + "".join(
            f'<tr><td>{e(f["label"])}{"<br><span class=meta>Options: " + e(" / ".join(f["choices"])) + "</span>" if f.get("choices") else ""}</td><td style="width:45%">&nbsp;</td></tr>' for f in b.get("fields", [])) + '</table>')
    elif l["kind"] == "quiz":
        out.append('<p class="label">Answer key (students never see the correct answers until they submit)</p>')
        for i, q in enumerate(b.get("questions", []), 1):
            out.append(f'<p><strong>{i}. {e(q["q"])}</strong></p><ol type="A">' + "".join(
                f'<li{" class=\"key\"" if j == q["answer"] else ""}>{e(o)}{" ✓" if j == q["answer"] else ""}</li>' for j, o in enumerate(q["options"])) +
                f'</ol><p class="meta">Explanation: {e(q["explain"])}</p>')
    return "".join(out)

def module_doc(n, d=None, names=None, ctitle="Cut the CRAP Leadership™: The Art of Leading with Clarity"):
    names = names or NAMES
    m = load(n, d); mins = sum(l["minutes"] for l in m.LESSONS)
    head = (f'<h1>Module {n}: {e(names[n])}</h1><p class="meta">{e(ctitle)} · '
            f'{len(m.LESSONS)} lessons · about {mins} minutes</p><p class="label">Learning objectives</p><ol>' +
            "".join(f"<li>{e(o)}</li>" for o in m.OBJECTIVES) + "</ol>"
            '<p class="label">Lessons in this module</p><ol>' + "".join(f'<li>{e(l["title"])} ({KIND.get(l["kind"])}, {l["minutes"]} min)</li>' for l in m.LESSONS) + "</ol>")
    return f'<html><head><meta charset="utf-8"><style>{CSS}</style></head><body>{head}{"".join(lesson_html(l) for l in m.LESSONS)}</body></html>', mins, len(m.LESSONS)

def export_course(dirname, out):
    d = pathlib.Path(__file__).parent / dirname; c = load_course(d); out = pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    for n in c.MODULES:
        doc, mins, cnt = module_doc(n, d, c.MODULES, c.TITLE); (out / f"{dirname}-module-{n}.html").write_text(doc); print(n, cnt, mins)

if __name__ == "__main__" and len(sys.argv) > 2 and sys.argv[1] == "--course":
    export_course(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else "/home/claude/coursedocs"); sys.exit()
if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "/tmp/coursedocs"); out.mkdir(parents=True, exist_ok=True)
    rows = []
    for n in range(1, 9):
        doc, mins, cnt = module_doc(n)
        (out / f"module-{n}.html").write_text(doc); rows.append((n, cnt, mins))
    ov = (f'<html><head><meta charset="utf-8"><style>{CSS}</style></head><body><h1>Course Overview</h1>'
          '<p class="meta">Cut the CRAP Leadership™: The Art of Leading with Clarity · Dr. Karen D. Hamilton, DSL</p>'
          f'<p>{sum(r[1] for r in rows)} lessons · about {round(sum(r[2] for r in rows)/60, 1)} hours of instruction · 8 quizzes (80% to pass) · certificate of completion.</p>'
          '<table><tr><th>Module</th><th>Lessons</th><th>Minutes</th></tr>' + "".join(f'<tr><td>Module {n}: {e(NAMES[n])}</td><td>{c}</td><td>{mi}</td></tr>' for n, c, mi in rows) + '</table>'
          '<h2>How every module is built</h2><ol><li>Opening video</li><li>Two teaching lessons, each with a quick check</li><li>From the Book: a short reading with page numbers</li><li>Workplace scenario with three decisions</li><li>Tool lesson</li><li>Your Turn activity (saved and printable)</li><li>Eight-question quiz</li><li>Close video with this week\'s assignment</li></ol>'
          '<h2>Course-wide pieces</h2><ul><li><strong>CRAP Self-Assessment</strong>: twelve statements at the start (Module 1) and again at the end (Module 8). Students see their before-and-after scores for C, R, A and P side by side.</li>'
          '<li><strong>Capstone</strong>: the "90 Days of Visible Change" plan in Module 8.</li><li><strong>Course evaluation</strong>: rating, recommendation, feedback and permission to quote. Results appear in the Business Portal under Course Progress.</li></ul>'
          '<h2>Recording the videos</h2><p>Each module document contains the full script for every video. Read the script as written, or use it as talking points. Once a video is recorded and its link is added to the lesson, it replaces the "Video coming soon" placeholder.</p></body></html>')
    (out / "overview.html").write_text(ov)
    print(rows)
