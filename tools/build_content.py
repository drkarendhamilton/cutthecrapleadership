"""Builds the About page, the blog index and blog posts, using coaching.html as the page shell.
Run: python3 tools/build_content.py   (from the repo root)
To add a post: add an entry to POSTS (newest first), run this script, and add the URL to sitemap.xml.
"""
import re, html, json

SITE = 'https://cutthecrapleadership.com/'
shell = open('coaching.html').read()
HEAD = shell[:shell.index('</head>')]
# inner pages get their own structured data, not the homepage's Book schema
HEAD = re.sub(r'<script type="application/ld\+json">.*?</script>\s*', '', HEAD, flags=re.S)
NAV = shell[shell.index('</head>') + 7:shell.index('</nav>') + 6]
NAV = NAV.replace(' aria-current="page" class="is-current"', '')
TAIL = shell[shell.index('<footer class="grand-footer">'):]

EXTRA_CSS = '''<style>
  .prose { max-width: 720px; margin: 0 auto; font-size: 18px; line-height: 1.75; color: var(--text); }
  .prose h2 { font-family: 'Cormorant Garamond', serif; font-weight: 500; font-size: clamp(30px, 3.4vw, 40px); color: var(--espresso); margin: 46px 0 14px; line-height: 1.15; }
  .prose h3 { font-family: 'Cormorant Garamond', serif; font-weight: 500; font-size: 26px; color: var(--espresso); margin: 30px 0 8px; }
  .prose p { margin: 0 0 18px; }
  .prose ul, .prose ol { margin: 0 0 20px 22px; }
  .prose li { margin-bottom: 8px; }
  .prose strong { color: var(--espresso); font-weight: 500; }
  .prose a { color: var(--camel-dark); }
  /* "crap" dictionary definition */
  .prose .define { position: relative; z-index: 1; max-width: 720px; margin: 30px 0 34px; padding: 34px 40px 32px; background: var(--satin); border-left: 2px solid var(--gold); }
  .define .dw { font-family: 'Cormorant Garamond', serif; font-size: 44px; font-weight: 600; color: var(--espresso); line-height: 1.1; }
  .define .dp { font-size: 20px; font-weight: 400; color: var(--muted); margin-left: 10px; }
  .define .dpos { font-family: 'Jost', sans-serif; font-size: 13px; font-style: italic; font-weight: 400; letter-spacing: 0.04em; color: var(--camel); margin-left: 10px; }
  .define .ds { font-family: 'Cormorant Garamond', serif; font-size: 27px; line-height: 1.4; color: var(--espresso); margin: 10px 0 6px; }
  .define .ds em { color: var(--camel); }
  .define .dsrc { font-size: 12px; font-weight: 500; letter-spacing: 0.24em; text-transform: uppercase; color: var(--camel); }
  .define .dm { margin: 20px 0 0; padding-top: 18px; border-top: 1px solid var(--sand); color: var(--text); font-size: 17px; }
  .define .dm cite { display: block; margin-top: 8px; font-style: normal; font-size: 12px; letter-spacing: 0.2em; text-transform: uppercase; color: var(--muted); }
  @media (max-width: 520px) { .define { padding: 26px 24px; } .define .dw { font-size: 36px; } .define .ds { font-size: 23px; } }
  .prose .pq { font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 27px; line-height: 1.4; color: var(--espresso); border-left: 2px solid var(--gold); padding: 4px 0 4px 24px; margin: 34px 0; }
  .prose .box { background: var(--satin); border-top: 2px solid var(--camel); padding: 28px 30px; margin: 34px 0; }
  .prose .box h3 { margin-top: 0; }
  .post-meta { font-size: 13px; letter-spacing: .22em; text-transform: uppercase; color: var(--camel-dark); }
  .prose .post-sign { margin: 34px 0 0; }
  .prose .post-sign img { display: block; width: 230px; max-width: 70%; height: auto; }
  .post-end { max-width: 720px; margin: 50px auto 0; padding-top: 30px; border-top: 1px solid var(--line); display: flex; gap: 14px; flex-wrap: wrap; }
  .post-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
  .post-list a { display: block; text-decoration: none; background: #fff; border-top: 2px solid var(--camel); padding: 34px 30px; transition: transform .5s cubic-bezier(.2,.7,.2,1), box-shadow .5s; }
  .post-list a:hover { transform: translateY(-6px); box-shadow: 0 26px 50px rgba(74,48,26,.12); }
  .post-list .k { font-family: 'Cormorant Garamond', serif; font-style: italic; font-size: 20px; color: var(--gold); }
  .post-list h3 { font-family: 'Cormorant Garamond', serif; font-weight: 500; font-size: 28px; color: var(--espresso); margin: 6px 0 10px; line-height: 1.15; }
  .post-list p { color: var(--muted); font-size: 16px; }
  .post-list .more { display: inline-block; margin-top: 14px; font-size: 13px; letter-spacing: .2em; text-transform: uppercase; color: var(--camel-dark); }
  .about-grid { display: grid; grid-template-columns: .8fr 1.2fr; gap: 64px; align-items: start; }
  .about-grid img { width: 100%; height: auto; display: block; border-top: 2px solid var(--gold); box-shadow: 0 30px 60px rgba(74,48,26,.12); }
  .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; text-align: center; }
  .stats strong { display: block; font-family: 'Cormorant Garamond', serif; font-weight: 500; font-size: 54px; color: var(--camel); line-height: 1; }
  .stats span { font-size: 14px; color: var(--muted); }
  @media (max-width: 900px) {
    .post-list, .about-grid { grid-template-columns: 1fr; gap: 32px; }
    .stats { grid-template-columns: 1fr 1fr; }
    .prose { font-size: 17px; }
  }
</style>'''


