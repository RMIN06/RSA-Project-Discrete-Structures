// Read the recovered text with a device voice; no recorded/default message.
export function createPhoneVoice({
  synthesis = globalThis.speechSynthesis,
  Utterance = globalThis.SpeechSynthesisUtterance,
  onState = () => {}
} = {}) {
  let enabled = true;
  let current;

  function stop() {
    if (!current) return;
    current.onstart = null;
    current.onend = null;
    current.onerror = null;
    current = undefined;
    synthesis.cancel();
    onState("idle");
  }

  function speak(message) {
    stop();
    if (!enabled || !message) return false;
    if (!synthesis || !Utterance) {
      onState("unavailable");
      return false;
    }
    const utterance = new Utterance(message);
    const voices = synthesis.getVoices();
    const english = voices.filter(voice => /^en(?:-|$)/i.test(voice.lang));
    const voice = english.find(voice => voice.localService) || english[0];
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || "en-US";
    utterance.rate = .88;
    utterance.pitch = .8;
    utterance.volume = 1;
    current = utterance;
    const finish = state => {
      if (current !== utterance) return;
      current = undefined;
      onState(state);
    };
    utterance.onstart = () => {
      if (current === utterance) onState("speaking");
    };
    utterance.onend = () => finish("idle");
    utterance.onerror = () => finish("unavailable");
    onState("speaking");
    try {
      synthesis.speak(utterance);
      return true;
    } catch {
      finish("unavailable");
      return false;
    }
  }

  return {speak, stop, setEnabled(value) {
    enabled = value;
    if (!enabled) stop();
  }};
}
