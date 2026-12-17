// KYOSK — THE DEMO : game mechanics
// ------------------------------------------------------------------
// main.js calls two functions:
//   handleCommand(ctx) -> before the old parser. Handles the new verbs
//                         (take, examine, read, use, put, open, unlock, pull,
//                         push, cut, feed, attack, ask, pet, map, notes, help,
//                         undo, restart...), combat, Signal and Sanity.
//                         Returns true  = handled, the old parser does nothing.
//                         Returns false = the old parser runs (go, talk, clear,
//                         easter eggs). It can rewrite the input first
//                         ("n" -> "go north").
//   afterCommand(ctx)  -> after every command. Room changes, the owl, the
//                         reading glass, the boss, Signal/Sanity, side panel.
// All story content lives in ./objects/. This file is only rules.

import { player } from "./objects/player";
import { objects } from "./objects/objects";
import { npc } from "./objects/npc";
import { world } from "./objects/world";
import { dictionary } from "./objects/dictionary";
import { gsap } from "gsap";

const EXPO = false; // school expo build: swaps the "fuck you" easter egg

// ---------------------------------------------------------------- state
const m = {
  rig: [], // loaded .exe programs, in load order
  combat: null, // { id: "shredder", disadv: false } while fighting the shredder
  shredderHP: 8,
  jammed: false,
  pendingReroll: false,
  bossStep: 0, // 0 = 4B, 1 = 2E, 2 = 7C, 3 = beaten
  bossPunished: false,
  disadv: false,
  anchor: null, // room name of the last anchor used
  notes: [],
  turns: 0, // commands spent in the Net (Sanity -1 every 10)
  lastCommand: "",
  lastHelpRoom: null,
  helpLevel: 0,
  failed: false, // first failure message adds "(Type HELP.)"
  meta: false, // this command was not a turn (help, notes, inventory...)
  lastRoom: player.loc,
  undo: null,
  confirmRestart: false,
  ended: false,
  panel: "",
};

let ctx; // set by setupMechanics
if (!player.flags) player.flags = {};
player.flags.westCount = player.flags.westCount || 0;
const baseDesc = new Map(world.map((r) => [r, r.desc]));

// ---------------------------------------------------------------- helpers
const say = (text) => ctx.print(ctx.terminalOutput, text);
const journal = (text) => ctx.print(ctx.journalOutput, `> ${text}`);
const inv = () => ctx.getInventory();
const room = () => world.find((r) => r.name === player.loc);
const obj = (name) => objects.find((o) => o.name === name);
const owl = () => npc.find((n) => n.name === "owl");
const d10 = () => 1 + Math.floor(Math.random() * 10);
const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hasWord = (text, w) => new RegExp(`(^|\\s)${esc(w)}(\\s|$)`).test(text);
const verbOf = (word) => {
  const short = {
    x: "describe",
    l: "describe",
    g: "again",
    i: "inventory",
    inv: "inventory",
    inventory: "inventory",
    bag: "inventory",
    stats: "inventory",
    status: "inventory",
    health: "inventory",
    z: "wait",
  };
  if (short[word]) return short[word];
  const v = dictionary.verbs.find((v) => v.words.includes(word));
  return v ? v.name : null;
};
const directionOf = (word) => {
  const short = {
    n: "north",
    s: "south",
    e: "east",
    w: "west",
    u: "up",
    d: "down",
    in: "in",
    out: "out",
    exit: "out",
    leave: "out",
  };
  if (short[word]) return short[word];
  const d = dictionary.direction.find((d) => d.words.includes(word));
  return d ? d.name : null;
};
// the word the old parser knows for each direction
const goWord = {
  north: "north",
  south: "south",
  east: "east",
  west: "west",
  up: "up",
  down: "down",
  in: "inside",
  out: "outside",
};
goWord["via the ladder"] = "ladder";

function fail(text) {
  say(m.failed ? text : `${text} (Type HELP.)`);
  m.failed = true;
  m.meta = true;
  return true; // handled: the old parser must not print its own error too
}

// find the best object named in the text. scope: "room", "inv", "all"
function findObject(text, scope = "all", except = null) {
  let best = null;
  let bestScore = 0;
  for (const o of objects) {
    if (o === except) continue;
    const inRoom = o.loc === player.loc;
    const inInv = o.loc === "player";
    if (scope === "room" && !inRoom) continue;
    if (scope === "inv" && !inInv) continue;
    if (scope === "all" && !inRoom && !inInv) continue;
    for (const w of o.words) {
      if (!hasWord(text, w)) continue;
      // longer match wins; then room objects, then inventory, then the avatar
      const score =
        w.length * 10 + (inRoom && !o.everywhere ? 3 : inInv ? 2 : 1);
      if (score > bestScore) {
        best = o;
        bestScore = score;
      }
    }
  }
  return best;
}

function owlHere() {
  const o = owl();
  return o.loc === player.loc
    ? o.events.find((e) => e.predictedLoc === player.loc)
    : null;
}

