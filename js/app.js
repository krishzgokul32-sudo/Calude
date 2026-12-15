/* FDE Path Academy - app */
{
const {COURSE,TRACKS,ATLAS,ATL,L11,PLACEMENT}=window.FDE_DATA;const SN=window.FDE_DATA.SN||{};


const LESSONS = [];
COURSE.forEach((m,mi)=>m.l.forEach((t,li)=>LESSONS.push({id:(mi+1)+"."+(li+1), m:mi, t, mt:m.t})));
const BUILT = {"1.1": L11};
const OUTLINE = COURSE.map((m,i)=>(i+1)+". "+m.t+": "+m.l.join("; ")).join("\n");

/* ---------- helpers ---------- */
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const esc = s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = s=>esc(s).replace(/`([^`]+)`/g,"<code>$1</code>").replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/\*([^*\s][^*]*)\*/g,"<em>$1</em>");
const dstr = d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today = ()=>dstr(new Date());
const key = id=>id.replace(".","-");
const ICON = {
 done:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="8" r="7" fill="currentColor" stroke="none"/><path d="M4.8 8.2l2.1 2.1 4.3-4.4" stroke="var(--bg)"/></svg>',
 open:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="8" r="6"/></svg>',
 locked:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="7" width="9" height="7" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2"/></svg>'
};
const TICK = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2.5 6.2l2.3 2.3 4.7-4.8"/></svg>';
const KW = new Set("False None True and as assert break class continue def del elif else except finally for from global if import in is lambda not or pass raise return try while with yield print len range int float str bool type input round".split(" "));
function hl(src){let o="",m;const re=/(#[^\n]*)|((?:[rbfRBF]{1,2})?(?:"[^"\n]*"|'[^'\n]*'))|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_]\w*)|([\s\S])/g;
 while((m=re.exec(src))){const t=esc(m[0]);if(m[1])o+=`<i class="c">${t}</i>`;else if(m[2])o+=`<i class="s">${t}</i>`;else if(m[3])o+=`<i class="n">${t}</i>`;else if(m[4]&&KW.has(m[4]))o+=`<i class="k">${t}</i>`;else o+=t;}return o;}
function md(s){return String(s||"").split("```").map((p,i)=>i%2?`<pre><code>${esc(p.replace(/^[a-z]*\n/,""))}</code></pre>`:p.trim().split(/\n{2,}/).filter(Boolean).map(x=>`<p>${fmt(x).replace(/\n/g,"<br>")}</p>`).join("")).join("");}
function toast(t){const e=$("#toast");e.textContent=t;e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,3800);}
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),ms))]);
async function copy(text){try{await navigator.clipboard.writeText(text);toast("Copied");}catch{toast("Copy was blocked here - select the text and copy it manually");}}

/* ---------- progress state ---------- */
function loadLocal(){try{return JSON.parse(localStorage.getItem("fde.progress")||"null")}catch{return null}}
let P = loadLocal() || {v:1, ts:0, lessons:{}, days:[]};
const GEN = {};
let DB=null, dbLive=false, saveT=null, writing=Promise.resolve();
function LS(id){const k=key(id);const s=P.lessons[k]||(P.lessons[k]={});s.quiz=s.quiz||{best:0};s.debug=s.debug||{};s.iq=s.iq||{};s.assign=s.assign||{};s.code=s.code||{};return s;}
function save(){P.ts=Date.now();try{localStorage.setItem("fde.progress",JSON.stringify(P))}catch{}
 if(dbLive){clearTimeout(saveT);saveT=setTimeout(()=>{const snap=JSON.parse(JSON.stringify(P));writing=writing.then(()=>DB.doc("progress").set(snap)).then(()=>setSync("Synced to your account",true)).catch(()=>setSync("Saved on this device"));},1200);}}
function markDay(){const t=today();if(!P.days.includes(t)){P.days.push(t);P.days=P.days.slice(-400);}}
function streak(){const s=new Set(P.days);const d=new Date();if(!s.has(dstr(d)))d.setDate(d.getDate()-1);let n=0;while(s.has(dstr(d))){n++;d.setDate(d.getDate()-1);}return n;}
const isDone = id=>!!(P.lessons[key(id)]&&P.lessons[key(id)].done);
const unlocked = i=>i===0||isDone(LESSONS[i-1].id);
const idx = id=>LESSONS.findIndex(x=>x.id===id);
function setSync(t,ok){const e=$("#sync");e.textContent=t;e.classList.toggle("ok",!!ok);}
function setPy(t,ok){const e=$("#pystat");e.textContent=t;e.classList.toggle("ok",!!ok);}
function header(){const d=doneCount();$("#mini").innerHTML=ring(Math.round(d/LESSONS.length*100))+`<span>${d}/${LESSONS.length} lessons</span>`;const s=streak();const e=$("#streak");e.textContent=s?`${s}-day streak`:"Start your streak";e.classList.toggle("ok",s>0);const xp=$("#xp");if(xp)xp.textContent=`${+P.xp||0} XP`;}

/* ---------- capabilities ---------- */
const hasClaude = !!(window.claude && window.claude.use);
let SAMPLE, DICT=null, micBtn=null;
const sampleP = hasClaude ? claude.use("sample").catch(()=>null) : Promise.resolve(null);
sampleP.then(s=>{SAMPLE=s;if(cur&&curL)refreshGate();});
if(hasClaude) claude.use("dictation").then(d=>{if(!d)return;DICT=d;
 d.onFinal(({text})=>{const ta=micBtn&&micBtn.closest(".card")?.querySelector("textarea.ans");if(ta){ta.value=(ta.value+" "+text).trim()+" ";ta.dispatchEvent(new Event("input",{bubbles:true}));}});
 d.onState(({state})=>{if(!micBtn)return;const on=state==="listening";micBtn.classList.toggle("on",on);micBtn.textContent=on?"Stop":"Speak answer";if(!on)micBtn=null;});
 $$(".mic").forEach(b=>b.hidden=false);}).catch(()=>{});
async function askAI(input,tier){const s=await getAI();if(!s)throw {code:"none"};return s.json(input,tier);}
function aiErr(e){if(e&&e.code==="signin")return "Sign in to use the AI tutor.";if(e&&e.code==="none")return AUTHMODE&&!USER?"Sign in to use the AI tutor.":"The AI tutor isn't switched on for this site. Use \"Copy my work for review\" at the top and paste it into your chat with Claude.";if(e&&e.code==="rate_limited")return "The mentor is busy right now - wait a minute and try again.";if(e&&e.code==="not_granted")return "AI access was declined, so reviews are off. Use \"Copy my work for review\" and paste it into chat instead.";return "The mentor couldn't answer this time. Try again.";}

/* ---------- Python runner (Pyodide in a worker) ---------- */
const PYURL="https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js";
const RUNNER=$("#runner").textContent;
const PY={w:null,ready:false,mode:"worker",q:new Map(),n:0,boot:null,main:null};
function bootWorker(){return new Promise((res,rej)=>{
 const src=`importScripts("${PYURL}");let py,runner="";const ready=loadPyodide().then(p=>{py=p;postMessage({t:"ready"})}).catch(e=>postMessage({t:"fail",e:String(e)}));
onmessage=async e=>{const m=e.data;if(m.t==="runner"){runner=m.src;return}try{await ready;try{await py.loadPackagesFromImports(m.code)}catch(x){}postMessage({t:"start",id:m.id});py.globals.set("__src",m.code);py.globals.set("__stdin",m.stdin||"");const out=py.runPython(m.runner||runner);postMessage({t:"done",id:m.id,out:String(out)})}catch(err){postMessage({t:"done",id:m.id,out:"Runner error: "+err})}}`;
 let w;try{w=new Worker(URL.createObjectURL(new Blob([src],{type:"text/javascript"})));}catch(e){rej(e);return;}
 PY.w=w;w.postMessage({t:"runner",src:RUNNER});
 w.onmessage=e=>{const m=e.data;
  if(m.t==="ready"){PY.ready=true;PY.mode="worker";setPy("Python ready",true);res();}
  else if(m.t==="fail"){w.terminate();rej(new Error(m.e));}
  else if(m.t==="start"){const j=PY.q.get(m.id);if(j)j.timer=setTimeout(()=>killRun(m.id),10000);}
  else if(m.t==="done"){const j=PY.q.get(m.id);if(j){clearTimeout(j.timer);PY.q.delete(m.id);j.res(m.out);}}};
 w.onerror=e=>{if(!PY.ready){e.preventDefault&&e.preventDefault();w.terminate();rej(new Error("worker failed"));}};
});}
async function bootMain(){await new Promise((res,rej)=>{const s=document.createElement("script");s.src=PYURL;s.onload=res;s.onerror=rej;document.head.appendChild(s);});PY.main=await loadPyodide();PY.mode="main";PY.ready=true;setPy("Python ready",true);}
function ensurePy(){if(PY.ready)return Promise.resolve();if(!PY.boot){setPy("Python: loading...");PY.boot=bootWorker().catch(()=>bootMain()).catch(e=>{PY.boot=null;setPy("Python unavailable");throw e;});}return PY.boot;}
function killRun(id){const j=PY.q.get(id);try{PY.w.terminate()}catch{}PY.w=null;PY.ready=false;PY.boot=null;
 for(const [k,o] of PY.q){clearTimeout(o.timer);o.res(k===id?"Stopped after 10 seconds - your code is probably stuck in a loop that never ends.\nCheck that your while condition can become False.":"Stopped.");}PY.q.clear();ensurePy().catch(()=>{});}
async function runPy(code,stdin,rsrc){
 try{await ensurePy();}catch{return "Python couldn't start in this view. Reload the page, or run this code in VS Code on your laptop.";}
 if(PY.mode==="main"){try{try{await PY.main.loadPackagesFromImports(code)}catch{}PY.main.globals.set("__src",code);PY.main.globals.set("__stdin",stdin||"");return String(PY.main.runPython(rsrc||RUNNER));}catch(e){return "Runner error: "+e;}}
 return new Promise(res=>{const id=++PY.n;PY.q.set(id,{res});PY.w.postMessage({id,code,stdin,runner:rsrc});});}
const isErr = out=>/Traceback \(most recent|^\w*Error:|Runner error|Stopped after|Output limit/m.test(out);
function evalChecks(out,checks){const res=[];if(isErr(out))res.push({ok:false,t:"Code must run without errors"});
 for(const c of (checks||[])){if(c.inc!=null)res.push({ok:out.includes(c.inc),t:`Output contains "${c.inc}"`});
  else if(c.any)res.push({ok:c.any.some(a=>out.includes(a)),t:`Output contains "${c.any[0]}"`});
  else if(c.cnt){const n=out.split(c.cnt[0]).length-1;res.push({ok:n===c.cnt[1],t:`"${c.cnt[0]}" appears exactly ${c.cnt[1]} times (now ${n})`});}}
 return {pass:res.every(r=>r.ok),res};}

/* ---------- rendering ---------- */
let cur=null, curL=null;
const ORIG={};
function renderNav(){const cm=cur?cur.m:0;let h="";
 let tn=0;COURSE.forEach((m,mi)=>{const ls=LESSONS.filter(x=>x.m===mi);const d=ls.filter(x=>isDone(x.id)).length;
  if(TRACKS[mi])h+=`<p class="trk">Track ${++tn} &middot; ${esc(TRACKS[mi])}</p>`;
  h+=`<details ${mi===cm?"open":""}><summary><span class="mn">${mi+1}</span><span class="mt">${esc(m.t)}</span><span class="mc">${d}/${ls.length}</span></summary><ul>`+
  ls.map(x=>{const s=isDone(x.id)?"done":unlocked(idx(x.id))?"open":"locked";return `<li><a class="ls ${s} ${cur&&cur.id===x.id?"cur":""}" href="#l-${key(x.id)}"><span class="ic">${ICON[s]}</span><span>${x.id} ${esc(x.t)}</span></a></li>`;}).join("")+`</ul></details>`;});
 $("#nav").innerHTML=h;$("#navintro").textContent=`${COURSE.length} modules, ${LESSONS.length} lessons in ${Object.keys(TRACKS).length} tracks. Finish a lesson's checklist to unlock the next one - no skipping.`;header();}
function editor(id,code,stdin,keep){ORIG[id]={code,stdin:stdin||""};const st=cur?LS(cur.id):{code:{}};const c=keep&&st.code[id]!=null?st.code[id]:code;
 const rows=Math.min(26,Math.max(4,c.split("\n").length+1));
 return `<div class="ed" data-ed="${id}" ${keep?"data-keep":""}><div class="edbar"><span class="fn">main.py</span><span class="sp"></span><button data-act="copyed">Copy</button><button data-act="reset">Reset</button><button data-act="viz" title="Step through line by line">Visualize</button><button class="xpb" data-act="explain" title="Run the code and hear it explained line by line">&#128266; Explain</button><button class="run" data-act="run">Run &#9656;</button></div>
 <textarea class="src" rows="${rows}" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python code">${esc(c)}</textarea>
 <details class="in" ${stdin?"open":""}><summary>Input for input() - one value per line</summary><textarea class="stdin" rows="3" spellcheck="false" aria-label="Program input">${esc(stdin||"")}</textarea></details><pre class="out" hidden></pre></div>`;}
const cblock = code=>`<div class="cb"><button class="cp" data-act="copypre">Copy</button><pre><code>${hl(code)}</code></pre></div>`;
const flow = d=>`<figure class="flow"><figcaption>${esc(d.title)}</figcaption><div class="chain">${(d.nodes||[]).map(n=>`<div class="node"><b>${esc(n.label)}</b><span>${esc(n.sub||"")}</span></div>`).join('<span class="arr" aria-hidden="true">&rarr;</span>')}</div>${(d.nodes||[]).length>1?`<div class="fctl"><button data-act="fplay">Play steps &#9656;</button><button data-act="fprev" aria-label="Previous step">&lsaquo;</button><button data-act="fnext" aria-label="Next step">&rsaquo;</button><span class="fcap" aria-live="polite">Press Play to walk through it one step at a time.</span></div>`:""}${d.note?`<p class="note">${fmt(d.note)}</p>`:""}</figure>`;
const FL={
 show(f,n){const ns=$$(".node",f),as=$$(".arr",f);f.classList.add("anim");f.dataset.at=n;ns.forEach((x,j)=>{x.classList.toggle("act",j===n);x.classList.toggle("past",j<n);});as.forEach((a,j)=>a.classList.toggle("lit",j<n));const nd=ns[n];$(".fcap",f).innerHTML=`<b>Step ${n+1} of ${ns.length}: ${esc($("b",nd).textContent)}</b> - ${esc($("span",nd).textContent)}`;},
 done(f){const ns=$$(".node",f);ns.forEach(x=>{x.classList.remove("act");x.classList.add("past");});$$(".arr",f).forEach(a=>a.classList.add("lit"));f.dataset.at=ns.length;$(".fcap",f).innerHTML=`<b>All ${ns.length} steps done.</b> That is the full flow - press Replay to watch it again.`;},
 stop(f,label){clearInterval(f._t);f._t=null;const b=$('[data-act="fplay"]',f);if(b)b.textContent=label;},
 play(f){const n=$$(".node",f).length;let i=+f.dataset.at;i=(isNaN(i)||i<0||i>=n-1)?0:i+1;FL.show(f,i);$('[data-act="fplay"]',f).textContent="Pause";
  f._t=setInterval(()=>{if(!f.isConnected){clearInterval(f._t);return;}i++;if(i>=n){FL.done(f);FL.stop(f,"Replay");}else FL.show(f,i);},1800);}
};
let flowIO=null;
function watchFlows(){if(!("IntersectionObserver" in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(flowIO)flowIO.disconnect();
 flowIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){flowIO.unobserve(e.target);if(e.target.dataset.at==null&&!e.target._t)FL.play(e.target);}}),{threshold:.35});$$(".flow").forEach(f=>{if($(".fctl",f))flowIO.observe(f);});}
const SECS={learn:[["s-learn","Cards"],["s-ask","AI tutor"]],high:[["s-obj","Objectives"],["s-jour","Visual journey"],["s-arc","Architecture"],["s-ins","Key insights"],["s-gl","Glossary"],["s-atlas","Go deeper"]],
 deep:[["s-con","Concepts"],["s-arc","Architecture"],["s-code","Code examples"],["s-build","Build it"],["s-dbg","Debug lab"],["s-iq","Interview"],["s-asg","Assignment"],["s-quiz","Assessment"],["s-ask","AI tutor"]]};
const atlasHTML=mi=>{const a=ATL[mi];if(!a)return "";return `<section class="sec" id="s-atlas"><h2>Go deeper on The AI Atlas</h2><p class="lead">Free visual courses that line up with this module. They start with a high-level overview and then go under the hood, the same way this app does. They open in a new tab.</p><div class="grid2">${a.map(([n,s])=>`<a class="atl" href="${ATLAS}${s}/index.html" target="_blank" rel="noopener"><b>${esc(n)} &rarr;</b><span>The AI Atlas &middot; kshirol-dev.github.io/learnAI</span></a>`).join("")}</div></section>`;};

function gateItems(){const st=LS(cur.id),L=curL,ai=SAMPLE!==null;
 const nd=L.debug.length,fixed=L.debug.filter((_,i)=>st.debug[i]).length,needD=Math.ceil(nd*0.6);
 const iqDone=L.interview.filter((_,i)=>{const r=st.iq[i];return r&&r.text&&r.text.trim().length>=30&&(r.score!=null||!ai);}).length;
 return [
  {ok:(st.quiz.best||0)>=0.7,t:"Score 70% or more in the knowledge assessment",d:st.quiz.best?`Best score ${Math.round(st.quiz.best*100)}%`:"Not taken yet"},
  {ok:st.assign.verdict==="PASS"||(!ai&&!!st.assign.auto),t:ai?"Assignment approved in mentor code review":"Assignment passes the auto-check",d:st.assign.verdict?`Last review: ${st.assign.verdict}${st.assign.score!=null?" ("+st.assign.score+"/10)":""}`:(st.assign.auto?"Auto-check passed - now submit for review":"Not submitted yet")},
  {ok:fixed>=needD,t:`Fix at least ${needD} of ${nd} debugging exercises`,d:`${fixed} fixed`},
  {ok:iqDone>=L.interview.length,t:ai?`Answer all ${L.interview.length} interview questions and get mentor feedback`:`Answer all ${L.interview.length} interview questions`,d:`${iqDone} of ${L.interview.length} done`}];}
function gateHTML(){const it=gateItems(),n=it.filter(x=>x.ok).length,i=idx(cur.id),nxt=LESSONS[i+1],done=n===it.length;
 return `<div class="gh"><h3>${done?"Lesson complete":"Complete this checklist to unlock the next lesson"}</h3><span class="pill ${done?"ok":"acc"}">${n} of ${it.length}</span></div>
 ${it.map(x=>`<div class="gi ${x.ok?"ok":""}"><span class="dot">${x.ok?TICK:""}</span><div>${esc(x.t)}<small>${esc(x.d)}</small></div></div>`).join("")}
 <div class="acts">${nxt?`<button class="pri" data-act="next" ${done?"":"disabled"}>Next: Lesson ${nxt.id} &rarr;</button>`:""}<button data-act="copywork">Copy my work for review</button></div>`;}
function refreshGate(){if(!curL)return;const st=LS(cur.id);const all=gateItems().every(x=>x.ok);
 if(all&&!st.done){st.done=true;st.doneOn=today();addXP(100,"lesson complete");save();renderNav();const n=LESSONS[idx(cur.id)+1];toast(n?`Lesson ${cur.id} complete - Lesson ${n.id} is unlocked`:"Course complete!");confetti();}
 const g=$("#gate");if(g)g.innerHTML=gateHTML();header();}

function iqFeedback(r){if(!r||r.score==null)return "";return `<div class="fbk"><div class="ch"><span class="big">${esc(r.score)}/10</span><span class="pill ${r.score>=7?"ok":r.score>=5?"acc":"bad"}">${esc(r.verdict||"")}</span></div>
 ${r.good&&r.good.length?`<b>What worked</b><ul>${r.good.map(x=>`<li>${fmt(x)}</li>`).join("")}</ul>`:""}${r.missing&&r.missing.length?`<b>Missing or unclear</b><ul>${r.missing.map(x=>`<li>${fmt(x)}</li>`).join("")}</ul>`:""}${r.better?`<b>A stronger spoken answer</b>${md(r.better)}`:""}</div>`;}
function reviewHTML(a){if(!a||!a.verdict)return "";return `<div class="fbk"><div class="ch"><span class="big">${a.score!=null?esc(a.score)+"/10":""}</span><span class="pill ${a.verdict==="PASS"?"ok":"bad"}">${a.verdict==="PASS"?"PASS - approved":"REVISE and resubmit"}</span></div>${md(a.summary)}
 ${a.good&&a.good.length?`<b>What works</b><ul>${a.good.map(x=>`<li>${fmt(x)}</li>`).join("")}</ul>`:""}
 ${a.issues&&a.issues.length?`<b>Fix these</b><ul>${a.issues.map(x=>`<li><b>${esc(x.where||"")}</b> ${fmt(x.problem||"")}${x.fix?` &rarr; ${fmt(x.fix)}`:""}</li>`).join("")}</ul>`:""}${a.next?`<b>Next time</b>${md(a.next)}`:""}</div>`;}

function renderLesson(){const L=curL,st=LS(cur.id),ai=SAMPLE!==null;const mode=st.mode||"high";
 const a=L.assignment;const showSol=st.assign.verdict==="PASS"||(!ai&&st.assign.auto);
 $("#main").innerHTML=`
 <p class="crumb"><a href="#roadmap">Roadmap</a> / <a href="#m-${cur.m+1}">Module ${cur.m+1} &middot; ${esc(cur.mt)}</a></p>
 <h1>Lesson ${cur.id}: ${esc(cur.t)}</h1>
 <div class="meta"><span class="pill">${esc(L.time||"2-3 hours")}</span><span class="pill">${esc(L.level||"Beginner")}</span>${BUILT[cur.id]?"":'<span class="pill acc">Written by your AI mentor</span>'}${window.FDECLASS?`<a class="pill acc" href="#class-${key(cur.id)}" title="Teacher, quiz master, classmate and a tracker that remembers your mistakes">Learn it in the AI Classroom</a>`:""}${SN[cur.id]?`<span class="pill" title="Watch the matching session there, then practise on SNA Labs">Selfmade Ninja: ${esc(SN[cur.id])}</span>`:""}</div>
 <p class="why">${fmt(L.why)}</p>
 <div class="gate" id="gate">${gateHTML()}</div>
 ${mode==="high"?fxBox(cur.id):""}
 <div class="seg" role="tablist" aria-label="Lesson depth"><button role="tab" class="${mode==="high"?"on":""}" aria-selected="${mode==="high"}" data-act="mode" data-m="high">High level</button><button role="tab" class="${mode==="learn"?"on":""}" aria-selected="${mode==="learn"}" data-act="mode" data-m="learn">Interactive</button><button role="tab" class="${mode==="deep"?"on":""}" aria-selected="${mode==="deep"}" data-act="mode" data-m="deep">Under the hood</button></div>
 <p class="segnote">${mode==="learn"?"Bite-size cards: one idea per screen, each with a quick check. Answer it to move on.":mode==="high"?"Start here: get the big picture and the key ideas. Then go under the hood for the code, labs and tests.":"Hands-on part: concepts in depth, runnable code, debugging, interview practice, the assignment and the assessment."}</p>
 <div class="snav" role="navigation" aria-label="Lesson sections">${SECS[mode].map(s=>`<button data-act="goto" data-s="${s[0]}">${s[1]}</button>`).join("")}</div>
 ${mode==="learn"?`
 <section class="sec" id="s-learn"><h2>Interactive cards</h2><p class="lead">${L.concepts.length} cards. Read the idea, then answer the quick check. A wrong answer is fine: you get a nudge and can try again.</p><div class="deck" id="dk-learn"></div></section>
 <section class="sec" id="s-ask"><h2>AI tutor</h2><p class="lead">Stuck on a card? Ask here. The tutor gives a hint first, so you can work it out yourself.</p>
 <div id="chat"></div><textarea id="askq" rows="3" placeholder="e.g. Why does range(1, 5) stop at 4?"></textarea>
 <div class="acts"><label class="tg"><input type="checkbox" id="tangl"> Explain in Tanglish</label><span class="sp"></span><button data-act="askans">Show me the answer</button><button class="pri" data-act="ask">Ask the tutor</button></div></section>`:mode==="high"?`
 <section class="sec" id="s-obj"><h2>Learning objectives</h2><p class="lead">By the end of this lesson you can:</p><ol class="obj">${L.objectives.map(o=>`<li>${fmt(o)}</li>`).join("")}</ol></section>
 <section class="sec" id="s-jour"><h2>The visual journey</h2><p class="lead">The whole lesson in ${L.journey.length} animated steps. It plays by itself, or tap any step.</p>${stepper(L.journey)}</section>
 <section class="sec" id="s-arc"><h2>Architecture</h2><p class="lead">How the pieces connect.</p>${L.diagrams.map(flow).join("")}</section>
 <section class="sec" id="s-ins"><h2>Key insights</h2><p class="lead">Remember these points. Interviewers ask about them.</p><ul class="ins">${L.keyInsights.map(k=>`<li><span class="dot">${TICK}</span><span>${fmt(k)}</span></li>`).join("")}</ul></section>
 <section class="sec" id="s-gl"><h2>Glossary</h2><p class="lead">The words used in this lesson. Every lesson's terms are also collected on the <a href="#glossary">course glossary</a>.</p><dl class="gl">${L.glossary.map(g=>`<dt>${esc(g.term)}</dt><dd>${fmt(g.def)}</dd>`).join("")}</dl></section>
 ${atlasHTML(cur.m)}
 <div class="panel"><h3>Got the big picture?</h3><p>Next, try the bite-size interactive cards, then go under the hood for runnable code, the debugging lab, interview practice, the assignment and the assessment.</p><div class="acts"><button class="pri" data-act="mode" data-m="learn">Try the interactive cards &rarr;</button><button data-act="mode" data-m="deep">Go under the hood</button></div></div>`:`
 <section class="sec" id="s-con"><h2>Concepts</h2><p class="lead">Read each card, then copy the snippet into the playground below or VS Code and change it.</p>
 <div class="grid2">${L.concepts.map(c=>`<article class="cc"><h3>${esc(c.title)}</h3><p>${fmt(c.body)}</p>${c.code?cblock(c.code):""}</article>`).join("")}</div></section>

 <section class="sec" id="s-arc"><h2>Architecture</h2><p class="lead">How the pieces connect.</p>${L.diagrams.map(flow).join("")}</section>

 <section class="sec" id="s-code"><h2>Code examples</h2><p class="lead">Every example runs right here. Press <b>Run</b> (or Ctrl+Enter), then change something and run again.</p>
 ${L.examples.map((e,i)=>`<article class="card"><h3>${esc(e.title)}</h3><p>${fmt(e.explain)}</p>${editor("ex-"+i,e.code,e.stdin)}</article>`).join("")}</section>

 <section class="sec" id="s-build"><h2>Step-by-step build</h2><p class="lead">Build it on your laptop too - typing it yourself is how it sticks.</p>
 <ol class="steps">${L.steps.map(s=>`<li><h3>${esc(s.title)}</h3><p>${fmt(s.body)}</p>${s.run?editor("build",s.code,s.stdin,true):s.code?cblock(s.code):""}</li>`).join("")}</ol></section>

 <section class="sec" id="s-dbg"><h2>Debugging lab</h2><p class="lead">Each program has a real beginner bug. Run it, read the error or output, fix the code, then press <b>Check my fix</b>.</p>
 ${L.debug.map((d,i)=>`<article class="card" data-i="${i}"><div class="ch"><h3>${i+1}. ${esc(d.title)}</h3><span class="pill ${st.debug[i]?"ok":""}" data-pill>${st.debug[i]?"Fixed":"Not fixed yet"}</span></div><p>${fmt(d.task)}</p>
 ${editor("dbg-"+i,d.code,d.stdin,true)}<div class="acts"><button class="pri" data-act="dcheck">Check my fix</button><button data-act="dtutor">Ask the tutor for a hint</button><button data-act="hint">Quick hint</button><button data-act="dsol">Show solution</button></div>
 <div class="box" data-th hidden></div><div class="box" data-hint hidden>${fmt(d.hint)}</div><div data-sol hidden>${cblock(d.solution||"")}</div></article>`).join("")}</section>

 <section class="sec" id="s-iq"><h2>Interview practice</h2><p class="lead">Answer as if you're speaking to the interviewer: short, clear, with one real example. ${DICT?"Use the mic to practise out loud.":""}</p>
 ${L.interview.map((q,i)=>{const r=st.iq[i]||{};return `<article class="card" data-i="${i}"><h3>Q${i+1}. ${fmt(q.q)}</h3>
 <textarea class="ans" rows="5" data-i="${i}" placeholder="Your answer...">${esc(r.text||"")}</textarea>
 <div class="acts"><button class="mic" data-act="mic" ${DICT?"":"hidden"}>Speak answer</button><button class="pri" data-act="iqrev">Review my answer</button><button data-act="iqmodel">Model answer</button></div>
 <div data-fb>${iqFeedback(r)}</div><div class="box" data-model hidden><b>Key points</b><ul>${(q.points||[]).map(p=>`<li>${fmt(p)}</li>`).join("")}</ul><b>Sample spoken answer</b>${md(q.model)}</div></article>`;}).join("")}</section>

 <section class="sec" id="s-asg"><h2>Assignment: ${esc(a.title)}</h2><p class="lead">${fmt(a.brief)}</p>
 <h4>Requirements</h4><ol class="obj">${a.req.map(x=>`<li>${fmt(x)}</li>`).join("")}</ol>
 ${a.expected?`<h4>Expected output</h4><pre class="exp">${esc(a.expected)}</pre>`:""}
 ${editor("asg",a.starter,a.stdin,true)}
 <div class="acts"><button data-act="acheck">Auto-check</button><button class="pri" data-act="areview">Submit for mentor review</button></div>
 <div id="achk"></div><div id="arev">${reviewHTML(st.assign)}</div>
 <div id="asol" ${showSol&&a.solution?"":"hidden"}><h4>Reference solution - compare it with yours</h4>${cblock(a.solution||"")}</div></section>

 <section class="sec" id="s-quiz"><h2>Knowledge assessment</h2><p class="lead">${L.quiz.length} questions. You need 70% to pass - retake as many times as you like.</p>
 <form id="quiz">${L.quiz.map((q,i)=>`<fieldset class="q" data-i="${i}"><legend>${i+1}. ${fmt(q.q)}</legend>${q.o.map((o,j)=>`<label class="opt"><input type="radio" name="q${i}" value="${j}"><span>${fmt(o)}</span></label>`).join("")}<p class="why2" hidden>${fmt(q.why||"")}</p></fieldset>`).join("")}
 <div class="acts"><button class="pri" type="submit">Submit answers</button><button type="button" data-act="qreset">Retake</button><span id="qscore" class="big"></span></div></form></section>

 <section class="sec" id="s-ask"><h2>AI tutor</h2><p class="lead">Stuck? Ask about this lesson or paste an error. The tutor gives hints and guiding questions first, so you work it out yourself. When you have really tried, press <b>Show me the answer</b>.</p>
 <div id="chat"></div><textarea id="askq" rows="3" placeholder="e.g. Why does range(1, 5) stop at 4?"></textarea>
 <div class="acts"><label class="tg"><input type="checkbox" id="tangl"> Explain in Tanglish</label><span class="sp"></span><button data-act="askans">Show me the answer</button><button class="pri" data-act="ask">Ask the tutor</button></div></section>
 ${atlasHTML(cur.m)}`}`;
 renderChat();afterRender();if(mode==="learn")startLessonDeck();}

