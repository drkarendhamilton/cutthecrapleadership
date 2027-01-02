/* Cut the CRAP Leadership – website FAQ helper.
   Free, no AI service: answers come from the FAQ list below and live store data.
   Questions it can't answer are saved in the Business Portal as a "Chat question" lead
   (and Dr. K gets the usual new-lead alert).
   To edit answers: change the FAQ list below. Keep answers short and true. */
(function () {
  if (window.__ctcChat) return; window.__ctcChat = 1;
  var ROOT = '/';
  var PHONE = '(615) 914-0086', MAIL = 'info@cutthecrapleadership.com';

  function a(href, text) { return '<a href="' + ROOT + href + '">' + text + '</a>'; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(c) { return '$' + (c / 100).toFixed(c % 100 ? 2 : 0); }

  // ---------- Live data ----------
  var productsP = null;
  function cfgP() {
    if (window.ACADEMY_CONFIG) return Promise.resolve(window.ACADEMY_CONFIG);
    return new Promise(function (res) {
      var s = document.createElement('script'); s.src = ROOT + 'academy/config.js';
      s.onload = function () { res(window.ACADEMY_CONFIG || null); }; s.onerror = function () { res(null); };
      document.head.appendChild(s);
    });
  }
  function products() {
    if (productsP) return productsP;
    productsP = cfgP().then(function (c) {
      if (!c || !c.supabaseUrl) return [];
      return fetch(c.supabaseUrl + '/rest/v1/products?select=slug,title,subtitle,kind,price_cents,billing,status,hours,sort_order&status=neq.draft&order=sort_order',
        { headers: { apikey: c.supabaseAnonKey } }).then(function (r) { return r.ok ? r.json() : []; });
    }).catch(function () { return []; });
    return productsP;
  }
  function priceOf(p) {
    if (!p.price_cents) return 'Free';
    var per = /month/i.test(p.billing || '') ? '/month' : /year/i.test(p.billing || '') ? '/year' : '';
    return money(p.price_cents) + per;
  }
  function line(p) {
    return '<li><strong>' + esc(p.title) + '</strong> &middot; ' + priceOf(p) +
      (p.hours ? ' &middot; ' + p.hours + ' hrs' : '') + (p.status === 'coming_soon' ? ' <em>(coming soon)</em>' : '') + '</li>';
  }
  function soonNote(list) {
    return list.some(function (p) { return p.status === 'coming_soon'; })
      ? '<p>Items marked <em>coming soon</em> open shortly. Tap <strong>Notify me</strong> in the store and you&rsquo;ll hear the day they open.</p>' : '';
  }
  function listOf(filter, intro) {
    return products().then(function (ps) {
      var rank = { course: 1, program: 2, bundle: 3, membership: 4 };
      var l = ps.filter(filter).slice().sort(function (x, y) { return (rank[x.kind] || 5) - (rank[y.kind] || 5) || x.sort_order - y.sort_order; });
      if (!l.length) return intro + '<p>See everything in the ' + a('academy/store.html', 'Academy store') + '.</p>';
      return intro + '<ul>' + l.map(line).join('') + '</ul>' + soonNote(l) + '<p>' + a('academy/store.html', 'Open the Academy store &rarr;') + '</p>';
    });
  }
  function one(slug, before, after) {
    return products().then(function (ps) {
      var p = ps.filter(function (x) { return x.slug === slug; })[0];
      return before + (p ? '<ul>' + line(p) + '</ul>' + soonNote([p]) : '') + (after || '');
    });
  }
  function bookLinks() {
    var L = ((window.SITE_CONFIG || {}).buyLinks) || {};
    var names = { amazonPaperback: 'Amazon paperback', kindle: 'Kindle', directEbook: 'E-book direct from Dr. K', appleBooks: 'Apple Books', nook: 'B&amp;N Nook', googlePlay: 'Google Play' };
    return Object.keys(names).filter(function (k) { return L[k]; })
      .map(function (k) { return '<a href="' + esc(L[k]) + '" target="_blank" rel="noopener">' + names[k] + '</a>'; });
  }

  // ---------- FAQ ----------
  // k: words or phrases that point to this answer (phrases count double).
  var FAQ = [
    { id: 'book', chip: 'The book', k: ['book', 'buy', 'purchase', 'amazon', 'kindle', 'paperback', 'ebook', 'e-book', 'isbn', 'launch', 'release', 'available', 'copy', 'read'],
      a: function () {
        var links = bookLinks();
        return '<p><strong>Cut the CRAP Leadership: Cut Complacency, Red Tape, Assumptions &amp; Politics, Then Lead with Clarity</strong> by Dr. Karen Hamilton, DSL. Most leadership books tell you what to add; this one shows you what to eliminate.</p>' +
          (links.length ? '<p>Get your copy: ' + links.join(' &middot; ') + '</p>'
            : '<p>It is out now in paperback and e-book. ' + a('index.html#buy', 'See where to buy') + '.</p>') +
          '<p>Paperback ISBN 9798145453454. Buying 10 or more? Ask me about <strong>bulk orders</strong>.</p>';
      } },
    { id: 'crap', k: ['crap stand', 'what does crap', 'stand for', 'acronym', 'meaning', 'framework', 'complacency', 'red tape', 'assumptions', 'politics'],
      a: '<p>CRAP stands for the four things that get between leaders and their results: <strong>Complacency, Red Tape, Assumptions and Politics</strong>. Cut those, then lead with clarity.</p><p>Cutting the CRAP never means cutting people down: you look at behaviors and systems, not people. Want to see where your team stands? Try the free <strong>Self-Assessment</strong>.</p>' },
    { id: 'assess', chip: 'Free Self-Assessment', k: ['free', 'self-assessment', 'self assessment', 'assessment', 'quiz', 'test', 'download', 'pdf', 'score'],
      a: '<p>The free <strong>CRAP Leadership Self-Assessment</strong> is twelve honest statements that take about ten minutes. It shows whether Complacency, Red Tape, Assumptions or Politics is slowing your team down, plus a practical first move for your highest score.</p><p>' + a('self-assessment.html', 'Get it free &rarr;') + ' We email you a private download link right away.</p>' },
    { id: 'academy', chip: 'Courses & prices', k: ['course', 'courses', 'class', 'classes', 'academy', 'online', 'program', 'programs', 'price', 'prices', 'cost', 'how much', 'training', 'learn', 'lessons', 'store'],
      a: function () { return listOf(function (p) { return p.slug !== 'crap-leadership-self-assessment'; }, '<p>Here&rsquo;s what&rsquo;s in the Cut the CRAP Leadership Academy:</p>'); } },
    { id: 'start', k: ['where to start', 'where do i start', 'which course', 'start with', 'recommend', 'beginner', 'best course', 'first course', 'new manager', 'new leader'],
      a: function () {
        return products().then(function (ps) {
          var by = {}; ps.forEach(function (p) { by[p.slug] = p; });
          function n(s, why) { var p = by[s]; return p ? '<li><strong>' + esc(p.title) + '</strong> (' + priceOf(p) + '): ' + why + '</li>' : ''; }
          return '<p>A simple way to choose:</p><ul>' +
            n('introductory-leadership-course', 'the core idea of the book in one short course. A great first step.') +
            n('30-day-leadership-challenge', 'one small, visible change every day for a month, if you learn best by doing.') +
            n('art-of-leading-with-clarity', 'the complete eight-module signature course.') +
            n('executive-membership', 'every course plus a new Member Library resource each month.') +
            '</ul><p>Not sure? Start with the free ' + a('self-assessment.html', 'Self-Assessment') + '. Your highest score points to the right course.</p>';
        });
      } },
    { id: 'member', k: ['membership', 'member', 'subscription', 'subscribe monthly', 'monthly plan', 'executive membership', 'member library', 'cancel', 'cancellation'],
      a: function () { return one('executive-membership', '<p>The <strong>Executive Membership</strong> unlocks every Academy course, plus a new Member Library resource each month.</p>',
        '<p>It has a <strong>three-month minimum</strong>, then it renews month to month. You can cancel online at any time from <strong>My membership</strong> in your dashboard. If you cancel in the first three months, it ends after the third month. After that, it ends when the month you&rsquo;ve paid for ends.</p><p>' + a('academy/store.html', 'See it in the store &rarr;') + '</p>'); } },
    { id: 'bundle', k: ['bundle', 'three courses', '3 courses', 'choose three', 'package', 'discount', 'deal', 'save money'],
      a: function () { return one('three-course-bundle', '<p>The <strong>Three-Course Bundle</strong> lets you pick any three Academy courses for one price.</p>', '<p>' + a('academy/store.html', 'Choose your three &rarr;') + '</p>'); } },
    { id: 'challenge', k: ['30-day', '30 day', 'thirty day', 'challenge', '90-day', '90 day', 'ninety', 'transformation', 'complete program'],
      a: function () { return listOf(function (p) { return p.kind === 'program' || /challenge|transformation|complete/.test(p.slug); }, '<p>The Academy programs:</p>'); } },
    { id: 'tools', k: ['workbook', 'toolkit', 'checklist', 'field guide', 'downloads', 'tools', 'worksheet', 'template'],
      a: function () { return listOf(function (p) { return /checklist|field-guide|workbook|toolkit/.test(p.slug); }, '<p>Digital tools and workbooks:</p>'); } },
    { id: 'login', chip: 'Sign-in help', k: ['login', 'log in', 'sign in', 'signin', 'password', 'forgot', 'reset', 'account', 'cant get in', "can't get in", 'locked'],
      a: '<p>Sign in at ' + a('academy/login.html', 'the Academy sign-in page') + ' with the email you used at checkout, or the one your welcome letter came to.</p><p>Forgot your password? Choose <strong>Forgot password</strong> on that page and we&rsquo;ll email you a reset link. Check your spam folder if it doesn&rsquo;t arrive within a few minutes.</p><p>Still stuck? Type <strong>talk to a person</strong>.</p>' },
    { id: 'mystuff', k: ['my downloads', 'where is my', 'find my', 'purchased', 'bought', 'my order', 'cant find', "can't find", 'missing'],
      a: '<p>Everything you&rsquo;ve bought is in your ' + a('academy/dashboard.html', 'Academy dashboard') + ': your courses, <strong>My downloads</strong>, your certificates and your transcript.</p><p>Your receipt was emailed when you checked out. Can&rsquo;t find something? Type <strong>talk to a person</strong>.</p>' },
    { id: 'access', label: 'Course access', k: ['lifetime', 'how long do i have', 'how long do i keep', 'keep access', 'access expire', 'expire', 'expires', 'forever', 'lose access', 'access last'],
      a: '<p>Courses, programs and downloads you buy come with <strong>lifetime access</strong>. They&rsquo;re yours for as long as the Academy exists, including any updates to that course.</p><p>The <strong>Executive Membership</strong> works differently: you have every course while your membership is active.</p>' },
    { id: 'refundpolicy', label: 'Refund policy', topic: 'Billing support', k: ['refund', 'refunds', 'refund policy', 'money back', 'guarantee', 'return', 'returns', 'charged twice', 'double charged', 'charged me twice', 'overcharged'],
      a: '<p>Our refund policy:</p><ul>' +
        '<li><strong>Courses and programs:</strong> a full refund within <strong>7 days</strong> of purchase if you&rsquo;ve completed less than 25% of the course. No refunds after 7 days.</li>' +
        '<li><strong>Digital downloads:</strong> final once downloaded.</li>' +
        '<li><strong>Executive Membership:</strong> there is a three-month minimum. Cancel online at any time from <strong>My membership</strong> in your dashboard. In the first three months, your membership ends after the third month; after that, it ends when the month you&rsquo;ve paid for ends. Partial months aren&rsquo;t refunded.</li></ul>' +
        '<p>To request a refund, or if you were charged twice, tap <strong>Talk to a person</strong>. Dr. K reviews every request personally. See all ' + a('academy/store.html#policies', 'Academy policies') + '.</p>' },
    { id: 'team', label: 'Team purchase', topic: 'Team purchase', k: ['team purchase', 'buy for my team', 'for my team', 'for my staff', 'for our staff', 'employees', 'group purchase', 'group pricing', 'licenses', 'license', 'seats', 'team pricing', 'team price', 'team discount', 'team of', 'per person', 'how many people', 'enroll my team', 'whole team', 'company account', 'organization account', 'purchase order', 'po', 'professional development', 'staff training', 'team training', 'employee training', 'pd'],
      a: '<p>The best place to start is the <strong>90-Day Team Program</strong>: a live CRAP Audit workshop, a seat in the 90-Day Transformation Program for each leader, and a second audit at Day 90 so you can see what changed. ' + a('workshops.html#team-program', 'See how it works &rarr;') + '</p><p>Organizations can also enroll their leaders, a department or the whole staff as <strong>professional development training</strong>. Team pricing for <strong>5 or more people</strong>:</p><ul>' +
        '<li>5 to 9 people: <strong>10% off</strong> every course</li><li>10 to 24 people: <strong>15% off</strong></li><li>25 to 49 people: <strong>20% off</strong></li><li>50 to 99 people: <strong>25% off</strong></li><li>100 or more: a custom quote</li></ul>' +
        '<p>Every team enrollment includes a sign-in for each learner, full lessons with check-ins and module quizzes, certificates with LinkedIn badges, a professional development transcript, a <strong>My Team</strong> page for managers, <strong>Organization Health</strong> reports for your leaders (group results only), and a results debrief, plus workshops and coaching when you want more.</p>' +
        '<p>We prepare a quote and you pay by secure invoice. ' + a('workshops.html#inquire', 'Request team pricing &rarr;') + ' You&rsquo;ll get an email right away with what&rsquo;s included. Churches and ministries, nonprofits, and schools and educators can also ask about the verified <strong>mission discount</strong>. For copies of the book, ask about <strong>bulk orders</strong>.</p>' },
    { id: 'pilot', label: 'Free pilot', topic: 'Free pilot', k: ['pilot', 'free pilot', 'free program', 'free training', 'welcome letter', 'welcome guide', 'set my password', 'day 1', 'day 30', 'day 60', 'day 90', 'day one', 'pilot team', 'invited', 'invitation'],
      a: '<p>The <strong>free 90-Day Team Program pilot</strong> is online leadership training for 5 to 10 leaders in one organization. There&rsquo;s nothing to buy.</p><ul>' +
        '<li><strong>Signing in:</strong> open your welcome letter, press <strong>Set My Password</strong> and choose a password. The button works for 14 days. After that, use <strong>Forgot password?</strong> on the ' + a('academy/login.html', 'sign-in page') + '.</li>' +
        '<li><strong>Time:</strong> about 8 hours over 90 days, at your own pace. Nothing is live.</li>' +
        '<li><strong>Professional development:</strong> you earn a certificate and a record of hours to submit toward the year. Your organization decides what it accepts, and there are no CEUs.</li>' +
        '<li><strong>Managers:</strong> use ' + a('academy/login.html?for=manager', 'Manager Sign In') + ' to follow your team and choose daily, weekly, every two weeks or no emails.</li>' +
        '<li><strong>The one thing we ask:</strong> written permission to use your organization&rsquo;s name and logo.</li></ul>' +
        '<p>' + a('pilot-guide.html', 'Open the Welcome Guide &rarr;') + '</p>' },
    { id: 'whosees', label: 'Who sees my answers', k: ['who can see', 'who sees', 'see my answers', 'see my scores', 'see my score', 'my boss see', 'boss see', 'manager see', 'my answers private', 'are my answers', 'anonymous', 'confidential', 'performance review', 'publish our results', 'share our results'],
      a: '<p>If your organization enrolled you, <strong>nobody there can see your self-assessment answers or your written reflections</strong>.</p><ul>' +
        '<li>Your manager can see progress, hours, quizzes passed and completion.</li>' +
        '<li>Scores are shown for the group only, and only when at least five people have answered.</li>' +
        '<li>Reports are for organizational health, never for judging or disciplining one person.</li></ul>' +
        '<p>We don&rsquo;t publish an organization&rsquo;s results unless it chooses to share one.</p>' },
    { id: 'orghealth', label: 'Organization Health reports', k: ['organization health', 'org health', 'organizational health', 'health report', 'health reports', 'team report', 'team reports', 'reports', 'analytics', 'results for leaders', 'debrief', 'see my employees', 'track my employees', 'employee results'],
      a: '<p><strong>Organization Health reports</strong> help leaders see how the organization is doing, not judge individuals. They&rsquo;re for organizational health and growth, never for discipline or firing.</p><ul>' +
        '<li>Leaders see <strong>group results only</strong>, and only when at least 5 people are in the group.</li>' +
        '<li>Reports never show anyone&rsquo;s individual answers or written reflections.</li>' +
        '<li>Reports show where the group says Complacency, Red Tape, Assumptions and Politics show up, which lessons are sticking, what leaders committed to, learning month by month, suggested next steps and a professional development record. They can be saved as a PDF.</li>' +
        '<li>Dr. K can walk your leaders through the results in a <strong>debrief</strong>, then follow up with workshops or coaching if you want more.</li></ul>' +
        '<p>Organization Health is included with team enrollments. ' + a('workshops.html#academy-teams', 'Learn more &rarr;') + '</p>' },
    { id: 'myteam', label: 'My Team page', k: ['my team page', 'my team', 'manager view', 'for managers', 'manager dashboard', 'team progress', 'track progress', 'see progress', 'who finished', 'who completed'],
      a: '<p>When your organization enrolls a team, each manager gets a <strong>My Team</strong> page in the Academy. It shows each team member&rsquo;s course progress, hours, quizzes passed, when they were last active and when they finished, so managers can encourage people and plan follow-up conversations.</p><p>Managers are set up by Dr. K&rsquo;s team when the enrollment starts, and each one gets a welcome email explaining what they can see. ' + a('workshops.html#academy-teams', 'Team enrollments &rarr;') + '</p>' },
    { id: 'protect', label: 'Account and content rules', k: ['share my login', 'share login', 'share my account', 'share account', 'sharing', 'two devices', 'second device', 'another device', 'one device', 'signed out', 'logged out', 'kicked out', 'download the video', 'download videos', 'save the video', 'screen record', 'record the videos', 'watermark', 'terms of use', 'terms'],
      a: '<p>To keep the Academy fair for everyone who pays for it:</p><ul>' +
        '<li><strong>One person, one login:</strong> each seat is for one person, signed in on <strong>one device at a time</strong>. If you sign in somewhere new, the other device is signed out. Just sign in again on the device you want to use.</li>' +
        '<li><strong>Videos stream only:</strong> lesson videos play inside the Academy and can&rsquo;t be downloaded, recorded or shared. Each video shows the learner&rsquo;s name and email in a thin band at the top.</li>' +
        '<li><strong>Certificates are locked:</strong> they show your name and completion date and can&rsquo;t be edited.</li></ul>' +
        '<p>By buying, you agree to the ' + a('academy/terms.html', 'Academy Terms of Use') + '. Need access for several people? Ask about <strong>team purchase</strong>.</p>' },
    { id: 'cert', label: 'Certificates and badges', k: ['certificate', 'certificates', 'badge', 'badges', 'linkedin', 'transcript', 'grades', 'grade', 'my grades', 'graded', 'average', 'verify certificate', 'proof of completion', 'completion date'],
      a: '<p>When you finish a course you earn three things:</p><ul>' +
        '<li><strong>A verified certificate</strong> with your name, the course, its instructional hours and your completion date. Anyone can check it at its link, and it can&rsquo;t be edited.</li>' +
        '<li><strong>A completion badge</strong> you can add to your LinkedIn profile, email signature, r&eacute;sum&eacute; or website.</li>' +
        '<li><strong>Your professional development transcript</strong> (open <strong>My Transcript</strong> in the Academy). It lists each course with the dates you started and completed it, its hours, your grade on every module quiz and your course average. You can print it or save it as a PDF.</li></ul>' +
        '<p>Quizzes are graded automatically the moment you submit them. You need 80% to pass, and your best score counts.</p>' },
    { id: 'discount', label: 'Discounts', topic: 'Discount request', k: ['discount', 'discounts', 'coupon', 'promo', 'promo code', 'discount code', 'nonprofit pricing', 'church pricing', 'educator pricing', 'special pricing', 'cheaper'],
      a: '<p><strong>Churches and ministries, nonprofits, and schools and educators</strong> receive <strong>15% off</strong> Academy courses, programs and team purchases once verified. Upload proof of your organization on the ' + a('academy/mission-discount.html', 'mission discount page') + ' (for example a 501(c)(3) letter or a letter on letterhead). After review, usually within two business days, Dr. K&rsquo;s team emails your code.</p><p>Have a discount code? Enter it at checkout. The <strong>Three-Course Bundle</strong> also saves money.</p>' },
    { id: 'ceu', label: 'CEUs', k: ['ceu', 'ceus', 'continuing education', 'credit', 'credits', 'pdc', 'pdcs', 'shrm', 'hrci', 'cpe', 'pdu', 'pdus', 'professional development hours', 'recertification', 'license renewal', 'accredited', 'accreditation', 'college credit', 'academic credit'],
      a: '<p>The Academy is professional development, not an accredited school. Courses don&rsquo;t award academic credit, degrees, CEUs or recertification credits.</p><p>Every course ends with a verified <strong>certificate of completion</strong> that shows the course name, its hours and your completion date, and your <strong>professional development transcript</strong> lists every course with its hours and quiz grades. If you want to count them toward professional development hours, a license or a certification, check with your employer or licensing board first. Read our ' + a('disclaimer.html', 'Disclaimer') + '.</p>' },
    { id: 'faith', label: 'Faith', k: ['christian', 'faith', 'religious', 'religion', 'god', 'bible', 'biblical', 'spiritual', 'jesus', 'secular'],
      a: '<p>No. Cut the CRAP Leadership isn&rsquo;t Christian-based. It&rsquo;s principled leadership written for every workplace: businesses, schools, government, nonprofits and ministries.</p><p>Dr. K is a Christian, and in some settings, such as church and ministry groups, she draws on her faith. Everyone is welcome, whatever their beliefs.</p>' },
    { id: 'audio', label: 'Audiobook', k: ['audiobook', 'audio book', 'audible', 'audio version', 'listen'],
      a: '<p>Yes, an <strong>audiobook is on the way</strong>. Get the free ' + a('self-assessment.html', 'Self-Assessment') + ' and tick the box for Dr. K&rsquo;s monthly leadership notes, and you&rsquo;ll hear the day it&rsquo;s available.</p>' },
    { id: 'disclaimer', label: 'Disclaimer', k: ['disclaimer', 'therapy', 'therapist', 'counseling', 'counselor', 'diagnosis', 'diagnose', 'medical advice', 'legal advice', 'hr advice', 'professional advice', 'guaranteed results', 'guarantee results', 'guarantee success', 'liability', 'liable'],
      a: '<p>Everything here is leadership education. It is not therapy, a diagnosis, or medical, legal, HR or financial advice, and because real change depends on you and your team, results aren&rsquo;t guaranteed. The Self-Assessment and team reports are reflection tools, not tests, and shouldn&rsquo;t be used to make decisions about anyone&rsquo;s job.</p><p>If you&rsquo;re dealing with a mental health concern, please reach out to a licensed professional. In the U.S., you can call or text 988 any time. Read our full ' + a('disclaimer.html', 'Disclaimer') + '.</p>' },
    { id: 'privacy', label: 'Privacy', k: ['privacy', 'private', 'my data', 'my information', 'my email', 'sell my', 'spam me', 'data', 'gdpr', 'delete my'],
      a: '<p>We use your email only to send what you asked for: your downloads, receipts and, if you choose, Dr. K&rsquo;s monthly leadership notes. We never sell your information, and every email has an unsubscribe link.</p><p>Card payments are handled by Stripe, so your card details never touch our site. Read our full ' + a('privacy.html', 'Privacy &amp; Data Statement') + ', or tap <strong>Talk to a person</strong> to ask for your information to be updated or deleted.</p>' },
    { id: 'gift', label: 'Gifts', k: ['gift', 'gifts', 'present', 'for someone else', 'for a friend', 'for my boss', 'for my husband', 'for my wife', 'buy for someone'],
      a: '<p>What a thoughtful gift.</p><ul><li><strong>The book:</strong> order it from your favorite store and ship it to them, or ask about <strong>bulk orders</strong> for 10 or more.</li><li><strong>A course or program:</strong> tap <strong>Talk to a person</strong> with the course name and the recipient&rsquo;s email, and Dr. K&rsquo;s team will set it up and send you a secure invoice.</li></ul>' },
    { id: 'hours', label: 'Reply times', k: ['hours', 'business hours', 'how long to hear', 'when will i hear', 'reply time', 'response time', 'time zone', 'timezone', 'weekend'],
      a: '<p>Dr. K&rsquo;s team replies within <strong>two business days</strong> (Monday to Friday, Central Time). Messages sent on weekends or holidays are answered the next business day.</p><p>Call or text ' + PHONE + ' or email <a href="mailto:' + MAIL + '">' + MAIL + '</a>.</p>' },
    { id: 'acadhelp', chip: 'Academy help', topic: 'Academy support', k: ['academy help', 'how does the academy', 'how do courses work', 'how it works', 'how do i start', 'get started', 'after i buy', 'after purchase', 'quiz', 'quizzes', 'pass', 'retake', 'skip', 'skip ahead', 'check-in', 'check in', 'lesson', 'lessons', 'module', 'modules', 'activity', 'activities', 'worksheet answers', 'self-paced', 'self paced', 'at my own pace', 'how long', 'dashboard', 'my courses', 'student'],
      a: '<p>How the Academy works:</p><ul>' +
        '<li><strong>After you buy:</strong> your course appears in ' + a('academy/dashboard.html', 'your dashboard') + ' within a minute. Checked out as a guest? Look for an email to set your password.</li>' +
        '<li><strong>Self-paced:</strong> learn whenever it suits you. Your place is saved, so you can pick up where you left off, on any device.</li>' +
        '<li><strong>Lessons in order:</strong> each lesson opens once the one before it is finished. Watch the full video, answer the short check-in question, then tap <strong>Mark Complete &amp; Continue</strong>. Your answers in the activities are saved to your account.</li>' +
        '<li><strong>Quizzes:</strong> each module ends with a short quiz, graded automatically the moment you submit it. You need 80% to pass, and you can retake it as often as you like.</li>' +
        '<li><strong>Certificate and badge:</strong> finish every lesson, pass every module quiz and write a short final reflection, then issue your verified certificate and LinkedIn badge.</li>' +
        '<li><strong>Transcript:</strong> open <strong>My Transcript</strong> to see your courses, dates, hours, quiz grades and average.</li>' +
        '<li><strong>Downloads:</strong> workbooks and tools are under <strong>My downloads</strong> in your dashboard.</li></ul>' +
        '<p>Need a hand with something specific? Tap <strong>Talk to a person</strong>.</p>' },
    { id: 'billing', chip: 'Billing help', topic: 'Billing support', k: ['billing', 'bill', 'invoice', 'receipt', 'payment', 'pay', 'paid', 'card', 'credit card', 'update card', 'change card', 'payment method', 'declined', 'subscription', 'renew', 'renewal'],
      a: '<p>Billing help:</p><ul>' +
        '<li><strong>Paying:</strong> checkout is by card through Stripe&rsquo;s secure checkout. Your card details never touch our site.</li>' +
        '<li><strong>Receipts:</strong> a receipt is emailed right after checkout. Check spam if you don&rsquo;t see it.</li>' +
        '<li><strong>Card declined:</strong> double-check the card number, expiry date and ZIP code, or try another card. Your bank can tell you why a card was declined.</li>' +
        '<li><strong>Membership:</strong> to update your card, see invoices or cancel, open ' + a('academy/dashboard.html', 'your dashboard') + ' and choose <strong>My membership</strong>. If you cancel, your access continues to the end of the period you&rsquo;ve paid for.</li>' +
        '<li><strong>Bulk book orders</strong> are paid by secure card invoice after you approve your quote.</li></ul>' +
        '<p>Charged twice, need a refund, or something else? Tap <strong>Talk to a person</strong> and Dr. K will review it personally.</p>' },
    { id: 'tech', chip: 'Tech help', topic: 'Tech support', k: ['tech', 'technical', 'not working', "doesn't work", 'doesnt work', 'broken', 'error', 'bug', 'video', 'videos', 'play', 'loading', 'load', 'stuck', 'blank', 'link expired', 'expired', 'link', 'browser', 'phone', 'mobile', 'ipad', 'tablet', 'save', 'saving', 'progress', 'email not', "didn't get", 'didnt get', 'not receiving', 'spam', 'it support'],
      a: '<p>Quick fixes for most tech problems:</p><ul>' +
        '<li><strong>Page won&rsquo;t load or looks wrong:</strong> refresh the page. Still wrong? Try another browser (Chrome, Safari, Edge or Firefox, kept up to date) or a private window.</li>' +
        '<li><strong>Didn&rsquo;t get an email</strong> (download link, receipt, password reset): check spam and promotions, then add ' + MAIL + ' to your contacts.</li>' +
        '<li><strong>Download link expired:</strong> links expire for your security. In ' + a('academy/dashboard.html', 'your dashboard') + ', open <strong>My downloads</strong> and tap the file again for a fresh link.</li>' +
        '<li><strong>Course progress not saving:</strong> make sure you&rsquo;re signed in, then tap <strong>Mark Complete &amp; Continue</strong> at the end of each lesson.</li>' +
        '<li><strong>Video won&rsquo;t play:</strong> check your connection, turn off any VPN, and refresh.</li>' +
        '<li><strong>Phone or tablet:</strong> everything works on mobile. Tap the ☰ menu button to see the course outline.</li></ul>' +
        '<p>Still stuck? Tap <strong>Talk to a person</strong> and tell us your device, browser and what you see.</p>' },
    { id: 'speaking', chip: 'Speaking', k: ['speak', 'speaker', 'speaking', 'keynote', 'conference', 'event', 'panel', 'fireside', 'breakout', 'talk', 'fee', 'fees', 'honorarium'],
      a: '<p>Dr. Karen Hamilton speaks <strong>in person or virtually</strong>: keynotes, breakouts, workshop-style sessions, panels and fireside chats. She speaks to leadership teams, conferences, universities, churches and ministries, and nonprofits. Every talk is tailored, and every attendee gets a takeaway handout.</p><p>Signature topics include <em>Cut the CRAP: Then Lead With Clarity</em>, <em>Complacency Is a Choice</em>, <em>Busy Isn&rsquo;t Better</em>, <em>Assumptions Cost You People</em>, <em>Integrity Over Politics</em> and <em>Leading Change in Higher Education</em>.</p><p>' + a('speaking.html', 'Topics and booking request &rarr;') + ' Fees depend on the event; Dr. K replies within two business days.</p>' },
    { id: 'workshops', chip: 'Team workshops', k: ['workshop', 'workshops', 'retreat', 'team training', 'team session', 'offsite', 'audit', 'crap audit', 'department', 'board'],
      a: '<p>Hands-on team sessions that turn the book into decisions:</p><ul><li><strong>The CRAP Audit</strong>: your team names its complacency, red tape, assumptions and politics, then decides what to cut first.</li><li><strong>Leadership Team Retreat</strong>: an in-depth reset of priorities and decision-making for senior teams.</li><li><strong>The 30-Day Challenge</strong>: guided sessions with accountability in between.</li></ul><p>Teams leave with a shared language, a prioritized cut list, clear owners and participant workbooks. ' + a('workshops.html', 'Plan a workshop &rarr;') + '</p>' },
    { id: 'coaching', chip: 'Coaching', k: ['coach', 'coaching', 'mentor', 'one-on-one', 'one on one', '1:1', 'cohort', 'executive coaching', 'emerging leader'],
      a: '<p>Coaching options with Dr. K:</p><ul><li><strong>Executive Coaching</strong>: private, one-on-one.</li><li><strong>Leadership Cohorts</strong>: a small group of leaders with peer accountability.</li><li><strong>Emerging Leaders</strong>: for new managers and rising leaders.</li></ul><p>It starts with a discovery call. ' + a('coaching.html', 'Get started &rarr;') + ' You&rsquo;ll hear back within two business days.</p>' },
    { id: 'clubs', chip: 'Book clubs', k: ['book club', 'bookclub', 'club', 'discussion', 'small group', 'church group', 'reading group', 'study guide', 'discussion guide'],
      a: '<p>Register your book club and get a <strong>free kit</strong> by email: the ten-session discussion guide, a leader&rsquo;s guide and a reading &amp; action tracker. Each chapter ends with <em>Cut This, Do This, The Tool</em>, so it&rsquo;s easy to meet weekly.</p><p>' + a('book-clubs.html', 'Register your club &rarr;') + ' or ' + a('CutTheCrap-Discussion-Guide.pdf', 'download the discussion guide') + '.</p>' },
    { id: 'bulk', k: ['bulk', 'copies', 'copies for', 'books for', '10 copies', 'volume', 'wholesale', 'quantity', 'order for my team', 'many books', 'tax exempt', 'tax-exempt'],
      a: '<p>Order <strong>10 or more paperbacks</strong> and save up to 30% (list price $18.99). You&rsquo;ll get a written quote within two business days, pay by secure card invoice, and books usually ship to you in 2 to 3 weeks. Tax-exempt organizations are welcome.</p><p>' + a('bulk-orders.html', 'Request a quote &rarr;') + '</p>' },
    { id: 'media', k: ['media', 'podcast', 'interview', 'press', 'journalist', 'headshot', 'bio', 'media kit', 'host'],
      a: '<p>Bios, headshots, book images and an introduction script are in the ' + a('media-kit.html', 'Media Kit') + '. For interviews and podcasts, send a request on the ' + a('book-now.html', 'Book Now') + ' page.</p>' },
    { id: 'who', k: ['who is', 'about karen', 'about dr', 'dr. k', 'dr k', 'author', 'background', 'karen hamilton', 'credentials', 'experience'],
      a: '<p><strong>Dr. Karen Hamilton, DSL</strong> (most people call her Dr. K) is an executive leadership consultant and coach, university chancellor, professor and author. She led her first team at fifteen, served as Vice President of Academic Affairs and as Dean of Business and Online Programs, and has guided more than 100 doctoral candidates.</p><p>More in the ' + a('media-kit.html', 'Media Kit') + '.</p>' },
    { id: 'news', k: ['newsletter', 'email list', 'mailing list', 'updates', 'unsubscribe', 'leadership notes'],
      a: '<p>Dr. K sends short, no-fluff monthly leadership notes. You can join when you get the free ' + a('self-assessment.html', 'Self-Assessment') + '. Every email has an unsubscribe link.</p>' },
    { id: 'contact', chip: 'Talk to a person', k: ['contact', 'talk to a person', 'human', 'real person', 'call you', 'phone number', 'email address', 'reach', 'schedule', 'appointment', 'book a call', 'discovery call'],
      a: function () { askMode(); return '<p>Happy to get you to a person. Call or text <strong>' + PHONE + '</strong>, email <a href="mailto:' + MAIL + '">' + MAIL + '</a>, or ' + a('book-now.html', 'send a request') + '.</p><p>Or type your question below and add your email, and Dr. K&rsquo;s team will reply within two business days (Monday to Friday, Central Time).</p>'; } }
  ];

  var STOP = 'a an the i me my we our you your is are am be do does did can could would will to of for in on at it this that and or with how what when where who why there any about please hi hello hey thanks thank'.split(' ');
  function norm(s) { return ' ' + s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9:'\- ]+/g, ' ').replace(/\s+/g, ' ') + ' '; }
  // Specific topics outrank broad ones ("Christian book" is about faith, not the book).
  var SPECIFIC = ['pilot', 'whosees', 'disclaimer', 'faith', 'gift', 'ceu', 'audio', 'privacy', 'discount', 'refundpolicy', 'access', 'team', 'bulk', 'clubs', 'orghealth', 'myteam', 'protect', 'cert'];
  function match(q) {
    var t = norm(q), best = null, bestScore = 0;
    FAQ.forEach(function (f) {
      var s = 0;
      f.k.forEach(function (k) {
        if (k.indexOf(' ') > -1) { if (t.indexOf(' ' + k + ' ') > -1 || t.indexOf(k) > -1) s += 2; }
        else if (STOP.indexOf(k) < 0 && (t.indexOf(' ' + k + ' ') > -1 || t.indexOf(' ' + k + 's ') > -1)) s += SPECIFIC.indexOf(f.id) > -1 ? 2 : 1;
      });
      if (f.id === 'bulk' && /\d+\s*(copies|books|paperbacks)/.test(t)) s += 3;
      if (f.id === 'team' && /(team|staff|employees|people|leaders|managers) of \d+|\d+\s*(people|employees|staff|leaders|managers|learners)/.test(t)) s += 3;
      if (s > bestScore) { bestScore = s; best = f; }
    });
    return best;
  }

  // ---------- UI ----------
  var css = '#ctc-chat-btn{position:fixed;right:20px;bottom:20px;z-index:9990;display:flex;align-items:center;gap:8px;padding:13px 18px;border:0;border-radius:999px;background:#a8703f;color:#fff;font:500 13px/1 Jost,system-ui,sans-serif;letter-spacing:.08em;box-shadow:0 8px 24px rgba(59,48,42,.25);cursor:pointer}' +
    '#ctc-chat-btn:hover{background:#8a5a31}#ctc-chat-btn svg{width:18px;height:18px}' +
    '#ctc-chat{position:fixed;right:20px;bottom:84px;z-index:9991;width:370px;max-width:calc(100vw - 24px);height:540px;max-height:calc(100vh - 110px);display:none;flex-direction:column;background:#fbf7f1;border:1px solid #e6dccf;box-shadow:0 18px 50px rgba(59,48,42,.28);font:300 15px/1.6 Jost,system-ui,sans-serif;color:#3b302a}' +
    '#ctc-chat.open{display:flex}#ctc-chat header{display:flex;align-items:center;justify-content:space-between;padding:14px 16px;background:#3b302a;color:#fbf7f1}' +
    '#ctc-chat header strong{font:500 20px/1.1 "Cormorant Garamond",Georgia,serif;letter-spacing:.01em}#ctc-chat header small{display:block;font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.75;margin-top:3px}' +
    '#ctc-chat header button{background:none;border:0;color:#fbf7f1;font-size:24px;line-height:1;cursor:pointer;padding:4px 8px}' +
    '#ctc-log{flex:1;overflow-y:auto;padding:14px 14px 4px}.ctc-m{margin:0 0 12px;padding:10px 13px;max-width:88%;word-wrap:break-word}.ctc-m p{margin:0 0 8px}.ctc-m p:last-child{margin:0}.ctc-m ul{margin:4px 0 8px;padding-left:18px}.ctc-m li{margin-bottom:3px}' +
    '.ctc-bot{background:#fff;border:1px solid #ece3d7}.ctc-me{background:#a8703f;color:#fff;margin-left:auto}.ctc-m a{color:#8a5a31;font-weight:500}' +
    '#ctc-chips{display:flex;flex-wrap:wrap;gap:6px;padding:4px 14px 10px}#ctc-chips button{border:1px solid #d9c6b0;background:#fff;color:#3b302a;border-radius:999px;padding:6px 11px;font:400 12.5px/1.2 Jost,system-ui,sans-serif;cursor:pointer}#ctc-chips button:hover{border-color:#a8703f;color:#8a5a31}' +
    '#ctc-form{display:flex;gap:6px;padding:10px;border-top:1px solid #e6dccf;background:#fff}#ctc-form input{flex:1;min-width:0;border:1px solid #d9c6b0;padding:10px;font:300 15px Jost,system-ui,sans-serif;color:#3b302a;background:#fff}' +
    '#ctc-form button{border:0;background:#a8703f;color:#fff;padding:0 14px;font:500 12px Jost,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}' +
    '#ctc-ask{padding:10px;border-top:1px solid #e6dccf;background:#fff;display:none}#ctc-ask.on{display:block}#ctc-ask select,#ctc-ask input,#ctc-ask textarea{background:#fff;width:100%;box-sizing:border-box;border:1px solid #d9c6b0;padding:8px 10px;margin-bottom:6px;font:300 14px Jost,system-ui,sans-serif;color:#3b302a}#ctc-ask textarea{height:64px;resize:none}' +
    '#ctc-ask .row{display:flex;gap:6px}#ctc-ask button{border:0;background:#a8703f;color:#fff;padding:9px 14px;font:500 12px Jost,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;cursor:pointer}#ctc-ask button.ghost{background:none;color:#8a5a31;border:1px solid #d9c6b0}' +
    '.ctc-note{font-size:11px;color:#8b7d72;text-align:center;padding:0 10px 8px;background:#fff}' +
    '@media(max-width:520px){#ctc-chat{right:6px;left:6px;width:auto;bottom:78px;height:calc(100vh - 100px)}#ctc-chat-btn{right:14px;bottom:14px}#ctc-chat-btn span{display:none}}' +
    '@media print{#ctc-chat,#ctc-chat-btn{display:none!important}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var btn = document.createElement('button'); btn.id = 'ctc-chat-btn'; btn.type = 'button'; btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'ctc-chat');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span>Ask Emily</span>';
  btn.setAttribute('aria-label', 'Ask Emily, the website helper');
  var box = document.createElement('div'); box.id = 'ctc-chat'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Emily, the Cut the CRAP Leadership Front Desk helper');
  box.innerHTML = '<header><div><strong>Emily</strong><small>Front Desk &middot; automated helper</small></div><button type="button" aria-label="Close">&times;</button></header>' +
    '<div id="ctc-log" aria-live="polite"></div><div id="ctc-chips"></div>' +
    '<form id="ctc-form" autocomplete="off"><input id="ctc-in" type="text" maxlength="400" placeholder="Type your question…" aria-label="Your question"><button type="submit">Ask</button></form>' +
    '<div id="ctc-ask"><select id="ctc-topic" aria-label="Topic"><option value="Chat question">General question</option><option value="Billing support">Billing</option><option value="Tech support">Tech problem</option><option value="Academy support">Academy / courses</option><option value="Team purchase">Team purchase</option><option value="Discount request">Discount request</option></select><input id="ctc-name" type="text" placeholder="First name (optional)" maxlength="80"><input id="ctc-email" type="email" placeholder="Your email *" maxlength="160"><textarea id="ctc-q" placeholder="Your question *" maxlength="1500"></textarea><div class="row"><button type="button" id="ctc-send">Send to Dr. K</button><button type="button" class="ghost" id="ctc-cancel">Cancel</button></div></div>' +
    '<div class="ctc-note">Emily is an automated helper. For anything personal, ask for a person.</div>';
  document.body.appendChild(btn); document.body.appendChild(box);

  var log = box.querySelector('#ctc-log'), chips = box.querySelector('#ctc-chips'), form = box.querySelector('#ctc-form'),
    inp = box.querySelector('#ctc-in'), ask = box.querySelector('#ctc-ask'), lastQ = '', lastTopic = '';

  function say(html, who) {
    var d = document.createElement('div'); d.className = 'ctc-m ' + (who === 'me' ? 'ctc-me' : 'ctc-bot');
    if (who === 'me') d.textContent = html; else d.innerHTML = html;
    log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  }
  var sid = Math.random().toString(36).slice(2, 12);
  function logQ(q, f) {
    cfgP().then(function (c) {
      if (!c || !c.supabaseUrl) return;
      fetch(c.supabaseUrl + '/rest/v1/chat_log', { method: 'POST', headers: { apikey: c.supabaseAnonKey, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ question: q.slice(0, 500), topic: f ? (f.chip || f.label || f.id) : null, answered: !!f, page: location.pathname.slice(0, 200), session: sid }) });
    }).catch(function () {});
  }
  function answer(f) {
    if (f.topic) lastTopic = f.topic; else if (f.id !== 'contact') lastTopic = '';
    var r = typeof f.a === 'function' ? f.a() : f.a;
    if (r && r.then) { var d = say('<p>…</p>'); r.then(function (h) { d.innerHTML = h; log.scrollTop = log.scrollHeight; }); }
    else say(r);
  }
  function showChips() {
    chips.innerHTML = '';
    var order = ['book', 'assess', 'academy', 'acadhelp', 'billing', 'tech', 'login', 'speaking', 'workshops', 'coaching', 'clubs', 'contact'];
    FAQ.filter(function (f) { return f.chip; }).sort(function (x, y) { return order.indexOf(x.id) - order.indexOf(y.id); }).forEach(function (f) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = f.chip;
      b.onclick = function () { say(f.chip, 'me'); answer(f); }; chips.appendChild(b);
    });
  }
  function askMode(q) {
    ask.classList.add('on'); form.style.display = 'none';
    box.querySelector('#ctc-q').value = q || lastQ || '';
    var t = lastTopic || (/bill|card|charge|refund|invoice|receipt|pay/i.test(q || lastQ) ? 'Billing support' : /error|broken|not working|load|video|link|password|sign in|log in|email/i.test(q || lastQ) ? 'Tech support' : 'Chat question');
    box.querySelector('#ctc-topic').value = t; chips.style.display = 'none';
    setTimeout(function () { box.querySelector('#ctc-email').focus(); }, 50);
  }
  function closeAsk() { ask.classList.remove('on'); form.style.display = ''; chips.style.display = ''; inp.focus(); }

  form.addEventListener('submit', function (e) {
    e.preventDefault(); var q = inp.value.trim(); if (!q) return; inp.value = ''; lastQ = q; say(q, 'me');
    var f = match(q); logQ(q, f);
    if (f) answer(f);
    else { say('<p>I don&rsquo;t have a ready answer for that one. Leave your email and I&rsquo;ll pass your question to Dr. K&rsquo;s team. You&rsquo;ll hear back within two business days.</p>'); askMode(q); }
  });
  box.querySelector('#ctc-cancel').onclick = closeAsk;
  box.querySelector('#ctc-send').onclick = function () {
    var email = box.querySelector('#ctc-email').value.trim(), q = box.querySelector('#ctc-q').value.trim(), name = box.querySelector('#ctc-name').value.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { box.querySelector('#ctc-email').focus(); say('<p>Please add a valid email so we can reply.</p>'); return; }
    if (!q) { box.querySelector('#ctc-q').focus(); return; }
    var sendBtn = this; sendBtn.disabled = true;
    cfgP().then(function (c) {
      if (!c || !c.supabaseUrl || !window.crypto || !crypto.randomUUID) throw new Error('no config');
      var id = crypto.randomUUID(), h = { apikey: c.supabaseAnonKey, 'Content-Type': 'application/json' };
      var row = { id: id, kind: box.querySelector('#ctc-topic').value, name: name || null, email: email, organization: null, newsletter: false,
        details: { Question: q, Page: location.pathname } };
      return fetch(c.supabaseUrl + '/rest/v1/leads', { method: 'POST', headers: Object.assign({ Prefer: 'return=minimal' }, h), body: JSON.stringify(row) })
        .then(function (r) {
          if (!r.ok) throw new Error(r.status);
          fetch(c.supabaseUrl + '/functions/v1/email', { method: 'POST', headers: h, body: JSON.stringify({ action: 'notify', type: 'lead', id: id }) });
        });
    }).then(function () {
      closeAsk(); box.querySelector('#ctc-q').value = '';
      say('<p>Thank you' + (name ? ', ' + esc(name) : '') + '. Emily has passed your question on to Dr. K&rsquo;s team, and you&rsquo;ll hear back at <strong>' + esc(email) + '</strong> within two business days.</p>');
    }).catch(function () {
      say('<p>Sorry, that didn&rsquo;t send. Please email <a href="mailto:' + MAIL + '?subject=' + encodeURIComponent('Question from the website') + '&body=' + encodeURIComponent(q) + '">' + MAIL + '</a> or call ' + PHONE + '.</p>');
    }).then(function () { sendBtn.disabled = false; });
  };

  var started = false;
  function open(v) {
    box.classList.toggle('open', v); btn.setAttribute('aria-expanded', v ? 'true' : 'false');
    if (v && !started) {
      started = true; products();
      say('<p>Hi! I&rsquo;m <strong>Emily</strong>, the automated Front Desk helper for Cut the CRAP Leadership. Ask me about the book, the Academy, speaking, workshops, coaching or book clubs. I can also help with <strong>the Academy</strong>, <strong>billing</strong> and <strong>tech problems</strong>. Type a question or tap a topic below.</p>');
      showChips();
    }
    if (v) setTimeout(function () { inp.focus(); }, 50);
  }
  btn.onclick = function () { open(!box.classList.contains('open')); };
  box.querySelector('header button').onclick = function () { open(false); btn.focus(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('open')) { open(false); btn.focus(); } });
  window.ctcChatOpen = function () { open(true); };
})();
