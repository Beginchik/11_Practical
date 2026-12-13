"use strict";

const byId = id => document.getElementById(id);
const make = (tag, text, className) => {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (className) element.className = className;
  return element;
};
const storageKey = "practical-english-6:answers";
let answers = {};
try { answers = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
function save(id, value) {
  answers[id] = value;
  try {
    localStorage.setItem(storageKey, JSON.stringify(answers));
    return true;
  } catch { return false; }
}
const normalize = value => value.trim().toLowerCase().replace(/[\u2018\u2019\u02BC]/g, String.fromCharCode(39)).replace(/\s+/g, " ").replace(/[.!?]+$/, "");

function showScreen() {
  const requested = location.hash.slice(1);
  const screens = [...document.querySelectorAll(".screen")];
  const active = screens.some(screen => screen.id === requested) ? requested : "start";
  for (const screen of screens) {
    screen.hidden = screen.id !== active;
    if (screen.hidden) for (const media of screen.querySelectorAll("audio, video")) media.pause();
  }
  for (const link of document.querySelectorAll("nav[aria-label='Lesson screens'] a")) {
    if (link.hash === "#" + active) link.setAttribute("aria-current", "step");
    else link.removeAttribute("aria-current");
  }
  const links = [...document.querySelectorAll("nav[aria-label='Lesson screens'] a")];
  const index = screens.findIndex(screen => screen.id === active);
  for (const [id, offset, prefix] of [["lesson-prev", -1, "← "], ["lesson-next", 1, "Next · "]]) {
    const target = byId(id);
    const link = links[index + offset];
    target.hidden = !link;
    if (link) {
      target.href = link.getAttribute("href");
      target.textContent = prefix + link.textContent;
    }
  }
  window.scrollTo(0, 0);
}
addEventListener("hashchange", showScreen);
showScreen();

function field(id, labelText, options, key, hint = "Look at the map and try again.") {
  const group = make("label", "", "field");
  group.append(make("span", labelText));
  const control = make(options ? "select" : "input");
  control.id = id;
  control.autocomplete = "off";
  if (options) {
    control.add(new Option("Choose…", ""));
    for (const option of options) control.add(new Option(option, option));
  }
  control.value = answers[id] || "";
  const status = make("small", "", "feedback");
  status.id = id + "-feedback";
  status.setAttribute("role", "status");
  control.setAttribute("aria-describedby", status.id);
  function check() {
    const value = normalize(control.value);
    const correct = key?.some(answer => value === normalize(answer));
    status.textContent = value && key ? (correct ? "Correct ✓" : hint) : "";
    group.dataset.result = value && key ? (correct ? "correct" : "retry") : "";
  }
  control.addEventListener("input", () => {
    save(id, control.value);
    if (options || !control.value) check();
    else { group.dataset.result = ""; status.textContent = ""; }
  });
  control.addEventListener("change", check);
  check();
  group.append(control, status);
  return group;
}

const lexicon = {
  "next to": ["preposition", "/ˈnekst tə/", "very near, at the side of something", "рядом с", "The bank is next to the gym.", "Sit next to me."],
  "opposite": ["preposition", "/ˈɒpəzɪt/", "on the other side, facing something", "напротив", "The café is opposite the bank.", "We live opposite the school."],
  "between": ["preposition", "/bɪˈtwiːn/", "in the space with something on each side", "между", "The shop is between the bank and the gym.", "Sit between Anna and Ben."],
  "on the corner": ["phrase", "/ɒn ðə ˈkɔːnə/", "where two streets meet", "на углу", "There’s a bank on the corner.", "Meet me on the corner of King Street and East Road."],
  "on the left": ["phrase", "/ɒn ðə ˈleft/", "on your left side", "слева", "The bank is on the left.", "You’ll see a park on the left."],
  "on the right": ["phrase", "/ɒn ðə ˈraɪt/", "on your right side", "справа", "The café is on the right.", "The hotel is on the right."],
  "turn left": ["verb phrase", "/tɜːn ˈleft/", "change direction and go left", "повернуть налево", "Turn left at the bank.", "Turn left when you leave the station."],
  "turn right": ["verb phrase", "/tɜːn ˈraɪt/", "change direction and go right", "повернуть направо", "Turn right at the cinema.", "Turn right into King Street."],
  "go straight on": ["verb phrase", "/ɡəʊ ˌstreɪt ˈɒn/", "continue in the same direction", "идти прямо", "Go straight on, then turn left.", "Go straight on past the school."],
  "cash machine": ["noun", "/ˈkæʃ məʃiːn/", "a machine where you can get money from your bank", "банкомат", "Is there a cash machine near here?", "This cash machine isn’t working."],
  "excuse me": ["expression", "/ɪkˈskjuːz miː/", "a polite way to start speaking to someone", "извините", "Excuse me. Where’s the station?", "Excuse me. Is there a bank near here?"],
  "thanks very much": ["expression", "/ˌθæŋks veri ˈmʌtʃ/", "thank you very much", "большое спасибо", "Thanks very much for your help.", "Thanks very much. I can see the bank now."],
  "you’re welcome": ["expression", "/jɔː ˈwelkəm/", "a polite answer when someone says thank you", "пожалуйста; не за что", "‘Thank you.’ ‘You’re welcome.’", "‘Thanks for your help.’ ‘You’re welcome.’"],
  "i don’t believe it": ["expression", "/aɪ dəʊnt bɪˈliːv ɪt/", "something you say when you are very surprised", "не могу поверить!", "I don’t believe it! The bank is closed.", "I don’t believe it! We’re here already."],
  "isn’t working": ["verb phrase", "/ˈɪzənt ˈwɜːkɪŋ/", "cannot be used because something is wrong with it", "не работает", "The cash machine isn’t working.", "My phone isn’t working."],
  "it only takes": ["expression", "/ɪt ˈəʊnli teɪks/", "it needs just this much time", "это занимает всего", "It only takes about 15 minutes.", "It only takes five minutes by bus."],
  "leave": ["verb", "/liːv/", "go away from a place", "уходить; покидать", "Turn left when you leave the station.", "We leave home at eight."],
  "follow": ["verb", "/ˈfɒləʊ/", "go along the same route", "следовать", "Follow Rob’s route.", "Follow the road to the bank."],
  "swap": ["verb", "/swɒp/", "change places or roles with someone", "меняться", "Swap roles with your partner.", "Let’s swap seats."],
  "mark": ["verb", "/mɑːk/", "show where something is by writing or drawing", "отмечать", "Mark the places on the map.", "Mark your hotel with a cross."]
};
function word(key, display = key) {
  const button = make("button", display, "word");
  button.type = "button";
  button.dataset.word = key;
  return button;
}
const card = byId("word-card");
const toggle = byId("translation-toggle");
function showTranslation(show) {
  byId("word-translation").hidden = !show;
  toggle.textContent = show ? "Hide translation" : "Show translation";
  toggle.setAttribute("aria-expanded", String(show));
}
toggle.addEventListener("click", () => showTranslation(byId("word-translation").hidden));
document.addEventListener("click", event => {
  const button = event.target.closest("button[data-word]");
  if (!button) return;
  const [type, ipa, definition, translation, ...examples] = lexicon[button.dataset.word];
  byId("word-title").textContent = button.dataset.word;
  byId("word-ipa").textContent = type + " · " + ipa;
  byId("word-definition").textContent = definition;
  byId("word-translation").textContent = translation;
  byId("word-examples").replaceChildren(...examples.map(example => make("li", example)));
  showTranslation(false);
  card.showModal();
});

const placePictures = [
  ["next to", "next_to.png"],
  ["opposite", "opposite.png"],
  ["between", "between.png"],
  ["on the corner", "on_th_corner.png"],
  ["on the left", "on_the_left.png"],
  ["on the right", "on_the_right.png"]
];
for (const [phrase, filename] of placePictures) {
  const tile = make("div", "", "tile");
  const graphic = make("img", "", "place-picture");
  graphic.src = "assets/pictures/" + filename;
  graphic.alt = "";
  tile.append(graphic, word(phrase));
  byId("place-cards").append(tile);
}

const prepositionAudio = document.querySelector('audio[src$="11.14_new.mp3"]');
const prepositionCards = [...byId("place-cards").children];
const prepositionStarts = [1, 5, 10, 15, 20, 25];

function highlightPlayingPreposition() {
  const active = prepositionAudio.paused || prepositionAudio.ended
    ? -1
    : prepositionStarts.findLastIndex(start => prepositionAudio.currentTime >= start);
  prepositionCards.forEach((card, index) => {
    card.classList.toggle("is-playing", index === active);
  });
}
for (const event of ["play", "timeupdate", "seeking", "seeked", "pause", "ended", "emptied"]) {
  prepositionAudio.addEventListener(event, highlightPlayingPreposition);
}

const townKey = { A: "phone shop", B: "Chinese restaurant", C: "park", D: "coffee shop" };
const townNames = ["coffee shop", "Chinese restaurant", "phone shop", "park"];
const townMatches = {};
const townButtons = new Map();
const nameButtons = new Map();
let selectedPlace = "";
for (const letter of Object.keys(townKey)) {
  const saved = townNames.find(name => normalize(name) === normalize(String(answers["map-" + letter] || "")));
  if (saved && !Object.values(townMatches).includes(saved)) townMatches[letter] = saved;
  const marker = make("button", "", "town-pin marker-" + letter.toLowerCase());
  marker.type = "button";
  marker.append(make("span", "", "roof-target"), make("span", "", "pin-label"));
  marker.addEventListener("click", () => {
    if (!selectedPlace) {
      byId("town-selection").textContent = "Choose a place name first.";
      nameButtons.values().next().value.focus();
      return;
    }
    const previous = Object.keys(townMatches).find(key => townMatches[key] === selectedPlace);
    if (previous && previous !== letter) {
      delete townMatches[previous];
      save("map-" + previous, "");
    }
    townMatches[letter] = selectedPlace;
    save("map-" + letter, selectedPlace);
    byId("town-selection").textContent = selectedPlace + " placed at " + letter + ". Choose another name or check your matches.";
    selectedPlace = "";
    renderTown();
  });
  townButtons.set(letter, marker);
  byId("map-answers").append(marker);
}
for (const name of townNames) {
  const choice = make("button", name, "action town-choice");
  choice.type = "button";
  choice.addEventListener("click", () => {
    selectedPlace = selectedPlace === name ? "" : name;
    byId("town-selection").textContent = selectedPlace ? "Now choose a location for " + selectedPlace + "." : "Choose another place name.";
    renderTown();
  });
  nameButtons.set(name, choice);
  byId("town-choices").append(choice);
}

function renderTown(checked = false) {
  for (const [name, button] of nameButtons) {
    const location = Object.keys(townMatches).find(letter => townMatches[letter] === name);
    button.setAttribute("aria-pressed", String(selectedPlace === name));
    button.textContent = location ? name + " · " + location : name;
  }
  for (const [letter, button] of townButtons) {
    const name = townMatches[letter];
    const correct = checked && name && name === townKey[letter];
    const result = checked && name ? (correct ? "Correct" : "Try again") : "";
    button.dataset.result = result;
    button.lastElementChild.textContent = letter + (name ? " · " + name : "") + (result ? (correct ? " ✓" : " ↻") : "");
    button.setAttribute("aria-label", ["Location " + letter, name, result].filter(Boolean).join(", "));
  }
  if (!checked) byId("town-feedback").textContent = "";
}
byId("check-town").addEventListener("click", () => {
  renderTown(true);
  const correct = Object.keys(townKey).filter(letter => townMatches[letter] === townKey[letter]).length;
  byId("town-feedback").textContent = correct === 4 ? "All four places are correct!" : correct + " of 4 correct. Listen again. You can move any name.";
});
byId("reset-town").addEventListener("click", () => {
  for (const letter of townButtons.keys()) {
    delete townMatches[letter];
    save("map-" + letter, "");
  }
  selectedPlace = "";
  byId("town-selection").textContent = "Choose a place name to start.";
  renderTown();
});
renderTown();

const directions = ["Turn right.", "Turn left.", "Go straight on."];
for (const [index, filename] of ["go_straight.png", "turn_right.png", "turn_left.png"].entries()) {
  const tile = make("div", "", "tile");
  const picture = make("img", "", "place-picture");
  picture.src = "assets/pictures/" + filename;
  picture.alt = ["An arrow pointing straight ahead", "An arrow bending to the right", "An arrow bending to the left"][index];
  tile.append(picture, field("arrow-" + (index + 1), "Arrow " + (index + 1), directions, [directions[[2, 0, 1][index]]], "Check the arrow and try again."));
  byId("arrows").append(tile);
}
for (const id of ["bank-first", "bank-next"]) {
  byId(id).append(field(id + "-choice", "Choose a bank", ["A", "B", "C"], id === "bank-first" ? ["B"] : ["C"], "Trace the route again from Rob’s starting point."));
}
byId("bank-next").append(make("p", "Compare your choice with a partner. What did you see or hear?"));

const hotel = [
  ["Hotel Indigo, ", "Street name", ["London"], " Street. It’s near Paddington "],
  ["", "Place at Paddington", ["station", "train station", "railway station"], ". Get the Heathrow Express train from the "],
  ["", "Where the train starts", ["airport", "Heathrow airport"], " to Paddington. It only takes about "],
  ["", "Number of minutes", ["15", "fifteen"], " minutes."],
  ["Turn ", "First direction", ["left"], " when you leave the station. Then go "],
  ["", "Direction after leaving the station", ["straight on", "straight"], " for a bit and turn "],
  ["", "Turn into London Street", ["right"], " into London Street. The hotel’s "],
  ["", "Position relative to Norfolk Square", ["opposite"], " Norfolk Square."]
];
for (const group of [hotel.slice(0, 4), hotel.slice(4)]) {
  const line = make("p");
  for (const [before, label, key, after] of group) {
    line.append(before);
    const gap = field("hotel-" + (hotel.findIndex(item => item[1] === label) + 2), label, null, key, "Watch the video again to check.");
    gap.firstElementChild.className = "visually-hidden";
    line.append(gap, after);
  }
  byId("hotel-notes").append(line);
}

const phrases = [
  ["Is there a ", ["cash machine"], " near here?"], [["thanks very much", "Thanks very much"], "."],
  [["you’re welcome", "You’re welcome"], "."], [["i don’t believe it", "I don’t believe it"], "!"],
  [["excuse me", "Excuse me"], ", this ", ["cash machine"], " ", ["isn’t working"], "."],
  [["it only takes", "It only takes"], " about 15 minutes."],
  [["turn left", "Turn left"], " when you ", ["leave"], " the station."]
];
for (const parts of phrases) {
  const item = make("li");
  item.append(...parts.map(part => Array.isArray(part) ? word(...part) : part));
  byId("phrase-list").append(item);
}

const roles = {
  a: [["Bus station", "3"], ["Park Hotel", "2"], ["Phone shop", "1"]],
  b: [["University", "2"], ["Sports centre", "1"], ["Shoe factory", "3"]]
};
for (const role of Object.keys(roles)) {
  for (const [index, [place, key]] of roles[role].entries()) {
    byId(role + "-answers").append(field("partner-" + role + "-" + index, place, ["1", "2", "3"], [key], "Ask your partner again and follow their directions."));
  }
}
for (const button of document.querySelectorAll("[data-role]")) {
  button.addEventListener("click", () => {
    for (const choice of document.querySelectorAll("[data-role]")) {
      const selected = choice === button;
      choice.setAttribute("aria-pressed", String(selected));
      byId("role-" + choice.dataset.role).hidden = !selected;
    }
  });
}
for (const control of document.querySelectorAll("[data-save]")) {
  control.value = answers[control.id] || "";
  control.addEventListener("input", () => {
    const saved = save(control.id, control.value);
    if (control.id === "homework") byId("save-status").textContent = saved ? "Saved on this device." : "Your browser could not save this answer.";
  });
}

const routeReview = [
  ["The bank is ___ East Road and King Street.", ["on the corner of", "between", "opposite"], "on the corner of"],
  ["The cinema is ___ the Italian restaurant and the coffee shop.", ["opposite", "between", "on the corner of"], "between"],
  ["The bookshop is ___ the supermarket.", ["between", "on the corner of", "next to"], "next to"]
];
for (const [index, [prompt, options, answer]] of routeReview.entries()) {
  byId("route-review").append(field("route-review-" + (index + 1), prompt, options, [answer]));
}

Object.assign(lexicon, {
  "bank": ["noun", "/bæŋk/", "a place where you can keep or get money", "банк", "The bank is near the hotel.", "Is there a bank near here?"],
  "train station": ["noun", "/ˈtreɪn steɪʃən/", "a place where trains stop", "железнодорожный вокзал", "The train station is on North Street.", "Turn left at the train station."],
  "coffee shop": ["noun", "/ˈkɒfi ʃɒp/", "a place where you can buy coffee", "кофейня", "The coffee shop is next to the cinema.", "Is there a coffee shop near here?"],
  "phone shop": ["noun", "/ˈfəʊn ʃɒp/", "a shop that sells phones", "магазин телефонов", "The phone shop is next to the hotel.", "Turn right at the phone shop."],
  "park": ["noun", "/pɑːk/", "a public place with grass and trees", "парк", "The park is opposite the gym.", "Where is the park, please?"],
  "is there a bank near here?": ["question", "/ɪz ðeər ə bæŋk nɪə hɪə/", "a question you ask to find a bank close to you", "здесь поблизости есть банк?", "Excuse me. Is there a bank near here?", "Is there a bank near here? Yes, there is."],
  "can you help me?": ["question", "/kən juː help miː/", "a polite way to ask for help", "вы можете мне помочь?", "Excuse me. Can you help me?", "Can you help me? Where is the hotel?"]
});
Object.assign(lexicon, {
  "ask for directions": ["verb phrase", "/ɑːsk fə dɪˈrekʃənz/", "ask someone how to get to a place", "спросить дорогу", "Ask for directions to the bank.", "We asked for directions to the hotel."],
  "give directions": ["verb phrase", "/ɡɪv dɪˈrekʃənz/", "tell someone how to get to a place", "объяснить, как пройти", "Can you give me directions to the station?", "Give your partner directions to the park."],
  "near here": ["phrase", "/nɪə hɪə/", "close to this place", "неподалёку отсюда", "Is there a gym near here?", "There is a park near here."],
  "turn into": ["verb phrase", "/tɜːn ˈɪntə/", "turn and go into another street", "свернуть на улицу", "Turn into London Street.", "Turn right into King Street."],
  "for a bit": ["phrase", "/fər ə bɪt/", "for a short time or distance", "немного; недолго", "Go straight on for a bit.", "Wait here for a bit."],
  "car park": ["noun", "/ˈkɑː pɑːk/", "a place where people leave their cars", "парковка", "The car park is near the hospital.", "Turn left at the car park."],
  "bus station": ["noun", "/ˈbʌs steɪʃən/", "a place where many buses start or stop", "автовокзал", "Where is the bus station?", "The bus station is on your right."],
  "bookshop": ["noun", "/ˈbʊkʃɒp/", "a shop that sells books", "книжный магазин", "The bookshop is next to the supermarket.", "Is there a bookshop near here?"],
  "sports centre": ["noun", "/ˈspɔːts sentə/", "a place where people go to do sports", "спортивный центр", "Where is the sports centre?", "Go straight on to the sports centre."],
  "shoe factory": ["noun", "/ˈʃuː fæktəri/", "a building where people make shoes", "обувная фабрика", "The shoe factory is on East Road.", "Turn left at the shoe factory."],
  "Chinese restaurant": ["noun", "/ˌtʃaɪˈniːz ˈrestrɒnt/", "a restaurant that serves Chinese food", "китайский ресторан", "The Chinese restaurant is between the bank and the gym.", "Is there a Chinese restaurant near here?"],
  "intonation": ["noun", "/ˌɪntəˈneɪʃən/", "the way your voice goes up and down when you speak", "интонация", "Listen to the polite intonation.", "Copy the intonation of the question."],
  "in pairs": ["phrase", "/ɪn peəz/", "with one other person", "в парах", "Practise the dialogue in pairs.", "Work in pairs and ask for directions."],
  "agree to do something": ["verb phrase", "/əˈɡriː tə duː ˈsʌmθɪŋ/", "say yes to a plan together", "договориться что-то сделать", "They agreed to meet at the hotel.", "What did Rob and Jenny agree to do?"],
  "route": ["noun", "/ruːt/", "the way from one place to another", "маршрут", "Follow the route on the map.", "Show me the route to the station."]
});
const usefulGroups = [
  ["Lesson vocabulary · Location and directions", ["next to", "opposite", "between", "on the corner", "on the left", "on the right", "near here", "ask for directions", "give directions", "turn left", "turn right", "go straight on", "turn into", "route"]],
  ["Places around town", ["bank", "cash machine", "train station", "bus station", "coffee shop", "phone shop", "park", "car park", "bookshop", "sports centre", "shoe factory", "Chinese restaurant"]],
  ["Polite questions and replies", ["excuse me", "is there a bank near here?", "can you help me?", "thanks very much", "you’re welcome"]],
  ["Listening and video", ["for a bit", "it only takes", "leave", "isn’t working", "i don’t believe it", "agree to do something"]],
  ["Classroom language", ["intonation", "in pairs", "follow", "swap", "mark"]]
];
for (const [heading, entries] of usefulGroups) {
  const section = make("section");
  const list = make("ul");
  for (const entry of entries) {
    const item = make("li");
    item.append(word(entry, entry[0].toUpperCase() + entry.slice(1)));
    list.append(item);
  }
  section.append(make("h3", heading), list);
  byId("useful-vocabulary").append(section);
  byId("overview-vocabulary-list").append(section.cloneNode(true));
}

const warmUp = [
  ["warm-past", [
    ["Yesterday I ___ up early.", ["get", "got", "went"], "got"],
    ["We ___ to the train station.", ["go", "went", "got"], "went"],
    ["I ___ a coffee and my friend ___ some work.", ["had / did", "did / had", "have / do"], "had / did"]
  ], "Use the past forms: got, went, had or did."],
  ["warm-questions", [
    ["Ask about the bank.", ["Did you went to the bank?", "Did you go to the bank?", "Do you went to the bank?"], "Did you go to the bank?"],
    ["Did you have a coffee? (+)", ["Yes, I had.", "Yes, I did.", "Yes, I do."], "Yes, I did."]
  ], "After did, use the base form. In a short answer, use did."]
];
for (const [group, items, hint] of warmUp) {
  for (const [index, [prompt, options, key]] of items.entries()) {
    byId(group).append(field(group + "-" + (index + 1), prompt, options, [key], hint));
  }
}

const overviewVocabularyToggle = byId("overview-vocabulary-toggle");
const overviewVocabulary = byId("overview-vocabulary");
overviewVocabularyToggle.addEventListener("click", () => {
  const opening = overviewVocabulary.hidden;
  overviewVocabulary.hidden = !opening;
  overviewVocabularyToggle.setAttribute("aria-expanded", String(opening));
});
const helpPhrases = [
  ["excuse", "Excuse me.", true], ["coffee", "I had a coffee this morning.", false],
  ["station", "Where is the train station, please?", true], ["yesterday", "What did you do yesterday?", false],
  ["help", "Can you help me?", true], ["breakfast", "I didn’t have breakfast.", false],
  ["thanks", "Thanks very much.", true]
];
const helpSelection = new Set(Array.isArray(answers["warm-help"]) ? answers["warm-help"] : []);
for (const [id, phrase] of helpPhrases) {
  const button = make("button", phrase, "action warm-option");
  button.type = "button";
  button.setAttribute("aria-pressed", String(helpSelection.has(id)));
  button.addEventListener("click", () => {
    if (helpSelection.has(id)) helpSelection.delete(id);
    else helpSelection.add(id);
    button.setAttribute("aria-pressed", String(helpSelection.has(id)));
    byId("warm-help-status").textContent = "";
    save("warm-help", [...helpSelection]);
  });
  byId("warm-help-options").append(button);
}
byId("warm-help-check").addEventListener("click", () => {
  const correct = helpPhrases.every(([id, , needed]) => helpSelection.has(id) === needed);
  byId("warm-help-status").textContent = correct ? "Correct ✓ You can start politely, ask for help and say thank you."
    : helpSelection.size ? "Try again. Can you use every phrase you chose to start, ask for help or say thank you?"
      : "Choose the phrases you need first.";
});

const dialogueLines = {
  ask: ["Traveller", "Excuse me. Where is the train station, please?"],
  answer: ["Local", "Go straight on, then turn left. The station is on your right."],
  thanks: ["Traveller", "Thanks very much."],
  reply: ["Local", "You’re welcome."]
};
const correctDialogue = ["ask", "answer", "thanks", "reply"];
const shuffledDialogue = ["thanks", "answer", "reply", "ask"];
let dialogueOrder = Array.isArray(answers["warm-dialogue"])
  ? [...new Set(answers["warm-dialogue"].filter(id => shuffledDialogue.includes(id)))] : [];
function renderWarmDialogue(focusId) {
  const available = byId("warm-dialogue-options");
  const ordered = byId("warm-dialogue-order");
  available.replaceChildren();
  ordered.replaceChildren();
  function lineButton(id, placed) {
    const [speaker, line] = dialogueLines[id];
    const button = make("button", "", "warm-line");
    button.type = "button";
    button.append(make("strong", speaker), make("span", line));
    button.addEventListener("click", () => {
      dialogueOrder = placed ? dialogueOrder.filter(key => key !== id) : [...dialogueOrder, id];
      save("warm-dialogue", dialogueOrder);
      byId("warm-dialogue-status").textContent = "";
      byId("warm-dialogue-speak").hidden = true;
      renderWarmDialogue(id);
    });
    if (id === focusId) button.dataset.restoreFocus = "true";
    return button;
  }
  for (const id of shuffledDialogue.filter(id => !dialogueOrder.includes(id))) available.append(lineButton(id, false));
  for (const id of dialogueOrder) {
    const item = make("li");
    item.append(lineButton(id, true));
    ordered.append(item);
  }
  if (!available.children.length) available.append(make("p", "All lines are in your dialogue."));
  if (!ordered.children.length) ordered.append(make("li", "Choose the first line."));
  document.querySelector("[data-restore-focus]")?.focus();
}
byId("warm-dialogue-check").addEventListener("click", () => {
  const complete = dialogueOrder.length === correctDialogue.length;
  const correct = complete && correctDialogue.every((id, index) => dialogueOrder[index] === id);
  byId("warm-dialogue-status").textContent = correct ? "Correct ✓ The traveller asks, the local gives directions, and they finish politely."
    : complete ? "Try again. Which line starts the conversation? What do you say after someone helps you?"
      : "Put all four lines in your dialogue first.";
  byId("warm-dialogue-speak").hidden = !correct;
});
byId("warm-dialogue-reset").addEventListener("click", () => {
  dialogueOrder = [];
  save("warm-dialogue", dialogueOrder);
  byId("warm-dialogue-status").textContent = "";
  byId("warm-dialogue-speak").hidden = true;
  renderWarmDialogue();
});
renderWarmDialogue();

Object.assign(lexicon, {
  "choose": ["verb", "/tʃuːz/", "pick one or more things", "выбирать", "Choose a place on the map.", "Choose the correct answer."],
  "match": ["verb", "/mætʃ/", "put two things together because they go together", "сопоставлять", "Match the words and pictures.", "Match each arrow to a direction."],
  "repeat": ["verb", "/rɪˈpiːt/", "say something again", "повторять", "Listen and repeat.", "Repeat the question."],
  "complete": ["verb", "/kəmˈpliːt/", "add what is missing", "дополнять; заполнять", "Complete the hotel notes.", "Complete each sentence."],
  "practise": ["verb", "/ˈpræktɪs/", "do something again to get better at it", "практиковаться", "Practise the dialogue in pairs.", "Practise asking for directions."],
  "polite": ["adjective", "/pəˈlaɪt/", "showing that you are kind and respectful", "вежливый", "Ask a polite question.", "It is polite to say thank you."],
  "rhythm": ["noun", "/ˈrɪðəm/", "the pattern of strong and weak sounds", "ритм", "Copy the rhythm of the sentence.", "Listen to the rhythm."],
  "stranger": ["noun", "/ˈstreɪndʒə/", "a person you do not know", "незнакомец", "Ask a stranger for help.", "A stranger showed me the way."],
  "swap roles": ["verb phrase", "/swɒp rəʊlz/", "each person does the other person's part", "поменяться ролями", "Read the dialogue and swap roles.", "Now swap roles with your partner."],
  "in order": ["phrase", "/ɪn ˈɔːdə/", "one after another in the right sequence", "по порядку", "Put the lines in order.", "Read the sentences in order."],
  "aloud": ["adverb", "/əˈlaʊd/", "so people can hear your voice", "вслух", "Read the dialogue aloud.", "Say your answer aloud."],
  "arrow": ["noun", "/ˈærəʊ/", "a sign that points in a direction", "стрелка", "Follow the arrow.", "The arrow points left."],
  "dot": ["noun", "/dɒt/", "a small round mark", "точка", "Start at the red dot.", "Find the dot on the map."],
  "private": ["adjective", "/ˈpraɪvət/", "for you or a few people only", "личный; не показываемый другим", "Keep your map private.", "This note is private."],
  "past form": ["grammar phrase", "/pɑːst fɔːm/", "the form of a verb used for past time", "форма прошедшего времени", "Went is the past form of go.", "Choose the past form."],
  "short answer": ["grammar phrase", "/ʃɔːt ˈɑːnsə/", "a reply with only a few words", "краткий ответ", "Yes, I did is a short answer.", "Choose the correct short answer."],
  "gym": ["noun", "/dʒɪm/", "a place where people exercise", "спортзал", "The gym is opposite the park.", "I went to the gym yesterday."],
  "cinema": ["noun", "/ˈsɪnəmə/", "a place where you watch films", "кинотеатр", "The coffee shop is next to the cinema.", "Turn right at the cinema."],
  "university": ["noun", "/ˌjuːnɪˈvɜːsəti/", "a place where people study after school", "университет", "Where is the university?", "The university is on North Street."],
  "airport": ["noun", "/ˈeəpɔːt/", "a place where planes arrive and leave", "аэропорт", "Take the train from the airport.", "The airport is outside town."],
  "phone": ["verb", "/fəʊn/", "call someone using a phone", "звонить по телефону", "Why is Rob phoning Jenny?", "I phoned her yesterday."]
});

const helpWordForms = Object.fromEntries(Object.keys(lexicon).map(key => [key.toLowerCase(), key]));
Object.assign(helpWordForms, {
  arrows: "arrow", phoning: "phone", "agree to do": "agree to do something",
  "asking for directions": "ask for directions", "giving directions": "give directions",
  "on the corner of": "on the corner"
});
const helpPattern = new RegExp(
  "(?<![\\p{L}])(?:" + Object.keys(helpWordForms).sort((a, b) => b.length - a.length)
    .map(key => key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?![\\p{L}])", "giu"
);

function linkHelpWords(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.parentElement.closest("button, a, select, option, textarea, input, summary, audio, video, [role=status], .town-stop, .street")) nodes.push(node);
  }
  for (const node of nodes) {
    const matches = [...node.data.matchAll(helpPattern)];
    if (!matches.length) continue;
    const fragment = document.createDocumentFragment();
    let offset = 0;
    for (const match of matches) {
      fragment.append(node.data.slice(offset, match.index));
      const key = helpWordForms[match[0].toLowerCase()];
      fragment.append(word(key, match[0]));
      offset = match.index + match[0].length;
    }
    fragment.append(node.data.slice(offset));
    node.replaceWith(fragment);
  }
}
for (const screen of document.querySelectorAll(".screen")) linkHelpWords(screen);

