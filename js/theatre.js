/* FDE Path Academy - 3D Code Theatre: watch every line, condition and variable as an animated 3D scene */
window.FDE3D=(()=>{
const THREE_URL="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
let loading=null;
function loadThree(){if(window.THREE)return Promise.resolve();if(!loading)loading=new Promise((res,rej)=>{const s=document.createElement("script");s.src=THREE_URL;s.onload=res;s.onerror=()=>{loading=null;rej(new Error("The 3D engine could not load."));};document.head.appendChild(s);});return loading;}
function hasWebGL(){try{const c=document.createElement("canvas");return !!(window.WebGLRenderingContext&&(c.getContext("webgl2")||c.getContext("webgl")));}catch{return false;}}
const RM=()=>!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const C={slab:0x1b2150,slabDone:0x26306e,cur:0x3b4bff,mint:0x19c98f,red:0xff5b5b,loop:0xb38bff,skip:0xff9f43,call:0x4fc3ff,text:"#e6e8ff",kw:"#a7b4ff",str:"#9be3b0",num:"#ffcf8a",com:"#8a90b0"};
const KW=new Set("False None True and as assert break class continue def del elif else except finally for from global if import in is lambda not or pass raise return try while with yield print len range int float str bool type input round".split(" "));

/* ---------- understanding the trace ---------- */
function analyse(code,steps){
 const lines=code.split("\n"),txt=l=>(lines[l-1]||"").trim(),ind=l=>((lines[l-1]||"").match(/^\s*/)[0].length);
 const kind=l=>{const t=txt(l);if(/^(if|elif)\b/.test(t))return "if";if(/^else\b/.test(t))return "else";if(/^while\b/.test(t))return "while";if(/^for\b/.test(t))return "for";if(/^def\b/.test(t))return "def";if(/^return\b/.test(t))return "return";if(/^print\s*\(/.test(t))return "print";if(/^(break|continue|pass)\b/.test(t))return t.split(/\W/)[0];if(/^[\w.\[\]'", ()]+\s*(\+|-|\*|\/|\/\/|%|\*\*)?=(?!=)/.test(t))return "assign";return "expr";};
 const blankBetween=(a,b)=>{for(let l=a+1;l<b;l++){const t=txt(l);if(t&&!t.startsWith("#"))return false;}return true;};
 const condText=l=>txt(l).replace(/^(if|elif|while)\s+/,"").replace(/:\s*(#.*)?$/,"");
 return steps.map((s,i)=>{const n=steps[i+1],k=s.e==="return"?"ret":s.e==="exception"?"exc":kind(s.l),a={k,cond:null,jump:null,changes:[],out:""};
  if(n){if(n.d===s.d&&n.f===s.f){const seq=n.l>s.l&&blankBetween(s.l,n.l);a.jump=seq?null:(n.l<=s.l?"loop":"skip");}else a.jump=n.d>s.d?"call":"return";
   if((k==="if"||k==="while"||k==="for")&&s.e==="line"&&n.d===s.d&&n.f===s.f)a.cond=n.l>s.l&&ind(n.l)>ind(s.l);
   if(n.d===s.d&&n.f===s.f)for(const key of Object.keys(n.v))if(s.v[key]!==n.v[key])a.changes.push([key,s.v[key],n.v[key]]);
   a.out=n.o>s.o?"":"";}
  a.ct=k==="if"||k==="while"?condText(s.l):"";a.text=txt(s.l);return a;});}
function narrate(i,steps,info,outText){const s=steps[i],a=info[i],n=steps[i+1],fmtV=v=>v==null?"nothing":v;
 const ch=a.changes.map(([k,o,v])=>o===undefined?`<b>${esc(k)}</b> is created = <code>${esc(v)}</code>`:`<b>${esc(k)}</b> changes <code>${esc(o)}</code> &rarr; <code>${esc(v)}</code>`).join(", ");
 const printed=n&&n.o>s.o?outText.slice(s.o,n.o).replace(/\n$/,""):"";
 switch(a.k){
  case "ret":return `<b>${esc(s.f)}()</b> finishes and hands back <code>${esc(fmtV(s.r))}</code> to the line that called it. Its box of local variables closes.`;
  case "exc":return `An error happens on line ${s.l}. Python stops here unless something catches it.`;
  case "if":return a.cond===null?`Checks <code>${esc(a.ct)}</code>.`:`Checks <code>${esc(a.ct)}</code> &rarr; it is <b class="${a.cond?"t-ok":"t-no"}">${a.cond?"True":"False"}</b>, so Python ${a.cond?"goes <b>inside</b> this block":"<b>skips</b> this block and moves on"}.`;
  case "else":return `None of the conditions above were True, so the <b>else</b> block runs.`;
  case "while":return a.cond===null?`Checks the loop condition <code>${esc(a.ct)}</code>.`:`Loop check <code>${esc(a.ct)}</code> &rarr; <b class="${a.cond?"t-ok":"t-no"}">${a.cond?"True":"False"}</b>: ${a.cond?"go round the loop (again)":"the loop <b>ends</b>"}.`;
  case "for":{if(a.cond===false)return `No items left, so the <b>for</b> loop ends.`;const nv=a.changes.map(([k,,v])=>`<b>${esc(k)}</b> = <code>${esc(v)}</code>`).join(", ");return `The <b>for</b> loop takes the next item: ${nv||"next value"}.`;}
  case "def":return `Defines the function <b>${esc((a.text.match(/^def\s+(\w+)/)||[])[1]||"")}()</b>. Its body does not run yet - only when it is called.`;
  case "print":return printed?`Prints <code>${esc(printed)}</code> to the output screen.`:`Runs the print.`;
  case "return":return `Calculates the value to return${a.changes.length?": "+ch:""}.`;
  case "break":return `<b>break</b>: jumps straight out of the loop.`;
  case "continue":return `<b>continue</b>: skips the rest of this round and goes back to the loop check.`;
  case "assign":return ch?`Runs the assignment: ${ch}.`:(a.jump==="call"?`Calls a function to work out the value - watch the new platform.`:`Runs the assignment.`);
  default:return a.jump==="call"?`Calls <b>${esc(n.f)}()</b> - a new platform for its variables opens.`:(printed?`Prints <code>${esc(printed)}</code>.`:ch?`Runs the line: ${ch}.`:`Runs this line.`);}}

/* ---------- drawing helpers ---------- */
function canvasTex(w,h,draw){const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");draw(x,w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=4;t.minFilter=THREE.LinearFilter;return t;}
function drawCode(x,text,w,h,num){x.clearRect(0,0,w,h);x.font=`${Math.round(h*.5)}px "JetBrains Mono",ui-monospace,monospace`;x.textBaseline="middle";let px=18;
 x.fillStyle="#5a618f";x.fillText(String(num).padStart(2," "),6,h/2);px=Math.round(h*1.15);
 const re=/(#[^\n]*)|((?:[rbfRBF]{1,2})?(?:"[^"\n]*"|'[^'\n]*'))|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/g;let m;
 while((m=re.exec(text))){const t=m[0];x.fillStyle=m[1]?C.com:m[2]?C.str:m[3]?C.num:m[4]&&KW.has(m[4])?C.kw:C.text;x.fillText(t,px,h/2);px+=x.measureText(t).width;if(px>w)break;}}
function labelSprite(text,color,scale){const h=96,mx=document.createElement("canvas").getContext("2d");mx.font='bold 46px Sora,Inter,sans-serif';const w=Math.max(200,Math.ceil(mx.measureText(text).width)+70),tex=canvasTex(w,h,(x)=>{x.fillStyle=color;x.beginPath();const r=40;x.moveTo(r,8);x.arcTo(w-8,8,w-8,h-8,r);x.arcTo(w-8,h-8,8,h-8,r);x.arcTo(8,h-8,8,8,r);x.arcTo(8,8,w-8,8,r);x.fill();x.fillStyle="#06111f";x.font='bold 46px Sora,Inter,sans-serif';x.textAlign="center";x.textBaseline="middle";x.fillText(text,w/2,h/2+2);});
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));s.scale.set(scale*w/h,scale,1);s.renderOrder=10;return s;}

/* ---------- the 3D stage ---------- */
function Stage(host,data,onStep){
 const {code,steps}=data,outText=data.out||"",lines=code.split("\n"),info=analyse(code,steps);
 const W=()=>host.clientWidth,H=()=>host.clientHeight;
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(W(),H());host.appendChild(renderer.domElement);
 const scene=new THREE.Scene();scene.fog=new THREE.Fog(0x0b0e22,30,70);
 const camera=new THREE.PerspectiveCamera(45,W()/H(),.1,300);
 scene.add(new THREE.AmbientLight(0xffffff,.55));const sun=new THREE.DirectionalLight(0xffffff,.85);sun.position.set(6,12,10);scene.add(sun);
 const glow=new THREE.PointLight(C.mint,1.4,9);scene.add(glow);
 const LH=1.15,rows=lines.length,topY=rows*LH/2;const lineY=l=>topY-(l-1)*LH;
 const indentOf=l=>((lines[l-1]||"").match(/^\s*/)[0].length);
 const grid=new THREE.GridHelper(90,45,0x2a3170,0x161a40);grid.position.y=lineY(rows)-1.6;scene.add(grid);
 // code tower
 const slabs=[];let maxX=0;
 lines.forEach((t,j)=>{const l=j+1,tt=t.trim();if(!tt){slabs.push(null);return;}
  const w=Math.min(16,2.2+tt.length*.28),x0=indentOf(l)*.32,geo=new THREE.BoxGeometry(w,.78,.6),mat=new THREE.MeshStandardMaterial({color:C.slab,roughness:.55,metalness:.2,emissive:0x000000});
  const m=new THREE.Mesh(geo,mat);m.position.set(x0+w/2,lineY(l),0);scene.add(m);
  const ph=Math.round(.78*110),pw=Math.min(2048,Math.round(w*110)),tex=canvasTex(pw,ph,(x,cw,ch)=>drawCode(x,t.slice(indentOf(l)),cw,ch,l));
  const face=new THREE.Mesh(new THREE.PlaneGeometry(w-.1,.7),new THREE.MeshBasicMaterial({map:tex,transparent:true}));face.position.set(0,0,.31);m.add(face);
  slabs.push({m,mat,x0,w,base:m.position.clone(),seen:false});maxX=Math.max(maxX,x0+w);});
 const runner=new THREE.Mesh(new THREE.SphereGeometry(.3,32,16),new THREE.MeshStandardMaterial({color:C.mint,emissive:C.mint,emissiveIntensity:.9}));scene.add(runner);
 const slotOf=l=>{const s=slabs[l-1];return new THREE.Vector3(s?s.x0-.55:-.55,lineY(l),.35);};
 runner.position.copy(slotOf(steps[0].l));
 // arcs
 const arcs=new THREE.Group();scene.add(arcs);
 function addArc(a,b,type){const p0=slotOf(a),p2=slotOf(b),dy=Math.abs(p0.y-p2.y);const ctrl=new THREE.Vector3(Math.min(p0.x,p2.x)-1.2-dy*.35,(p0.y+p2.y)/2,.35+dy*.25);
  const curve=new THREE.QuadraticBezierCurve3(p0,ctrl,p2);const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,40,.045,8,false),new THREE.MeshBasicMaterial({color:C[type]||C.loop,transparent:true,opacity:.9}));
  arcs.add(mesh);while(arcs.children.length>24){const o=arcs.children[0];arcs.remove(o);o.geometry.dispose();o.material.dispose();}
  arcs.children.forEach((o,k)=>o.material.opacity=.25+.65*(k+1)/arcs.children.length);return curve;}
 // condition gate
 const gate=new THREE.Mesh(new THREE.OctahedronGeometry(.42),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0x000000,roughness:.3}));gate.visible=false;scene.add(gate);let gateLbl=null;
 // memory platforms (one per active frame)
 const memX=maxX+3,frames={};const memGroup=new THREE.Group();scene.add(memGroup);
 function platform(d,name){const g=new THREE.Group();const p=new THREE.Mesh(new THREE.BoxGeometry(9.2,.25,3.4),new THREE.MeshStandardMaterial({color:d===1?0x18306a:0x123d4a,transparent:true,opacity:.92}));p.position.set(4.5,-.15,0);g.add(p);
  const lbl=labelSprite(d===1?"Main program":name+"()",d===1?"#aab3ff":"#7ee8c0",.6);lbl.position.set(1.6,-.1,2.45);g.add(lbl);
  g.position.set(memX+(d-1)*1.2,topY-1.2-(d-1)*3.6,-(d-1)*1.5);g.rotation.y=-.38;g.userData={cubes:{},order:[],d,name,born:performance.now()};memGroup.add(g);return g;}
 function varTex(name,val,flash){return canvasTex(384,224,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,flash?"#19c98f":"#2b3aa8");gr.addColorStop(1,flash?"#0f7d5a":"#1a237a");x.fillStyle=gr;x.fillRect(0,0,w,h);
  x.fillStyle="#c9ceff";x.font='600 34px Inter,sans-serif';x.textBaseline="top";x.fillText(name,18,16);x.fillStyle="#ffffff";let v=String(val);let fs=58;x.font=`700 ${fs}px "JetBrains Mono",monospace`;while(x.measureText(v).width>w-30&&fs>22){fs-=4;x.font=`700 ${fs}px "JetBrains Mono",monospace`;}
  if(x.measureText(v).width>w-30){while(x.measureText(v+"...").width>w-30&&v.length>1)v=v.slice(0,-1);v+="...";}x.textBaseline="middle";x.fillText(v,18,h*.62);});}
 function setVars(g,vars,changed){const U=g.userData;
  for(const k of Object.keys(U.cubes))if(!(k in vars)){const c=U.cubes[k];g.remove(c);c.geometry.dispose();delete U.cubes[k];U.order=U.order.filter(x=>x!==k);}
  for(const [k,v] of Object.entries(vars)){let c=U.cubes[k];const isNew=!c,isChg=changed.has(k);
   if(!c){const side=new THREE.MeshStandardMaterial({color:0x2b3aa8,roughness:.5});const front=new THREE.MeshStandardMaterial({roughness:.4,metalness:.1});c=new THREE.Mesh(new THREE.BoxGeometry(2.7,1.6,.7),[side,side,side,side,front,side]);U.cubes[k]=c;U.order.push(k);g.add(c);c.userData={val:null,anim:0,front};}
   const idx=U.order.indexOf(k),col=idx%3,row=Math.floor(idx/3);c.userData.target=new THREE.Vector3(1.5+col*3,.9+row*1.75,.6-row*.5);
   if(c.userData.val!==v||isChg){const fm=c.userData.front;if(fm.map)fm.map.dispose();fm.map=varTex(k,v,isChg||isNew);fm.needsUpdate=true;c.userData.val=v;if(isChg||isNew)c.userData.anim=1;}
   if(isNew){c.position.copy(c.userData.target);c.position.y+=4;}}}
 // output screen
 const scrW=Math.max(8,maxX),screen=new THREE.Mesh(new THREE.PlaneGeometry(scrW,2.4),new THREE.MeshBasicMaterial({transparent:true}));screen.position.set(scrW/2,topY+2.6,-1);scene.add(screen);
 function setScreen(text){if(screen.material.map)screen.material.map.dispose();const ls=(text||"").split("\n").filter((x,i,a)=>!(i===a.length-1&&x==="")).slice(-4);
  screen.material.map=canvasTex(1024,300,(x,w,h)=>{x.fillStyle="rgba(7,9,22,.92)";x.fillRect(0,0,w,h);x.strokeStyle="#19c98f";x.lineWidth=6;x.strokeRect(3,3,w-6,h-6);x.fillStyle="#7ee8c0";x.font='600 30px Inter,sans-serif';x.textBaseline="top";x.fillText("Output",22,16);
   x.fillStyle="#cfe8d6";x.font='34px "JetBrains Mono",monospace';(ls.length?ls:["(nothing printed yet)"]).forEach((t,i)=>x.fillText(t.slice(0,52),22,64+i*56));});screen.material.needsUpdate=true;}
 setScreen("");
 // camera orbit
 const sTop=topY+4,sBot=lineY(rows)-.6,tall=sTop-sBot>17,midY=(sTop+sBot)/2,spanX=memX+10;
 const fitDist=()=>{const vf=Math.tan(22.5*Math.PI/180),hf=vf*(W()/H());return Math.max(14,Math.min(60,Math.max((tall?17:sTop-sBot)/2/vf,spanX/2/hf)*1.12));};
 let yaw=-.22,pitch=.16,dist=fitDist(),cx=new THREE.Vector3(spanX/2-.5,midY,0),camTarget=cx.clone(),drag=null;
 const el=renderer.domElement;el.style.touchAction="none";
 el.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId);});
 el.addEventListener("pointermove",e=>{if(!drag)return;yaw-=(e.clientX-drag.x)*.006;pitch=Math.max(-.2,Math.min(1.2,pitch+(e.clientY-drag.y)*.004));drag={x:e.clientX,y:e.clientY};});
 el.addEventListener("pointerup",()=>drag=null);el.addEventListener("pointercancel",()=>drag=null);
 const wheel=e=>{e.preventDefault();dist=Math.max(7,Math.min(60,dist*(1+Math.sign(e.deltaY)*.08)));};el.addEventListener("wheel",wheel,{passive:false});
 const ro=new ResizeObserver(()=>{renderer.setSize(W(),H());camera.aspect=W()/H();camera.updateProjectionMatrix();});ro.observe(host);
 // state + animation
 let cur=-1,move=null,raf=0,last=performance.now();const reduce=RM();
 function show(i){i=Math.max(0,Math.min(steps.length-1,i));const prev=cur;cur=i;const s=steps[i],a=info[i];
  slabs.forEach((sl,j)=>{if(!sl)return;const on=j+1===s.l;if(on)sl.seen=true;sl.mat.color.setHex(on?C.cur:sl.seen?C.slabDone:C.slab);sl.mat.emissive.setHex(on?0x1a2a9a:0x000000);sl.target=on?.55:0;});
  // runner path
  const to=slotOf(s.l);
  if(prev>=0&&i===prev+1){const pa=info[prev],ps=steps[prev];let curve=null;
   if(pa.jump&&pa.jump!=="call"&&pa.jump!=="return"){const type=pa.jump==="loop"?"loop":(pa.cond===false?"red":"skip");curve=addArc(ps.l,s.l,type);}
   else if(pa.jump==="call"||pa.jump==="return")curve=addArc(ps.l,s.l,"call");
   move=reduce?null:{curve,from:runner.position.clone(),to,t:0};if(reduce)runner.position.copy(to);}
  else{move=null;runner.position.copy(to);}
  // condition gate
  if(gateLbl){scene.remove(gateLbl);gateLbl.material.map.dispose();gateLbl.material.dispose();gateLbl=null;}
  if((a.k==="if"||a.k==="while"||a.k==="for")&&a.cond!==null&&s.e==="line"){const sl=slabs[s.l-1];gate.visible=true;gate.position.set(sl.x0+sl.w+1,lineY(s.l),.4);
   const col=a.cond?C.mint:C.red;gate.material.color.setHex(col);gate.material.emissive.setHex(col);gate.material.emissiveIntensity=.5;
   gateLbl=labelSprite(a.k==="for"?(a.cond?"Next item":"Done"):(a.cond?"True":"False"),a.cond?"#19c98f":"#ff6b6b",.62);gateLbl.position.set(gate.position.x+1.9,gate.position.y+.05,.6);scene.add(gateLbl);}
  else gate.visible=false;
  // memory: rebuild frames up to this step
  const mem={},names={};for(let k=0;k<=i;k++){const t=steps[k];mem[t.d]=t.v;names[t.d]=t.f;for(const d of Object.keys(mem))if(+d>t.d)delete mem[d];}
  const changed=new Set(i>0&&steps[i-1].d===s.d?info[i-1].changes.map(c=>c[0]):[]);
  for(const d of Object.keys(frames))if(!(d in mem)){memGroup.remove(frames[d]);frames[d].traverse(o=>{if(o.geometry)o.geometry.dispose();});delete frames[d];}
  for(const [d,vars] of Object.entries(mem)){if(!frames[d])frames[d]=platform(+d,names[d]);setVars(frames[d],vars,+d===s.d?changed:new Set());}
  setScreen(outText.slice(0,s.o));
  camTarget.set(spanX/2-.5,tall?Math.max(sBot+8,Math.min(sTop-8,lineY(s.l))):midY,0);
  onStep&&onStep(i,narrate(i,steps,info,outText),s,a);}
 function frame(now){raf=requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;
  if(move){move.t=Math.min(1,move.t+dt*2.4);const e=move.t<.5?2*move.t*move.t:1-Math.pow(-2*move.t+2,2)/2;if(move.curve)runner.position.copy(move.curve.getPoint(e));else runner.position.lerpVectors(move.from,move.to,e);if(move.t>=1)move=null;}
  glow.position.copy(runner.position);glow.position.z+=1;
  slabs.forEach(sl=>{if(!sl)return;const z=sl.target||0;sl.m.position.z+=(z-sl.m.position.z)*Math.min(1,dt*10);});
  if(gate.visible&&!reduce)gate.rotation.y+=dt*2.2;
  Object.values(frames).forEach(g=>{const age=(now-g.userData.born)/400;g.scale.setScalar(Math.min(1,.4+age*.6));
   g.children.forEach(c=>{if(!c.userData||!c.userData.target)return;c.position.lerp(c.userData.target,Math.min(1,dt*8));if(c.userData.anim>0){c.userData.anim=Math.max(0,c.userData.anim-dt*1.6);const k=reduce?0:Math.sin(c.userData.anim*Math.PI)*.25;c.scale.set(1+k,1+k,1+k);c.userData.front.emissive.setHex(c.userData.anim>.05?0x0f5a42:0);}});});
  cx.lerp(camTarget,Math.min(1,dt*3));const cp=new THREE.Vector3(cx.x+Math.sin(yaw)*Math.cos(pitch)*dist,cx.y+Math.sin(pitch)*dist,cx.z+Math.cos(yaw)*Math.cos(pitch)*dist);
  camera.position.lerp(cp,Math.min(1,dt*6));camera.lookAt(cx);renderer.render(scene,camera);}
 raf=requestAnimationFrame(frame);
 return {show,count:steps.length,get index(){return cur;},
  reset(){yaw=-.22;pitch=.16;dist=fitDist();},
  dispose(){cancelAnimationFrame(raf);ro.disconnect();el.removeEventListener("wheel",wheel);scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){[].concat(o.material).forEach(m=>{if(m.map)m.map.dispose();m.dispose();});}});renderer.dispose();el.remove();}};}