def esc(s):
    return html.escape(s, quote=True)


def page(fname, title, desc, body, schema, og_type='website', image='og-image.jpg?v=5'):
    url = SITE + fname
    head = HEAD
    head = re.sub(r'<title>.*?</title>', f'<title>{esc(title)}</title>', head)
    head = re.sub(r'<meta name="description"[^>]*>', f'<meta name="description" content="{esc(desc)}">', head)
    head = re.sub(r'<meta property="og:title"[^>]*>', f'<meta property="og:title" content="{esc(title)}">', head)
    head = re.sub(r'<meta property="og:description"[^>]*>', f'<meta property="og:description" content="{esc(desc)}">', head)
    head = re.sub(r'<meta property="og:type"[^>]*>', f'<meta property="og:type" content="{og_type}">', head)
    head = re.sub(r'<meta property="og:url"[^>]*>', f'<meta property="og:url" content="{url}">', head)
    head = re.sub(r'<meta property="og:image" [^>]*>', f'<meta property="og:image" content="{SITE}{image}">', head)
    head = re.sub(r'<link rel="canonical"[^>]*>\s*', '', head)
    head += f'<link rel="canonical" href="{url}">\n'
    head += '<script type="application/ld+json">\n' + json.dumps(schema, indent=1, ensure_ascii=False) + '\n</script>\n'
    doc = head + EXTRA_CSS + '\n</head>' + NAV + '\n' + body + '\n' + TAIL
    open(fname, 'w').write(doc)
    print('built', fname)


AUTHOR = {"@type": "Person", "name": "Dr. Karen Hamilton", "honorificSuffix": "DSL",
          "url": SITE + "about.html", "image": SITE + "karen.jpg",
          "jobTitle": "Executive leadership consultant and coach, university chancellor, professor and author"}

