import { animate, stagger } from "motion";
import { playRoomTone } from "./ambience.js";
import { horrorTitle, mountHorrorInteractions, playEvilLaugh } from "./horror.js";
import { createPhotoWorld } from "./photo-world.js";
import { createPhoneVoice } from "./phone-voice.js";
import { assignmentIntercept, buildKey, blockSize, encode, encrypt, decrypt } from "./rsa.js";
import { parseIntercept, recoverFactors } from "./intercept.js";

const source = "https://github.com/RMIN06/RSA-Project-Discrete-Structures";
const worked = source + "/blob/570e210a21ef1b814fbca257856d417e84b5365a/output/pdf/RSA%20Part%20A%20-%20Worked%20Hand%20Computations.pdf";
const readme = source + "/blob/main/README.md";

const chapters = {
  vault: horrorTitle(), notes: "Follow the paper trail.", key: "Forge the key.",
  encrypt: "Seal the message.", decrypt: "Recover the truth.", intercept: "Trace the signal.", debrief: "Case closed."
};

const notes = [
  ["Remainders", "−2026 = 17(−120) + 14", "(1·3 + 1) mod 9 = 4"],
  ["Repeated squaring", "5¹¹⁷ mod 19 = 1 · 7⁵⁶⁰ mod 561 = 1", "561 = 3·11·17"],
  ["Euclid & Bézout", "gcd(1769, 551) = 29", "29 = 5·1769 − 16·551"],
  ["Inverses & CRT", "43⁻¹ ≡ 307 · 43x ≡ 5 ⇒ x ≡ 335 (mod 600)", "CRT ⇒ x ≡ 298 (mod 315)"],
  ["Fermat", "2²⁰²⁶ mod 13 = 10", "5¹⁰⁰⁰ mod 101 = 1"],
  ["RSA by hand", "65 → 2790 → 65 · 61 → 610 → 61", "n = 3233 · e = 17 · d = 2753"],
  ["Prime recovery", "(x − 57)² = 16 ⇒ p, q = 53, 61", "17⁻¹ mod 3120 = 2753"]
];

const route = Object.keys(chapters);
const stage = document.querySelector("#stage");
const sceneCopy = document.querySelector("#scene-copy");
const exhibit = document.querySelector("#exhibit");
const controls = document.querySelector("#controls");
const hotspot = document.querySelector("#hotspot");
const soundButton = document.querySelector("#sound");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const tray = document.querySelector("#mission");
const dossierContent = document.querySelector("#dossier-content");
const veil = document.querySelector("#dossier-veil");
const sheetSubmit = document.querySelector("#dossier-submit");
let sheetOpen = false;
let sheetClosing = false;
let returnFocus;

const interceptInput = {n:"",e:"",ciphertext:""};
let intercept;
let recoveredFactors;
let recoveredKey;
let recoveredIntercept;
let factorSearch;
const keyFields = [["p", "Prime p"], ["q", "Prime q"], ["e", "Exponent e"]];
const keyInput = { p: "", q: "", e: "" };
let key;
let active = "vault";
let noteIndex = 0;
let message = "";
let encoded;
let ciphertext = "";
let decryptInput = "";
let decrypted;
let clue = 0;
let error = "";
let working = false;

let sound = true;
try { sound = localStorage.getItem("rsa-sound") !== "off"; } catch {}

let audio;
let ambience;
let audioArmed=false;
let audioBus;
let noise;
let lastLaugh = -2;
let phoneSpeaking = false;
const phoneVoice = createPhoneVoice({onState(state) {
  stage.dataset.phoneVoice = state;
  phoneSpeaking = state === "speaking";
  syncAudio();
}});
const world = createPhotoWorld(stage, reduced, kind => playSound(kind || "click"), phoneVoice);

