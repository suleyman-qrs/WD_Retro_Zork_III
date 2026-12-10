// TEMPLATE

export const textNodes = [
  {
    id: 1.1,
    text: `She opens her eyes and looks at you. "what do you want ?"`,
    options: [
      {
        text: `> "I need your keys"`,
        setInventory: { key: true },
        nextText: 0,
        answer: `She takes out the key and gives it to you. "Here. Now let me sleep."`,
      },
      {
        text: `> "How are you doing ?"`,
        nextText: 1.2,
      },
      {
        text: `> "Nevermind, I'll let you sleep"`,
        nextText: 0,
        answer: `She sights and falls back asleep.`,
      },
    ],
  },
  {
    id: 1.2,
    text: `"I'm fine, I'm just tired. Can I go back to sleep now ?"`,
    options: [
      {
        text: `> "Yeah sure"`,
        nextText: 0,
        answer: `"Thank you."`,
      },
      {
        text: `> "I need your keys"`,
        setInventory: { key: true },
        nextText: 0,
        answer: `She takes out the key and gives it to you. "Here. Now let me sleep."`,
      },
    ],
  },
];
