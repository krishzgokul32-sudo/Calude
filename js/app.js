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
onmessage=async e=>{const m=e.data;if(m.t==="runner"){runner=m.src;return}try{await ready;try{await py.loadPackagesFromImports(m.code)}catch(x){}postMessage({t:"start",id:m.id});py.globals.set("__src",m.code);py.globals.set("__stdin",m.stdin||"");const out=py.runPython(runner);postMessage({t:"done",id:m.id,out:String(out)})}catch(err){postMessage({t:"done",id:m.id,out:"Runner error: "+err})}}`;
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
async function runPy(code,stdin){
 try{await ensurePy();}catch{return "Python couldn't start in this view. Reload the page, or run this code in VS Code on your laptop.";}
 if(PY.mode==="main"){try{try{await PY.main.loadPackagesFromImports(code)}catch{}PY.main.globals.set("__src",code);PY.main.globals.set("__stdin",stdin||"");return String(PY.main.runPython(RUNNER));}catch(e){return "Runner error: "+e;}}
 return new Promise(res=>{const id=++PY.n;PY.q.set(id,{res});PY.w.postMessage({id,code,stdin});});}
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
function editor(id,code,stdin,keep){ORIG[id]={code,stdin:stdin||""};const st=LS(cur.id);const c=keep&&st.code[id]!=null?st.code[id]:code;
 const rows=Math.min(26,Math.max(4,c.split("\n").length+1));
 return `<div class="ed" data-ed="${id}" ${keep?"data-keep":""}><div class="edbar"><span class="fn">main.py</span><span class="sp"></span><button data-act="copyed">Copy</button><button data-act="reset">Reset</button><button class="run" data-act="run">Run &#9656;</button></div>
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
 <div class="meta"><span class="pill">${esc(L.time||"2-3 hours")}</span><span class="pill">${esc(L.level||"Beginner")}</span>${BUILT[cur.id]?"":'<span class="pill acc">Written by your AI mentor</span>'}${SN[cur.id]?`<span class="pill" title="Watch the matching session there, then practise on SNA Labs">Selfmade Ninja: ${esc(SN[cur.id])}</span>`:""}</div>
 <p class="why">${fmt(L.why)}</p>
 <div class="gate" id="gate">${gateHTML()}</div>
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
 <div class="panel"><h3>Locked - finish the lessons before it first</h3><p>Every lesson builds on the one before. Complete <b>Lesson ${pl.id}: ${esc(pl.t)}</b> to keep moving.</p><div class="acts"><a href="#l-${key(pl.id)}"><button class="pri">Go to Lesson ${pl.id}</button></a></div></div>`;}
function genHTML(msg){return `<p class="crumb"><a href="#roadmap">Roadmap</a> / <a href="#m-${cur.m+1}">Module ${cur.m+1} &middot; ${esc(cur.mt)}</a></p><h1>Lesson ${cur.id}: ${esc(cur.t)}</h1>
 <div class="panel"><h3>Your mentor writes this lesson for you</h3><p>It follows the same structure as Lesson 1.1: objectives, concepts, architecture, runnable code, a build, a debugging lab, interview questions, an assignment and an assessment - using logistics and finance examples. It takes about a minute and is saved for next time.</p>
 <div class="acts"><button class="pri" data-act="gen">Write this lesson</button></div><p class="lead" id="genst">${esc(msg||"")}</p></div>`;}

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
 {t:"Prove it",d:"Answer 5 interview questions out loud or in writing, submit your assignment for code review, and pass the assessment.",art:ART.mic},
 {t:"Interactive cards",d:"Bite-size cards, one idea per screen, each with a quick tap-to-answer check. Wrong answers get a nudge, not a penalty.",art:ART.shapes},
 {t:"Unlock the next lesson",d:"When the checklist is complete, the next lesson unlocks. No skipping, so every skill builds on the one before.",art:ART.unlock}];
const WRAP=(inner,max)=>`<section class="band"><div class="wrap" ${max?`style="max-width:${max}px"`:""}>${inner}</div></section>`;

function trackCards(){return trackRanges().map((tr,ti)=>{const ls=tr.mods.flatMap(modLessons),d=ls.filter(x=>isDone(x.id)).length;
 return `<a class="tcard reveal" href="#m-${tr.mods[0]+1}"><span class="tico">${TICON[ti]}</span><p class="kick" style="margin:4px 0 0">Track ${ti+1}</p><h3>${esc(tr.t)}</h3><ul>${tr.mods.map(m=>`<li>${esc(COURSE[m].t)}</li>`).join("")}</ul><div class="pbar"><i style="width:${ls.length?d/ls.length*100:0}%"></i></div><div class="pmeta"><span>${d} of ${ls.length} lessons</span><span>Modules ${tr.mods[0]+1}${tr.mods.length>1?"-"+(tr.mods[tr.mods.length-1]+1):""}</span></div></a>`;}).join("");}

function renderHome(){const d=doneCount(),p=pctAll(),nx=nextLesson();const atl=[...new Map(Object.values(ATL).flat().map(a=>[a[1],a])).values()].slice(0,8);
 $("#main").innerHTML=`
 <section class="hero band"><div class="wrap"><div>
  <p class="kick">Forward Deployed AI Engineer academy</p>
  <h1>Learn to ship AI into real businesses</h1>
  <p class="sub">${COURSE.length} modules, from Python basics to AI agents, deployment and customer delivery. Every lesson starts with animated visuals of the big picture. Then you build it, debug it and prove it before the next lesson unlocks.</p>
  <div class="acts"><a class="btn pri" href="#l-${key(nx.id)}">${d?"Continue":"Start"} Lesson ${nx.id} &rarr;</a><a class="btn" href="#placement">${P.placement?"My learning plan":"Take the placement test"}</a></div>
  <div class="stats"><div><b>${COURSE.length}</b>modules</div><div><b>${LESSONS.length}</b>lessons</div><div><b>${TK.length}</b>tracks</div><div><b>${p}%</b>your progress</div></div>
 </div>${PIPE}</div></section>
 <section class="band"><div class="wrap"><div class="cont reveal">${ring(p)}<div><p class="kick" style="margin:0">Pick up where you left off</p><h3 style="margin:4px 0">Lesson ${nx.id}: ${esc(nx.t)}</h3><p style="margin:0;color:var(--mut)">Module ${nx.m+1} &middot; ${esc(nx.mt)} &middot; ${streak()}-day streak</p></div><a class="btn pri" href="#l-${key(nx.id)}">Open lesson &rarr;</a></div></div></section>
 <section class="band" style="padding-top:0"><div class="wrap"><p class="kick">How every lesson works</p><h2>Six steps from idea to proof</h2><p class="lead">Each lesson follows the same path. It plays by itself, or tap any step.</p>${stepper(HOWSTEPS,5200)}</div></section>
 <section class="band atlband"><div class="wrap"><p class="kick">The tracks</p><h2>Seven tracks, one career path</h2><p class="lead">Think of a metro map: each track is a line, each module a station. Finish one to reach the next.</p><div class="grid3">${trackCards()}</div></div></section>
 <section class="band"><div class="wrap"><p class="kick">Learn alongside The AI Atlas</p><h2>Go deeper with free visual courses</h2><p class="lead">Modules link to the matching courses on The AI Atlas. When your mentor writes a new lesson, it follows the same High level, then Under the hood style.</p>
  <div class="grid3">${atl.map(([n,s])=>`<a class="atl reveal" href="${ATLAS}${s}/index.html" target="_blank" rel="noopener"><b>${esc(n)} &rarr;</b><span>The AI Atlas</span></a>`).join("")}</div>
  <div class="acts" style="margin-top:18px"><a class="btn" href="${ATLAS}" target="_blank" rel="noopener">Open The AI Atlas &rarr;</a></div></div></section>
 <footer class="foot">FDE Path Academy &middot; Learn it, build it, prove it. Progress is saved to your account inside Claude, or on this device when self-hosted.</footer>`;}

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
 if(u){if(P.uid&&P.uid!==u.id){P={v:1,ts:0,lessons:{},days:[],xp:0};}P.uid=u.id;DB=APIMODE?apiDB():sbDB(u.id);SAMPLE=CFG.mentor?(APIMODE?apiAI:sbAI):null;await syncProgress();if(location.hash==="#login")location.hash="home";else route();}
 else{DB=null;dbLive=false;SAMPLE=null;setSync("Signed out");route();}}
async function initSB(){fetch(CFG.supabaseUrl.replace(/\/$/,"")+"/auth/v1/settings",{headers:{apikey:CFG.supabaseKey}}).then(r=>r.json()).then(s=>{CFG.google=!!(s&&s.external&&s.external.google);if(CFG.google&&$("#authf")&&!$('[data-act="google"]'))renderLogin();}).catch(()=>{});
 try{await loadScript(SBJS);SB=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey);
  SB.auth.onAuthStateChange((ev,s)=>{if(ev==="PASSWORD_RECOVERY"){RECOVERY=true;location.hash="login";renderLogin();return;}if(ev==="SIGNED_IN"||ev==="SIGNED_OUT"||ev==="INITIAL_SESSION")setTimeout(()=>onSession(s),0);});
 }catch{AUTHREADY=true;setSync("Login unavailable");route();}}
const nameOf=u=>(u&&(u.user_metadata&&(u.user_metadata.name||u.user_metadata.full_name)||u.email||"")).trim();
function renderAccount(){const a=$("#acct");if(!a)return;if(!AUTHMODE){a.innerHTML="";return;}
 a.innerHTML=USER?`<span class="avatar" title="${esc(nameOf(USER))}">${esc((nameOf(USER)[0]||"?").toUpperCase())}</span><button class="sm" data-act="signout">Sign out</button>`:`<a class="btn sm" href="#login" title="Optional - sync progress across devices">Sign in to sync</a>`;}
function renderLogin(msg){const art=`<div class="stp-art" style="max-width:260px">${ART.unlock}</div>`;
 $("#main").innerHTML=`<section class="band mhero authband"><div class="wrap authwrap"><div><p class="kick">FDE Path Academy</p><h1>${RECOVERY?"Set a new password":AUTHMODE?"Sign in to keep learning":"Login isn't switched on yet"}</h1><p class="lead">Signing in is optional. Without it, everything works and your progress is saved in this browser. Sign in only if you want your progress on your laptop and your phone, and to use the AI tutor.</p><div class="acts"><a class="btn" href="#home">Continue without signing in &rarr;</a></div>${art}</div>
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