# ------------------------------------------------------------------ ABOUT
about_body = '''
<header class="page-hero">
  <div class="wrap">
    <div>
      <div class="eyebrow">About Dr. K</div>
      <h1 class="display">Dr. Karen Hamilton, <em>DSL</em></h1>
      <p class="lede">Executive leadership consultant and coach, university chancellor, professor, and author of <em>Cut the Crap Leadership</em>. Helping leaders and their teams cut what slows them down and lead with clarity, candor and care.</p>
      <div class="ctas"><a href="book-now.html" class="btn">Book Dr. K</a><a href="index.html#book" class="btn ghost" style="color:var(--espresso)">See the Book</a></div>
    </div>
    <aside class="side reveal">
      <h3>At a glance</h3>
      <ul>
        <li><strong>Degree:</strong> Doctor of Strategic Leadership (DSL)</li>
        <li><strong>Today:</strong> executive leadership consultant and coach; university chancellor; professor; director of degree-based programs at a nonprofit</li>
        <li><strong>Before:</strong> Vice President of Academic Affairs; Dean of Doctoral Programs; Dean of Business and Online Programs</li>
        <li><strong>Books:</strong> Cut the Crap Leadership; The Christian Millennial</li>
        <li><strong>Works with:</strong> leaders and teams everywhere</li>
      </ul>
    </aside>
  </div>
</header>

<section class="block">
  <div class="wrap about-grid">
    <img class="reveal" src="karen.jpg?v=8" alt="Dr. Karen Hamilton, author of Cut the Crap Leadership" loading="lazy">
    <div class="prose reveal" style="margin:0">
      <h2 style="margin-top:0">She led her first team at fifteen.</h2>
      <p>Before she had a title, Karen Hamilton had a team. That early start set the pattern for everything since: step in, see what is actually getting in the way, and do something about it.</p>
      <p>She has served as Vice President of Academic Affairs, Dean of Doctoral Programs, and Dean of Business and Online Programs across many institutions. She has turned failing programs around, built a university from zero students, built 36 degree programs from the ground up, and led more than 100 doctoral candidates to their defense.</p>
      <p>Today she is an executive leadership consultant and coach, a university chancellor, a professor, a director of degree-based programs at a nonprofit, an award-winning educator, and a mentor through nonprofit and workforce training programs. People who work with her usually just call her Dr. K.</p>
      <div class="pq">&ldquo;I have seen leadership from every seat in the room: the seat where the crap gets done to you, and the seat where you decide whether to keep doing it to someone else.&rdquo;</div>
      <h2>Why Cut the Crap Leadership</h2>
      <p>Most leadership advice tells you what to add: another meeting, another policy, another strategy. After years of watching good teams stall, Dr. K saw the same four things standing in the way again and again: <strong>Complacency, Red Tape, Assumptions and Politics</strong>. Cut the Crap Leadership is her framework for removing them, written for every workplace and built so a leader can use it on Monday morning.</p>
      <aside class="define" aria-label="Dictionary definition of crap">
      <div class="dw">crap<span class="dp">&#92;&#712;krap&#92;</span><span class="dpos">noun</span></div>
      <p class="ds">nonsense, rubbish; <em>also</em>: stuff</p>
      <div class="dsrc">&mdash; Merriam-Webster Dictionary</div>
      <p class="dm">&ldquo;That is exactly what I mean by crap: the nonsense we have stopped questioning, the rubbish that piles up in our systems, and the stuff we keep carrying because no one decided to put it down. It is never the people, and it is never the standard.&rdquo;<cite>From the Introduction to Cut the Crap Leadership</cite></p>
    </aside>
      <h2>Work with Dr. K</h2>
      <ul>
        <li><a href="speaking.html">Keynotes and speaking</a> for conferences, leadership teams, universities and nonprofits</li>
        <li><a href="workshops.html">Team workshops</a> that put the framework to work on your real problems</li>
        <li><a href="coaching.html">Leadership coaching</a>, one-on-one or in small groups</li>
        <li><a href="academy/store.html">The Academy</a> for self-paced learning</li>
        <li><a href="book-clubs.html">Book clubs</a> and <a href="bulk-orders.html">team copies</a> of the book</li>
      </ul>
    </div>
  </div>
</section>

<section class="block alt">
  <div class="wrap">
    <div class="stats stagger">
      <div><strong>15+</strong><span>Years of executive leadership</span></div>
      <div><strong>100+</strong><span>Doctoral candidates led to defense</span></div>
      <div><strong>36</strong><span>Degree programs built from the ground up</span></div>
      <div><strong>35%</strong><span>Student retention gain as chief academic officer</span></div>
    </div>
    <div class="post-end" style="justify-content:center;border:0">
      <a href="book-now.html" class="btn">Book Dr. K</a><a href="self-assessment.html" class="btn ghost" style="color:var(--espresso)">Take the Free Self-Assessment</a>
    </div>
  </div>
</section>
'''
about_schema = {"@context": "https://schema.org", "@type": "ProfilePage", "url": SITE + "about.html",
                "mainEntity": dict(AUTHOR, **{"description": "Executive leadership consultant and coach, university chancellor, professor, nonprofit director of degree-based programs, former Vice President of Academic Affairs and Dean of Doctoral Programs, and author of Cut the Crap Leadership.",
                                      "knowsAbout": ["Leadership", "Organizational culture", "Higher education leadership", "Team development"],
                                      "sameAs": ["https://www.youtube.com/channel/UC2I4Iaj7enA2HZBRs8jnZ7A", "https://www.linkedin.com/in/dr-karen-hamilton-dsl-07b77133/"]})}
