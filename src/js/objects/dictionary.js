// KYOSK — THE DEMO
// Words the parser knows. The first word of a command picks the verb.
// Keep the names "go", "take", "describe" and "talk": main.js uses them.
// Short forms (n, s, x, i, l, g...) are expanded in mechanics.js, so they are
// not listed here (single letters would be highlighted all over the text).

export const dictionary = {
  misc: [
    {
      name: "inventory",
      words: ["inventory", "inv", "bag", "backbag", "pocket"],
    },
    {
      name: "room",
      words: ["room", "place", "around"],
    },
    {
      name: "back",
      words: ["back"],
    },
  ],
  verbs: [
    { name: "take", words: ["take", "grab", "get", "pick", "acquire", "aquire", "collect"] },
    {
      name: "describe",
      words: ["examine", "look", "describe", "check", "observe", "inspect", "investigate", "study"],
    },
    { name: "read", words: ["read", "scan"] },
    { name: "go", words: ["go", "walk", "run", "move", "crawl", "stride", "travel", "climb"] },
    { name: "talk", words: ["talk", "chat", "speak", "whisper", "converse", "greet"] },
    { name: "ask", words: ["ask", "question", "query"] },
    { name: "use", words: ["use", "activate"] },
    { name: "touch", words: ["touch"] },
    { name: "put", words: ["put", "insert"] },
    { name: "open", words: ["open"] },
    { name: "unlock", words: ["unlock", "unbolt"] },
    { name: "pull", words: ["pull", "yank", "tug", "haul"] },
    { name: "push", words: ["push", "press", "shove"] },
    { name: "cut", words: ["cut", "slash", "hack", "slice", "chop"] },
    { name: "feed", words: ["feed", "give", "offer"] },
    { name: "attack", words: ["attack", "hit", "fight", "strike", "kill", "stab"] },
    { name: "pet", words: ["pet", "stroke", "pat"] },
    { name: "knock", words: ["knock"] },
    { name: "approach", words: ["approach"] },
    { name: "map", words: ["map"] },
    { name: "notes", words: ["notes", "journal", "log", "recap"] },
    { name: "help", words: ["help", "hint"] },
    { name: "again", words: ["again"] },
    { name: "undo", words: ["undo"] },
    { name: "restart", words: ["restart"] },
    { name: "save", words: ["save"] },
  ],
  direction: [
    { name: "north", words: ["north", "northward"] },
    { name: "south", words: ["south", "backward"] },
    { name: "west", words: ["west", "left"] },
    { name: "east", words: ["east", "right"] },
    { name: "up", words: ["up", "upward", "upstairs"] },
    { name: "down", words: ["down", "downward", "downstairs"] },
    { name: "in", words: ["inside", "enter"] },
    { name: "out", words: ["outside"] },
    { name: "via the ladder", words: ["ladder"] }, // printed as "you moved via the ladder"
  ],
};
