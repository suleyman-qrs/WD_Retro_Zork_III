// KYOSK — THE DEMO
// Dialogues. Same shape as the template: { id, text, options[{ text, nextText, answer, setInventory }] }.
// TALK TO OWL opens these. Each topic is a button. nextText: 0 closes the dialogue.
// The text comes from npc.js, so each owl line is written only once.

import { npc } from "./npc";

function dialogue(id, event) {
  const nextId = Math.round((id + 0.1) * 10) / 10; // follow-up node, so the greeting is not printed again
  const options = Object.keys(event.topics).map((topic) => ({
    text: `> ASK ABOUT ${topic.toUpperCase()}`,
    answer: event.topics[topic],
    nextText: nextId, // stay in the dialogue
    // the owl's gift goes into the inventory, mechanics.js loads it into the rig
    setInventory:
      event.gift && event.gift.topic === topic ? { [event.gift.program]: true } : {},
  }));
  options.push({ text: `> "Goodbye."`, answer: `The owl dips its head.`, nextText: 0 });
  return [
    { id, text: event.greeting, options },
    { id: nextId, text: `The owl waits.`, options },
  ];
}

const owl = npc.find((n) => n.name === "owl");

export const textNodes = [
  ...dialogue(2.1, owl.events[0]), // Front Desk (2.1, 2.2)
  ...dialogue(3.1, owl.events[1]), // Gallery (3.1, 3.2)
];
