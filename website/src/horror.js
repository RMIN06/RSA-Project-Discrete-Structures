import { gsap } from "gsap";

export function horrorTitle() {
  return '<span class="horror-title" aria-label="Investigation Locker">' +
    '<span class="horror-word" data-echo="Investigation" aria-hidden="true">Investigation<i></i><i></i><i></i></span>' +
    '<span class="horror-word" data-echo="Locker" aria-hidden="true">Locker<i></i><i></i></span></span>';
}

export function mountHorrorInteractions(reduced, onClick) {
  const marks = document.createElement("div");
  marks.className = "blood-impact-layer";
  marks.setAttribute("aria-hidden", "true");
  document.body.append(marks);
  const pool = Array.from({length:4}, () => {
    const mark = document.createElement("img");
    mark.src = "photos/blood.png";
    mark.alt = "";
    marks.append(mark);
    return mark;
  });
  let next = 0;
  let lastImpact = -1000;
  document.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button || button.disabled || button.getAttribute("aria-disabled") === "true") return;
    if (button.id !== "sound") onClick();
    if (performance.now() - lastImpact < 300) return;
    lastImpact = performance.now();
    const mark = pool[next++ % pool.length];
    const box = button.getBoundingClientRect();
    const x = event.detail ? event.clientX : box.left + box.width / 2;
    const y = event.detail ? event.clientY : box.top + box.height / 2;
    const size = Math.min(170, innerWidth * .32);
    mark.style.left = Math.max(0, Math.min(innerWidth - size, x - size / 2)) + "px";
    mark.style.top = Math.max(0, Math.min(innerHeight - size, y - size / 2)) + "px";
    mark.style.width = size + "px";
    gsap.killTweensOf(mark);
    if (reduced.matches) {
      gsap.fromTo(mark, {opacity:.5}, {opacity:0, duration:.65});
    } else {
      gsap.timeline().set(mark, {opacity:0, scale:.65, rotation:(next % 4) * 47})
        .to(mark, {opacity:.7, scale:1, duration:.18, ease:"power3.out"})
        .to(mark, {opacity:.24, duration:.13})
        .to(mark, {opacity:.44, duration:.18})
        .to(mark, {opacity:0, duration:1.15, ease:"power2.in"});
    }
    button.dataset.bloodPressed = "true";
    setTimeout(() => {delete button.dataset.bloodPressed;}, 550);
  }, {capture:true});
}

// A voiced ha-ha-ha made locally with Web Audio, without remote media.
export function playEvilLaugh(context, output) {
  const now = context.currentTime;
  const voice = context.createOscillator();
  voice.type = "sawtooth";
  voice.frequency.setValueAtTime(113, now);
  voice.frequency.exponentialRampToValueAtTime(67, now + 1.05);
  const mouth = context.createGain();
  mouth.gain.value = 0;
  voice.connect(mouth);
  const nodes = [];
  for (const [frequency, volume] of [[520,.11],[1050,.045],[2400,.012]]) {
    const formant = context.createBiquadFilter();
    formant.type = "bandpass";
    formant.frequency.value = frequency;
    formant.Q.value = 4;
    const level = context.createGain();
    level.gain.value = volume;
    mouth.connect(formant).connect(level).connect(output);
    nodes.push(formant, level);
  }
  for (let i = 0; i < 4; i++) {
    const time = now + i * .24;
    mouth.gain.setValueAtTime(.001, time);
    mouth.gain.exponentialRampToValueAtTime(.8 - i * .14, time + .025);
    mouth.gain.exponentialRampToValueAtTime(.001, time + .19);
  }
  voice.start(now);
  voice.stop(now + 1.1);
  voice.onended = () => {
    voice.disconnect();
    mouth.disconnect();
    nodes.forEach(node => node.disconnect());
  };
}