const chats={};
function renderChat(){const c=$("#chat");if(!c)return;c.innerHTML=(chats[cur.id]||[]).map(m=>`<div class="msg ${m.role==="user"?"u":"a"}">${md(m.content)}</div>`).join("");}

function lockedHTML(){const i=idx(cur.id);let p=i-1;while(p>0&&!unlocked(p))p--;const pl=LESSONS[p];
 return `<p class="crumb"><a href="#roadmap">Roadmap</a> / <a href="#m-${cur.m+1}">Module ${cur.m+1} &middot; ${esc(cur.mt)}</a></p><h1>Lesson ${cur.id}: ${esc(cur.t)}</h1>
 <div class="panel"><h3>Locked - finish the lessons before it first</h3><p>Every lesson builds on the one before. Complete <b>Lesson ${pl.id}: ${esc(pl.t)}</b> to keep moving.</p><div class="acts"><a href="#l-${key(pl.id)}"><button class="pri">Go to Lesson ${pl.id}</button></a></div></div>${fxBox(cur.id)}`;}

function genHTML(msg){return `<p class="crumb"><a href="#roadmap">Roadmap</a> / <a href="#m-${cur.m+1}">Module ${cur.m+1} &middot; ${esc(cur.mt)}</a></p><h1>Lesson ${cur.id}: ${esc(cur.t)}</h1>
 <div class="panel"><h3>Your mentor writes this lesson for you</h3><p>It follows the same structure as Lesson 1.1: objectives, concepts, architecture, runnable code, a build, a debugging lab, interview questions, an assignment and an assessment - using logistics and finance examples. It takes about a minute and is saved for next time.</p>
 <div class="acts"><button class="pri" data-act="gen">Write this lesson</button></div><p class="lead" id="genst">${esc(msg||"")}</p></div>${fxBox(cur.id)}`;}

/* ---------- lesson generation ---------- */
function ctx(){const i=idx(cur.id);const prev=LESSONS.slice(Math.max(0,i-6),i).map(x=>x.id+" "+x.t).join("; ");
 return `You are a senior Forward Deployed AI Engineer writing one lesson of a ${COURSE.length}-module FDE course.
Learner: beginner-to-intermediate programmer who works in logistics / freight forwarding and SAP finance support in India. Use short, simple English and practical business examples (shipments, invoices, ERP exports, customer integrations).
Course outline:
${OUTLINE}
Recent lessons already completed: ${prev||"none"}
THIS LESSON: Module ${cur.m+1} (${cur.mt}) - Lesson ${cur.id}: ${cur.t}
${SN[cur.id]?`The learner is also taking the Selfmade Ninja Academy course "${SN[cur.id]}", which covers this topic. Teach it fully in your own words so this lesson stands alone, and in the build steps suggest trying it hands-on in SNA Labs.\n`:""}Code rules: every runnable program must work in Python 3.12 inside a browser (Pyodide): no network, no pip installs, no real files except ones the code creates itself. Allowed imports: the standard library, pandas, numpy, scikit-learn. Use sqlite3 in-memory for SQL. Simulate APIs, LLMs, vector stores, cloud services and webhooks with small mock functions that print what would happen. Shell commands (git, docker, pip, curl) only appear inside build steps as text. Only use input() when you supply stdin values (one per line). Only rely on concepts from this or earlier lessons. Use backticks around code words inside text.${ATL[cur.m]?`
Where it fits, cover the ideas taught in these related courses on The AI Atlas (kshirol-dev.github.io/learnAI): ${ATL[cur.m].map(a=>a[0]).join(", ")}. Lessons there start with a high-level visual overview and then go under the hood. Follow that style.`:""}`;}
const N=(a)=>Array.isArray(a)?a:[];
function normalise(A,B){const L={time:A.time||"2-3 hours",level:A.level||"Intermediate",why:A.why||"",
 objectives:N(A.objectives).map(String),
 journey:N(A.journey).map(j=>({t:j.t||j.title||"",d:j.d||j.text||""})),
 keyInsights:N(A.keyInsights).map(String),
 glossary:N(A.glossary).map(g=>Array.isArray(g)?{term:String(g[0]||""),def:String(g[1]||"")}:{term:String(g.term||""),def:String(g.def||g.definition||"")}).filter(g=>g.term),
 concepts:N(A.concepts).map(c=>({title:c.title||"",body:c.body||"",code:c.code||"",check:c.check&&c.check.q&&N(c.check.o).length>=2?{q:String(c.check.q),o:c.check.o.map(String),a:Math.max(0,Math.min(c.check.o.length-1,+c.check.a||0)),why:String(c.check.why||"")}:null})),
 diagrams:N(A.diagrams).map(d=>({title:d.title||"",nodes:N(d.nodes).map(n=>({label:n.label||"",sub:n.sub||""})),note:d.note||""})),
 examples:N(A.examples).filter(e=>e.code).map(e=>({title:e.title||"Example",explain:e.explain||"",code:e.code,stdin:e.stdin||""})),
 steps:N(A.steps).map(s=>({title:s.title||"",body:s.body||"",code:s.code||"",run:!!s.run,stdin:s.stdin||""})),
 debug:N(B.debug).filter(d=>d.code).map(d=>({title:d.title||"Bug",task:d.task||"",code:d.code,stdin:d.stdin||"",hint:d.hint||"",checks:N(d.checks),solution:d.solution||""})),
 interview:N(B.interview).map(q=>({q:q.q||"",points:N(q.points),model:q.model||""})),
 assignment:Object.assign({title:"Assignment",brief:"",req:[],starter:"",stdin:"",expected:"",checks:[],solution:""},B.assignment||{}),
 quiz:N(B.quiz).filter(q=>N(q.o).length>=2).map(q=>({q:q.q||"",o:q.o.map(String),a:Math.max(0,Math.min(q.o.length-1,+q.a||0)),why:q.why||""}))};
 L.assignment.req=N(L.assignment.req);L.assignment.checks=N(L.assignment.checks);
 if(!L.journey.length)L.journey=L.concepts.slice(0,6).map(c=>({t:c.title,d:String(c.body).split(/(?<=\.)\s/)[0]}));
 if(L.steps.length&&!L.steps.some(s=>s.run)){const s=L.steps[L.steps.length-1];if(s.code)s.run=true;}
 if(!L.objectives.length||!L.concepts.length||!L.quiz.length||!L.interview.length)throw new Error("incomplete");
 return L;}
async function verifyChecks(items,status){try{await ensurePy();}catch{return;}for(const it of items){if(!it.solution)continue;status&&status(`Testing "${it.title}"...`);
 const out=await runPy(it.solution,it.stdin);if(isErr(out)){it.checks=[];continue;}
 if(!evalChecks(out,it.checks).pass){const last=out.trim().split("\n").filter(Boolean).pop();it.checks=last?[{inc:last.trim()}]:[];}}}
async function generate(){const btn=$('[data-act="gen"]');btn.disabled=true;const st=t=>{const e=$("#genst");if(e)e.textContent=t;};const me=cur;
 try{st("Step 1 of 3: writing objectives, concepts, diagrams, examples and the build...");
  const A=await askAI(ctx()+`
Return JSON only, exactly this shape:
{"time":"e.g. 2-3 hours","level":"Beginner|Intermediate|Advanced","why":"2 sentences: why an FDE needs this, with a business angle",
"objectives":["5-7 items, each starting with a verb"],
"journey":[{"t":"stop title, 2-5 words","d":"1-2 plain-language sentences with an everyday business analogy, no code"}],
"keyInsights":["6-8 one-sentence takeaways an interviewer would expect"],
"glossary":[{"term":"","def":"one simple sentence"}],
"concepts":[{"title":"","body":"2-5 short sentences","code":"short snippet or empty string","check":{"q":"one quick question testing this idea","o":["4 short options"],"a":0,"why":"1 sentence"}}],
"diagrams":[{"title":"","nodes":[{"label":"2-4 words","sub":"3-7 words"}],"note":"1-2 sentences"}],
"examples":[{"title":"","explain":"1-2 sentences","code":"runnable program under 30 lines that prints its results","stdin":""}],
"steps":[{"title":"","body":"what to do and why","code":"snippet or empty","run":false}]}
Sizes: 5-6 journey stops (the high-level visual overview), 8-15 glossary terms, 7-10 concepts, 2-3 diagrams with 3-6 nodes each, 4-5 examples, 6-8 steps building one mini project. The LAST step must hold the complete runnable program in "code" with "run": true and its stdin (if any).`,"complex");
  if(cur!==me)return;st("Step 2 of 3: writing the debugging lab, interview questions, assignment and assessment...");
  const B=await askAI(ctx()+`
Return JSON only, exactly this shape:
{"debug":[{"title":"","task":"what the user sees and what the right result is","code":"buggy runnable code","stdin":"","hint":"1-2 sentences","checks":[{"inc":"text the FIXED program's output must contain"}],"solution":"fixed code"}],
"interview":[{"q":"","points":["3-5 key points"],"model":"spoken-style answer, 4-6 sentences, first person, simple English"}],
"assignment":{"title":"","brief":"realistic business scenario, 2-3 sentences","req":["5-7 requirements"],"starter":"starter code with TODO comments","stdin":"","expected":"exact expected output","checks":[{"inc":"..."}],"solution":"full reference solution"},
"quiz":[{"q":"","o":["option A","option B","option C","option D"],"a":0,"why":"1 sentence"}]}
Sizes: 5 debug exercises (real beginner mistakes for this topic; mix error-raising bugs and silent logic bugs), 5 interview questions (one must be a customer-scenario question), 10 quiz questions with the correct option in varied positions. Checks may also be {"cnt":["text",n]} or {"any":["a","b"]}; every check must pass on the solution's exact output.`,"complex");
  if(cur!==me)return;const L=normalise(A,B);
  st("Step 3 of 3: running the solutions to verify the auto-checks...");
  await verifyChecks(L.debug,st);await verifyChecks([L.assignment],st);
  GEN[me.id]=L;try{localStorage.setItem("fde.gen."+key(me.id),JSON.stringify(L))}catch{}
  if(DB){try{await DB.doc("lesson-"+key(me.id)).set(L)}catch{}}
  if(cur===me){curL=L;renderLesson();}
 }catch(e){if(cur!==me)return;btn.disabled=false;st(e&&e.code?aiErr(e):"Something went wrong while writing the lesson. Press the button to try again.");}}

async function renderMain(){const me=cur;curL=null;
 const i=idx(cur.id);
 if(!unlocked(i)){$("#main").innerHTML=lockedHTML();return;}
 let L=BUILT[cur.id]||GEN[cur.id];
 if(!L){try{L=JSON.parse(localStorage.getItem("fde.gen."+key(cur.id))||"null")}catch{}}
 if(!L&&DB){$("#main").innerHTML=genHTML("Looking for a saved copy of this lesson...");try{const s=await withTimeout(DB.doc("lesson-"+key(cur.id)).get(),10000);if(s.exists)L=JSON.parse(JSON.stringify(s.data()));}catch{}if(cur!==me)return;}
 if(!L){$("#main").innerHTML=genHTML();return;}
 GEN[cur.id]=GEN[cur.id]||L;curL=upgrade(L);if(!L.journey.length)L.journey=N(L.concepts).slice(0,6).map(c=>({t:c.title,d:c.body}));renderLesson();refreshGate();}

function knownLessons(){const out=[];for(const x of LESSONS){let L=BUILT[x.id]||GEN[x.id];if(!L){try{L=JSON.parse(localStorage.getItem("fde.gen."+key(x.id))||"null")}catch{}if(L)GEN[x.id]=L;}if(L)out.push([x,L]);}return out;}
function upgrade(L){L.journey=N(L.journey);L.keyInsights=N(L.keyInsights);L.glossary=N(L.glossary);return L;}
function renderInsights(){const ks=knownLessons();$("#main").innerHTML=`<section class="band"><div class="wrap" style="max-width:960px"><p class="crumb">Course-wide</p><h1>Key insights</h1><p class="why" style="margin-top:12px">The main takeaways from every lesson you have opened so far. Read this page before an interview.</p>`+
 ks.map(([x,L])=>`<section class="sec"><h2><a href="#l-${key(x.id)}" style="color:inherit">Lesson ${x.id}: ${esc(x.t)}</a></h2>${N(L.keyInsights).length?`<ul class="ins">${L.keyInsights.map(k=>`<li><span class="dot">${TICK}</span><span>${fmt(k)}</span></li>`).join("")}</ul>`:`<p class="lead">This lesson was written before key insights were added.</p>`}</section>`).join("")+
 `<p class="lead" style="margin-top:24px">More lessons appear here as you unlock them.</p></div></section>`;}
function glossItems(){const m=new Map();for(const [x,L] of knownLessons())for(const g of N(L.glossary)){const k=g.term.toLowerCase();if(!m.has(k))m.set(k,{...g,id:x.id});}return [...m.values()].sort((a,b)=>a.term.localeCompare(b.term));}
function renderGlossary(){$("#main").innerHTML=`<section class="band"><div class="wrap" style="max-width:960px"><p class="crumb">Course-wide</p><h1>Glossary</h1><p class="why" style="margin-top:12px">Every term from the lessons you have opened, A to Z.</p>
 <input id="gq" class="search" type="search" placeholder="Search terms..." aria-label="Search glossary"><dl class="gl" id="gl"></dl></div></section>`;drawGloss("");}
function drawGloss(q){const it=glossItems().filter(g=>!q||(g.term+" "+g.def).toLowerCase().includes(q.toLowerCase()));
 $("#gl").innerHTML=it.length?it.map(g=>`<dt>${esc(g.term)}</dt><dd>${fmt(g.def)} <small>&middot; <a href="#l-${key(g.id)}">Lesson ${g.id}</a></small></dd>`).join(""):`<dd>No matching terms.</dd>`;}