page('about.html', 'About Dr. Karen Hamilton, DSL | Cut the Crap Leadership',
     'Meet Dr. Karen Hamilton, DSL: executive leadership consultant and coach, university chancellor, professor, former VP of Academic Affairs, and author of Cut the Crap Leadership.',
     about_body, about_schema, og_type='profile', image='karen.jpg')

# ------------------------------------------------------------------ POSTS
POSTS = [
 dict(slug='blog-unhealed-hurt-leadership-decisions.html', k='Assumptions',
      title='How Unhealed Hurt Affects Leadership Decisions (and How to Check Yourself)',
      h1='How unhealed hurt affects leadership decisions: <em>is it the facts, or an old wound?</em>',
      desc='Old hurts can quietly shape how a leader reads people. How to notice it, and six honest questions to check whether a judgment is about facts or an old wound.',
      teaser='Some of the assumptions that cost leaders the most never started at work. They started in an old hurt.',
      date='2026-12-17',
      body='''
<p>Some of the assumptions that cost leaders the most never started at work. They started in an old hurt.</p>
<p>A boss who took credit for your work. A colleague who smiled in the meeting and undercut you after it. A team that let you down when you needed them most. You moved on. You got promoted. You told yourself it was behind you. But if you are honest, part of you may still be reading new people through that old story. That is how unhealed hurt affects leadership decisions: quietly, and usually without you noticing.</p>
<p>I know what it feels like to be on the receiving end of an assumption. I was often the youngest person in the room, and I could watch people decide what I was worth before I finished a sentence. That taught me to be ruthless about not doing it to anyone else. It also taught me something harder. Being underestimated, overlooked or betrayed does not make you immune. Sometimes it makes you more at risk, because the hurt makes the old story feel like wisdom.</p>

<h2>How unhealed hurt shows up in leadership decisions</h2>
<p>An old wound rarely announces itself. It dresses up as instinct. Here is what it can look like:</p>
<ul>
<li><strong>You expect betrayal before anyone has earned it.</strong> A new team member asks a lot of questions, and you hear a challenge to your authority.</li>
<li><strong>One small thing feels enormous.</strong> A missed deadline lands as disrespect, because it sounds like someone who once did not respect you.</li>
<li><strong>You hold on to control you should give away.</strong> Delegating feels risky, because the last time you trusted someone, it cost you.</li>
<li><strong>You decide who someone is in the first week.</strong> They remind you of somebody, and the file is closed before they have done anything.</li>
<li><strong>You avoid the hard conversation.</strong> Not because it isn&rsquo;t needed, but because the last one went badly and you are still carrying it.</li>
</ul>
<p>None of that makes you a bad leader. It makes you a human one. But the people you lead should not have to pay for a hurt they did not cause.</p>

<div class="pq">The person in front of you deserves to be judged on what they did, not on what someone else did to you.</div>

<h2>Is this about the facts, or about an old hurt?</h2>
<p>My favorite question in leadership is three words long: <em>How do you know?</em> I spent years asking it of doctoral candidates who wanted to write the conclusion before they collected the data. Leaders need it just as much, and the first person we need to ask is ourselves.</p>
<p>A lesson I carry from a mentor who has challenged me: the first difficult conversation may need to happen inside the leader before it happens across the desk. Before you make a call about a person, take five honest minutes with these questions:</p>
<ol>
<li><strong>What have I actually seen?</strong> Not heard secondhand. Not sensed. Seen.</li>
<li><strong>Who does this person remind me of?</strong> If an answer comes quickly, pay attention to it.</li>
<li><strong>Am I reacting to a fact or to a fear?</strong></li>
<li><strong>Would I read this the same way if someone else had done it?</strong></li>
<li><strong>Am I speaking from conviction or from an old wound?</strong></li>
<li><strong>What would change my mind, and have I gone looking for it?</strong></li>
</ol>
<p>Sometimes the answers will confirm that you read the situation right. Good. Act on it, clearly and fairly. Other times you will find that the strongest evidence in your head is a memory, not a fact. That is the moment to slow down, ask the person, and let the facts in front of you do the deciding.</p>

<h2>The leader goes first</h2>
<p>I have had to question my own first impressions and admit that confidence can sound like certainty even when a fact is missing. That is not weakness. That is the job. A caring leader is not the one who never makes a wrong read. It is the one who catches it before somebody else pays the price.</p>
<p>And here is the part that takes courage. Some hurts are bigger than a five-minute check. If you notice the same old story showing up again and again, that is not a sign you are broken. It is a sign the hurt is worth working through with a coach, a counselor or a trusted mentor who cares enough to tell you the truth.</p>
<p>Stop carrying what isn&rsquo;t yours. That old wound was never your team&rsquo;s to carry either.</p>

<div class="box">
<h3>Cut This</h3>
<p>The &ldquo;I already know how this goes&rdquo; reaction. When a new person or situation feels familiar, treat that feeling as a question, not a verdict.</p>
<h3>Do This</h3>
<p>Pick one person on your team you made up your mind about quickly. This week, write down only what you have actually seen them do. Then have one real conversation that starts with: &ldquo;I may be reading this wrong. Tell me what I&rsquo;m missing.&rdquo;</p>
<h3>The Tool</h3>
<p>If the same story keeps showing up in how you lead, you do not have to sort it out alone. <a href="coaching.html">Leadership coaching with Dr. K</a> gives you a candid thinking partner to look at it honestly and lead from what is true.</p>
</div>

<p>Your team deserves a leader who sees them clearly. So do you. Start with one person, this week.</p>
'''),
 dict(slug='blog-complacency-in-leadership.html', k='Complacency',
      title='Complacency in Leadership: 6 Signs Your Team Is Coasting',
      h1='Complacency in leadership: <em>6 signs your team is coasting.</em>',
      desc='Complacency rarely looks like laziness. Six warning signs that your team is coasting on yesterday’s success, and what a leader can cut this week.',
      teaser='It rarely looks like laziness. It looks like a team that used to win and stopped asking why.',
      date='2026-12-06',
      body='''
<p>Complacency is the most comfortable problem a team can have. Nothing is on fire. The numbers are fine. People are pleasant. And that is exactly why it is so dangerous: complacency does not announce itself. It looks like stability right up until it looks like decline.</p>
<p>In Cut the Crap Leadership, complacency is the first of four things leaders have to cut, because it is the one that quietly protects all the others. Here is how to spot it.</p>

<h2>Six signs your team is coasting</h2>
<h3>1. &ldquo;That&rsquo;s how we&rsquo;ve always done it&rdquo; ends conversations</h3>
<p>The phrase itself is not the problem. The problem is when it works, when it closes the discussion instead of opening it. Healthy teams can explain <em>why</em> they do something, not just that they always have.</p>
<h3>2. Your best ideas are more than two years old</h3>
<p>Ask your team to name the last real improvement they made to how the work gets done. If everyone points to the same project from years ago, you are living off past success.</p>
<h3>3. Meetings report status but never change anything</h3>
<p>If a recurring meeting could be replaced by an email and nobody would notice, it is a ritual, not a tool.</p>
<h3>4. Feedback has gone quiet</h3>
<p>Silence is not agreement. When people stop raising concerns, it usually means they have decided it is not worth the effort.</p>
<h3>5. Your strongest performers seem restless</h3>
<p>High performers feel complacency first. When they start asking about other roles, or simply go quiet, pay attention.</p>
<h3>6. Results are &ldquo;fine&rdquo;</h3>
<p>Fine is the word a complacent team uses for results nobody is proud of and nobody wants to look at too closely.</p>

<div class="pq">Stop protecting yesterday&rsquo;s success. It already did its job.</div>

<div class="box">
<h3>Cut This</h3>
<p>One recurring meeting, report or process that exists only because it always has. Remove it for 30 days and see who misses it.</p>
<h3>Do This</h3>
<p>At your next team meeting, ask: &ldquo;If we were starting from scratch today, what would we stop doing?&rdquo; Write down every answer without defending anything.</p>
<h3>The Tool</h3>
<p>Take the free <a href="self-assessment.html">CRAP Leadership Self-Assessment</a> to see how complacency scores against red tape, assumptions and politics on your team.</p>
</div>

<p>Complacency is not a character flaw. It is what success turns into when nobody keeps asking hard questions. Your job as the leader is to keep asking them.</p>
'''),
 dict(slug='blog-cut-red-tape.html', k='Red Tape',
      title='How to Cut Red Tape Without Losing Accountability',
      h1='How to cut red tape <em>without losing accountability.</em>',
      desc='Not every rule is red tape, and not every approval is waste. A practical way for leaders to remove bureaucracy while keeping the accountability that matters.',
      teaser='Not every rule is red tape. Here is how to tell the difference, and what to remove first.',
      date='2026-12-06',
      body='''
<p>Every leader says they hate red tape. Most of them also created some of it. Rules usually start for a good reason: something went wrong once, and someone made sure it would not happen again. The trouble is that the rule stays long after the reason is gone.</p>
<p>The goal is not to tear down every policy. Some structure protects people, money and quality. The goal is to remove the barriers that slow good work down without making anyone more accountable.</p>

<h2>Red tape or real accountability?</h2>
<p>Ask three questions about any rule, form or approval step:</p>
<ol>
<li><strong>What problem does this prevent?</strong> If nobody can name it, that is your first clue.</li>
<li><strong>Has that problem happened since?</strong> If the rule has prevented nothing in years, it may be guarding against a risk that no longer exists.</li>
<li><strong>Who actually reads it?</strong> Approvals that get signed without being read are not oversight. They are delay with a signature.</li>
</ol>
<p>If a step fails all three, it is red tape. If it passes even one, it may be worth keeping, but perhaps in a lighter form.</p>

<h2>Where red tape hides</h2>
<ul>
<li><strong>Approval chains</strong> where three people sign off on a decision one person could make</li>
<li><strong>Reports</strong> that are written every month and read by no one</li>
<li><strong>Forms</strong> that ask for information the organization already has</li>
<li><strong>&ldquo;Check with me first&rdquo;</strong> rules that turn a leader into a bottleneck</li>
</ul>

<div class="pq">Remove barriers without losing accountability. Those are not opposites.</div>

<h2>Replace control with clarity</h2>
<p>Most red tape exists because leaders do not trust that people know what good looks like. The fix is not more approvals. It is clearer expectations. When people know the goal, the limits and who owns the decision, you can remove most of the steps in between and still hold everyone accountable for the result.</p>

<div class="box">
<h3>Cut This</h3>
<p>One approval step that nobody has ever rejected. If it always says yes, it is not doing anything.</p>
<h3>Do This</h3>
<p>Ask your team: &ldquo;What is one rule that slows you down every week?&rdquo; Pick one answer and fix it within 30 days, so people see that asking works.</p>
<h3>The Tool</h3>
<p>Run the three questions above on your own team&rsquo;s processes, or bring Dr. K in for a <a href="workshops.html">team workshop</a> to do it together.</p>
</div>
'''),
 dict(slug='blog-office-politics-favoritism.html', k='Politics',
      title='Office Politics: How Leaders Stop Favoritism Before It Spreads',
      h1='Office politics: <em>how leaders stop favoritism before it spreads.</em>',
      desc='Office politics grow wherever decisions feel unfair or unclear. How leaders can spot favoritism and personal agendas, and replace them with clear, fair decisions.',
      teaser='Politics grow wherever decisions feel unclear. Leaders can take away the soil.',
      date='2026-12-06',
      body='''
<p>Nobody puts &ldquo;office politics&rdquo; in a job description, yet almost everyone has had to navigate it. Politics show up when people believe that who you know matters more than what you do: who gets the good assignments, whose ideas get heard, who gets a pass when things go wrong.</p>
<p>Here is the uncomfortable part for leaders: politics grow fastest where leaders make decisions that feel unclear or unfair. You may not have started the game, but you are probably setting the rules for it.</p>

<h2>Signs politics are running your team</h2>
<ul>
<li>The real decisions happen in hallway conversations after the meeting</li>
<li>People spend more energy managing perceptions than doing the work</li>
<li>The same few people keep getting the visible projects</li>
<li>Good ideas only move when the right person repeats them</li>
<li>People ask &ldquo;who is behind this?&rdquo; before they ask &ldquo;is this a good idea?&rdquo;</li>
</ul>

<h2>Favoritism is usually unintentional</h2>
<p>Most leaders who play favorites do not think they do. They simply trust the people they know best, talk most with the people most like them, and reward the people whose work they see. Over time, that becomes a pattern everyone else notices, even if the leader does not.</p>

<div class="pq">Confront favoritism and personal agendas, starting with your own.</div>

<h2>How to take the politics out</h2>
<ol>
<li><strong>Make decisions in the open.</strong> Say what you decided, why, and what criteria you used.</li>
<li><strong>Spread the visible work.</strong> Track who gets the high-profile assignments for one quarter. The pattern will tell you something.</li>
<li><strong>Close the back channel.</strong> When someone brings you a complaint about a colleague, ask whether they have said it to that person first.</li>
<li><strong>Reward results, not proximity.</strong> Recognize the work, especially from the people who do not seek attention.</li>
</ol>

<div class="box">
<h3>Cut This</h3>
<p>The &ldquo;meeting after the meeting.&rdquo; If a decision changes after the meeting, bring it back to the whole group.</p>
<h3>Do This</h3>
<p>List who received your last five stretch assignments or public recognition. If it is the same two or three names, widen the circle this month.</p>
<h3>The Tool</h3>
<p>The free <a href="self-assessment.html">CRAP Leadership Self-Assessment</a> scores politics alongside complacency, red tape and assumptions, so you can see where to start.</p>
</div>
'''),
]