function glitch(text) {
  if (player.sanity > 6) return text;
  let out = text
    .split("")
    .map((c) => (/[a-z]/.test(c) && Math.random() < 0.03 ? "" : c))
    .join("");
  const lines = out.split("\n").filter((l) => l.trim());
  const pick = lines[Math.floor(Math.random() * lines.length)];
  if (pick) out = out.replace(pick, `${pick}\n${pick}\n${pick}`);
  if (player.sanity <= 3) out += `\n\n${hallucination()}`;
  return out;
}
function hallucination() {
  const lines = [
    "Behind you, someone says your name. When you turn, there is nobody.",
    "For a moment there are two of you in the room. Then there is one. You are not sure which.",
    "Somewhere a telephone is ringing. It stops when you listen for it.",
    "Your cord twitches, as if someone on the other end has picked it up.",
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}

function describeRoom() {
  say(glitch(room().desc));
}

// ---------------------------------------------------------------- game API for objects.js
const g = {
  player,
  get flags() {
    return player.flags;
  },
  say,
  run: (cmd) => dispatch(cmd),
  has: (key) => !!inv()[key],
  hasProgram: (p) => m.rig.includes(p),
  reveal: (name) => (obj(name).loc = player.loc),
  hide: (name) => (obj(name).loc = ""),
  setDesc: (name, text) => (obj(name).desc = text),
  give(name) {
    const o = obj(name);
    o.loc = "player";
    Object.assign(inv(), o.setInventory);
    journal(`${name} added in the inventory`);
  },
  removeItem(key) {
    delete inv()[key];
    const o = objects.find((o) => o.setInventory && o.setInventory[key]);
    if (o) o.loc = o.returnsTo || "";
  },
  load(program, usage = "") {
    if (m.rig.includes(program)) return;
    if (m.rig.length >= player.rigSlots) return say("Your rig is full.");
    m.rig.push(program);
    say(
      `${program} loaded. Slot ${m.rig.length} of ${player.rigSlots}. ${usage}`.trim(),
    );
    journal(`${program} loaded in the rig`);
  },
  damage(n) {
    player.signal = Math.max(0, player.signal - n);
  },
  sanity(n) {
    player.sanity = Math.max(0, Math.min(player.maxSanity, player.sanity + n));
    if (n > 0) journal(`sanity +${n}`);
  },
  save() {
    m.anchor = player.loc;
    player.signal = player.maxSignal;
    journal(`saved at the ${player.loc}`);
  },
  go(direction) {
    m.rewrite = `go ${goWord[direction] || direction}`;
  },
  useCoin,
  openCatalogueDrawer,
  feedShredder,
  attackShredder,
  attackBoss,
};
obj("blank cards").returnsTo = "Card Catalogue"; // there are always more cards

// ---------------------------------------------------------------- main.js entry points
export function setupMechanics(context) {
  ctx = context;
  addConsoleStyle();
  setupAccessibility();
  buildPanel();
  render();
  say(
    "Tip: type LOOK to see where you are. Type what you want to do. Type HELP if you are stuck.",
  );
}

// side panel: Signal bar, Sanity, rig slots, items, location, how to play.
// Made here so index.html stays the template's.
function buildPanel() {
  const frame2 = document.querySelector(".frame2");
  if (!frame2 || frame2.dataset.kyosk) return;
  frame2.dataset.kyosk = "1";
  const block = (label, inner, extraClass = "") => {
    const div = document.createElement("div");
    div.className = `content ${extraClass}`.trim();
    div.innerHTML = `${label ? `<p>${label}</p>` : ""}${inner}`;
    return div;
  };
  const signal = block(
    "signal:",
    '<div class="kyosk-bar"><div class="kyosk-fill" id="kyosk-signal"></div></div>',
  );
  signal.querySelector("p").id = "kyosk-signal-label";
  frame2.insertBefore(signal, frame2.firstChild);
  const sanity = document.querySelector(".sanitypoints")?.closest(".content");
  if (sanity) sanity.querySelector("p").id = "kyosk-sanity-label";
  const rig = block("rig:", '<div id="kyosk-rig"></div>');
  frame2.insertBefore(rig, (sanity || signal).nextSibling);
  const items = ctx.inventoryOutput.closest(".content");
  if (items) items.querySelector("p").textContent = "items:";
}

// Console screen (1280x720 and smaller): bigger text, more space between
// paragraphs, and the side panel hidden until the player types INVENTORY.
// Added from here so main.css stays the template's.
const CONSOLE_CSS = `
@media (max-width: 1280px) {
  .frame1 { transition: width 0.45s ease; }
  .frame2 {
    display: flex; width: 0; padding: 34px 0 30px 0; opacity: 0; overflow: hidden;
    height: 90vh; gap: 14px; white-space: nowrap;
    transition: width 0.45s ease, padding 0.45s ease, opacity 0.3s ease;
  }
  body.kyosk-panel-open .frame1 { width: 68%; }
  body.kyosk-panel-open .frame2 { width: 30%; padding: 34px 26px 30px 62px; opacity: 1; }
  #terminal-output { gap: 22px; max-width: none; }
  #terminal-output p, input { font-size: 24px; line-height: 1.35; }
  .btn { font-size: 22px; }
  .KyZork { font-size: 20px; }
  .frame2 p { font-size: 17px; }
  .frame2 .content { gap: 5px; }
  .frame2 .content:has(.journal) { display: none; }
  .sanitypoints div { width: auto !important; flex: 1; height: 14px !important; }
}
.kyosk-bar { height: 14px; border: 2px solid var(--colour-location); border-radius: 6px 0 6px 0; padding: 2px; }
.kyosk-fill { height: 100%; background-color: var(--colour-location); border-radius: 3px 0 3px 0; transition: width 0.4s; }
.kyosk-dim { color: grey; }
.btn { min-height: 44px; padding: 6px 12px; text-align: left; }
.kyosk-sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
`;
function addConsoleStyle() {
  if (document.getElementById("kyosk-console-css")) return;
  const style = document.createElement("style");
  style.id = "kyosk-console-css";
  style.textContent = CONSOLE_CSS;
  document.head.appendChild(style);
}
// Screen reader, keyboard and motion fixes, done from here so index.html and
// main.js stay the template's.
function setupAccessibility() {
  document.documentElement.lang = "en";
  const input = ctx.terminalInput;
  input.setAttribute("aria-label", "Type a command, then press Enter");
  input.setAttribute("autocomplete", "off");
  input.setAttribute("spellcheck", "false");
  const out = ctx.terminalOutput;
  out.setAttribute("tabindex", "0"); // the scrolling text can be reached by keyboard
  out.setAttribute("aria-label", "Game text");
  const logo = document.querySelector(".KyZork");
  if (logo) {
    logo.setAttribute("role", "heading");
    logo.setAttribute("aria-level", "1");
    logo.setAttribute("aria-label", "KY-ZORK");
  }
  document.querySelector(".frame1")?.setAttribute("role", "main");
  const side = document.querySelector(".frame2");
  if (side) {
    side.setAttribute("role", "complementary");
    side.setAttribute("aria-label", "Status");
  }

  // The scramble animation shows "processing..." first. A screen reader gets a
  // copy of each line in a hidden live region, once the line is final.
  const live = document.createElement("div");
  live.className = "kyosk-sr-only";
  live.setAttribute("aria-live", "polite");
  live.setAttribute("role", "status");
  document.body.appendChild(live);
  new MutationObserver((changes) => {
    changes.forEach((c) =>
      c.addedNodes.forEach((n) => {
        if (n.nodeType !== 1 || n.classList.contains("printed")) return;
        setTimeout(
          () => {
            const line = document.createElement("p");
            line.textContent = n.innerText;
            live.appendChild(line);
            while (live.childNodes.length > 6)
              live.removeChild(live.firstChild);
          },
          reducedMotion() ? 50 : 1100,
        );
      }),
    );
  }).observe(out, { childList: true });

  // Reduced motion: the scramble finishes almost at once
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const applyMotion = () =>
    gsap.globalTimeline.timeScale(motion.matches ? 50 : 1);
  applyMotion();
  motion.addEventListener?.("change", applyMotion);

  // Dialogue buttons: start on the first one, natural Tab order,
  // and Up/Down arrows move through all of them.
  const box = document.getElementById("option-buttons");
  if (box) {
    new MutationObserver(() => {
      const buttons = [...box.querySelectorAll("button")];
      if (!buttons.length) return;
      buttons.forEach((b) => b.removeAttribute("tabindex"));
      buttons[0].focus();
    }).observe(box, { childList: true });
    // runs before the original arrow handler in main.js (which only knew buttons 1 and 2)
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
        const buttons = [...box.querySelectorAll("button")];
        if (!buttons.length) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        const i = buttons.indexOf(document.activeElement);
        const next = e.key === "ArrowDown" ? i + 1 : i - 1;
        buttons[(next + buttons.length) % buttons.length].focus();
      },
      true,
    );
  }
}
const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const openPanel = () => document.body.classList.add("kyosk-panel-open");
const closePanel = () => document.body.classList.remove("kyosk-panel-open");

