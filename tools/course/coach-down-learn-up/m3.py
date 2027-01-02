"""Coach Down, Learn Up, Module 3: Learn Up."""
import sys, pathlib; sys.path.insert(0, str(pathlib.Path(__file__).parents[1]))
from build import P
from common import reuse, evaluation, close
POS = 3
OBJECTIVES = ["Admit that experience isn't the same as being current",
              "Set up reverse mentoring with a real purpose, not stereotypes",
              "Build a culture where people can teach upward safely"]
LESSONS = []

LESSONS.append(reuse(6, 2, "Lesson 3.1: Experience Isn't the Same as Being Current"))

LESSONS.append(dict(title="Lesson 3.2: Reverse Mentoring Without Theater", kind="video", minutes=2, body=dict(
    summary="Let the learning need set the partnership, choose a real problem, and close the loop.",
    transcript=P(
        "In my earlier work on multigenerational leadership, I explored reverse mentoring as a way to move insight in both directions. The principle still works, but I wouldn't build it on stereotypes about who knows technology or who understands people.",
        "Let the learning need set the partnership. A newer employee may know a particular software tool. An experienced colleague may know how a decision really travels through stakeholders. Either one might know more about an emerging community need or a service barrier everyone else has missed.",
        "Here's how to set it up so it isn't theater. Choose a problem worth solving. Agree on what information can be shared. Set a few meetings. And ask both partners to show one insight they gained.",
        "The result might be a clearer intake form, a more accessible way to communicate, or a more honest understanding of why a team resists a change.",
        "And the leader should join the exchange too. Ask someone with less authority which part of your explanation was confusing. Ask what they'd improve if they were responsible for one process. Then listen, without demanding applause for asking."),
    after="<h3>Setting up a reverse mentoring pair</h3><ol><li><strong>Purpose:</strong> a real problem worth solving</li><li><strong>Pairing:</strong> by learning need, not age or stereotype</li><li><strong>Boundaries:</strong> what information may be shared</li><li><strong>Rhythm:</strong> a few set meetings</li><li><strong>Proof:</strong> each partner shows one insight gained</li><li><strong>Close the loop:</strong> say what you learned and what you'll change</li></ol>",
    check=[dict(q="What should set a reverse mentoring partnership?",
                options=["Age", "Seniority", "The learning need and a real problem", "Who volunteers first"],
                answer=2, right="Right. Not stereotypes; a real need.", wrong="Not quite. Pairing by age or seniority builds on stereotypes.")],
)))

LESSONS.append(dict(title="Lesson 3.3: Staying Teachable", kind="video", minutes=2, body=dict(
    summary="People rarely teach upward if every correction becomes a threat.",
    transcript=P(
        "I've tried to build my whole leadership around staying teachable.",
        "Once, I was asked to recommend a young leader. When I sat down to name what made him good, it wasn't his vision or his drive, though he had both. It was that he listened. He was just as approachable to the newest employee as to senior management, and he had a habit of taking other people's ideas and building them into strategy that worked. He earned everyone's respect because he never acted as though he was the only person in the room worth learning from.",
        "Asking for input isn't enough on its own. Your culture decides whether people will actually teach you. People rarely teach upward if every correction becomes a threat.",
        "So invite correction without rewarding disrespect, and without demanding emotional labor from people who didn't volunteer to teach you. And always close the loop: explain what you learned and what you'll actually change. If people never see their input go anywhere, they'll stop offering it.",
        "Here's a question to sit with: who has expertise that my title, tenure or assumptions have kept me from hearing?"),
    after="<h3>Signs your team can teach upward</h3><ul><li>People correct you in meetings, respectfully, and nothing bad happens to them.</li><li>You can name something you changed because of a junior colleague's input.</li><li>You report back on what you did with feedback.</li><li>Ideas get credited to the person who had them.</li></ul>",
    check=[dict(q="What's the most important step after someone teaches you something?",
                options=["Thank them publicly and move on", "Close the loop: say what you learned and what you'll actually change", "Take credit for the idea", "Ask them to put it in writing"],
                answer=1, right="Right. If input goes nowhere, people stop offering it.", wrong="Not quite. Think about what keeps people willing to teach you.")],
)))

