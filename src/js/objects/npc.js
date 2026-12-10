// KYOSK — THE DEMO
// NPCs. Same shape as the template: name, loc, events[{ predictedLoc, desc, canTalk, redirectTextNode }].
// New optional fields:
//   glass  -> extra line added to the event desc once you carry the reading glass
//   topics -> answers for ASK OWL ABOUT <topic> (also shown as buttons when you TALK)
//   other  -> answer for a topic the owl does not know
// mechanics.js moves Whois between the Front Desk and the Gallery.

export const npc = [
  {
    name: "owl", // name ID (TALK TO OWL)
    loc: "Front Desk",
    words: ["owl", "whois", "bird"],
    events: [
      {
        predictedLoc: "Front Desk",
        desc: `Up close you can see a small brass badge pinned among the feathers of its chest. It reads FRONT DESK. Beneath it, somebody has added a strip of masking tape, the letters written in marker: PLEASE BE PATIENT.`,
        glass: `Under FRONT DESK, stamped into the brass: NIGHT STAFF, 1 OF 1.`,
        canTalk: true,
        redirectTextNode: 2.1,
        greeting: `"Who?" says the owl.

You tell it your name. Vesper.

"No, that was a greeting," says the owl. "I'm Whois. I serve at the front desk. Somebody is coming to relieve me at six." It looks above you at something you can't see. "It has been six for some time."`,
        topics: {
          tower: `"Ah yes. The Ziggurat. Five tiers and the top floor. Visitors report to the Archive on tier one, where you'll be filed again." It ruffles. "I don't know why everybody makes that face. It's only filing."`,
          vesper: `"Oh, I know you," says Whois. "You're very regular." It will not say more. It looks pleased with itself.`,
          geronimo: `"He signs in," says the owl. "Lovely handwriting. Shame he always leaves early."`,
          cord: `The owl looks at your link, then at the cut end. "We don't validate parking," it says politely.`,
          staff: `"Four hundred and twelve. All accounted for." It thinks. "Accounted for is not the same as here."`,
          "top floor": `The owl turns its head all the way round, which you had hoped it wouldn't. "I only do the front desk," it says, facing away.`,
          cursors: `"Pests. They get into the floor and eat away everything. Don't feed them."`,
          west: `"There's nothing west. I have watched a great many people not go west. Twice, usually. Never thrice."`,
          six: `"Six o'clock is the end of shift." The owl is quiet.`,
          help: `"Look for something to help you better see. After that, look at everything twice. This building is very proud of its small print."`,
        },
        other: `"Who?" says the owl.`,
      },
      {
        predictedLoc: "Gallery",
        desc: `It is the same owl from the front desk. Somehow it got up here before you, and it does not explain how. The brass badge still reads FRONT DESK. Its feathers are ruffled, and it looks tired.`,
        glass: `Under FRONT DESK, stamped into the brass: NIGHT STAFF, 1 OF 1.`,
        canTalk: true,
        redirectTextNode: 3.1,
        greeting: `"Who?" says Whois. "Oh. You got in. They usually do." It shuffles along the rail to make room for you, though there was plenty.`,
        topics: {
          drawers: `"One drawer for everyone who ever came in. I'd tell you which one is yours, but I never could read the labels. Eyes like mine and they give me small print."`,
          gate: `"The Registry. One of the cursors got in there years ago. Somebody fed it." It ruffles. "Take the glass. Keep looking through it. And don't feed anything."`,
          help: `"Here. Night staff are allowed to hand out one of these." It dips its head, coughs up a small file, warm and slightly damp, and drops it into your open hand. The file sinks into your rig.`,
        },
        // ASK OWL ABOUT HELP here loads thinkFastChucklenuts.exe (see mechanics.js)
        gift: { topic: "help", program: "thinkFastChucklenuts.exe" },
        other: `"Who?" says the owl, but you think this time it means it.`,
      },
    ],
  },
];
