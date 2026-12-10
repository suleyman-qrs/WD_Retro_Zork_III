// KYOSK — THE DEMO
import { player } from "./player";
// Rooms. Same shape as the template: name, discovered, desc, exits.
// New optional fields:
//   code   -> the number on the FigJam board
//   state  -> () => text that replaces desc when the room has changed
//   hint   -> [soft nudge, strong nudge] for HELP
//   exits[].requiredState reads player.flags (story progress)
// A missing direction prints "You can't go that way."

// printed by startGame() in main.js
export const prologue = `THE DEMO
A KYOSK Interactive Fiction

In a seedy bar in the underworld of Neo Elysium, a corporate agent called Geronimo bought you a drink and offered you a job, and you asked fewer questions about the job than you did about the drink.

A rival company walked out of its data fortress eleven years ago and never went back. All you had to do was go in, climb to the top and bring out whatever was still running up there. The money was good. You are, as you told him twice, very good at this.

That is the last thing you remember clearly.

(Type HELP if you get stuck.)`;

export const world = [
  // ---------------------------------------------------------------- PART 0
  {
    name: "Plain",
    code: "0.1",
    discovered: true,
    desc: `You open your eyes on a flat black plain that runs out to every horizon. There is no sky above you, only a low ceiling of grey static that hisses faintly, like rain on a tin roof a long way off. Nothing here casts a shadow, including you.

You know this place, or places like it. This is the Net, and you are standing in it in your avatar.

To the north, a white tower rises in five stepped tiers, the only thing for miles that anyone took the time to finish. The data fortress. The job.

A thin cord, no wider than a pencil, trails from the back of your avatar's head and lies across the ground behind you. The other end is attached to nothing.

A short way off, a small herd of cursors grazes on the dark ground.

Paths lead north, south and east.`,
    hint: [
      "Look at yourself. Then look around. Three paths, and the plain is bigger than it says.",
      "The tower is north, but the door needs something sharp. Try EAST first. And never trust a plain that says 'three paths'.",
    ],
    exits: [
      { direction: "north", navigable: true, room: "Steps" },
      { direction: "south", navigable: true, room: "Front Desk" },
      { direction: "east", navigable: true, room: "Clearing" },
      // west loops twice before it lets you through (see mechanics.js)
      {
        direction: "west",
        navigable: true,
        room: "Well",
        requiredState: () => player.flags.westCount >= 3,
        alert: "",
      },
    ],
  },
  {
    name: "Well",
    code: "0.5",
    discovered: false,
    desc: `You have walked off the edge of what was planned. The ground under you is only half rendered, a grey wireframe that sags a little with each step, and past it there is nothing at all.

In the middle of this nothing stands a well with a low wall of rough stone, moss in its cracks. It has no business being here.

The only way back is east.`,
    hint: ["Look into the well.", "PULL ROPE."],
    exits: [{ direction: "east", navigable: true, room: "Plain" }],
  },
  {
    name: "Front Desk",
    code: "0.2",
    discovered: false,
    desc: `The plain gives way to a patch of polished floor, and on it stands a mahogany front desk, as solid and out of place as a gravestone.

Behind the desk sits an owl, enormous, a barn owl more or less, its pale face turned toward you. It watches you come. It does not blink. You would prefer it if it did.

Somewhere in the distance a telephone is ringing. Nobody answers it.

The plain lies to the north.`,
    hint: ["TALK TO OWL. Then ASK OWL ABOUT things.", "ASK OWL ABOUT HELP. And ABOUT TOWER."],
    exits: [{ direction: "north", navigable: true, room: "Plain" }],
  },
  {
    name: "Clearing",
    code: "0.3",
    discovered: false,
    desc: `You walk east until the plain runs out of new things to show you. Ahead, there is a ring of ground the cursors have left untouched, and in the middle of it a rig lies on its back with its strap undone.

Standing guard beside it is a grey cursor, larger than the others, a long blade held crosswise in its mouth.

There is a shard here.

The plain lies to the west.`,
    state: () =>
      player.flags.sword
        ? `A ring of ground the cursors have left untouched. In the middle of it a rig lies on its back with its strap undone.

There is a shard here.

The plain lies to the west.`
        : null,
    hint: ["That cursor is holding something you need.", "TAKE SWORD, or APPROACH CURSOR."],
    exits: [{ direction: "west", navigable: true, room: "Plain" }],
  },
  {
    name: "Steps",
    code: "0.4",
    discovered: false,
    desc: `You stand at the foot of the tower. Up close it is taller than you can take in, its white walls smooth as bone, and a flight of white steps climbs to a doorway at its base.

The doorway is choked with thorns. Grey and dense, they have grown right across from one side to the other, and they shift a little as you watch, in and out, slow as breathing.

You will need to cut your way through.

The plain lies to the south.`,
    state: () =>
      player.flags.thornsCut
        ? `You stand at the foot of the tower. A flight of white steps climbs to a doorway at its base. Grey snow lies where the thorns were. The doorway is open.

The tower is north. The plain lies to the south.`
        : null,
    hint: ["You need something sharp.", "Get the sword from the grey cursor, EAST of the plain. Then CUT THORNS."],
    exits: [
      {
        direction: "north",
        navigable: true,
        room: "Intake",
        requiredState: () => player.flags.thornsCut,
        alert: "The thorns fill the doorway. You will need to cut your way through.",
      },
      { direction: "south", navigable: true, room: "Plain" },
    ],
  },

  // ---------------------------------------------------------------- PART 1
  {
    name: "Intake",
    code: "1.1",
    discovered: false,
    desc: `You step through the doorway into a pale blue room, and your eyes start to ache almost at once. Everything in here has been rendered twice, the second copy sitting a hand's width to the left of the first, and no matter how you blink, the two refuse to line up.

An anchor is bolted to the floor in the centre of the room, heavy and iron, the only thing in here drawn once. A savepoint.

There is a desk here.
There is a desk here.
A returns tray sits on the desk. Either one.

A shard flickers on the floor near your feet.

A corridor leads north. The door you came in by is south.`,
    state: () =>
      player.flags.tokenPlaced
        ? `A pale blue room. Since the token went home, everything in here is drawn once, and it is a relief to look at.

An anchor is bolted to the floor in the centre of the room, heavy and iron. A savepoint.

There is a desk here. A returns tray sits on it.

A shard flickers on the floor near your feet.

A corridor leads north. The door you came in by is south.`
        : null,
    hint: ["READ SHARD. Then USE ANCHOR.", "USE ANCHOR saves the game. Then go NORTH."],
    exits: [
      { direction: "north", navigable: true, room: "Atrium" },
      { direction: "south", navigable: true, room: "Steps" },
      { direction: "out", navigable: true, room: "Steps" },
    ],
  },
  {
    name: "Atrium",
    code: "1.2",
    discovered: false,
    // the Copy Room shows a copy of this text with two differences
    desc: `You come out into the heart of the Archive. The walls on every side are drawers, thousands of them, climbing from the floor to a ceiling lost somewhere in the dark above, and every one of them is shut.

A pedestal stands in the centre of the floor with nothing on it. Coat hooks run along the wall by the south door.

High on the north wall is a gate, closed. High on the east wall is a gallery with a rail. A ladder hangs from the gallery, pulled up out of reach.

Doors lead west and east. The east door has a brass lock.

Intake is south.`,
    state: () => {
      if (!player.flags.tokenPlaced && !player.flags.ladderDown) return null;
      const pedestal = player.flags.tokenPlaced
        ? "A pedestal stands in the centre of the floor, a glass token set into its top."
        : "A pedestal stands in the centre of the floor with nothing on it.";
      const gate = player.flags.tokenPlaced
        ? "High on the north wall is a gate, open, and a stair runs down from it to the floor."
        : "High on the north wall is a gate, closed.";
      const ladder = player.flags.ladderDown
        ? "A ladder runs down from the gallery to the floor."
        : "A ladder hangs from the gallery, pulled up out of reach.";
      const door = player.flags.eastUnlocked ? "The east door stands open." : "The east door has a brass lock.";
      return `You come out into the heart of the Archive. The walls on every side are drawers, thousands of them, climbing from the floor to a ceiling lost somewhere in the dark above.

${pedestal} Coat hooks run along the wall by the south door.

${gate} High on the east wall is a gallery with a rail. ${ladder}

Doors lead west and east. ${door}

Intake is south.`;
    },
    hint: [
      "The east door needs a key. The pedestal needs something round.",
      "The key is filed under your own name, WEST then SOUTH. Something round and glass sits in a drawer up high: look in the Copy Room glass and compare.",
    ],
    exits: [
      { direction: "south", navigable: true, room: "Intake" },
      { direction: "west", navigable: true, room: "Reading Room" },
      {
        direction: "east",
        navigable: true,
        room: "Copy Room",
        requiredState: () => player.flags.eastUnlocked,
        alert: "The handle will not turn. The brass is warm under your fingers. Someone was holding it not long ago.",
      },
      {
        direction: "north",
        navigable: true,
        room: "Registry",
        requiredState: () => player.flags.tokenPlaced,
        alert: "The gate is high on the wall, and closed. There is no way up to it.",
      },
      {
        direction: "up",
        navigable: true,
        room: "Gallery",
        requiredState: () => player.flags.ladderDown,
        alert: "The ladder is pulled up out of reach.",
      },
      {
        direction: "via the ladder",
        navigable: true,
        room: "Gallery",
        requiredState: () => player.flags.ladderDown,
        alert: "The ladder is pulled up out of reach.",
      },
    ],
  },
  {
    name: "Reading Room",
    code: "1.3",
    discovered: false,
    desc: `Long tables run the length of this room beneath a row of green banker's lamps, still lit, still humming. Every chair is pushed in neatly, all but one, which lies flat on its back. A clock on the wall reads 04:17.

A paper banner is strung across the far wall. It says HAPPY 11th and then runs out of wall.

A floor plan is pinned beside the door.

On the nearest table, a cluster of silverfish is busy chewing through old data. They are not reading.

There is a shard here.

The Atrium is east. An archway leads south.`,
    hint: ["READ SHARD.", "The shard says the key is filed under your name. Go SOUTH and OPEN DRAWER V. (Your name is on your wrist: EXAMINE ME.)"],
    exits: [
      { direction: "east", navigable: true, room: "Atrium" },
      { direction: "south", navigable: true, room: "Card Catalogue" },
    ],
  },
  {
    name: "Card Catalogue",
    code: "1.4",
    discovered: false,
    desc: `A low room, close and warm, lined from floor to ceiling with small wooden drawers, twenty-six columns of them, lettered A to Z in tarnished brass. The air smells of dust and old glue. The Net doesn't have smells. Somebody coded this one in on purpose.

The Reading Room is north.`,
    state: () =>
      player.flags.columnQOpen
        ? `A low room, close and warm, lined from floor to ceiling with small wooden drawers, twenty-six columns of them, lettered A to Z in tarnished brass. Column Q stands open like a door.

The Reading Room is north. Through column Q is a cramped little room.`
        : null,
    hint: [
      "OPEN DRAWER and a letter. Whose name do you know?",
      "OPEN DRAWER V. OPEN DRAWER K. Take a handful of blank cards too: the shredder will want paper.",
    ],
    exits: [
      { direction: "north", navigable: true, room: "Reading Room" },
      {
        direction: "in",
        navigable: true,
        room: "Dead Letter Office",
        requiredState: () => player.flags.columnQOpen,
        alert: "You don't see a way in.",
      },
    ],
  },
  {
    name: "Copy Room",
    code: "1.5",
    discovered: false,
    desc: `A small, quiet room. The entire east wall is a single pane of dark glass, warm to the touch, a monitor nobody switched off. Your reflection looks back at you from it, half a second late.

A label under it reads LAST SAVED. The date has been scratched out. The scratches have been scratched out as well.

A door leads north. The Atrium is west.`,
    hint: [
      "LOOK IN GLASS. Compare it with the real Atrium.",
      "In the copy, one drawer on the top row is open and there is a glass token on the pedestal. The top row is reachable from the Gallery.",
    ],
    exits: [
      { direction: "west", navigable: true, room: "Atrium" },
      { direction: "north", navigable: true, room: "Stacks" },
    ],
  },
  {
    name: "Stacks",
    code: "1.6",
    discovered: false,
    desc: `Shelves, close together and far too tall, rise into darkness on either side of a narrow aisle. The floor is ankle-deep in paper cut into strips, and every step you take crackles like static.

There is a shard here, near the door, where you can reach it without going in.

Deeper in, a machine on treads turns toward the sound. There is a shredder in the aisle. It has heard you.

Stairs go up at the far end. The Copy Room is south.`,
    state: () =>
      player.flags.shredderBeaten
        ? `Shelves, close together and far too tall, rise into darkness on either side of a narrow aisle. The floor is ankle-deep in paper cut into strips.

There is a shard here, near the door.

The shredder sits dead in the aisle, its lid open, smoke curling from its slot.

Stairs go up at the far end. The Copy Room is south.`
        : null,
    hint: ["READ SHARD.", "FEED CARDS TO SHREDDER (or the floor plan). Then ATTACK SHREDDER."],
    exits: [
      { direction: "south", navigable: true, room: "Copy Room" },
      {
        direction: "up",
        navigable: true,
        room: "Gallery",
        requiredState: () => player.flags.shredderBeaten,
        alert: "SHREDDER_BLOCKS", // the mechanics start combat here
      },
    ],
  },
  {
    name: "Gallery",
    code: "1.7",
    discovered: false,
    desc: `A narrow balcony runs along the top of the Atrium. From up here the drawer walls stretch away below you, each label lit by a pinprick of light, a city at night. The top row is close enough to touch.

A lever is set in the rail. The ladder hangs beside it.

The owl is sitting on the rail.

Stairs go down to the Stacks.`,
    state: () =>
      player.flags.ladderDown
        ? `A narrow balcony runs along the top of the Atrium. From up here the drawer walls stretch away below you, each label lit by a pinprick of light, a city at night. The top row is close enough to touch.

A lever is set in the rail. The ladder runs down to the Atrium floor.

The owl is sitting on the rail.

Stairs go down to the Stacks.`
        : null,
    hint: [
      "Look at the drawers through the reading glass. Pull the lever. Talk to the owl.",
      "EXAMINE DRAWERS, then OPEN DRAWER 7C. PULL LEVER. ASK OWL ABOUT HELP.",
    ],
    exits: [
      { direction: "down", navigable: true, room: "Stacks" },
      {
        direction: "via the ladder",
        navigable: true,
        room: "Atrium",
        requiredState: () => player.flags.ladderDown,
        alert: "The ladder is pulled up. The lever beside it says LADDER.",
      },
    ],
  },
  {
    name: "Dead Letter Office",
    code: "1.8",
    discovered: false,
    desc: `A cramped cupboard of a room, stacked to the ceiling with mail that never went anywhere. Bundles of envelopes tied with fraying string lean against every wall, and every one of them is addressed the same way: TOP FLOOR.

There is a shard here.

The only way out is back through column Q.`,
    hint: ["OPEN ENVELOPE.", "OPEN ENVELOPE, then TAKE WARD."],
    exits: [
      { direction: "out", navigable: true, room: "Card Catalogue" },
      { direction: "south", navigable: true, room: "Card Catalogue" },
    ],
  },
  {
    name: "Registry",
    code: "1.9",
    discovered: false,
    desc: `You climb the stair into a round chamber beneath a dome that flickers on and off, like a screen fighting to stay lit. In the middle of the room, blinking slowly, is a cursor. It is the size of a bus. It used to graze on the plain with the others. Then somebody fed it.

It notices you. It has no face, so it does this by stopping blinking.

The Atrium is down.`,
    state: () =>
      player.flags.cursorBeaten
        ? `A round chamber beneath a dome that has stopped flickering. A small, ordinary cursor grazes by the wall. At the back of the room, a stair leads up.

The Atrium is down.`
        : null,
    hint: [
      "Hitting its surface does nothing. Look at it through the reading glass.",
      "EXAMINE CURSOR, then ATTACK the address that glows. 4B, then 2E, then 7C.",
    ],
    exits: [
      { direction: "down", navigable: true, room: "Atrium" },
      {
        direction: "up",
        navigable: true,
        room: "END",
        requiredState: () => player.flags.cursorBeaten,
        alert: "There is no way up. Not while it is in the room.",
      },
    ],
  },
];
