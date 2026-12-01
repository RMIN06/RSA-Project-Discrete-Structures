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
  const flash=stage.querySelector(".scene-flash");
  let flashMotion;
  let entering=false;
  const lights=stage.querySelector(".keyboard-lights");
  const keys=new Map();
  [["1234567890",22,62.2,3.48],["QWERTYUIOP",19.7,65.7,3.62],["ASDFGHJKL",17,69.3,3.9],["ZXCVBNM",14.8,73,4.3],[" ",26,77,0]].forEach(([row,x,y,gap])=>{
    [...row].forEach((char,index)=>{const light=document.createElement("i");light.style.left=(x+index*gap)+"%";light.style.top=y+"%";lights.append(light);keys.set(char,light);});
  });
  const drawer=stage.querySelector(".drawer-prop");
  const drawerRig=stage.querySelector(".drawer-rig");
  const drawerFront=stage.querySelector(".drawer-front");
  const files=stage.querySelector(".drawer-files");
  let drawerMotion;
  let drawerReadyTimer;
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
  // Reserve space for paper feed, receiver lift and controls before applying zoom.
  function fitScene() {
    const w=stage.clientWidth,h=stage.clientHeight,m=16,mobile=w<700;
    const place=(element,width,ratio,cx,cy,maxScale=1.05)=>{
      const half=width*maxScale/2;
      cx=Math.max(half+m,Math.min(w-half-m,cx));
      Object.assign(element.style,{width:width+"px",height:width/ratio+"px",left:(cx-width/2)+"px",top:(cy-width/ratio/2)+"px",right:"auto",bottom:"auto"});
    };
    place(rig,Math.max(100,Math.min(w-2*m,Math.max(120,h-180)*1.5)/1.1),1.5,w*(mobile?.5:.61),h*(mobile?.49:.47),1.1);
    // The phone's empty left photographic margin is outside its visible frame.
    place(phoneRig,Math.max(100,Math.min(w-2*m,Math.max(140,h-180)*565/433)/1.18),565/433,w*(mobile?.5:.65),h*.49,1.18);
    place(drawerRig,Math.max(100,Math.min((w-2*m)/1.05,w*(mobile?.88:.51),Math.max(120,h-135)*360/378)),360/378,w*(mobile?.5:.65),h*.51);
    place(vault,Math.min(w*(mobile?.94:.62),h*(mobile?.72:.88)),1,w*(mobile?.5:.66),h*(mobile?.49:.5),1.03);
  }
  new ResizeObserver(fitScene).observe(stage);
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
    flashMotion?.kill();
    if(entering) {
      entering=false;
      flashMotion=gsap.fromTo(flash,{opacity:reduced.matches?0:1},{opacity:0,duration:duration(1.1),ease:"power2.out"});
    } else gsap.set(flash,{opacity:0});
    travel?.kill();
    scene=id;
    drawerMotion?.kill();
    clearTimeout(drawerReadyTimer);
    files.inert=false;
    stage.dataset.drawerOpen=String(id==="notes"||id==="key");
    files.replaceChildren();
    if(id==="notes"||id==="key") {
      const mainRegions=[
        "polygon(57.8% 40.5%,60% 40.1%,67.5% 39.7%,68.6% 42.5%,88.3% 41.5%,88.3% 43.5%,59% 46.2%,55% 60.8%,53% 61.4%)",
        "polygon(57% 44.4%,86.9% 42.2%,87.4% 44.8%,60.5% 47.8%,56% 60.7%,54% 61.7%)",
        "polygon(60.3% 46.6%,67.2% 45.6%,68.3% 44.2%,91% 44.2%,90% 54%,55.6% 61.7%)"
      ];
      const shapes=[
        {points:[[171,198],[175,197],[175,220],[172,218]],x:-32,y:-35,hit:[47.5,52,2,7]},
        {points:[[177,196],[181,195],[181,225],[177,222]],x:-22,y:-26,hit:[49.2,51.6,2,8]},
        {points:[[183,194],[187,193],[187,229],[183,226]],x:-12,y:-17,hit:[50.8,51,2,9]},
        {points:[[189,192],[193,191],[193,232],[189,229]],x:-2,y:-8,hit:[52.5,50.5,2,10]},
        {clip:mainRegions[0],x:-10,y:-24,hit:[58,40,29,3]},
        {clip:mainRegions[1],x:0,y:4,hit:[57,43.2,30,2.2]},
        {clip:mainRegions[2],x:10,y:32,hit:[60,46,30,2.8]}
      ];
      const selected=id==="notes"?shapes:shapes.slice(4);
      selected.forEach((shape,index)=>{
        const label=id==="notes"?"Examine evidence A"+(index+1):["PRIME p","PRIME q","EXPONENT e"][index];
        const layer=document.createElement("div");layer.className="native-file"+(shape.points?" file-spine":"");
        layer.style.setProperty("--file-x",shape.x+"px");layer.style.setProperty("--file-y",shape.y+"px");
        const art=document.createElement("img");art.src="photos/evidence-drawer.png";art.alt="";art.draggable=false;art.className="native-file-art";
        art.style.clipPath=shape.clip||"polygon("+shape.points.map(([x,y])=>(x/360*100)+"% "+(y/378*100)+"%").join(",")+")";
        art.setAttribute("aria-hidden","true");
        const target=document.createElement("button");target.type="button";target.className="native-file-target";
        if(id==="notes") target.dataset.note=String(index);else target.dataset.file=["p","q","e"][index];
        target.setAttribute("aria-label",label);target.title=label;
        let [left,top,width,height]=shape.hit;
        if(shape.points) {left=53+(left-53)*1.4;width*=1.4;}
        Object.assign(target.style,{left:left+"%",top:top+"%",width:width+"%",height:height+"%"});
        layer.append(art,target);files.append(layer);
      });
      files.inert=true;
      drawerMotion=gsap.timeline()
        .fromTo(drawerRig,{scale:.82,rotationY:-7},{scale:1.05,rotationY:0,duration:duration(.8),ease:"power3.inOut"},0)
        .fromTo(drawerFront,{y:-8,z:-8},{y:8,z:30,duration:duration(.55),ease:"power2.out"},duration(.55))
        .fromTo(files,{y:16,z:0,opacity:0},{y:0,z:0,opacity:1,duration:duration(.45)},duration(.85));
      drawerReadyTimer=setTimeout(()=>{drawerMotion?.progress(1);files.inert=false;},reduced.matches?0:1350);
    }
    stage.dataset.phoneState="idle";
    signalSlip.hidden=true;
    dialNumber.textContent="";
    gsap.set([phoneRig,receiver,dial,...waves],{clearProps:"transform,opacity"});
    stage.dataset.vaultOpening="false";
    stage.dataset.typing="false";
    gsap.set([vault,door,wheel,rig],{clearProps:"transform,opacity"});
    gsap.set(door,{clearProps:"filter"});
    gsap.set(stage.querySelector(".vault-room"),{scale:1});
    fitScene();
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
    gsap.fromTo(props,{y:12,rotationY:0,opacity:0},{y:0,rotationY:0,opacity:1,duration:duration(.7),ease:"power3.out"});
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
      typed.scrollTop=typed.scrollHeight;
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
      gsap.fromTo(evidence,{rotation:2,y:12,opacity:0},{rotation:-1,y:0,opacity:1,duration:duration(.42),ease:"power3.out"});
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
      sheetMotion.to(rig,{scale:1.08,xPercent:0,y:0,duration:duration(.65),ease:"power3.inOut"},0)
        .fromTo(veil,{opacity:0},{opacity:1,duration:duration(.4)},duration(.25))
        .fromTo(dossier,{y:8,rotationX:10,rotationZ:0,scale:.96,opacity:0},{y:0,rotationX:0,rotationZ:0,scale:1,opacity:1,duration:duration(.4)},duration(.25));
      sheetTimer=setTimeout(()=>{sheetMotion?.progress(1);ready?.();},reduced.matches?0:700);
      return;
    }
    sheetMotion.to(drawerFront,{y:10,z:35,rotationX:-2,duration:duration(.3)},0)
      .fromTo(veil,{opacity:0},{opacity:1,duration:duration(.24)},0)
      .fromTo(dossier,{y:15,rotationX:15,rotationZ:-2,scale:.9,opacity:0},{y:0,rotationX:0,rotationZ:-1,scale:1,opacity:1,duration:duration(.55),ease:"power3.out"},0);
    sheetTimer=setTimeout(()=>{sheetMotion?.progress(1);ready?.();},reduced.matches?0:600);
  }
  function closeSheet(label,done) {
    gsap.killTweensOf(dossier);
    dossierSeal.textContent=label||"";
    sheetMotion?.kill();
    const close=gsap.timeline();
    sheetMotion=close;
    if(label) close.fromTo(dossierSeal,{scale:2,rotation:-25,opacity:0},{scale:1,rotation:-10,opacity:1,duration:duration(.16)});
    close.to(dossier,{y:10,rotationX:-12,rotationZ:2,opacity:0,scale:.94,duration:duration(.32),ease:"power2.in"},label?duration(.35):0)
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
    action.to(wheel,{rotation:60,duration:duration(.8),ease:"power2.inOut"},0)
      .to(door,{rotationY:-82,x:0,filter:"brightness(.6)",duration:duration(1.65),ease:"power2.inOut"},duration(.95))
      .to(vault,{scale:1.02,xPercent:0,duration:duration(1.4),ease:"power2.inOut"},duration(2.25))
      .to(stage.querySelector(".vault-room"),{scale:1.06,duration:duration(.9),ease:"power2.in"},duration(2.2))
      .to(flash,{opacity:reduced.matches?0:1,duration:duration(.65),ease:"power2.inOut"},duration(2.45));
    timer=setTimeout(()=>{status.textContent="ACCESS GRANTED";},reduced.matches?0:1400);
    // Keep navigation cancellable even if the browser pauses its animation ticker.
    clearTimeout(sheetTimer);
    sheetTimer=setTimeout(()=>{action?.progress(1);entering=true;done();},reduced.matches?0:3200);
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
      action.to(receiver,{yPercent:-10,xPercent:1,rotationZ:-5,rotationX:5,z:15,duration:duration(.75)},0)
        .to(phoneRig,{rotationY:-3,rotationX:2,duration:duration(.65)},0);
      seconds=1.15;
    } else if(state===2) {
      const mobile=matchMedia("(max-width:650px)").matches;
      action.to(receiver,{yPercent:-12,xPercent:1,rotationZ:-6,duration:duration(.5)},0)
        .to(phoneRig,{scale:1.15,xPercent:0,yPercent:0,rotationX:3,rotationY:-2,duration:duration(.65)},0);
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
        .to(receiver,{yPercent:-14,xPercent:1,rotationZ:-7,rotationX:6,z:20,duration:duration(.65)},0)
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
    setKey(key){drawerRig.dataset.verified=String(Boolean(key));if(scene==="key") caption.textContent=key?"KEY VERIFIED · n = "+key.n:"Open the drawer";},setSignal,openSheet,closeSheet,cancelSheet};
}