/* ---------- player UI ---------- */
function playerHTML(){return `<div class="th-stage"><p class="th-load">Building the 3D scene&hellip;</p></div>
 <div class="th-say" aria-live="polite"><span class="th-line"></span><span class="th-text">Press Play to watch your code run.</span></div>
 <div class="th-ctl"><button data-th="first" aria-label="First step">&laquo;</button><button data-th="prev" aria-label="Previous step">&lsaquo; Back</button><button class="pri" data-th="play">Play</button><button data-th="next" aria-label="Next step">Next &rsaquo;</button><button data-th="last" aria-label="Last step">&raquo;</button>
 <select data-th="speed" aria-label="Speed"><option value="0.5">0.5x</option><option value="1" selected>1x</option><option value="2">2x</option></select><button data-th="view">Reset view</button><span class="th-pos"></span></div>
 <input class="th-range" type="range" min="0" value="0" aria-label="Step">
 <div class="th-legend"><span><i style="background:#3b4bff"></i>Line running now</span><span><i style="background:#19c98f"></i>Runner / True</span><span><i style="background:#ff5b5b"></i>False / skipped</span><span><i style="background:#b38bff"></i>Loop back</span><span><i style="background:#4fc3ff"></i>Function call</span><span><i style="background:linear-gradient(#2b3aa8,#1a237a)"></i>Variable</span></div>
 <p class="th-tip">Drag to rotate &middot; scroll to zoom</p>`;}
