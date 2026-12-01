export function playRoomTone(context, output) {
  const room = context.createGain();
  room.gain.value = .28;
  room.connect(output);

  const buffer = context.createBuffer(1, context.sampleRate * 5, context.sampleRate);
  const samples = buffer.getChannelData(0);
  let air = 0;
  for (let i = 0; i < samples.length; i++) {
    air = .92 * air + .08 * (Math.random() * 2 - 1);
    const edge = Math.min(1, i / 256, (samples.length - 1 - i) / 256);
    samples[i] = air * edge;
  }

  const radio = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const hiss = context.createGain();
  radio.buffer = buffer;
  radio.loop = true;
  filter.type = "bandpass";
  filter.frequency.value = 360;
  filter.Q.value = .66;
  hiss.gain.value = .18;
  radio.connect(filter).connect(hiss).connect(room);
  radio.start();

  const modulation = context.createOscillator();
  const depth = context.createGain();
  modulation.frequency.value = .21;
  depth.gain.value = .027;
  modulation.connect(depth).connect(hiss.gain);
  modulation.start();

  for (const [frequency, amplitude] of [[55, .054], [82.3, .025], [110.5, .013]]) {
    const tone = context.createOscillator();
    const level = context.createGain();
    tone.type = "sine";
    tone.frequency.value = frequency;
    level.gain.value = amplitude;
    tone.connect(level).connect(room);
    tone.start();
  }
}