function playSound(kind = "click") {
  if (!sound || !window.AudioContext || (!audio && !audioArmed)) return;
  try {
    if (!audio) {
      audio = new AudioContext();
      audioBus = audio.createGain();
      audioBus.connect(audio.destination);
      audioBus.gain.setValueAtTime(0, audio.currentTime);
      ambience=playRoomTone(audio,audioBus);
      ambience.setScene(active);
    }
    syncAudio();
    if (audio.state === "suspended") audio.resume().catch(() => {});
    if (kind === "start") return;
    const now = audio.currentTime;
    if (kind === "laugh") {
      if (now - lastLaugh >= 1.1) {
        lastLaugh = now;
        playEvilLaugh(audio, audioBus);
      }
      return;
    }
    if (!noise) {
      noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * .15), audio.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    const tap = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const envelope = audio.createGain();
    const long = kind === "vault" || kind === "transfer";
    tap.buffer = noise;
    filter.type = "bandpass";
    filter.frequency.value = long ? 390 : 1340;
    envelope.gain.setValueAtTime(long ? .2 : .09, now);
    envelope.gain.exponentialRampToValueAtTime(.001, now + .12);
    tap.connect(filter).connect(envelope).connect(audioBus);
    tap.start(now);
    const tones = {
      click: [220], open: [110,165], vault: [61, 88, 53], transfer: [128, 190, 280], reveal: [165, 247, 330], ring: [440,480,440,480], dial: [270,210]
    };
    for (const [i, frequency] of (tones[kind]||tones.click).entries()) {
      const oscillator = audio.createOscillator();
      const volume = audio.createGain();
      const time = now + i * (long ? .10 : .056);
      const duration = kind === "click" ? .07 : .25;
      oscillator.type = long ? "triangle" : "sine";
      oscillator.frequency.setValueAtTime(frequency, time);
      volume.gain.setValueAtTime(.001, time);
      volume.gain.exponentialRampToValueAtTime(.075 / (i + 1), time + .015);
      volume.gain.exponentialRampToValueAtTime(.001, time + duration);
      oscillator.connect(volume).connect(audioBus);
      oscillator.start(time);
      oscillator.stop(time + duration + .01);
    }
  } catch {}
}

function syncAudio() {
  if (!audioBus) return;
  const time = audio.currentTime;
  audioBus.gain.cancelScheduledValues(time);
  audioBus.gain.setTargetAtTime(sound && !document.hidden ? (phoneSpeaking ? .18 : 1) : 0, time, .07);
}

function syncSound() {
  soundButton.setAttribute("aria-pressed", String(sound));
  soundButton.lastElementChild.textContent = sound ? "Sound on" : "Sound off";
  phoneVoice.setEnabled(sound && !document.hidden);
  syncAudio();
}


const escape = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const data = value => '<span class="data">' + escape(value) + '</span>';
const command = (text, id, className = "secondary") =>
  '<button class="' + className + '" type="button" data-action="' + id + '">' + text + '</button>';

function metrics(entries) {
  return '<dl class="metrics">' + entries.map(([name, value]) =>
    '<div class="metric"><dt>' + name + '</dt><dd>' + data(value) + '</dd></div>'
  ).join("") + '</dl>';
}

function editor(id, label, value, limit) {
  return '<form class="editor" novalidate><label for="' + id + '">' + label + '</label>' +
    '<input id="' + id + '" maxlength="' + limit + '" value="' + escape(value) + '" autocomplete="off" aria-describedby="sheet-error">' +
    '<button class="action fallback" type="submit">Run</button></form>';
}

function keyEditor() {
  return '<form class="key-editor" novalidate>' + keyFields.map(([name, label]) =>
    '<label>' + label + '<input id="key-' + name + '" name="' + name + '" inputmode="numeric" maxlength="' +
    (name === "e" ? 19 : 10) + '" autocomplete="off" value="' + escape(keyInput[name]) +
    '"></label>'
  ).join("") + '<button class="action fallback" type="submit">Assemble</button></form>';
}

function interceptEditor() {
  return '<form class="intercept-editor" novalidate>' + [["n","Public modulus n"],["e","Public exponent e"],["ciphertext","Intercepted ciphertext"]].map(([name,label])=>
    '<label for="intercept-'+name+'">'+label+'</label><input id="intercept-'+name+'" name="'+name+'" value="'+escape(interceptInput[name])+'" maxlength="'+(name==="ciphertext"?4096:19)+'" inputmode="'+(name==="ciphertext"?'text':'numeric')+'" autocomplete="off" aria-describedby="sheet-error">').join("") +
    command("Instructor B10 case","assignment-case") + (key && ciphertext ? command("Use my ciphertext","current-case") : "") + '</form>';
}

function assembleKey() {
  const values = {};
  for (const [name, label] of keyFields) {
    const raw = keyInput[name].trim();
    if (!/^\d+$/.test(raw)) throw new Error(label + " must be a whole number.");
    values[name] = BigInt(raw);
  }
  const generated = buildKey(values);
  blockSize(generated.n);
  return generated;
}

