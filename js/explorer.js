/* FDE Path Academy - Concept Explorer engine: watch every concept work, message by message */
window.FDEX=(()=>{
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const RM=()=>!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const NS="http://www.w3.org/2000/svg";
const ICON={user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',code:'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',mem:'<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 6V3M12 6V3M16 6V3M8 21v-3M12 21v-3M16 21v-3"/>',screen:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',file:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',sheet:'<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 4v16"/>',db:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',server:'<rect x="4" y="4" width="16" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 7.5h.01M8 16.5h.01"/>',browser:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>',cloud:'<path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.5a4 4 0 0 1 0 8.5z"/>',llm:'<path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',vec:'<circle cx="6" cy="17" r="2"/><circle cx="17" cy="7" r="2"/><circle cx="17" cy="17" r="2"/><path d="M7.5 15.5L15.5 8.5M8 17h7"/>',agent:'<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V5M9.5 13h.01M14.5 13h.01M2.5 12v3M21.5 12v3"/><circle cx="12" cy="4" r="1"/>',tool:'<path d="M14.5 5.5a4 4 0 0 0-5 5L4 16l4 4 5.5-5.5a4 4 0 0 0 5-5L16 12l-4-4z"/>',queue:'<rect x="3" y="7" width="5" height="10" rx="1"/><rect x="10" y="7" width="5" height="10" rx="1"/><path d="M17 12h4M19 10l2 2-2 2"/>',git:'<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="9" r="2"/><path d="M6 8v8M18 11c0 4-6 3-11 5"/>',ci:'<path d="M4 12a8 8 0 0 1 14-5l2-2v6h-6l2.5-2.5A5 5 0 0 0 7 12M20 12a8 8 0 0 1-14 5l-2 2v-6h6l-2.5 2.5A5 5 0 0 0 17 12"/>',box:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',proxy:'<circle cx="12" cy="12" r="3"/><path d="M3 12h6M15 12h6M12 3v6M12 15v6"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',erp:'<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="8" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/><rect x="13" y="13" width="8" height="8" rx="1"/>',tms:'<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',chart:'<path d="M4 20V4M4 20h16"/><path d="M8 16v-5M12 16V8M16 16v-3"/>',cache:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',team:'<circle cx="8" cy="9" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2 20c0-3 3-5 6-5s6 2 6 5M14 15c3 0 6 1.5 6 4"/>',phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',test:'<path d="M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4A1.5 1.5 0 0 0 19 19l-5-10V3"/><path d="M7.5 15h9"/>',log:'<path d="M5 4h14v16H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',doc:'<path d="M6 3h12v18H6z"/><path d="M9 7h6M9 11h6M9 15h4"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',net:'<circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M12 7v4M12 11l-6 5M12 11l6 5"/>',cpu:'<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'};
const KIND={req:["Request","#4757ff"],res:["Response","#0f9f97"],data:["Data","#8b5cf6"],evt:["Event","#e8950c"],err:["Error","#e5484d"],self:["Working","#ff7a59"],rule:["Business rule","#c026d3"]};
const GLYPH={req:"\u2192",res:"\u2190",data:"\u25A4",evt:"\u26A1",err:"\u2715",self:"\u27F3",rule:"\u25C6"};
const kindOf=m=>m.k==="rule"?"rule":m.from===m.to?"self":(KIND[m.k]?m.k:"req");
const verdict=m=>m.k==="rule"&&m.payload&&typeof m.payload.result==="boolean"?m.payload.result:null;

/* ---------- flow data ---------- */
const LIST=[],BY={};
function norm(f){const a=f.a.split("|").map(s=>{const [k,i,...n]=s.split(":");return {k,i:ICON[i]?i:"box",n:n.join(":")};});const ix=Object.fromEntries(a.map((x,j)=>[x.k,j]));
 const s=f.s.map(([from,to,label,k,payload,why])=>({from:ix[from],to:ix[to],label,k,payload:payload??null,why:why||""}));
 s.forEach((m,j)=>{if(m.from===undefined||m.to===undefined)console.warn("FDEX: unknown actor in",f.id,j);m.k=kindOf(m);});return {id:f.id,t:f.t,actors:a,steps:s,o:f.o||null,rel:f.rel||[],c:f.c||"",m:f.m||(/^\d+\./.test(f.id)?+f.id.split(".")[0]:null),code:f.code||""};}
function add(raw){raw.forEach(f=>{const n=norm(f);if(!BY[n.id])LIST.push(n);BY[n.id]=n;});}
if(window.FDE_FLOWS)add(window.FDE_FLOWS);

/* ---------- helpers ---------- */
const el=(tag,attrs,html)=>{const e=document.createElementNS(NS,tag);for(const k in attrs||{})e.setAttribute(k,attrs[k]);if(html!=null)e.innerHTML=html;return e;};
function wrapLabel(t,max){const w=String(t).split(/\s+/),out=[];let cur="";for(const x of w){if((cur+" "+x).trim().length>max&&cur){out.push(cur);cur=x;}else cur=(cur+" "+x).trim();}if(cur)out.push(cur);if(out.length>2){out.length=2;out[1]=out[1].slice(0,max-1)+"…";}return out;}
function flat(v,pre,rows){if(v===null||v===undefined)return rows;if(Array.isArray(v)){if(v.every(x=>typeof x!=="object"))rows.push([pre||"items",v.join(", ")]);else v.forEach((x,i)=>flat(x,(pre?pre:"")+"["+i+"]",rows));}
 else if(typeof v==="object")for(const k of Object.keys(v))flat(v[k],pre?pre+"."+k:k,rows);else rows.push([pre||"content",String(v)]);return rows;}
const sumOf=m=>m.payload==null?"":typeof m.payload==="string"?m.payload:JSON.stringify(m.payload);
function auto(m,f){const a=f.actors[m.from].n,b=f.actors[m.to].n,v=verdict(m);
 if(m.k==="rule")return `<b>Business rule</b> at <b>${esc(a)}</b>: ${esc(m.label)}${v===null?"":` &rarr; <b class="${v?"t-ok":"t-no"}">${v?"YES":"NO"}</b>`}.`;
 return m.from===m.to?`<b>${esc(a)}</b> works on it: ${esc(m.label)}.`:m.k==="err"?`<b>${esc(a)}</b> &rarr; <b>${esc(b)}</b>: something goes wrong - ${esc(m.label)}.`:m.k==="res"?`<b>${esc(a)}</b> answers <b>${esc(b)}</b>: ${esc(m.label)}.`:`<b>${esc(a)}</b> sends <b>${esc(b)}</b>: ${esc(m.label)}.`;}

/* ---------- map view ---------- */
function MapView(svgHost,f,narrow){
 const n=f.actors.length,W=narrow?420:1000,H=narrow?Math.max(300,n*104+40):(n<=4?300:430);
 const pos=f.actors.map((_,i)=>narrow?{x:i%2?290:130,y:60+i*104}:{x:n===1?500:110+i*(780/(n-1)),y:n<=4?H/2:(i%2?318:112)});
 const NW=narrow?190:168,NH=74;
 const svg=el("svg",{viewBox:`0 0 ${W} ${H}`,class:"fx-map",role:"img","aria-label":"Animated map of "+f.t});
 svg.appendChild(el("defs",{},`<filter id="fxglow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="6"/></filter>`));
 const links=el("g",{class:"fx-links"}),trails=el("g",{class:"fx-trails"}),nodes=el("g",{}),top=el("g",{});svg.append(links,trails,nodes,top);
 // faint links between actors that talk
 const seen=new Set();f.steps.forEach(m=>{if(m.from===m.to)return;const k=[m.from,m.to].sort().join("-");if(seen.has(k))return;seen.add(k);const a=pos[m.from],b=pos[m.to];links.appendChild(el("line",{x1:a.x,y1:a.y,x2:b.x,y2:b.y}));});
 const nodeEls=f.actors.map((a,i)=>{const p=pos[i],g=el("g",{class:"fx-node",transform:`translate(${p.x-NW/2},${p.y-NH/2})`});
  const ls=wrapLabel(a.n,narrow?15:14);
  g.innerHTML=`<rect class="fx-halo" x="-6" y="-6" width="${NW+20}" height="${NH+20}" rx="20"/><path class="fx-side" d="M${NW-10} 0 L${NW+10} 12 L${NW+10} ${NH+12} L10 ${NH+12} L0 ${NH} L${NW} ${NH} L${NW} 10Z"/><rect class="fx-card" width="${NW}" height="${NH}" rx="14"/><g transform="translate(14,${NH/2-15}) scale(1.25)" class="fx-ico" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[a.i]}</g>`+
   ls.map((t,j)=>`<text x="56" y="${NH/2+(j-(ls.length-1)/2)*18+5}" class="fx-nlab">${esc(t)}</text>`).join("");
  nodes.appendChild(g);return g;});
 const curve=(i,j,bend)=>{const a=pos[i],b=pos[j],mx=(a.x+b.x)/2,my=(a.y+b.y)/2,dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,o=Math.min(70,L*.18)*bend;return `M${a.x},${a.y} Q${mx-dy/L*o},${my+dx/L*o} ${b.x},${b.y}`;};
 let anim=0;
 function pill(m,x,y){const lab=m.label.length>34?m.label.slice(0,33)+"…":m.label,w=Math.max(60,lab.length*8.3+44),c=KIND[m.k][1];
  const v=verdict(m),vw=v===null?0:46;
  const g=el("g",{class:"fx-pkt"+(m.k==="rule"?" rule":""),transform:`translate(${x},${y})`});g.innerHTML=`<rect x="${-w/2}" y="-15" width="${w}" height="30" rx="${m.k==="rule"?6:15}" fill="${c}"/><circle cx="${-w/2+15}" cy="0" r="9" fill="#fff" opacity=".95"/><text x="${-w/2+15}" y="4.5" text-anchor="middle" class="fx-glyph" fill="${c}">${GLYPH[m.k]||""}</text><text x="${-w/2+30}" y="5" class="fx-ptxt">${esc(lab)}</text>`+
   (v===null?"":`<g class="fx-verdict" transform="translate(${w/2+6+vw/2},0)"><rect x="${-vw/2}" y="-13" width="${vw}" height="26" rx="13" fill="${v?"#0f9f6e":"#e5484d"}"/><text y="5" text-anchor="middle" class="fx-ptxt">${v?"YES":"NO"}</text></g>`);return g;}
 function show(i,animate,speed,done){cancelAnimationFrame(anim);top.innerHTML="";
  nodeEls.forEach(g=>g.classList.remove("from","to","busy"));
  [...trails.children].forEach(t=>{const o=+t.dataset.o-1;if(o<=0)t.remove();else{t.dataset.o=o;t.setAttribute("opacity",o*.18);}});
  if(i<0){trails.innerHTML="";done&&done();return;}
  const m=f.steps[i],c=KIND[m.k][1];
  if(m.from===m.to){const g=nodeEls[m.from];g.classList.add("busy");g.style.setProperty("--fx",c);const p=pos[m.from];
   const ring=el("circle",{cx:p.x,cy:p.y,r:NW*.62,class:"fx-ring",stroke:c});top.appendChild(ring);const pk=pill(m,p.x,p.y-NH/2-26);top.appendChild(pk);
   if(!animate||RM()){done&&done();return;}const t0=performance.now(),dur=900/speed;const step=t=>{const k=Math.min(1,(t-t0)/dur);ring.setAttribute("r",NW*.5+NW*.25*k);ring.setAttribute("opacity",1-k);if(k<1)anim=requestAnimationFrame(step);else done&&done();};anim=requestAnimationFrame(step);return;}
  nodeEls[m.from].classList.add("from");nodeEls[m.from].style.setProperty("--fx",c);nodeEls[m.to].style.setProperty("--fx",c);
  const bend=m.k==="res"?-1:1,d=curve(m.from,m.to,bend);
  const tr=el("path",{d,class:"fx-trail",stroke:c,"data-o":4,opacity:.72});trails.appendChild(tr);
  const path=el("path",{d,fill:"none",stroke:"none"});top.appendChild(path);const len=path.getTotalLength();
  const pk=pill(m,pos[m.from].x,pos[m.from].y);top.appendChild(pk);
  const fin=()=>{const e=path.getPointAtLength(len);pk.setAttribute("transform",`translate(${e.x},${e.y-NH/2-22})`);nodeEls[m.to].classList.add("to");done&&done();};
  if(!animate||RM()){tr.style.strokeDashoffset=0;fin();return;}
  tr.style.strokeDasharray=len;tr.style.strokeDashoffset=len;
  const t0=performance.now(),dur=Math.min(1700,650+len*1.1)/speed;
  const step=t=>{let k=Math.min(1,(t-t0)/dur);const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;const p=path.getPointAtLength(len*e);pk.setAttribute("transform",`translate(${p.x},${p.y})`);tr.style.strokeDashoffset=len*(1-e);
   if(k<1)anim=requestAnimationFrame(step);else{tr.style.strokeDasharray="";tr.style.strokeDashoffset="";fin();}};anim=requestAnimationFrame(step);}
 svgHost.innerHTML="";svgHost.appendChild(svg);
 return {show,stop(){cancelAnimationFrame(anim);},reset(){trails.innerHTML="";show(-1);}};}

/* ---------- sequence view ---------- */
function seqSVG(f,upto){const n=f.actors.length,cw=Math.max(130,Math.min(200,900/n)),W=cw*n+40,R=46,H=96+Math.max(1,upto+1)*R+30,X=i=>20+cw*i+cw/2;
 let s=`<svg class="fx-seq" viewBox="0 0 ${W} ${H}" style="min-width:${Math.min(W,n*120)}px" role="img" aria-label="Sequence diagram"><defs>${Object.entries(KIND).map(([k,[,c]])=>`<marker id="fxa-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`).join("")}</defs>`;
 f.actors.forEach((a,i)=>{s+=`<line class="fx-life" x1="${X(i)}" y1="64" x2="${X(i)}" y2="${H-10}"/><g transform="translate(${X(i)-cw/2+8},10)"><rect class="fx-card" width="${cw-16}" height="46" rx="12"/><g transform="translate(10,11)" class="fx-ico" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICON[a.i]}</g><text x="40" y="28" class="fx-slab">${esc(a.n.length>16?a.n.slice(0,15)+"…":a.n)}</text></g>`;});
 f.steps.slice(0,upto+1).forEach((m,j)=>{const y=96+j*R,c=KIND[m.k][1],on=j===upto?" on":"",lab=m.label.length>30?m.label.slice(0,29)+"…":m.label;
  if(m.from===m.to){const x=X(m.from);s+=`<g class="fx-msg${on}" data-i="${j}"><path d="M${x},${y-8} h34 v18 h-30" fill="none" stroke="${c}" stroke-width="2.2" marker-end="url(#fxa-${m.k})"/><text x="${x+42}" y="${y+5}" class="fx-mlab" fill="${c}">${esc(lab)}${verdict(m)===null?"":verdict(m)?" \u2714 YES":" \u2716 NO"}</text></g>`;}
  else{const x1=X(m.from),x2=X(m.to);s+=`<g class="fx-msg${on}" data-i="${j}"><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${c}" stroke-width="2.2" ${m.k==="res"?'stroke-dasharray="6 5"':""} marker-end="url(#fxa-${m.k})"/><text x="${(x1+x2)/2}" y="${y-8}" text-anchor="middle" class="fx-mlab" fill="${c}">${esc(lab)}</text><text x="${Math.min(x1,x2)-6}" y="${y+4}" text-anchor="end" class="fx-num">${j+1}</text></g>`;}});
 return s+"</svg>";}

/* ---------- player ---------- */
function pickOptions(f,i){const right=f.steps[i],pool=[];const lab=m=>m.label;
 f.steps.forEach((m,j)=>{if(j!==i&&lab(m)!==lab(right))pool.push(m);});
 for(const g of LIST){if(pool.length>=8)break;if(g!==f)g.steps.slice(0,3).forEach(m=>pool.push({...m,_f:g}));}
 const later=pool.filter(m=>!m._f&&f.steps.indexOf(m)>i),other=pool.filter(m=>!later.includes(m));
 const sh=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 const opts=[right,...sh(later).slice(0,1),...sh(other)].filter((m,j,a)=>a.findIndex(x=>x.label===m.label)===j).slice(0,3);return sh(opts);}
function mount(box,f,opts={}){
 if(box._fx)box._fx.dispose();
 if(!f){box.innerHTML=`<p class="lead">No animation for this concept yet.</p>`;return null;}
 box.classList.add("fx");box.tabIndex=0;
 const biz=f.o?`<div class="fx-biz"><span class="fx-bl">Business impact</span><span><b>Before:</b> ${esc(f.o.before)}</span><span class="fx-arrow" aria-hidden="true">&rarr;</span><span><b>After:</b> ${esc(f.o.after)}</span>${f.o.kpi?`<span class="fx-kpi">${esc(f.o.kpi)}</span>`:""}</div>`:"";
 box.innerHTML=biz+`<div class="fx-top"><div class="fx-tabs" role="tablist"><button role="tab" data-fx="v-map" class="on" aria-selected="true">Map</button><button role="tab" data-fx="v-seq" aria-selected="false">Sequence</button></div>
  <label class="fx-exam"><input type="checkbox" data-fx="exam"> Exam mode</label>${window.FDEV&&FDEV.ok?'<button class="fx-voice" data-fx="voice" aria-pressed="false" title="Read each step aloud"></button>':""}<span class="fx-score" hidden></span></div>
 <div class="fx-stage"><div class="fx-mapbox"></div><div class="fx-seqbox" hidden></div></div>
 <div class="fx-say" aria-live="polite"><span class="fx-badge">Ready</span><span class="fx-txt">Press <b>Play</b> to watch <b>${esc(f.t)}</b> work, one message at a time.</span></div>
 <div class="fx-q" hidden></div>
 <div class="fx-ctl"><button data-fx="first" aria-label="Restart">&#8676;</button><button data-fx="prev" aria-label="Previous step">&lsaquo; Back</button><button class="pri" data-fx="play">&#9654; Play</button><button data-fx="next" aria-label="Next step">Step &rsaquo;</button><button data-fx="last" aria-label="Show all steps">&#8677;</button>
  <select data-fx="speed" aria-label="Speed"><option value="0.5">0.5x</option><option value="1" selected>1x</option><option value="1.5">1.5x</option><option value="2">2x</option></select><span class="fx-pos">0 / ${f.steps.length}</span></div>
 <div class="fx-dots" role="group" aria-label="Steps">${f.steps.map((m,j)=>`<button class="fx-dot k-${m.k}" data-fx="dot" data-j="${j}" style="--c:${KIND[m.k][1]}" aria-label="Step ${j+1}: ${esc(m.label)}" title="${j+1}. ${esc(m.label)}"><span>${j+1}</span></button>`).join("")}</div>
 <div class="fx-low"><div class="fx-logw"><h4>Message log</h4><ol class="fx-log"></ol></div><div class="fx-insw"><h4>Inspector</h4><div class="fx-ins"><p class="fx-empty">Play or click a message in the log to inspect it field by field.</p></div></div></div>
 <div class="fx-legend">${Object.entries(KIND).map(([,[n,c]])=>`<span><i style="background:${c}"></i>${n}</span>`).join("")}<span class="fx-keys">Keys: Space play &middot; &larr; &rarr; step</span></div>`;
 const $=s=>box.querySelector(s),mapbox=$(".fx-mapbox");let narrow=box.clientWidth<560;let map=MapView(mapbox,f,narrow);
 let i=-1,sel=-1,timer=null,playing=false,view="map",exam=false,score=0,asked=0,waiting=false,alive=true,say=Promise.resolve(true);
 const vb=box.querySelector('[data-fx="voice"]'),vDraw=()=>{if(vb){vb.innerHTML=FDEV.on?"&#128266; Voice on":"&#128264; Voice";vb.setAttribute("aria-pressed",FDEV.on);vb.classList.toggle("on",FDEV.on);}};const vOff=window.FDEV?FDEV.onChange(vDraw):()=>{};vDraw();
 const talk=t=>{say=window.FDEV?FDEV.speak(t):Promise.resolve(false);};const N=f.steps.length;
 const speed=()=>+$('[data-fx="speed"]').value||1;
 function renderLog(){$(".fx-log").innerHTML=f.steps.slice(0,i+1).map((m,j)=>`<li class="${j===sel?"on":""}" data-i="${j}" tabindex="0"><span class="fx-k" style="background:${KIND[m.k][1]}"></span><span class="fx-lr">${esc(f.actors[m.from].n)} ${m.from===m.to?"&#8635;":"&rarr; "+esc(f.actors[m.to].n)}</span><span class="fx-ll">${esc(m.label)}</span></li>`).join("")||'<li class="fx-empty">Messages appear here as they are sent.</li>';
  const on=$(".fx-log li.on");if(on&&on.scrollIntoView){const L=$(".fx-log");L.scrollTop=on.offsetTop-L.offsetTop-L.clientHeight/2;}}
 function renderIns(){const m=f.steps[sel];if(!m){$(".fx-ins").innerHTML='<p class="fx-empty">Play or click a message in the log to inspect it field by field.</p>';return;}
  const rows=flat(m.payload,"",[]);
  $(".fx-ins").innerHTML=`<p class="fx-ih"><span class="fx-chip" style="background:${KIND[m.k][1]}">${KIND[m.k][0]}</span> #${sel+1} &middot; ${esc(f.actors[m.from].n)} ${m.from===m.to?"(inside)":"&rarr; "+esc(f.actors[m.to].n)}</p><p class="fx-it">${esc(m.label)}</p>`+
   (rows.length?`<table class="fx-tbl"><tbody>${rows.map(([k,v])=>`<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table>`:`<p class="fx-empty">No body - the message itself is the signal.</p>`)+
   `<p class="fx-why">${m.why?esc(m.why):auto(m,f)}</p>`;}
 function caption(){const m=f.steps[i];$(".fx-pos").textContent=`${i+1} / ${N}`;box.querySelectorAll(".fx-dot").forEach((d,j)=>{d.classList.toggle("done",j<i);d.classList.toggle("cur",j===i);});
  if(!m){$(".fx-badge").textContent="Ready";$(".fx-badge").style.background="";$(".fx-txt").innerHTML=`Press <b>Play</b> to watch <b>${esc(f.t)}</b> work, one message at a time.`;return;}
  $(".fx-badge").textContent=`Step ${i+1}`;$(".fx-badge").style.background=KIND[m.k][1];$(".fx-txt").innerHTML=(m.why?`${auto(m,f)} <span class="fx-whyc">${esc(m.why)}</span>`:auto(m,f));
  if(i===N-1&&f.o)$(".fx-txt").innerHTML+=` <span class="fx-endbiz"><b>Result:</b> ${esc(f.o.after)}${f.o.kpi?" ("+esc(f.o.kpi)+")":""}.</span>`;
  talk(`Step ${i+1}. `+$(".fx-txt").innerHTML);}
 function renderSeq(){if(view!=="seq")return;$(".fx-seqbox").innerHTML=seqSVG(f,Math.max(i,0)===i?i:-1);const on=$(".fx-seqbox .fx-msg.on");if(on){const b=$(".fx-seqbox");const y=(+on.querySelector("text,line,path").getAttribute("y")||+on.querySelector("line,path").getAttribute("y1")||0);}}
 function go(j,animate,cb){j=Math.max(-1,Math.min(N-1,j));i=j;sel=j;caption();renderLog();renderIns();renderSeq();
  if(view==="map")map.show(i,animate,speed(),cb);else cb&&setTimeout(cb,500/speed());
  if(i===N-1&&opts.onDone)opts.onDone();}
 function stop(){playing=false;clearTimeout(timer);$('[data-fx="play"]').innerHTML="&#9654; Play";if(window.FDEV)FDEV.stop();}
 function ask(j,then){const q=$(".fx-q"),o=pickOptions(f,j),prev=f.steps[j-1];waiting=true;
  q.hidden=false;q.innerHTML=`<p><b>Exam:</b> ${prev?`After &ldquo;${esc(prev.label)}&rdquo;, what happens next?`:"What happens first?"}</p><div class="fx-opts">${o.map((m,k)=>`<button data-fx="ans" data-k="${k}">${esc(m.label)}${m._f?"":` <small>${esc(f.actors[m.from].n)}${m.from===m.to?"":" &rarr; "+esc(f.actors[m.to].n)}</small>`}</button>`).join("")}</div>`;
  q._o=o;q._then=()=>{q.hidden=true;waiting=false;then();};q._j=j;talk(q.querySelector("p").innerHTML+" Choose one: "+o.map(m=>m.label).join(". Or, "));}
 function answer(k){const q=$(".fx-q"),ok=q._o[k]===f.steps[q._j];asked++;if(ok)score++;
  [...q.querySelectorAll('[data-fx="ans"]')].forEach((b,x)=>{b.disabled=true;if(q._o[x]===f.steps[q._j])b.classList.add("ok");else if(x===k)b.classList.add("no");});
  $(".fx-score").hidden=false;$(".fx-score").textContent=`Score ${score}/${asked}`;
  setTimeout(()=>{q._then();},ok?650:1300);}
 function next(animate){if(i>=N-1)return false;const j=i+1;if(exam&&!waiting){ask(j,()=>go(j,animate,afterStep));return true;}go(j,animate,afterStep);return true;}
 function afterStep(){if(!alive)return;if(i===N-1){if(playing)stop();if(exam&&asked&&opts.onExam){opts.onExam(score,asked);}if(exam&&asked)$(".fx-txt").innerHTML+=` <b class="fx-fin">Exam finished: ${score}/${asked}.</b>`;return;}
  if(playing&&!waiting){const go_=()=>{if(playing&&alive)timer=setTimeout(()=>{if(playing)next(true);},window.FDEV&&FDEV.on?250:(exam?300:1100)/speed());};say.then(go_);}}
 function play(){if(playing){stop();return;}if(i>=N-1){map.reset();go(-1,false);score=0;asked=0;$(".fx-score").hidden=true;}playing=true;$('[data-fx="play"]').innerHTML="&#10074;&#10074; Pause";if(!next(true))stop();}
 box.onclick=e=>{const b=e.target.closest("[data-fx],.fx-log li[data-i],.fx-msg");if(!b)return;
  if(b.matches(".fx-log li[data-i]")){sel=+b.dataset.i;renderLog();renderIns();return;}
  if(b.matches(".fx-msg")){sel=+b.dataset.i;renderLog();renderIns();return;}
  const k=b.dataset.fx;if(k==="ans")return answer(+b.dataset.k);if(k==="exam"||k==="speed")return;
  if(k==="dot"){if(waiting)return;stop();const j=+b.dataset.j;map.reset();for(let x=0;x<j;x++)map.show(x,false,1);go(j,true);return;}
  if(k==="voice"){FDEV.set(!FDEV.on);if(FDEV.on&&i>=0)talk(`Step ${i+1}. `+$(".fx-txt").innerHTML);return;}
  if(k==="v-map"||k==="v-seq"){view=k==="v-map"?"map":"seq";box.querySelectorAll(".fx-tabs button").forEach(x=>{const on=x===b;x.classList.toggle("on",on);x.setAttribute("aria-selected",on);});$(".fx-mapbox").hidden=view!=="map";$(".fx-seqbox").hidden=view!=="seq";if(view==="map"){map.reset();for(let j=0;j<=i;j++)map.show(j,false,1);}renderSeq();return;}
  if(waiting)return;
  if(k==="play")return play();stop();
  if(k==="next")next(true);if(k==="prev"){go(i-1,false);}if(k==="first"){map.reset();go(-1,false);score=0;asked=0;$(".fx-score").hidden=true;}if(k==="last"){map.reset();for(let j=0;j<N;j++)map.show(j,false,1);go(N-1,false);}};
 box.querySelector('[data-fx="exam"]').onchange=e=>{exam=e.target.checked;stop();map.reset();go(-1,false);score=0;asked=0;$(".fx-score").hidden=true;$(".fx-q").hidden=true;waiting=false;};
 box.onkeydown=e=>{if(e.target.closest("select,input"))return;if(e.key===" "){e.preventDefault();if(!waiting)play();}else if(e.key==="ArrowRight"){e.preventDefault();if(!waiting){stop();next(true);}}else if(e.key==="ArrowLeft"){e.preventDefault();if(!waiting){stop();go(i-1,false);}}else if(e.key==="Escape"){stop();}};
 const ro=new ResizeObserver(()=>{const nn=box.clientWidth<560;if(nn!==narrow){narrow=nn;map.stop();map=MapView(mapbox,f,narrow);for(let j=0;j<=i;j++)map.show(j,false,1);}});ro.observe(box);
 const ctl={dispose(){alive=false;stop();map.stop();ro.disconnect();vOff();},play,go};box._fx=ctl;renderLog();
 if(opts.autoplay)setTimeout(play,400);return ctl;}
return {mount,get:id=>BY[id],list:LIST,add,KIND,ICON};})();
