import { gsap } from "gsap";

export function createPhotoWorld(stage, reduced, onType) {
  const images=[...stage.querySelectorAll(".scene-photo")];
  const props=stage.querySelector("#object-stage");
  const machine=stage.querySelector(".typewriter-prop");
  const rig=stage.querySelector(".writer-rig");
  const vault=stage.querySelector("#vault-set");
  const door=stage.querySelector(".vault-door");
  const wheel=stage.querySelector(".vault-wheel");
  const status=stage.querySelector(".vault-status");
  const lights=stage.querySelector(".keyboard-lights");
  const keys=new Map();
  [["1234567890",22,62.2,3.48],["QWERTYUIOP",19.7,65.7,3.62],["ASDFGHJKL",17,69.3,3.9],["ZXCVBNM",14.8,73,4.3],[" ",26,77,0]].forEach(([row,x,y,gap])=>{
    [...row].forEach((char,index)=>{const light=document.createElement("i");light.style.left=(x+index*gap)+"%";light.style.top=y+"%";lights.append(light);keys.set(char,light);});
  });
  const drawer=stage.querySelector(".drawer-prop");
  const phone=stage.querySelector(".phone-prop");
  const phoneRig=stage.querySelector(".phone-rig");
  const receiver=stage.querySelector(".phone-receiver");
  const dial=stage.querySelector(".phone-dial");
  const dialNumber=stage.querySelector(".dial-number");
  const signalSlip=stage.querySelector(".signal-slip");
  const signalLabel=stage.querySelector("#signal-label");
  const signalLines=stage.querySelector("#signal-lines");
  const signalStamp=stage.querySelector("#signal-stamp");
  const waves=stage.querySelectorAll(".phone-waves i");
  const paper=stage.querySelector("#typing-paper");
  const typed=stage.querySelector("#typed-lines");
  const stamp=stage.querySelector("#paper-stamp");
  const caption=stage.querySelector("#object-caption");
  const hotspot=document.querySelector("#hotspot");
  const veil=stage.querySelector("#dossier-veil");
  const dossier=veil.querySelector(".dossier");
  const dossierSeal=stage.querySelector("#dossier-seal");
  let scene="vault";
  let travel;
  let action;
  let timer;
  let typing;
  let sheetTimer;
  let sheetMotion;
  let input="";
  let output="";
  const duration=value=>reduced.matches?0:value;
  const views={
    vault:{image:"locker",x:56,y:50,zoom:1.06},
    notes:{image:"desk",x:50,y:61,zoom:1.1},
    key:{image:"desk",x:23,y:68,zoom:1.16},
    encrypt:{image:"desk",x:47,y:64,zoom:1.08},
    decrypt:{image:"desk",x:47,y:64,zoom:1.08},
    intercept:{image:"desk",x:9,y:71,zoom:1.1},
    debrief:{image:"locker",x:16,y:50,zoom:1.2}
  };

  function cancelAction() {
    action?.kill();
    clearTimeout(timer);
    clearInterval(typing);
    stage.dataset.operating="false";
  }
  function go(id) {
    cancelAction();
    travel?.kill();
    scene=id;
    stage.dataset.phoneState="idle";
    signalSlip.hidden=true;
    dialNumber.textContent="";
    gsap.set([phoneRig,receiver,dial,...waves],{clearProps:"transform,opacity"});
    stage.dataset.vaultOpening="false";
    stage.dataset.typing="false";
    gsap.set([vault,door,wheel,rig],{clearProps:"transform,opacity"});
    gsap.set(door,{clearProps:"filter"});
    status.textContent="SEALED / AWAITING CLEARANCE";
    const view=views[id];
    const photo=images.find(image=>image.dataset.photo===view.image);
    for(const image of images) image.style.objectPosition=view.x+"% "+view.y+"%";
    travel=gsap.timeline();
    travel.to(images.filter(image=>image!==photo),{opacity:0,duration:duration(.4)},0)
      .to(photo,{opacity:1,duration:duration(.55)},0)
      .fromTo(photo,{scale:view.zoom+.08},{scale:view.zoom,duration:duration(1.15),ease:"power3.out"},0);
    stage.dataset.objectScene=id;
    paper.hidden=true;
    stamp.textContent="";
    caption.textContent={key:"Open the drawer",encrypt:"Load the typewriter",decrypt:"Recover the transcript",intercept:"Pick up the intercept"}[id]||"";
    hotspot.style.left=(id==="vault"?68:id==="notes"?76:64)+"%";
    hotspot.style.top=(id==="vault"?65:id==="notes"?58:64)+"%";
    hotspot.style.transform="translate(-50%,-50%)";
    gsap.fromTo(props,{y:40,rotationY:6,opacity:0},{y:0,rotationY:0,opacity:1,duration:duration(.7),ease:"power3.out"});
  }
  function animatePaper(text,label,done) {
    cancelAction();
    paper.hidden=false;
    typed.textContent="";
    stamp.textContent="";
    stage.dataset.operating="true";
    action=gsap.timeline({defaults:{ease:"power2.out"}});
    action.fromTo(paper,{y:15,rotation:0,opacity:0},{y:-55,rotation:0,opacity:1,duration:duration(.38)},0)
      .fromTo(machine,{rotationY:-3},{rotationY:0,duration:duration(.38)},0)
      .to(machine,{x:-3,y:1,duration:duration(.045),repeat:reduced.matches?0:15,yoyo:true,ease:"none"},duration(.2))
      .fromTo(stage.querySelector(".key-impact"),{opacity:0},{opacity:.65,repeat:reduced.matches?0:9,yoyo:true,duration:duration(.055)},duration(.25));
    const total=Math.min(text.length,100);
    let letters=0;
    if(!reduced.matches) {
      typing=setInterval(()=>{
        letters=Math.min(total,letters+Math.max(1,Math.ceil(total/20)));
        typed.textContent=text.slice(0,letters);
        strike(text[Math.max(0,letters-1)]);
        onType?.();
        gsap.to(paper,{y:-55-Math.min(35,letters/2),duration:.1,overwrite:"auto"});
        if(letters===total) clearInterval(typing);
      },45);
    }
    timer=setTimeout(()=>{
      clearInterval(typing);
      typed.textContent=text;
      if(label) {
        stamp.textContent=label;
        gsap.fromTo(stamp,{scale:1.8,rotation:-22,opacity:0},{scale:1,rotation:-9,opacity:1,duration:duration(.18)});
      }
      stage.dataset.operating="false";
      done?.();
    },reduced.matches?0:1250);
  }
  function pulse(kind,index=0,done=()=>{}) {
    if(kind==="transfer") animatePaper(input+"\n"+output,scene==="decrypt"?"RECOVERED":"ENCRYPTED",done);
    else if(kind==="encode") animatePaper(input,"ENCODED",done);
    else {
      const evidence=document.querySelector("#exhibit");
      gsap.fromTo(evidence,{rotation:4,y:35,opacity:0},{rotation:-1,y:0,opacity:1,duration:duration(.42),ease:"power3.out"});
      done();
    }
  }
  function openSheet(label, ready) {
    clearTimeout(sheetTimer);
    sheetMotion?.kill();
    veil.hidden=false;
    dossierSeal.textContent="";
    gsap.killTweensOf(dossier);
    const atWriter=scene==="encrypt"||scene==="decrypt";
    stage.dataset.typing=String(atWriter);
    stage.querySelector("#dossier-title").textContent=label;
    sheetMotion=gsap.timeline();
    if(atWriter) {
      sheetMotion.to(rig,{scale:matchMedia("(max-width:650px)").matches?1.08:1.12,xPercent:matchMedia("(max-width:650px)").matches?0:-10,y:-5,duration:duration(.65),ease:"power3.inOut"},0)
        .fromTo(veil,{opacity:0},{opacity:1,duration:duration(.4)},duration(.25))
        .fromTo(dossier,{y:65,rotationX:18,rotationZ:0,scale:.96,opacity:0},{y:0,rotationX:0,rotationZ:0,scale:1,opacity:1,duration:duration(.4)},duration(.25));
      sheetTimer=setTimeout(()=>{sheetMotion?.progress(1);ready?.();},reduced.matches?0:700);
      return;
    }
    sheetMotion.to(drawer,{y:20,z:65,rotationX:-4,duration:duration(.3)},0)
      .fromTo(veil,{opacity:0},{opacity:1,duration:duration(.24)},0)
      .fromTo(dossier,{y:160,rotationX:32,rotationZ:-8,scale:.83},{y:0,rotationX:0,rotationZ:-1,scale:1,duration:duration(.55),ease:"back.out(1.05)"},0);
    sheetTimer=setTimeout(()=>{sheetMotion?.progress(1);ready?.();},reduced.matches?0:600);
  }
  function closeSheet(label,done) {
    gsap.killTweensOf(dossier);
    dossierSeal.textContent=label||"";
    sheetMotion?.kill();
    const close=gsap.timeline();
    sheetMotion=close;
    if(label) close.fromTo(dossierSeal,{scale:2,rotation:-25,opacity:0},{scale:1,rotation:-10,opacity:1,duration:duration(.16)});
    close.to(dossier,{y:180,rotationX:-28,rotationZ:9,opacity:0,scale:.9,duration:duration(.32),ease:"power2.in"},label?duration(.35):0)
      .to(veil,{opacity:0,duration:duration(.25)},"<")
      .to(drawer,{y:0,z:0,rotationX:0,duration:duration(.3)},"<");
    sheetTimer=setTimeout(()=>{
      veil.hidden=true;
      stage.dataset.typing="false";
      gsap.to(rig,{scale:1,xPercent:0,y:0,duration:duration(.45),overwrite:true});
      gsap.set(dossier,{opacity:1});
      done?.();
    },reduced.matches?0:label?750:360);
  }
  function cancelSheet() {
    clearTimeout(sheetTimer);
    sheetMotion?.kill();
    gsap.killTweensOf(dossier);
    gsap.killTweensOf(veil);
    veil.hidden=true;
    stage.dataset.typing="false";
    gsap.killTweensOf(rig);
    gsap.set(rig,{clearProps:"transform"});
    gsap.set(drawer,{y:0,z:0,rotationX:0});
  }
  function strike(char) {
    const light=keys.get(String(char).toUpperCase());
    if(light) gsap.fromTo(light,{opacity:1,scale:1.3},{opacity:0,scale:1,duration:duration(.3),overwrite:true});
    if(!reduced.matches) gsap.fromTo(machine,{y:1},{y:0,duration:.09,overwrite:"auto"});
  }
  function live(text,char) {
    if(scene!=="encrypt"&&scene!=="decrypt") return;
    paper.hidden=false;
    stamp.textContent="";
    typed.textContent=text||"▌";
    typed.scrollTop=typed.scrollHeight;
    gsap.to(paper,{y:-Math.min(65,12+Math.ceil(text.length/22)*10),opacity:1,duration:duration(.15),overwrite:"auto"});
    if(char) {strike(char);onType?.();}
  }
  function open(done) {
    cancelAction();
    stage.dataset.vaultOpening="true";
    status.textContent="DISENGAGING LOCKING BOLTS";
    action=gsap.timeline();
    action.to(wheel,{rotation:110,duration:duration(.75),ease:"power2.inOut"},0)
      .to(door,{x:-3,duration:duration(.06),repeat:reduced.matches?0:5,yoyo:true},duration(.5))
      .to(door,{rotationY: -108,x:0,filter:"brightness(.4)",duration:duration(1.65),ease:"power2.inOut"},duration(.85))
      .to(vault,{scale:1.65,xPercent:-18,duration:duration(1.4),ease:"power2.inOut"},duration(2.25))
      .to(vault,{opacity:0,duration:duration(.35)},duration(3.5));
    timer=setTimeout(()=>{status.textContent="ACCESS GRANTED";},reduced.matches?0:1400);
    // Keep navigation cancellable even if the browser pauses its animation ticker.
    clearTimeout(sheetTimer);
    sheetTimer=setTimeout(()=>{action?.progress(1);done();},reduced.matches?0:3900);
  }

  function setSignal(state,evidence,done) {
    cancelAction();
    const states=["ringing","factors","dialing","listening"];
    stage.dataset.phoneState=states[state];
    phone.setAttribute("aria-label",["Answer the photographed telephone","Dial the telephone to find d","Listen to the recovered message","Close the intercept case"][state]);
    signalStamp.textContent="";
    dialNumber.textContent="";
    if(state===0) {
      signalSlip.hidden=true;
      onType?.("ring");
      if(!reduced.matches) action=gsap.timeline({repeat:-1,repeatDelay:1.5})
        .to(receiver,{rotationZ:-2,y:-4,duration:.07,repeat:7,yoyo:true,ease:"sine.inOut"})
        .to(receiver,{rotationZ:0,y:0,duration:.12});
      return;
    }
    signalSlip.hidden=false;
    stage.dataset.operating="true";
    signalLabel.textContent=["","01 / FACTOR TRACE","02 / PRIVATE EXPONENT","03 / RECOVERED TRANSMISSION"][state];
    signalLines.textContent=state===1?"TRACING…":state===2?"DIAL  "+evidence.e:"LISTENING…";
    action=gsap.timeline({defaults:{ease:"power3.inOut"}});
    action.fromTo(signalSlip,{y:35,rotationX:35,opacity:0},{y:0,rotationX:0,opacity:1,duration:duration(.45)},0);
    let seconds;
    if(state===1) {
      onType?.("open");
      action.to(receiver,{yPercent:-22,xPercent:3,rotationZ:-10,rotationX:14,z:70,duration:duration(.75)},0)
        .to(phoneRig,{rotationY:-6,rotationX:3,duration:duration(.65)},0);
      seconds=1.15;
    } else if(state===2) {
      const mobile=matchMedia("(max-width:650px)").matches;
      action.to(receiver,{yPercent:-30,xPercent:6,rotationZ:-14,duration:duration(.5)},0)
        .to(phoneRig,{scale:mobile?1.35:1.48,xPercent:mobile?-9:-18,yPercent:mobile?-5:4,rotationX:8,rotationY:-5,duration:duration(.65)},0);
      let position=.7;
      for(const digit of evidence.e) {
        const number=Number(digit)||10;
        action.call(()=>{dialNumber.textContent=digit;onType?.("dial");},[],duration(position))
          .to(dial,{rotation:-(number*24+30),duration:duration(.23),ease:"power2.in"},duration(position))
          .to(dial,{rotation:0,duration:duration(.42),ease:"power1.out"},duration(position+.25));
        position+=.76;
      }
      seconds=position+.25;
    } else {
      onType?.("transfer");
      action.to(phoneRig,{scale:1,xPercent:0,yPercent:0,rotationX:0,rotationY:0,duration:duration(.7)},0)
        .to(receiver,{yPercent:-35,xPercent:8,rotationZ:-17,rotationX:20,z:110,duration:duration(.65)},0)
        .fromTo(waves,{scaleY:.15,opacity:0},{scaleY:1,opacity:1,stagger:.07,repeat:reduced.matches?0:5,yoyo:true,duration:duration(.16)},duration(.4));
      let count=0;
      if(!reduced.matches) typing=setInterval(()=>{
        signalLines.textContent=evidence.message.slice(0,++count);
        if(count>=evidence.message.length) clearInterval(typing);
      },85);
      seconds=2.1;
    }
    timer=setTimeout(()=>{
      clearInterval(typing);
      action?.progress(1);
      signalLines.textContent=state===1?"p  "+evidence.factors[0]+"\nq  "+evidence.factors[1]:
        state===2?"φ  "+evidence.phi+"\n"+evidence.e+"⁻¹ mod φ\nd  "+evidence.d:evidence.message;
      dialNumber.textContent=state===2?"d":"";
      signalStamp.textContent=state===1?"FACTORED":state===2?"KEY FOUND":"DECODED";
      gsap.fromTo(signalStamp,{scale:1.8,rotation:-20,opacity:0},{scale:1,rotation:-8,opacity:1,duration:duration(.2)});
      stage.dataset.operating="false";
      stage.dataset.phoneState=state===2?"key-found":state===3?"recovered":"factors";
      done?.();
    },reduced.matches?0:seconds*1000);
  }
  return {go,pulse,open,live,strike,setPackets(a,b){input=a||"";output=b||"";},
    setKey(){},setSignal,openSheet,closeSheet,cancelSheet};
}
