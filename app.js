/* Bolo Khata – voice-first udhaar ledger. No keys, no backend. */
const HI="sifar ek do teen char paanch chhe saat aath nau das gyarah barah terah chaudah pandrah solah satrah atharah unnis bees ikkis baais teis chaubis pachchis chhabbis sattais atthais untis tees iktis battis taintis chauntis paintis chhattis saintis adtis untalis chalis iktalis bayalis taintalis chauvalis paintalis chhiyalis saitalis adtalis unchas pachas ikyavan bavan tirepan chauvan pachpan chhappan sattavan atthavan unsath saath iksath basath tirsath chausath painsath chhiyasath sarsath adsath unhattar sattar ikhattar bahattar tihattar chauhattar pachhattar chhihattar satattar athattar unyasi assi ikyasi bayasi tirasi chaurasi pachasi chhiyasi sattasi athasi navasi nabbe ikyanave bayanave tiranave chauranave pachanave chhiyanave sattanave atthanave ninyanave".split(" ");
const NUM={};HI.forEach((w,i)=>NUM[w]=i);
Object.assign(NUM,{chaar:4,panch:5,chhah:6,nao:9,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,
 twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90});
const FRAC={dedh:1.5,dhai:2.5,sawa:1.25};
const DEV={'उधार':'udhaar','दिए':'diye','दिये':'diye','दिया':'diya','मिले':'mile','जमा':'jama','वापस':'wapas','याद':'yaad',
 'दिलाओ':'dilao','बाकी':'baaki','कितना':'kitna','किसका':'kiska','पैसा':'paisa','सौ':'sau','हजार':'hazaar','हज़ार':'hazaar',
 'का':'ka','को':'ko','ने':'ne','में':'mein','के':'ke','खाते':'khate','लिख':'likh','हाँ':'haan','हां':'haan','नहीं':'nahi',
 'जी':'ji','रुपये':'rupaye','आज':'aaj','है':'hai','सही':'sahi','न':'na','दो':'do','एक':'ek','तीन':'teen','चार':'char',
 'पांच':'paanch','पाँच':'paanch','दस':'das','बीस':'bees','चालीस':'chalis','पचास':'pachas','डेढ़':'dedh','ढाई':'dhai','सवा':'sawa'};
const STOP=new Set(("ne ka ki ke ko mein me se hai hain kya aaj sab total rupaye rupees rs paisa baaki kitna kiska khata khate udhaar credit likh add "+
 "diye diya mile mila jama paid yaad dilao reminder wapas undo cancel sau hundred hazaar thousand haan ha na nahi do").split(" "));
const HON=/\b(ji|bhai|aunty|auntie|kaka|uncle)\b/g;

