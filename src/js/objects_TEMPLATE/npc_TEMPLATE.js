// TEMPLATE

export const npc = [
  {
    name: "sasha", //name ID
    loc: "lounge",
    events: [
      {
        predictedLoc: "lounge",
        desc: "She's asleep. I could ask her for her spare key.",
        canTalk: true,
        redirectTextNode: 1.1,
      },
      {
        predictedLoc: "bedroom",
        desc: "She's looking at you through the window.",
        canTalk: false,
        redirectTextNode: 0,
      },
    ],
  },
];