function actionLabel() {
  return {
    vault: "Initiate investigation",
    notes: "Key lab",
    key: key ? "Cipher chamber" : "Assemble",
    encrypt: ciphertext ? "To decryption" : encoded ? "Encrypt" : "Encode",
    decrypt: decrypted ? "To intercept" : "Decrypt",
    intercept: intercept ? ["Answer · find factors", "Dial · find d", "Listen · decrypt", "Close case"][clue] : "Load intercept",
    debrief: "Replay"
  }[active];
}

function updateHotspot() {
  hotspot.textContent = actionLabel();
  hotspot.hidden = false;
  hotspot.setAttribute("aria-disabled", String(working));
}

function draw() {
  const [title, ...equations] = notes[noteIndex];
  let edit = "";
  let output = "";

  if (active === "notes") {
    edit = "";
    output = '<small class="assignment-label">PART A · ASSIGNED COMPUTATIONS</small><h2>A' + (noteIndex + 1) + ' · ' + title + '</h2>' + equations.map(data).join("");
    output += '<div class="note-paging">' + command('←', 'previous-note') + command('→', 'next-note') + '</div>';
  } else if (active === "key") {
    edit = keyEditor();
    if (key) output = metrics([["n", key.n], ["φ", key.phi], ["e", key.e], ["d", key.d], ["Letters per block", blockSize(key.n)]]);
  } else if (active === "encrypt") {
    edit = editor("plaintext", "Message", message, 256);
    output = encoded ? metrics([["Blocks", encoded.groups.join(" · ")], ["M", encoded.values.join(" ")], ["Padding X", encoded.padding],
      ...(ciphertext ? [["C = Mᵉ mod n", ciphertext]] : [])]) : metrics([["Encoding", "A = 00 ⋯ Z = 25"], ["e", key.e], ["n", key.n]]);
  } else if (active === "decrypt") {
    edit = editor("ciphertext", "Ciphertext", decryptInput, 4096);
    output = decrypted ? metrics([["M = Cᵈ mod n", decrypted.blocks.join(" ")], ["Message", decrypted.message]]) : metrics([["d", key.d], ["n", key.n]]);
  } else if (active === "intercept") {
    const results = [
      [["n / e", intercept?.n + " / " + intercept?.e], ["C", intercept?.ciphertext]],
      [["Trial division", recoveredFactors?.join(" × ")]],
      [["φ", recoveredKey?.phi], ["d", recoveredKey?.d]],
      [["Message", recoveredIntercept?.message], ["Padding", "X retained if present"]]
    ];
    edit = interceptEditor();
    output = intercept ? metrics(results[clue]) : data("Load a public key and ciphertext.");
  } else if (active === "debrief") {
    output = metrics([["Public key",key ? key.n+" / "+key.e : "Not entered"],["Recovered",decrypted?.message || recoveredIntercept?.message || "Not recovered"]]) + '<div class="archive"><a href="' + worked + '">Part A · PDF</a><a href="' + readme +
      '">Part B · C++</a></div>';
  }

  controls.innerHTML = edit + command(actionLabel(), "primary", "action fallback");
  controls.hidden = ["key", "encrypt", "decrypt", "intercept"].includes(active) && !sheetOpen;
  if(["key","encrypt","decrypt","intercept"].includes(active) && !sheetOpen) output += command("Edit input","edit-input","evidence-edit");
  exhibit.innerHTML = output + (error && !sheetOpen ? '<p role="alert">' + escape(error) + '</p>' : "");
  exhibit.dataset.stamp = error ? "" : active === "notes" ? "EXAMINED" :
    active === "key" && key ? "VERIFIED" : active === "encrypt" && ciphertext ? "ENCRYPTED" :
    active === "decrypt" && decrypted ? "RECOVERED" : active === "intercept" && clue === 3 ? "DECODED" : "";
  document.querySelector("#sheet-error").textContent = sheetOpen ? error : "";
  updateHotspot();
}

function openInput() {
  if (working || sheetClosing || sheetOpen || !["key","encrypt","decrypt","intercept"].includes(active)) return;
  returnFocus = document.activeElement;
  sheetOpen = true;
  draw();
  dossierContent.append(controls);
  controls.hidden = false;
  const title = active === "key" ? "Key material" : active === "encrypt" ? "Message to encode" : active === "decrypt" ? "Ciphertext to recover" : "Intercepted public key";
  sheetSubmit.textContent = active === "key" ? "Seal the key" : active === "encrypt" ? "Encode the message" : active === "decrypt" ? "Recover the message" : "Load intercept";
  sheetSubmit.disabled = true;
  controls.querySelectorAll("button").forEach(button=>{button.disabled=true;});
  world.openSheet(title, () => {sheetSubmit.disabled = false;controls.querySelectorAll("button").forEach(button=>{button.disabled=false;});});
  syncTypewriter();
  controls.querySelector("input")?.focus({preventScroll:true});
  playSound("open");
}