function setLayout(wide,r){$("#app").classList.toggle("wide",wide);document.body.classList.remove("navopen");$$("#tlinks a").forEach(a=>a.classList.toggle("on",a.dataset.r===r));}
function route(){const h=location.hash||"#home";let m;
 $$("[data-stp]").forEach(el=>ST.stop(el));
 const priv=/^#(l-|progress|mastery|placement|review)/.test(h);
 if(AUTHMODE&&CFG.requireLogin&&!AUTHREADY&&priv){cur=null;curL=null;setLayout(true,"");$("#main").innerHTML=WRAP(`<p class="lead">Checking your sign-in&hellip;</p>`,960);header();return;}
 if(AUTHMODE&&CFG.requireLogin&&!USER&&priv){cur=null;curL=null;setLayout(true,"");renderLogin("Sign in or create a free account to open lessons and save your progress.");header();window.scrollTo(0,0);return;}
 if(h==="#login"){cur=null;curL=null;setLayout(true,"");renderLogin();}
 else if(h==="#team"){cur=null;curL=null;setLayout(true,"team");renderTeam();}
 else if(/^#join-[A-Za-z0-9]{4,12}$/.test(h)){try{sessionStorage.setItem("fde.join",h.slice(6).toUpperCase());}catch{}location.replace("#team");return;}
 else if(h==="#sql"){cur=null;curL=null;setLayout(true,"sql");renderSQL();}
 else if(h==="#practice"){cur=null;curL=null;setLayout(true,"practice");renderPracticeList();}
 else if((m=/^#pr-([\w-]+)$/.exec(h))&&LABS.PROBLEMS.some(p=>p.id===m[1])){cur=null;curL=null;setLayout(true,"practice");renderProblem(LABS.PROBLEMS.find(p=>p.id===m[1]));}
 else if(h==="#cards"){cur=null;curL=null;setLayout(true,"cards");renderCards();}
 else if(h==="#papers"){cur=null;curL=null;setLayout(true,"papers");renderPapers();}
 else if(h==="#theatre"){cur=null;curL=null;setLayout(true,"theatre");renderTheatre();}
 else if(h==="#goals"){cur=null;curL=null;setLayout(true,"goals");renderGoals();}
 else if((m=/^#lens(?:-(\d+))?$/.exec(h))&&window.FDE_LENS){cur=null;curL=null;setLayout(true,"lens");renderLens(m[1]?Math.min(17,Math.max(1,+m[1])):null);}
 else if(h==="#cases"&&window.FDEX){cur=null;curL=null;setLayout(true,"cases");renderCases();}
 else if(h==="#explorer"&&window.FDEX){cur=null;curL=null;setLayout(true,"explorer");renderExplorer(null);}
 else if((m=/^#ex-(\d+)-(\d+)$/.exec(h))&&window.FDEX&&FDEX.get(m[1]+"."+m[2])){cur=null;curL=null;setLayout(true,"explorer");renderExplorer(m[1]+"."+m[2]);}
 else if((m=/^#ex-(B\d+)$/.exec(h))&&window.FDEX&&FDEX.get(m[1])){cur=null;curL=null;setLayout(true,"explorer");renderExplorer(m[1]);}
 else if((m=/^#cert-(\d+)$/.exec(h))&&+m[1]>=1&&+m[1]<=COURSE.length){cur=null;curL=null;setLayout(true,"progress");renderCert(+m[1]-1);}
 else if((m=/^#class(?:-(\d+)-(\d+))?$/.exec(h))&&window.FDECLASS){cur=null;curL=null;setLayout(true,"classroom");renderClassroom(m[1]?m[1]+"."+m[2]:null);}
 else if(h==="#mastery"){cur=null;curL=null;setLayout(true,"mastery");renderMastery();}
 else if(h==="#placement"){cur=null;curL=null;setLayout(true,"mastery");renderPlacement();}
 else if(h==="#review"){cur=null;curL=null;setLayout(true,"mastery");renderReview();}
 else if(h==="#home"||h==="#"){cur=null;curL=null;setLayout(true,"home");renderHome();}
 else if(h==="#roadmap"){cur=null;curL=null;setLayout(true,"roadmap");renderRoadmap();}
 else if(h==="#progress"){cur=null;curL=null;setLayout(true,"progress");renderProgress();}
 else if(h==="#insights"||h==="#glossary"){cur=null;curL=null;setLayout(true,h.slice(1));h==="#insights"?renderInsights():renderGlossary();}
 else if((m=/^#m-(\d+)$/.exec(h))&&+m[1]>=1&&+m[1]<=COURSE.length){cur=null;curL=null;setLayout(true,"roadmap");renderModule(+m[1]-1);}
 else{const lm=/^#l-(\d+)-(\d+)$/.exec(h);const id=lm?lm[1]+"."+lm[2]:null;
  if(!id||idx(id)<0){setLayout(true,"home");cur=null;curL=null;renderHome();}
  else{cur=LESSONS[idx(id)];setLayout(false,"");renderNav();renderMain();}}
 header();window.scrollTo(0,0);if(!cur)afterRender();}
addEventListener("hashchange",route);

/* ---------- actions ---------- */
function edVals(ed){return {code:$(".src",ed).value,stdin:$(".stdin",ed).value};}
async function runEd(ed){const out=$(".out",ed);out.hidden=false;out.className="out";out.textContent="Running...";
 const {code,stdin}=edVals(ed);markDay();save();header();let r=await runPy(code,stdin);const full=r;if(r.length>20000)r=r.slice(0,3000)+"\n... (output trimmed) ...\n"+r.slice(-1500);out.textContent=r||"(no output - add a print() to see results)";out.classList.toggle("err",isErr(full));return full;}
function showChecks(ed,ev,okMsg){const out=$(".out",ed);const p=document.createElement("div");p.innerHTML="\n"+ev.res.map(r=>`<span class="${r.ok?"ok":"no"}">${r.ok?"PASS":"FAIL"}  ${esc(r.t)}</span>`).join("\n")+(ev.pass?`\n<span class="ok">${esc(okMsg)}</span>`:"");out.append(p);}
const acts={
 nav(){document.body.classList.toggle("navopen");},
 goto(b){const s=document.getElementById(b.dataset.s);if(s)s.scrollIntoView({behavior:"smooth",block:"start"});},
 async run(b){await runEd(b.closest(".ed"));},
 reset(b){const ed=b.closest(".ed"),o=ORIG[ed.dataset.ed];$(".src",ed).value=o.code;$(".stdin",ed).value=o.stdin;$(".out",ed).hidden=true;if(ed.hasAttribute("data-keep")){delete LS(cur.id).code[ed.dataset.ed];save();}},
 copyed(b){copy($(".src",b.closest(".ed")).value);},
 copypre(b){copy($("pre",b.closest(".cb")).textContent);},
 async dcheck(b){const card=b.closest(".card"),i=+card.dataset.i,ed=$(".ed",card),d=curL.debug[i];const out=await runEd(ed);const ev=evalChecks(out,d.checks);showChecks(ed,ev,"Fixed - well done.");
  const st=LS(cur.id);if(ev.pass&&!st.debug[i]){st.debug[i]=true;addXP(20,"bug fixed");save();refreshGate();const p=$("[data-pill]",card);p.textContent="Fixed";p.classList.add("ok");}},
 hint(b){const h=$("[data-hint]",b.closest(".card"));h.hidden=!h.hidden;},
 dsol(b){const s=$("[data-sol]",b.closest(".card"));s.hidden=!s.hidden;b.textContent=s.hidden?"Show solution":"Hide solution";},
 iqmodel(b){const card=b.closest(".card"),r=LS(cur.id).iq[card.dataset.i]||{};const m=$("[data-model]",card);
  if(m.hidden&&!(r.text&&r.text.trim().length>=30)){toast("Write or speak your own answer first - then compare.");return;}m.hidden=!m.hidden;},
 mic(b){if(!DICT)return;if(micBtn===b){DICT.stop().catch(()=>{});return;}if(micBtn){toast("Stop the other microphone first");return;}micBtn=b;
  DICT.start().catch(e=>{micBtn=null;b.classList.remove("on");b.textContent="Speak answer";if(e&&e.code==="not_granted")$$(".mic").forEach(x=>x.hidden=true);});},
 async iqrev(b){const card=b.closest(".card"),i=+card.dataset.i,q=curL.interview[i],st=LS(cur.id),text=$("textarea.ans",card).value.trim();const fb=$("[data-fb]",card);
  if(text.length<30){toast("Give a fuller answer first (at least a couple of sentences).");return;}
  b.disabled=true;b.textContent="Reviewing...";
  try{const r=await askAI(`You are a senior Forward Deployed AI Engineer interviewing a junior candidate who is moving from SAP / logistics support into AI engineering. Topic: Lesson ${cur.id} ${cur.t}.
Question: ${q.q}
Key points a strong answer covers: ${(q.points||[]).join("; ")}
Candidate's spoken answer: """${text}"""
Score honestly from 0 to 10. Be kind but direct, in simple English.
Return JSON only: {"score":0,"verdict":"Strong|Good|Needs work","good":["1-3 things done well"],"missing":["1-3 missing or wrong points"],"better":"a stronger 60-90 second spoken answer in first person, simple English"}`);
   const rec={text,score:Math.max(0,Math.min(10,Math.round(+r.score||0))),verdict:String(r.verdict||""),good:N(r.good).map(String),missing:N(r.missing).map(String),better:String(r.better||"")};
   st.iq[i]=rec;markDay();save();fb.innerHTML=iqFeedback(rec);refreshGate();
  }catch(e){fb.innerHTML=`<div class="box">${esc(aiErr(e))}</div>`;if(e&&e.code==="none"){st.iq[i]={text};save();refreshGate();}}
  b.disabled=false;b.textContent="Review my answer";},
 async acheck(){const ed=$('.ed[data-ed="asg"]');const out=await runEd(ed);const ev=evalChecks(out,curL.assignment.checks);showChecks(ed,ev,"Auto-check passed. Now submit it for mentor review.");
  const st=LS(cur.id);st.assign.auto=ev.pass;save();refreshGate();return {out,ev};},
 async areview(b){b.disabled=true;b.textContent="Running your code...";const st=LS(cur.id),a=curL.assignment,code=$('.ed[data-ed="asg"] .src').value;
  const {out,ev}=await acts.acheck();b.textContent="Mentor is reviewing...";
  try{const r=await askAI(`You are a senior Forward Deployed AI Engineer reviewing a beginner's assignment for Lesson ${cur.id}: ${cur.t}.
Assignment: ${a.title} - ${a.brief}
Requirements:
${a.req.map(x=>"- "+x).join("\n")}
Expected output:
${a.expected}
Student code:
\`\`\`python
${code}
\`\`\`
Actual output when run:
${out.slice(0,4000)}
Automatic checks: ${ev.res.map(x=>(x.ok?"PASS ":"FAIL ")+x.t).join("; ")}
Rules: verdict "PASS" only if the code runs without errors, meets every requirement, and uses the skills this lesson teaches. Otherwise "REVISE". Point to exact line numbers. Simple English, encouraging but honest.
Return JSON only: {"verdict":"PASS|REVISE","score":0,"summary":"1-2 sentences","good":["..."],"issues":[{"where":"line N or area","problem":"...","fix":"..."}],"next":"one concrete improvement for next time"}`);
   const v=String(r.verdict||"").toUpperCase().includes("PASS")&&!isErr(out)?"PASS":"REVISE";
   st.assign=Object.assign(st.assign,{verdict:v,score:Math.max(0,Math.min(10,Math.round(+r.score||0))),summary:String(r.summary||""),good:N(r.good).map(String),issues:N(r.issues).map(x=>({where:String(x.where||""),problem:String(x.problem||""),fix:String(x.fix||"")})),next:String(r.next||""),code});
   markDay();save();$("#arev").innerHTML=reviewHTML(st.assign);if(v==="PASS")$("#asol").hidden=false;refreshGate();
  }catch(e){$("#arev").innerHTML=`<div class="box">${esc(aiErr(e))}</div>`;if(e&&e.code==="none"&&ev.pass)$("#asol").hidden=false;}
  b.disabled=false;b.textContent="Submit for mentor review";},
 qreset(){const f=$("#quiz");f.reset();$$(".opt",f).forEach(o=>o.classList.remove("right","wrong"));$$(".why2",f).forEach(w=>w.hidden=true);$("#qscore").textContent="";f.scrollIntoView({behavior:"smooth"});},
 async ask(b){const q=$("#askq").value.trim();if(!q)return;const h=chats[cur.id]=chats[cur.id]||[];const tg=$("#tangl").checked;
  h.push({role:"user",content:q});$("#askq").value="";renderChat();const c=$("#chat");const bub=document.createElement("div");bub.className="msg a";bub.textContent="Thinking...";c.append(bub);b.disabled=true;
  const sys=`You are a patient senior Forward Deployed AI Engineer mentoring a learner on Lesson ${cur.id}: ${cur.t} (Module ${cur.m+1}: ${cur.mt}). The learner works in logistics and SAP finance support in India. Answer ${tg?"in Tanglish (Tamil words written in English letters, mixed with English; keep technical terms in English)":"in simple, clear English"}. Teach hint-first, like Brilliant: do NOT hand over the full answer or full corrected code straight away. First ask one guiding question or give the smallest useful hint, and let them try. Only give the complete answer when they say they have tried and ask for it. Keep it under 150 words. Use one small practical example when it helps. If they share code or an error, point to the line to look at. Use triple-backtick blocks for code.`;
  const msgs=h.map((m,i)=>({role:m.role,content:i===0?sys+"\n\nQuestion: "+m.content:m.content}));
  try{const ai=await getAI();if(!ai)throw {code:"none"};const txt=await ai.text(msgs,({text})=>{bub.innerHTML=md(text);});h.push({role:"assistant",content:txt});renderChat();markDay();save();header();}
  catch(e){h.pop();bub.textContent=aiErr(e);}b.disabled=false;},
 gen(){generate();},
 fplay(b){const f=b.closest(".flow");if(f._t)FL.stop(f,"Play steps ▸");else FL.play(f);},
 fnext(b){const f=b.closest(".flow");FL.stop(f,"Play steps ▸");const n=$$(".node",f).length;let i=+f.dataset.at;i=isNaN(i)?0:i+1;if(i>=n){FL.done(f);FL.stop(f,"Replay");}else FL.show(f,i);},
 fprev(b){const f=b.closest(".flow");FL.stop(f,"Play steps ▸");const n=$$(".node",f).length;let i=+f.dataset.at;i=isNaN(i)?0:Math.max(0,Math.min(i,n)-1);FL.show(f,i);},
 stpgo(b){const el=b.closest("[data-stp]");el._user=true;ST.stop(el);ST.show(el,+b.dataset.i);},
 stpnext(b){const el=b.closest("[data-stp]");el._user=true;ST.stop(el);ST.show(el,(+el.dataset.at||0)+1);},
 stpprev(b){const el=b.closest("[data-stp]");el._user=true;ST.stop(el);ST.show(el,(+el.dataset.at||0)-1);},
 stpplay(b){const el=b.closest("[data-stp]");if(el._t){el._user=true;ST.stop(el);}else{el._user=false;ST.play(el);}},
 exportp(){copy(JSON.stringify(P));},
 importp(){const t=$("#impt").value.trim();let o=null;try{o=JSON.parse(t)}catch{}
  if(!o||typeof o!=="object"||!o.lessons){toast("That doesn't look like an FDE Path backup.");return;}
  P=o;P.lessons=P.lessons||{};P.days=Array.isArray(P.days)?P.days:[];save();toast("Progress restored");route();},
 mode(b){const st=LS(cur.id);st.mode=b.dataset.m;save();renderLesson();const s=$(".seg");if(s)s.scrollIntoView({block:"start"});},
 next(){const n=LESSONS[idx(cur.id)+1];if(n)location.hash="l-"+key(n.id);},
 copywork(){const st=LS(cur.id),L=curL;let t=`FDE Path - Lesson ${cur.id}: ${cur.t} - my work for review\n\nAssessment best score: ${Math.round((st.quiz.best||0)*100)}%\nDebugging fixed: ${L.debug.map((d,i)=>st.debug[i]?i+1:null).filter(Boolean).join(", ")||"none"} of ${L.debug.length}\n\nINTERVIEW ANSWERS\n`;
  L.interview.forEach((q,i)=>{const r=st.iq[i]||{};t+=`\nQ${i+1}. ${q.q}\nMy answer: ${r.text||"(not answered)"}${r.score!=null?`\nMentor score: ${r.score}/10`:""}\n`;});
  t+=`\nASSIGNMENT: ${L.assignment.title}\n\`\`\`python\n${st.code.asg||$('.ed[data-ed="asg"] .src')?.value||""}\n\`\`\`\n${st.assign.verdict?"Mentor verdict: "+st.assign.verdict:""}\n\nPlease review my answers and code before I move to the next lesson.`;copy(t);}
};
if(window.FDECLASS)Object.assign(acts,FDECLASS.acts);
/* ---------- AI Classroom (js/classroom.js) ---------- */
function renderClassroom(id){if(id&&idx(id)<0)id=null;FDECLASS.render($("#main"),{P:()=>P,save,header,markDay,addXP,getAI,aiErr,md,toast,key,LESSONS,COURSE,lessonData,defaultId:()=>nextLesson().id},id);}
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const f=acts[b.dataset.act];if(f){e.preventDefault();f(b);}});
document.addEventListener("submit",e=>{if(e.target.id!=="quiz")return;e.preventDefault();const f=e.target,L=curL,st=LS(cur.id);let right=0;const ans={};
 for(const fs of $$(".q",f)){const i=+fs.dataset.i,sel=$("input:checked",fs);if(!sel){toast(`Answer question ${i+1} first`);fs.scrollIntoView({behavior:"smooth",block:"center"});return;}ans[i]=+sel.value;}
 $$(".q",f).forEach(fs=>{const i=+fs.dataset.i,q=L.quiz[i];$$(".opt",fs).forEach((o,j)=>{o.classList.remove("right","wrong");if(j===q.a)o.classList.add("right");else if(j===ans[i])o.classList.add("wrong");});$(".why2",fs).hidden=false;if(ans[i]===q.a)right++;});
 const sc=right/L.quiz.length;st.quiz.last=sc;st.quiz.best=Math.max(st.quiz.best||0,sc);markDay();save();
 $("#qscore").textContent=`${right}/${L.quiz.length} - ${sc>=0.7?"passed":"70% needed, review and retake"}`;refreshGate();});
let typeT=null;
document.addEventListener("input",e=>{const t=e.target;if(t.id==="gq"){drawGloss(t.value);return;}if(t.id==="impt")return;if(!cur)return;
 const ed=t.closest(".ed[data-keep]");if(ed&&t.classList.contains("src")){LS(cur.id).code[ed.dataset.ed]=t.value;clearTimeout(typeT);typeT=setTimeout(save,800);}
 if(t.classList.contains("ans")){const st=LS(cur.id),i=t.dataset.i;st.iq[i]=Object.assign({},st.iq[i]||{},{text:t.value});clearTimeout(typeT);typeT=setTimeout(()=>{save();if(SAMPLE===null)refreshGate();},800);}});
document.addEventListener("keydown",e=>{const t=e.target;if(!t.classList||!t.classList.contains("src"))return;
 if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();runEd(t.closest(".ed"));return;}
 const s=t.selectionStart,v=t.value;
 if(e.key==="Tab"&&!e.shiftKey&&s===t.selectionEnd){e.preventDefault();t.setRangeText("    ",s,s,"end");t.dispatchEvent(new Event("input",{bubbles:true}));}
 else if(e.key==="Enter"&&!e.shiftKey&&!e.altKey){const ls=v.lastIndexOf("\n",s-1)+1,line=v.slice(ls,s),ind=(line.match(/^ */)||[""])[0]+(/:\s*$/.test(line)?"    ":"");if(ind){e.preventDefault();t.setRangeText("\n"+ind,s,t.selectionEnd,"end");t.dispatchEvent(new Event("input",{bubbles:true}));}}});
new ResizeObserver(()=>document.documentElement.style.setProperty("--toph",$("#top").offsetHeight+"px")).observe($("#top"));


/* ---------- website: visuals ---------- */
const TS='viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
const TICON=[
 `<svg ${TS}><path d="M11 9l-7 7 7 7M21 9l7 7-7 7M18 6l-4 20"/></svg>`,
 `<svg ${TS}><ellipse cx="16" cy="8" rx="10" ry="4"/><path d="M6 8v16c0 2.2 4.5 4 10 4s10-1.8 10-4V8M6 16c0 2.2 4.5 4 10 4s10-1.8 10-4"/></svg>`,
 `<svg ${TS}><rect x="8" y="8" width="16" height="16" rx="3"/><path d="M12 4v4M20 4v4M12 24v4M20 24v4M4 12h4M4 20h4M24 12h4M24 20h4M13 16h6"/></svg>`,
 `<svg ${TS}><rect x="7" y="10" width="18" height="14" rx="4"/><path d="M16 5v5M12 16h.01M20 16h.01M12 20h8"/><circle cx="16" cy="4" r="1.5"/></svg>`,
 `<svg ${TS}><path d="M16 3l10 4v8c0 7-4.5 11-10 14C10.5 26 6 22 6 15V7z"/><path d="M11.5 15.5l3 3 6-6"/></svg>`,
 `<svg ${TS}><path d="M4 26h24"/><rect x="7" y="15" width="4" height="8" rx="1"/><rect x="14" y="10" width="4" height="13" rx="1"/><rect x="21" y="5" width="4" height="18" rx="1"/></svg>`,
 `<svg ${TS}><path d="M10 4h12v8a6 6 0 01-12 0z"/><path d="M10 7H5v2a4 4 0 004 4M22 7h5v2a4 4 0 01-4 4M16 18v5M11 28h10M13 23h6"/></svg>`
];
const SV=b=>`<svg class="art" viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
const ART={
 doc:SV('<rect x="28" y="16" width="64" height="88" rx="10"/><path class="type" d="M40 40h40"/><path class="type b" d="M40 58h32"/><path class="type c" d="M40 76h40"/>'),
 tag:SV('<g class="bob"><path d="M20 50l30-30h40v40L60 90z"/><circle cx="76" cy="34" r="6"/></g><path class="type" d="M44 62l14-14"/>'),
 shapes:SV('<circle class="a1" cx="34" cy="40" r="16"/><rect class="a2" x="66" y="24" width="32" height="32" rx="6"/><path class="a3" d="M60 70l20 34H40z"/>'),
 decide:SV('<path d="M60 14l26 26-26 26-26-26z"/><path d="M60 66v12M60 78L30 100M60 78l30 22"/><circle class="a1" cx="30" cy="100" r="6" fill="currentColor"/><circle class="a3" cx="90" cy="100" r="6" fill="currentColor"/>'),
 loop:SV('<g class="spin"><path d="M60 22a38 38 0 0136 26"/><path d="M96 34v14H82"/><path d="M60 98a38 38 0 01-36-26"/><path d="M24 86V72h14"/></g><circle cx="60" cy="60" r="8" fill="currentColor"/>'),
 report:SV('<rect x="24" y="18" width="72" height="84" rx="10"/><path d="M38 40h44M38 54h30"/><path class="type" d="M42 78l10 10 24-24"/>'),
 db:SV('<ellipse cx="60" cy="28" rx="32" ry="12"/><path d="M28 28v64c0 6.6 14 12 32 12s32-5.4 32-12V28"/><path class="a1" d="M28 50c0 6.6 14 12 32 12s32-5.4 32-12"/><path class="a2" d="M28 72c0 6.6 14 12 32 12s32-5.4 32-12"/>'),
 api:SV('<rect x="10" y="40" width="34" height="40" rx="8"/><rect x="76" y="40" width="34" height="40" rx="8"/><path d="M44 60h32" stroke-dasharray="4 6"/><circle r="6" fill="currentColor" stroke="none"><animateMotion dur="1.8s" repeatCount="indefinite" path="M44 60H76"/></circle>'),
 robot:SV('<g class="bob"><rect x="28" y="36" width="64" height="52" rx="14"/><path d="M60 22v14"/><circle cx="60" cy="18" r="4"/><circle class="a1" cx="46" cy="60" r="5" fill="currentColor"/><circle class="a2" cx="74" cy="60" r="5" fill="currentColor"/><path d="M48 76h24"/></g><path d="M28 62H16M92 62h12"/>'),
 chip:SV('<rect x="34" y="34" width="52" height="52" rx="8"/><path d="M48 20v14M60 20v14M72 20v14M48 86v14M60 86v14M72 86v14M20 48h14M20 60h14M20 72h14M86 48h14M86 60h14M86 72h14"/><circle class="a1" cx="60" cy="60" r="9" fill="currentColor"/>'),
 shield:SV('<path d="M60 12l38 14v30c0 26-16 42-38 52C38 98 22 82 22 56V26z"/><path class="type" d="M44 60l12 12 22-24"/>'),
 cloud:SV('<path d="M34 84h52a18 18 0 000-36 26 26 0 00-50-6A20 20 0 0034 84z"/><g class="bob"><path d="M60 100V66M48 78l12-12 12 12"/></g>'),
 bug:SV('<ellipse cx="60" cy="66" rx="22" ry="28"/><path d="M60 38v56M38 56H22M38 76H22M82 56h16M82 76h16M48 30l-8-10M72 30l8-10"/><circle class="a1" cx="52" cy="58" r="3" fill="currentColor"/>'),
 mic:SV('<rect x="46" y="16" width="28" height="52" rx="14"/><path d="M32 58a28 28 0 0056 0M60 86v18M46 104h28"/><path class="a1" d="M18 48v20"/><path class="a2" d="M102 48v20"/>'),
 unlock:SV('<rect x="26" y="54" width="68" height="50" rx="10"/><g class="bob"><path d="M42 54V38a18 18 0 0135-6"/></g><circle cx="60" cy="78" r="6" fill="currentColor"/>'),
 eye:SV('<path d="M10 60s18-32 50-32 50 32 50 32-18 32-50 32S10 60 10 60z"/><circle class="a1" cx="60" cy="60" r="14"/><circle cx="60" cy="60" r="5" fill="currentColor"/>'),
 wrench:SV('<g class="bob"><path d="M78 18a22 22 0 00-24 30L20 82a8 8 0 0012 12l34-34a22 22 0 0030-24l-14 14-12-2-2-12z"/></g>'),
 person:SV('<circle cx="60" cy="38" r="16"/><path d="M28 100c4-20 16-30 32-30s28 10 32 30"/><path class="a2" d="M92 30l8-8M96 44h10"/>')
};
const ARTKEYS=[[/recipe|line by line|top to bottom/i,"doc"],[/label|variable|name/i,"tag"],[/\btype|shape|struct|class|object/i,"shapes"],[/rule|decid|condition|branch|choose|plan/i,"decide"],[/loop|repeat|retry|iterat/i,"loop"],[/output|report|result|trust|deliver/i,"report"],
 [/sql|data|table|pandas|database|vector|etl|record|excel|csv|json|file/i,"db"],[/api|http|request|webhook|rest|integrat|connect|mcp|protocol/i,"api"],[/agent|tool|bot|autom|workflow/i,"robot"],[/llm|model|token|prompt|embedding|neural|context|fine/i,"chip"],
 [/secur|secret|auth|privacy|pii|guard|safe|access/i,"shield"],[/deploy|docker|cloud|ci\/cd|ship|host|server/i,"cloud"],[/test|eval|check|valid|verify|metric/i,"report"],[/bug|debug|error|fail|incident/i,"bug"],[/customer|user|stakeholder|business|people|team/i,"person"]];
const CYCLE=["doc","tag","shapes","decide","loop","report","chip","api"];
function artFor(t,i){for(const [re,k] of ARTKEYS)if(re.test(t))return ART[k];return ART[CYCLE[i%CYCLE.length]];}

function stepper(steps,dur){const n=steps.length;return `<div class="stp" data-stp data-dur="${dur||4800}"><div class="stp-rail"><div class="stp-fill"></div>${steps.map((s,i)=>`<button class="stp-dot" data-act="stpgo" data-i="${i}" aria-label="Step ${i+1}: ${esc(s.t)}"><span class="n">${i+1}</span><span class="l">${esc(s.t)}</span></button>`).join("")}</div>
 <div class="stp-stage">${steps.map((s,i)=>`<article class="stp-card" data-i="${i}" ${i?"hidden":""}><div class="stp-art">${s.art||artFor(s.t,i)}</div><div><p class="stp-k">Step ${i+1} of ${n}</p><h3>${esc(s.t)}</h3><p>${fmt(s.d)}</p></div></article>`).join("")}</div>
 <div class="stp-ctl"><button data-act="stpprev" aria-label="Previous step">&lsaquo; Back</button><button data-act="stpplay">Play</button><button data-act="stpnext" aria-label="Next step">Next &rsaquo;</button><div class="stp-bar"><i></i></div></div></div>`;}
const ST={
 show(el,i){const cards=$$(".stp-card",el),dots=$$(".stp-dot",el),n=cards.length;i=((i%n)+n)%n;el.dataset.at=i;
  cards.forEach((c,j)=>{const on=j===i;c.hidden=!on;c.classList.remove("show");if(on){void c.offsetWidth;c.classList.add("show");}});
  dots.forEach((d,j)=>{d.classList.toggle("on",j===i);d.classList.toggle("past",j<i);});
  const d0=dots[0],di=dots[i],c0=d0.offsetLeft+d0.offsetWidth/2,f=$(".stp-fill",el),l=$(".stp-line",el);
  const cl=dots[n-1].offsetLeft+dots[n-1].offsetWidth/2;f.style.left=c0+"px";f.style.width=Math.max(0,di.offsetLeft+di.offsetWidth/2-c0)+"px";if(l){l.style.left=c0+"px";l.style.width=Math.max(0,cl-c0)+"px";}
  const bar=$(".stp-bar i",el);bar.style.animation="none";void bar.offsetWidth;bar.style.animation="";},
 play(el){ST.stop(el);el.classList.add("play");el.style.setProperty("--dur",(+el.dataset.dur/1000)+"s");$('[data-act="stpplay"]',el).textContent="Pause";ST.show(el,+el.dataset.at||0);
  el._t=setInterval(()=>{if(!el.isConnected){clearInterval(el._t);return;}ST.show(el,(+el.dataset.at||0)+1);},+el.dataset.dur);},
 stop(el){clearInterval(el._t);el._t=null;el.classList.remove("play");const b=$('[data-act="stpplay"]',el);if(b)b.textContent="Play";}
};
const RM=()=>!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
let stpIO=null,revIO=null;
function initSteppers(){if(stpIO)stpIO.disconnect();
 stpIO="IntersectionObserver" in window?new IntersectionObserver(es=>es.forEach(e=>{const el=e.target;if(e.isIntersecting){if(!el._user&&!RM())ST.play(el);}else ST.stop(el);}),{threshold:.45}):null;
 $$("[data-stp]").forEach(el=>{if(!$(".stp-line",el)){const l=document.createElement("div");l.className="stp-line";l.style.cssText="position:absolute;top:25px;height:3px;border-radius:3px;background:var(--line)";$(".stp-rail",el).prepend(l);}ST.show(el,0);if(stpIO)stpIO.observe(el);});
 if(revIO)revIO.disconnect();revIO="IntersectionObserver" in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");revIO.unobserve(e.target);}}),{threshold:.2}):null;
 $$(".reveal").forEach(r=>revIO?revIO.observe(r):r.classList.add("in"));
 $$("svg.pipe").forEach(s=>{if(RM()&&s.pauseAnimations)s.pauseAnimations();});}
addEventListener("resize",()=>$$("[data-stp]").forEach(el=>ST.show(el,+el.dataset.at||0)));
function afterRender(){initSteppers();if(typeof watchFlows==="function")watchFlows();}
function confetti(){if(RM())return;const c=document.createElement("div");c.className="confetti";const cols=["#1d2bd8","#19c98f","#aab3ff","#ff6b4a","#ffd166"];
 for(let i=0;i<70;i++){const s=document.createElement("i");s.style.left=Math.random()*100+"%";s.style.background=cols[i%5];s.style.animationDelay=(Math.random()*.7)+"s";s.style.animationDuration=(2+Math.random()*1.4)+"s";c.append(s);}
 document.body.append(c);setTimeout(()=>c.remove(),4200);}

const ring=(p,cls)=>`<svg class="ring ${cls||""}" viewBox="0 0 120 120" role="img" aria-label="${p}% complete"><circle class="bgc" cx="60" cy="60" r="50"/><circle class="fgc" cx="60" cy="60" r="50" stroke-dasharray="314.16" stroke-dashoffset="${(314.16*(1-p/100)).toFixed(1)}"/><text x="60" y="60">${p}%</text></svg>`;
const doneCount=()=>LESSONS.filter(x=>isDone(x.id)).length;
const pctAll=()=>Math.round(doneCount()/LESSONS.length*100);
const nextLesson=()=>LESSONS.find((x,i)=>unlocked(i)&&!isDone(x.id))||LESSONS[LESSONS.length-1];
const TK=Object.keys(TRACKS).map(Number).sort((a,b)=>a-b);
const trackRanges=()=>TK.map((k,i)=>{const e=i+1<TK.length?TK[i+1]:COURSE.length;const mods=[];for(let m=k;m<e;m++)mods.push(m);return {t:TRACKS[k],mods};});
const trackOf=mi=>{let t=0;TK.forEach((k,i)=>{if(mi>=k)t=i;});return t;};
const modLessons=mi=>LESSONS.filter(x=>x.m===mi);
const modDone=mi=>modLessons(mi).filter(x=>isDone(x.id)).length;
const modOpen=mi=>unlocked(idx(modLessons(mi)[0].id));

const ico=(i,x,y)=>TICON[i].replace("<svg ",`<svg x="${x}" y="${y}" width="26" height="26" style="color:#fff" `);
const PN=[[20,30,"Customer data","ERP · Excel · TMS",1],[380,30,"Python","clean · validate",0],[20,190,"LLM + RAG","answers from docs",2],[380,190,"Agent + tools","acts via APIs",3],[200,350,"Business user","decides faster",5]];
const PP=["M180 62H380","M460 94C460 160 100 120 100 190","M180 222H380","M460 254C460 330 420 382 360 382"];
const PIPE=`<svg class="pipe" viewBox="0 0 560 430" role="img" aria-label="Animated pipeline: customer data flows through Python, an LLM with RAG and an AI agent to a business user">
${PP.map(d=>`<path class="ln" d="${d}"/>`).join("")}
<rect class="glow" x="10" y="180" width="180" height="84" rx="18" fill="none" stroke="#19c98f" stroke-width="2"/>
${PN.map(([x,y,a,b,ic])=>`<g class="nd"><rect x="${x}" y="${y}" width="160" height="64" rx="14"/>${ico(ic,x+12,y+19)}<text x="${x+48}" y="${y+28}">${a}</text><text class="s" x="${x+48}" y="${y+47}">${b}</text></g>`).join("")}
${PP.map((d,i)=>[0,1].map(k=>`<circle class="${k?"pk2":"pk"}" r="${k?4:6}"><animateMotion dur="2.4s" begin="-${(i*0.6+k*1.2).toFixed(1)}s" repeatCount="indefinite" path="${d}"/></circle>`).join("")).join("")}
</svg>`;
const HOWSTEPS=[
 {t:"High level",d:"Start with the animated visual journey, the architecture diagrams, key insights and the glossary. Get the big picture before you write any code.",art:ART.eye},
 {t:"Under the hood",d:"Go through the concepts in depth, with runnable Python examples you can change and run right in the page.",art:ART.wrench},
 {t:"Build & debug",d:"Follow the step-by-step build, then fix real beginner bugs in the debugging lab.",art:ART.bug},
 {t:"Visualize in 2D and 3D",d:"Press **Visualize** on any code to step through it line by line, then **3D view** to watch the flow, conditions and variables as an animated 3D scene.",art:ART.loop},
 {t:"Prove it",d:"Answer 5 interview questions out loud or in writing, submit your assignment for code review, and pass the assessment.",art:ART.mic},
 {t:"Interactive cards",d:"Bite-size cards, one idea per screen, each with a quick tap-to-answer check. Wrong answers get a nudge, not a penalty.",art:ART.shapes},
 {t:"Unlock the next lesson",d:"When the checklist is complete, the next lesson unlocks. No skipping, so every skill builds on the one before.",art:ART.unlock}];
const WRAP=(inner,max)=>`<section class="band"><div class="wrap" ${max?`style="max-width:${max}px"`:""}>${inner}</div></section>`;

function trackCards(){return trackRanges().map((tr,ti)=>{const ls=tr.mods.flatMap(modLessons),d=ls.filter(x=>isDone(x.id)).length;
 return `<a class="tcard reveal" href="#m-${tr.mods[0]+1}"><span class="tico">${TICON[ti]}</span><p class="kick" style="margin:4px 0 0">Track ${ti+1}</p><h3>${esc(tr.t)}</h3><ul>${tr.mods.map(m=>`<li>${esc(COURSE[m].t)}</li>`).join("")}</ul><div class="pbar"><i style="width:${ls.length?d/ls.length*100:0}%"></i></div><div class="pmeta"><span>${d} of ${ls.length} lessons</span><span>Modules ${tr.mods[0]+1}${tr.mods.length>1?"-"+(tr.mods[tr.mods.length-1]+1):""}</span></div></a>`;}).join("");}

/* ---------- hand-drawn home hero ---------- */
const SKFIG=`<svg class="sk-fig" viewBox="0 -50 400 400" role="img" aria-label="Illustration: a learner smiling at a laptop with an idea bulb above, books and a filter-coffee tumbler on the desk">
<defs><filter id="skrough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter></defs>
<g filter="url(#skrough)" stroke="var(--sk-ink)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
 <g class="sk-bulb"><path class="sk-rays" d="M200 -44v-8M168 -30l-7-7M232 -30l7-7M158 -2h-10M242 -2h10" fill="none"/>
  <path d="M200 -30c-17 0-27 12-27 25 0 10 6 15 10 21v8h34v-8c4-6 10-11 10-21 0-13-10-25-27-25z" fill="var(--sk-amber)"/><path d="M186 32h28M190 40h20" fill="none"/><path d="M193 6l7-10 7 10" fill="none" stroke-width="2.4"/></g>
 <path d="M16 318Q200 300 384 318L388 334Q200 350 12 334Z" fill="var(--sk-desk)"/>
 <rect x="34" y="266" width="76" height="15" rx="3" fill="var(--sk-sky)"/><rect x="42" y="281" width="68" height="15" rx="3" fill="var(--sk-amber)"/><rect x="30" y="296" width="80" height="16" rx="3" fill="var(--sk-coral)"/>
 <path d="M46 274h30M54 289h26M44 305h34" stroke-width="2" fill="none" opacity=".5"/>
 <path d="M110 318C110 262 140 236 172 230H228C260 236 290 262 290 318Z" fill="var(--sk-hood)"/>
 <path d="M172 230c8 14 48 14 56 0" fill="none" stroke-width="2.6"/><path d="M188 240v24M212 240v24" stroke="#fff" stroke-width="2.4"/>
 <path d="M184 204v28h32v-28" fill="var(--sk-skin)"/>
 <ellipse cx="151" cy="168" rx="9" ry="13" fill="var(--sk-skin)"/><ellipse cx="249" cy="168" rx="9" ry="13" fill="var(--sk-skin)"/>
 <path d="M153 152C153 112 247 112 247 152C249 196 228 214 200 214C172 214 151 196 153 152Z" fill="var(--sk-skin)"/>
 <path d="M147 158C138 112 170 90 204 92C240 90 264 116 253 158C248 140 238 128 224 124C208 138 180 140 166 126C157 134 151 146 147 158Z" fill="var(--sk-hair)"/>
 <circle cx="168" cy="188" r="7" fill="var(--sk-coral)" stroke="none" opacity=".35"/><circle cx="232" cy="188" r="7" fill="var(--sk-coral)" stroke="none" opacity=".35"/>
 <rect x="160" y="150" width="34" height="26" rx="10" fill="#ffffff40" stroke-width="2.6"/><rect x="206" y="150" width="34" height="26" rx="10" fill="#ffffff40" stroke-width="2.6"/><path d="M194 160q6-5 12 0" fill="none" stroke-width="2.4"/>
 <circle cx="177" cy="163" r="3.6" fill="var(--sk-ink)" stroke="none"/><circle cx="223" cy="163" r="3.6" fill="var(--sk-ink)" stroke="none"/>
 <path d="M164 141q12-6 24 0M212 141q12-6 24 0" fill="none"/><path d="M186 192q14 12 28 0" fill="none"/>
 <path d="M130 318L143 240H257L270 318Z" fill="var(--sk-laptop)"/>
 <path d="M186 286c6 0 6-14 14-14s8 14 14 14" fill="none" stroke="var(--sk-logo)" stroke-width="3.4"/><circle cx="186" cy="286" r="3" fill="var(--sk-logo)" stroke="none"/><circle cx="214" cy="286" r="3" fill="var(--sk-logo)" stroke="none"/>
 <ellipse cx="128" cy="314" rx="15" ry="9" fill="var(--sk-skin)"/><ellipse cx="272" cy="314" rx="15" ry="9" fill="var(--sk-skin)"/>
 <path d="M300 302H364L358 322H306Z" fill="var(--sk-steel)"/><path d="M312 258H352L347 304H317Z" fill="var(--sk-steel)"/><path d="M314 270h36" fill="none" stroke-width="2"/>
 <path class="sk-steam" d="M324 248q-7-10 0-18t0-18" fill="none" stroke-width="2.4"/><path class="sk-steam s2" d="M340 248q-7-10 0-18t0-18" fill="none" stroke-width="2.4"/>
</g>
<path class="sk-spark" d="M96 120l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="var(--sk-amber)" stroke="var(--sk-ink)" stroke-width="2"/>
<path class="sk-spark s2" d="M310 70l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="var(--sk-coral)" stroke="var(--sk-ink)" stroke-width="2"/>
</svg>`;
const SKART={
 py:`<rect x="6" y="6" width="148" height="84" rx="12" fill="var(--sk-code)"/><circle cx="20" cy="19" r="4" fill="#ff7a59" stroke="none"/><circle cx="32" cy="19" r="4" fill="#ffbe3d" stroke="none"/><circle cx="44" cy="19" r="4" fill="#9aa6ff" stroke="none"/>
  <g stroke-width="4.5"><path d="M20 36h34" stroke="#ffbe3d"/><path d="M62 36h28" stroke="#9aa6ff"/><path d="M30 49h52" stroke="#ff7a59"/><path d="M30 62h30" stroke="#dfe3ff"/><path d="M66 62h24" stroke="#ffbe3d"/><path d="M20 75h46" stroke="#9aa6ff"/></g>
  <rect x="110" y="52" width="38" height="30" rx="8" fill="var(--sk-amber)"/><text x="129" y="73" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="700" font-size="16" fill="#23264a" stroke="none">py</text>`,
 sql:`<rect x="8" y="8" width="120" height="76" rx="10" fill="var(--sk-card)"/><path d="M8 26h120" /><rect x="8" y="8" width="120" height="18" rx="9" fill="var(--sk-acc)"/><path d="M8 44h120M8 62h120M48 26v58M88 26v58" stroke-width="2"/>
  <rect x="56" y="48" width="28" height="10" rx="3" fill="var(--sk-amber)" stroke="none" opacity=".8"/><rect x="96" y="58" width="58" height="24" rx="8" fill="var(--sk-coral)"/><text x="125" y="75" text-anchor="middle" font-family="JetBrains Mono,monospace" font-weight="700" font-size="11" fill="#fff" stroke="none">SELECT</text>`,
 rag:`<path d="M18 8h62l18 18v62H18z" fill="var(--sk-card)"/><path d="M80 8v18h18" fill="none"/><path d="M30 40h50M30 52h56M30 64h36" stroke-width="2.5"/><path d="M30 40h28" stroke="var(--sk-amber)" stroke-width="5" opacity=".7"/>
  <circle cx="110" cy="58" r="20" fill="var(--sk-sky)"/><path d="M124 72l16 16" stroke-width="5"/><path class="sk-spark" d="M140 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="var(--sk-amber)" stroke-width="2"/>`,
 agent:`<path d="M96 10h52a8 8 0 0 1 8 8v20a8 8 0 0 1-8 8h-34l-12 10v-10h-6a8 8 0 0 1-8-8v-20a8 8 0 0 1 8-8z" fill="var(--sk-card)"/><circle cx="108" cy="28" r="3" fill="var(--sk-ink)" stroke="none"/><circle cx="122" cy="28" r="3" fill="var(--sk-ink)" stroke="none"/><circle cx="136" cy="28" r="3" fill="var(--sk-ink)" stroke="none"/>
  <path d="M48 22v-10"/><circle cx="48" cy="9" r="5" fill="var(--sk-coral)"/><rect x="20" y="22" width="56" height="44" rx="14" fill="var(--sk-card)"/><rect x="28" y="30" width="40" height="26" rx="9" fill="var(--sk-code)"/><circle cx="40" cy="43" r="4.5" fill="#9aa6ff" stroke="none"/><circle cx="56" cy="43" r="4.5" fill="#9aa6ff" stroke="none"/>
  <rect x="30" y="66" width="36" height="22" rx="8" fill="var(--sk-acc)"/><path class="sk-wave" d="M76 72l14-14" stroke-width="5"/>`,
 deploy:`<path d="M34 70a18 18 0 0 1 2-36 26 26 0 0 1 50-6 20 20 0 0 1 32 16 14 14 0 0 1 2 26z" fill="var(--sk-sky)"/><path d="M78 62V36M66 46l12-12 12 12" fill="none" stroke-width="3.4"/>
  <rect x="112" y="50" width="40" height="38" rx="7" fill="var(--sk-card)"/><path d="M112 63h40M112 76h40" stroke-width="2"/><circle cx="144" cy="57" r="2.5" fill="var(--sk-coral)" stroke="none"/><circle cx="144" cy="70" r="2.5" fill="var(--sk-amber)" stroke="none"/><circle cx="144" cy="83" r="2.5" fill="var(--sk-acc)" stroke="none"/>`};
function skModHref(re){const i=COURSE.findIndex(m=>re.test(m.t));return i<0?"#roadmap":`#m-${i+1}`;}
function skHero(d,p,nx){
 const cards=[["py","Python basics",/python/i,"c1"],["sql","SQL & data",/sql|data/i,"c2"],["rag","LLMs & RAG",/rag|retrieval|llm/i,"c3"],["agent","AI agents",/agent/i,"c4"],["deploy","Deploy for clients",/deploy|production|mlops|cloud/i,"c5"]];
 const art=k=>`<svg viewBox="0 0 160 96" aria-hidden="true" stroke="var(--sk-ink)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none">${SKART[k]}</svg>`;
 return `<section class="sk-hero band"><div class="wrap">
 <div class="sk-copy">
  <p class="sk-kick">Forward Deployed AI Engineer academy</p>
  <h1>Learn AI by <span class="sk-mark">seeing it work<svg viewBox="0 0 220 18" preserveAspectRatio="none" aria-hidden="true"><path d="M4 12C50 4 120 2 216 9" /><path d="M30 15C90 9 150 9 196 13" /></svg></span></h1>
  <p class="sub">${COURSE.length} modules, from Python basics to AI agents and client delivery. Every idea is explained with visuals first - animations, a 3D code theatre, step-by-step pictures - then you build it yourself.</p>
  <div class="acts"><a class="btn pri sk-btn" href="#l-${key(nx.id)}">${d?"Continue":"Start"} Lesson ${nx.id} &rarr;</a><a class="btn sk-btn" href="#placement">${P.placement?"My learning plan":"Take the placement test"}</a></div>
  <div class="sk-stats"><span><b>${COURSE.length}</b> modules</span><span><b>${LESSONS.length}</b> lessons</span><span><b>${p}%</b> done</span></div>
 </div>
 <div class="sk-stage">
  <svg class="sk-arrows" viewBox="0 0 1000 920" preserveAspectRatio="none" aria-hidden="true"><path d="M170 262C120 300 120 330 150 372"/><path d="M836 236C890 270 896 310 862 352"/><path d="M120 594C96 630 110 660 150 690"/><path d="M880 584C912 640 900 700 850 752"/></svg>
  <div class="sk-figwrap">${SKFIG}</div>
  ${cards.map(([k,t,re,c],i)=>`<a class="sk-card ${c}" href="${skModHref(re)}" style="--dl:${i*-1.1}s">${art(k)}<span>${t}</span></a>`).join("")}
  <div class="sk-bub b1"><i aria-hidden="true">&#10003;</i>Explained step by step</div>
  <div class="sk-bub b2"><i aria-hidden="true">&#10003;</i>Watch code run in 3D</div>
 </div></div></section>`;}

function renderHome(){const d=doneCount(),p=pctAll(),nx=nextLesson();const atl=[...new Map(Object.values(ATL).flat().map(a=>[a[1],a])).values()].slice(0,8);
 $("#main").innerHTML=`<div class="skpage">
 ${skHero(d,p,nx)}
 <section class="band"><div class="wrap"><div class="cont reveal">${ring(p)}<div><p class="kick" style="margin:0">Pick up where you left off</p><h3 style="margin:4px 0">Lesson ${nx.id}: ${esc(nx.t)}</h3><p style="margin:0;color:var(--mut)">Module ${nx.m+1} &middot; ${esc(nx.mt)} &middot; ${streak()}-day streak</p></div><a class="btn pri" href="#l-${key(nx.id)}">Open lesson &rarr;</a></div></div></section>
 <section class="band" style="padding-top:0"><div class="wrap"><p class="kick">How every lesson works</p><h2>Seven steps from idea to proof</h2><p class="lead">Each lesson follows the same path. It plays by itself, or tap any step.</p>${stepper(HOWSTEPS,5200)}</div></section>
 <section class="band" style="padding-top:0"><div class="wrap"><p class="kick">Practice hub</p><h2>Practise like the real job</h2><p class="lead">Hands-on labs that check what your code actually does - not what you typed.</p><div class="grid3">
  <a class="tcard reveal" href="#sql"><span class="tico">${TICON[1]}</span><h3>SQL Lab</h3><p style="margin:0;color:var(--mut)">${LABS.SQLEX.length} exercises on a freight database: shipments, invoices, carriers. Run queries and check results.</p><div class="pmeta"><span>${Object.values(P.sql||{}).filter(Boolean).length} of ${LABS.SQLEX.length} solved</span></div></a>
  <a class="tcard reveal" href="#practice"><span class="tico">${TICON[0]}</span><h3>Coding practice</h3><p style="margin:0;color:var(--mut)">${LABS.PROBLEMS.length} interview problems with hidden tests, step-by-step hints and brute-force vs optimal solutions.</p><div class="pmeta"><span>${Object.values(P.prac||{}).filter(s=>s.solved).length} of ${LABS.PROBLEMS.length} solved</span></div></a>
  <a class="tcard reveal" href="#goals"><span class="tico">${TICON[5]}</span><h3>Goal Planner</h3><p style="margin:0;color:var(--mut)">Set goals for each area of life, break them into monthly milestones and weekly actions, and watch your career goal tick itself as you finish lessons.</p><div class="pmeta"><span>${(P.goals||[]).length} goals &middot; ready-made 6-month plans</span></div></a>
  <a class="tcard reveal" href="#lens"><span class="tico">${TICON[1]||TICON[0]}</span><h3>Business Lens <small class="ln-v2">V2</small></h3><p style="margin:0;color:var(--mut)">Every module's own terms - Python, SQL, Linux, APIs, AI and more - explained with how they work and how banks, shops, hospitals, factories and governments use them.</p><div class="pmeta"><span>17 modules &middot; 102 terms &middot; 10 industries</span></div></a>
  <a class="tcard reveal" href="#cases"><span class="tico">${TICON[6]||TICON[0]}</span><h3>Business Cases</h3><p style="margin:0;color:var(--mut)">All 17 modules solved as real business problems - Order-to-Cash, 3-way match, detention billing, auto-scaling, PII masking and more - with YES/NO business rules and runnable logic.</p><div class="pmeta"><span>${window.FDEX?FDEX.list.filter(f=>/^B/.test(f.id)).length:0} cases &middot; every module</span></div></a>
  <a class="tcard reveal" href="#explorer"><span class="tico">${TICON[4]}</span><h3>Concept Explorer</h3><p style="margin:0;color:var(--mut)">Every lesson - and ${window.FDEX?FDEX.list.filter(f=>/^B/.test(f.id)).length:0} business cases like Order-to-Cash and 3-way match - as an animated system map with business rules, narration and Exam mode.</p><div class="pmeta"><span>${window.FDEX?FDEX.list.length:0} animated flows &middot; Ctrl+K to search</span></div></a>
  <a class="tcard reveal" href="#theatre"><span class="tico">${TICON[3]}</span><h3>3D Code Theatre</h3><p style="margin:0;color:var(--mut)">Watch every line, condition and variable run as an animated 3D scene - loops, ifs, functions and all.</p><div class="pmeta"><span>5 guided examples + your own code</span></div></a>
  <a class="tcard reveal" href="#cards"><span class="tico">${TICON[2]}</span><h3>Flashcards</h3><p style="margin:0;color:var(--mut)">Every glossary term as flip cards with spaced repetition, a Learn quiz and a Match game.</p><div class="pmeta"><span>${glossItems().length} terms</span></div></a>
 </div></div></section>
 <section class="band atlband"><div class="wrap"><p class="kick">The tracks</p><h2>Seven tracks, one career path</h2><p class="lead">Think of a metro map: each track is a line, each module a station. Finish one to reach the next.</p><div class="grid3">${trackCards()}</div></div></section>
 <section class="band"><div class="wrap"><p class="kick">Learn alongside The AI Atlas</p><h2>Go deeper with free visual courses</h2><p class="lead">Modules link to the matching courses on The AI Atlas. When your mentor writes a new lesson, it follows the same High level, then Under the hood style.</p>
  <div class="grid3">${atl.map(([n,s])=>`<a class="atl reveal" href="${ATLAS}${s}/index.html" target="_blank" rel="noopener"><b>${esc(n)} &rarr;</b><span>The AI Atlas</span></a>`).join("")}</div>
  <div class="acts" style="margin-top:18px"><a class="btn" href="${ATLAS}" target="_blank" rel="noopener">Open The AI Atlas &rarr;</a></div></div></section>
 <footer class="foot">FDE Path Academy &middot; Learn it, build it, prove it. Progress is saved to your account inside Claude, or on this device when self-hosted.</footer></div>`;}

function renderRoadmap(){const nx=nextLesson();let h=`<section class="band mhero"><div class="wrap"><div><p class="kick">Your route</p><h1>The roadmap</h1><p class="lead">${TK.length} tracks &middot; ${COURSE.length} modules &middot; ${LESSONS.length} lessons. Your next stop is highlighted. Tap a module to open it.</p></div>${ring(pctAll())}</div></section><section class="band"><div class="metro">`;
 trackRanges().forEach((tr,ti)=>{const all=tr.mods.every(m=>modDone(m)===modLessons(m).length);
  h+=`<div class="station trackhead ${all?"done":""}"><div class="rail"><span class="st-dot">${TICON[ti]}</span></div><div class="st-body"><p class="kick" style="margin:0">Track ${ti+1}</p><h2>${esc(tr.t)}</h2></div></div>`;
  tr.mods.forEach(mi=>{const n=modLessons(mi).length,d=modDone(mi),s=d===n?"done":modOpen(mi)?"open":"locked",here=nx.m===mi&&d<n;
   h+=`<div class="station ${s} ${here?"cur":""} reveal"><div class="rail"><span class="st-dot"></span></div><div class="st-body"><a class="mcard" href="#m-${mi+1}"><div class="row"><b>Module ${mi+1}: ${esc(COURSE[mi].t)}${here?'<span class="here">You are here</span>':""}</b><small>${s==="locked"?"Locked &middot; ":""}${d}/${n} lessons</small></div><div class="pbar" style="margin-top:10px"><i style="width:${d/n*100}%"></i></div></a></div></div>`;});});
 $("#main").innerHTML=h+`</div></section>`;}

function renderModule(mi){const m=COURSE[mi],ls=modLessons(mi),d=modDone(mi),ti=trackOf(mi),p=Math.round(d/ls.length*100);
 $("#main").innerHTML=`<section class="band mhero"><div class="wrap"><div><p class="crumb"><a href="#roadmap">Roadmap</a> / Track ${ti+1}: ${esc(trackRanges()[ti].t)}</p><p class="kick">Module ${mi+1}</p><h1>${esc(m.t)}</h1><p class="lead">${ls.length} lessons. ${d===ls.length?"Module complete - well done.":"Finish each lesson's checklist to unlock the next one."}</p></div>${ring(p)}</div></section>
 ${WRAP(`${ls.map(x=>{const i=idx(x.id),s=isDone(x.id)?"done":unlocked(i)?"open":"locked",ready=BUILT[x.id]||GEN[x.id]||(()=>{try{return localStorage.getItem("fde.gen."+key(x.id))}catch{return null}})();
  return `<a class="lcard ${s} reveal" href="#l-${key(x.id)}"><span class="lnum">${x.id}</span><span><b>${esc(x.t)}</b><br><small style="color:var(--mut)">${s==="done"?"Completed":s==="open"?(ready?"Ready to learn":"Ready - your mentor writes it when you open it"):"Locked - finish the lesson before it"}</small></span><span class="pill ${s==="done"?"ok":s==="open"?"acc":""}">${s==="done"?"Review":s==="open"?"Start":"Locked"}</span></a>`;}).join("")}
  <div class="acts" style="margin-top:18px">${mi>0?`<a class="btn" href="#m-${mi}">&larr; Module ${mi}</a>`:""}${mi<COURSE.length-1?`<a class="btn" href="#m-${mi+2}">Module ${mi+2} &rarr;</a>`:""}</div>
  ${LABS.PAPERS.some(x=>x.m===mi)?`<section class="sec"><h2>Papers for this module</h2><p class="lead">Short reads that explain where these ideas came from. <a href="#papers">All papers</a></p>${LABS.PAPERS.filter(x=>x.m===mi).map(paperCard).join("")}</section>`:""}
  ${window.FDEX?`<section class="sec"><h2>Business cases for this module</h2><p class="lead">Real business processes built on this module's skills - with the business rules as YES/NO decisions and the logic as runnable Python.</p><div class="ex-chips">${FDEX.list.filter(f=>isBiz(f)&&f.m===mi+1).map(f=>`<a class="ex-chip biz" href="#ex-${key(f.id)}"><span class="ex-id">${f.id}</span>${esc(f.t)}</a>`).join("")}</div></section>
  <section class="sec"><h2>Animated concepts</h2><p class="lead">Watch each lesson's idea run before you read it.</p><div class="ex-chips">${ls.map(x=>FDEX.get(x.id)?`<a class="ex-chip" href="#ex-${key(x.id)}"><span class="ex-id">${x.id}</span>${esc(FDEX.get(x.id).t)}</a>`:"").join("")}</div></section>`:""}
  ${atlasHTML(mi)}`,960)}`;}

function renderProgress(){const d=doneCount(),p=pctAll(),days=new Set(P.days);
 const sc=LESSONS.map(x=>[x,P.lessons[key(x.id)]]).filter(([x,s])=>s&&s.quiz&&s.quiz.best);const avg=sc.length?Math.round(sc.reduce((a,[x,s])=>a+s.quiz.best,0)/sc.length*100):0;
 const start=new Date();start.setDate(start.getDate()-start.getDay()-7*15);const cells=[];const t=today();
 for(let i=0;i<16*7;i++){const c=new Date(start);c.setDate(start.getDate()+i);const ds=dstr(c);if(ds>t)break;cells.push(`<i class="${days.has(ds)?"on":""} ${ds===t?"t":""}" title="${ds}"></i>`);}
 $("#main").innerHTML=`<section class="band mhero"><div class="wrap"><div><p class="kick">Dashboard</p><h1>My progress</h1><p class="lead">${d} of ${LESSONS.length} lessons complete. ${d?"Keep the streak going.":"Your first lesson is waiting."}</p></div>${ring(p)}</div></section>
 ${WRAP(`<div class="kpis"><div class="kpi"><b>${d}</b><span>lessons complete</span></div><div class="kpi"><b>${streak()}</b><span>day streak</span></div><div class="kpi"><b>${days.size}</b><span>days studied</span></div><div class="kpi"><b>${sc.length?avg+"%":"-"}</b><span>average best quiz score</span></div></div>
 <h2 style="margin-top:36px">Study calendar</h2><p class="lead">The last 16 weeks. A blue square is a day you ran code, took a quiz or got a review.</p><div class="heat">${cells.join("")}</div>
 <h2 style="margin-top:36px">Tracks</h2>${trackRanges().map((tr,ti)=>{const ls=tr.mods.flatMap(modLessons),dd=ls.filter(x=>isDone(x.id)).length;return `<div class="trow"><span>Track ${ti+1} &middot; ${esc(tr.t)}</span><div class="pbar"><i style="width:${dd/ls.length*100}%"></i></div><span>${dd}/${ls.length}</span></div>`;}).join("")}
 <h2 style="margin-top:36px">Assessment scores</h2>${sc.length?sc.map(([x,s])=>`<div class="trow"><a href="#l-${key(x.id)}">Lesson ${x.id} &middot; ${esc(x.t)}</a><div class="pbar"><i style="width:${s.quiz.best*100}%"></i></div><span>${Math.round(s.quiz.best*100)}%</span></div>`).join(""):`<p class="lead">No assessments taken yet.</p>`}
 <h2 style="margin-top:36px">Badges</h2><p class="lead">Earned by learning, practising and keeping your streak.</p>${badgesHTML()}
 <h2 style="margin-top:36px">Certificates</h2><p class="lead">Finish every lesson in a module to unlock its certificate.</p><div class="acts">${COURSE.map((m,mi)=>modDone(mi)===modLessons(mi).length?`<a class="btn pri" href="#cert-${mi+1}">Module ${mi+1} certificate</a>`:"").join("")||'<span style="color:var(--mut)">No certificates yet - your first one unlocks when you finish Module 1.</span>'}</div>
 <h2 style="margin-top:36px">Back up or move your progress</h2><p class="lead">Copy a backup to move your progress between devices, or between this website and a copy you host yourself.</p>
 <div class="acts"><button class="pri" data-act="exportp">Copy backup</button></div>
 <textarea id="impt" rows="4" placeholder="Paste a backup here to restore it" style="margin-top:14px"></textarea><div class="acts"><button data-act="importp">Restore this backup</button><span style="font-size:14px;color:var(--mut)">This replaces the progress saved here.</span></div>`,960)}`;}


/* ---------- accounts: Supabase (self-hosted) / Claude account / local ---------- */
const CFG=window.FDE_CONFIG||{};
const SBMODE=!hasClaude&&!!(CFG.supabaseUrl&&CFG.supabaseKey);
const APIMODE=!hasClaude&&!SBMODE&&!!CFG.api;
const AUTHMODE=SBMODE||APIMODE;
const SBJS="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js";
let SB=null,USER=null,AUTHREADY=!AUTHMODE,RECOVERY=false;
if(!hasClaude&&!AUTHMODE)SAMPLE=null;
/* ---------- own backend (Hugging Face Space or any server running app.py) ---------- */
const API_BASE=(typeof CFG.api==="string"?CFG.api:"").replace(/\/$/,"");
const tokGet=()=>{try{return localStorage.getItem("fde.tok")}catch{return null}};
const tokSet=t=>{try{t?localStorage.setItem("fde.tok",t):localStorage.removeItem("fde.tok")}catch{}};
async function apiReq(path,opt={}){const h={"Content-Type":"application/json"};const t=tokGet();if(t)h.Authorization="Bearer "+t;
 const r=await fetch(API_BASE+path,{...opt,headers:h});let d={};try{d=await r.json()}catch{}
 if(r.status===401&&t&&path!=="/api/login"){tokSet(null);if(USER)onSession(null);}
 if(!r.ok)throw Object.assign(new Error(d.error||`Request failed (${r.status})`),{code:r.status===429?"rate_limited":r.status===401?"signin":r.status===503?"none":"error"});return d;}
function apiDB(){return {doc(name){const path=name==="progress"?"/api/progress":"/api/lessons/"+name.replace(/^lesson-/,"");return {
 async get(){const d=await apiReq(path);return {exists:d.data!=null,data:()=>d.data,metadata:{fromCache:false}};},
 async set(v){await apiReq(path,{method:"PUT",body:JSON.stringify(v)});}};}};}
const apiAI={json:async(input,tier)=>(await apiReq("/api/ai",{method:"POST",body:JSON.stringify({mode:"json",tier:tier||"default",messages:[{role:"user",content:input}]})})).json,
 text:async(msgs,onText)=>{const r=await apiReq("/api/ai",{method:"POST",body:JSON.stringify({mode:"text",messages:msgs})});onText&&onText({text:r.text});return r.text;}};
async function initAPI(){try{const c=await apiReq("/api/config");CFG.mentor=!!c.ai;CFG.invite=!!c.invite;}catch{AUTHREADY=true;setSync("Server unavailable");route();return;}
 if(!tokGet()){onSession(null);return;}
 try{const d=await apiReq("/api/me");onSession({user:d.user});}catch{tokSet(null);onSession(null);}}
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
function fixP(){P.lessons=P.lessons||{};P.days=Array.isArray(P.days)?P.days:[];P.xp=+P.xp||0;}
async function syncProgress(){if(!DB)return;setSync("Syncing...");
 try{const snap=await withTimeout(DB.doc("progress").get(),10000);
  if(snap.exists){const r=snap.data()||{};if((r.ts||0)>(P.ts||0)){P=JSON.parse(JSON.stringify(r));fixP();try{localStorage.setItem("fde.progress",JSON.stringify(P))}catch{}}dbLive=true;if((P.ts||0)>(r.ts||0))save();}
  else if(!(snap.metadata&&snap.metadata.fromCache)){dbLive=true;if(P.ts)save();}
  setSync(dbLive?"Synced to your account":"Saved on this device",dbLive);}catch{setSync("Saved on this device");}}
function sbDB(uid){return {doc(name){const lid=name.replace(/^lesson-/,"");const prog=name==="progress";return {
 async get(){const q=prog?SB.from("progress").select("data").eq("user_id",uid).maybeSingle():SB.from("generated_lessons").select("content").eq("user_id",uid).eq("lesson_id",lid).maybeSingle();
  const {data,error}=await q;if(error)throw error;return {exists:!!data,data:()=>data?(prog?data.data:data.content):null,metadata:{fromCache:false}};},
 async set(v){const {error}=prog?await SB.from("progress").upsert({user_id:uid,data:v,updated_at:new Date().toISOString()}):await SB.from("generated_lessons").upsert({user_id:uid,lesson_id:lid,content:v});if(error)throw error;}};}};}
async function sbCall(body){const {data:{session}}=await SB.auth.getSession();if(!session)throw {code:"signin"};
 const r=await fetch(CFG.supabaseUrl.replace(/\/$/,"")+"/functions/v1/"+(CFG.mentorFunction||"mentor"),{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+session.access_token,apikey:CFG.supabaseKey},body:JSON.stringify(body)});
 if(r.status===429)throw {code:"rate_limited"};if(!r.ok)throw {code:"error"};return r.json();}
const sbAI={json:async(input,tier)=>(await sbCall({mode:"json",tier:tier||"default",messages:[{role:"user",content:input}]})).json,
 text:async(msgs,onText)=>{const r=await sbCall({mode:"text",messages:msgs});onText&&onText({text:r.text});return r.text;}};
async function getAI(){if(hasClaude){const s=await sampleP;return s?{json:(p,t)=>s.json(p,{modelTier:t||"default"}),text:(m,on)=>s(m,{cache:false,onText:on}).then(r=>r.text)}:null;}
 if(APIMODE)return USER&&CFG.mentor?apiAI:null;return SBMODE&&USER&&CFG.mentor?sbAI:null;}
async function onSession(s){const u=s&&s.user||null;AUTHREADY=true;
 if(u&&USER&&u.id===USER.id){renderAccount();return;}
 USER=u;renderAccount();
 if(u){if(P.uid&&P.uid!==u.id){P={v:1,ts:0,lessons:{},days:[],xp:0};}P.uid=u.id;DB=APIMODE?apiDB():sbDB(u.id);SAMPLE=CFG.mentor?(APIMODE?apiAI:sbAI):null;await syncProgress();if(location.hash==="#login")location.hash=PENDINGJOIN()?"team":"home";else route();orgAfterLogin();}
 else{DB=null;dbLive=false;SAMPLE=null;ORG=null;TEAMOPEN=null;setSync("Signed out");route();}}
async function initSB(){fetch(CFG.supabaseUrl.replace(/\/$/,"")+"/auth/v1/settings",{headers:{apikey:CFG.supabaseKey}}).then(r=>r.json()).then(s=>{CFG.google=!!(s&&s.external&&s.external.google);if(CFG.google&&$("#authf")&&!$('[data-act="google"]'))renderLogin();}).catch(()=>{});
 try{await loadScript(SBJS);SB=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey);
  SB.auth.onAuthStateChange((ev,s)=>{if(ev==="PASSWORD_RECOVERY"){RECOVERY=true;location.hash="login";renderLogin();return;}if(ev==="SIGNED_IN"||ev==="SIGNED_OUT"||ev==="INITIAL_SESSION")setTimeout(()=>onSession(s),0);});
 }catch{AUTHREADY=true;setSync("Login unavailable");route();}}
const nameOf=u=>(u&&(u.user_metadata&&(u.user_metadata.name||u.user_metadata.full_name)||u.email||"")).trim();
function renderAccount(){const a=$("#acct");if(!a)return;if(!AUTHMODE){a.innerHTML="";return;}
 setTimeout(orgChip,0);a.innerHTML=USER?`<span class="avatar" title="${esc(nameOf(USER))}">${esc((nameOf(USER)[0]||"?").toUpperCase())}</span><button class="sm" data-act="signout">Sign out</button>`:`<a class="btn sm" href="#login" title="Optional - sync progress across devices">Sign in to sync</a>`;}
function renderLogin(msg){const art=`<div class="stp-art" style="max-width:260px">${ART.unlock}</div>`;
 $("#main").innerHTML=`<section class="band mhero authband"><div class="wrap authwrap"><div><p class="kick">FDE Path Academy</p><h1>${RECOVERY?"Set a new password":AUTHMODE?"Sign in to keep learning":"Login isn't switched on yet"}</h1><p class="lead">Signing in is optional. Without it, everything works and your progress is saved in this browser. Sign in only if you want your progress on your laptop and your phone, to use the AI tutor, or to <b>join your team</b> - after signing in, open <a href="#team">Team</a> and enter your invite code.</p><div class="acts"><a class="btn" href="#home">Continue without signing in &rarr;</a></div>${art}</div>
 ${RECOVERY?`<form class="authc" id="recf"><label class="fld">New password<input name="password" type="password" required minlength="8" autocomplete="new-password"></label><button class="pri" type="submit">Save new password</button><p class="authmsg" aria-live="polite">${esc(msg||"")}</p></form>`
 :AUTHMODE?`<form class="authc" id="authf" data-m="in"><div class="seg" style="margin:0 0 6px"><button type="button" class="on" data-act="authmode" data-m="in">Sign in</button><button type="button" data-act="authmode" data-m="up">Create account</button></div>
  <label class="fld" data-name hidden>Your name<input name="name" autocomplete="name"></label>
  <label class="fld">Email<input name="email" type="email" required autocomplete="email"></label>
  <label class="fld">Password<input name="password" type="password" required minlength="8" autocomplete="current-password"></label>
  ${APIMODE&&CFG.invite?`<label class="fld" data-invite hidden>Invite code<input name="invite" autocomplete="off"></label>`:""}
  <button class="pri" type="submit" data-go>Sign in</button>${SBMODE?`${CFG.google?`<button type="button" data-act="google">Continue with Google</button>`:""}<button type="button" class="linkb" data-act="forgot">Forgot your password?</button>`:`<p class="authmsg" style="margin:0">Forgot your password? Ask the site owner to reset it.</p>`}
  <p class="authmsg" aria-live="polite">${esc(msg||"")}</p></form>`
 :`<div class="authc"><p style="margin:0">This copy has no login yet. Add your Supabase project URL and key to <code>js/config.js</code> to switch it on. Until then your progress is saved in this browser.</p><a class="btn pri" href="#home">Continue without login</a></div>`}</div></section>`;}
const authMsg=t=>{const m=$(".authmsg");if(m)m.textContent=t;};
const redirect=()=>location.href.split("#")[0];
document.addEventListener("submit",async e=>{const f=e.target;if(f.id!=="authf"&&f.id!=="recf")return;e.preventDefault();if(!SB&&!APIMODE)return;
 const v=Object.fromEntries(new FormData(f));const go=$("[type=submit]",f);go.disabled=true;authMsg("Please wait...");
 if(APIMODE){try{const up=f.dataset.m==="up";const d=await apiReq(up?"/api/signup":"/api/login",{method:"POST",body:JSON.stringify(up?{name:v.name||"",email:v.email,password:v.password,invite:v.invite||""}:{email:v.email,password:v.password})});
  tokSet(d.token);authMsg("");await onSession({user:d.user});}catch(err){authMsg(err.message||"Something went wrong. Try again.");}go.disabled=false;return;}
 try{if(f.id==="recf"){const {error}=await SB.auth.updateUser({password:v.password});if(error)throw error;RECOVERY=false;authMsg("Password saved.");location.hash="home";}
  else if(f.dataset.m==="up"){const {data,error}=await SB.auth.signUp({email:v.email,password:v.password,options:{data:{name:v.name||""},emailRedirectTo:redirect()}});if(error)throw error;if(!data.session){const r=await SB.auth.signInWithPassword({email:v.email,password:v.password});if(r.error)authMsg("Account created. Check your email and click the link to confirm it, then sign in here.");}}
  else{const {error}=await SB.auth.signInWithPassword({email:v.email,password:v.password});if(error)throw error;}}
 catch(err){const m=err&&err.message||"";authMsg(/invalid login/i.test(m)?"Wrong email or password. Tip: you can keep learning without signing in.":/rate limit/i.test(m)?"Too many emails sent - please try again in an hour.":(m||"Something went wrong. Try again."));}go.disabled=false;});

/* ---------- XP ---------- */
function addXP(n,why){P.xp=(+P.xp||0)+n;save();header();const x=document.createElement("div");x.className="xpop";x.textContent=`+${n} XP${why?" · "+why:""}`;document.body.append(x);setTimeout(()=>x.remove(),1600);}

/* ---------- bite-size card decks ---------- */
const DECKS={};
const PRAISE=["Correct!","Nice work!","Exactly right.","Spot on!","You've got it."];
function startDeck(id,items,mode,onDone){DECKS[id]={items,mode,i:0,tries:0,right:0,ans:[],onDone,locked:false};drawDeck(id);}
function drawDeck(id){const D=DECKS[id],el=$("#dk-"+id);if(!el||!D)return;const n=D.items.length;
 const prog=`<div class="dk-prog" aria-hidden="true">${D.items.map((_,j)=>`<i class="${j<D.i?"done":j===D.i?"on":""}"></i>`).join("")}</div>`;
 if(D.i>=n){el.innerHTML=prog;D.onDone&&D.onDone(D,el);return;}
 const it=D.items[D.i];
 el.innerHTML=prog+`<div class="dk-card show"><p class="stp-k">${esc(it.kick||`Card ${D.i+1} of ${n}`)}</p>${it.title?`<h3>${esc(it.title)}</h3>`:""}${it.body?`<p class="dk-body">${fmt(it.body)}</p>`:""}${it.code?cblock(it.code):""}
 ${it.q?`<div class="dk-q"><p class="dk-qt">${fmt(it.q)}</p><div class="dk-opts">${it.o.map((o,j)=>`<button class="dk-o" data-act="dkans" data-d="${id}" data-j="${j}">${fmt(o)}</button>`).join("")}</div><div class="dk-fb" aria-live="polite"></div></div>`
 :`<div class="acts"><button class="pri" data-act="dknext" data-d="${id}">Got it &rarr;</button></div>`}</div>`;}
function deckDone(D,el,title,extra){el.insertAdjacentHTML("beforeend",`<div class="dk-card show dk-end"><div class="stp-art" style="width:120px">${ART.report}</div><div><h3>${esc(title)}</h3><p class="dk-body">${D.right} of ${D.items.filter(x=>x.q).length} right on the first try.</p>${extra||""}</div></div>`);}

/* ---------- mastery ---------- */
const LEVELS=["Not started","Learning","Practised","Proficient","Mastered"];
function mastery(id){const s=P.lessons[key(id)];if(!s)return 0;
 const iq=Object.values(s.iq||{}).filter(r=>r&&r.score!=null).map(r=>r.score);const iqAvg=iq.length?iq.reduce((a,b)=>a+b,0)/iq.length:10;
 if(s.done&&(s.quiz&&s.quiz.best>=0.9)&&iqAvg>=7&&(s.reviews||0)>=1)return 4;if(s.done)return 3;
 if(s.cards||Object.values(s.debug||{}).some(Boolean)||(s.quiz&&s.quiz.best))return 2;
 if(s.mode||Object.keys(s.code||{}).length||Object.keys(s.iq||{}).length)return 1;return 0;}
const GAPS=[3,7,14,30,60];
function dueLessons(){const t=today();return LESSONS.filter(x=>{const s=P.lessons[key(x.id)];if(!s||!s.done)return false;const last=s.lastReview||s.doneOn||null;if(!last)return true;
 const d=new Date(last);d.setDate(d.getDate()+GAPS[Math.min(s.reviews||0,GAPS.length-1)]);return dstr(d)<=t;});}
function lessonData(id){let L=BUILT[id]||GEN[id];if(!L){try{L=JSON.parse(localStorage.getItem("fde.gen."+key(id))||"null")}catch{}}return L;}
function renderMastery(){const due=dueLessons(),counts=[0,0,0,0,0];LESSONS.forEach(x=>counts[mastery(x.id)]++);
 $("#main").innerHTML=`<section class="band mhero"><div class="wrap"><div><p class="kick">Mastery map</p><h1>What you've mastered, what needs work</h1><p class="lead">Every lesson moves from Not started to Mastered as you practise. Lessons come back for review on a 3, 7, 14, 30 and 60-day rhythm so they stick.</p></div>${ring(pctAll())}</div></section>
 ${WRAP(`<div class="legend">${LEVELS.map((l,i)=>`<span><i class="lv${i}"></i>${l} <b>${counts[i]}</b></span>`).join("")}</div>
 <div class="panel" style="margin-top:20px"><div class="ch"><h3>${due.length?`${due.length} lesson${due.length>1?"s":""} due for review`:"Nothing due for review"}</h3>${due.length?`<a class="btn pri" href="#review">Start review session &rarr;</a>`:""}</div><p class="lead" style="margin:6px 0 0">${due.length?due.map(x=>"Lesson "+x.id).join(", "):"Finish a lesson and it will come back here for a quick review in 3 days."}</p></div>
 ${P.placement?`<div class="panel"><div class="ch"><h3>Your learning plan</h3><a class="btn" href="#placement">View plan</a></div><p class="lead" style="margin:6px 0 0">Based on your placement test on ${esc(P.placement.date)}.</p></div>`:`<div class="panel"><div class="ch"><h3>Not sure where you stand?</h3><a class="btn pri" href="#placement">Take the placement test</a></div><p class="lead" style="margin:6px 0 0">16 quick questions. You get a personal plan and a finish date.</p></div>`}
 ${COURSE.map((m,mi)=>`<div class="mrow"><a href="#m-${mi+1}"><b>${mi+1}. ${esc(m.t)}</b></a><div class="tiles">${modLessons(mi).map(x=>{const lv=mastery(x.id);return `<a class="tile lv${lv}" href="#l-${key(x.id)}" title="Lesson ${x.id}: ${esc(x.t)} - ${LEVELS[lv]}">${x.id}</a>`;}).join("")}</div></div>`).join("")}`,1100)}`;}

function renderReview(){const due=dueLessons();let pool=due.length?due:LESSONS.filter(x=>isDone(x.id)).sort((a,b)=>((P.lessons[key(a.id)].quiz||{}).best||0)-((P.lessons[key(b.id)].quiz||{}).best||0)).slice(0,3);
 if(!pool.length){$("#main").innerHTML=WRAP(`<p class="kick">Review</p><h1>No lessons to review yet</h1><p class="lead">Complete your first lesson and it will appear here for a quick spaced review.</p><a class="btn pri" href="#l-${key(nextLesson().id)}">Go to Lesson ${nextLesson().id}</a>`,960);return;}
 const items=[];pool.forEach(x=>{const L=lessonData(x.id);if(!L)return;const qs=[...L.quiz].sort(()=>Math.random()-.5).slice(0,Math.max(2,Math.ceil(8/pool.length)));qs.forEach(q=>items.push({kick:`Review · Lesson ${x.id}`,q:q.q,o:q.o,a:q.a,why:q.why,lid:x.id}));});
 const list=items.slice(0,10);
 $("#main").innerHTML=WRAP(`<p class="kick">Spaced review</p><h1>Quick review session</h1><p class="lead">${list.length} questions from ${pool.map(x=>"Lesson "+x.id).join(", ")}. Short and regular reviews are how skills stick.</p><div class="deck" id="dk-review"></div>`,860);
 startDeck("review",list,"learn",(D,el)=>{const t=today();pool.forEach(x=>{const s=LS(x.id);s.reviews=(s.reviews||0)+1;s.lastReview=t;});markDay();addXP(30,"review");
  deckDone(D,el,"Review complete",`<div class="acts"><a class="btn pri" href="#mastery">Back to mastery map</a></div>`);});}

/* ---------- placement test + plan ---------- */
function planFor(pl){const rows=trackRanges().map((tr,ti)=>{const qs=PLACEMENT.map((q,i)=>[q,i]).filter(([q])=>tr.mods.includes(q.m));const r=qs.filter(([q,i])=>pl.ans[i]===q.a).length;
  const sc=qs.length?r/qs.length:0,lv=sc>=.75?"Strong":sc>=.4?"Some":"New";const rem=tr.mods.flatMap(modLessons).filter(x=>!isDone(x.id)).length;const hp=lv==="Strong"?1.5:lv==="Some"?2:2.5;
  return {tr,ti,lv,rem,hours:rem*hp,hp};});
 const total=rows.reduce((a,r)=>a+r.hours,0),hw=Math.max(1,+pl.hours||8),weeks=Math.ceil(total/hw),fin=new Date();fin.setDate(fin.getDate()+weeks*7);
 const week=[];let budget=hw;for(let i=idx(nextLesson().id);i<LESSONS.length&&budget>0;i++){const x=LESSONS[i];if(isDone(x.id))continue;const r=rows[trackOf(x.m)];week.push([x,r.hp]);budget-=r.hp;}
 return {rows,total,weeks,fin,week,hw};}
const APPROACH={Strong:"Move faster: High level and Interactive cards, then straight to the assessment and assignment.",Some:"Normal pace: work through all three views of each lesson.",New:"Take your time: run every example and use the tutor's hints."};
function renderPlacement(){const pl=P.placement;
 if(!pl){$("#main").innerHTML=WRAP(`<p class="kick">Placement test</p><h1>Find your starting point</h1><p class="lead">16 quick questions across all 7 tracks - about 5 minutes. There's no pass or fail: your answers shape your plan, pace and finish date. Every lesson still needs its checklist, so strong areas just go faster.</p>
  <label class="fld" style="max-width:320px">Hours you can study each week<input id="hpw" type="number" min="1" max="60" value="${esc(P.hpw||10)}" inputmode="numeric"></label>
  <div class="acts"><button class="pri" data-act="placestart">Start the test &rarr;</button></div><div class="deck" id="dk-place" style="margin-top:20px"></div>`,860);return;}
 const p=planFor(pl);
 $("#main").innerHTML=`<section class="band mhero"><div class="wrap"><div><p class="kick">Your learning plan</p><h1>Finish in about ${p.weeks} week${p.weeks>1?"s":""}</h1><p class="lead">At ${p.hw} hours a week, the remaining ${Math.round(p.total)} hours take you to about ${p.fin.toLocaleDateString(undefined,{day:"numeric",month:"long",year:"numeric"})}. Placement score: ${pl.right} of ${PLACEMENT.length}.</p></div>${ring(Math.round(pl.right/PLACEMENT.length*100))}</div></section>
 ${WRAP(`<h2>This week</h2><p class="lead">Your next lessons, sized to ${p.hw} hours.</p>${p.week.map(([x,h])=>`<a class="lcard open" href="#l-${key(x.id)}"><span class="lnum">${x.id}</span><span><b>${esc(x.t)}</b><br><small style="color:var(--mut)">About ${h} hours</small></span><span class="pill acc">${unlocked(idx(x.id))?"Start":"Up next"}</span></a>`).join("")}
 <h2 style="margin-top:34px">By track</h2>${p.rows.map(r=>`<div class="card"><div class="ch"><b>Track ${r.ti+1} · ${esc(r.tr.t)}</b><span class="pill ${r.lv==="Strong"?"ok":r.lv==="Some"?"acc":""}">${r.lv}</span></div><p style="margin:6px 0 0;color:var(--mut)">${APPROACH[r.lv]} ${r.rem} lessons left, about ${Math.round(r.hours)} hours.</p></div>`).join("")}
 <div class="acts" style="margin-top:20px"><button data-act="placeretake">Retake the placement test</button><a class="btn" href="#mastery">Mastery map</a></div>`,960)}`;}

/* ---------- extra actions ---------- */
Object.assign(acts,{
 dkans(b){const id=b.dataset.d,D=DECKS[id];if(!D||D.locked)return;const it=D.items[D.i],j=+b.dataset.j,el=$("#dk-"+id),fb=$(".dk-fb",el);
  if(D.mode==="test"){D.ans.push(j);if(j===it.a)D.right++;D.i++;drawDeck(id);return;}
  if(j===it.a){D.locked=true;if(!D.tries){D.right++;}b.classList.add("right");$$(".dk-o",el).forEach(x=>x.disabled=true);
   fb.innerHTML=`<div class="dk-ok"><b>${PRAISE[Math.floor(Math.random()*PRAISE.length)]}</b> ${fmt(it.why||"")}</div><button class="pri" data-act="dknext" data-d="${id}">Continue &rarr;</button>`;
   if(!D.tries)addXP(10);else addXP(5);$('[data-act="dknext"]',fb).focus();}
  else{D.tries++;b.classList.add("wrong");b.disabled=true;fb.innerHTML=`<div class="dk-no"><b>Not quite.</b> ${D.tries>=2&&it.why?fmt(it.why):"Have another look and try again."}</div>`;}},
 dknext(b){const D=DECKS[b.dataset.d];if(!D)return;D.i++;D.tries=0;D.locked=false;drawDeck(b.dataset.d);const el=$("#dk-"+b.dataset.d);if(el&&el.getBoundingClientRect().top<70)el.scrollIntoView({block:"start"});},
 cardsrestart(){startLessonDeck();},
 placestart(){const h=+$("#hpw").value||10;P.hpw=h;save();$('[data-act="placestart"]').hidden=true;
  startDeck("place",PLACEMENT.map((q,i)=>({kick:`Question ${i+1} of ${PLACEMENT.length} · ${trackRanges()[trackOf(q.m)].t}`,q:q.q,o:q.o,a:q.a})),"test",(D)=>{P.placement={ans:D.ans,right:D.right,hours:h,date:today()};markDay();save();addXP(25,"placement");renderPlacement();window.scrollTo(0,0);});},
 placeretake(){delete P.placement;save();renderPlacement();},
 authmode(b){const f=b.closest("form");f.dataset.m=b.dataset.m;$$(".seg button",f).forEach(x=>x.classList.toggle("on",x===b));$("[data-name]",f).hidden=b.dataset.m!=="up";const inv=$("[data-invite]",f);if(inv)inv.hidden=b.dataset.m!=="up";$("[data-go]",f).textContent=b.dataset.m==="up"?"Create account":"Sign in";
  $('input[name=password]',f).autocomplete=b.dataset.m==="up"?"new-password":"current-password";authMsg("");},
 async google(){if(!SB)return;const {error}=await SB.auth.signInWithOAuth({provider:"google",options:{redirectTo:redirect()}});if(error)authMsg(error.message.includes("provider")?"Google sign-in isn't switched on for this site yet. Use email for now.":error.message);},
 async forgot(){const e=$("#authf input[name=email]");if(!SB||!e.value){authMsg("Type your email first, then press Forgot your password.");return;}const {error}=await SB.auth.resetPasswordForEmail(e.value,{redirectTo:redirect()});authMsg(error?error.message:"Check your email for a link to reset your password.");},
 async signout(){if(SB)await SB.auth.signOut();if(APIMODE){tokSet(null);USER=null;DB=null;dbLive=false;SAMPLE=null;setSync("Signed out");renderAccount();}P={v:1,ts:0,lessons:{},days:[],xp:0};try{localStorage.removeItem("fde.progress")}catch{}location.hash="home";route();},
 async dtutor(b){const card=b.closest(".card"),i=+card.dataset.i,d=curL.debug[i],ed=$(".ed",card),code=$(".src",ed).value,out=$(".out",ed).hidden?"(not run yet)":$(".out",ed).textContent;
  const box=$("[data-th]",card);const lvl=Math.min(3,(card._hl=(card._hl||0)+1));b.disabled=true;box.hidden=false;box.textContent="The tutor is thinking...";
  try{const ai=await getAI();if(!ai)throw {code:"none"};
   const t=await ai.text([{role:"user",content:`You are a hint-first coding tutor, like Brilliant. A beginner is fixing a bug in a lesson about ${cur.t}.\nTask: ${d.task}\nTheir current code:\n\`\`\`python\n${code}\n\`\`\`\nLast output:\n${out.slice(0,1500)}\nGive hint ${lvl} of 3. Hint 1: one guiding question that points where to look. Hint 2: name the concept that is wrong. Hint 3: describe the fix in words. NEVER write the corrected code. At most 60 words, simple English.`}]);
   box.innerHTML=`<b>Tutor hint ${lvl} of 3</b>${md(t)}`;}catch(e){box.textContent=aiErr(e);}
  b.disabled=false;b.textContent=lvl>=3?"Ask the tutor again":"Next tutor hint";},
 askans(){const q=$("#askq");q.value="I've tried. Please show me the full answer now, with a short explanation.";acts.ask($('[data-act="ask"]'));}
});
function startLessonDeck(){if(!curL)return;const n=curL.concepts.length;
 startDeck("learn",curL.concepts.map((c,i)=>({kick:`Card ${i+1} of ${n}`,title:c.title,body:c.body,code:c.code,...(c.check&&c.check.q?{q:c.check.q,o:c.check.o,a:c.check.a,why:c.check.why}:{})})),"learn",(D,el)=>{const st=LS(cur.id);const first=!st.cards;st.cards=true;markDay();save();if(first)addXP(40,"cards complete");
  deckDone(D,el,"All cards done",`<div class="acts"><button class="pri" data-act="mode" data-m="deep">Go under the hood &rarr;</button><button data-act="cardsrestart">Go through again</button></div>`);});}


/* ---------- labs data ---------- */
const LABS=window.FDE_LABS||{SQLDB:"",SQLTABLES:[],SQLEX:[],PROBLEMS:[],PAPERS:[]};LABS.PAPERS=LABS.PAPERS||[];
const pyStr=s=>JSON.stringify(String(s)).replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
function lastMarker(out,mk){const i=out.lastIndexOf(mk);if(i<0)return null;try{return JSON.parse(out.slice(i+mk.length).split("\n")[0]);}catch{return null;}}

/* ---------- code visualizer (step through, like Python Tutor) ---------- */
const TRACER=String.raw`
import io, json, sys, contextlib, traceback, types
def __viz(src, stdin_text):
    buf = io.StringIO(); steps = []
    lines = stdin_text.split("\n") if stdin_text else []
    def fake_input(p=""):
        buf.write(str(p))
        if not lines:
            raise EOFError("input() needs a value in the Input box")
        v = lines.pop(0); buf.write(v + "\n"); return v
    def safe(v):
        try:
            r = repr(v)
        except Exception:
            r = "?"
        return r if len(r) <= 120 else r[:117] + "..."
    def tr(frame, event, arg):
        if frame.f_code.co_filename != "main.py":
            return None
        if event in ("line", "return", "exception"):
            loc = {k: safe(v) for k, v in frame.f_locals.items()
                   if not k.startswith("__") and k != "input" and not isinstance(v, (types.FunctionType, types.ModuleType, type))}
            d = 0; fr = frame
            while fr is not None:
                if fr.f_code.co_filename == "main.py":
                    d += 1
                fr = fr.f_back
            item = {"l": frame.f_lineno, "e": event, "f": frame.f_code.co_name, "v": loc, "o": len(buf.getvalue()), "d": d}
            if event == "return":
                item["r"] = safe(arg)
            steps.append(item)
            if len(steps) >= 1500:
                raise RuntimeError("Stopped after 1,500 steps - try a smaller example")
        return tr
    g = {"__name__": "__main__", "input": fake_input}
    err = None
    try:
        code = compile(src, "main.py", "exec")
        with contextlib.redirect_stdout(buf):
            sys.settrace(tr)
            try:
                exec(code, g)
            finally:
                sys.settrace(None)
    except BaseException as e:
        err = "".join(traceback.format_exception_only(type(e), e)).strip()
    return "__VIZ__" + json.dumps({"steps": steps, "out": buf.getvalue(), "err": err})
__viz(__src, __stdin)
`;
const VIZ={};
function vizRender(ed){const V=VIZ[ed.dataset.ed];if(!V)return;const box=$(".viz",ed),n=V.steps.length,i=Math.min(V.i,n-1),s=V.steps[i]||{l:0,v:{},o:0,f:"",e:""},prev=V.steps[i-1];
 const lines=V.code.split("\n");
 $(".vz-code",box).innerHTML=lines.map((t,j)=>`<div class="vz-ln ${j+1===s.l?"cur":""} ${prev&&j+1===prev.l&&j+1!==s.l?"prev":""}"><span class="vz-no">${j+1}</span><code>${hl(t)||" "}</code></div>`).join("");
 const cl=$(".vz-ln.cur",box);if(cl){const c=$(".vz-code",box);const top=cl.offsetTop-c.clientHeight/2;c.scrollTop=Math.max(0,top);}
 const keys=Object.keys(s.v);
 $(".vz-vars",box).innerHTML=keys.length?`<table><tbody>${keys.map(k=>`<tr class="${prev&&prev.f===s.f&&prev.v[k]!==s.v[k]?"chg":""}"><th>${esc(k)}</th><td>${esc(s.v[k])}</td></tr>`).join("")}</tbody></table>`:`<p class="vz-empty">No variables yet</p>`;
 $(".vz-frame",box).textContent=s.f==="<module>"?"Main program":`Inside ${s.f}()`+(s.e==="return"?" - returning":"");
 $(".vz-out",box).textContent=V.out.slice(0,s.o)||" ";
 $(".vz-pos",box).textContent=`Step ${i+1} of ${n} · line ${s.l}`;
 const r=$(".vz-range",box);r.max=Math.max(0,n-1);r.value=i;
 if(window.FDE3D){V.info=V.info||FDE3D.analyse(V.code,V.steps);const h=FDE3D.narrate(i,V.steps,V.info,V.out);const sy=$(".vz-say",box);if(sy)sy.innerHTML=`<span class="th-line">${s.e==="return"?esc(s.f)+"() returns":"Line "+s.l}</span> `+h;V.say=window.FDEV?FDEV.speak((s.e==="return"?"":"Line "+s.l+". ")+h):Promise.resolve(false);}}
function vizStop(ed){const V=VIZ[ed.dataset.ed];if(V&&V.t){clearTimeout(V.t);V.t=null;if(window.FDEV)FDEV.stop();}const b=$('[data-act="vzplay"]',ed);if(b)b.textContent="Play";}
async function vizStart(ed){const {code,stdin}=edVals(ed);let box=$(".viz",ed);
 if(!box){box=document.createElement("div");box.className="viz";ed.append(box);}
 box.innerHTML=`<p class="vz-load">Tracing your code step by step&hellip;</p>`;markDay();
 const out=await runPy(code,stdin,TRACER);const d=lastMarker(out,"__VIZ__");
 if(!d){box.innerHTML=`<p class="vz-load">${esc(out||"Could not trace this code.")}</p>`;return;}
 if(!d.steps.length){box.innerHTML=`<p class="vz-load">${esc(d.err||"Nothing to step through.")}</p>`;return;}
 VIZ[ed.dataset.ed]={code,steps:d.steps,out:d.out,i:0,speed:1,err:d.err};
 box.innerHTML=`<div class="vz-bar"><b>Step-by-step</b><span class="vz-frame"></span><span class="sp"></span><button class="vz3d" data-act="viz3d" title="Watch it as an animated 3D scene">3D view</button><button data-act="vzclose" aria-label="Close visualizer">Close</button></div>
 <div class="vz-ctl"><button data-act="vzfirst" aria-label="First step">&laquo;</button><button data-act="vzprev" aria-label="Previous step">&lsaquo; Back</button><button class="run" data-act="vzplay">Play</button><button data-act="vznext" aria-label="Next step">Next &rsaquo;</button><button data-act="vzlast" aria-label="Last step">&raquo;</button>
 <select class="vz-speed" aria-label="Speed"><option value="0.5">0.5x</option><option value="1" selected>1x</option><option value="2">2x</option><option value="4">4x</option></select><span class="vz-pos"></span></div>
 <input class="vz-range" type="range" min="0" value="0" aria-label="Step">
 <p class="vz-say" aria-live="polite"></p>
 <div class="vz-grid"><div class="vz-code"></div><div class="vz-side"><p class="vz-h">Variables</p><div class="vz-vars"></div><p class="vz-h">Output so far</p><pre class="vz-out"></pre>${d.err?`<p class="vz-err">${esc(d.err)}</p>`:""}</div></div>`;
 vizRender(ed);}

/* ---------- SQL Lab ---------- */
function sqlScript(q){return `import sqlite3, json
db = sqlite3.connect(":memory:")
db.executescript(${pyStr(LABS.SQLDB)})
res = {}
try:
    cur = db.execute(${pyStr(q)})
    res["cols"] = [d[0] for d in (cur.description or [])]
    res["rows"] = [list(r) for r in cur.fetchmany(500)]
except Exception as e:
    res["error"] = type(e).__name__ + ": " + str(e)
print("__SQL__" + json.dumps(res))`;}
async function runSQL(q){const out=await runPy(sqlScript(q),"");return lastMarker(out,"__SQL__")||{error:out.trim().split("\n").pop()||"Could not run the query"};}
const SQLEXP={};
function gridHTML(r,cap){if(!r)return "";if(r.error)return `<div class="sq-err">${esc(r.error)}</div>`;if(!r.cols.length)return `<p class="lead">Query ran - no rows to show.</p>`;
 return `<div class="sq-grid scroll"><table><thead><tr>${r.cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${r.rows.slice(0,cap||100).map(row=>`<tr>${row.map(v=>`<td class="${typeof v==="number"?"num":""}">${v===null?'<i class="nul">NULL</i>':esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table></div><p class="sq-meta">${r.rows.length} row${r.rows.length===1?"":"s"}${r.rows.length>(cap||100)?` (showing ${cap||100})`:""}</p>`;}
const normRow=r=>r.map(v=>typeof v==="number"?Math.round(v*100)/100:v===null?null:String(v));
function sqlCompare(got,exp,ordered){if(got.error)return {ok:false,msg:"Your query has an error - fix it first."};
 if(got.cols.length!==exp.cols.length)return {ok:false,msg:`Expected ${exp.cols.length} column${exp.cols.length>1?"s":""}, your query returns ${got.cols.length}.`};
 if(got.rows.length!==exp.rows.length)return {ok:false,msg:`Expected ${exp.rows.length} row${exp.rows.length===1?"":"s"}, your query returns ${got.rows.length}.`};
 const a=got.rows.map(r=>JSON.stringify(normRow(r))),b=exp.rows.map(r=>JSON.stringify(normRow(r)));
 if(ordered){const bad=a.findIndex((x,i)=>x!==b[i]);return bad<0?{ok:true}:{ok:false,msg:a.slice().sort().join()===b.slice().sort().join()?"Right rows, wrong order - check your ORDER BY.":`Row ${bad+1} does not match the expected result.`};}
 const sa=a.slice().sort(),sb=b.slice().sort();return sa.join("|")===sb.join("|")?{ok:true}:{ok:false,msg:"Same shape, but some values differ. Check your filters and calculations."};}
let SQLI=0;
function renderSQL(){P.sql=P.sql||{};P.sqlCode=P.sqlCode||{};const ex=LABS.SQLEX,done=ex.filter((_,i)=>P.sql[i]).length;SQLI=Math.min(+P.sqlCur||0,ex.length-1);
 $("#main").innerHTML=`<section class="band mhero"><div class="wrap"><div><p class="kick">SQL Lab</p><h1>Query a real freight database</h1><p class="lead">Customers, carriers, shipments and invoices. Write SQL, run it, then press Check: it compares your result with the right answer, not your typing.</p></div>${ring(Math.round(done/ex.length*100))}</div></section>
 <section class="band" style="padding-top:28px"><div class="wrap sq-wrap"><nav class="sq-list" aria-label="SQL exercises"><p class="kick" style="margin:0 0 8px">${done} of ${ex.length} solved</p>${ex.map((e,i)=>`<button class="sq-item ${i===SQLI?"on":""} ${P.sql[i]?"done":""}" data-act="sqlgo" data-i="${i}"><span class="sq-n">${P.sql[i]?TICK:i+1}</span><span><b>${esc(e.t)}</b><small>${esc(e.lvl)} · ${esc(e.c)}</small></span></button>`).join("")}</nav>
 <div class="sq-main" id="sqm"></div></div></section>`;drawSQL();}
function drawSQL(){const e=LABS.SQLEX[SQLI],i=SQLI;const code=P.sqlCode[i]!=null?P.sqlCode[i]:"SELECT ";
 $("#sqm").innerHTML=`<div class="sq-schema"><p class="kick" style="margin:0 0 8px">Tables - tap one to preview its rows</p><div class="acts" style="margin:0">${LABS.SQLTABLES.map(t=>`<button class="sm" data-act="sqltable" data-t="${t}">${t}</button>`).join("")}</div><div id="sqprev"></div></div>
 <div class="card" style="margin-top:16px"><div class="ch"><h3>${i+1}. ${esc(e.t)}</h3><span><span class="pill ${e.lvl==="Easy"?"ok":e.lvl==="Medium"?"acc":"bad"}">${esc(e.lvl)}</span> <span class="pill">${esc(e.c)}</span>${P.sql[i]?' <span class="pill ok">Solved</span>':""}</span></div><p>${fmt(e.task)}</p>${e.ordered?'<p class="lead" style="margin:0;font-size:14px">Row order matters for this one.</p>':""}
 <div class="ed sq-ed" data-sql><div class="edbar"><span class="fn">query.sql</span><span class="sp"></span><button data-act="sqlreset">Clear</button><button class="run" data-act="sqlrun">Run &#9656;</button></div><textarea class="sq-src" rows="6" spellcheck="false" autocapitalize="off" aria-label="SQL query">${esc(code)}</textarea></div>
 <div class="acts"><button class="pri" data-act="sqlcheck">Check my answer</button><button data-act="sqlhint">Hint</button><button data-act="sqlsol">Show solution</button><span class="sp"></span>${i>0?'<button data-act="sqlprev">&lsaquo; Previous</button>':""}${i<LABS.SQLEX.length-1?'<button data-act="sqlnext">Next &rsaquo;</button>':""}</div>
 <div id="sqhint"></div><div id="sqres"></div></div>`;}

/* ---------- coding practice ---------- */
function probHarness(p){return `\n\n# ---- hidden tests ----\nimport json as __json, copy as __copy\n__T = __json.loads(${pyStr(JSON.stringify(p.tests))})\n__res = []\nfor __a, __e in __T:\n    try:\n        __g = ${p.fn}(*__copy.deepcopy(__a))\n        try:\n            __ok = __json.loads(__json.dumps(__g)) == __e\n        except Exception:\n            __ok = __g == __e\n        __res.append({"ok": __ok, "got": repr(__g)[:200]})\n    except Exception as __x:\n        __res.append({"ok": False, "got": type(__x).__name__ + ": " + str(__x)[:160]})\nprint("__TESTS__" + __json.dumps(__res))\n`;}
const pState=id=>{P.prac=P.prac||{};return P.prac[id]||(P.prac[id]={});};
function renderPracticeList(){const ps=LABS.PROBLEMS,solved=ps.filter(p=>pState(p.id).solved).length;
 $("#main").innerHTML=`<section class="band mhero"><div class="wrap"><div><p class="kick">Coding practice</p><h1>Interview problems, FDE style</h1><p class="lead">Real patterns interviewers ask - hashing, stacks, binary search, sliding window, intervals, graphs - told as logistics problems. Hidden tests check your code; hints come one at a time; then compare the brute-force and optimal approaches.</p></div>${ring(Math.round(solved/ps.length*100))}</div></section>
 ${WRAP(`<p class="kick">${solved} of ${ps.length} solved</p><div class="grid2">${ps.map(p=>`<a class="lcard ${pState(p.id).solved?"done":"open"} reveal" href="#pr-${p.id}"><span class="lnum">${pState(p.id).solved?TICK:p.lvl[0]}</span><span><b>${esc(p.t)}</b><br><small style="color:var(--mut)">${esc(p.topic)} · asked often: ${esc(p.freq)}</small></span><span class="pill ${p.lvl==="Easy"?"ok":"acc"}">${esc(p.lvl)}</span></a>`).join("")}</div>`,1100)}`;}
function renderProblem(p){const st=pState(p.id);const code=st.code!=null?st.code:p.starter;const nh=st.hints||0;
 $("#main").innerHTML=WRAP(`<p class="crumb"><a href="#practice">Coding practice</a> / ${esc(p.topic)}</p><h1>${esc(p.t)}</h1>
 <div class="meta"><span class="pill ${p.lvl==="Easy"?"ok":"acc"}">${esc(p.lvl)}</span><span class="pill">${esc(p.topic)}</span><span class="pill">Asked often: ${esc(p.freq)}</span>${st.solved?'<span class="pill ok">Solved</span>':""}</div>
 <p class="why">${fmt(p.story)}</p>
 <h4>Examples</h4>${p.examples.map(([a,b])=>`<pre class="exp">${esc(a)}\n# returns ${esc(b)}</pre>`).join('<div style="height:8px"></div>')}
 <h4>Constraints</h4><ul>${p.constraints.map(c=>`<li>${fmt(c)}</li>`).join("")}</ul>
 <div class="ed" data-ed="pr-${p.id}" data-prac="${p.id}"><div class="edbar"><span class="fn">solution.py</span><span class="sp"></span><button data-act="prreset">Reset</button><button data-act="viz">Visualize</button><button class="xpb" data-act="explain" title="Run the code and hear it explained line by line">&#128266; Explain</button><button class="run" data-act="run">Run &#9656;</button></div>
 <textarea class="src" rows="${Math.min(22,Math.max(8,code.split("\n").length+3))}" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Python code">${esc(code)}</textarea><details class="in"><summary>Input for input() - one value per line</summary><textarea class="stdin" rows="2" spellcheck="false" aria-label="Program input"></textarea></details><pre class="out" hidden></pre></div>
 <div class="acts"><button class="pri" data-act="prsubmit">Submit - run hidden tests</button><button data-act="prhint">${nh?"Next hint":"Hint"}</button><button data-act="prtutor">Ask the tutor</button></div>
 <div id="prtests"></div><div id="prhints">${p.hints.slice(0,nh).map((h,i)=>`<div class="box"><b>Hint ${i+1} of ${p.hints.length}</b> ${fmt(h)}</div>`).join("")}</div><div class="box" id="prtut" hidden></div>
 <section class="sec" id="prappr"><h2>Approaches</h2>${st.solved||st.peek?apprHTML(p):`<p class="lead">Solve it first, then compare your code with the brute-force and optimal approaches.</p><button data-act="prpeek">Show the approaches anyway</button>`}</section>`,960);}
const apprHTML=p=>`<div class="grid2">${p.approaches.map(a=>`<div class="cc"><h3>${esc(a.name)}</h3><div class="meta" style="margin:6px 0"><span class="pill">Time ${esc(a.time)}</span><span class="pill">Space ${esc(a.space)}</span></div>${cblock(a.code)}</div>`).join("")}</div>`;

/* ---------- flashcards (Knowt-style) ---------- */
function fcDeck(){return glossItems();}
const fcS=t=>{P.fc=P.fc||{};return P.fc[t.toLowerCase()];};
function fcQueue(){const t=today();return fcDeck().filter(g=>{const s=fcS(g.term);return !s||s.due<=t;});}
let FC={mode:"flip",i:0,flip:false,q:[]};
function renderCards(){const deck=fcDeck(),due=fcQueue(),learned=deck.filter(g=>fcS(g.term)&&fcS(g.term).ivl>=7).length;FC.q=due.slice(0,40);FC.i=0;FC.flip=false;
 $("#main").innerHTML=`<section class="band mhero"><div class="wrap"><div><p class="kick">Flashcards</p><h1>Remember every term</h1><p class="lead">${deck.length} terms from your lessons · ${due.length} due today · ${learned} learned. Cards come back on a spaced-repetition schedule, so you review just before you would forget.</p></div>${ring(deck.length?Math.round(learned/deck.length*100):0)}</div></section>
 ${WRAP(`<div class="seg" role="tablist" style="margin:0 0 20px">${[["flip","Flip cards"],["learn","Learn quiz"],["match","Match game"]].map(([m,l])=>`<button role="tab" class="${FC.mode===m?"on":""}" data-act="fcmode" data-m="${m}">${l}</button>`).join("")}</div><div id="fcbox"></div>`,860)}`;drawCards();}
function drawCards(){const box=$("#fcbox");if(!box)return;const deck=fcDeck();
 if(deck.length<4){box.innerHTML=`<p class="lead">Open a few lessons first - their glossary terms become your flashcards.</p>`;return;}
 if(FC.mode==="flip"){const g=FC.q[FC.i];
  if(!g){box.innerHTML=`<div class="panel"><h3>All caught up</h3><p>No cards are due right now. Try the Learn quiz or the Match game, or come back tomorrow.</p></div>`;return;}
  box.innerHTML=`<p class="sq-meta">Card ${FC.i+1} of ${FC.q.length}</p><button class="fc ${FC.flip?"flipped":""}" data-act="fcflip" aria-label="Flip card"><span class="fc-in"><span class="fc-f"><small>Term</small>${esc(g.term)}</span><span class="fc-b"><small>Meaning</small>${fmt(g.def)}</span></span></button>
  <div class="acts fc-rate" ${FC.flip?"":"hidden"}><span style="color:var(--mut);font-size:14px">How well did you know it?</span>${[["again","Again"],["hard","Hard"],["good","Good"],["easy","Easy"]].map(([r,l])=>`<button class="${r==="good"?"pri":""}" data-act="fcrate" data-r="${r}">${l}</button>`).join("")}</div><p class="sq-meta" ${FC.flip?"hidden":""}>Tap the card (or press Space) to see the meaning.</p>`;return;}
 if(FC.mode==="learn"){const pick=deck.slice().sort(()=>Math.random()-.5).slice(0,10);
  box.innerHTML=`<div class="deck" id="dk-fcl"></div>`;
  startDeck("fcl",pick.map((g,i)=>{const others=deck.filter(x=>x.term!==g.term).sort(()=>Math.random()-.5).slice(0,3).map(x=>x.term);const o=[...others,g.term].sort(()=>Math.random()-.5);return {kick:`Question ${i+1} of ${pick.length}`,q:`Which term means: ${g.def}`,o,a:o.indexOf(g.term),why:`**${g.term}** - ${g.def}`};}),"learn",(D,el)=>{markDay();save();deckDone(D,el,"Quiz done",`<div class="acts"><button class="pri" data-act="fcmode" data-m="learn">New quiz</button></div>`);});return;}
 const pick=deck.slice().sort(()=>Math.random()-.5).slice(0,6);const tiles=[...pick.map(g=>({k:g.term,t:g.term,s:"t"})),...pick.map(g=>({k:g.term,t:g.def,s:"d"}))].sort(()=>Math.random()-.5);
 FC.match={sel:null,left:pick.length,start:Date.now(),miss:0};
 box.innerHTML=`<p class="sq-meta">Match each term with its meaning. Best time: ${P.fcBest?(P.fcBest/1000).toFixed(1)+" s":"-"}</p><div class="mt-grid">${tiles.map((x,i)=>`<button class="mt ${x.s}" data-act="mtpick" data-k="${esc(x.k)}" data-i="${i}">${x.s==="t"?esc(x.t):fmt(x.t)}</button>`).join("")}</div>`;}
function fcRate(r){const g=FC.q[FC.i];if(!g)return;P.fc=P.fc||{};const k=g.term.toLowerCase(),s=P.fc[k]||{ivl:0,ease:2.5,n:0};
 if(r==="again"){s.ivl=0;s.ease=Math.max(1.3,s.ease-.2);FC.q.push(g);}else{s.ivl=s.ivl?Math.round(s.ivl*(r==="hard"?1.2:r==="easy"?s.ease*1.3:s.ease)):(r==="easy"?4:r==="good"?1:1);if(r==="hard")s.ease=Math.max(1.3,s.ease-.15);if(r==="easy")s.ease+=.15;}
 s.n++;const d=new Date();d.setDate(d.getDate()+s.ivl);s.due=dstr(d);P.fc[k]=s;P.fcReviews=(+P.fcReviews||0)+1;markDay();save();if(r!=="again")addXP(2);
 FC.i++;FC.flip=false;drawCards();}

/* ---------- badges & certificates ---------- */
function stats(){const ls=Object.values(P.lessons||{});return {done:LESSONS.filter(x=>isDone(x.id)).length,bugs:ls.reduce((a,s)=>a+Object.values(s.debug||{}).filter(Boolean).length,0),
 sql:Object.values(P.sql||{}).filter(Boolean).length,probs:Object.values(P.prac||{}).filter(s=>s.solved).length,cards:+P.fcReviews||0,xp:+P.xp||0,streak:streak(),
 mods:COURSE.filter((m,mi)=>modDone(mi)===modLessons(mi).length).length,place:!!P.placement,papers:Object.keys(P.papers||{}).length};}
const BADGES=[["first","First lesson","Complete your first lesson",s=>s.done>=1],["module","Module master","Complete a whole module",s=>s.mods>=1],["bugs","Bug hunter","Fix 5 bugs in debug labs",s=>s.bugs>=5],
 ["sql5","SQL starter","Solve 5 SQL Lab exercises",s=>s.sql>=5],["sqlall","SQL pro","Solve every SQL Lab exercise",s=>s.sql>=LABS.SQLEX.length],["prob3","Problem solver","Solve 3 coding problems",s=>s.probs>=3],
 ["proball","Algorithm ace","Solve every coding problem",s=>s.probs>=LABS.PROBLEMS.length],["cards","Card collector","Review 25 flashcards",s=>s.cards>=25],["streak","On fire","Keep a 7-day streak",s=>s.streak>=7],
 ["xp500","Rising star","Earn 500 XP",s=>s.xp>=500],["xp2000","Powerhouse","Earn 2,000 XP",s=>s.xp>=2000],["place","Know thyself","Take the placement test",s=>s.place],["papers","Paper reader","Read 5 research papers",s=>s.papers>=5]];
function badgesHTML(){const s=stats();return `<div class="badges">${BADGES.map(([k,t,d,f])=>{const on=f(s);return `<div class="badge ${on?"on":""}"><span class="bd-ic">${on?TICK:ICON.locked}</span><b>${esc(t)}</b><small>${esc(d)}</small></div>`;}).join("")}</div>`;}
function certId(mi){const base=(P.uid||"guest")+"|"+(P.name||"")+"|"+mi;let h=2166136261;for(const c of base){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return "FDE-"+(mi+1)+"-"+(h>>>0).toString(36).toUpperCase();}
function renderCert(mi){const ls=modLessons(mi),ok=ls.every(x=>isDone(x.id));const name=P.name||(USER?nameOf(USER):"")||"";
 const dates=ls.map(x=>(P.lessons[key(x.id)]||{}).doneOn).filter(Boolean).sort();const when=dates.length?new Date(dates[dates.length-1]).toLocaleDateString(undefined,{day:"numeric",month:"long",year:"numeric"}):"";
 $("#main").innerHTML=WRAP(ok?`<div class="cert"><div class="cert-in"><p class="kick">FDE Path Academy</p><p class="cert-l">Certificate of completion</p><p style="margin:18px 0 4px;color:var(--mut)">This certifies that</p><h1 class="cert-name">${esc(name||"Your name")}</h1><p style="margin:10px 0 4px;color:var(--mut)">has completed every lesson, lab and assessment of</p><h2>Module ${mi+1}: ${esc(COURSE[mi].t)}</h2>
 <p class="cert-ls">${ls.map(x=>esc(x.id+" "+x.t)).join(" &middot; ")}</p><div class="cert-foot"><span>${esc(when)}</span><span>Certificate ID ${esc(certId(mi))}</span></div></div></div>
 <div class="acts noprint"><label class="fld" style="flex:1 1 260px">Name on the certificate<input id="certname" value="${esc(name)}" placeholder="Your full name"></label><button data-act="certsave">Update name</button><button class="pri" data-act="certprint">Print or save as PDF</button><a class="btn" href="#progress">Back</a></div>`
 :`<h1>Certificate locked</h1><p class="lead">Complete every lesson in Module ${mi+1} to unlock its certificate.</p><a class="btn pri" href="#m-${mi+1}">Go to Module ${mi+1}</a>`,900);}

/* ---------- actions ---------- */
Object.assign(acts,{
 viz(b){vizStart(b.closest(".ed"));},
 vzclose(b){const ed=b.closest(".ed");vizStop(ed);delete VIZ[ed.dataset.ed];$(".viz",ed).remove();},
 vznext(b){const ed=b.closest(".ed"),V=VIZ[ed.dataset.ed];vizStop(ed);V.i=Math.min(V.steps.length-1,V.i+1);vizRender(ed);},
 vzprev(b){const ed=b.closest(".ed"),V=VIZ[ed.dataset.ed];vizStop(ed);V.i=Math.max(0,V.i-1);vizRender(ed);},
 vzfirst(b){const ed=b.closest(".ed"),V=VIZ[ed.dataset.ed];vizStop(ed);V.i=0;vizRender(ed);},
 vzlast(b){const ed=b.closest(".ed"),V=VIZ[ed.dataset.ed];vizStop(ed);V.i=V.steps.length-1;vizRender(ed);},
 vzplay(b){const ed=b.closest(".ed"),V=VIZ[ed.dataset.ed];if(V.t){vizStop(ed);return;}if(V.i>=V.steps.length-1)V.i=0;b.textContent="Pause";
  const wait=()=>Math.round((window.FDEV&&FDEV.on?200:700)/(+$(".vz-speed",ed).value||1));
  const tick=()=>{if(!V.t)return;if(!ed.isConnected){V.t=null;return;}if(V.i>=V.steps.length-1){vizStop(ed);return;}V.i++;vizRender(ed);Promise.resolve(V.say).then(()=>{if(V.t)V.t=setTimeout(tick,wait());});};
  V.t=setTimeout(tick,wait());},
 sqlgo(b){P.sqlCur=+b.dataset.i;save();SQLI=+b.dataset.i;$$(".sq-item").forEach((x,i)=>x.classList.toggle("on",i===SQLI));drawSQL();if(innerWidth<900)$("#sqm").scrollIntoView({block:"start"});},
 sqlnext(){acts.sqlgo({dataset:{i:SQLI+1}});},sqlprev(){acts.sqlgo({dataset:{i:SQLI-1}});},
 sqlreset(){$(".sq-src").value="SELECT ";P.sqlCode[SQLI]="SELECT ";save();$("#sqres").innerHTML="";},
 async sqltable(b){const t=b.dataset.t;$("#sqprev").innerHTML='<p class="lead">Loading&hellip;</p>';const r=await runSQL(`SELECT * FROM ${t} LIMIT 25`);$("#sqprev").innerHTML=`<p class="sq-meta" style="margin-top:10px"><b>${esc(t)}</b></p>`+gridHTML(r,25);},
 async sqlrun(){const q=$(".sq-src").value;$("#sqres").innerHTML='<p class="lead">Running&hellip;</p>';markDay();const r=await runSQL(q);$("#sqres").innerHTML=gridHTML(r);},
 async sqlcheck(b){const e=LABS.SQLEX[SQLI],i=SQLI,q=$(".sq-src").value;b.disabled=true;$("#sqres").innerHTML='<p class="lead">Checking&hellip;</p>';
  const [got,exp]=await Promise.all([runSQL(q),SQLEXP[i]?Promise.resolve(SQLEXP[i]):runSQL(e.sol)]);SQLEXP[i]=exp;const v=sqlCompare(got,exp,e.ordered);
  $("#sqres").innerHTML=`<div class="${v.ok?"dk-ok":"dk-no"}"><b>${v.ok?"Correct!":"Not yet."}</b> ${esc(v.ok?"Your result matches the expected answer.":v.msg)}</div>`+gridHTML(got);
  if(v.ok&&!P.sql[i]){P.sql[i]=true;markDay();addXP(15,"SQL solved");save();const it=$$(".sq-item")[i];if(it){it.classList.add("done");$(".sq-n",it).innerHTML=TICK;}}b.disabled=false;},
 sqlhint(){const e=LABS.SQLEX[SQLI],box=$("#sqhint");const n=Math.min(e.hints.length,(box.childElementCount||0)+1);box.innerHTML=e.hints.slice(0,n).map((h,j)=>`<div class="box"><b>Hint ${j+1} of ${e.hints.length}</b> ${fmt(h)}</div>`).join("");},
 sqlsol(){$("#sqhint").innerHTML=`<div class="box"><b>Solution</b>${cblock(LABS.SQLEX[SQLI].sol)}</div>`;},
 prreset(b){const ed=b.closest(".ed"),p=LABS.PROBLEMS.find(x=>x.id===ed.dataset.prac);$(".src",ed).value=p.starter;delete pState(p.id).code;save();},
 async prsubmit(b){const ed=$(".ed[data-prac]"),p=LABS.PROBLEMS.find(x=>x.id===ed.dataset.prac),st=pState(p.id);b.disabled=true;$("#prtests").innerHTML='<p class="lead">Running hidden tests&hellip;</p>';markDay();
  const out=await runPy($(".src",ed).value+probHarness(p),$(".stdin",ed).value);const res=lastMarker(out,"__TESTS__");
  if(!res){$("#prtests").innerHTML=`<div class="dk-no"><b>Your code did not finish.</b></div><pre class="exp">${esc(out.slice(-1500))}</pre>`;b.disabled=false;return;}
  const passed=res.filter(r=>r.ok).length,all=passed===res.length;
  $("#prtests").innerHTML=`<div class="${all?"dk-ok":"dk-no"}"><b>${passed} of ${res.length} tests passed.</b> ${all?"Accepted - nice work. Compare your code with the approaches below.":"Look at the first failing test below."}</div>
  <div class="tests">${res.map((r,i)=>`<span class="tdot ${r.ok?"ok":""}" title="Test ${i+1}">${i+1}</span>`).join("")}</div>
  ${all?"":(()=>{const k=res.findIndex(r=>!r.ok),t=p.tests[k];return `<pre class="exp">Test ${k+1}\n${p.fn}(${esc(t[0].map(a=>JSON.stringify(a)).join(", "))})\nexpected: ${esc(JSON.stringify(t[1]))}\nyour code: ${esc(res[k].got)}</pre>`;})()}`;
  if(all&&!st.solved){st.solved=true;addXP(30,"problem solved");save();$("#prappr").innerHTML=`<h2>Approaches</h2>${apprHTML(p)}`;}b.disabled=false;},
 prhint(b){const p=LABS.PROBLEMS.find(x=>x.id===$(".ed[data-prac]").dataset.prac),st=pState(p.id);st.hints=Math.min(p.hints.length,(st.hints||0)+1);save();
  $("#prhints").innerHTML=p.hints.slice(0,st.hints).map((h,i)=>`<div class="box"><b>Hint ${i+1} of ${p.hints.length}</b> ${fmt(h)}</div>`).join("");b.textContent=st.hints>=p.hints.length?"All hints shown":"Next hint";},
 prpeek(){const p=LABS.PROBLEMS.find(x=>x.id===$(".ed[data-prac]").dataset.prac);pState(p.id).peek=true;save();$("#prappr").innerHTML=`<h2>Approaches</h2>${apprHTML(p)}`;},
 async prtutor(b){const ed=$(".ed[data-prac]"),p=LABS.PROBLEMS.find(x=>x.id===ed.dataset.prac),box=$("#prtut");box.hidden=false;box.textContent="The tutor is thinking...";b.disabled=true;
  try{const ai=await getAI();if(!ai)throw {code:"none"};const t=await ai.text([{role:"user",content:`You are a hint-first coding interview tutor. Problem: ${p.t}. ${p.story}\nTheir code:\n\`\`\`python\n${$(".src",ed).value}\n\`\`\`\nGive ONE helpful nudge (a guiding question or the next idea). Never write the full solution. Max 60 words, simple English.`}]);box.innerHTML=`<b>Tutor</b>${md(t)}`;}
  catch(e){box.textContent=aiErr(e);}b.disabled=false;},
 fcmode(b){FC.mode=b.dataset.m;$$(".seg [data-act=fcmode]").forEach(x=>x.classList.toggle("on",x.dataset.m===FC.mode));if(FC.mode==="flip"){FC.q=fcQueue().slice(0,40);FC.i=0;FC.flip=false;}drawCards();},
 fcflip(){FC.flip=!FC.flip;drawCards();},
 fcrate(b){fcRate(b.dataset.r);},
 mtpick(b){const M=FC.match;if(!M||b.classList.contains("done"))return;
  if(!M.sel){M.sel=b;b.classList.add("sel");return;}
  if(M.sel===b){b.classList.remove("sel");M.sel=null;return;}
  const a=M.sel;M.sel=null;a.classList.remove("sel");
  if(a.dataset.k===b.dataset.k&&!a.classList.contains(b.classList.contains("t")?"t":"d")){a.classList.add("done");b.classList.add("done");M.left--;
   if(!M.left){const ms=Date.now()-M.start;if(!P.fcBest||ms<P.fcBest)P.fcBest=ms;markDay();addXP(10,"match");save();$("#fcbox").insertAdjacentHTML("afterbegin",`<div class="dk-ok"><b>All matched in ${(ms/1000).toFixed(1)} s</b> with ${M.miss} miss${M.miss===1?"":"es"}. <button class="sm" data-act="fcmode" data-m="match">Play again</button></div>`);}}
  else{M.miss++;[a,b].forEach(x=>{x.classList.add("miss");setTimeout(()=>x.classList.remove("miss"),450);});}},
 certsave(){P.name=$("#certname").value.trim().slice(0,80);save();route();},
 certprint(){try{window.print();}catch{toast("Printing is blocked here - open the site in its own tab to print.");}}
});
document.addEventListener("input",e=>{const t=e.target;
 if(t.classList&&t.classList.contains("sq-src")){P.sqlCode=P.sqlCode||{};P.sqlCode[SQLI]=t.value;clearTimeout(t._t);t._t=setTimeout(save,800);}
 const pe=t.closest&&t.closest(".ed[data-prac]");if(pe&&t.classList.contains("src")){pState(pe.dataset.prac).code=t.value;clearTimeout(t._t);t._t=setTimeout(save,800);}
 if(t.classList&&t.classList.contains("vz-range")){const ed=t.closest(".ed");vizStop(ed);VIZ[ed.dataset.ed].i=+t.value;vizRender(ed);}});
document.addEventListener("keydown",e=>{
 if(e.target.classList&&e.target.classList.contains("sq-src")&&(e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();acts.sqlrun();}
 if(location.hash==="#cards"&&FC.mode==="flip"&&e.key===" "&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test(e.target.tagName)){e.preventDefault();acts.fcflip();}});


/* ---------- research papers (alphaXiv-style) ---------- */
let PTOPIC="All";
const paperCard=x=>{const read=(P.papers||{})[x.id];return `<article class="card pp reveal" data-pid="${x.id}"><div class="ch"><span class="pill acc">${esc(x.topic)}</span><span class="pill">Module ${x.m+1}</span>${read?'<span class="pill ok">Read</span>':""}</div>
 <h3 style="margin-top:10px">${esc(x.t)}</h3><p class="sq-meta" style="margin:2px 0 10px">${esc(x.a)} &middot; ${x.y} &middot; arXiv ${esc(x.id)}</p><p style="margin:0 0 8px">${fmt(x.sum)}</p><p style="margin:0;color:var(--mut);font-size:15px"><b style="color:var(--ink)">Why it matters for an FDE:</b> ${fmt(x.why)}</p>
 <div class="acts"><a class="btn pri sm" href="https://www.alphaxiv.org/abs/${x.id}" target="_blank" rel="noopener">Read &amp; discuss on alphaXiv</a><a class="btn sm" href="https://arxiv.org/abs/${x.id}" target="_blank" rel="noopener">arXiv</a><button class="sm" data-act="ppexplain">Explain it simply</button>${read?"":'<button class="sm" data-act="ppread">Mark as read</button>'}</div><div class="box" data-pe hidden></div></article>`;};
function renderPapers(){const all=LABS.PAPERS,topics=["All",...new Set(all.map(x=>x.topic))],list=all.filter(x=>PTOPIC==="All"||x.topic===PTOPIC),nread=all.filter(x=>(P.papers||{})[x.id]).length;
 $("#main").innerHTML=`<section class="band mhero"><div class="wrap"><div><p class="kick">Research papers</p><h1>The papers behind the tools you will deploy</h1><p class="lead">${all.length} must-know AI papers, each linked to its module, explained in plain words. Open any of them on alphaXiv to read it with community discussion and AI help.</p></div>${ring(Math.round(nread/all.length*100))}</div></section>
 ${WRAP(`<div class="acts" style="margin:0 0 18px">${topics.map(t=>`<button class="sm ${t===PTOPIC?"pri":""}" data-act="pptopic" data-t="${esc(t)}">${esc(t)}</button>`).join("")}<span class="sp"></span><a class="btn sm" href="https://www.alphaxiv.org/" target="_blank" rel="noopener">Explore new papers on alphaXiv &rarr;</a></div>
 <p class="sq-meta">${nread} of ${all.length} read</p>${list.map(paperCard).join("")}`,960)}`;}
Object.assign(acts,{
 pptopic(b){PTOPIC=b.dataset.t;renderPapers();afterRender();},
 ppread(b){const c=b.closest("[data-pid]");P.papers=P.papers||{};P.papers[c.dataset.pid]=today();markDay();addXP(10,"paper read");save();b.remove();c.querySelector(".ch").insertAdjacentHTML("beforeend",'<span class="pill ok">Read</span>');},
 async ppexplain(b){const c=b.closest("[data-pid]"),x=LABS.PAPERS.find(p=>p.id===c.dataset.pid),box=$("[data-pe]",c);box.hidden=false;box.textContent="The tutor is reading...";b.disabled=true;
  try{const ai=await getAI();if(!ai)throw {code:"none"};const t=await ai.text([{role:"user",content:`Explain the AI paper "${x.t}" (${x.a}, ${x.y}, arXiv ${x.id}) to a beginner who works in logistics and SAP support and is training to be a Forward Deployed AI Engineer. Use simple English, under 150 words: 1) the problem, 2) the key idea with an everyday analogy, 3) one way it shows up in real customer projects. If you are not sure about a detail, say so instead of guessing.`}]);box.innerHTML=`<b>Explained simply</b>${md(t)}`;}
  catch(e){box.textContent=aiErr(e);}b.disabled=false;}
});


/* ---------- 3D Code Theatre page ---------- */
const TH_PRESETS=[
 {t:"Decisions: if / elif / else",d:"Watch the condition gate turn green or red, and the runner skip the blocks that do not run.",code:`days_overdue = 75
if days_overdue > 60:
    status = "Escalate"
elif days_overdue > 30:
    status = "Reminder"
else:
    status = "OK"
print(status)`},
 {t:"for loop: count overdue invoices",d:"The runner loops back up for every invoice; the counter block flashes each time it changes.",code:`invoice_days = [12, 45, 61, 5]
overdue = 0
for days in invoice_days:
    if days > 30:
        overdue += 1
print("Overdue:", overdue)`},
 {t:"while loop: retry a carrier API",d:"See the loop check go True, True, then False - and why a while loop needs an exit.",code:`attempt = 1
connected = False
while not connected and attempt <= 3:
    print("Calling API, attempt", attempt)
    if attempt == 3:
        connected = True
    attempt += 1
print("Connected!" if connected else "Failed")`},
 {t:"Functions: freight with GST",d:"A call opens a new platform for the function's own variables; return closes it and hands back the value.",code:`def freight(weight_kg, rate):
    base = weight_kg * rate
    gst = base * 0.18
    return round(base + gst, 2)

total = freight(250, 85)
print("Total:", total)`},
 {t:"Lists & dicts: group shipments by route",d:"Watch the dictionary grow one shipment at a time.",code:`shipments = [("S1", "MAA-BLR"), ("S2", "BOM-DXB"), ("S3", "MAA-BLR")]
routes = {}
for sid, route in shipments:
    routes.setdefault(route, []).append(sid)
print(routes)`}];
let THI=0;
function renderTheatre(){const p=TH_PRESETS[THI];
 $("#main").innerHTML=`<section class="band hero th-hero"><div class="wrap"><div><p class="kick">3D Code Theatre</p><h1>Watch your code come alive</h1><p class="sub">Every line is a block, a glowing runner follows the flow, conditions light up green or red, and variables live on 3D shelves. Pick an example or paste your own code, then press Play.</p></div><div class="stp-art th-art">${ART.loop}</div></div></section>
 ${WRAP(`<div class="acts" style="margin:0 0 14px">${TH_PRESETS.map((x,i)=>`<button class="sm ${i===THI?"pri":""}" data-act="thpick" data-i="${i}">${esc(x.t)}</button>`).join("")}</div>
 <p class="lead" style="margin:0 0 10px">${esc(p.d)}</p>
 ${editor("th-ed",p.code,"")}
 <div class="acts"><button class="pri" data-act="th3d">Play in 3D &#9656;</button><span class="sq-meta">Tip: every Visualize panel in the lessons also has a <b>3D view</b> button.</span></div>
 <div id="thbox" style="margin-top:16px"></div>`,1180)}`;}
async function play3D(box,ed){const {code,stdin}=edVals(ed);box.innerHTML='<p class="lead">Tracing your code&hellip;</p>';markDay();
 const out=await runPy(code,stdin,TRACER);const d=lastMarker(out,"__VIZ__");
 if(!d){box.innerHTML=`<div class="sq-err">${esc(out||"Could not trace this code.")}</div>`;return;}
 if(!window.FDE3D){box.innerHTML='<p class="lead">The 3D engine did not load. Refresh the page and try again.</p>';return;}
 await FDE3D.mount(box,{code,steps:d.steps,out:d.out,err:d.err});if(!P.th3d){P.th3d=1;addXP(10,"3D theatre");save();}}
Object.assign(acts,{
 exfilt(b){EXF=b.dataset.k;$$(".ex-filt button").forEach(x=>{const on=x===b;x.classList.toggle("on",on);x.setAttribute("aria-pressed",on);});$(".ex-list").innerHTML=exList();},
 viz3d(b){const ed=b.closest(".ed"),V=VIZ[ed.dataset.ed];if(!V)return;vizStop(ed);if(!window.FDE3D){toast("The 3D engine did not load - refresh and try again.");return;}FDE3D.openModal({code:V.code,steps:V.steps,out:V.out,err:V.err,start:V.i});},
 thpick(b){THI=+b.dataset.i;renderTheatre();},
 th3d(){play3D($("#thbox"),$('.ed[data-ed="th-ed"]'));$("#thbox").scrollIntoView({behavior:"smooth",block:"start"});}
});

/* ---------- Concept Explorer ---------- */
const fxBox=id=>window.FDEX&&FDEX.get(id)?`<section class="sec fx-sec"><div class="fx-head"><div><p class="kick" style="margin:0">Watch it work</p><h2 style="margin:2px 0 0">${esc(FDEX.get(id).t)}</h2></div><a class="btn" href="#ex-${key(id)}">Open in Explorer &rarr;</a></div><p class="lead" style="margin:6px 0 12px">Press Play to see this concept run, message by message. Click any message to inspect it. Turn on Exam mode to guess each next step.</p><div class="fx-slot" data-flow="${id}"></div>${(()=>{const u=FDEX.list.filter(x=>x.rel&&x.rel.includes(id));return u.length?`<div class="ex-rel"><span>Used in business cases:</span>${u.map(x=>`<a class="ex-chip biz" href="#ex-${key(x.id)}"><span class="ex-id">${x.id}</span>${esc(x.t)}</a>`).join("")}</div>`:"";})()}</section>`:"";
function fxProgress(id,score,total){P.fx=P.fx||{};const o=P.fx[id]=P.fx[id]||{};
 if(score===undefined){if(!o.w){o.w=1;addXP(5,"Concept watched");save();}return;}
 const best=o.ex?+o.ex.split("/")[0]:-1;if(score>best){o.ex=score+"/"+total;if(score===total)addXP(10,"Perfect exam");save();}}
function mountFx(root){if(!window.FDEX)return;root.querySelectorAll(".fx-slot:not([data-on])").forEach(s=>{s.dataset.on=1;const id=s.dataset.flow;
 FDEX.mount(s,FDEX.get(id),{onDone:()=>fxProgress(id),onExam:(a,b)=>{fxProgress(id,a,b);toast(`Exam: ${a}/${b}`+(a===b?" - perfect!":""));}});});}
new MutationObserver(()=>mountFx(document.getElementById("main"))).observe(document.getElementById("main"),{childList:true,subtree:true});
let EXQ="";
const isBiz=f=>/^B\d+$/.test(f.id);let EXF="all";
const exGroup=f=>"Module "+f.m+" · "+(COURSE[f.m-1]||{}).t+(isBiz(f)?" · Business case":"");
const exOrder=()=>{const out=[];COURSE.forEach((c,mi)=>{FDEX.list.filter(f=>isBiz(f)&&f.m===mi+1).forEach(f=>out.push(f));FDEX.list.filter(f=>!isBiz(f)&&f.m===mi+1).forEach(f=>out.push(f));});FDEX.list.filter(f=>!out.includes(f)).forEach(f=>out.push(f));return out;};
function exItem(f){const o=(P.fx||{})[f.id]||{};return `<a class="ex-item${isBiz(f)?" biz":""}" href="#ex-${key(f.id)}" data-id="${f.id}"><span class="ex-id">${f.id}</span><span class="ex-t">${esc(f.t)}</span>${o.ex?`<span class="pill acc">${o.ex}</span>`:o.w?`<span class="ex-tick" aria-label="Watched">${TICK}</span>`:""}</a>`;}
function exList(){const q=EXQ.trim().toLowerCase();let h="";
 COURSE.forEach((m,mi)=>{const items=exOrder().filter(f=>f.m===mi+1&&(EXF==="all"||(EXF==="biz")===isBiz(f))&&(!q||(f.t+" "+m.t+" "+f.id+" "+(f.c||"")+(isBiz(f)?" business case":"")).toLowerCase().includes(q)));if(!items.length)return;
  h+=`<p class="ex-mod">Module ${mi+1} &middot; ${esc(m.t)}</p>`+items.map(exItem).join("");});
 return h||'<p class="lead">Nothing matches. Try another word.</p>';}
function renderExplorer(id){const all=exOrder(),f=FDEX.get(id)||all[0],i=all.indexOf(f),fx=P.fx||{},watched=all.filter(x=>(fx[x.id]||{}).w).length,les=LESSONS.find(x=>x.id===f.id);
 const nBiz=all.filter(isBiz).length,used=FDEX.list.filter(x=>isBiz(x)&&x.rel.includes(f.id));
 $("#main").innerHTML=`<section class="band ex-hero"><div class="wrap"><p class="kick">Concept Explorer</p><h1>Watch every concept work</h1><p class="lead">${all.length-nBiz} animated concepts - one for every lesson - plus ${nBiz} business cases (2 or more for every module) with their business rules and runnable Python logic. Messages fly between the parts of the system; the log and inspector show exactly what each one carries. <b>${watched}</b> watched so far.</p></div></section>
 <section class="band" style="padding-top:18px"><div class="wrap ex-grid"><div class="ex-side"><input class="ex-q" type="search" placeholder="Search concepts (Ctrl+K)" value="${esc(EXQ)}" aria-label="Search concepts"><div class="ex-filt" role="group" aria-label="Show">${[["all","All"],["biz","Business cases"],["les","Lesson concepts"]].map(([k,t])=>`<button class="${EXF===k?"on":""}" data-act="exfilt" data-k="${k}" aria-pressed="${EXF===k}">${t}</button>`).join("")}</div><nav class="ex-list">${exList()}</nav></div>
 <div class="ex-main"><p class="crumb" style="margin:0">${esc(exGroup(f))}</p><h2 style="margin:4px 0 12px">${f.id} &middot; ${esc(f.t)}</h2><div class="fx-slot" data-flow="${f.id}"></div>
 ${f.code?`<section class="ex-code"><h3>The business logic in Python</h3><p class="lead">This is the rule from the animation as real code. Press <b>Run</b>, step through it with <b>Visualize</b>, or press <b>&#128266; Explain</b> to hear every line. Change the numbers and see the decision change.</p>${editor("bz-"+f.id,f.code,"")}</section>`:""}
 ${f.rel.length?`<div class="ex-rel"><span>Lessons behind this case:</span>${f.rel.map(r=>{const l=LESSONS.find(x=>x.id===r);return l?`<a class="ex-chip" href="#l-${key(r)}"><span class="ex-id">${r}</span>${esc(l.t)}</a>`:"";}).join("")}</div>`:""}
 ${used.length?`<div class="ex-rel"><span>See it in a business case:</span>${used.map(x=>`<a class="ex-chip biz" href="#ex-${key(x.id)}"><span class="ex-id">${x.id}</span>${esc(x.t)}</a>`).join("")}</div>`:""}
 <div class="acts" style="margin-top:14px">${i>0?`<a class="btn" href="#ex-${key(all[i-1].id)}">&larr; ${esc(all[i-1].t)}</a>`:""}${les?`<a class="btn" href="#l-${key(les.id)}">Open Lesson ${les.id}</a>`:""}${i<all.length-1?`<a class="btn pri" href="#ex-${key(all[i+1].id)}">${esc(all[i+1].t)} &rarr;</a>`:""}</div></div></div></section>`;
 const q=$(".ex-q");q.oninput=()=>{EXQ=q.value;$(".ex-list").innerHTML=exList();};
 const on=$(`.ex-item[data-id="${f.id}"]`);if(on){on.classList.add("on");const L=$(".ex-list");L.scrollTop=on.offsetTop-L.offsetTop-80;}}
function openPalette(){if($(".kp"))return;const d=document.createElement("div");d.className="kp";d.setAttribute("role","dialog");d.setAttribute("aria-label","Search concepts");
 d.innerHTML=`<div class="kp-in"><input type="search" placeholder="Search ${FDEX.list.length} animated concepts..." aria-label="Search"><div class="kp-list"></div><p class="kp-tip">Enter to open &middot; Esc to close</p></div>`;document.body.appendChild(d);
 const inp=d.querySelector("input"),lst=d.querySelector(".kp-list");let sel=0,res=[];
 const draw=()=>{const q=inp.value.trim().toLowerCase();res=FDEX.list.filter(f=>!q||(f.t+" "+f.id+" "+exGroup(f)).toLowerCase().includes(q)).slice(0,9);sel=Math.min(sel,Math.max(0,res.length-1));
  lst.innerHTML=res.map((f,k)=>`<a href="#ex-${key(f.id)}" class="${k===sel?"on":""}"><span class="ex-id">${f.id}</span>${esc(f.t)}</a>`).join("")||'<p class="kp-tip">Nothing found</p>';};
 const close=()=>d.remove();inp.oninput=()=>{sel=0;draw();};d.onclick=e=>{if(e.target===d||e.target.closest("a"))close();};
 inp.onkeydown=e=>{if(e.key==="Escape")close();else if(e.key==="ArrowDown"){e.preventDefault();sel=Math.min(res.length-1,sel+1);draw();}else if(e.key==="ArrowUp"){e.preventDefault();sel=Math.max(0,sel-1);draw();}else if(e.key==="Enter"&&res[sel]){location.hash="#ex-"+key(res[sel].id);close();}};
 draw();inp.focus();}
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&(e.key==="k"||e.key==="K")&&window.FDEX){e.preventDefault();openPalette();}});

/* ---------- Goal Planner (dark) ---------- */
const GAREAS=[["career","Career Growth","💼"],["fitness","Health & Fitness","🧘"],["hobby","Fun & Hobbies","🎨"],["learning","Learning","📚"],["money","Money","💰"],["family","Family & Friends","🏡"],["mind","Mind & Wellbeing","🌿"]];
const GSTAT=[["todo","Not Started","❌"],["doing","In Progress","▶️"],["done","Achieved","✔️"]];
const GTPL=[
 {area:"career",title:"Complete the FDE / Data Science path in 6 months",why:"Move from SAP support into a better-paying AI engineering role.",months:6,
  ms:[["Python + SQL foundations (Modules 1-2)",[1,2]],["Tooling, APIs & clean code (Modules 3-5) + carrier-API mini project",[3,4,5]],["Data pipelines & ML (Modules 6-7) + invoice reconciliation pipeline",[6,7]],["LLMs & RAG (Modules 8-9) + SOP question-answer bot",[8,9]],["Agents, frameworks & reliability (Modules 10-12) + logistics agent",[10,11,12]],["Deploy, security & FDE skills (Modules 13-17) + capstone, portfolio, 10 applications",[13,14,15,16,17]]],
  wk:["5 lessons this week (about 1 hour on weekdays)","Flashcards or 1 paper on the commute","3-hour build session on the weekend","Sunday: review the week and plan the next"]},
 {area:"fitness",title:"Lose 10 kg in 6 months and get athletic",why:"More energy, better health, feel strong.",months:6,
  ms:[["Record start weight + waist; gym 3x a week; 8k steps a day"],["Gym 4x a week; track food 5 days a week; check: -2 kg"],["Increase weights steadily; sleep 7 hours; check: -4 kg"],["Add 2 cardio sessions a week; check: -6 kg"],["Run 3 km without stopping; check: -8 kg"],["Run 5 km under 35 min; reach -10 kg"]],
  wk:["Gym sessions done (3-4)","8,000 steps on most days","Protein with every meal","Weigh in once (same day, same time)"]},
 {area:"hobby",title:"Become a confident drawing artist in 6 months",why:"A creative break from screens and work.",months:6,
  ms:[["Lines, shapes & basic forms - 15 min a day"],["Perspective: boxes, rooms, streets"],["Light & shading with pencil"],["Faces & figures from reference photos"],["Ink or digital: find your own style"],["Portfolio of 20 finished drawings"]],
  wk:["Draw 15 minutes on 5 days","1 finished drawing","Copy 1 drawing you admire to learn from it"]}];
const gid=()=>Math.random().toString(36).slice(2,9);
const gWeek=(d=new Date())=>{const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);const y=new Date(Date.UTC(t.getUTCFullYear(),0,1));return t.getUTCFullYear()+"-W"+String(Math.ceil(((t-y)/864e5+1)/7)).padStart(2,"0");};
const gArea=k=>GAREAS.find(a=>a[0]===k)||GAREAS[0];
function gModPct(mods){const ls=LESSONS.filter(x=>mods.includes(x.m+1));return ls.length?[ls.filter(x=>isDone(x.id)).length,ls.length]:null;}
function gSync(g){let ch=false;g.ms.forEach(m=>{if(m.mods&&!m.done){const p=gModPct(m.mods);if(p&&p[0]===p[1]){m.done=true;ch=true;}}});
 const n=g.ms.filter(m=>m.done).length;if(g.ms.length&&n===g.ms.length&&g.status!=="done"){g.status="done";ch=true;}else if(n>0&&g.status==="todo"){g.status="doing";ch=true;}return ch;}
const gPct=g=>g.status==="done"?100:g.ms.length?Math.round(g.ms.filter(m=>m.done).length/g.ms.length*100):0;
function gFromTpl(t){const due=new Date();due.setMonth(due.getMonth()+t.months);const start=new Date();
 return {id:gid(),area:t.area,title:t.title,why:t.why,due:due.toISOString().slice(0,10),status:"todo",created:start.toISOString().slice(0,10),
  ms:t.ms.map(([x,mods],i)=>{const d=new Date(start);d.setMonth(d.getMonth()+i+1);return {t:x,done:false,by:d.toISOString().slice(0,7),...(mods?{mods}:{})};}),wk:t.wk.slice(),wkd:{}};}
let GF="all",GEDIT=null;
function gRing(p,size=120){const r=size/2-10,c=2*Math.PI*r;return `<svg class="gp-ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-label="${p}% complete"><circle cx="${size/2}" cy="${size/2}" r="${r}" class="bg"/><circle cx="${size/2}" cy="${size/2}" r="${r}" class="fg" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p/100)}" transform="rotate(-90 ${size/2} ${size/2})"/><text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle">${p}%</text></svg>`;}
function goalCard(g){const [,an,ae]=gArea(g.area),p=gPct(g),wk=gWeek(),wd=(g.wkd||{})[wk]||[],days=Math.ceil((new Date(g.due)-new Date())/864e5);
 return `<article class="gp-card s-${g.status}" data-g="${g.id}">
 <div class="gp-ch"><span class="gp-area">${ae} ${esc(an)}</span><select class="gp-st" data-gact="status" aria-label="Status">${GSTAT.map(([k,n,e])=>`<option value="${k}" ${g.status===k?"selected":""}>${e} ${n}</option>`).join("")}</select></div>
 <h3>${esc(g.title)}</h3>${g.why?`<p class="gp-why">${esc(g.why)}</p>`:""}
 <div class="gp-meta"><span>Due ${esc(new Date(g.due).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}))}</span><span class="${days<0&&g.status!=="done"?"gp-late":""}">${g.status==="done"?"Done":days<0?Math.abs(days)+" days late":days+" days left"}</span></div>
 <div class="gp-bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div><p class="gp-pct">${p}% &middot; ${g.ms.filter(m=>m.done).length}/${g.ms.length} milestones</p>
 ${g.ms.length?`<h4>Milestones</h4><ul class="gp-ms">${g.ms.map((m,i)=>{const mp=m.mods?gModPct(m.mods):null;return `<li><label><input type="checkbox" data-gact="ms" data-i="${i}" ${m.done?"checked":""}><span>${m.by?`<b>${esc(new Date(m.by+"-01").toLocaleDateString(undefined,{month:"short"}))}</b> `:""}${esc(m.t)}${mp?` <small class="gp-auto">${mp[0]}/${mp[1]} lessons</small>`:""}</span></label></li>`;}).join("")}</ul>`:""}
 ${g.wk.length?`<h4>This week <small>(${wd.length}/${g.wk.length})</small></h4><ul class="gp-ms gp-wk">${g.wk.map((w,i)=>`<li><label><input type="checkbox" data-gact="wk" data-i="${i}" ${wd.includes(i)?"checked":""}><span>${esc(w)}</span></label></li>`).join("")}</ul>`:""}
 <div class="gp-acts"><button class="sm" data-gact="edit">Edit</button><button class="sm" data-gact="del">Delete</button></div></article>`;}
function goalForm(g){g=g||{area:"career",title:"",why:"",due:"",ms:[],wk:[]};
 return `<form class="gp-form" id="gpform"><h3>${GEDIT?"Edit goal":"Add a goal"}</h3>
 <div class="gp-row"><label>Area of life<select name="area">${GAREAS.map(([k,n,e])=>`<option value="${k}" ${g.area===k?"selected":""}>${e} ${n}</option>`).join("")}</select></label><label>Deadline<input type="date" name="due" value="${esc(g.due)}" required></label></div>
 <label>Goal - make it specific and measurable<input name="title" value="${esc(g.title)}" required placeholder="e.g. Lose 10 kg by June 2027"></label>
 <label>Why it matters to you<input name="why" value="${esc(g.why)}" placeholder="Your reason - read it on hard days"></label>
 <div class="gp-row"><label>Milestones (one per line)<textarea name="ms" rows="5" placeholder="Month 1: ...">${esc(g.ms.map(m=>m.t).join("\n"))}</textarea></label><label>Weekly actions (one per line)<textarea name="wk" rows="5" placeholder="Gym 3x">${esc(g.wk.join("\n"))}</textarea></label></div>
 <div class="acts"><button class="pri" type="submit">${GEDIT?"Save changes":"Add goal"}</button>${GEDIT?'<button type="button" data-gact="cancel">Cancel</button>':""}</div></form>`;}
function renderGoals(){P.goals=P.goals||[];let ch=false;P.goals.forEach(g=>{if(gSync(g))ch=true;});if(ch)save();
 const G=P.goals,tot=G.length,done=G.filter(g=>g.status==="done").length,doing=G.filter(g=>g.status==="doing").length,avg=tot?Math.round(G.reduce((a,g)=>a+gPct(g),0)/tot):0;
 const list=GF==="all"?G:G.filter(g=>g.area===GF),wk=gWeek(),wkTot=G.reduce((a,g)=>a+g.wk.length,0),wkDone=G.reduce((a,g)=>a+(((g.wkd||{})[wk]||[]).length),0);
 const used=GAREAS.filter(([k])=>G.some(g=>g.area===k));
 $("#main").innerHTML=`<div class="gp"><section class="band gp-hero"><div class="wrap gp-top"><div><p class="kick">Goal Planner</p><h1>Plan it. Track it. Achieve it.</h1><p class="lead">Set goals for each area of life, break them into monthly milestones and weekly actions, and tick them off. Career milestones tick themselves as you finish course lessons.</p>${window.FDEV&&FDEV.ok?`<div class="acts"><button class="pri" data-act="coach">&#128266; Hear today's plan</button></div><p class="gp-coach" id="coachsay" hidden></p>`:""}</div>${gRing(avg,140)}</div>
  <div class="wrap gp-stats"><div><b>${tot}</b><span>Goals</span></div><div><b>${GSTAT[0][2]} ${tot-done-doing}</b><span>Not started</span></div><div><b>${GSTAT[1][2]} ${doing}</b><span>In progress</span></div><div><b>${GSTAT[2][2]} ${done}</b><span>Achieved</span></div><div><b>${wkDone}/${wkTot}</b><span>This week's actions</span></div></div></section>
 <section class="band" style="padding-top:20px"><div class="wrap">
  ${tot?`<div class="gp-areas"><button class="${GF==="all"?"on":""}" data-gact="filter" data-a="all">All <small>${tot}</small></button>${used.map(([k,n,e])=>{const c=G.filter(g=>g.area===k),a=c.filter(g=>g.status==="done").length;return `<button class="${GF===k?"on":""}" data-gact="filter" data-a="${k}">${e} ${n} <small>${a}/${c.length} achieved</small></button>`;}).join("")}</div>
  <div class="gp-grid">${list.map(goalCard).join("")}</div>`:`<div class="gp-empty"><h2>No goals yet</h2><p class="lead">Start from a ready-made plan below, or write your own.</p></div>`}
  <h2 class="gp-h">Start from a plan</h2><p class="lead">Each plan has 6 monthly milestones and weekly actions. Edit anything after adding.</p>
  <div class="gp-tpls">${GTPL.map((t,i)=>{const [,an,ae]=gArea(t.area),has=G.some(g=>g.title===t.title);return `<div class="gp-tpl"><span class="gp-area">${ae} ${an}</span><h3>${esc(t.title)}</h3><ol>${t.ms.map(m=>`<li>${esc(m[0])}</li>`).join("")}</ol><button class="${has?"":"pri"}" data-gact="tpl" data-i="${i}" ${has?"disabled":""}>${has?"Added":"Add this plan"}</button></div>`;}).join("")}</div>
  <div id="gpformwrap">${goalForm(GEDIT?G.find(g=>g.id===GEDIT):null)}</div>
 </div></section></div>`;
 $("#gpform").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),lines=s=>String(s||"").split("\n").map(x=>x.trim()).filter(Boolean);
  const ms=lines(f.get("ms")),wk=lines(f.get("wk"));
  if(GEDIT){const g=P.goals.find(x=>x.id===GEDIT);Object.assign(g,{area:f.get("area"),title:f.get("title").trim(),why:f.get("why").trim(),due:f.get("due"),wk});
   g.ms=ms.map(t=>g.ms.find(m=>m.t===t)||{t,done:false});GEDIT=null;toast("Goal updated");}
  else{P.goals.push({id:gid(),area:f.get("area"),title:f.get("title").trim(),why:f.get("why").trim(),due:f.get("due"),status:"todo",created:new Date().toISOString().slice(0,10),ms:ms.map(t=>({t,done:false})),wk,wkd:{}});addXP(10,"New goal");toast("Goal added");}
  save();renderGoals();};}
document.addEventListener("click",e=>{const b=e.target.closest("[data-gact]");if(!b||!b.closest(".gp"))return;const a=b.dataset.gact,card=b.closest("[data-g]"),g=card&&P.goals.find(x=>x.id===card.dataset.g);
 if(a==="filter"){GF=b.dataset.a;renderGoals();}
 else if(a==="tpl"){P.goals.push(gFromTpl(GTPL[+b.dataset.i]));save();addXP(10,"New goal");renderGoals();}
 else if(a==="edit"&&g){GEDIT=g.id;renderGoals();$("#gpformwrap").scrollIntoView({behavior:"smooth"});}
 else if(a==="cancel"){GEDIT=null;renderGoals();}
 else if(a==="del"&&g){if(card.dataset.confirm){P.goals=P.goals.filter(x=>x!==g);save();renderGoals();toast("Goal deleted");}else{card.dataset.confirm=1;b.textContent="Tap again to delete";setTimeout(()=>{if(b.isConnected){delete card.dataset.confirm;b.textContent="Delete";}},3000);}}});
document.addEventListener("change",e=>{const b=e.target.closest("[data-gact]");if(!b||!b.closest(".gp"))return;const card=b.closest("[data-g]"),g=card&&P.goals.find(x=>x.id===card.dataset.g);if(!g)return;const a=b.dataset.gact;
 if(a==="status"){const was=g.status;g.status=b.value;if(b.value==="done"&&was!=="done"){addXP(50,"Goal achieved");}}
 if(a==="ms"){g.ms[+b.dataset.i].done=b.checked;if(b.checked)addXP(5,"Milestone");const before=g.status;gSync(g);if(g.status==="done"&&before!=="done")addXP(50,"Goal achieved");if(!b.checked&&g.status==="done")g.status="doing";}
 if(a==="wk"){const wk=gWeek();g.wkd=g.wkd||{};const s=new Set(g.wkd[wk]||[]);b.checked?s.add(+b.dataset.i):s.delete(+b.dataset.i);g.wkd[wk]=[...s];if(b.checked&&s.size===g.wk.length)addXP(10,"Full week");}
 save();renderGoals();});

/* ---------- Organizations: admin + member ---------- */
let ORG=null,ORGBUSY=false,TEAMQ="",TEAMOPEN=null;
const orgOn=()=>SBMODE&&!!SB;
const pdone=p=>p&&p.lessons?Object.values(p.lessons).filter(x=>x&&x.done).length:0;
const pdoneId=(p,id)=>!!(p&&p.lessons&&p.lessons[key(id)]&&p.lessons[key(id)].done);
function pstreak(p){if(!p||!Array.isArray(p.days))return 0;const s=new Set(p.days),d=new Date();if(!s.has(dstr(d)))d.setDate(d.getDate()-1);let n=0;while(s.has(dstr(d))){n++;d.setDate(d.getDate()-1);}return n;}
const ago=t=>{if(!t)return "never";const m=(Date.now()-new Date(t))/6e4;return m<2?"just now":m<60?Math.round(m)+" min ago":m<1440?Math.round(m/60)+" h ago":Math.round(m/1440)+" days ago";};
async function loadOrg(force){if(!orgOn()||!USER){ORG=null;return null;}if(ORG&&!force)return ORG;
 const {data:info,error}=await SB.rpc("my_org_info");if(error){ORG={err:error.message};return ORG;}
 const o=info&&info[0];if(!o){ORG={none:true};return ORG;}
 const {data:as}=await SB.from("assignments").select("id,lesson_id,due,note,created_at").order("due",{ascending:true,nullsFirst:false});
 ORG={...o,assigns:as||[],team:null};if(o.role==="admin"){const {data:t,error:e2}=await SB.rpc("org_dashboard");ORG.team=e2?[]:t||[];}
 orgChip();return ORG;}
function orgChip(){const a=$("#acct");if(!a||!USER)return;const c=a.querySelector(".orgchip");const html=ORG&&ORG.name?`<a class="chip orgchip" href="#team" title="Your organization">${ORG.role==="admin"?"Admin":"Member"} &middot; ${esc(ORG.name)}</a>`:"";if(c)c.outerHTML=html||"";else if(html)a.insertAdjacentHTML("afterbegin",html);}
async function orgFn(body){const {data:{session}}=await SB.auth.getSession();if(!session)throw new Error("Please sign in again");
 const r=await fetch(CFG.supabaseUrl.replace(/\/$/,"")+"/functions/v1/org-admin",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+session.access_token,apikey:CFG.supabaseKey},body:JSON.stringify(body)});
 const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Something went wrong");return d;}
const rpcErr=e=>(e&&e.message||"Something went wrong").replace(/^.*?exception:\s*/i,"");
async function rpc(name,args){const {data,error}=await SB.rpc(name,args||{});if(error)throw new Error(rpcErr(error));return data;}
const genPw=()=>{const c="abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";let s="";const a=new Uint32Array(10);crypto.getRandomValues(a);a.forEach(x=>s+=c[x%c.length]);return s;};
const lessonT=id=>{const l=LESSONS.find(x=>x.id===id);return l?l.t:id;};
function teamShell(inner){return `<div class="tm">${inner}</div>`;}
function renderTeam(msg){
 if(hasClaude){$("#main").innerHTML=WRAP(`<p class="kick">Teams</p><h1>Organizations live on the website</h1><p class="lead">Admin and member accounts use the website's login. Open the website to create or join an organization.</p><div class="acts"><a class="btn pri" href="https://ghost028-fde-path-academy.static.hf.space/#team" target="_blank" rel="noopener">Open the website</a></div>`,760);return;}
 if(!SBMODE){$("#main").innerHTML=WRAP(`<p class="kick">Teams</p><h1>Login isn't switched on</h1><p class="lead">Add your Supabase details to js/config.js to use organizations.</p>`,760);return;}
 if(!AUTHREADY){$("#main").innerHTML=WRAP(`<p class="lead">Loading your account&hellip;</p>`,760);return;}
 if(!USER){$("#main").innerHTML=teamShell(`<section class="band tm-hero"><div class="wrap"><p class="kick">Teams</p><h1>Learn together as an organization</h1><p class="lead">An <b>admin</b> creates the organization, adds people and assigns lessons. <b>Members</b> join with an invite code and learn. The admin sees everyone's progress in one dashboard.</p><div class="acts"><a class="btn pri" href="#login">Sign in or create an account</a></div>${PENDINGJOIN()?`<p class="tm-note">Invite code <b>${esc(PENDINGJOIN())}</b> is saved - sign in and you'll join automatically.</p>`:""}</div></section>`);return;}
 if(!ORG){$("#main").innerHTML=WRAP(`<p class="lead">Loading your organization&hellip;</p>`,760);loadOrg().then(()=>{if(location.hash==="#team")renderTeam(msg);});return;}
 if(ORG.err){$("#main").innerHTML=WRAP(`<h1>Couldn't load your organization</h1><p class="lead">${esc(ORG.err)}</p><div class="acts"><button class="pri" data-act="orgreload">Try again</button></div>`,760);return;}
 if(ORG.none)return renderNoOrg(msg);
 if(ORG.role==="admin")return renderAdmin(msg);
 renderMember(msg);}
function PENDINGJOIN(){try{return sessionStorage.getItem("fde.join")||"";}catch{return "";}}
function renderNoOrg(msg){const pj=PENDINGJOIN(),nm=nameOf(USER).split("@")[0];
 $("#main").innerHTML=teamShell(`<section class="band tm-hero"><div class="wrap"><p class="kick">Teams</p><h1>Create or join an organization</h1><p class="lead">You're signed in as <b>${esc(USER.email)}</b>. Pick one: start your own organization as its admin, or join one with the invite code your admin gave you.</p>${msg?`<p class="tm-msg">${esc(msg)}</p>`:""}</div></section>
 <section class="band"><div class="wrap tm-two">
  <form class="tm-card" id="orgjoin"><h2>Join with a code</h2><p class="lead">For learners. Your admin shares an 8-letter code or an invite link.</p><label class="fld">Invite code<input name="code" required maxlength="12" value="${esc(pj)}" autocomplete="off" style="text-transform:uppercase;letter-spacing:.12em"></label><label class="fld">Your name (shown to your admin)<input name="name" value="${esc(nm)}" maxlength="80"></label><button class="pri" type="submit">Join organization</button></form>
  <form class="tm-card" id="orgnew"><h2>Create an organization</h2><p class="lead">For team leads and trainers. You become the <b>admin</b>: add members, assign lessons and see progress.</p><label class="fld">Organization name<input name="org" required minlength="2" maxlength="80" placeholder="e.g. Flyjac AI Learning Group"></label><label class="fld">Your name<input name="name" value="${esc(nm)}" maxlength="80"></label><button type="submit">Create as admin</button></form>
 </div></section>`);}
function assignStatus(a,p){const done=pdoneId(p,a.lesson_id),late=a.due&&!done&&new Date(a.due+"T23:59:59")<new Date();return done?["done","Done"]:late?["late","Overdue"]:["todo",a.due?"Due "+new Date(a.due).toLocaleDateString(undefined,{day:"numeric",month:"short"}):"No due date"];}
function renderMember(msg){const A=ORG.assigns,done=A.filter(a=>isDone(a.lesson_id)).length;
 $("#main").innerHTML=teamShell(`<section class="band tm-hero"><div class="wrap"><p class="kick">Member</p><h1>${esc(ORG.name)}</h1><p class="lead">${ORG.members} people learning together. Your admin can see your lesson progress, XP and streak.</p>${msg?`<p class="tm-msg">${esc(msg)}</p>`:""}
  <div class="tm-stats"><div><b>${done}/${A.length}</b><span>Assigned lessons done</span></div><div><b>${doneCount()}</b><span>Lessons done overall</span></div><div><b>${streak()}</b><span>Day streak</span></div></div></div></section>
 <section class="band"><div class="wrap" style="max-width:960px"><h2>Assigned to you</h2>${A.length?`<ul class="tm-as">${A.map(a=>{const [s,t]=assignStatus(a,P);return `<li class="s-${s}"><a href="#l-${key(a.lesson_id)}"><span class="ex-id">${esc(a.lesson_id)}</span><span class="tm-at">${esc(lessonT(a.lesson_id))}${a.note?`<small>${esc(a.note)}</small>`:""}</span><span class="tm-badge ${s}">${t}</span></a></li>`;}).join("")}</ul>`:`<p class="lead">Nothing assigned yet. Your admin will add lessons here.</p>`}
 <div class="acts" style="margin-top:28px"><button data-act="orgleave">Leave organization</button></div></div></section>`);}
function memberRow(m,A){const p=m.progress||{},d=pdone(p),ad=A.filter(a=>pdoneId(p,a.lesson_id)).length,open=TEAMOPEN===m.user_id,me=m.user_id===USER.id;
 const mods=COURSE.map((c,mi)=>{const ls=LESSONS.filter(x=>x.m===mi),n=ls.filter(x=>pdoneId(p,x.id)).length;return `<div class="tm-mod"><span>${mi+1}. ${esc(c.t)}</span><i><b style="width:${Math.round(n/ls.length*100)}%"></b></i><em>${n}/${ls.length}</em></div>`;}).join("");
 const goals=(p.goals||[]).map(g=>`<li>${esc(g.title)} <small>(${g.status==="done"?"achieved":g.status==="doing"?"in progress":"not started"})</small></li>`).join("");
 return `<tr class="${open?"open":""}" data-uid="${m.user_id}"><td><button class="tm-name" data-act="teamopen" aria-expanded="${open}"><b>${esc(m.display_name||m.email.split("@")[0])}${me?" (you)":""}</b><small>${esc(m.email)}</small></button></td>
  <td>${me?`<span class="tm-badge admin">Admin</span>`:`<select data-act="orgrole" aria-label="Role"><option value="member" ${m.role==="member"?"selected":""}>Member</option><option value="admin" ${m.role==="admin"?"selected":""}>Admin</option></select>`}</td>
  <td><b>${d}</b>/${LESSONS.length}</td><td>${A.length?`${ad}/${A.length}`:"-"}</td><td>${+p.xp||0}</td><td>${pstreak(p)} d</td><td>${ago(m.updated_at)}</td>
  <td class="tm-act">${me?"":`<button class="sm" data-act="orgpw">Reset password</button><button class="sm" data-act="orgrm">Remove</button>`}</td></tr>
  ${open?`<tr class="tm-detail"><td colspan="8"><div class="tm-dgrid"><div><h4>Progress by module</h4>${mods}</div><div><h4>Assignments</h4><ul class="tm-as sm">${A.map(a=>{const [s,t]=assignStatus(a,p);return `<li class="s-${s}"><span class="ex-id">${esc(a.lesson_id)}</span><span class="tm-at">${esc(lessonT(a.lesson_id))}</span><span class="tm-badge ${s}">${t}</span></li>`;}).join("")||"<li>No assignments yet</li>"}</ul><h4>Goals</h4><ul class="tm-goals">${goals||"<li>No goals set</li>"}</ul><p class="tm-note">Placement: ${p.placement?esc(p.placement.level||"taken"):"not taken"} &middot; joined ${new Date(m.joined_at).toLocaleDateString()}</p></div></div></td></tr>`:""}`;}
function renderAdmin(msg){const T=ORG.team||[],A=ORG.assigns,q=TEAMQ.trim().toLowerCase(),rows=T.filter(m=>!q||(m.email+" "+(m.display_name||"")).toLowerCase().includes(q));
 const active=T.filter(m=>m.updated_at&&Date.now()-new Date(m.updated_at)<7*864e5).length,avg=T.length?Math.round(T.reduce((a,m)=>a+pdone(m.progress),0)/T.length):0;
 const totA=T.length*A.length,doneA=T.reduce((a,m)=>a+A.filter(x=>pdoneId(m.progress,x.lesson_id)).length,0);
 const link=location.href.split("#")[0]+"#join-"+ORG.invite_code;
 $("#main").innerHTML=teamShell(`<section class="band tm-hero"><div class="wrap"><p class="kick">Admin dashboard</p><div class="tm-title"><h1>${esc(ORG.name)}</h1><button class="sm" data-act="orgrename">Rename</button></div>${msg?`<p class="tm-msg">${esc(msg)}</p>`:""}
  <div class="tm-stats"><div><b>${T.length}</b><span>Members</span></div><div><b>${active}</b><span>Active this week</span></div><div><b>${avg}</b><span>Average lessons done</span></div><div><b>${totA?Math.round(doneA/totA*100):0}%</b><span>Assignments completed</span></div></div>
  <div class="tm-invite"><div><span class="tm-lbl">Invite code</span><code class="tm-code">${esc(ORG.invite_code)}</code></div><div class="acts"><button class="pri sm" data-act="orgcopy" data-v="${esc(link)}">Copy invite link</button><button class="sm" data-act="orgcopy" data-v="${esc(ORG.invite_code)}">Copy code</button><button class="sm" data-act="orgcode">New code</button></div><p class="tm-note">Anyone with the code can join as a member. Make a new code to stop old invites working.</p></div></div></section>
 <section class="band"><div class="wrap">
  <div class="tm-bar"><h2 style="margin:0">Members</h2><input class="ex-q" type="search" placeholder="Search name or email" value="${esc(TEAMQ)}" id="teamq" aria-label="Search members"><button class="sm" data-act="orgcsv">Download CSV</button><button class="sm" data-act="orgreload">Refresh</button></div>
  <div class="tm-tablew"><table class="tm-table"><thead><tr><th>Name</th><th>Role</th><th>Lessons</th><th>Assigned</th><th>XP</th><th>Streak</th><th>Last active</th><th></th></tr></thead><tbody>${rows.map(m=>memberRow(m,A)).join("")||`<tr><td colspan="8">No one matches.</td></tr>`}</tbody></table></div>
  <div class="tm-two" style="margin-top:28px">
   <form class="tm-card" id="orgadd"><h2>Add a member</h2><p class="lead">Creates a ready-to-use account. No email confirmation needed - share the email and password with them.</p>
    <label class="fld">Name<input name="name" maxlength="80" required></label><label class="fld">Email<input name="email" type="email" required autocomplete="off"></label>
    <label class="fld">Temporary password<span class="tm-pw"><input name="password" required minlength="8" value="${genPw()}" autocomplete="off"><button type="button" class="sm" data-act="orggen">New</button></span></label>
    <label class="fld">Role<select name="role"><option value="member">Member (learner)</option><option value="admin">Admin</option></select></label><button class="pri" type="submit">Add member</button><p class="authmsg" id="orgaddmsg" aria-live="polite"></p></form>
   <form class="tm-card" id="orgassign"><h2>Assign a lesson</h2><p class="lead">Every member sees it on their Team page with the due date.</p>
    <label class="fld">Lesson<select name="lesson">${COURSE.map((c,mi)=>`<optgroup label="Module ${mi+1}: ${esc(c.t)}">${LESSONS.filter(x=>x.m===mi).map(x=>`<option value="${x.id}" ${A.some(a=>a.lesson_id===x.id)?"disabled":""}>${x.id} ${esc(x.t)}</option>`).join("")}</optgroup>`).join("")}</select></label>
    <label class="fld">Due date<input type="date" name="due"></label><label class="fld">Note (optional)<input name="note" maxlength="300" placeholder="e.g. Do the debugging exercise too"></label><button class="pri" type="submit">Assign to everyone</button>
    ${A.length?`<h3 style="margin-top:12px">Assigned (${A.length})</h3><ul class="tm-as sm">${A.map(a=>{const n=T.filter(m=>pdoneId(m.progress,a.lesson_id)).length;return `<li><span class="ex-id">${esc(a.lesson_id)}</span><span class="tm-at">${esc(lessonT(a.lesson_id))}<small>${a.due?"Due "+esc(a.due):"No due date"} &middot; ${n}/${T.length} done</small></span><button class="sm" type="button" data-act="orgunassign" data-id="${a.id}" aria-label="Remove assignment">Remove</button></li>`;}).join("")}</ul>`:""}</form>
  </div>
  <div class="acts" style="margin-top:28px"><button data-act="orgleave">Leave organization</button></div></div></section>`);
 const tq=$("#teamq");tq.oninput=()=>{TEAMQ=tq.value;const pos=tq.selectionStart;renderAdmin();const n=$("#teamq");n.focus();n.setSelectionRange(pos,pos);};}
async function orgDo(fn,okMsg){if(ORGBUSY)return;ORGBUSY=true;try{await fn();await loadOrg(true);ORGBUSY=false;renderTeam(okMsg);}catch(e){ORGBUSY=false;toast(e.message||"Something went wrong");}}
document.addEventListener("submit",e=>{const f=e.target;if(!["orgjoin","orgnew","orgadd","orgassign"].includes(f.id))return;e.preventDefault();const v=Object.fromEntries(new FormData(f));const b=f.querySelector("[type=submit]");b.disabled=true;
 if(f.id==="orgjoin")orgDo(async()=>{await rpc("join_org",{code:v.code,my_name:v.name||""});try{sessionStorage.removeItem("fde.join");}catch{}addXP(10,"Joined a team");},"You joined! Your assigned lessons are below.").finally(()=>b.disabled=false);
 if(f.id==="orgnew")orgDo(async()=>{await rpc("create_org",{org_name:v.org,my_name:v.name||""});},"Organization created. Share the invite link or add members below.").finally(()=>b.disabled=false);
 if(f.id==="orgadd"){const m=$("#orgaddmsg");m.textContent="Creating account...";orgFn({action:"create_member",name:v.name,email:v.email,password:v.password,role:v.role}).then(async()=>{const txt=`Account ready for ${v.email}. Password: ${v.password} - share it with them privately.`;await loadOrg(true);renderTeam(txt);}).catch(err=>{m.textContent=err.message;b.disabled=false;});}
 if(f.id==="orgassign")orgDo(async()=>{const {error}=await SB.from("assignments").insert({org_id:ORG.id,lesson_id:v.lesson,due:v.due||null,note:v.note||null});if(error)throw new Error(/duplicate/i.test(error.message)?"That lesson is already assigned":rpcErr(error));},"Lesson assigned to everyone.").finally(()=>b.disabled=false);});
document.addEventListener("change",e=>{const s=e.target.closest('[data-act="orgrole"]');if(!s)return;const uid=s.closest("tr").dataset.uid;orgDo(()=>rpc("set_member_role",{member:uid,new_role:s.value}),"Role updated.");});
Object.assign(acts,{
 teamopen(b){const uid=b.closest("tr").dataset.uid;TEAMOPEN=TEAMOPEN===uid?null:uid;renderAdmin();},
 orgreload(){ORG=null;loadOrg(true).then(()=>renderTeam());},
 orgcopy(b){navigator.clipboard&&navigator.clipboard.writeText(b.dataset.v).then(()=>toast("Copied"),()=>toast(b.dataset.v));},
 orgcode(){orgDo(()=>rpc("new_invite_code"),"New invite code made. Old links no longer work.");},
 orggen(b){b.closest("form").password.value=genPw();},
 orgrename(){const n=prompt("New organization name",ORG.name);if(n&&n.trim().length>=2)orgDo(()=>rpc("rename_org",{new_name:n}),"Renamed.");},
 orgrm(b){const tr=b.closest("tr"),m=ORG.team.find(x=>x.user_id===tr.dataset.uid);if(b.dataset.sure){orgDo(()=>rpc("remove_member",{member:m.user_id}),`${m.display_name||m.email} was removed.`);}else{b.dataset.sure=1;b.textContent="Tap again to remove";setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent="Remove";}},3000);}},
 orgpw(b){const m=ORG.team.find(x=>x.user_id===b.closest("tr").dataset.uid),pw=genPw();b.disabled=true;orgFn({action:"reset_password",user_id:m.user_id,password:pw}).then(()=>renderTeam(`New password for ${m.email}: ${pw} - share it privately.`)).catch(e=>{toast(e.message);b.disabled=false;});},
 orgunassign(b){orgDo(async()=>{const {error}=await SB.from("assignments").delete().eq("id",b.dataset.id);if(error)throw new Error(rpcErr(error));},"Assignment removed.");},
 orgleave(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Tap again to leave";return;}orgDo(()=>rpc("leave_org"),"You left the organization.");},
 orgcsv(){const A=ORG.assigns,rows=[["Name","Email","Role","Lessons done","Assigned done","Assigned total","XP","Streak days","Last active","Joined"]].concat(ORG.team.map(m=>{const p=m.progress||{};return [m.display_name||"",m.email,m.role,pdone(p),A.filter(a=>pdoneId(p,a.lesson_id)).length,A.length,+p.xp||0,pstreak(p),m.updated_at||"",m.joined_at];}));
  const csv=rows.map(r=>r.map(x=>{x=String(x);return /^[=+\-@]/.test(x)?"'"+x:x;}).map(x=>/[",\n]/.test(x)?`"${x.replace(/"/g,'""')}"`:x).join(",")).join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download=`${ORG.name.replace(/[^\w ]+/g,"").trim()||"team"} progress.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);}});
async function orgAfterLogin(){if(!orgOn()||!USER)return;ORG=null;await loadOrg(true);const pj=PENDINGJOIN();if(pj&&ORG&&ORG.none&&location.hash!=="#team")location.hash="team";else if(location.hash==="#team"||location.hash.startsWith("#join-"))renderTeam();}

/* ---------- voice: explain code, listen to sections, daily plan ---------- */
const XPL={};
async function explainCode(ed){const id=ed.dataset.ed;if(XPL[id])XPL[id].stop();const {code,stdin}=edVals(ed);let box=$(".xpl",ed);
 if(!box){box=document.createElement("div");box.className="xpl";ed.append(box);}
 if(!window.FDE3D){box.innerHTML='<p class="vz-load">The explainer did not load. Refresh the page and try again.</p>';return;}
 box.innerHTML='<p class="vz-load">Running your code so I can explain it&hellip;</p>';markDay();
 const out=await runPy(code,stdin,TRACER);const d=lastMarker(out,"__VIZ__");
 if(!d||!d.steps.length){box.innerHTML=`<p class="vz-load">${esc(d&&d.err||out||"Nothing to explain yet - add some code first.")}</p>`;return;}
 const info=FDE3D.analyse(code,d.steps),lines=code.split("\n"),seen={},items=[];let skipped=0;
 const real=lines.filter(x=>x.trim()&&!x.trim().startsWith("#")).length;
 items.push({l:0,t:`This program has ${real} line${real===1?"":"s"} of code. Python runs it from top to bottom, one line at a time. Let's follow it.`});
 d.steps.forEach((s,i)=>{const k=s.l+"|"+s.e+"|"+s.f;seen[k]=(seen[k]||0)+1;if(seen[k]>2||items.length>45){skipped++;return;}items.push({l:s.l,ret:s.e==="return",t:FDE3D.narrate(i,d.steps,info,d.out)});});
 if(skipped)items.push({l:0,t:`After that, the same lines repeat ${skipped} more time${skipped===1?"":"s"} in the same way, so I'll skip ahead.`});
 items.push({l:0,t:d.err?`Then an error stops the program: ${esc(d.err)}`:d.out.trim()?`Finished! The program printed: <code>${esc(d.out.trim().slice(0,300))}</code>`:"Finished! This program didn't print anything - add a print() to see a result."});
 let k=-1,paused=false,alive=true,tm=null;
 box.innerHTML=`<div class="vz-bar"><b>&#128266; Explaining your code</b><span class="sp"></span><span class="xpl-pos"></span><button data-xp="close" aria-label="Close explainer">Close</button></div>
  <div class="xpl-grid"><div class="vz-code xpl-code"></div><div><p class="xpl-say" aria-live="polite"></p><div class="vz-ctl"><button data-xp="prev">&lsaquo; Back</button><button class="run" data-xp="pause">Pause</button><button data-xp="next">Next &rsaquo;</button></div>
  ${FDEV&&FDEV.ok?"":`<p class="vc-note">Your browser can't speak, so the explanation plays as text.</p>`}</div></div>`;
 const draw=()=>{const it=items[k];$(".xpl-pos",box).textContent=`${k+1} / ${items.length}`;
  $(".xpl-code",box).innerHTML=lines.map((t,j)=>`<div class="vz-ln ${j+1===it.l?"cur":""}"><span class="vz-no">${j+1}</span><code>${hl(t)||" "}</code></div>`).join("");
  const cl=$(".xpl-code .cur",box);if(cl){const c=$(".xpl-code",box);c.scrollTop=Math.max(0,cl.offsetTop-c.clientHeight/2);}
  $(".xpl-say",box).innerHTML=(it.l?`<span class="th-line">${it.ret?"Return":"Line "+it.l}</span> `:"")+it.t;};
 const go=j=>{if(!alive)return;clearTimeout(tm);if(j>=items.length){$('[data-xp="pause"]',box).textContent="Replay";paused=true;return;}k=Math.max(0,j);draw();
  const it=items[k],say=(it.l&&!it.ret?`Line ${it.l}. `:"")+it.t;
  const p=FDEV&&FDEV.ok?FDEV.speak(say,{force:true}):new Promise(r=>setTimeout(()=>r(true),1200+FDEV.plain(say).split(" ").length*330));
  p.then(fin=>{if(alive&&!paused&&fin!==false)tm=setTimeout(()=>go(k+1),300);});};
 const ctl=XPL[id]={stop(){alive=false;clearTimeout(tm);if(window.FDEV)FDEV.stop();delete XPL[id];}};
 box.onclick=e=>{const b=e.target.closest("[data-xp]");if(!b)return;const a=b.dataset.xp;
  if(a==="close"){ctl.stop();box.remove();return;}
  if(a==="pause"){if(b.textContent==="Replay"){paused=false;b.textContent="Pause";go(0);return;}paused=!paused;b.textContent=paused?"Resume":"Pause";if(paused){clearTimeout(tm);FDEV.stop();}else go(k);return;}
  paused=false;$('[data-xp="pause"]',box).textContent="Pause";if(window.FDEV)FDEV.stop();go(a==="next"?k+1:k-1);};
 addXP(5,"Code explained");go(0);}
const SAYSKIP=".ed,pre,button,select,input,textarea,svg,.dk,.viz,.xpl,.fx,.say,.stp-art,script,style,[aria-hidden=true]";
function sectionText(sec){const c=sec.cloneNode(true);c.querySelectorAll(SAYSKIP).forEach(x=>x.remove());return FDEV.plain(c.innerHTML);}
function addListen(root){if(!window.FDEV||!FDEV.ok)return;root.querySelectorAll(".sec:not(.fx-sec)>h2,.sec:not(.fx-sec)>.sh>h2").forEach(h=>{if(h.querySelector(".say"))return;const b=document.createElement("button");b.className="say";b.type="button";b.dataset.act="saysec";b.setAttribute("aria-label","Listen to this section");b.innerHTML="&#128266; Listen";h.appendChild(b);});}
new MutationObserver(()=>addListen(document.getElementById("main"))).observe(document.getElementById("main"),{childList:true,subtree:true});
function coachText(){const hr=new Date().getHours(),g=hr<12?"Good morning":hr<17?"Good afternoon":"Good evening";
 const n=((typeof USER!=="undefined"&&USER&&nameOf(USER))||P.name||"").split(/[\s@]/)[0];const s=streak(),nx=nextLesson(),G=(P.goals||[]),wk=gWeek();
 let t=`${g}${n?", "+n:""}! `+(s?`You're on a ${s} day learning streak. Keep it alive today. `:`Let's start a learning streak today. Even one lesson counts. `);
 if(nx)t+=`Your next lesson is ${nx.id}: ${nx.t}. `;
 const open=G.filter(x=>x.status!=="done");
 open.forEach(x=>{const done=(x.wkd||{})[wk]||[],left=x.wk.filter((w,i)=>!done.includes(i)),m=x.ms.find(y=>!y.done);
  t+=`Goal: ${x.title}. You're ${gPct(x)} percent there. `+(m?`Next milestone: ${m.t}. `:"")+(x.wk.length?(left.length?`Still to do this week: ${left.slice(0,3).join("; ")}. `:`Every action this week is done. Great work! `):"");});
 if(!G.length)t+="You have no goals yet. Pick a ready-made plan on the Goals page. ";else if(!open.length)t+="All your goals are achieved. Time to set a new one! ";
 return t+"Small steps every day. Let's go!";}
Object.assign(acts,{
 explain(b){explainCode(b.closest(".ed"));},
 saysec(b){if(b.classList.contains("on")){FDEV.stop();return;}$$(".say.on").forEach(x=>{x.classList.remove("on");x.innerHTML="&#128266; Listen";});
  const sec=b.closest(".sec");b.classList.add("on");b.innerHTML="&#9632; Stop";FDEV.speak(sectionText(sec),{force:true}).then(()=>{b.classList.remove("on");b.innerHTML="&#128266; Listen";});},
 coach(b){if(b.classList.contains("on")){FDEV.stop();return;}b.classList.add("on");const old=b.innerHTML;b.innerHTML="&#9632; Stop";const t=coachText();
  const box=$("#coachsay");if(box){box.hidden=false;box.textContent=t;}FDEV.speak(t,{force:true}).then(()=>{b.classList.remove("on");b.innerHTML=old;});}});
window.addEventListener("hashchange",()=>{if(window.FDEV)FDEV.stop();Object.values(XPL).forEach(x=>x.stop());});
if(window.FDEV&&FDEV.ok){const tr=$(".tright");if(tr)tr.insertBefore(FDEV.control(),$("#acct"));}

/* ---------- Business Cases: all 17 modules at a glance ---------- */
let CASEDEP="all";
const DEPT=c=>/financ|billing/i.test(c)?"Finance & billing":/logistic|operations|pricing/i.test(c)&&!/^it /i.test(c)?"Logistics & operations":/customer|support|account/i.test(c)?"Customer service":/it oper|infra|integr/i.test(c)?"IT & integration":/analytic|quality/i.test(c)?"Data & quality":/complian|secur/i.test(c)?"Security & compliance":"FDE & career";
function renderCases(){const B=FDEX.list.filter(isBiz),deps=[...new Set(B.map(f=>DEPT(f.c||"")))].sort(),fx=P.fx||{};
 const show=B.filter(f=>CASEDEP==="all"||DEPT(f.c||"")===CASEDEP),watched=B.filter(f=>(fx[f.id]||{}).w).length;
 $("#main").innerHTML=`<section class="band cs-hero"><div class="wrap"><p class="kick">Business cases</p><h1>Every module, solved like a real business problem</h1><p class="lead">${B.length} end-to-end cases across all ${COURSE.length} modules. Each one shows the process as an animation, the <b>business rules</b> as YES/NO decisions, the <b>before &rarr; after impact</b>, and the <b>logic as runnable code</b> you can explain line by line. <b>${watched}/${B.length}</b> watched.</p>
  <div class="ex-filt cs-filt" role="group" aria-label="Filter by department"><button class="${CASEDEP==="all"?"on":""}" data-act="casedep" data-k="all">All departments</button>${deps.map(d=>`<button class="${CASEDEP===d?"on":""}" data-act="casedep" data-k="${esc(d)}">${esc(d)}</button>`).join("")}</div></div></section>
 ${WRAP(`<div class="cs-grid">${COURSE.map((m,mi)=>{const cs=show.filter(f=>f.m===mi+1);if(!cs.length)return "";return `<section class="cs-mod"><a class="cs-mh" href="#m-${mi+1}"><span class="cs-num">${mi+1}</span><span>${esc(m.t)}</span></a>
  ${cs.map(f=>{const rules=f.steps.filter(s=>s.k==="rule"),o=fx[f.id]||{};return `<a class="cs-card" href="#ex-${key(f.id)}"><div class="cs-top"><span class="ex-id">${f.id}</span><span class="cs-dep">${esc(f.c||"")}</span>${o.w?`<span class="ex-tick" aria-label="Watched">${TICK}</span>`:""}</div>
   <h3>${esc(f.t)}</h3><ul class="cs-rules">${rules.map(r=>`<li><span class="cs-dia" aria-hidden="true">&#9670;</span>${esc(r.label)} <b class="${r.payload&&r.payload.result?"t-ok":"t-no"}">${r.payload&&r.payload.result?"YES":"NO"}</b></li>`).join("")}</ul>
   ${f.o?`<p class="cs-imp"><span>${esc(f.o.before)}</span> &rarr; <span>${esc(f.o.after)}</span></p>${f.o.kpi?`<span class="fx-kpi cs-kpi">${esc(f.o.kpi)}</span>`:""}`:""}
   <span class="cs-go">Watch, run &amp; explain &rarr;</span></a>`;}).join("")}</section>`;}).join("")}</div>`,1240)}`;}
Object.assign(acts,{casedep(b){CASEDEP=b.dataset.k;renderCases();}});

/* ---------- V2 Business Lens: module terminology across industries (separate from lessons & business cases) ---------- */
let LM=1,LIND="all",LQ="",LQZ=null,LWALK=null;
const LENS=()=>window.FDE_LENS;
const indB=k=>{const i=LENS().IND[k]||[k,""];return `<span class="ln-ind" data-i="${k}">${i[1]} ${esc(i[0])}</span>`;};
function lensSearch(q){const out=[];LENS().MODS.forEach(M=>M.terms.forEach(t=>{const s=(t[0]+" "+t[1]+" "+t[2]+" "+t[3].map(e=>e[1]).join(" ")).toLowerCase();if(s.includes(q))out.push([M.m,t]);}));return out.slice(0,30);}
function renderLens(m){if(!LENS())return;if(m&&m!==LM)LCODE=0;if(m)LM=m;clearTimeout(LCSTEP);const M=LENS().MODS.find(x=>x.m===LM),C=COURSE[LM-1]||{t:""},I=LENS().IND,q=LQ.trim().toLowerCase();clearTimeout(LWALK);
 const termCard=(t,k)=>{const ex=t[3],hit=LIND==="all"||ex.some(e=>e[0]===LIND);return `<article class="ln-term${hit?"":" dim"}"><div class="ln-th"><h3>${esc(t[0])}</h3>${window.FDEV&&FDEV.ok?`<button class="say" data-act="lnsay" data-k="${k}" aria-label="Listen to ${esc(t[0])}">&#128266;</button>`:""}</div>
  <p class="ln-mean">${esc(t[1])}</p><p class="ln-how"><b>How it works:</b> ${esc(t[2])}</p>
  <ul class="ln-ex">${ex.map(e=>`<li class="${LIND==="all"||e[0]===LIND?"":"off"}">${indB(e[0])}<span>${esc(e[1])}</span></li>`).join("")}</ul>${hit?"":`<p class="ln-none">No ${esc(I[LIND][0])} example for this term yet.</p>`}${LCX()&&LCX().M[M.m]?`<button class="lc-see" data-act="lcshow" data-k="${k}">&lt;/&gt; See it in code &rarr;</button>`:""}</article>`;};
 const inIndustry=LIND==="all"?[]:LENS().MODS.filter(x=>x.solve.ind===LIND);
 $("#main").innerHTML=`<section class="band ln-hero"><div class="wrap"><p class="kick">Version 2 &middot; Business Lens</p><h1>Every module's language, in every business</h1>
  <p class="lead">Each module has its own terms - Python talks about variables and loops, SQL about joins and indexes, Linux about processes and permissions. Here every term is explained: <b>what it means</b>, <b>how it works logically</b>, and <b>how real businesses use it</b> - banks, shops, hospitals, factories, telecoms, insurers, schools, airlines and government, not only logistics.</p>
  <div class="ln-inds" role="group" aria-label="Pick an industry"><button class="${LIND==="all"?"on":""}" data-act="lnind" data-k="all">All industries</button>${Object.entries(I).map(([k,[n,e]])=>`<button class="${LIND===k?"on":""}" data-act="lnind" data-k="${k}">${e} ${esc(n)}</button>`).join("")}</div>
  <input class="ex-q ln-q" type="search" placeholder="Search any term in any module - e.g. index, webhook, drift" value="${esc(LQ)}" aria-label="Search terms"></div></section>
 <section class="band" style="padding-top:18px"><div class="wrap ln-grid">
  <nav class="ln-mods" aria-label="Modules">${LENS().MODS.map(x=>`<button class="${x.m===LM?"on":""}" data-act="lnmod" data-m="${x.m}"><span class="cs-num">${x.m}</span><span>${esc((COURSE[x.m-1]||{}).t||"")}</span></button>`).join("")}</nav>
  <div class="ln-main">${q?`<h2>Search: "${esc(LQ)}"</h2>${lensSearch(q).map(([mm,t])=>`<button class="ln-hit" data-act="lnmod" data-m="${mm}"><span class="cs-num">${mm}</span><span><b>${esc(t[0])}</b> - ${esc(t[1])}<small>${esc((COURSE[mm-1]||{}).t||"")}</small></span></button>`).join("")||'<p class="lead">No term found. Try another word.</p>'}`:`
   <p class="crumb" style="margin:0">Module ${LM} &middot; Business Lens</p><h2 style="margin:4px 0 6px">${esc(C.t)}</h2><p class="ln-idea">${esc(M.idea)}</p>
   ${inIndustry.length?`<p class="ln-strip">Full ${esc(I[LIND][0])} solutions: ${inIndustry.map(x=>`<button class="ex-chip" data-act="lnmod" data-m="${x.m}"><span class="ex-id">M${x.m}</span>${esc(x.solve.title)}</button>`).join("")}</p>`:""}
   <h3 class="ln-sh">Key terms (${M.terms.length})</h3><div class="ln-terms">${M.terms.map(termCard).join("")}</div>
   ${lensCodeHTML(M)}
   <div class="ln-two"><section class="ln-box"><h3>&#9889; How it performs</h3><ul>${M.perf.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></section><section class="ln-box"><h3>&#129517; How it's managed</h3><ul>${M.manage.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></section></div>
   <section class="ln-solve"><div class="ln-sh2"><span class="kick" style="margin:0">Logical solution</span>${indB(M.solve.ind)}</div><h3>${esc(M.solve.title)}</h3><p class="ln-prob"><b>Problem:</b> ${esc(M.solve.problem)}</p>
    <ol class="ln-steps">${M.solve.steps.map((s,i)=>`<li data-s="${i}"><span class="ln-n">${i+1}</span><span>${esc(s)}</span></li>`).join("")}</ol>
    <p class="ln-res"><b>Result:</b> ${esc(M.solve.result)}</p><div class="acts"><button class="pri" data-act="lnwalk">&#9654; Walk me through it</button><button data-act="lnquiz">Quick check: 4 questions</button></div><div id="lnquiz"></div></section>
   <div class="acts" style="margin-top:20px">${LM>1?`<button data-act="lnmod" data-m="${LM-1}">&larr; Module ${LM-1}</button>`:""}${LM<LENS().MODS.length?`<button class="pri" data-act="lnmod" data-m="${LM+1}">Module ${LM+1} &rarr;</button>`:""}</div>`}</div></div></section>`;
 const nav=$(".ln-mods"),on=$(".ln-mods .on");if(nav&&on){if(nav.scrollWidth>nav.clientWidth)nav.scrollLeft=on.offsetLeft-nav.clientWidth/2+on.clientWidth/2;else if(nav.scrollHeight>nav.clientHeight)nav.scrollTop=on.offsetTop-nav.clientHeight/2;}
 const s=$(".ln-q");s.oninput=()=>{LQ=s.value;const pos=s.selectionStart;renderLens();const n=$(".ln-q");n.focus();n.setSelectionRange(pos,pos);};}
function lnQuizDraw(){const Z=LQZ,box=$("#lnquiz");if(!box||!Z)return;if(Z.i>=Z.q.length){const perfect=Z.score===Z.q.length;box.innerHTML=`<p class="ln-qend">You got <b>${Z.score}/${Z.q.length}</b>. ${perfect?"Perfect - you speak this module's language!":"Read the term cards again and retry."}</p>`;if(perfect&&!Z.xp){Z.xp=1;addXP(10,"Business Lens check");P.lens=P.lens||{};P.lens[LM]=1;save();}return;}
 const it=Z.q[Z.i];box.innerHTML=`<div class="ln-qz"><p class="ln-qh">Question ${Z.i+1} of ${Z.q.length}: which term is this?</p><p class="ln-qt">${indB(it.ex[0])} ${esc(it.ex[1])}</p><div class="fx-opts">${it.opts.map((o,k)=>`<button data-act="lnans" data-k="${k}">${esc(o)}</button>`).join("")}</div></div>`;}
Object.assign(acts,{
 lnmod(b){LM=+b.dataset.m;LQ="";LQZ=null;location.hash="#lens-"+LM;window.scrollTo({top:0,behavior:"smooth"});},
 lnind(b){LIND=b.dataset.k;renderLens();},
 lnsay(b){const t=LENS().MODS.find(x=>x.m===LM).terms[+b.dataset.k];FDEV.speak(`${t[0]}. ${t[1]} How it works: ${t[2]} In business: ${t[3].map(e=>LENS().IND[e[0]][0]+": "+e[1]).join(". ")}.`,{force:true});},
 lnwalk(b){const M=LENS().MODS.find(x=>x.m===LM),li=$$(".ln-steps li");clearTimeout(LWALK);if(window.FDEV)FDEV.stop();let i=-1;b.textContent="Walking through...";
  const next=()=>{li.forEach((x,j)=>{x.classList.toggle("on",j===i+1);x.classList.toggle("done",j<=i);});i++;if(i>=li.length){b.innerHTML="&#9654; Walk me through it";$(".ln-res").classList.add("on");if(window.FDEV&&FDEV.on)FDEV.speak("Result: "+M.solve.result);return;}
   const txt=(i===0?`Problem: ${M.solve.problem} `:"")+`Step ${i+1}. ${M.solve.steps[i]}`;
   (window.FDEV&&FDEV.on?FDEV.speak(txt):new Promise(r=>setTimeout(r,1500+M.solve.steps[i].length*25))).then(()=>{if(b.isConnected)LWALK=setTimeout(next,300);});};
  $(".ln-res").classList.remove("on");next();},
 lnquiz(){const M=LENS().MODS.find(x=>x.m===LM),names=M.terms.map(t=>t[0]),sh=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
  const q=sh(M.terms).slice(0,4).map(t=>{const ex=sh(t[3])[0];return {ex,ans:t[0],opts:sh([t[0],...sh(names.filter(n=>n!==t[0])).slice(0,3)])};});LQZ={q,i:0,score:0};lnQuizDraw();$("#lnquiz").scrollIntoView({behavior:"smooth",block:"nearest"});},
 lnans(b){const Z=LQZ,it=Z.q[Z.i],pick=it.opts[+b.dataset.k],ok=pick===it.ans;if(ok)Z.score++;
  $$("#lnquiz [data-act=lnans]").forEach((x,k)=>{x.disabled=true;if(it.opts[k]===it.ans)x.classList.add("ok");else if(x===b)x.classList.add("no");});setTimeout(()=>{Z.i++;lnQuizDraw();},ok?700:1400);}});

/* ---------- V2 Business Lens: code lab - how each term works, line by line ---------- */
let LCODE=0,LCSTEP=null;
const LCX=()=>window.FDE_LENS_CODE;
const LANGN={python:"Python",sql:"SQL",bash:"Bash / Linux shell",http:"HTTP",diff:"Code review diff",text:"Design sketch",dockerfile:"Dockerfile",hcl:"Terraform (HCL)",nginx:"Nginx config",yaml:"YAML"};
function lensCodeHTML(M){const X=LCX()&&LCX().M[M.m];if(!X)return "";const k=Math.min(LCODE,X.length-1),E=X[k],t=M.terms[k];
 return `<section class="lc" id="lcode"><div class="lc-head"><h3>&lt;/&gt; See it in code</h3><p class="lead">How each term actually works - every line explained. ${E.run?"This one runs live in your browser.":"Shown with its real output."}</p></div>
 <div class="lc-tabs" role="tablist">${M.terms.map((x,i)=>`<button role="tab" aria-selected="${i===k}" class="${i===k?"on":""}" data-act="lctab" data-k="${i}">${esc(x[0])}</button>`).join("")}</div>
 <div class="lc-box"><div class="lc-bar"><b>${esc(t[0])}</b><span class="lc-lang">${esc(LANGN[E.l]||E.l)}</span><span class="sp"></span><button class="sm" data-act="lcstep">&#9654; Step through</button>${E.run?`<button class="sm run" data-act="lcrun">Run &#9656;</button>`:""}<button class="sm" data-act="lccopy">Copy</button></div>
  <p class="lc-what"><b>The idea:</b> ${esc(t[1])} ${esc(t[2])}</p>
  <ol class="lc-lines">${E.lines.map((p,i)=>`<li class="${p[1]?"has":""}" data-i="${i}"><span class="lc-no">${i+1}</span><code>${E.l==="python"?(hl(p[0])||" "):esc(p[0])||" "}</code>${p[1]?`<span class="lc-note">${esc(p[1])}</span>`:"<span></span>"}</li>`).join("")}</ol>
  <div class="lc-outw"><p class="vz-h">${E.run?"Output (press Run to see it live)":"Output"}</p><pre class="lc-out">${esc(E.o||"(no output)")}</pre></div></div></section>`;}
function lensCodeRun(btn){const M=LENS().MODS.find(x=>x.m===LM),E=LCX().M[M.m][LCODE],code=E.lines.map(p=>p[0]).join("\n"),out=$(".lc-out");
 btn.disabled=true;out.textContent="Running...";markDay();
 const prog=E.l==="sql"?LCX().runner.replace("__SETUP__",JSON.stringify(LCX().setup)).replace("__CODE__",JSON.stringify(code)):code;
 runPy(prog,"").then(r=>{out.textContent=(r||"").trimEnd()||"(no output)";$(".lc-outw .vz-h").textContent="Live output";out.classList.add("flash");setTimeout(()=>out.classList.remove("flash"),900);}).catch(()=>{out.textContent="Could not run here - the expected output is:\n"+E.o;}).finally(()=>btn.disabled=false);}
Object.assign(acts,{
 lctab(b){LCODE=+b.dataset.k;clearTimeout(LCSTEP);if(window.FDEV)FDEV.stop();const M=LENS().MODS.find(x=>x.m===LM);$("#lcode").outerHTML=lensCodeHTML(M);},
 lcshow(b){LCODE=+b.dataset.k;const M=LENS().MODS.find(x=>x.m===LM);$("#lcode").outerHTML=lensCodeHTML(M);$("#lcode").scrollIntoView({behavior:"smooth",block:"start"});},
 lcrun(b){lensCodeRun(b);},
 lccopy(){const M=LENS().MODS.find(x=>x.m===LM),E=LCX().M[M.m][LCODE];navigator.clipboard&&navigator.clipboard.writeText(E.lines.map(p=>p[0]).join("\n")).then(()=>toast("Code copied"));},
 lcstep(b){const M=LENS().MODS.find(x=>x.m===LM),E=LCX().M[M.m][LCODE],rows=$$(".lc-lines li");clearTimeout(LCSTEP);if(window.FDEV)FDEV.stop();
  if(b.dataset.on){delete b.dataset.on;b.innerHTML="&#9654; Step through";rows.forEach(r=>r.classList.remove("on","done"));return;}
  b.dataset.on=1;b.innerHTML="&#9632; Stop";let i=-1;$(".lc-outw").classList.remove("show");
  const next=()=>{i++;rows.forEach((r,j)=>{r.classList.toggle("on",j===i);r.classList.toggle("done",j<i);});
   if(i>=rows.length){delete b.dataset.on;b.innerHTML="&#9654; Step through";$(".lc-outw").classList.add("show");if(window.FDEV&&FDEV.on)FDEV.speak("And the output is: "+E.o.split("\n").slice(0,3).join(". "));return;}
   const p=E.lines[i];if(!p[1]&&!p[0].trim()){LCSTEP=setTimeout(next,150);return;}
   const say=p[1]?`Line ${i+1}. ${p[1]}`:"";const cur=rows[i];if(cur&&cur.scrollIntoView){const L=$(".lc-lines");if(L.scrollHeight>L.clientHeight)L.scrollTop=cur.offsetTop-L.clientHeight/2;}
   (say&&window.FDEV&&FDEV.on?FDEV.speak(say):new Promise(r=>setTimeout(r,p[1]?1300+p[1].length*28:450))).then(()=>{if(b.dataset.on)LCSTEP=setTimeout(next,250);});};
  next();}});

/* ---------- start ---------- */
renderAccount();if(SBMODE)initSB();else if(APIMODE)initAPI();
route();
setTimeout(()=>ensurePy().catch(()=>{}),1200);
(async()=>{if(!hasClaude)return;try{const [db,user]=await Promise.all([claude.use("db"),claude.use("user")]);if(!db||!user)return;
 const uid=await user.id();DB=db.collection("data/users/"+uid);setSync("Syncing...");
 const snap=await withTimeout(DB.doc("progress").get(),10000);
 if(snap.exists){const r=snap.data();if((r.ts||0)>(P.ts||0)){P=JSON.parse(JSON.stringify(r));P.lessons=P.lessons||{};P.days=P.days||[];try{localStorage.setItem("fde.progress",JSON.stringify(P))}catch{}route();}dbLive=true;if((P.ts||0)>(r.ts||0))save();}
 else if(!(snap.metadata&&snap.metadata.fromCache)){dbLive=true;if(P.ts)save();}
 setSync(dbLive?"Synced to your account":"Saved on this device",dbLive);
}catch{setSync("Saved on this device");}})();
}
