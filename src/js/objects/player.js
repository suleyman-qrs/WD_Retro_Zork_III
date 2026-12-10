// KYOSK — THE DEMO
// Vesper, the main character.

export const player = {
  surname: "Vesper",
  loc: "Plain", // start area
  signal: 20, // life points. At 0 you go dark and wake at the anchor
  maxSignal: 20,
  sanity: 10, // how much of your mind is still yours
  maxSanity: 10,
  ES: 5, // Encryption Strength: the score a creature must reach to hit you
  rigSlots: 4, // Kyosk Model 7: 4 slots for .exe programs
  flags: { westCount: 0 }, // story progress (thornsCut, tokenPlaced...), set by mechanics.js
};
