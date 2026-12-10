// KYOSK — THE DEMO
// Objects. Same shape as the template: name, loc, takeable, setInventory, words, desc.
// New optional fields (used by mechanics.js):
//   loc: ""       -> hidden until something reveals it
//   everywhere    -> follows the player into every room (the avatar)
//   glass         -> extra line added to desc once you carry the reading glass
//   read          -> text of a shard or card (READ it, it goes into NOTES)
//   creature      -> combat stats { ES, signal, attack }
//   on: { verb: (g, ctx) => ... } -> what happens for a verb (cut, use, pull...)
//       g is the game API from mechanics.js. Return false for "You can't do that".

export const objects = [
  // ------------------------------------------------------------ 0.1 The Plain
  {
    name: "avatar",
    loc: "Plain",
    everywhere: true,
    takeable: false,
    words: ["avatar", "self", "body", "me", "myself", "wrist", "hand", "rig", "vesper", "label"],
    desc: `You look down at yourself. The avatar is the one you built as a kid, back when looking like Britney Spears seemed like the height of cool, and you never got around to changing it.

Strapped to your right forearm is a Kyosk Model 7, its casing scuffed, four empty slots along its side. A strip of label tape on the strap reads VESPER.

That is you. It is a relief to see it written down.`,
    glass: `On the back of the label, in pencil: "not the first one".`,
  },
  {
    name: "cord",
    loc: "Plain",
    takeable: false,
    words: ["cord", "wire", "cable", "line", "flex", "transmission line"],
    desc: `You lift the cord and turn it over in your hands. It is your link. Every thought you have travels down it, from the soft grey meat of your brain into the Net and back. The far end should run to your real body, slumped in a chair in your apartment in Neo Elysium. Instead it ends a few feet behind you in a clean, bright cut. Somebody cut it.`,
  },
  {
    name: "cursors",
    loc: "Plain",
    takeable: false,
    words: ["cursors", "cursor", "herd", "animal", "animals", "creature", "creatures"],
    desc: `Six or seven of them, each a thin upright bar of light about knee high. They blink on and off in a slow rhythm, and whenever you look away and back, they have drifted a little further along. Their heads dip to the ground as they go, eating it one binary at a time.`,
    on: {
      pet: (g) => {
        g.say(
          `You crouch and reach out. The nearest cursor goes still, then leans into your palm, blinking faster. Two more drift over to nose at your fingers. For a moment, out here in the static, it is almost peaceful.`,
        );
        if (!g.flags.pettedThisVisit) {
          g.flags.pettedThisVisit = true;
          g.sanity(+1);
        }
      },
      touch: (g) => g.run("pet cursors"),
      take: (g) => g.say("They drift out of reach, one blink at a time."),
      attack: (g) => g.say("They scatter, blinking, and drift back the moment you lower your arm."),
      feed: (g) =>
        g.say(`You think of the owl. "Don't feed them." You don't.`),
    },
  },

  // ------------------------------------------------------------- 0.5 The Well
  {
    name: "well",
    loc: "Well",
    takeable: false,
    words: ["well", "stone wall", "spring", "source", "wellspring", "shaft", "borehole", "reservoir", "bucket", "pulley"],
    desc: `You lean over the stone lip. A rope runs from an old wooden pulley down into the dark, and far below, at the very bottom, a bucket turns slowly on the end of it. Something inside the bucket catches the light and glints.`,
    on: {
      use: (g) => g.run("pull rope"),
      pull: (g) => g.run("pull rope"),
    },
  },
  {
    name: "rope",
    loc: "Well",
    takeable: false,
    words: ["rope", "strand", "twine", "string", "cordage", "well rope"],
    desc: `An old rope, running over the pulley and down into the dark.`,
    on: {
      pull: (g) => {
        if (g.flags.bucketUp) return g.say("The bucket is already up, swinging empty on the end of the rope.");
        g.flags.bucketUp = true;
        g.say(
          `You take the rope in both hands and haul. The pulley groans, the rope comes up cold over the stone, and at last the bucket swings into view. Inside, perfectly dry, are a coin and a shard.`,
        );
        g.reveal("coin");
        g.reveal("well shard");
      },
      take: (g) => g.run("pull rope"),
    },
  },
  {
    name: "coin",
    loc: "",
    takeable: true,
    setInventory: { coin: true },
    words: ["coin", "piece", "gold coin"],
    desc: `A heavy gold coin, warm from the bottom of the well. The face stamped into it is a symbol you have never seen before, worn smooth on one edge by somebody's thumb. It feels lucky. You couldn't say why.

(In a fight: after a missed sword swing, USE COIN to reroll. One use.)`,
    on: {
      use: (g) => g.useCoin(),
    },
  },
  {
    name: "well shard",
    loc: "",
    takeable: false,
    words: ["shard", "item"],
    desc: `A small fragment of code with a message.`,
    read: `"NIGHT DESK LOG. 04:17. Told to stop all the clocks and go home. Asked which clocks. 'All of them.' Asked whose home. No answer."`,
  },

  // -------------------------------------------------------- 0.2 The Front Desk
  {
    name: "front desk",
    loc: "Front Desk",
    takeable: false,
    words: ["desk", "front desk", "frontdesk", "bureau", "brass plate", "plate"],
    desc: `A brass plate is screwed into the top of the desk: VISITORS MUST SIGN IN. You look for a book, a pen, a screen. There is nothing to sign. You check twice.`,
    glass: `Pressed into the wood, the dent of a signature somebody wrote hard: GERONIMO, in looping, lovely handwriting.`,
  },

  // ---------------------------------------------------------- 0.3 The Clearing
  {
    name: "dead rig",
    loc: "Clearing",
    takeable: false,
    words: ["rig", "dead rig", "model", "kyosk", "strap"],
    desc: `A Kyosk Model 7, the same make as yours, lying dead in the dirt. Its screen is black. The label on the strap has been picked off, carefully, with a fingernail, until nothing of the name is left.`,
  },
  {
    name: "clearing shard",
    loc: "Clearing",
    takeable: false,
    words: ["shard", "item"],
    desc: `A small fragment of code with a message.`,
    read: `"Day one. Geronimo said eleven years empty. There's an owl at the front desk that says otherwise. Left my spare sword with a cursor in case I come back this way stupid. V."`,
  },
  {
    name: "grey cursor",
    loc: "Clearing",
    takeable: false,
    words: ["grey cursor", "gray cursor", "cursor", "animal", "creature", "sword", "blade"],
    desc: `This one is bigger than the rest of the herd, and grey instead of white. It doesn't graze. It stands very still and watches you, and clamped in its mouth, the way a dog holds a stick, is a sword.`,
    on: {
      take: (g) => {
        g.say(
          `As you step closer, the grey cursor drops the sword at your feet and bolts, blinking, back toward the herd. You bend down and pick it up. It is heavy steel in your hand for about a second, then it comes apart into a shard of light that flows up your arm and clicks into the first slot of your rig.`,
        );
        g.flags.sword = true;
        g.hide("grey cursor");
        g.load("Sword.exe", "(CUT with it. ATTACK with it.)");
      },
      approach: (g) => g.run("take sword"),
      pet: (g) => g.run("take sword"),
      touch: (g) => g.run("take sword"),
    },
  },

  // ------------------------------------------------------------ 0.4 The Steps
  {
    name: "thorns",
    loc: "Steps",
    takeable: false,
    words: ["thorns", "thorn", "thornes", "block", "bramble", "brambles", "doorway", "door", "vines"],
    desc: `Up close, the thorns are made of code: malware and worse, knotted into vines, every barb beaded with a green fluid that makes your teeth ache to look at. Best not to touch them.`,
    on: {
      cut: (g) => {
        if (g.flags.thornsCut) return g.say("There is nothing left to cut. The doorway stands open.");
        if (!g.hasProgram("Sword.exe")) return g.run("touch thorns");
        g.flags.thornsCut = true;
        g.hide("thorns");
        g.say(
          `You draw the sword and swing. It cuts through the thorns with almost no resistance. They come apart into grey snow that fades before it reaches the steps. The doorway stands open. You enter the tower. As you pass through, you notice that some of the thorns were already cut, long before you got here.`,
        );
        g.go("north");
      },
      attack: (g) => g.run("cut thorns"),
      touch: (g) => {
        g.say(
          `You push into the thorns, and they push back. Barbs bite through your sleeve, and a cold sting spreads up your arm. 2 damage. You pull away, shaking out your arm. You will need something sharp. Somebody out on the plain might have left one behind.`,
        );
        g.damage(2);
      },
      push: (g) => g.run("touch thorns"),
      take: (g) => g.run("touch thorns"),
      open: (g) =>
        g.say(g.flags.thornsCut ? "The doorway is already open." : "The thorns fill the doorway. You will need to cut your way through."),
    },
  },
  {
    name: "steps",
    loc: "Steps",
    takeable: false,
    words: ["steps", "stairs", "flight", "staircase"],
    desc: `Scuff marks are worn into the middle of every step, hundreds of feet going up. You look for marks coming down. There are none.`,
  },

  // ---------------------------------------------------------------- 1.1 Intake
  {
    name: "anchor",
    loc: "Intake",
    takeable: false,
    words: ["anchor", "savepoint", "checkpoint", "iron"],
    desc: `The iron is cold and pitted with rust, and as you get close you hear a low hum coming off it, the same steady note the old fridge made in your apartment back in Neo Elysium. When you rest a hand on it, the doubled room steadies for a second.`,
    on: {
      use: (g) => {
        g.save();
        g.say(
          `You press your palm flat against the iron. The hum rises, then fades. Saved. Signal ${g.player.signal}/${g.player.maxSignal}. If your Signal drops to 0, this is where you will wake. Everything else will stay as you left it.`,
        );
      },
      touch: (g) => g.run("use anchor"),
      push: (g) => g.run("use anchor"),
    },
  },
  {
    name: "night desk",
    loc: "Intake",
    takeable: false,
    words: ["desk", "desks", "table", "nameplate", "night desk"],
    desc: `A small brass nameplate reads NIGHT DESK. Beside it sits a cup of coffee, steam still curling off the top. It is not yours. You check anyway, because you would kill for a coffee right now.`,
  },
  {
    name: "coffee",
    loc: "Intake",
    takeable: false,
    words: ["coffee", "cup", "mug"],
    desc: `You lean over the cup. The coffee is warm and steam is rising off it. Going by the dust on everything else, somebody set it down eleven years ago and never came back.`,
    glass: `Printed round the rim, very small: DO NOT REMOVE FROM 04:17.`,
    on: {
      take: (g) => g.say(`Your fingers go straight through the cup. The coffee doesn't want to leave 04:17.`),
    },
  },
  {
    name: "returns tray",
    loc: "Intake",
    takeable: false,
    words: ["tray", "returns", "returns tray", "box"],
    desc: `A wire tray, labelled RETURNS in faded print. It is empty. In the dust at the bottom there is a clean ring where something round sat for years. When you rub the dust between your fingers, it comes away as dead pixels.`,
    glass: `Scratched underneath: seven short lines. Someone was counting.`,
  },
  {
    name: "intake shard",
    loc: "Intake",
    takeable: false,
    words: ["shard", "item"],
    desc: `A small fragment of code with a message.`,
    read: `"Ok. LOOK, EXAMINE, TAKE, PUT, TALK, USE. That's most of it. USE the anchor before you do anything stupid. This place keeps a backup of every room. If a room feels wrong, find the copy and compare. V."`,
  },

  // ------------------------------------------------------------ 1.2 The Atrium
  {
    name: "pedestal",
    loc: "Atrium",
    takeable: false,
    words: ["pedestal", "plinth", "stand", "dent"],
    desc: `A white stone pedestal, waist high. Set into its top is a shallow round dent about the size of a coin, and there is no dust inside it. Whatever sat here was taken recently. When you lean in close, the light bends over the dent the way it does through glass.`,
    on: {
      put: (g, ctx) => {
        if (g.flags.tokenPlaced) return g.say("The glass token is already home.");
        if (ctx.item && ctx.item.name === "glass token") {
          g.flags.tokenPlaced = true;
          g.removeItem("glass token");
          g.setDesc(
            "pedestal",
            "A white stone pedestal, waist high. The glass token sits in the dent on top, and the room is in focus around it.",
          );
          g.say(
            `You set the glass token into the dent, and it clicks home. All around you, the doubled edges you have been squinting at since Intake slide together, and for the first time since you logged in, everything is in focus. You look down. There is a shadow at your feet. Yours.

High on the north wall, stone grinds against stone as the gate swings open, and a stair unfolds from beneath it, step by step, down to the floor.

you typed that like someone who has done it before.`,
          );
          return;
        }
        g.say(
          `Nothing you carry fits the dent. You try the coin. It rolls once around the rim and drops off onto the floor with a small, bright ring.`,
        );
      },
    },
  },
  {
    name: "atrium drawers",
    loc: "Atrium",
    takeable: false,
    words: ["drawers", "drawer", "walls", "files", "cabinets"],
    desc: `Each drawer carries a small label. You lean in close, and the print is far too small to read. Stare long enough and it seems to shrink. Deep inside the walls, a hard drive is ticking over.`,
    on: {
      open: (g) =>
        g.say(
          `You try nine. All locked. All nine have the same serial number. You stop before it starts to bother you. It already bothers you.`,
        ),
    },
  },
  {
    name: "east door",
    loc: "Atrium",
    takeable: false,
    words: ["east door", "door", "lock", "brass lock", "handle"],
    desc: `A heavy wooden door with a brass lock. The brass has been rubbed bright by many hands. Somebody wanted through here badly, more than once.`,
    on: {
      unlock: (g) => {
        if (g.flags.eastUnlocked) return g.say("It is already open.");
        if (!g.has("drawer key"))
          return g.say(
            "The handle will not turn. The brass is warm under your fingers. Someone was holding it not long ago.",
          );
        g.flags.eastUnlocked = true;
        g.removeItem("drawer key");
        g.setDesc("east door", "A heavy wooden door, standing open onto the Copy Room.");
        g.say(
          `The key slides in and turns easily. The door swings open onto a small room lit by the dull sheen of dark glass. East now leads to the Copy Room. The key is used up.`,
        );
      },
      open: (g) => (g.flags.eastUnlocked ? g.say("It is already open.") : g.run("unlock east door")),
      use: (g) => g.run("unlock east door"),
    },
  },
  {
    name: "coat hooks",
    loc: "Atrium",
    takeable: false,
    words: ["hooks", "coat hooks", "pegs", "peg", "coats", "coat"],
    desc: `Four hundred and twelve pegs. Four hundred and eleven coats, long and grey, every one of them the same corporate cut, left by people who clearly meant to come back for them. One peg is empty.`,
    glass: `The empty peg has a name under it. The name has been sanded off. It was short. About six letters.`,
  },

  // ------------------------------------------------------------ 1.3 Reading Room
  {
    name: "floor plan",
    loc: "Reading Room",
    takeable: true,
    setInventory: { "floor plan": true },
    words: ["plan", "floor plan", "map", "paper"],
    desc: `A plan of the Archive, printed on real paper, its edges gone soft with age. Somebody has crossed out the floor above in heavy pen strokes and written a single word beside it: "no". (Type MAP to see it.)`,
  },
  {
    name: "banner",
    loc: "Reading Room",
    takeable: false,
    words: ["banner", "sign", "streamers"],
    desc: `HAPPY 11th, in cheerful block letters, and then the wall. Somebody threw a party in here once. Paper streamers still hang limp from the light fittings above you.`,
    glass: `It doesn't run out of wall. Somebody tore the rest off. A corner is left: the top of a capital Y.`,
  },
  {
    name: "silverfish",
    loc: "Reading Room",
    takeable: false,
    words: ["silverfish", "bugs", "insects", "fish", "ledger"],
    // the missing word is the joke. Do not correct it.
    desc: `Each one is the size of your thumb, silver, built out of tiny lines of corrupted code that ripple as they move. They are eating a ledger. One of them runs across this sentence and takes a with it.`,
  },
  {
    name: "chair",
    loc: "Reading Room",
    takeable: false,
    words: ["chair", "chairs"],
    desc: `It went over backwards. Whoever sat here stood up very fast. Every other chair is tucked neatly under the table. Everyone else logged off in an orderly manner.`,
  },
  {
    name: "clock",
    loc: "Reading Room",
    takeable: false,
    words: ["clock", "wall clock"],
    desc: `04:17. You watch the second hand. It twitches forward a hair, then settles back. 04:17.`,
  },
  {
    name: "reading shard",
    loc: "Reading Room",
    takeable: false,
    words: ["shard", "item"],
    desc: `A small fragment of code with a message.`,
    read: `"East door's locked. I found the key once and hid it again so nobody else would get in. Filed it under my own name. If you can't remember your own name, look at your wrist. Idiot. V."`,
  },

  // ---------------------------------------------------------- 1.4 Card Catalogue
  {
    name: "catalogue drawers",
    loc: "Card Catalogue",
    takeable: false,
    words: ["drawers", "drawer", "catalogue", "columns", "column", "column q"],
    desc: `Twenty-six columns of small wooden drawers, each with a brass pull and a single letter. Everyone who ever logged in here got a card. OPEN DRAWER and a letter.`,
    glass: `Column Q is painted on. Up close you can see the brush strokes, and a thin seam of light down one side.`,
    on: {
      open: (g, ctx) => g.openCatalogueDrawer(ctx.letter),
      push: (g, ctx) => {
        if (!/\bq\b/.test(ctx.raw)) return g.say("Which column? They are lettered A to Z.");
        if (g.flags.columnQOpen) return g.say("Column Q already stands open. Type IN to go through.");
        if (!g.has("reading glass"))
          return g.say("You lean on column Q. It flexes a little, thin as painted board, but you can't see why.");
        g.flags.columnQOpen = true;
        g.say(
          `You put your shoulder to column Q. It gives with a dry creak and swings inward like a door, and behind it lies a cramped little room that appears on no floor plan. Type IN (or ENTER Q) to go through.`,
        );
      },
    },
  },
  {
    name: "drawer key",
    loc: "",
    takeable: true,
    setInventory: { "drawer key": true },
    words: ["key", "drawer key", "brass key"],
    desc: `A small brass key on a paper tag that reads EAST WING. Beneath that, in smaller handwriting: "if you are reading this, well done, me." It unlocks the east door in the Atrium.`,
  },
  {
    name: "blank cards",
    loc: "Card Catalogue",
    takeable: true,
    setInventory: { "blank cards": true },
    words: ["cards", "blank cards", "index cards", "card", "paper"],
    desc: `Index cards, never used, each one already punched for the rod. The paper is thick and soft. There was always going to be more filing.`,
  },

  // ---------------------------------------------------------------- 1.5 Copy Room
  {
    name: "dark glass",
    loc: "Copy Room",
    takeable: false,
    words: ["dark glass", "glass wall", "glass", "wall", "mirror", "window", "screen", "reflection"],
    desc: `The glass is warm and buzzes under your fingertips. When you raise a hand, your reflection raises its hand a beat later. LOOK IN the glass, and it shows you a room.`,
    on: {
      lookin: (g) =>
        g.say(`The Atrium

You come out into the heart of the Archive. The walls on every side are drawers, thousands of them, climbing from the floor to a ceiling lost somewhere in the dark above, and every one of them is shut, except one on the top row.

A pedestal stands in the centre of the floor. There is a glass token on it. Coat hooks run along the wall by the south door.

High on the north wall is a gate, closed. High on the east wall is a gallery with a rail. A ladder hangs from the gallery, pulled up out of reach.

Doors lead west and east. The east door has a brass lock.

Intake is south.`),
      touch: (g) => g.say("Read only."),
      knock: (g) =>
        g.say("Something in the copy of the Atrium looks up. You could knock again. You really, really do not."),
    },
  },
  {
    name: "label",
    loc: "Copy Room",
    takeable: false,
    words: ["label", "date", "last saved"],
    desc: `The plastic has been scratched so many times that it has gone soft and cloudy. Whoever did this did not want anyone to know when it was last saved.`,
    glass: `Under all the scratching you can read one figure of the date. It is a 7.`,
  },

  // ---------------------------------------------------------------- 1.6 The Stacks
  {
    name: "shredder",
    loc: "Stacks",
    takeable: false,
    words: ["shredder", "machine", "box", "slot"],
    desc: `A waist-high steel box on rubber treads. Across its front runs a slot lined with rows of tiny, turning teeth. It was built to take one sheet at a time. After eleven years alone down here in the dark, it has started taking whatever comes close.`,
    creature: { ES: 7, signal: 8, attack: 4 },
    on: {
      feed: (g, ctx) => g.feedShredder(ctx.item),
      attack: (g) => g.attackShredder(),
    },
  },
  {
    name: "stacks shard",
    loc: "Stacks",
    takeable: false,
    words: ["shard", "item"],
    desc: `A small fragment of code with a message.`,
    read: `"The shredder isn't angry at you. It's just hungry. Feed it paper. Not your fingers. V."`,
  },
  {
    name: "strips",
    loc: "Stacks",
    takeable: false,
    words: ["strips", "shreds", "floor", "paper strips"],
    desc: `Paper, cut into long thin strips, drifting around your ankles. Some of it is still warm.`,
    glass: `You fit four strips together. EXIT FORM. Name. Reason for leaving. Every one you try is the same form, filled in and never sent.`,
  },
  {
    name: "reading glass",
    loc: "",
    takeable: true,
    setInventory: { "reading glass": true },
    words: ["reading glass", "lens", "magnifier", "magnifying glass", "glass", "chain"],
    desc: `A thick lens in a brass ring, hung on a heavy chain made for a neck much broader than yours. When you raise it to your eye, the small print on everything around you sharpens into words.`,
  },

  // ---------------------------------------------------------------- 1.7 The Gallery
  {
    name: "rail",
    loc: "Gallery",
    takeable: false,
    words: ["rail", "balcony", "tally", "paint"],
    desc: `Somebody scratched a tally into the paint. Six marks. The start of a seventh. The seventh looks fresh.`,
  },
  {
    name: "lever",
    loc: "Gallery",
    takeable: false,
    words: ["lever", "handle", "switch", "enamel plate"],
    desc: `A brass lever set into the rail beside the pulled-up ladder, its handle worn smooth. A small enamel plate beneath it reads LADDER.`,
    on: {
      pull: (g) => {
        if (g.flags.ladderDown) return g.say("The lever is already back. The ladder is down.");
        g.flags.ladderDown = true;
        g.say(
          `You haul the lever back. With a clank and a long rattle of chain, the ladder unrolls down to the Atrium floor and locks in place. (Shortcut: CLIMB LADDER goes between here and the Atrium.)`,
        );
      },
      push: (g) => g.run("pull lever"),
      use: (g) => g.run("pull lever"),
    },
  },
  {
    name: "gallery drawers",
    loc: "Gallery",
    takeable: false,
    words: ["drawers", "drawer", "top row", "labels", "row 7", "row"],
    desc: `The top row of the drawer wall, close enough to touch. Each drawer has a label, and the print is far too small to read.`,
    glass: `Through the glass, the print swims into focus. Row 7: 7A, 7B, 7C, 7D. Under each number there is a name. Under 7C, the name is VESPER.`,
    on: {
      open: (g, ctx) => {
        if (!g.has("reading glass"))
          return g.say("Which one? The labels are a blur, and there are hundreds of drawers in this row alone.");
        if (!/\b7\s?c\b/.test(ctx.raw))
          return g.say("Which one? Row 7: 7A, 7B, 7C, 7D. Only one of them has your name on it.");
        if (g.flags.drawer7C) return g.say("Drawer 7C is open. A bed of blank cards, and nothing else.");
        g.flags.drawer7C = true;
        g.reveal("glass token");
        g.say("The drawer slides open at your touch, smooth and silent. Inside, on a bed of blank cards, lies a glass token.");
      },
    },
  },
  {
    name: "glass token",
    loc: "",
    takeable: true,
    setInventory: { "glass token": true },
    words: ["token", "glass token", "disc"],
    desc: `A disc of clear glass, heavier than it looks. Inside it, very small, is a room, and on the pedestal in that room sits a glass token. You stop looking before it goes any deeper. (Put it on the pedestal in the Atrium.)`,
  },

  // ---------------------------------------------------------- 1.8 Dead Letter Office
  {
    name: "envelopes",
    loc: "Dead Letter Office",
    takeable: false,
    words: ["envelopes", "envelope", "post", "letters", "mail", "bundles"],
    desc: `Every envelope is stamped RETURN TO SENDER in red ink. One has been sent back six times, and by now it is mostly stamp.`,
    on: {
      open: (g) => {
        if (g.flags.envelopeOpen) return g.say("The rest are empty. Return to sender, every one.");
        g.flags.envelopeOpen = true;
        g.reveal("ward");
        g.say("You tear the envelope open. Folded inside, flat as a letter, is a ward.");
      },
    },
  },
  {
    name: "ward",
    loc: "",
    takeable: false,
    words: ["ward", "aegis", "defender", "shield"],
    desc: `A small shield of code, folded flat to fit inside an envelope. It is warm in your palm. It was sent to the top floor, and the top floor sent it back.`,
    on: {
      take: (g) => {
        g.hide("ward");
        g.say("The ward unfolds in your palm and slides into your rig.");
        g.load("Defender.exe", "(In a fight: DEFENDER, +2 Signal.)");
      },
      use: (g) => g.run("take ward"),
    },
  },
  {
    name: "dead letter shard",
    loc: "Dead Letter Office",
    takeable: false,
    words: ["shard", "item"],
    desc: `A small fragment of code with a message.`,
    read: `"To the top floor. We have filed everyone as instructed. There is nobody left to file. Please advise."`,
  },

  // ---------------------------------------------------------------- 1.9 The Registry
  {
    name: "the cursor",
    loc: "Registry",
    takeable: false,
    words: ["cursor", "virus", "big cursor", "boss"],
    desc: `One of the herd, swollen into a virus. Its edges crawl with corrupted code, and drifting through its body you can see the names of the files it ate on its way up the tower. Hit its surface and it just reloads. There has to be a weak point in there somewhere.`,
    creature: { ES: 0, signal: 3, attack: 3 },
    on: {
      attack: (g, ctx) => g.attackBoss(ctx.raw),
    },
  },
];
