export function playRoomTone(context, output) {
  const room=context.createGain();room.gain.value=.32;room.connect(output);
  const buffer=context.createBuffer(1,context.sampleRate*8,context.sampleRate);
  const samples=buffer.getChannelData(0);let air=0;
  for(let i=0;i<samples.length;i++) {
    air=.985*air+.015*(Math.random()*2-1);
    const edge=Math.min(1,i/2048,(samples.length-1-i)/2048);
    samples[i]=air*edge;
  }
  const noise=context.createBufferSource();noise.buffer=buffer;noise.loop=true;
  const filter=context.createBiquadFilter();filter.type="lowpass";filter.frequency.value=380;filter.Q.value=.8;
  const hiss=context.createGain();hiss.gain.value=.3;
  noise.connect(filter).connect(hiss).connect(room);noise.start();
  const breath=context.createOscillator(),depth=context.createGain();
  breath.frequency.value=.075;depth.gain.value=.09;breath.connect(depth).connect(hiss.gain);breath.start();
  const drone=context.createGain();drone.gain.value=.7;drone.connect(room);
  for(const [frequency,amplitude] of [[46.25,.055],[69.4,.028],[73.5,.014],[92.7,.01]]) {
    const tone=context.createOscillator(),level=context.createGain();tone.type="sine";
    tone.frequency.value=frequency;level.gain.value=amplitude;tone.connect(level).connect(drone);tone.start();
  }
  const distant=context.createOscillator(),distantLevel=context.createGain();
  distant.type="sine";distant.frequency.value=185;distantLevel.gain.value=.003;
  const drift=context.createOscillator(),driftDepth=context.createGain();drift.frequency.value=.043;driftDepth.gain.value=6;
  drift.connect(driftDepth).connect(distant.frequency);drift.start();distant.connect(distantLevel).connect(room);distant.start();
  return {setScene(scene) {
    const time=context.currentTime;
    filter.frequency.setTargetAtTime(scene==="intercept"?680:scene==="vault"?190:340,time,.7);
    drone.gain.setTargetAtTime(scene==="vault"?.95:scene==="debrief"?.35:.65,time,.8);
    distantLevel.gain.setTargetAtTime(scene==="intercept"?.008:.003,time,.6);
  }};
}