for p in POSTS:
    p['pretty'] = '{d:d} {m} {y}'.format(d=int(p['date'][8:]), m=['January','February','March','April','May','June','July','August','September','October','November','December'][int(p['date'][5:7])-1], y=p['date'][:4])
    post_body = f'''
<header class="page-hero" style="padding-bottom:60px">
  <div class="wrap" style="display:block;max-width:900px">
    <div class="eyebrow">Leadership Notes &middot; {p['k']}</div>
    <h1 class="display">{p['h1']}</h1>
    <p class="post-meta">By <a href="about.html" style="color:inherit">Dr. Karen Hamilton, DSL</a> &middot; {p['pretty']}</p>
  </div>
</header>
<section class="block">
  <div class="wrap">
    <article class="prose reveal">{p['body']}<p class="post-sign"><img src="academy/assets/signature-email.png" alt="Dr. Karen Hamilton" width="230" height="45" loading="lazy"></p>
</article>
    <div class="post-end">
      <a href="blog.html" class="btn ghost" style="color:var(--espresso)">&larr; More Leadership Notes</a>
      <a href="index.html#buy" class="btn">Get the Book</a>
    </div>
  </div>
</section>
'''
    schema = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": p['title'],
              "description": p['desc'], "datePublished": p['date'], "dateModified": p['date'],
              "author": AUTHOR, "publisher": {"@type": "Organization", "name": "Cut the Crap Leadership", "logo": {"@type": "ImageObject", "url": SITE + "logo-flat.png"}},
              "mainEntityOfPage": SITE + p['slug'], "image": SITE + "og-image.jpg"}
    page(p['slug'], p['title'] + ' | Cut the Crap Leadership', p['desc'], post_body, schema, og_type='article')

