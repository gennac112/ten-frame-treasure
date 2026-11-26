# 🏴‍☠️ Ten Frame Treasure

**A math game that does what I do in small-group intervention: find where each child is, practice what they need, and tell the teacher why they're struggling.**

▶️ **Play it:** https://gennac112.github.io/ten-frame-treasure/
*(Try the "For grown-ups 📊" report after a few problems.)*

---

## The problem I kept seeing

Most math practice apps tell a teacher **that** a child got something wrong. Very few tell the teacher **why**.

A child who answers 16 to *"6 + ? = 10"* isn't guessing. They added every number they could see before picturing the story. A teacher who knows that can fix it in two minutes. A teacher who only sees "incorrect" can't.

Many tools also put every child on the same path, at the same pace. In my classroom, that's never how learning works.

## My framework

I'm a math teacher, and I wrote phase-based planning guides for my school's small-group intervention. They grew into a schoolwide initiative. The key idea:

> **Children move through phases based on *which number is unknown*, not on how big the numbers are.**

| Phase | What the child solves | What they see |
|---|---|---|
| Pre-Phase: Ready to Learn | 6 + 4 = ? | Coins in a ten frame (concrete) |
| Phase 1: Beginning | 6 + ? = 10 | Coins in a ten frame (concrete) |
| Phase 2: Developing | ? + 4 = 10 | A bar model drawing (pictorial) |
| Phase 3: Working Toward Mastery | Any missing number, up to 20 | The equation alone (abstract) |
| Mastery | Addition and subtraction, any missing number | The equation alone (abstract) |

The supports fade as the child grows: from objects to pictures to numbers.

## What the game does

It follows the same steps I take with a small group:

1. **Finds where the child starts.** An 8-question placement check (two per phase) puts each child in the first phase where they slip.
2. **Practices what they need.** It keeps track of every number pair (3 + 7, 4 + 6…). The ones a child misses come back more often.
3. **Notices *why* a child is wrong.** Every wrong answer choice is built from a real misconception, so each wrong pick tells the teacher something:

| What you see | What's going on | Quick fix |
|---|---|---|
| 6 + ? = 10 → answers 16 | Adding every number before picturing the story | Retell the story with no numbers first |
| Picks a number already in the problem | Not yet sure which number is missing | Point to each number and say what it means |
| Off by one | A counting slip | Touch and count each box |
| Adds when the story takes away | Choosing the operation by guessing | Act it out: is the pile getting bigger or smaller? |

4. **Moves them up when they're ready.** After every 5 practice problems there's a short "Show What You Know" check. **Two clean checks in a row, and the child sails to the next island.** Two tough checks in a row, and they step back to rebuild.
5. **Explains itself to the teacher.** The grown-ups' report shows:
   - where the child is and what to look for
   - which number facts are solid
   - which misconceptions keep appearing, with a quick fix for each
   - every phase change **and the reason for it**
   - teacher overrides, because the teacher always knows the child best

## Built for every child

- **A read-aloud button**, so reading level never gets in the way of the math.
- **The same two characters, Maya and Leo, in every problem.** That supports English language learners: only the numbers and the situation change.
- **Mistakes are gentle.** A wrong answer gets a hint and another try, never a penalty screen.
- **Works with a keyboard and screen readers**, and respects reduced-motion settings.
- **No accounts, and no student data leaves the device.** Progress is saved only in the browser.

## What I learned building it

**A tool is only as good as what it tells the teacher.** The most important part of the game isn't the coins or the islands. It's the report that turns a wrong answer into a next step.

**Teachers need to see the reasoning.** Every time the game moves a child, it writes down why. If a tool makes decisions about children, teachers deserve to know how it made them.

**You don't need to be a programmer to build something real.** I started with zero coding experience. I designed the framework, the phases and the misconceptions, and I built the game with AI as my coding collaborator. That taught me how these tools actually work, which helps me talk honestly with teachers who are unsure about them.

## What's next

- Testing it with real students, and changing it based on what they show me
- Class profiles, so a teacher sees the whole group at a glance
- New math topics on the same phase framework

---

*Designed by Genevieve Campuzano Garrido, math teacher and curriculum designer. Built with AI as a coding collaborator.*

<details>
<summary>For the technically curious: how it's built</summary>

Plain HTML, CSS and JavaScript. No frameworks and no server.

| File | What it does |
|---|---|
| `phases.js` | The curriculum, written as data: phases, models, misconceptions |
| `engine.js` | The adaptive logic: placement, choosing problems, tracking mastery, moving between phases |
| `game.js` | What the child sees and clicks |
| `dashboard.js` | The grown-ups' report |
| `style.css` | Colors and layout |

To run it yourself, download the files and open `index.html` in a browser.

</details>