function normalize(s){
  s=s.toLowerCase().replace(/[०-९]/g,d=>"०१२३४५६७८९".indexOf(d)).replace(/₹|[.,!?]/g," ");
  s=s.replace(/\b(likh|de|kar|rakh)\s+do\b/g,"$1");           // "likh do" is not the number 2
  return s.split(/\s+/).filter(Boolean).map(t=>DEV[t]||t).join(" ");
}
function parseAmount(norm){
  let total=0,cur=0,seen=false;
  for(const t of norm.split(" ")){
    if(/^\d+$/.test(t)){cur+=+t;seen=true}
    else if(FRAC[t]){cur=FRAC[t];seen=true}
    else if(t==="sau"||t==="hundred"){cur=(cur||1)*100;seen=true}
    else if(t==="hazaar"||t==="thousand"){total+=(cur||1)*1000;cur=0;seen=true}
    else if(NUM[t]!==undefined&&!STOP.has(t)||t==="do"&&seen&&cur>0||t==="do"&&/\bsau\b/.test(norm)&&!seen){
      const v=NUM[t];
      cur=(cur>0&&cur<10&&v>=20&&v%10===0)?cur*100+v:cur+v;seen=true;
    }
  }
  return seen&&total+cur>0?Math.round(total+cur):null;
}
function detect(n){
  if(/\b(wapas|vapas|undo|cancel)\b/.test(n))return"undo";
  if(/\b(yaad|reminder)\b/.test(n))return"remind";
  if(/\bkiska\b|\blist\b/.test(n)&&/\b(baaki|paisa|list)\b/.test(n))return"list";
  if(/\bkitna\b/.test(n))return"check";
  if(/\b(diye|diya|mile|mila|jama|paid|aaye)\b/.test(n))return"payment";
  if(/\b(udhaar|credit|likh|add|khate)\b/.test(n)||parseAmount(n))return"credit";
  return null;
}
function nameCand(n){return n.split(" ").filter(t=>!STOP.has(t)&&!/^\d+$/.test(t)&&NUM[t]===undefined&&!FRAC[t]).join(" ").trim()}
const clean=s=>s.toLowerCase().replace(HON," ").replace(/\s+/g,"");
function dist(a,b){const d=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=d[0];d[0]=i;
  for(let j=1;j<=b.length;j++){const t=d[j];d[j]=Math.min(d[j]+1,d[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return d[b.length]}
function matchName(cand,customers){
  const c=clean(cand);if(!c)return[];
  return customers.map(x=>({x,d:Math.min(...[x.name,...(x.alias||[])].map(v=>dist(c,clean(v))))}))
    .filter(h=>h.d<=(c.length<5?1:2)).sort((a,b)=>a.d-b.d);
}
if(typeof module!=="undefined")module.exports={normalize,parseAmount,detect,nameCand,matchName};

/* ---------------- browser UI ---------------- */
if(typeof document!=="undefined"){
const $=s=>document.querySelector(s),KEY="bolokhata.v1";
const DEMO={customers:[{id:1,name:"Sharma ji",alias:["शर्मा"],bal:910},{id:2,name:"Meena aunty",alias:["मीना"],bal:350},
 {id:3,name:"Raju bhai",alias:["राजू"],bal:120},{id:4,name:"Patil kaka",alias:["पाटिल"],bal:0}],entries:[],next:5};
let S;try{S=JSON.parse(localStorage.getItem(KEY))||structuredClone(DEMO)}catch(e){S=structuredClone(DEMO)}
let pend=null,fails=0,rec=null;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const rs=n=>"₹"+n.toLocaleString("en-IN");
function render(){
  $("#total").textContent=rs(S.customers.reduce((a,c)=>a+Math.max(c.bal,0),0));
  $("#cards").innerHTML=S.entries.slice(-3).reverse().map(e=>{const c=S.customers.find(x=>x.id===e.cid);
    return`<div class="card"><span>${c?c.name:"?"}</span><span class="${e.type}">${rs(e.amount)} ${e.type==="credit"?"udhaar":"jama"}</span></div>`}).join("")||"<p>Abhi koi entry nahi.</p>";
}
function speak(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="hi-IN";
  const v=speechSynthesis.getVoices().find(v=>v.lang.startsWith("hi"));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}
function say(t){$("#reply").textContent=t;$("#status").textContent="Mic dabao aur bolo";speak(t)}
function showList(){const l=S.customers.filter(c=>c.bal>0).sort((a,b)=>b.bal-a.bal);
  $("#list").innerHTML=l.map(c=>`<li><span>${c.name}</span><span class="credit">${rs(c.bal)}</span></li>`).join("");$("#listbox").hidden=false;return l}
function commit(a){
  let c=S.customers.find(x=>x.id===a.cid);
  if(!c){c={id:S.next++,name:a.name.replace(/\b\w/g,m=>m.toUpperCase()),bal:0};S.customers.push(c)}
  c.bal+=a.it==="credit"?a.amt:-a.amt;
  S.entries.push({id:Date.now(),cid:c.id,type:a.it==="credit"?"credit":"payment",amount:a.amt,ts:new Date().toISOString()});
  save();render();
  say(a.it==="credit"?`${c.name}, ${a.amt} rupaye udhaar. Total ${c.bal} baaki. Galat ho to wapas bolo.`
                      :`${c.name} se ${a.amt} mile. Ab ${c.bal} baaki. Galat ho to wapas bolo.`);
}
function handle(text,conf=1){
  const n=normalize(text);$("#said").textContent=text;
  if(pend&&pend.t==="yn"){
    if(/\b(haan|ha|han|yes|sahi|theek)\b/.test(n)){const a=pend.a;pend=null;return commit(a)}
    if(/\b(na|nahi|nahin|no)\b/.test(n)){pend=null;return say("Theek hai. Dobara bolo.")}
    return say("Haan ya na bolo.");
  }
  let it=detect(n),amt=parseAmount(n),cand=nameCand(n),cid=null;
  if(pend){const p=pend;pend=null;
    if(p.t==="pick"){const i=/pehla|first/.test(n)?0:/doosra|second/.test(n)?1:null;
      const h=i!==null?p.opts[i]:(matchName(cand,p.opts)[0]||{}).x;if(!h)return say(`${p.opts[0].name} ya ${p.opts[1].name}?`);cid=h.id;cand=h.name}
    else cand=cand||p.cand;
    it=p.it;amt=amt??p.amt;}
  if(it==="undo"){const e=S.entries.pop();if(!e)return say("Wapas lene ke liye kuch nahi hai.");
    const c=S.customers.find(x=>x.id===e.cid);c.bal+=e.type==="credit"?-e.amount:e.amount;save();render();return say("Pichli entry hata di.")}
  if(it==="list"){const l=showList();return say(l.length?"Sabse zyada baaki: "+l.slice(0,3).map(c=>`${c.name} ${c.bal}`).join(", ")+". Baaki list screen par hai.":"Kisi ka baaki nahi hai.")}
  if(!it)return say("Samajh nahi aaya. Naam aur rupaye bolo.");
  if(!cand&&!cid){pend={t:"ask",it,amt,cand:""};return say("Kiska khata?")}
  if(cid===null){const h=matchName(cand,S.customers);
    if(h.length>1&&h[0].d>0&&h[1].d-h[0].d<=1){pend={t:"pick",it,amt,opts:[h[0].x,h[1].x]};return say(`${h[0].x.name} ya ${h[1].x.name}?`)}
    if(h[0])cid=h[0].x.id;else if(it==="check"||it==="remind")return say("Yeh naam nahi mila.")}
  const c=S.customers.find(x=>x.id===cid),name=c?c.name:cand;
  if(it==="check")return say(`${name} ka ${c.bal} baaki hai.`);
  if(it==="remind"){window.open("https://wa.me/?text="+encodeURIComponent(`Namaste ${name}, aapka ${rs(c.bal)} baaki hai. Jab suvidha ho, de dijiye. Dhanyavaad!`));return say("Reminder taiyaar hai.")}
  if(!amt){pend={t:"ask",it,amt:null,cand:name};return say("Kitne rupaye?")}
  const a={it,cid,name,amt};
  if(conf<0.6||n.split(" ").length<2||amt>5000){pend={t:"yn",a};return say(`${name}, ${amt} ${it==="credit"?"udhaar":"jama"}? Haan ya na bolo.`)}
  commit(a);
}
function listen(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){$("#typedbox").open=true;return say("Is browser mein mic nahi chalta. Chrome use karo ya type karo.")}
  speechSynthesis.cancel();rec=new SR();rec.lang="hi-IN";rec.interimResults=true;
  let final="",conf=1,t0,t1;
  rec.onstart=()=>{$("#mic").classList.add("on");$("#status").textContent="Sun raha hoon…";t0=setTimeout(()=>rec.stop(),5000)};
  rec.onresult=e=>{clearTimeout(t0);clearTimeout(t1);let x="";for(const r of e.results){x+=r[0].transcript+" ";conf=r[0].confidence||1}
    final=x.trim();$("#said").textContent=final;t1=setTimeout(()=>rec.stop(),1500)};
  rec.onerror=e=>{if(e.error==="not-allowed")say("Mic ki ijazat dein, phir dobara dabayein.")};
  rec.onend=()=>{clearTimeout(t0);clearTimeout(t1);$("#mic").classList.remove("on");
    if(final){fails=0;$("#status").textContent="Samajh raha hoon…";handle(final,conf)}
    else if(++fails>=2){$("#typedbox").open=true;$("#typedbox").classList.add("hint");say("Type instead se likh sakte hain.")}
    else say("Kuch sunai nahi diya. Dobara bolo.")};
  rec.start();
}
$("#mic").onclick=()=>{try{rec&&rec.abort()}catch(e){}listen()};
const run=()=>{const v=$("#typed").value.trim();if(v){handle(v);$("#typed").value=""}};
$("#go").onclick=run;$("#typed").onkeydown=e=>{if(e.key==="Enter")run()};
render();
}
