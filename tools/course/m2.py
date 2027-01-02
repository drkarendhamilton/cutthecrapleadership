"""Module 2: Cut Red Tape."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parent))
from build import P
POS = 2
OBJECTIVES = ["Tell the difference between a safeguard and a stumbling block",
              "Challenge a process without starting a war or cutting a needed control",
              "Use the One-Sentence Rule Test to simplify one process safely"]
LESSONS = []

LESSONS.append(dict(title="Module 2 Opening: Process That Outlived Its Purpose", kind="video", minutes=2, body=dict(
    summary="Why cutting red tape starts with knowing what a rule protects.",
    transcript=P(
        "I've spent a lot of my career working with regulators and accreditors. And that work taught me something people don't expect me to say: not every rule is the enemy.",
        "A rule can be inconvenient and still protect the public. Another rule can be familiar, costly and no longer useful. Cutting red tape starts with knowing the difference.",
        "A legitimate process protects something that matters: safety, quality, fair treatment, money, privacy or the law. A needless process uses up attention without adding real protection.",
        "If you can't tell the difference, you risk two failures at once: exhausting your people with pointless steps, and removing the safeguards they depend on.",
        "So here's my rule. Never cut a control just because it slows you down. First understand the risk it manages and who has the authority to change it.",
        "In this module you'll learn to sort safeguards from stumbling blocks, to question a process without insulting the people who run it, and to use your second tool: the One-Sentence Rule Test."),
    after="<h3>By the end of this module, you will be able to</h3><ol><li>Tell the difference between a safeguard and a stumbling block.</li><li>Challenge a process without starting a war or cutting a needed control.</li><li>Use the One-Sentence Rule Test to simplify one process safely.</li></ol>",
)))

LESSONS.append(dict(title="Lesson 2.1: Safeguard or Stumbling Block?", kind="video", minutes=3, body=dict(
    summary="Not every process is sacred, and not every process is stupid. How to tell them apart.",
    transcript=P(
        "One of the most damaging leadership shortcuts is treating every process as either sacred or stupid. Neither position is serious.",
        "Some controls protect money, people, privacy, safety or fairness. Others survive only because no one has reviewed them in years. A good leader knows the difference and can explain it in plain language.",
        "Picture two situations. In the first, a program requires three identical reports with the same data, sent to three people who never compare them. That may be duplication. In the second, the program requires two authorized people to review payments before money leaves the account. That may be a necessary control. Don't cut them with the same scissors.",
        "Here's where leaders get themselves in trouble. They use the phrase “cut the red tape” as permission to skip a control they find inconvenient. That isn't efficiency. It's exposure. Cut duplication, not accountability. Cut delay, not due process.",
        "And there's another side to this. Sometimes the problem isn't too many controls. It's too few. I've helped start programs with small staffs and tight budgets, and that's exactly when someone says, “We know each other. We don't need all that.” Cut that CRAP. You may not need three redundant forms, but you do need to know who approved a payment, what it was for, and who reviewed it. Good intentions don't reconcile an account. Trust deserves a paper trail.",
        "So practice this sentence: “We are going to make this easier without making it less accountable.”"),
    after="<h3>Ask four questions about any step</h3><ol><li><strong>What exactly are we protecting?</strong></li><li><strong>Who has the authority to change it?</strong></li><li><strong>Where is the duplication or delay?</strong> Count steps, handoffs, waiting time and repeat entry.</li><li><strong>How will we know the change is safe?</strong></li></ol><blockquote>We are going to make this easier without making it less accountable.</blockquote>",
    check=[dict(q="Which of these is most likely a safeguard you should keep?",
                options=["Three departments asking for the same information on separate forms", "A second authorized person reviewing payments before money is released", "An approval nobody can explain", "A weekly report no one reads"],
                answer=1, right="Right. A second review before releasing funds protects the mission. Redesign around it; don't remove it.",
                wrong="Not quite. Look for the step that protects money, people, privacy, safety or fairness.")],
)))

LESSONS.append(dict(title="Lesson 2.2: How to Challenge a Rule Without Starting a War", kind="video", minutes=3, body=dict(
    summary="The first sentence that respects the purpose, and the hidden red tape of unclear authority.",
    transcript=P(
        "People who own a process may hear your request for change as criticism of their competence. So your first sentence matters.",
        "Try this: “I know this step was designed to protect something important. Can we walk through the risk it addresses and see whether there's a simpler way to get the same protection?” That's not weakness. It respects the purpose while refusing automatic loyalty to the method.",
        "If someone says, “We've always done it this way,” ask when the process was last tested. If someone says, “Compliance requires it,” ask for the actual requirement and the person authorized to interpret it. If someone says, “That's not my job,” find the owner instead of letting the issue die between departments.",
        "I watched this go wrong with admissions paperwork. Students got caught between offices over missing documents and records that contradicted each other. Admissions thought financial aid had the file. Financial aid pointed back to admissions. And the fix from above was to add more forms and more approvals. Authority multiplied, but accountability didn't. The student waited, and the whole institution inherited the delay.",
        "Sometimes the longest delay isn't a form at all. It's a decision five people discuss and none of them believes they can make. That's the hidden red tape of unclear authority.",
        "One sentence can change the culture: “This decision belongs to this role, with these safeguards, and by this deadline.” Keep that sentence visible. People can't move responsibly when they don't know who's allowed to move."),
    after="<h3>Name who decides</h3><p>For one decision that keeps stalling, write down in plain words:</p><ul><li>Who recommends?</li><li>Who must be consulted?</li><li><strong>Who actually decides?</strong></li><li>Who carries it out?</li><li>Who gets told?</li></ul><blockquote>This decision belongs to this role, with these safeguards, and by this deadline.</blockquote>",
    check=[dict(q="A process owner says, “Compliance requires this step.” What's your best response?",
                options=["“Then we'll never change it.”", "“Let's skip it this once.”", "“Show me the actual requirement and who's authorized to interpret it.”", "“Compliance always says that.”"],
                answer=2, right="Yes. Verify the real requirement and its owner before you keep or change the step.",
                wrong="Not quite. Neither blind loyalty nor a shortcut. Find the actual requirement and who can interpret it.")],
)))

LESSONS.append(dict(title="From the Book: The Form That Protects No One", kind="reading", minutes=3, body=dict(
    summary="A short reading from Chapter 2 of Cut the CRAP Leadership (pages 22 to 30).",
    html=P("Imagine a workforce participant who completes a request online, repeats the same information for an intake specialist, and then waits for approval from a manager who has never met them. Everyone involved is polite. No single employee is doing anything wrong. And still the experience is slow, and nobody can explain why the third step exists.",
           "The first reaction may be to eliminate the approval. Resist that impulse until you know what it protects. Some approvals prevent misuse of funds, protect personal information or meet obligations the organization can't ignore. The problem isn't that controls exist. The problem is that many leaders never ask whether each control still does its job.",
           "Dr. K's proudest work ran this in reverse. In workforce development, her team built pathways for adults who needed practical training and credible credentials, not a maze. The question was direct: <strong>does this requirement protect learning and competence, or does it just delay the person we say we want to serve?</strong> They kept meaningful assessments and standards, and challenged the rest. Participants earned industry credentials.",
           "Underneath all of it is one principle: structure shapes culture, and culture shapes behavior. Every needless step you make your people take teaches them something: that motion matters more than results, and covering yourself matters more than moving the work.")
         + "<h3>A meeting script for the process everyone hates</h3><p><strong>Leader:</strong> “I keep hearing this approval takes too long. Walk me through the steps and tell me where the time goes.”</p><p><strong>Process owner:</strong> “Part of it is a required review. The rest is people repeating the same information.”</p><p><strong>Leader:</strong> “Then we keep the required review and test how to eliminate the duplicate entry. By our next review I want three facts: time saved, errors caught, and whether anyone lost access or protection.”</p><p class=\"muted\">Go deeper: Chapter 2, “Cut Red Tape,” in <em>Cut the CRAP Leadership</em>.</p>",
)))

LESSONS.append(dict(title="Workplace Scenario: Three Forms, One Frustrated Client", kind="scenario", minutes=4, body=dict(
    summary="Practice the decision. Choose what you would do, and see what happens next.",
    setup=P("You manage a community program. Clients fill out an online request, then repeat the same details to an intake specialist, then wait about ten days for a manager to sign an approval.",
            "Your front-line staff are frustrated, and a client just posted a complaint online. Your newest supervisor says, “Let's just stop doing the approval. It's pure red tape.”"),
    steps=[
        dict(q="What do you say to the supervisor?", options=[
            dict(text="“Agreed. Stop the approval starting Monday.”", ok=False,
                 feedback="Fast, but risky. You don't yet know what that approval protects. It may guard funds or eligibility that you're required to verify."),
            dict(text="“Before we change anything, let's find out what each step protects and who has authority to change it.”", ok=True,
                 feedback="Right. You're giving permission to question the process without giving permission to ignore a safeguard."),
            dict(text="“Rules are rules. Tell the client to be patient.”", ok=False,
                 feedback="That protects the process, not the people it exists to serve. The duplication and delay continue.")]),
        dict(q="Mapping the process, you learn the approval checks eligibility for grant funds. The repeated questions protect nothing. What next?", options=[
            dict(text="Keep the eligibility approval, and test one shared intake so clients enter their information once.", ok=True,
                 feedback="Exactly. Cut duplication, not accountability. The safeguard stays; the friction goes."),
            dict(text="Remove the approval anyway; the grant probably won't notice.", ok=False,
                 feedback="That's not efficiency; it's exposure. You'd be trading a slow process for a compliance risk."),
            dict(text="Add a fourth form to track the delays.", ok=False,
                 feedback="Adding a step to manage too many steps is how red tape grows.")]),
        dict(q="The pilot is ready. How do you set it up?", options=[
            dict(text="“The intake lead owns the 30-day pilot. We'll track days to decision, errors, and whether anyone lost protection, and review on the 15th.”", ok=True,
                 feedback="That's a pilot you can defend: an owner, a measure, a safeguard check and a date."),
            dict(text="“Let's try it and see how people feel.”", ok=False,
                 feedback="Feelings matter, but without a measure and an owner you can't tell whether the change helped or just moved the mess.")]),
    ],
    close="<p><strong>The lesson:</strong> the goal isn't to win an argument against bureaucracy. It's to make good work easier to do correctly.</p>",
)))

LESSONS.append(dict(title="Lesson 2.3: Your Tool, the One-Sentence Rule Test", kind="video", minutes=3, body=dict(
    summary="Put the process on one page and label every step.",
    transcript=P(
        "Your tool for this module is the One-Sentence Rule Test.",
        "<strong>Step one.</strong> Put the process on one page. Start at the very first contact and walk it from the user's point of view. Mark every form, approval, handoff and waiting period.",
        "<strong>Step two.</strong> For every step, ask four things. What does this step protect? Who owns it? Who has authority to change it? What would go wrong if it disappeared?",
        "<strong>Step three.</strong> Label each step. <em>Protect</em> for required controls. <em>Improve</em> for necessary steps done inefficiently. <em>Question</em> for duplication whose purpose nobody can identify. Get the proper review before removing any step that may protect people, money, privacy or compliance.",
        "<strong>Step four.</strong> Choose one adjustment, like sharing information between authorized teams or combining two approvals. Write down the owner, the approved change, the decision time and the review date.",
        "If a process owner worries that simplifying a step creates risk, ask them to name the exact risk and the control that addresses it. Keep that control while you pilot the change to the redundant work.",
        "Then make it count. Compare time, rework, errors and any safeguard failures before and after. A faster process that exposes people or resources to new risk is not an improvement.",
        "And take this question with you: Which step exists to protect people, and which exists mainly to protect someone from deciding?"),
    after="<h3>The three labels</h3><table><thead><tr><th>Protect</th><th>Improve</th><th>Question</th></tr></thead><tbody><tr><td>Required control. Keep it.</td><td>Necessary, but slow or clumsy. Redesign it.</td><td>Purpose can't be identified. Test removing it, with approval.</td></tr></tbody></table>",
    check=[dict(q="A step is necessary, but it's done in a slow, clumsy way. Which label fits?",
                options=["Protect", "Improve", "Question", "Remove"], answer=1,
                right="Correct. Necessary work done inefficiently gets the Improve label.",
                wrong="Not quite. Protect is for required controls as they are; Question is for steps whose purpose can't be found.")],
)))

LESSONS.append(dict(title="Your Turn: The One-Sentence Rule Test", kind="activity", minutes=15, body=dict(
    summary="Apply the tool to one real process that frustrates your team or the people you serve.",
    intro=P("Choose one process that frustrates employees and customers alike. Your answers are saved here, and you can print them."),
    fields=[
        dict(id="process", label="The process, and the obligation it was designed to meet"),
        dict(id="steps", label="Every step, from the user's first contact to a completed decision"),
        dict(id="protect", label="Steps labeled PROTECT, and what each one protects"),
        dict(id="improve", label="Steps labeled IMPROVE, and how they could be done better"),
        dict(id="question", label="Steps labeled QUESTION, and who can approve testing their removal"),
        dict(id="owner", label="Who has authority to redesign this process?"),
        dict(id="pilot", label="One change to pilot: owner, permitted change, decision time, review date"),
        dict(id="measure", label="How we'll measure it: time, errors, rework, and whether anyone lost protection"),
        dict(id="reflect", label="Which step exists to protect people, and which exists mainly to protect someone from deciding?"),
    ],
)))

LESSONS.append(dict(title="Module 2 Quiz", kind="quiz", minutes=6, body=dict(
    summary="Eight questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="What does a legitimate process do?", options=["Makes sure every decision is seen by the person at the top", "Keeps the work moving at the same pace for every department", "Protects something that matters, like safety, money or fairness", "Shows the public that the organization is run professionally"], answer=2,
             explain="A legitimate process protects something that matters. A needless one uses up attention without adding protection."),
        dict(q="What is Dr. K's rule before cutting a control?", options=["Ask the people it slows down whether they'd like to see it cut", "Leave it alone, because every control was put there for a reason", "Remove it for thirty days and see whether anyone notices it's gone", "Understand the risk it manages and who has authority to change it"], answer=3,
             explain="Never cut a control just because it slows you down. Understand the risk and the authority first."),
        dict(q="Which phrase best describes responsible red-tape cutting?", options=["Cut duplication, not accountability", "Cut accountability, not people", "Cut whatever compliance allows", "Cut approvals, not meetings"], answer=0,
             explain="Cut duplication, not accountability. Cut delay, not due process."),
        dict(q="Someone says, “We've always done it this way.” What should you ask?", options=["Who decided to do it this way?", "Can we find a way to do it faster?", "Why are you resisting the change?", "When was the process last tested?"], answer=3,
             explain="Ask when the process was last tested, without attacking the person."),
        dict(q="What is the “hidden red tape of unclear authority”?", options=["A rule that only the legal team understands well enough to apply", "A decision several people discuss but none believes they can make", "A leader who keeps every approval on their own desk", "A form that gets sent to the wrong department over and over"], answer=1,
             explain="Sometimes the longest delay is a decision nobody knows they're allowed to make."),
        dict(q="In the One-Sentence Rule Test, what does the QUESTION label mean?", options=["Duplication whose purpose no one can identify", "A step that needs a meeting before it's used", "A necessary step that's done inefficiently", "A required control that no one may change"], answer=0,
             explain="QUESTION is for steps whose purpose nobody can identify. Get approval before removing them."),
        dict(q="Dr. K's small programs taught her that sometimes the problem is:", options=["Too much paperwork", "Too many volunteers", "Too few controls", "Too many meetings"], answer=2,
             explain="Sometimes the problem is too few controls. Trust deserves a paper trail."),
        dict(q="How do you know a process change worked?", options=["The team says the new process feels better than the old one", "Time, errors and rework improved, and no one lost protection", "The leader who asked for the change is satisfied with it", "The steps were cut in half and the chart looks much leaner"], answer=1,
             explain="A faster process that creates new risk isn't an improvement. Measure time, errors, rework and protection."),
    ],
)))

LESSONS.append(dict(title="Module 2 Close: This Week's Assignment", kind="video", minutes=2, body=dict(
    summary="What to remember, and your assignment for this week.",
    transcript=P(
        "You've finished Module 2. Well done.",
        "Here's what I want you to remember. Not every rule is the enemy, and not every rule deserves loyalty. Cut duplication, not accountability. And make sure everyone knows who's allowed to decide.",
        "Your assignment this week: run the One-Sentence Rule Test on one process with the people who use it. Label every step, choose one change to pilot, and name the owner and the review date.",
        "In the next module, we cut assumptions: the stories we tell ourselves about people before we've checked the facts.",
        "I'll see you there. Cut the CRAP. Keep the care. Do the work."),
    after="<h3>This week</h3><p>Run the One-Sentence Rule Test on one process with the people who use it. Pilot one change with an owner and a review date.</p>",
)))