function putAway(label, done) {
  if (!sheetOpen) { done?.(); return; }
  sheetClosing = true;
  controls.querySelectorAll("input,button").forEach(node => { node.disabled=true; });
  sheetSubmit.disabled = true;
  world.closeSheet(label, () => {
    sheetOpen = false;
    sheetClosing = false;
    sheetSubmit.disabled = false;
    tray.prepend(controls);
    draw();
    returnFocus?.focus?.({preventScroll:true});
    done?.();
  });
}

function reveal() {
  if (reduced.matches) return;
  animate(exhibit, {clipPath:["inset(0 100% 0 0)","inset(0 0% 0 0)"]},
    {duration:.42,ease:"easeOut"});
  const results = exhibit.querySelectorAll(".metric, .data, h2");
  if (results.length) animate(results, { opacity: [.36, 1], transform: ["translateY(5px)", "translateY(0)"] },
    { duration: .24, delay: stagger(.018), ease: "easeOut" });
}

function show(id, focus = true) {
  if (!route.includes(id)) return;
  if (!key && (id === "encrypt" || id === "decrypt")) {
    id = "key";
    history.replaceState(null, "", "#key");
  }
  factorSearch?.abort();
  active = id;
  ambience?.setScene(id);
  sheetOpen = false;
  sheetClosing = false;
  world.cancelSheet();
  sheetSubmit.disabled = false;
  tray.prepend(controls);
  working = false;
  error = "";
  stage.dataset.scene = id;
  const hints = { vault: "OPEN THE LOCKER", notes: "SELECT AN EVIDENCE CARD", key: "ENTER TWO PRIMES AND AN EXPONENT",
    encrypt: "ENCODE · ENCRYPT", decrypt: "DECRYPT · RECOVER", intercept: "FACTOR · RECONSTRUCT · REVEAL", debrief: "INVESTIGATION COMPLETE" };
  document.querySelectorAll(".route a").forEach(anchor => {
    if (anchor.hash === "#" + id) anchor.setAttribute("aria-current", "step");
    else anchor.removeAttribute("aria-current");
  });
  sceneCopy.innerHTML = '<p class="tag">' + String(route.indexOf(id) + 1).padStart(2, "0") +
    ' / 07 · ' + hints[id] + '</p><h1 tabindex="-1">' + chapters[id] + '</h1>';
  if (!reduced.matches) animate(sceneCopy, { opacity: [0,1], transform: ["translateY(12px)","translateY(0)"] }, {duration:.48,ease:"easeOut"});
  world.go(id);
  if (id === "notes") world.pulse("note", noteIndex);
  if (id === "key") world.setKey(key);
  if (id === "encrypt") world.setPackets(encoded?.values.join(" "), ciphertext);
  if (id === "decrypt") world.setPackets(decryptInput, decrypted?.message);
  if (id === "intercept" && intercept) {
    if(clue>0) setWorking(true);
    world.setSignal(clue,signalEvidence(),()=>{if(active==="intercept") setWorking(false);});
  }
  if (id === "debrief") world.pulse("close");
  draw();
  reveal();
  if (focus) sceneCopy.querySelector("h1").focus({ preventScroll: true });
}

function navigate(id) {
  if (location.hash !== "#" + id) history.pushState(null, "", "#" + id);
  show(id);
}

function setWorking(value) {
  working = value;
  controls.querySelectorAll("button, input").forEach(control => { control.disabled = value; });
  updateHotspot();
}

function transfer(onResult) {
  setWorking(true);
  playSound("transfer");
  world.pulse("transfer", 0, () => {
    onResult();
    setWorking(false);
    draw();
    reveal();
    playSound("reveal");
  });
}

function selectNote(index) {
  noteIndex = index;
  world.pulse("note", index);
  draw();
  reveal();
  playSound();
}

function replay() {
  noteIndex = 0;
  key = undefined;
  for (const [name] of keyFields) keyInput[name] = "";
  message = "";
  resetCipher();
  clue = 0;
  Object.assign(interceptInput,{n:"",e:"",ciphertext:""});
  navigate("vault");
}

