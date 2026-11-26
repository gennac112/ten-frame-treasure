# 🏴‍☠️ Ten Frame Treasure

**An adaptive number bonds game for K–2, built on phase-based small-group instruction.**

▶️ **Play it:** https://gennac112.github.io/ten-frame-treasure/

Children sail from island to island with Maya and Leo, finding the missing number in stories like
*"Maya has 6 coins. Leo gives her some more. Now she has 10. How many did Leo give her?"*
The game places each child, adapts to them as they play, and gives the teacher a report they can act on.

---

## The learning design

### Phases change by *which number is unknown*, not by how big the numbers are

| Phase | Problem | Model |
|---|---|---|
| Pre-Phase: Ready to Learn | 6 + 4 = ? (result unknown) | Concrete: coins in a ten frame |
| Phase 1: Beginning | 6 + ? = 10 (change unknown) | Concrete |
| Phase 2: Developing | ? + 4 = 10 (start unknown) | Pictorial: bar model |
| Phase 3: Working Toward Mastery | any unknown, to 20 | Abstract: equation only |
| Mastery | addition and subtraction, any unknown | Abstract |

The structure comes from the phase planning guides I wrote for my school's math intervention work.
Supports fade from **concrete → representational → abstract** as the child grows.

### How it adapts

- **Placement check.** 8 problems, 2 per phase. The child starts in the first phase where they miss a problem.
- **Show What You Know.** Every 5 practice problems end in a 3-question check with no hints.
  **Two clean checks in a row move the child up a phase**; two rough checks step them back to rebuild.
- **Weak facts come back.** Each number bond (3 + 7, 4 + 6…) is tracked separately, and the ones a child
  misses are asked more often.
- **Every wrong answer is a diagnosis.** Each wrong answer choice is built from a real misconception,
  so a wrong pick tells the teacher *why*:

| What you see | What's going on | Quick fix |
|---|---|---|
| 6 + ? = 10 → picks 16 | Adds every number before picturing the story | Retell the story with no numbers first |
| Picks a number already in the problem | Not yet sure which number is unknown | Point to each number and say what it means |
| Off by one | Counting slip | Touch and count each box |
| Adds when the story separates | Choosing the operation from a guess or key word | Act it out: bigger or smaller? |

### For the teacher

A **grown-ups' report** shows:
- the current phase, with its goal and look-fors
- a mastery grid for every number bond to 10 and 20
- the misconceptions seen, each with a quick fix
- every phase change and why it happened
- teacher overrides

### Accessibility

- Read-aloud button, so reading level doesn't get in the way of the math
- Full keyboard play
- Screen-reader announcements
- Respects reduced-motion settings
- Never uses color alone to show status

---

## How the code is organized

Plain HTML, CSS and JavaScript. No frameworks and no build step.

| File | Job |
|---|---|
| `phases.js` | The curriculum, written as **data**: phases, models, misconceptions. Change the teaching without touching the logic. |
| `engine.js` | The adaptive "brain": placement, problem choice, mastery tracking, phase moves. It never touches the screen. |
| `game.js` | Everything the child sees and clicks. |
| `dashboard.js` | The grown-ups' report. |
| `style.css` | The look. Colors are set in one place at the top. |

Progress is saved in the browser with `localStorage`, so no account or server is needed and no student data leaves the device.

## Run it yourself

Download the files and open `index.html` in any browser.

## What's next

- Profiles for a whole class, with a class-level report
- More strands built on the same phase engine (place value, skip counting)
- Testing with real students, like the Beta Tester Reports from my Logic Lab

---

Designed and built by Genevieve Campuzano Garrido, a math teacher and curriculum designer.
