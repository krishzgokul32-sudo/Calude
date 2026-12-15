/* FDE Path Academy - voice narrator. Uses the browser's built-in speech (free, no keys). */
window.FDEV=(()=>{
const ok=typeof window!=="undefined"&&"speechSynthesis" in window&&"SpeechSynthesisUtterance" in window;
const K="fde.voice";let S={on:false,rate:1,voice:""};
try{Object.assign(S,JSON.parse(localStorage.getItem(K)||"{}"));}catch{}
const subs=new Set();const fire=()=>subs.forEach(f=>{try{f(S);}catch{}});
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S));}catch{}fire();};
let voices=[];
const load=()=>{if(!ok)return;voices=speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));fire();};
if(ok){load();try{speechSynthesis.addEventListener("voiceschanged",load);}catch{speechSynthesis.onvoiceschanged=load;}}
const pick=()=>voices.find(v=>v.voiceURI===S.voice)||voices.find(v=>/en[-_]IN/i.test(v.lang))||voices.find(v=>/natural|neural|google/i.test(v.name))||voices[0]||null;
function plain(h){const d=document.createElement("div");d.innerHTML=String(h??"");
 d.querySelectorAll("p,li,h1,h2,h3,h4,h5,h6,div,tr,dt,dd,summary,figcaption,blockquote").forEach(e=>e.append(". "));d.querySelectorAll("td,th").forEach(e=>e.append(", "));d.querySelectorAll("br").forEach(e=>e.replaceWith(". "));
 return (d.textContent||"").replace(/\s+/g," ").replace(/([:.!?,])(\s*[.,])+/g,"$1").replace(/\s+([.,])/g,"$1").trim();}
/* read code symbols the way a teacher would say them */
const tidy=t=>t.replace(/→|->/g," then ").replace(/==/g," equals ").replace(/!=/g," is not equal to ").replace(/>=/g," is at least ").replace(/<=/g," is at most ")
 .replace(/\s>\s/g," is greater than ").replace(/\s<\s/g," is less than ").replace(/\+=/g," plus equals ").replace(/\*\*/g," to the power of ").replace(/\[\]/g," empty list ")
 .replace(/\{\}/g," empty dictionary ").replace(/(\w)_(\w)/g,"$1 $2").replace(/[`#]/g,"").replace(/\s+/g," ").trim();
let gen=0;
function stop(){gen++;if(ok){try{speechSynthesis.cancel();}catch{}}fire();}
/* speak(text) -> Promise<boolean>: resolves when finished (true) or interrupted (false). Silent unless voice is on or force is set. */
function speak(text,opts={}){if(!ok||(!S.on&&!opts.force))return Promise.resolve(false);
 const t=tidy(plain(text));if(!t)return Promise.resolve(true);stop();const my=gen;
 const parts=(t.match(/[^.!?]+[.!?]+["')]*\s*|[^.!?]+$/g)||[t]).map(x=>x.trim()).filter(Boolean);
 return new Promise(res=>{let i=0;
  const next=()=>{if(my!==gen)return res(false);if(i>=parts.length)return res(true);
   let u;try{u=new SpeechSynthesisUtterance(parts[i++]);const v=pick();u.lang=v?v.lang:"en-IN";if(v){try{u.voice=v;}catch{}}u.rate=S.rate;u.pitch=1;}catch{return res(false);}
   let done=false;const fin=()=>{if(done)return;done=true;clearTimeout(g);setTimeout(next,60);};
   const words=u.text.split(/\s+/).length,g=setTimeout(fin,words/2.3/S.rate*1000+3000); /* safety net if the browser never fires 'end' */
   u.onend=fin;u.onerror=fin;try{speechSynthesis.speak(u);}catch{fin();}};
  try{next();}catch{res(false);}});}
const speaking=()=>ok&&(speechSynthesis.speaking||speechSynthesis.pending);
function set(on){S.on=!!on;if(!S.on)stop();save();}
function control(){const w=document.createElement("span");w.className="vc";
 w.innerHTML=`<button class="chip vc-btn" type="button" aria-haspopup="true" aria-expanded="false"></button><div class="vc-pop" hidden role="dialog" aria-label="Voice settings">
  <p class="vc-h">Voice narrator</p><label class="vc-row"><input type="checkbox" class="vc-on"> Read explanations aloud</label>
  <label class="vc-row">Speed <select class="vc-rate"><option value="0.8">Slow</option><option value="1">Normal</option><option value="1.2">Fast</option><option value="1.5">Faster</option></select></label>
  <label class="vc-row">Voice <select class="vc-voice"></select></label><div class="vc-acts"><button type="button" class="sm vc-test">Test</button><button type="button" class="sm vc-close">Done</button></div>
  <p class="vc-note"></p></div>`;
 const b=w.querySelector(".vc-btn"),pop=w.querySelector(".vc-pop"),on=w.querySelector(".vc-on"),rate=w.querySelector(".vc-rate"),vs=w.querySelector(".vc-voice"),note=w.querySelector(".vc-note");
 const draw=()=>{b.innerHTML=(S.on?"&#128266; Voice on":"&#128264; Voice off");b.classList.toggle("on",S.on);on.checked=S.on;rate.value=String(S.rate);
  const cur=pick();vs.innerHTML=voices.length?voices.map(v=>`<option value="${v.voiceURI.replace(/"/g,"&quot;")}" ${cur&&cur.voiceURI===v.voiceURI?"selected":""}>${v.name.replace(/</g,"&lt;")} (${v.lang})</option>`).join(""):`<option>Default voice</option>`;
  note.textContent=ok?(voices.length?"Tip: an English (India) voice sounds most natural for these lessons.":"Your browser will use its default voice."):"This browser can't speak. Try Chrome or Edge.";};
 subs.add(draw);draw();
 b.onclick=e=>{e.stopPropagation();pop.hidden=!pop.hidden;b.setAttribute("aria-expanded",!pop.hidden);};
 on.onchange=()=>set(on.checked);rate.onchange=()=>{S.rate=+rate.value||1;save();};vs.onchange=()=>{S.voice=vs.value;save();};
 w.querySelector(".vc-test").onclick=()=>speak("Hi! I will explain every concept and every line of code for you, step by step.",{force:true});
 w.querySelector(".vc-close").onclick=()=>{pop.hidden=true;b.setAttribute("aria-expanded","false");};
 document.addEventListener("click",e=>{if(!w.contains(e.target)){pop.hidden=true;b.setAttribute("aria-expanded","false");}});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!pop.hidden){pop.hidden=true;b.focus();}});return w;}
return {ok,speak,stop,plain,set,speaking,control,get on(){return ok&&S.on;},get rate(){return S.rate;},onChange(f){subs.add(f);return ()=>subs.delete(f);}};})();
