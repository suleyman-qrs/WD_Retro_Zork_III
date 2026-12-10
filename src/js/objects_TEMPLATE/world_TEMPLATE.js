// TEMPLATE

export const world = [
  {
    name: "bedroom",
    discovered: true,
    desc: "You're in your small bedroom. It's not mindblowing, heck not even worthy of any home decor magazine but it's yours and it's all that's matter. A pack of cigs and a leaflet are on your desk. There's a door on the north side of the room leading to the kitchen.",
    exits: [
      {
        direction: "north",
        navigable: true,
        room: "kitchen", // room name
        requiredState: (inventory) => inventory.cigs, // item location : bedroom
        alert: "wait, you can't go out withouth cigs . You should grab them.", //only activates if requirements not met
      },
      {
        direction: "south",
        navigable: false,
        room: "",
        alert: "There's a window but i don't want to climb through it.",
      },
      {
        direction: "east",
        navigable: false,
        room: "",
        alert: "There's a wall blocking the way.",
      },
      {
        direction: "west",
        navigable: false,
        room: "",
        alert: "There's a wall blocking the way.",
      },
      {
        direction: "up",
        navigable: false,
        room: "",
        alert: "I can't go there.",
      },
      {
        direction: "down",
        navigable: false,
        room: "",
        alert: "I can't go there.",
      },
    ],
  },
  {
    name: "kitchen",
    discovered: false,
    desc: "You're in your kitchen. The dishes are dirty and there's leftovers all over the place. Disgusting. It makes you want to go back in your bedroom. The lounge is on east and the door to the garage is west.",
    exits: [
      {
        direction: "north",
        navigable: false,
        room: "",
        alert: "There's a window but i don't want to go through that lol.",
      },
      {
        direction: "south",
        navigable: true,
        room: "bedroom",
      },
      {
        direction: "east",
        navigable: true,
        room: "lounge",
      },
      {
        direction: "west",
        navigable: true,
        room: "garage",
      },
      {
        direction: "up",
        navigable: false,
        room: "",
        alert: "I can't go there.",
      },
      {
        direction: "down",
        navigable: false,
        room: "",
        alert: "I can't go there.",
      },
    ],
  },
  {
    name: "garage",
    discovered: false,
    desc: "You open the door to the garage. It's a bit messy and a bunch of cardboxes are blocking the roller door. You can't go outside from here.",
    exits: [
      {
        direction: "north",
        navigable: false,
        room: "",
        alert: "the roller door is blocked by a bunch of card boxes",
      },
      {
        direction: "south",
        navigable: false,
        room: "",
        alert: "There's a wall blocking the way",
      },
      {
        direction: "east",
        navigable: true,
        room: "kitchen",
      },
      {
        direction: "west",
        navigable: false,
        room: "",
        alert: "There's a wall blocking the way",
      },
      {
        direction: "up",
        navigable: false,
        room: "",
        alert: "I can't go there.",
      },
      {
        direction: "down",
        navigable: false,
        room: "",
        alert: "I can't go there.",
      },
    ],
  },
  {
    name: "lounge",
    discovered: false,
    desc: "The lounge is probably the tidiest part of your house... somehow. Your friend, Sasha , must have cleaned the place before passing out on the couch. She's still sleeping, you don't really want to wake her up. There's the door to the garden north.",
    exits: [
      {
        direction: "north",
        navigable: true,
        room: "garden",
        requiredState: (inventory) => inventory.key, // item location : garage
        alert: "The door is locked... my keys are in the garage.",
      },
      {
        direction: "south",
        navigable: false,
        room: "",
        alert: "There's a wall blocking the way",
      },
      {
        direction: "east",
        navigable: false,
        room: "",
        alert: "There's a wall blocking the way",
      },
      {
        direction: "west",
        navigable: true,
        room: "kitchen",
      },
      {
        direction: "up",
        navigable: false,
        room: "",
        alert: "I can't go there.",
      },
      {
        direction: "down",
        navigable: false,
        room: "",
        alert: "I can't go there.",
      },
    ],
  },
  {
    name: "garden",
    discovered: false,
    desc: "You used your keys. You finally get out of the house. You sit down on the poarch, take out a cig and a lighter to light it up. You smoke peacefully.",
  },
];