function clearIntercept() {
  factorSearch?.abort();intercept=undefined;recoveredFactors=undefined;recoveredKey=undefined;recoveredIntercept=undefined;clue=0;
}

function resetCipher() {
  clearIntercept();
  encoded = undefined;
  ciphertext = "";
  decryptInput = "";
  decrypted = undefined;
}

function useObject(kind, index) {
  if (working) return;
  if (kind === "note") selectNote(index);
  else primary();
}

async function primary() {
  if (working || sheetClosing) return;
  error = "";

  if (active === "vault") {
    setWorking(true);
    playSound("vault");
    world.open(() => navigate("notes"));
  } else if (active === "notes") {
    playSound();
    navigate("key");
  } else if (active === "key") {
    if (!sheetOpen && !key) { openInput(); return; }
    if (key && !sheetOpen) {
      playSound();
      navigate("encrypt");
    } else {
      try {
        key = assembleKey();
        world.setKey(key);
        draw();
        putAway("VERIFIED", () => { world.pulse("key"); reveal(); playSound("reveal"); });
      } catch (exception) {
        error = exception.message;
        draw();
        controls.querySelector("input")?.focus();
      }
    }
  } else if (active === "encrypt") {
    if (ciphertext) {
      playSound();
      navigate("decrypt");
      return;
    }
    if (!encoded) {
      if (!sheetOpen) { openInput(); return; }
      try {
        encoded = encode(message, key);
        world.setPackets(encoded.groups.join(" · ") + "\n" + encoded.values.join(" "));
        draw();
        putAway("LOADED", () => {
          setWorking(true);
          world.pulse("encode", 0, () => {setWorking(false);draw();reveal();playSound("reveal");});
        });
      } catch (exception) {
        error = exception.message;
        draw();
        controls.querySelector("input")?.focus();
      }
      return;
    }
    const sealed = encrypt(encoded.values, key);
    world.setPackets(encoded.values.join(" "), sealed);
    transfer(() => {
      ciphertext = sealed;
      decryptInput = sealed;
      decrypted = undefined;
    });
  } else if (active === "decrypt") {
    if (decrypted) {
      playSound();
      navigate("intercept");
      return;
    }
    if (!sheetOpen) { openInput(); return; }
    try {
      const result = decrypt(decryptInput, key);
      world.setPackets(decryptInput, result.message);
      putAway("LOADED", () => transfer(() => { decrypted = result; }));
    } catch (exception) {
      error = exception.message;
      draw();
      controls.querySelector("input")?.focus();
    }
  } else if (active === "intercept") {
    if (!intercept || sheetOpen) {
      if (!sheetOpen) {openInput();return;}
      try {
        intercept=parseIntercept(interceptInput);
        recoveredFactors=undefined;recoveredKey=undefined;recoveredIntercept=undefined;clue=0;
        putAway("LOADED",()=>{world.setSignal(0,signalEvidence());draw();});
      } catch(exception) {error=exception.message;draw();}
      return;
    }
    if (clue === 3) {navigate("debrief");return;}
    const next=clue+1;
    setWorking(true);
    try {
      if(next===1) {
        const search=new AbortController(),caseBeingSolved=intercept;
        factorSearch=search;
        const factors=await recoverFactors(intercept.n,search.signal,p=>{exhibit.textContent="Trial divisors through "+p;});
        if(search.signal.aborted || active!=="intercept" || intercept!==caseBeingSolved) return;
        recoveredFactors=factors;
      } else if(next===2) recoveredKey=buildKey({p:recoveredFactors[0],q:recoveredFactors[1],e:intercept.e});
      else recoveredIntercept=decrypt(intercept.ciphertext,recoveredKey);
      world.setSignal(next,signalEvidence(),()=>{clue=next;setWorking(false);draw();reveal();playSound("reveal");});
    } catch(exception) {
      if(exception.name==="AbortError") return;
      error=exception.message;setWorking(false);draw();
    }
  } else {
    playSound();
    replay();
  }
}

function signalEvidence() {
  return {factors:recoveredFactors?.map(String)||[],e:String(intercept?.e||""),phi:String(recoveredKey?.phi||""),
    d:String(recoveredKey?.d||""),message:recoveredIntercept?.message||""};
}