export function handleCommand(context) {
  ctx = context;
  const input = ctx.terminalInput;
  m.meta = false;
  m.rewrite = null;
  let raw = input.value
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()"']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!raw) return (m.meta = true);
  // the side panel stays open only for the INVENTORY command itself
  if (
    !/^(i|inv|inventory|bag|stats|status|health|(check|examine|look at|x) inventory)$/.test(
      raw,
    )
  )
    closePanel();

  // old easter eggs and "clear" stay in main.js
  if (["clear", "thank you", "thanks", "i kill myself"].includes(raw))
    return false;
  if (raw === "fuck you") {
    if (!EXPO) return false;
    say("Rude. Filed under R.");
    return true;
  }

  if (m.confirmRestart) {
    m.confirmRestart = false;
    if (["y", "yes", "restart"].includes(raw)) {
      location.reload();
      return true;
    }
    say("Restart cancelled.");
    return true;
  }
  if (m.ended && raw !== "restart" && raw !== "undo") {
    say("*** END OF DEMO *** Type RESTART to play again.");
    m.meta = true;
    return true;
  }

  if (raw === "again" || raw === "g") {
    if (!m.lastCommand) {
      say("There is nothing to repeat.");
      m.meta = true;
      return true;
    }
    raw = m.lastCommand;
  } else {
    m.lastCommand = raw;
  }

  if (!["undo", "help", "hint", "notes", "map", "i", "inventory"].includes(raw))
    m.undo = snapshot();

  const handled = dispatch(raw);
  if (m.rewrite) {
    input.value = m.rewrite; // the old parser runs with this command
    return false;
  }
  return handled;
}