LESSONS.append(dict(title="Practice: The New Tool Nobody Wants", kind="scenario", minutes=4, body=dict(
    summary="Set up learning in both directions without turning it into a contest.",
    setup=P("Your veteran operations manager, Dana, is struggling with a new scheduling system and quietly working around it. Chris, hired eight months ago, uses it easily. Dana has twenty years of knowledge about which clients need special handling."),
    steps=[
        dict(q="How do you set up the learning?", options=[
            dict(text="Ask Chris to teach Dana the new system.", ok=False,
                 feedback="That's one direction only, and it can feel like a demotion to Dana."),
            dict(text="Pair them on a real problem: getting the client schedule right in the new system. Chris brings the tool; Dana brings the client knowledge.", ok=True,
                 feedback="Right. Each brings a different strength, and neither is “the student.”")]),
        dict(q="In the first meeting, Dana says, “Young people always think technology fixes everything.”", options=[
            dict(text="“Let's leave generations out of it. What does the system get wrong about our clients right now?”", ok=True,
                 feedback="You moved from stereotype to the actual problem."),
            dict(text="Let it slide to keep the peace.", ok=False,
                 feedback="Stereotypes in either direction undermine the partnership.")]),
        dict(q="Three weeks later, they've fixed the client flags. What do you do?", options=[
            dict(text="Ask each of them to share one insight they gained, and tell the team what you'll change because of it.", ok=True,
                 feedback="That's closing the loop. Learning was visible in both directions."),
            dict(text="Move on to the next project.", ok=False,
                 feedback="Without closing the loop, nobody sees that learning upward and across is valued.")]),
    ],
    close="<p><strong>The lesson:</strong> let each person bring a different strength. Experience and being current both matter.</p>",
)))

LESSONS.append(dict(title="Capstone: My Coach Down, Learn Up Plan", kind="activity", minutes=15, body=dict(
    summary="One person to coach, one person to learn from, and a way to keep both going.",
    intro=P("Use initials or no names. Your plan is saved and prints as a single page."),
    fields=[
        dict(id="coach_who", label="COACH DOWN: one person I'll coach over the next 30 days (initials) and the decision they keep bringing me"),
        dict(id="ready", label="Teach, coach or direct?", choices=["Teach first, then coach", "Coach", "Direct this time, then teach"]),
        dict(id="questions", label="The three questions I'll ask"),
        dict(id="decision_right", label="The decision right I'll give them: may decide ___, escalate if ___, review on ___"),
        dict(id="learn_who", label="LEARN UP: someone with less authority who could teach me, and what I'll ask"),
        dict(id="pair", label="A reverse mentoring pair I could set up: the problem, the two people, and what each brings"),
        dict(id="close_loop", label="How I'll close the loop and show what I changed"),
        dict(id="measure", label="How I'll know it worked in 30 days"),
        dict(id="reflect", label="Who has expertise that my title, tenure or assumptions have kept me from hearing?"),
    ],
)))

LESSONS.append(dict(title="Module 3 Quiz", kind="quiz", minutes=5, body=dict(
    summary="Six questions. You need 80% to pass. You can retake it as often as you like.",
    questions=[
        dict(q="What does reverse mentoring require a leader to admit?", options=["Technology matters more than judgment", "Younger people usually see things clearly", "It's time to step aside for someone new", "Experience isn't the same as being current"], answer=3,
             explain="Someone can be less experienced and more current."),
        dict(q="How should reverse mentoring partners be chosen?", options=["By the learning need and a real problem", "By age, so that each generation is heard", "By seniority, so that leaders go first", "At random, so that no one feels singled out"], answer=0,
             explain="Don't build it on stereotypes about who knows what."),
        dict(q="What made the young leader Dr. K recommended stand out?", options=["He had a bold vision and never once backed away from it", "He listened and built others' ideas into the strategy", "He had already held the title at another organization", "He outworked everybody else who was in the room"], answer=1,
             explain="He never acted as though he was the only person worth learning from."),
        dict(q="Why might people stop teaching their leader?", options=["They'd rather the leader learn it in formal training", "They assume the leader already knows all of it by now", "They're busy, and teaching up isn't part of their job", "Correcting them feels risky, or the input goes nowhere"], answer=3,
             explain="People rarely teach upward if correction is risky or ignored."),
        dict(q="What did Dr. K do when her program steering committee suggested changes?", options=["Formed a second committee to study what the first one had suggested", "Changed the program, and asked them to keep telling her what she missed", "Explained the research behind her draft until the committee agreed", "Thanked them warmly, and kept the program the way that she'd drafted it"], answer=1,
             explain="The programs got stronger every time she let the room teach her."),
        dict(q="Coach down and learn up both grow from:", options=["The discipline to have an answer ready before anyone asks you", "The patience to wait until people are ready to hear from you", "The security not to need to be the smartest person in the room", "The authority that comes with a strong title and a clear role"], answer=2,
             explain="That security is the one thing an insecure leader can never fake."),
    ],
)))

LESSONS.append(evaluation("Ask, Then Let Them Teach You"))
LESSONS.append(close("Ask, Then Let Them Teach You",
    ["Remember: every question you ask instead of answering is a deposit in someone else's competence. Teach when the skill is missing, direct when risk demands it, and coach when the person is ready.",
     "And keep learning up. Experience isn't the same as being current."],
    "run one twenty-minute coaching conversation that ends with a decision right, and ask one person to teach you something this week.",
    "If you want to go further, the full course, <em>The Art of Leading with Clarity</em>, covers all eight chapters of the book."))