const wbSpellings = ["next to", "_pp_s_t_", "b_tw__n", "_n th_ c_rn_r", "_n th_ l_ft", "_n th_ r_ght"];
for (const [index, [phrase]] of placePictures.entries()) {
  const tile = make("div", "", "tile");
  const img = make("img", "", "place-picture");
  img.src = "assets/pictures/homework-place-" + (index + 1) + ".png";
  img.alt = ["Two buildings side by side", "Buildings facing each other across a road", "A building with one building on each side", "A building at a street corner", "A building to the left of the road", "A building to the right of the road"][index];
  tile.append(img, index === 0 ? make("p", "1. next to (example)", "wb-example") :
    field("wb-spell-" + index, (index + 1) + ". " + wbSpellings[index], null, [phrase], "Check the missing letters."));
  byId("wb-prepositions").append(tile);
}
const wbLocation = [
  ["park", ["It’s ", {example:"on the corner"}, " of Park Road and East Street."]],
  ["bank", ["It’s ", ["between"], " the chemist’s and the cinema."]],
  ["hotel", ["It’s ", ["opposite"], " the bookshop."]],
  ["cinema", ["It’s ", ["next to", "beside"], " the bank."]],
  ["train station", ["It’s ", ["on the corner", "at the corner"], " of East Street and Station Road."]],
  ["bookshop", ["It’s ", ["between"], " the museum and the Italian restaurant."]],
  ["hospital", ["It’s ", ["opposite"], " the chemist’s."]]
].map(([place, answer]) => [["A", "Where’s the " + place + "?"], ["B", ...answer]]);

