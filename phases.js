/*
  phases.js — the learning framework, written as DATA.
  ----------------------------------------------------
  This file has no game logic. It describes the phases the same way a
  phase planning guide does, and the rest of the code reads from it.
  To change the curriculum, you change this file, not the engine.

  The big idea (from the phase-based planning guides):
    Phases change by WHICH NUMBER IS UNKNOWN, not by how big the numbers are.

      Pre-Phase  →  a + b = ?     result unknown
      Phase 1    →  a + ? = 10    change unknown
      Phase 2    →  ? + b = 10    start unknown
      Phase 3    →  any unknown, to 10 and 20
      Mastery    →  any unknown, + and −, to 20

  Each phase also has a MODEL, following C → R → A:
      concrete  = coins in a ten frame (objects to count)
      pictorial = a bar model (a drawing of the parts and the whole)
      abstract  = the equation alone (a picture only if the child asks)
*/

const PHASES = [
  {
    id: "pre",
    name: "Pre-Phase: Ready to Learn",
    island: "Shell Beach",
    emoji: "🐚",
    unknown: "result",
    targets: [10],
    model: "concrete",
    example: "6 + 4 = ?",
    looksLike: "Joining stories with the result unknown: Maya has 6 coins, Leo gives her 4, how many now?",
    goal: "Solid one-step joining problems",
    lookFor: "Counts on from the first group instead of recounting everything from 1",
  },
  {
    id: "p1",
    name: "Phase 1: Beginning",
    island: "Parrot Cove",
    emoji: "🦜",
    unknown: "change",
    targets: [10],
    model: "concrete",
    example: "6 + ? = 10",
    looksLike: "Joining stories with the change unknown: how many more make 10?",
    goal: "Find the missing part using the ten frame",
    lookFor: "Counts the empty boxes, or simply knows the partner of 10",
  },
  {
    id: "p2",
    name: "Phase 2: Developing",
    island: "Coral Reef",
    emoji: "🐠",
    unknown: "start",
    targets: [10],
    model: "pictorial",
    example: "? + 4 = 10",
    looksLike: "Joining stories with the start unknown, shown as a bar model",
    goal: "Use the bar model to find a missing start",
    lookFor: "Points to the missing part of the bar before solving",
  },
  {
    id: "p3",
    name: "Phase 3: Working Toward Mastery",
    island: "Volcano Isle",
    emoji: "🌋",
    unknown: "mixed",
    targets: [10, 20],
    model: "abstract",
    example: "? + 13 = 20",
    looksLike: "Any unknown, to 10 and 20, from the equation alone (a picture only if asked)",
    goal: "Decide which number is unknown, then solve",
    lookFor: "Names what is missing before choosing an answer",
  },
  {
    id: "mastery",
    name: "Mastery",
    island: "Treasure Island",
    emoji: "💎",
    unknown: "mixed-with-subtraction",
    targets: [20],
    model: "abstract",
    example: "20 − ? = 14",
    looksLike: "Addition and subtraction with any unknown, to 20",
    goal: "Solve independently with no support",
    lookFor: "Uses the related fact to check (14 + 6 = 20, so 20 − 6 = 14)",
  },
];

const MODEL_LABELS = {
  concrete: "Concrete: coins in a ten frame",
  pictorial: "Pictorial: bar model",
  abstract: "Abstract: equation only",
};

/*
  Every wrong answer button is built from a specific mistake, so when a
  child picks it, we know WHY they missed. Same format as the guide's
  "Common misconceptions and quick fixes" table.
*/
const MISCONCEPTIONS = {
  addsAll: {
    short: "added every number",
    see: "Adds every number in the problem (6 + ? = 10 → picks 16)",
    why: "Grabbing numbers before picturing the story",
    fix: "Retell the story with no numbers first, then point to what is missing",
    kidHint: "Whoa, that's more than all the treasure! Which number is missing?",
  },
  wrongOperation: {
    short: "wrong operation",
    see: "Subtracts when the story joins, or adds when it separates",
    why: "Choosing the operation by guessing or from a key word, not the action",
    fix: "Act it out: is Maya's pile getting bigger or smaller?",
    kidHint: "Hmm, is Maya getting more coins or giving some away?",
  },
  copiesNumber: {
    short: "copied a number",
    see: "Picks a number that's already in the problem",
    why: "Not yet sure which number is unknown",
    fix: "Point to each number and say what it means; circle the missing one",
    kidHint: "That number is already in the story. What's still missing?",
  },
  offByOne: {
    short: "off by one",
    see: "Answer is off by one",
    why: "Counting slip: counting a box twice or skipping one",
    fix: "Touch and count each box; use the row of five to count on",
    kidHint: "So close! Touch and count each one again.",
  },
  guess: {
    short: "guess",
    kidHint: "Not quite! Look at the picture and try again.",
  },
};