async function mount(box,data){box.innerHTML=playerHTML();box.classList.add("th");const stageEl=box.querySelector(".th-stage");
 if(box._stage){box._stage.dispose();box._stage=null;}
 if(!hasWebGL()){stageEl.innerHTML=`<p class="th-load">3D needs WebGL, which this browser has switched off. Use the Visualize panel instead.</p>`;return null;}
 try{await loadThree();}catch(e){stageEl.innerHTML=`<p class="th-load">${esc(e.message)} Check your connection and try again.</p>`;return null;}
 if(!data.steps||!data.steps.length){stageEl.innerHTML=`<p class="th-load">${esc(data.err||"Nothing to show - add some code first.")}</p>`;return null;}
 stageEl.innerHTML="";let timer=null,say=Promise.resolve(true);const $=s=>box.querySelector(s);
 const stage=Stage(stageEl,data,(i,html,s)=>{$(".th-text").innerHTML=html;say=window.FDEV?FDEV.speak((s.e==="return"?"":"Line "+s.l+". ")+html):Promise.resolve(false);$(".th-line").textContent=s.e==="return"?`${s.f}() returns`:`Line ${s.l}`;$(".th-pos").textContent=`Step ${i+1} of ${data.steps.length}`;const r=$(".th-range");r.max=data.steps.length-1;r.value=i;});
 box._stage=stage;stage.show(data.start||0);
 const stop=()=>{clearTimeout(timer);timer=null;$('[data-th="play"]').textContent="Play";if(window.FDEV)FDEV.stop();};
 const play=()=>{if(timer){stop();return;}if(stage.index>=stage.count-1)stage.show(0);$('[data-th="play"]').textContent="Pause";
  const wait=()=>Math.round((window.FDEV&&FDEV.on?250:1400)/(+$('[data-th="speed"]').value||1));
  const tick=()=>{if(!timer)return;if(!box.isConnected){stop();stage.dispose();return;}if(stage.index>=stage.count-1){stop();return;}stage.show(stage.index+1);say.then(()=>{if(timer)timer=setTimeout(tick,wait());});};
  timer=setTimeout(()=>{},0);say.then(()=>{if(timer)timer=setTimeout(tick,wait());});};
 box.onclick=e=>{const b=e.target.closest("[data-th]");if(!b||b.tagName==="SELECT")return;const k=b.dataset.th;
  if(k==="play")return play();stop();if(k==="next")stage.show(stage.index+1);if(k==="prev")stage.show(stage.index-1);if(k==="first")stage.show(0);if(k==="last")stage.show(stage.count-1);if(k==="view")stage.reset();};
 $(".th-range").oninput=e=>{stop();stage.show(+e.target.value);};
 box.onkeydown=e=>{if(e.target.tagName==="INPUT"&&e.target.type!=="range")return;if(e.key==="ArrowRight"){stop();stage.show(stage.index+1);}if(e.key==="ArrowLeft"){stop();stage.show(stage.index-1);}};
 box._stop=stop;return stage;}
function openModal(data){const m=document.createElement("div");m.className="th-modal";m.setAttribute("role","dialog");m.setAttribute("aria-label","3D Code Theatre");
 m.innerHTML=`<div class="th-modal-in"><div class="th-head"><b>3D Code Theatre</b><span class="sp"></span><button class="th-x" aria-label="Close 3D view">Close</button></div><div class="th-box" tabindex="-1"></div></div>`;document.body.appendChild(m);document.body.style.overflow="hidden";
 const box=m.querySelector(".th-box");const close=()=>{if(box._stop)box._stop();if(box._stage)box._stage.dispose();m.remove();document.body.style.overflow="";document.removeEventListener("keydown",onKey);};
 const onKey=e=>{if(e.key==="Escape")close();};document.addEventListener("keydown",onKey);m.querySelector(".th-x").onclick=close;m.addEventListener("click",e=>{if(e.target===m)close();});
 mount(box,data);box.focus();return close;}
return {mount,openModal,analyse,narrate};})();