const wbDirections = [
  [["A", "Excuse me. Where’s the ", {example:"train station"}, "?"], ["B", "Turn right, go straight on, and it’s on the ", {example:"right"}, "."]],
  [["A", "Excuse me. Where’s the post office?"], ["B", "Turn right, and go straight on, and then turn ", ["left"], ". Go ", ["straight"], " on, and it’s on the ", ["left"], ", next to the school."]],
  [["A", "Excuse me. Where’s the bank?"], ["B", "Turn left, and go straight on, and then turn ", ["right"], ". Turn ", ["right"], " again, and it’s on the ", ["right"], ", next to the cinema."]],
  [["A", "Excuse me. Where’s the park?"], ["B", "Turn right, and go straight ", ["on"], ", and then turn ", ["left"], ". Go straight on, and it’s on the right, on the ", ["corner"], " of Park Road and East Street."]],
  [["A", "Excuse me. Where’s the ", ["gym"], "?"], ["B", "Turn right, go straight on, and it’s on the left, opposite the train station."]]
];
const wbPhraseBank = [
  "I don’t believe it", "Is there a cash machine near here", "It only takes about 15 minutes",
  "this cash machine isn’t working", "Thanks very much", "Turn left when you leave the station"
];
const wbPhrases = [
  [["A", {example:wbPhraseBank[0]}, "! We’re lost again. Excuse me, where’s the bookshop?"], ["B", "Turn left and go straight on. It’s next to the coffee shop."]],
  [["A", "Excuse me, ", [wbPhraseBank[3]], ". Is there another one near here?"], ["B", "Yes. There’s one at the bank opposite the post office."], ["A", "Thank you."]],
  [["A", "Excuse me. Where’s the museum?"], ["B", [wbPhraseBank[5]], " and go straight on. Then turn right and it’s next to the cinema."]],
  [["A", "Excuse me. Where’s the station?"], ["B", "It’s in West Street."], ["A", "Can I walk there?"], ["B", "Sure. ", [wbPhraseBank[2], "It only takes about fifteen minutes"], "."]],
  [["A", "Excuse me. ", [wbPhraseBank[1]], "?"], ["B", "Yes, there’s one on the corner of Bridge Street and Station Road, outside the bank."]],
  [["A", "Excuse me. Where’s the hospital?"], ["B", "Turn right and go straight on. Then turn left and it’s on the right."], ["A", [wbPhraseBank[4]], "."], ["B", "You’re welcome."]]
];
byId("wb-phrase-bank").append(...wbPhraseBank.map((phrase, index) => make(index === 0 ? "s" : "span", phrase)));
for (const [target, dialogues, hint] of [
  ["wb-location", wbLocation, "Look at the two places on the map."],
  ["wb-directions", wbDirections, "Start at the hotel and trace the route again."],
  ["wb-phrases", wbPhrases, "Choose a phrase that fits the conversation."]
]) {
  for (const [index, dialogue] of dialogues.entries()) {
    const card = make("div", "", "wb-dialogue");
    let gapNumber = 0;
    for (const [lineIndex, [speaker, ...parts]] of dialogue.entries()) {
      const row = make("p");
      row.append(make("b", (lineIndex === 0 ? (index + 1) + ". " : "") + speaker + " "));
      for (const part of parts) {
        if (typeof part === "string") row.append(part);
        else if (part.example) row.append(make("strong", part.example, "wb-example"));
        else {
          gapNumber += 1;
          const name = "Conversation " + (index + 1) + ", gap " + gapNumber;
          const input = field(target + "-" + index + "-" + gapNumber, name, null, part, hint);
          input.firstElementChild.className = "visually-hidden";
          row.append(input);
        }
      }
      card.append(row);
    }
    byId(target).append(card);
  }
  linkHelpWords(byId(target));
}
byId("wb-show-map").addEventListener("click", event => {
  event.preventDefault();
  document.querySelector(".wb-map-wrap").focus();
});