// returns true when handled, false to pass the command to main.js
function dispatch(raw) {
  // move the avatar and the owl before anything looks at them
  placeFollowers();
  let m1;

  // ignore little words: "take the sword" = "take sword" ("open drawer a" keeps its letter)
  raw = raw
    .replace(/\b(the|an|my|some|your)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const before = raw;
  raw = raw.replace(/(^|\s)a(?=\s|$)/g, (s, pre, i) =>
    /(drawers?|open) $/.test(before.slice(0, i + pre.length)) ? s : pre,
  );
  raw = raw.replace(/\s+/g, " ").trim();
  if (!raw) return fail("Type a command, for example LOOK.");
  // "I walk north" = "walk north": a leading "I" is the pronoun, not the INVENTORY shortcut.
  // a bare "I" still opens the inventory.
  raw = raw.replace(/^i\s+(?=\S)/, "");
  // "it" = the last thing the player looked at or used
  if (/\bit\b/.test(raw)) {
    const o = m.lastObject;
    if (!o || (o.loc !== player.loc && o.loc !== "player"))
      return fail('What do you mean by "it"? Name the thing.');
    raw = raw.replace(/\bit\b/g, o.words[0]);
  }

  let words = raw.split(" ");
  if (/^(hello|hi|hey|hallo|greetings)\b/.test(raw))
    return (say("Nobody answers. If someone is here, TALK TO them."), true);
  if (/^(bye|goodbye|see you)\b/.test(raw))
    return (say("There is nobody here to say goodbye to."), true);
  if (/^(quit|exit game|log off|logout|log out)$/.test(raw))
    return (
      say(
        "There is no quitting the Net. RESTART starts again from the beginning.",
      ),
      true
    );
  if (
    /^(what|how|now what|what now|what do i do|what can i do|commands|controls)\b/.test(
      raw,
    )
  )
    return help();
  if (/^(take|get|grab|pick up) (all|everything)$/.test(raw))
    return (say("Take things one at a time, for example TAKE COIN."), true);
  if ((m1 = raw.match(/^(drop|throw|leave|discard) (.+)$/))) {
    const o = findObject(m1[2], "inv");
    if (!o && programNamed(m1[2]))
      return (say("It is a program in your rig. It stays there."), true);
    return (
      say(
        o
          ? "You would rather keep it. Nothing in here gives things back."
          : "You don't have that.",
      ),
      true
    );
  }
  if (/^(run|run away|flee|escape|retreat)$/.test(raw)) {
    if (blockedByFight()) return true;
    return (
      say("Nothing is chasing you. Pick a direction: N, S, E or W."),
      true
    );
  }
  if ((m1 = raw.match(/^use (.+?) (?:on|with|at|in|into) (.+)$/)))
    return useOn(m1[1], m1[2], raw);
  // "look at x" -> "examine x"; "where am i" -> look
  if (/^(where am i|look around|look room|look)$/.test(raw) || raw === "l") {
    describeRoom();
    return true;
  }
  if (/^look (at )?(the )?(sky|up)$/.test(raw) && player.loc === "Plain") {
    say("Sky not found.");
    return true;
  }
  if ((m1 = raw.match(/^(look|peer|stare) (in|into|through) (.+)$/)))
    return verbOn("lookin", m1[3], raw);
  if ((m1 = raw.match(/^look at (.+)$/))) raw = `examine ${m1[1]}`;
  raw = raw.replace(/\bwhois\b/g, "owl");
  words = raw.split(" ");

  // programs typed on their own: "infostealer", "run defender", "use sword"
  const program = programNamed(raw);
  if (program && /^(use |run |activate )?\S+( exe)?$/.test(raw))
    return runProgram(program);

  // ------- movement
  const ladder = /\bladder\b/.test(raw) && /^(climb|go|walk|use)\b/.test(raw);
  const stairs =
    /\b(stair|stairs|gate)\b/.test(raw) && /^(climb|go|walk|use)\b/.test(raw);
  const back = /^(go )?back$/.test(raw);
  const enterQ =
    /^(go |walk )?(in|inside|through|enter|enter q|go in|go through)$/.test(
      raw,
    ) || raw === "enter column q";
  let dir = null;
  if (ladder) dir = "via the ladder";
  else if (stairs)
    dir =
      {
        Atrium: "north",
        Stacks: "up",
        Gallery: "down",
        Registry: "up",
        Steps: "north",
      }[player.loc] || "up";
  else if (enterQ) dir = "in";
  else if (words.length === 1 && directionOf(words[0]))
    dir = directionOf(words[0]);
  else if ((verbOf(words[0]) === "go" || words[0] === "enter") && words[1]) {
    const w = words[1] === "to" || words[1] === "into" ? words[2] : words[1];
    dir = directionOf(w) || dirToward(words.slice(1));
    if (!dir && !back)
      return fail(`I don't understand, in which direction do you want to go?`);
  }
  if (back) {
    if (!ctx.getPreviousRoom())
      return (say("Back where? You only just got here."), true);
    if (blockedByFight()) return true;
    m.rewrite = "go back";
    return false;
  }
  if (dir) return move(dir);

  // ------- verbs
  const verb = verbOf(words[0]);
  const rest = words.slice(1).join(" ");

  switch (verb) {
    case "describe":
      return examine(rest, raw);
    case "read":
      return read(rest, raw);
    case "take":
      return take(rest, raw);
    case "inventory":
      return showInventory();
    case "talk":
      if (!owlHere())
        return fail(
          "Unfortunately, communicating with whatever you want to talk to seems to be out of your capacity.",
        );
      if (!/\bowl\b/.test(raw)) m.rewrite = "talk owl";
      return false; // main.js opens the dialogue (textNodes.js)
    case "ask":
      return ask(raw);
    case "put":
      return put(raw);
    case "feed":
      return feed(raw);
    case "attack":
      return attack(rest, raw);
    case "use":
      return use(rest, raw);
    case "open":
    case "unlock":
    case "pull":
    case "push":
    case "cut":
    case "touch":
    case "pet":
    case "knock":
    case "approach":
      return verbOn(verb, rest, raw);
    case "map":
      return showMap();
    case "notes":
      return showNotes();
    case "help":
      return help();
    case "undo":
      return undo();
    case "restart":
      m.confirmRestart = true;
      m.meta = true;
      say("Restart from the beginning? Type YES to confirm.");
      return true;
    case "save":
      return player.loc === "Intake"
        ? verbOn("use", "anchor", "use anchor")
        : (say(
            "You can only save at an anchor. There is one in Intake, just inside the tower.",
          ),
          true);
    case "go":
      return fail(
        "Where do you want to go? North, south, east, west, up or down?",
      );
    case "wait":
      say("Time passes. Or it would, if it were not 04:17.");
      return true;
  }

  // a creature name on its own during a fight = attack it
  if (m.combat && findObject(raw, "room")?.creature) return attack(raw, raw);
  return fail(`I don't know the word "${words[0]}".`);
}

// "go to tower" / "enter tower": find the exit whose room has that name
function dirToward(targetWords) {
  const want = targetWords.filter(
    (w) => !["to", "into", "room", "go"].includes(w),
  );
  if (!want.length) return null;
  if (want.includes("tower") && ["Plain", "Steps"].includes(player.loc))
    return "north";
  for (const e of room().exits || []) {
    const name = (e.room || "").toLowerCase().split(" ");
    if (want.some((w) => name.includes(w))) return e.direction;
  }
  return null;
}

// "use sword on thorns", "use key on door", "use token on pedestal"
function useOn(itemText, targetText, raw) {
  const target = findObject(targetText, "room");
  if (!target) return notHere(targetText);
  const program = programNamed(itemText);
  const item = findObject(itemText, "inv");
  if (program === "Sword.exe" || /\bsword\b/.test(itemText)) {
    if (target.on && target.on.cut)
      return verbOn("cut", targetText, `cut ${targetText}`);
    if (target.creature) return attack(targetText, `attack ${targetText}`);
  }
  if (!item && !program) return fail(`You don't have ${itemText}.`);
  if (target.on && target.on.unlock && item && item.name === "drawer key")
    return verbOn("unlock", targetText, raw);
  if (target.on && target.on.put)
    return put(`put ${itemText} on ${targetText}`);
  if (target.on && target.on.feed)
    return feed(`feed ${itemText} to ${targetText}`);
  return cant(target);
}

// ---------------------------------------------------------------- movement
function blockedByFight() {
  const bossFight = player.loc === "Registry" && m.bossStep < 3;
  if (m.combat || bossFight) {
    say(
      "There is no way back while it is on you. The way you came in has gone dark.",
    );
    return true;
  }
  return false;
}

function move(dir) {
  if (blockedByFight()) return true;
  const here = room();
  const exit = (here.exits || []).find((e) => e.direction === dir);

  // the end of the demo
  if (player.loc === "Registry" && dir === "up" && m.bossStep >= 3) {
    say(`*** END OF DEMO ***

Somewhere below you, an owl says "Who?" and then, after a moment, "Mind how you go."

(Type RESTART to play again.)`);
    journal("end of demo");
    m.ended = true;
    return true;
  }
  // west of the plain: it loops twice
  if (player.loc === "Plain" && dir === "west" && player.flags.westCount < 3) {
    player.flags.westCount += 1;
    const n = player.flags.westCount;
    if (n === 1) {
      say(
        `You walk west for some time. The black ground stretches on, unchanged, until the whole plain flickers and reloads around you. You are standing exactly where you started. The cursors have not moved. One of them clicks.`,
      );
      return true;
    }
    if (n === 2) {
      say(
        `You walk west again. Halfway through a step the world stutters, and you are back where you began. The plain is patient. It can keep this up a great deal longer than you can.`,
      );
      return true;
    }
    say(
      `You walk west a third time, and this time the plain does not reload. The ground beneath your boots thins, flickers, and holds. You get the distinct feeling that nobody has ever been stubborn enough to come this far.`,
    );
  }
  // the shredder blocks the stairs
  if (
    exit &&
    exit.alert === "SHREDDER_BLOCKS" &&
    !player.flags.shredderBeaten
  ) {
    if (m.jammed) {
      say(
        "The shredder is jammed, but it still sits square in the aisle. Finish it first.",
      );
      return true;
    }
    say(
      "You try to slip past. The shredder lurches across the aisle on its treads and blocks the stairs.",
    );
    startShredderFight();
    shredderTurn();
    return true;
  }
  if (!exit) {
    say(
      dir === "via the ladder"
        ? "There is no ladder you can use here."
        : "You can't go that way.",
    );
    return true;
  }
  m.rewrite = `go ${goWord[dir]}`;
  return false; // main.js moves the player (it checks requiredState)
}

// ---------------------------------------------------------------- examine / read / take
function examine(rest, raw) {
  if (!rest || ["room", "around", "place"].includes(rest))
    return (describeRoom(), true);
  if (["inventory", "inv", "bag", "pocket"].includes(rest))
    return showInventory();
  const ev = owlHere();
  const o = findObject(rest);
  if (
    ev &&
    /\b(owl|bird)\b/.test(rest) &&
    !(o && hasWord(rest, "front desk"))
  ) {
    say(ev.desc);
    return true;
  }
  if (o) {
    m.lastObject = o;
    if (o.name === "the cursor") return examineBoss();
    say(o.desc);
    if (o.read) say(`(READ it.)`);
    return true;
  }
  return notHere(rest);
}

function notHere(noun) {
  const last = noun.split(" ").pop();
  if (
    last &&
    hasWord(
      room()
        .desc.toLowerCase()
        .replace(/[.,:;"!?]/g, " "),
      last,
    )
  ) {
    say("It's scenery. The Net drew it and didn't bother with the back.");
    return true;
  }
  fail(`You don't see any ${noun} here.`);
  return true;
}

function read(rest, raw) {
  const o = findObject(rest || "shard");
  if (!o) return (rest ? notHere(rest) : fail("Read what?"), true);
  m.lastObject = o;
  if (!o.read) return examine(rest, raw);
  say(o.read);
  if (!m.notes.includes(o.read)) {
    m.notes.push(o.read);
    journal("shard read (type NOTES)");
  }
  return true;
}

function take(rest, raw) {
  if (!rest) return (fail("Take what?"), true);
  const o = findObject(rest);
  if (!o) return notHere(rest);
  m.lastObject = o;
  if (o.on && o.on.take) return o.on.take(g, { raw }) !== false || cant(o);
  if (o.loc === "player")
    return (say("But you have it already on you !"), true);
  if (!o.takeable) return (say("You can't take that."), true);
  // same as the template's take: inventory gets setInventory
  o.loc = "player";
  Object.assign(inv(), o.setInventory);
  say(`Taken. ${o.name.charAt(0).toUpperCase() + o.name.slice(1)}.`);
  journal(`${o.name} added in the inventory`);
  if (o.name === "floor plan") say("(Type MAP to see it.)");
  if (o.name === "reading glass")
    say("While you carry it, EXAMINE shows the small print.");
  return true;
}

function cant(o) {
  fail(`You can't do that to the ${o.name}.`);
  return true;
}

// generic "verb object": calls objects.js on[verb]
function verbOn(verb, rest, raw) {
  const letter = (raw.match(/drawers?\s+([a-z0-9]{1,2})\b/) || [])[1];
  let o = findObject(rest);
  // "open drawer v" / "open v" in the Card Catalogue
  if (
    !o &&
    verb === "open" &&
    player.loc === "Card Catalogue" &&
    /^[a-z]$/.test(rest)
  )
    o = obj("catalogue drawers");
  if (!o && verb === "cut" && player.loc === "Steps") o = obj("thorns");
  if (!o && verb === "pull" && player.loc === "Gallery") o = obj("lever");
  if (!o)
    return rest
      ? notHere(rest)
      : (fail(`${verb[0].toUpperCase() + verb.slice(1)} what?`), true);
  if (verb === "cut" && !m.rig.includes("Sword.exe") && o.name !== "thorns")
    return (say("You have nothing to cut with."), true);
  m.lastObject = o;
  const fn = o.on && o.on[verb];
  if (!fn) {
    if (verb === "lookin") return examine(rest, raw);
    return cant(o);
  }
  return (
    fn(g, { raw, letter: letter || (rest.length === 1 ? rest : undefined) }) !==
      false || cant(o)
  );
}

// ---------------------------------------------------------------- ask / put / feed / use
function ask(raw) {
  const ev = owlHere();
  if (!ev) return (fail("There is nobody here to ask."), true);
  const topic = (raw.split(" about ")[1] || "")
    .replace(/^(the|my|a|an) /, "")
    .trim();
  if (!topic)
    return (
      say(
        `Ask the owl about what? Try ASK OWL ABOUT ${Object.keys(ev.topics)[0].toUpperCase()}.`,
      ),
      true
    );
  const alias = {
    ziggurat: "tower",
    fortress: "tower",
    me: "vesper",
    myself: "vesper",
    name: "vesper",
    link: "cord",
    cursor: "cursors",
    "six o clock": "six",
    hint: "help",
    ladder: "drawers",
  };
  const key = Object.keys(ev.topics).find(
    (t) => t === topic || t === alias[topic] || topic.includes(t),
  );
  if (!key) return (say(ev.other), true);
  say(ev.topics[key]);
  const line = `Whois, about ${key}: ${ev.topics[key]}`;
  if (!m.notes.includes(line)) m.notes.push(line);
  if (ev.gift && ev.gift.topic === key)
    g.load(
      ev.gift.program,
      "(In a fight: THINKFAST. Its next attack comes half a beat late.)",
    );
  return true;
}

function put(raw) {
  const [left, right] = raw.split(/ (?:on|onto|in|into|inside) /);
  const item = findObject(left || "", "inv");
  const target = right ? findObject(right, "room") : null;
  if (!item) return (fail("You don't have that."), true);
  if (!target) return (say(`Put the ${item.name} on what?`), true);
  if (!target.on || !target.on.put) return cant(target);
  target.on.put(g, { raw, item });
  return true;
}

function feed(raw) {
  const target = findObject(raw.replace(/^\w+ /, ""), "room");
  if (!target) return (fail("There is nothing here to feed."), true);
  const item = findObject(raw, "inv", target);
  if (!target.on || !target.on.feed) return cant(target);
  target.on.feed(g, { raw, item });
  return true;
}

function use(rest, raw) {
  if (!rest) return (fail("Use what?"), true);
  const o = findObject(rest);
  if (o && o.name === "glass token" && player.loc === "Atrium")
    return put("put token on pedestal");
  if (o && o.name === "drawer key")
    return player.loc === "Atrium"
      ? verbOn("unlock", "east door", raw)
      : (say("There is no lock here for it."), true);
  if (o && o.name === "floor plan") return showMap();
  if (o && o.name === "reading glass")
    return (
      say(
        "You raise it to your eye. While you carry it, EXAMINE shows the small print.",
      ),
      true
    );
  if (o && o.name === "blank cards" && player.loc === "Stacks")
    return feed("feed cards to shredder");
  return verbOn("use", rest, raw);
}

// ---------------------------------------------------------------- the card catalogue
function openCatalogueDrawer(letter) {
  const cards = {
    v: `One card. "VESPER. Visitor. Admitted: 7. Departed:" and then nothing. The line is blank.`,
    g: `"GERONIMO. Visitor. Admitted: 7. Departed: 7. Guests: 7. See also: VESPER."`,
    w: `"WARDEN. See: TOP FLOOR." Stamped across it: CARD WITHDRAWN.`,
    o: `"OWL. See: WHOIS." Behind it, a second card: "WHOIS. Front desk. Shift began 18:00. Shift ends:" and nothing after it.`,
    s: `"STAFF. On roll: 412. Present: 0. Filed: 412."`,
    f: `No card. The divider marked FOUNDER has been chewed. Somebody was hungry or bored.`,
    k: `"KYOSK. Supplier. Rigs, Models 1 to 7. Model 8: on order."`,
    z: `"ZIGGURAT. You are here."`,
    c: `"CURSORS. Pest. Do not feed."`,
    q: `It doesn't open. When you pull, the whole column flexes, thin as a sheet of painted board.`,
  };
  if (!letter || !/^[a-z]$/.test(letter))
    return say("Which one? OPEN DRAWER and a letter, A to Z.");
  const card = cards[letter];
  if (!card) {
    say(
      "Blank cards, a great many. You take a handful. Nobody is using them, and from the dust, nobody has in a very long time.",
    );
    if (!g.has("blank cards")) g.give("blank cards");
    return;
  }
  say(card);
  if (letter !== "q" && letter !== "f" && !m.notes.includes(card))
    m.notes.push(card);
  if (letter === "v" && !player.flags.keyFound) {
    player.flags.keyFound = true;
    say("A small brass key is taped to the back.");
    g.reveal("drawer key");
  }
  if (letter === "k" && !m.rig.includes("infostealer.exe")) {
    say(
      "A small file is clipped to it. It slides into your rig with a soft click.",
    );
    g.load(
      "infostealer.exe",
      "(In a fight: INFOSTEALER shows how hard it is to hit, and how much it has left.)",
    );
  }
}

// ---------------------------------------------------------------- combat
const PROGRAMS = {
  "Sword.exe": ["sword", "sword exe", "blade"],
  "infostealer.exe": ["infostealer", "infostealer exe", "info"],
  "Defender.exe": ["defender", "defender exe"],
  "thinkFastChucklenuts.exe": [
    "thinkfast",
    "chucklenuts",
    "thinkfastchucklenuts",
    "thinkfastchucklenuts exe",
    "think fast",
  ],
};
function programNamed(raw) {
  const text = raw.replace(/^(use|run|activate) /, "");
  return Object.keys(PROGRAMS).find((p) => PROGRAMS[p].includes(text)) || null;
}

function runProgram(p) {
  const fighting = m.combat || (player.loc === "Registry" && m.bossStep < 3);
  if (!m.rig.includes(p)) return (say(`${p} is not loaded in your rig.`), true);
  if (p === "Sword.exe") {
    if (fighting) return attack("", "attack");
    return (say("Sword.exe is ready. CUT or ATTACK with it."), true);
  }
  if (!fighting) return (say("Save it for a fight."), true);
  if (m.pendingReroll) {
    m.pendingReroll = false;
    shredderTurn();
  }
  if (p === "infostealer.exe") {
    const boss = player.loc === "Registry";
    say(
      `Thin lines of data slide across the edge of your vision: how hard it is to hit, and how much it has left. ${
        boss
          ? `ES: none, only the glowing address. Signal ${3 - m.bossStep}.`
          : `ES ${obj("shredder").creature.ES}. Signal ${m.shredderHP}.`
      }`,
    );
  }
  if (p === "Defender.exe") {
    player.signal = Math.min(player.maxSignal, player.signal + 2);
    say(
      `The ward unfolds across your forearm in a thin shell of light, and you feel your Signal steady. +2 Signal (${player.signal}/${player.maxSignal}).`,
    );
  }
  if (p === "thinkFastChucklenuts.exe") {
    m.disadv = true;
    say(
      "You fling a burst of junk code into its face. Its next move comes half a beat late.",
    );
  }
  if (m.combat) shredderTurn();
  return true;
}

function attack(rest, raw) {
  let o = rest ? findObject(rest, "room") : null;
  if (!o) o = objects.find((x) => x.loc === player.loc && x.creature);
  if (/\b[0-9][a-z]\b/.test(raw) && player.loc === "Registry")
    o = obj("the cursor");
  if (!o) return rest ? notHere(rest) : (fail("Attack what?"), true);
  if (!o.on || !o.on.attack) return cant(o);
  if (m.pendingReroll) {
    m.pendingReroll = false;
    shredderTurn();
  }
  o.on.attack(g, { raw });
  return true;
}

function startShredderFight() {
  if (m.combat) return;
  m.combat = { id: "shredder" };
  journal("combat: shredder");
  say(
    "Tip: this is a fight. Type ATTACK, or the name of a program in your rig (INFOSTEALER, DEFENDER, THINKFAST). You can still FEED it.",
  );
}

function attackShredder() {
  if (player.flags.shredderBeaten)
    return say("It is already dead. Smoke still curls from its slot.");
  if (!m.rig.includes("Sword.exe"))
    return say("You have nothing to fight with.");
  if (m.jammed) return shredderBeaten("jammed");
  startShredderFight();
  swing(true);
}

function swing(canReroll) {
  const c = obj("shredder").creature;
  if (d10() >= c.ES) {
    const dmg = d10();
    m.shredderHP -= dmg;
    say(
      `You hit. ${dmg} damage. Sparks spray from its casing and it reels back on its treads.`,
    );
    if (m.shredderHP <= 0) return shredderBeaten();
  } else {
    say("You miss. The blade skips off its steel lid.");
    if (canReroll && g.has("coin")) {
      m.pendingReroll = true;
      say(
        "The coin in your pocket feels warm. (USE COIN to reroll. Anything else lets the miss stand.)",
      );
      return;
    }
  }
  shredderTurn();
}

function useCoin() {
  if (!g.has("coin")) return say("You don't have a coin.");
  if (player.loc === "Registry" && m.bossStep < 3)
    return say(
      "You flip the coin. It lands, and nothing winds back. Nothing in here is left to chance.",
    );
  if (!m.pendingReroll)
    return say(
      "You turn the coin over in your fingers. Save it for a missed swing.",
    );
  m.pendingReroll = false;
  g.removeItem("coin");
  say(
    "You flip the coin. It spins far longer than it should, and the moment winds back.",
  );
  swing(false);
}

function shredderTurn() {
  if (!m.combat || player.flags.shredderBeaten) return;
  if (m.jammed)
    return say("The shredder strains against the jam. It can't reach you.");
  let roll = d10();
  if (m.disadv) {
    roll = Math.min(roll, d10());
    m.disadv = false;
  }
  if (roll >= player.ES) {
    const dmg = obj("shredder").creature.attack;
    g.damage(dmg);
    say(
      `It lunges and catches your leg in its teeth. ${dmg} damage. (Signal ${player.signal}/${player.maxSignal})`,
    );
  } else {
    say("It lunges past you and tears a strip out of the shelf instead.");
  }
}

function feedShredder(item) {
  if (player.flags.shredderBeaten) return say("It is not hungry any more.");
  if (m.pendingReroll) {
    m.pendingReroll = false;
    shredderTurn();
  }
  if (!item) return say("Feed it what? It only wants paper.");
  if (item.name === "blank cards" || item.name === "floor plan") {
    g.removeItem(item.name);
    m.jammed = true;
    say(
      `You hold out the paper. The shredder lunges and takes all of it at once, far more than its slot can handle. The motor whines, strains, and stops with a long mechanical groan. It is jammed. While jammed it cannot attack, and one hit finishes it.`,
    );
    if (m.combat) shredderTurn();
    return;
  }
  // key items can never be lost
  say(
    "The shredder takes it into its slot, grinds once, and spits it back out onto the floor at your feet. It only wants paper.",
  );
  if (m.combat) shredderTurn();
}

function shredderBeaten(how) {
  say(
    how === "jammed"
      ? "You bring the sword down on its casing. It shudders, lets out a long, failing beep, and goes still."
      : "The shredder sputters, grinds, and slows to a stop, smoke curling from its slot.",
  );
  say(
    "The lid springs open. Inside, hanging on a chain, is a reading glass. Up to the Gallery is now open.",
  );
  player.flags.shredderBeaten = true;
  m.combat = null;
  m.jammed = false;
  g.reveal("reading glass");
  obj("shredder").desc =
    "The shredder sits dead in the aisle, its lid open, smoke curling from its slot.";
  journal("shredder beaten");
}

// the boss: The Cursor in the Registry
const ADDRESSES = ["4b", "2e", "7c"];
function examineBoss() {
  if (m.bossStep >= 3) {
    const card = `"VESPER. Admitted: 7. Departed: 0." Below that, somebody has added a note in pencil, in looping, lovely handwriting: "this one looks promising."`;
    say(
      `Just a cursor now. It blinks up at you, slow and steady. Where it stood, a single card lies on the floor: ${card}`,
    );
    if (!m.notes.includes(card)) m.notes.push(card);
    return true;
  }
  if (!g.has("reading glass")) {
    say(obj("the cursor").desc);
    say("Static. Too much code, moving too fast to make out.");
    return true;
  }
  const a = ADDRESSES[m.bossStep].toUpperCase();
  say(
    m.bossStep === 0
      ? `Through the glass, its body resolves into lines of code scrolling too fast to follow, and every line reads ACCESS DENIED. All but one. Deep in its side, a single address glows: ${a}. The code there is thin, almost translucent. You could hit that.`
      : `Through the glass, one address glows: ${a}.`,
  );
  return true;
}

function attackBoss(raw) {
  if (m.bossStep >= 3) return say("It is just a cursor now. You let it graze.");
  if (!m.rig.includes("Sword.exe"))
    return say("You have nothing to fight with.");
  const address = (raw.match(/\b([0-9][a-z])\b/) || [])[1];
  if (!address) {
    m.bossPunished = true;
    g.damage(3);
    return say(
      `Your sword passes straight through it and comes out clean. The cursor blinks, and a jagged line of code lashes out at you. 3 damage. (Signal ${player.signal}/${player.maxSignal})`,
    );
  }
  if (address !== ADDRESSES[m.bossStep]) {
    m.bossPunished = true;
    g.damage(3);
    return say(
      `The sword finds the wrong address. The code there snaps shut around the blade and bites back. 3 damage. (Signal ${player.signal}/${player.maxSignal})`,
    );
  }
  m.bossStep += 1;
  m.bossPunished = true; // no bite on the turn you land a hit
  if (m.bossStep === 1)
    return say(
      "You drive the sword into 4B. The cursor convulses, splits into a hundred flickering copies of itself, and snaps back together with a sound like tearing paper. Its code rearranges. Somewhere else in its body, a new address begins to glow: 2E.",
    );
  if (m.bossStep === 2)
    return say(
      "You drive the sword into 2E. The glitch is worse this time. The whole chamber flickers with it, the dome going dark for a full second before it stutters back. One last address lights up: 7C.",
    );
  player.flags.cursorBeaten = true;
  journal("the Cursor beaten");
  say(
    "7C. You know that one. The sword goes in up to your wrist. The cursor stops blinking. Then, line by line, from the top down, it deletes itself, until all that is left in the middle of the chamber is a small, ordinary cursor, knee high, looking up at you. After a moment, it wanders off to graze. At the back of the room, a stair leads up.",
  );
  say("It goes still. For a few seconds the only sound is your own breathing.");
}

function bossTurn() {
  if (m.bossPunished) return (m.bossPunished = false);
  let roll = d10();
  if (m.disadv) {
    roll = Math.min(roll, d10());
    m.disadv = false;
  }
  if (roll >= player.ES) {
    g.damage(3);
    g.sanity(-1);
    say(
      `The cursor blinks, and a jagged line of code lashes out at you. 3 damage, and something small goes missing from your head. (Signal ${player.signal}/${player.maxSignal}, Sanity ${player.sanity}/${player.maxSanity})`,
    );
  } else {
    say("A line of code lashes past you and scores the floor.");
  }
}

// ---------------------------------------------------------------- going dark / losing your mind
function wakeAtAnchor() {
  m.combat = null;
  m.pendingReroll = false;
  m.disadv = false;
  m.jammed = false;
  m.shredderHP = obj("shredder").creature.signal;
  player.signal = player.maxSignal;
  player.loc = m.anchor || "Plain";
  ctx.checkCurrentRoom();
}

function goDark() {
  say(
    m.anchor
      ? "Your vision whites out. The Net lets go of you, and for a long moment there is nothing at all. Then cold iron, a low hum, a pale blue room rendered twice. You are back at the anchor."
      : "Your vision whites out. The Net lets go of you, and for a long moment there is nothing at all. Then flat black ground and static overhead. You are back on the plain.",
  );
  g.sanity(-2);
  journal("went dark");
  wakeAtAnchor();
}

function loseMind() {
  say(
    "Your name slips away mid-thought. You reach for it and find only static. Then cold iron, a low hum, a pale blue room rendered twice. You are back at the anchor, and something is missing.",
  );
  journal("sanity lost");
  wakeAtAnchor();
  player.sanity = 5;
}

// ---------------------------------------------------------------- info commands
function showInventory() {
  m.meta = true;
  openPanel();
  const items = Object.keys(inv());
  say(`Inventory: ${items.length ? items.join(", ") : "nothing"}.
Rig: ${m.rig.length ? m.rig.map((p, i) => `[${i + 1}] ${p}`).join("  ") : "4 empty slots"}.
Signal (health): ${player.signal}/${player.maxSignal}. Sanity: ${player.sanity}/${player.maxSanity}.${m.anchor ? ` Anchor: ${m.anchor}.` : ""}`);
  return true;
}

function showMap() {
  m.meta = true;
  if (!g.has("floor plan")) return (fail("You don't have a map."), true);
  say(`1.9 Registry: north of the Atrium, up the gate stair
1.3 Reading Room / 1.2 Atrium / 1.5 Copy Room: west to east
1.4 Card Catalogue: south of the Reading Room
1.1 Intake: south of the Atrium
1.6 Stacks: north of the Copy Room
1.7 Gallery: up from the Stacks
The floor above is crossed out. "no".`);
  return true;
}

function showNotes() {
  m.meta = true;
  if (!m.notes.length)
    return (
      say(
        "Nothing yet. Shards, cards and the owl's best lines will collect here.",
      ),
      true
    );
  say(m.notes.join("\n\n"));
  return true;
}

function help() {
  m.meta = true;
  if (m.lastHelpRoom === player.loc) m.helpLevel = 1;
  else m.helpLevel = 0;
  m.lastHelpRoom = player.loc;
  say(`Words I know:
LOOK, EXAMINE (X), TAKE, READ, USE, PUT X ON Y, OPEN, UNLOCK, PULL, PUSH, CUT, FEED X TO Y, ATTACK, TALK TO, ASK X ABOUT Y, PET
N, S, E, W, UP, DOWN, IN, BACK, CLIMB LADDER
INVENTORY (I), MAP, NOTES, AGAIN (G), UNDO, RESTART, CLEAR
In a fight: ATTACK, INFOSTEALER, DEFENDER, THINKFAST, USE COIN`);
  const hint = room().hint;
  if (hint)
    say(
      `Nudge: ${hint[m.helpLevel] || hint[0]}${m.helpLevel === 0 ? " (Type HELP again for a stronger nudge.)" : ""}`,
    );
  return true;
}

// ---------------------------------------------------------------- undo
function snapshot() {
  return JSON.stringify({
    player,
    objects: objects.map((o) => [o.loc, o.desc]),
    world: world.map((r) => [r.desc, r.discovered]),
    npc: npc.map((n) => n.loc),
    inv: inv(),
    m: { ...m, undo: null, panel: "", lastObject: null },
  });
}
function undo() {
  m.meta = true;
  if (!m.undo) return (say("There is nothing to undo."), true);
  const s = JSON.parse(m.undo);
  Object.assign(player, s.player);
  objects.forEach((o, i) => ([o.loc, o.desc] = s.objects[i]));
  world.forEach((r, i) => ([r.desc, r.discovered] = s.world[i]));
  npc.forEach((n, i) => (n.loc = s.npc[i]));
  const bag = inv();
  Object.keys(bag).forEach((k) => delete bag[k]);
  Object.assign(bag, s.inv);
  Object.assign(m, s.m, { undo: null, panel: "" });
  ctx.checkCurrentRoom();
  say("Undone. One step back.");
  return true;
}

// ---------------------------------------------------------------- after every command
function placeFollowers() {
  obj("avatar").loc = player.loc;
  owl().loc = player.loc === "Gallery" ? "Gallery" : "Front Desk";
}

export function afterCommand(context) {
  ctx = context;
  placeFollowers();

  // entering a new room
  let entered = false;
  if (m.lastRoom !== player.loc) {
    entered = true;
    if (m.lastRoom === "Plain") player.flags.pettedThisVisit = false;
    if (player.loc === "Registry" && m.bossStep < 3)
      say(
        "(It will strike every turn you spend in here. There is no running from it.)",
      );
    if (!m.tipExamine && player.loc !== "Plain") {
      m.tipExamine = true;
      say(
        "Tip: EXAMINE the things you read about, and TAKE what you can carry.",
      );
    }
    m.lastRoom = player.loc;
  }

  // story state -> room and object text
  world.forEach((r) => {
    const changed = r.state ? r.state() : null;
    if (changed) r.desc = changed;
  });
  if (g.has("reading glass")) {
    objects.forEach((o) => {
      if (o.glass && !o.desc.includes(o.glass)) o.desc += `\n\n${o.glass}`;
    });
    owl().events.forEach((e) => {
      if (e.glass && !e.desc.includes(e.glass)) e.desc += `\n\n${e.glass}`;
    });
  }

  // the owl's gift, when it came from a dialogue button
  Object.keys(PROGRAMS).forEach((p) => {
    if (inv()[p]) {
      delete inv()[p];
      g.load(p);
    }
  });

  if (!m.meta && !m.ended) {
    if (player.loc === "Registry" && m.bossStep < 3 && !entered) bossTurn();
    m.turns += 1;
    if (m.turns % 10 === 0) {
      player.sanity = Math.max(0, player.sanity - 1);
      journal("sanity -1 (time in the Net)");
    }
    if (player.sanity <= 3 && player.sanity > 0 && Math.random() < 0.2)
      say(hallucination());
  }

  if (player.signal <= 0) goDark();
  if (player.sanity <= 0) loseMind();
  render();
}

// side panel: items, rig, Signal bar, Sanity bar
function render() {
  const items = Object.keys(inv()).map((k) => `- ${k}`);
  const text = items.length ? items.join("\n") : "nothing yet";
  if (text !== m.panel) {
    m.panel = text;
    while (ctx.inventoryOutput.firstChild)
      ctx.inventoryOutput.removeChild(ctx.inventoryOutput.firstChild);
    ctx.print(ctx.inventoryOutput, text);
  }
  const rig = document.getElementById("kyosk-rig");
  if (rig) {
    rig.innerHTML = "";
    for (let i = 0; i < player.rigSlots; i++) {
      const p = document.createElement("p");
      p.textContent = `[${i + 1}] ${m.rig[i] || "----"}`;
      if (!m.rig[i]) p.className = "kyosk-dim";
      rig.appendChild(p);
    }
  }
  const sigLabel = document.getElementById("kyosk-signal-label");
  if (sigLabel)
    sigLabel.textContent = `signal: ${player.signal}/${player.maxSignal}`;
  const fill = document.getElementById("kyosk-signal");
  if (fill) fill.style.width = `${(100 * player.signal) / player.maxSignal}%`;
  const sanLabel = document.getElementById("kyosk-sanity-label");
  if (sanLabel)
    sanLabel.textContent = `sanity: ${player.sanity}/${player.maxSanity}`;
  // the 6 bars of the template's meter show Sanity (10 points)
  const bars = document.querySelectorAll(".sanitypoints div");
  const lit = Math.ceil((player.sanity / player.maxSanity) * bars.length);
  bars.forEach((b, i) => (b.style.opacity = i < lit ? "1" : "0.15"));
}
