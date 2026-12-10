import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";

gsap.registerPlugin(useGSAP, ScrambleTextPlugin);

let terminalText = document.getElementsByClassName("output-answer");

const terminalInput = document.getElementById("terminal-input");
const terminalInputArea = document.getElementById("terminal-input-block");
const terminalOutput = document.getElementById("terminal-output");
const journalOutput = document.getElementById("journal");
const locationOutput = document.getElementById("location-name");
const inventoryOutput = document.getElementById("inventory");
const optionButtonsOutput = document.getElementById("option-buttons");

// ------------- objects -----------------
import { dictionary } from "./objects/dictionary";
import { player } from "./objects/player";
import { objects } from "./objects/objects";
import { npc } from "./objects/npc";
import { world, prologue } from "./objects/world";
import { textNodes } from "./objects/textNodes";
import { handleCommand, afterCommand, setupMechanics } from "./mechanics"; // KYOSK story rules

// ------------- template game
// import { dictionary } from "./objects_TEMPLATE/dictionary_TEMPLATE";
// import { player } from "./objects_TEMPLATE/player_TEMPLATE";
// import { objects } from "./objects_TEMPLATE/objects_TEMPLATE";
// import { npc } from "./objects_TEMPLATE/npc_TEMPLATE";
// import { world } from "./objects_TEMPLATE/world_TEMPLATE";
// import { textNodes } from "./objects_TEMPLATE/textNodes_TEMPLATE";

let inventory = {}; // current inventory
let currentRoom; // current room
let previousRoom; //last visited room
let selectedObject; // selectedObject
let selectNPC; // search npc
let selectEvent; // search event linked to npc
let command; //input parsed
let zorkVocab = ["verb"];

function startGame() {
  inventory = {};
  currentRoom = player.loc; //DEFINES START AREA (set in player.js)

  while (terminalOutput.firstChild) {
    terminalOutput.removeChild(terminalOutput.firstChild);
  }
  zorkVocabUpdater();
  checkCurrentRoom();
  print(terminalOutput, prologue);

  describeRoom();
  setupMechanics(mechanicsContext);
}

// what mechanics.js is allowed to use from this file
const mechanicsContext = {
  print,
  checkCurrentRoom,
  terminalInput,
  terminalOutput,
  journalOutput,
  inventoryOutput,
  getInventory: () => inventory,
  getPreviousRoom: () => previousRoom,
};

function zorkVocabUpdater() {
  dictionary.verbs.forEach((item) => {
    zorkVocab = zorkVocab.concat(item.words);
  });

  dictionary.direction.forEach((item) => {
    zorkVocab = zorkVocab.concat(item.words);
  });

  dictionary.misc.forEach((item) => {
    zorkVocab = zorkVocab.concat(item.words);
  });

  objects.forEach((item) => {
    zorkVocab = zorkVocab.concat(item.words);
  });

  npc.forEach((item) => {
    zorkVocab = zorkVocab.concat(item.name);
  });

  world.forEach((item) => {
    zorkVocab = zorkVocab.concat(item.name);
  });

  console.log(zorkVocab);
}

document.body.addEventListener("click", (event) => {
  terminalInput.focus(); //automatically selects the textinput
});

terminalInput.addEventListener("keypress", (event) => {
  // Copies and prints the given input

  if (event.key === "Enter") {
    const terminalInputPrint = document.createElement("p");
    terminalInputPrint.classList.add("printed");
    terminalInputPrint.innerText = `> ${terminalInput.value}`;
    terminalOutput.appendChild(terminalInputPrint);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;

    parser();
    afterCommand(mechanicsContext); // KYOSK: Signal, Sanity, boss, side panel

    terminalInput.value = ""; // resets the input field
  }
});