cards = ''.join(f'''<a href="{p['slug']}"><span class="k">{p['k']}</span><h3>{p['title']}</h3><p>{p['teaser']}</p><span class="more">Read &rarr;</span></a>''' for p in POSTS)
blog_body = f'''
<header class="page-hero" style="padding-bottom:60px">
  <div class="wrap" style="display:block;max-width:900px">
    <div class="eyebrow">Leadership Notes</div>
    <h1 class="display">No-fluff leadership, <em>one cut at a time.</em></h1>
    <p class="lede">Practical notes from Dr. Karen Hamilton on cutting complacency, red tape, assumptions and politics so your team can do its best work.</p>
  </div>
</header>
<section class="block">
  <div class="wrap"><div class="post-list stagger">{cards}</div></div>
</section>
'''
blog_schema = {"@context": "https://schema.org", "@type": "Blog", "name": "Leadership Notes from Cut the Crap Leadership",
               "url": SITE + "blog.html", "author": AUTHOR,
               "blogPost": [{"@type": "BlogPosting", "headline": p['title'], "url": SITE + p['slug'], "datePublished": p['date']} for p in POSTS]}
page('blog.html', 'Leadership Blog | Cut the Crap Leadership', 'Leadership notes from Dr. Karen Hamilton: practical ways to cut complacency, red tape, assumptions and office politics from your team.',
     blog_body, blog_schema)