document.addEventListener("click", event => {
  const control = event.target.closest("button, a");
  if (!control) return;
  if (control === soundButton) {
    sound = !sound;
    try { localStorage.setItem("rsa-sound", sound ? "on" : "off"); } catch {}
    syncSound();
    playSound();
  } else if (control.id === "close-dossier") {
    if (!working && !sheetClosing) putAway("");
  } else if (control.dataset.action === "assignment-case" || control.dataset.action === "current-case") {
    const selected=control.dataset.action === "assignment-case" ? assignmentIntercept : {n:key.n,e:key.e,ciphertext};
    Object.assign(interceptInput,{n:String(selected.n),e:String(selected.e),ciphertext:selected.ciphertext});
    draw();
  } else if (control.dataset.action === "edit-input") {
    openInput();
  } else if (control === sheetSubmit) {
    primary();
  } else if (control.dataset.file) {
    openInput();
    controls.querySelector('#key-' + control.dataset.file)?.focus({preventScroll:true});
  } else if (control.dataset.object === "drawer") {
    if(active === "notes") selectNote(noteIndex);
    else openInput();
  } else if (control.dataset.object === "typewriter") {
    if (active === "encrypt" && !encoded || active === "decrypt" && !decrypted) openInput();
    else primary();
  } else if (control.dataset.object === "phone") {
    primary();
  } else if (control === hotspot || control.dataset.action === "primary") {
    primary();
  } else if (control.dataset.action === "previous-note" || control.dataset.action === "next-note") {
    selectNote((noteIndex + (control.dataset.action === "next-note" ? 1 : notes.length - 1)) % notes.length);
  } else if (control.dataset.note !== undefined) {
    selectNote(Number(control.dataset.note));
  } else if (control.matches("a[href^='#']") && route.includes(control.hash.slice(1)) &&
    !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    navigate(control.hash.slice(1));
    playSound();
  }
});

document.addEventListener("keydown", event => {
  audioArmed=true;
  if(!audio) playSound("start");
  if (!sheetOpen) return;
  if (event.key === "Escape") {
    event.preventDefault();
    if (!sheetClosing) putAway("");
  }
  if (event.key === "Tab") {
    const items = [...veil.querySelectorAll("button,input")].filter(item=>!item.disabled && item.getClientRects().length);
    const first=items[0], last=items.at(-1);
    if (event.shiftKey && document.activeElement === first) {event.preventDefault();last?.focus();}
    else if (!event.shiftKey && document.activeElement === last) {event.preventDefault();first?.focus();}
  }
});

controls.addEventListener("input", event => {
  if (event.target.form?.classList.contains("intercept-editor")) {
    interceptInput[event.target.name]=event.target.value;
  } else if (event.target.form?.classList.contains("key-editor")) {
    const { name, value } = event.target;
    keyInput[name] = value;
    if (key) {
      key = undefined;
      resetCipher();
      world.setKey();
    }
  } else if (event.target.id === "plaintext") {
    message = event.target.value;
    resetCipher();
  } else if (event.target.id === "ciphertext") {
    decryptInput = event.target.value;
    decrypted = undefined;
    clearIntercept();
  }
  error = "";
  document.querySelector("#sheet-error").textContent="";
  exhibit.innerHTML = "";
  if (active === "encrypt" || active === "decrypt") world.setPackets();
  syncTypewriter(event.data?.slice(-1));
  updateHotspot();
});

function syncTypewriter(char) {
  if(active==="encrypt") {
    const letters=message.toUpperCase().replace(/[^A-Z]/g,"");
    if(!letters) {world.live("",char);return;}
    const preview=encode(message,key);
    world.live(preview.groups.join(" · ")+"\n"+preview.values.join(" ")+ (preview.padding?"\nPAD X × "+preview.padding:""),char);
  } else if(active==="decrypt") world.live(decryptInput,char);
}

controls.addEventListener("keydown", event => {
  if(event.key.length===1 || event.key==="Backspace") world.strike(event.key==="Backspace"?" ":event.key);
});

controls.addEventListener("submit", event => {
  event.preventDefault();
  primary();
});

window.addEventListener("popstate", () => show(route.includes(location.hash.slice(1)) ? location.hash.slice(1) : "vault"));
document.addEventListener("visibilitychange", () => {
  phoneVoice.setEnabled(sound && !document.hidden);
  syncAudio();
});
window.addEventListener("pagehide", () => phoneVoice.stop());
document.addEventListener("pointerdown", event => {
  audioArmed=true;
  if (!audio && !event.target.closest("#sound")) playSound("start");
}, { passive: true });
mountHorrorInteractions(reduced, () => playSound("laugh"));
syncSound();
show(route.includes(location.hash.slice(1)) ? location.hash.slice(1) : "vault", false);