function parser() {
  if (handleCommand(mechanicsContext)) return; // KYOSK: new verbs, combat. false = old parser below

  // translates text to command
  command = terminalInput.value
    .toLowerCase()
    .replace(/[.,\/#!?$%\^&\*;:{}=\-_`~()]/g, "")
    .split(" ")
    .filter((item) => zorkVocab.includes(item));
  console.log(command);

  action();
}

function print(place, answer) {
  // Gives an answer
  // KYOSK: one line per <p>, because the scramble animation drops line breaks
  const lines = String(answer).split("\n").filter((line) => line.trim());
  if (lines.length > 1) return lines.forEach((line) => print(place, line));

  const terminalOutputPrint = document.createElement("p");
  terminalOutputPrint.innerText = answer;
  terminalOutputPrint.classList.add("answer-printed");
  place.appendChild(terminalOutputPrint);
  place.scrollTop = place.scrollHeight;

  gsap.from(terminalOutputPrint, {
    duration: 1,
    delay: 0,
    scrambleText: {
      text: "processing...",
      chars: "000001111 ",
      delimiter: " ",
      rightToLeft: false,
      revealDelay: 0.1,
      speed: 0.3,
    },
    onComplete() {
      // marks keywords
      let instance = new Mark(terminalOutputPrint);
      instance.mark(zorkVocab, {
        debug: true,
        accuracy: "exactly",
        ignorePunctuation: [".", ","],
      });
    },
  });
}

function checkCurrentRoom() {
  currentRoom = world.find((element) => element.name === player.loc); // update current room info

  while (locationOutput.firstChild) {
    locationOutput.removeChild(locationOutput.firstChild);
  }

  print(locationOutput, currentRoom.name);
}

function describeRoom() {
  // describe current room
  print(terminalOutput, currentRoom.desc);
}

function IsExitOpen(exits) {
  //checks if exits is open
  return exits.requiredState == null || exits.requiredState(inventory);
}

function targetAction(verb, command) {
  let targetVerb;
  targetVerb = dictionary.verbs.find((element) => element.name.includes(verb));
  if (targetVerb.words.includes(command)) {
    return true;
  } else {
    return false;
  }
}

function targetMisc(misc, command) {
  let targetMisc;
  targetMisc = dictionary.misc.find((element) => element.name.includes(misc));
  if (targetMisc.words.includes(command)) {
    return true;
  } else {
    return false;
  }
}

function selectObject(name) {
  selectedObject = objects.find((element) => element.words.includes(name));
}

function isNPCInteractible(npcName) {
  selectNPC = npc.find((element) => element.name === npcName);
  if (selectNPC === undefined) {
    // console.log(`${npcName} is not an NPC`);
    return;
  }
  if (selectNPC.loc !== player.loc) {
    // console.log("npc isn't here");
    return;
  }

  selectEvent = selectNPC.events.find(
    (element) => element.predictedLoc === selectNPC.loc,
  );
  if (selectEvent === null) {
    // console.log("npc doesn't have an event here");
    return;
  } else {
    return true;
  }
}

function moveNPC(npcName, newloc) {
  selectNPC = npc.find((element) => element.name === npcName);
  selectNPC.loc = newloc;
}

//--------------------------- Actions ! ----------------------------------

function action() {
  checkCurrentRoom();

  // action walk
  if (targetAction("go", command[0])) {
    if (targetMisc("back", command[1])) {
      print(terminalOutput, `you moved back`);
      player.loc = previousRoom.name;
      previousRoom = currentRoom;
      checkCurrentRoom();
      print(journalOutput, `> player moved to the ${currentRoom.name}`);
      return;
    }

    let selectedExit;
    let definedDirection = dictionary.direction.find((element) =>
      element.words.includes(command[1]),
    );
    let definedDestination = currentRoom.exits.find((element) =>
      element.room.includes(command[1]),
    );

    if (definedDirection !== undefined) {
      selectedExit = currentRoom.exits.find((element) =>
        element.direction.includes(definedDirection.name),
      );
    } else if (definedDestination !== undefined) {
      selectedExit = definedDestination;
    } else {
      print(
        terminalOutput,
        `I don't understand, in which direction/room do you want to go ?`,
      );
      return;
    }

    if (selectedExit.navigable === false) {
      print(terminalOutput, selectedExit.alert);
    } else if (IsExitOpen(selectedExit) && selectedExit.navigable === true) {
      // check if exits are open
      print(terminalOutput, `you moved ${selectedExit.direction}`);
      player.loc = selectedExit.room;
      previousRoom = currentRoom;
      checkCurrentRoom();
      print(journalOutput, `> player moved to the ${currentRoom.name}`);
      if (currentRoom.discovered === false) {
        describeRoom();
        currentRoom.discovered = true;
      } else {
        print(terminalOutput, `you are back in the ${currentRoom.name}`);
      }
    } else if (!IsExitOpen(selectedExit) && selectedExit.navigable === true) {
      print(terminalOutput, selectedExit.alert);
    }
  }

  //action loot
  if (targetAction("take", command[0])) {
    selectObject(command[1]);

    if (selectedObject === undefined) {
      // object doesn't exist
      print(
        terminalOutput,
        `I don't understand, which object do you want to take ?`,
      );
    } else if (
      selectedObject.takeable === true &&
      selectedObject.loc === player.loc
    ) {
      // object is takeable and is in the same location
      selectedObject.loc = "player";
      inventory = Object.assign(inventory, selectedObject.setInventory); //update inventory
      console.log(inventory);
      print(terminalOutput, `You ${command[0]} the ${command[1]}`);
      print(journalOutput, `> ${command[1]} added in the inventory`);
      while (inventoryOutput.firstChild) {
        inventoryOutput.removeChild(inventoryOutput.firstChild);
      }
      for (let item in inventory) {
        print(inventoryOutput, "- " + item);
      }
    } else if (selectedObject.loc === "player") {
      print(terminalOutput, "But you have it already on you !");
    } else if (selectedObject.loc !== player.loc) {
      // object is in the same room
      print(terminalOutput, `There's no ${command[1]} here !`);
    } else {
      // object is not takeable
      print(terminalOutput, "You can't take that");
    }
  }

  //action describe
  if (targetAction("describe", command[0])) {
    selectObject(command[1]);

    if (
      (selectedObject !== undefined && selectedObject.loc === player.loc) ||
      (selectedObject !== undefined && selectedObject.loc === "player")
    ) {
      print(terminalOutput, selectedObject.desc);
    } else if (targetMisc("inventory", command[1])) {
      print(terminalOutput, "Your inventory :");
      for (let item in inventory) {
        print(terminalOutput, "- " + item);
      }
    } else if (targetMisc("room", command[1])) {
      describeRoom();
    } else if (isNPCInteractible(command[1]) === true) {
      print(terminalOutput, selectEvent.desc);
    }
  }

  // action talk
  if (targetAction("talk", command[0])) {
    if (
      isNPCInteractible(command[1]) === true &&
      selectEvent.canTalk === true
    ) {
      showTextNode(selectEvent.redirectTextNode);
    } else {
      print(
        terminalOutput,
        "Unfortunately, communicating with whatever you want to talk to seems to be out of your capacity.",
      );
    }
  }

  // action reset game ->
  if (terminalInput.value.toLowerCase() == "clear") {
    while (terminalOutput.firstChild) {
      terminalOutput.removeChild(terminalOutput.firstChild);
    }
  }

  // action help ->
  if (terminalInput.value.toLowerCase() == "help") {
    print(
      terminalOutput,
      "Tho i do know a handful of words, here's a few keywords that could help you converse with me :",
    );
    print(terminalOutput, `check inventory........... shows inventory`);
    print(terminalOutput, `clear..................... clear terminal`);
    print(terminalOutput, `examine [object or room].. describe something`);
    print(terminalOutput, `go [direction or room].... go somewhere`);
    print(terminalOutput, `grab [object name]........ take something`);
    print(terminalOutput, `talk to [person].......... talk to someone`);
  }

  // easter eggs ->
  if (terminalInput.value.toLowerCase() == "thank you") {
    print(terminalOutput, `You're welcome`);
  }
  if (terminalInput.value.toLowerCase() == "i kill myself") {
    print(
      terminalOutput,
      `Please don't. You are not alone. It’s okay not to be okay.`,
    );
  }
  if (terminalInput.value.toLowerCase() == "fuck you") {
    print(terminalOutput, `fuck you too.`);
  }

  if (
    terminalInput.value.toLowerCase() == "where am i ?" ||
    terminalInput.value.toLowerCase() == "where am i"
  ) {
    describeRoom();
  }
}

//--------------------------- Cutscene ! ----------------------------------
function showTextNode(textNodeIndex) {
  const textNode = textNodes.find((textNode) => textNode.id === textNodeIndex);

  terminalInputArea.classList.add("hidden");

  print(terminalOutput, textNode.text);

  while (optionButtonsOutput.firstChild) {
    optionButtonsOutput.removeChild(optionButtonsOutput.firstChild);
  }

  var tabindex = 1;
  textNode.options.forEach((option) => {
    if (showOption(option)) {
      const button = document.createElement("button");
      button.innerText = option.text;
      button.classList.add("btn");
      button.setAttribute("tabindex", tabindex);
      tabindex += 1;
      button.addEventListener("click", () => selectOption(option));
      optionButtonsOutput.appendChild(button);
      button.focus();
    }
  });

  document.addEventListener("keydown", (event) => {
    // fix that
    if (event.key === "ArrowUp") {
      console.log("up");
      document.querySelector("[tabindex='1']").focus();
    }
    if (event.key === "ArrowDown") {
      console.log("down");
      document.querySelector("[tabindex='2']").focus();
    }
  });

  terminalOutput.scrollTop = terminalOutput.scrollHeight;
}

function showOption(option) {
  return option.requiredState == null || option.requiredState(state);
}

function selectOption(option) {
  const nextTextNodeId = option.nextText;
  const terminalInputPrint = document.createElement("p");

  terminalInputPrint.classList.add("printed");
  terminalInputPrint.innerText = `${option.text}`;
  terminalOutput.appendChild(terminalInputPrint);

  if (option.answer !== null) {
    print(terminalOutput, `${option.answer}`);
  }

  terminalOutput.scrollTop = terminalOutput.scrollHeight;

  inventory = Object.assign(inventory, option.setInventory); //overwrite state... basically updates list ig.

  if (nextTextNodeId <= 0) {
    console.log("cutscene end");
    terminalInputArea.classList.remove("hidden");
    while (optionButtonsOutput.firstChild) {
      optionButtonsOutput.removeChild(optionButtonsOutput.firstChild);
    }
    return;
  } // restarts the game from scratch -> just write nextText: -1 then boom, back to square 1.
  showTextNode(nextTextNodeId);
}

// ------------------ excecute game -----------------

terminalInput.focus(); //automatically selects the textinput
startGame();
