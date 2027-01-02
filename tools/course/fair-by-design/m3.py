"""Fair by Design, Module 3: When the Concern Is Serious."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
from common import evaluation, close
POS = 3
OBJECTIVES = ["Respond to a serious concern without prejudging innocence or guilt",
              "Handle conflicts of interest and financial questions through proper review",
              "Decide whether to stay and challenge or step away, responsibly"]
LESSONS = []

LESSONS.append(dict(title="Lesson 3.1: Neither Innocent nor Guilty Before the Facts", kind="video", minutes=3, body=dict(
    summary="Two familiar wrong responses, and the response that holds care and due process together.",
    transcript=P(
        "Politics becomes most dangerous when the issue is serious: alleged harassment, coercion, boundary violations, conflicts of interest, retaliation, or the handling of entrusted money.",
        "Suppose a manager hears that someone with influence has crossed a workplace boundary. The wrong responses are familiar. “That person would never do that.” Or, “Everyone knows what they're like.”",
        "Neither is an investigation. The first prejudges innocence. The second prejudges guilt. Both can do harm.",
        "Here's the better response: “Thank you for raising this. I take it seriously. I can't promise a particular finding before the facts are reviewed, but I'll make sure it goes through the appropriate process and that retaliation isn't tolerated.”",
        "Then follow through, without holding an informal public trial. Protect the people involved. Preserve relevant information. Avoid gossip. Follow policy and law. And route it to an impartial process. Sometimes interim protective steps are needed while a qualified reviewer looks at the facts. The goal is safety and fairness, not punishment by rumor.",
        "Care isn't covering for people. Care is refusing to let power decide who deserves due process."),
    after="<h3>Two wrong responses</h3><table><thead><tr><th>“They'd never do that.”</th><th>“Everyone knows what they're like.”</th></tr></thead><tbody><tr><td>Prejudges innocence</td><td>Prejudges guilt</td></tr></tbody></table><h3>The better response</h3><blockquote>“Thank you for raising this. I take it seriously. I can't promise a particular finding before the facts are reviewed, but I'll make sure it goes through the appropriate process and that retaliation isn't tolerated.”</blockquote>",
    check=[dict(q="A concern is raised about a well-liked senior leader. Which response is fair?",
                options=["“They'd never do that.”", "“I'm not surprised.”", "“I take this seriously and will make sure it goes through the proper process, with no retaliation.”", "“Let's talk about it at the team meeting.”"],
                answer=2, right="Right. No prejudgment either way, and a fair process.", wrong="Not quite. Both dismissal and assumed guilt replace evidence with personality.")],
)))

LESSONS.append(dict(title="Lesson 3.2: Conflicts of Interest and Entrusted Money", kind="video", minutes=2, body=dict(
    summary="Relationships and finances need the same discipline: disclosure, records and independent review.",
    transcript=P(
        "Two kinds of concerns come up again and again: relationships that create a conflict, and questions about money.",
        "A workplace relationship may be completely consensual and still create a conflict in assignments, evaluations or access to resources. The answer is disclosure, managing supervisory power, stepping aside where needed, and fair treatment under the rules that apply.",
        "Financial concerns need the same principle. Use verified records, an appropriate independent review, and your established reporting procedures. Don't announce fraud because a discrepancy exists. And don't ignore a discrepancy because the person involved is respected. Both responses replace evidence with personality.",
        "Titles don't confer exemptions. Friendships don't erase boundaries. And a worthy mission never justifies mishandling entrusted resources.",
        "Here's what doing the right thing usually looks like: nothing dramatic. Record the incident. Make the required referral. Disclose the relationship. Ask who authorized the expense. Make sure an employee's concern is heard by someone impartial. It's ordinary work, completed when somebody would rather it disappear."),
    after="<h3>Counter politics with</h3><ul><li>Documented criteria</li><li>Conflict-of-interest disclosure and recusal</li><li>Independent review of records</li><li>Safe reporting routes</li><li>Consistent protection against retaliation</li><li>Decisions people can explain without whispering</li></ul><blockquote>Titles don't confer exemptions. Friendships don't erase boundaries.</blockquote>",
    check=[dict(q="An expense report from a respected director doesn't match the receipts. What's right?",
                options=["Announce possible fraud", "Ignore it because of who it is", "Preserve the records and get an appropriate independent review", "Ask the director's friends what they think"],
                answer=2, right="Right. Neither sensationalize nor silence it. Use records and review.", wrong="Not quite. Both overreacting and ignoring it replace evidence with personality.")],
)))

LESSONS.append(dict(title="Lesson 3.3: When the Seat at the Table Costs Too Much", kind="video", minutes=3, body=dict(
    summary="Stay and challenge, or step away? Dr. K's story, and the questions to ask first.",
    transcript=P(
        "I once held a volunteer leadership seat in a civic organization because I believed community leadership mattered. I wanted the members to exercise their own judgment and do the work they were entrusted to do.",
        "Over time, I saw and heard things that troubled me. In my opinion, outside pressure was being placed on the group and its members, and I also heard about arrangements that raised ethical concerns for me. I'm describing my own observations and concerns, not claiming anything was independently proved.",
        "I had an uncomfortable choice. I could keep the position and the access, and tell myself the influence was worth the price. Or I could admit that the title meant little if I couldn't serve with the independence the role required. I stepped down. Not as a verdict against everyone involved, but as a decision about what I could responsibly put my name behind.",
        "Before you stay or leave, ask yourself some questions. Have I raised the concern through the right channel? Have I recorded what I know accurately? Have I listened to the response? Would leaving put someone at risk, or abandon a duty I still owe?",
        "Sometimes the right answer is to stay and work for change. Sometimes it's an independent review. Sometimes it's stepping away. And if you have to say no, you can do it without theatrics: “I respect the people involved, but I can't support this decision as it stands. My concerns are about the process and the criteria.”",
        "A seat at the table isn't worth selling your judgment. What isn't leadership is hiding behind a title and calling your silence loyalty."),
    after="<h3>Before you stay or step away, ask</h3><ul><li>Have I raised the concern through the right channel?</li><li>Have I recorded what I know accurately?</li><li>Have I listened to the response?</li><li>Would leaving put someone at risk, or abandon a duty I still owe?</li><li>Can I still act independently in this role?</li></ul><blockquote>“I respect the people involved, but I can't support this decision as it stands. My concerns are about the process and the criteria. I'm willing to explain them and take part in a fair review.”</blockquote>",
    check=[dict(q="What should you do before stepping away from a role over ethical concerns?",
                options=["Announce your reasons publicly", "Raise the concern through the right channel, record what you know, and check what duties you still owe", "Leave immediately without a word", "Take the files with you"],
                answer=1, right="Right. Leaving can be responsible, but it doesn't erase your duties.", wrong="Not quite. Look for the answer that fulfills your responsibilities first.")],
)))

LESSONS.append(dict(title="Practice: The Friend and the Contract", kind="scenario", minutes=4, body=dict(
    summary="The concern involves someone you like.",
    setup=P("You chair a selection committee for a $40,000 vendor contract. One bidder is owned by your close friend from college. Separately, a staff member tells you privately that a committee member may have shared the other bids with your friend's company."),
    steps=[
        dict(q="What do you do about your own connection?", options=[
            dict(text="Disclose the friendship to the committee and step out of this decision.", ok=True,
                 feedback="Right. Disclosure and recusal protect the decision, your friend and you."),
            dict(text="Stay on, since you know you'll be fair.", ok=False,
                 feedback="Feeling fair isn't the standard. A decision has to withstand review by people who disagree with it.")]),
        dict(q="What do you do about the report that bids were shared?", options=[
            dict(text="Ask your friend directly whether it's true.", ok=False,
                 feedback="That's an informal investigation by someone with a conflict. It can also tip off the people involved."),
            dict(text="Thank the staff member, document what was reported, and route it to the organization's designated review process.", ok=True,
                 feedback="Exactly. Take it seriously, prejudge nothing, and use the impartial process.")]),
        dict(q="A colleague says, “You'll wreck your friendship over a rumor.” What's your answer?", options=[
            dict(text="“I'm not deciding anything about my friend. I'm making sure a fair process does. That protects everyone, including them.”", ok=True,
                 feedback="That's care and due process in the same room."),
            dict(text="“You're right. I'll drop it.”", ok=False,
                 feedback="That's loyalty becoming silence. Relationships don't get to replace integrity.")]),
    ],
    close="<p><strong>The lesson:</strong> cutting politics isn't refusing relationships. It's refusing to trade away the mission for one.</p>",
)))

LESSONS.append(dict(title="Capstone: Make One Decision Fair by Design", kind="activity", minutes=15, body=dict(
    summary="The Politics and Fairness Check from the book, applied to a real upcoming decision.",
    intro=P("Choose an upcoming decision about people, money or opportunity. Don't record names, allegations or confidential matters. Your plan is saved and prints as a single page."),
    fields=[
        dict(id="decision", label="The decision or opportunity"),
        dict(id="criteria", label="Objective qualifications or criteria (written before any names)"),
        dict(id="conflicts", label="Relationships or conflicts to disclose, including my own"),
        dict(id="who", label="Who should make the decision, and who should step aside"),
        dict(id="swap", label="Swap test: would the standard change if a different person were involved?"),
        dict(id="record", label="How the reasoning will be documented"),
        dict(id="explain", label="How affected people will get an appropriate explanation"),
        dict(id="concerns", label="Where concerns can go, and how retaliation will be prevented"),
        dict(id="measure", label="How I'll know the process was fair (what I'll check, and when)"),
    ],
)))

LESSONS.append(dict(title="Module 3 Quiz", kind="quiz", minutes=5, body=dict(
    summary="Six questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="“That person would never do that” is a problem because it:", options=["Invites retaliation", "Prejudges innocence", "Prejudges guilt", "Breaks confidentiality"], answer=1,
             explain="And “Everyone knows what they're like” prejudges guilt. Neither is an investigation."),
        dict(q="What does care look like when a serious concern involves someone powerful?", options=["Giving the team a quick answer so that people can move on", "Protecting their reputation until the facts come out", "Staying out of it, because it isn't yours to decide", "Refusing to let power decide who deserves due process"], answer=3,
             explain="Care isn't covering for people."),
        dict(q="A workplace relationship creates a possible conflict. What's the answer?", options=["Disclosure, recusal where needed, and fair treatment", "Keeping it private, so that no one is embarrassed", "Leaving it alone, as long as it's consensual", "Ending the relationship, or one of the two jobs"], answer=0,
             explain="Consensual relationships can still create conflicts that must be managed."),
        dict(q="A financial discrepancy involves a respected person. What should you avoid?", options=["Keeping the records exactly as they are", "Asking for an independent review of it", "Following the reporting procedure", "Ignoring it because of who they are"], answer=3,
             explain="And don't announce fraud just because a discrepancy exists."),
        dict(q="Why did Dr. K step away from her volunteer leadership seat?", options=["She couldn't serve with the independence the role required", "She'd finished her term and somebody else was elected", "She'd been asked to leave after a public disagreement", "She had too many other commitments to give it enough time"], answer=0,
             explain="A seat at the table isn't worth selling your judgment."),
        dict(q="Before stepping away from a role, what should you check?", options=["Whether leaving now will hurt your reputation or your next opportunity", "Whether the people who stay behind will understand why you had to go", "Whether you've used the right channels and met the duties you still owe", "Whether enough people agree with you to leave at the very same time"], answer=2,
             explain="Stepping away doesn't erase duties. It clarifies which remain."),
    ],
)))

LESSONS.append(evaluation("Fair by Design"))
LESSONS.append(close("Fair by Design",
    ["Remember: a fair decision is one you can explain before you know who benefits. Write the criteria first, run the swap test, and keep a clean record.",
     "And when a concern is serious, refuse both shortcuts: don't prejudge innocence, and don't prejudge guilt. Care and due process belong in the same room."],
    "use your capstone plan on one real decision in the next 30 days.",
    "If you want to go further, the full course, <em>The Art of Leading with Clarity</em>, covers all eight chapters of the book."))
