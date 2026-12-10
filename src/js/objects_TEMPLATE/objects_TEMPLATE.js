// TEMPLATE

export const objects = [
  {
    name: "leaflet", //name ID
    loc: "bedroom", // its room location
    takeable: true, // if object can be put in inventory
    setInventory: { leaflet: true }, //line added in inventory
    words: ["leaflet", "booklet", "mail"], //synonyms
    desc: `on it is written "What do you call an alligator in a vest? An investigator."`, //if player ask for description
  },
  {
    name: "cigs",
    loc: "bedroom", // its parent
    takeable: true, // a flag
    setInventory: { cigs: true },
    words: ["cigs", "cig", "cigarette", "cigarettes"],
    desc: `it's just a box of cigs`,
  },
  {
    name: "key",
    loc: "garage", // its parent
    takeable: true, // a flag
    setInventory: { key: true },
    words: ["key", "keys"],
    desc: `it's keys`,
  },
];
