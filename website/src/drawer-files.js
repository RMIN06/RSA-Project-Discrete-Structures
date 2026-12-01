// Keep the cabinet photograph intact. Only one visible folder surface lifts.
export function mountDrawerFiles(container, cabinet, scene) {
  const definitions=[
    {points:[[209,154],[242,152],[244,160],[317,158],[317,161],[207,169]],hit:[58,40.3,29,3]},
    {points:[[207,170],[312,162],[312,165],[211,175],[203,220],[199,229]],hit:[57.5,44,29,2.8]},
    {points:[[216,180],[243,176],[247,171],[326,168],[323,201],[202,229]],hit:[61,48,28,5]}
  ];
  const notes=[0,3,5];
  let hovered=null,focused=null;
  const layers=[];
  const masks=definitions.map(({points})=>{
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 378"><rect width="360" height="378" fill="white"/><polygon points="'+points.map(p=>p.join(',')).join(' ')+'" fill="black"/></svg>';
    return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  });
  function update() {
    const active=hovered ?? focused;
    cabinet.style.maskImage=active===null?'none':masks[active];
    layers.forEach((layer,index)=>{layer.dataset.active=String(index===active);});
  }
  definitions.forEach(({points,hit},index)=>{
    const layer=document.createElement('div');layer.className='drawer-folder';layer.dataset.active='false';
    const art=document.createElement('img');art.className='drawer-folder-art';art.src='photos/evidence-drawer.png';art.alt='';art.draggable=false;art.setAttribute('aria-hidden','true');
    art.style.clipPath='polygon('+points.map(([x,y])=>(x/360*100)+'% '+(y/378*100)+'%').join(',')+')';
    const target=document.createElement('button');target.type='button';target.className='drawer-folder-target';
    const label=scene==='notes'?['Arithmetic evidence A1–A3','Theorem evidence A4–A5','RSA evidence A6–A7'][index]:['PRIME p','PRIME q','EXPONENT e'][index];
    target.setAttribute('aria-label',label);target.title=label;
    if(scene==='notes') target.dataset.note=String(notes[index]);else target.dataset.file=['p','q','e'][index];
    const [left,top,width,height]=hit;Object.assign(target.style,{left:left+'%',top:top+'%',width:width+'%',height:height+'%'});
    target.addEventListener('pointerenter',()=>{hovered=index;update();});
    target.addEventListener('pointerleave',()=>{hovered=null;update();});
    target.addEventListener('focus',()=>{focused=index;update();});
    target.addEventListener('blur',()=>{focused=null;update();});
    layer.append(art,target);container.append(layer);layers.push(layer);
  });
  update();
  return ()=>{cabinet.style.maskImage='none';container.replaceChildren();};
}
