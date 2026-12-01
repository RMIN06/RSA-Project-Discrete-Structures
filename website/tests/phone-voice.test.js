import test from "node:test";
import assert from "node:assert/strict";
import { createPhoneVoice } from "../src/phone-voice.js";

function device() {
  const spoken = [];
  const states = [];
  let cancellations = 0;
  const local = {lang:"en-US",localService:true,name:"Device voice"};
  const synthesis = {
    getVoices:() => [{lang:"en-GB",localService:false},local],
    speak:utterance => spoken.push(utterance),
    cancel:() => {cancellations++;}
  };
  class Utterance {constructor(text) {this.text=text;}}
  const voice = createPhoneVoice({synthesis,Utterance,onState:state => states.push(state)});
  return {voice,spoken,states,local,get cancellations() {return cancellations;}};
}

test("phone reads each actual recovered message, including retained padding", () => {
  const d = device();
  d.voice.speak("SECRET");
  assert.equal(d.spoken[0].text,"SECRET");
  assert.equal(d.spoken[0].voice,d.local);
  d.spoken[0].onend();
  d.voice.speak("NUMBERTHEORYISFUNX");
  assert.equal(d.spoken[1].text,"NUMBERTHEORYISFUNX");
});

test("muting cancels active speech and prevents queued speech until unmuted", () => {
  const d = device();
  d.voice.speak("FIRST");
  d.voice.setEnabled(false);
  assert.equal(d.cancellations,1);
  assert.equal(d.states.at(-1),"idle");
  assert.equal(d.voice.speak("MUTED"),false);
  assert.equal(d.spoken.length,1);
  d.voice.setEnabled(true);
  d.voice.speak("SECOND");
  assert.equal(d.spoken[1].text,"SECOND");
  d.voice.stop();
  assert.equal(d.cancellations,2);
});

test("replacing a transmission cancels its voice and ignores stale completion", () => {
  const d = device();
  d.voice.speak("OLD");
  const lateEnd = d.spoken[0].onend;
  d.voice.speak("NEW");
  lateEnd();
  assert.equal(d.cancellations,1);
  assert.equal(d.states.at(-1),"speaking");
  d.spoken[1].onend();
  assert.equal(d.states.at(-1),"idle");
});

test("unavailable speech leaves the written transmission usable", () => {
  const states=[];
  const voice=createPhoneVoice({synthesis:null,Utterance:null,onState:s => states.push(s)});
  assert.equal(voice.speak("SECRET"),false);
  assert.deepEqual(states,["unavailable"]);
  voice.stop();
});
