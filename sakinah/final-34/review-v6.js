"use strict";
const $=id=>document.getElementById(id), root=$("root"),pop=$("pop");
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const icon=k=>'<svg aria-hidden="true"><use href="#'+k+'"/></svg>';
const htmlBlank=s=>esc(s).replace("___",'<span class="blank">____</span>');
const names=["Palm Park","Blue Sea","Robot World"], arts=["park","sea","robot"],colors=["#096b5a","#09678a","#6644a2"],ids=["الأول","الثاني","الثالث"];
const voice=t=>bank.keys.indexOf(t),playBtn=(t,label="استمعي")=>voice(t)<0?"":'<button class="round" title="'+label+'" aria-label="'+label+'" data-track="'+voice(t)+'" onclick="talk('+voice(t)+',this)">'+icon("audio")+'</button>';
const groups=["Vocabulary","Grammar","Phonics","Reading"],sectionNames=["المفردات","القواعد","الصوتيات","فهم المقروء"],sizes=[27,15,12,6],starts=[0,27,42,54];
const norm=x=>String(x??"").trim().replace(/[.!?]+$/,"").replace(/\s+/g," ").toLowerCase();
const correct=(q,a)=>norm(a)===norm(q.a)||(q.a==="apples"&&norm(a)==="apple");
function mixed(a,seed){
 seed^=seed>>>16;seed=Math.imul(seed,0x7feb352d);seed^=seed>>>15;seed=Math.imul(seed,0x846ca68b);seed^=seed>>>16;let b=a.slice();for(let i=b.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let k=Math.floor(seed/4294967296*(i+1));[b[i],b[k]]=[b[k],b[i]]}return b
}
const phrule=(w)=>w.match(/oa|ow|oe|ue|ew|oo/)[0];
function build(m){
 let list=[],add=(s,p,h,t,a,opts,hint,read=t,full=a,extra={})=>{
  let choices=[];
  if(opts.length){
   let seed=(m+1)*343919+list.length*3788131;
   choices=mixed(opts,seed);
   let num=opts.length+1,block=Math.floor(list.length/(2*num));
   let pos=mixed(Array.from({length:2*num},(_,j)=>j%num),511+m*27181+block*47)[list.length%(2*num)];
   choices.splice(pos,0,a);
  }
  list.push({s,p,h,t,a,choices,hint,read,full,...extra});
 };
 [53,60,82].forEach(p=>{
 let pool=bank.v.map((r,i)=>i).filter(i=>+bank.v[i][0]===p);
 mixed(pool,10056+m*831+p).forEach(i=>{
  let [,word,ar,def,sent]=bank.v[i],mode=(i+m)%3;
  let rest=mixed(pool.filter(j=>j!==i&&!(mode===2&&i===23&&[20,21,24].includes(j))&&!([3,4,5].includes(i)&&[3,4,5].includes(j))&&!([13,16].includes(i)&&[13,16].includes(j))),m*55837+i*384783+40).slice(0,2);
  let instruction=["Choose the right word.","Choose the right meaning.","Complete the sentence."][mode],t=[def,word,sent][mode];
  add(0,p,instruction,t,mode===1?def:word,rest.map(j=>bank.v[j][mode===1?3:1]),ar,t,mode===2?sent.replace("___",word):word,{word,def,mode})
 })});
 bank.g.slice(15*m,15*m+15).forEach(([p,q,a,b,c,h])=>add(1,+p,b?"Choose the correct answer.":"Type the missing word.",q,a,[b,c].filter(Boolean),h,q,q.replace("___",a).replace(/ \(\w+\)$/,"").replace(" (at any time)","")));
 [57,79].forEach((p,k)=>{
 let first=k*18+m*6;
 (k?[[18,19,20,21,30,31],[24,25,26,27,32,33],[22,23,28,29,34,35]][m].map(j=>bank.ph[j]):bank.ph.slice(first,first+6)).forEach(([w,ar],i)=>{
 let a=phrule(w),options=k?["ue","ew","oo"]:["oa","ow","oe"];
 add(2,p,"Listen and complete the word.",w.replace(a,"___"),a,options.filter(v=>v!==a),ar,w,w,{word:w})
 })});
 bank.stories[m][2].forEach(([q,a,b,c,line])=>add(3,"",b==="True"||b==="False"?"True or false?":b?"Choose the best answer.":"Write one word.",q,a,[b,c].filter(Boolean),"الدليل من القطعة",q,a,{line:+line}));
 return list
}
const tests=[0,1,2].map(build);
const fresh=()=>({a:{},flags:{},at:0,mode:"",done:false}),newPage=()=>({test:fresh(),w:[{text:"",check:[]},{text:"",check:[],to:"",from:"",date:""}],best:null});
const key="sakinah-final-u34-2026-v1";
let pages=[newPage(),newPage(),newPage()],m=0,x,idx=0,draft="",retry=null,view="home",lastTab=0,writingTab=0;
try{let obj=JSON.parse(localStorage.getItem(key));if(Array.isArray(obj)&&obj.length===3)pages=obj}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(pages))}catch{$("storage").textContent="الحفظ غير متاح في هذا المتصفح"}}
const cnt=t=>Object.keys(t.a).length,has=(o,i)=>Object.hasOwn(o,i);
function count(t,n){return tests[n].filter((q,i)=>correct(q,t.a[i])).length}
function stars(){return pages.reduce((a,o,n)=>a+count(o.test,n)*(o.test.done||o.test.mode==="train"?1:0),0)}
let noteTimer,player=new Audio(),seq=0,busy=null,blobUrl=null,aborter;
function notify(s){$("notice").textContent=s;$("notice").hidden=false;clearTimeout(noteTimer);noteTimer=setTimeout(()=>$("notice").hidden=true,3300)}
function stopHeart(){
 seq++;aborter?.abort();player.pause();player.onended=player.onerror=null;
 if(blobUrl){URL.revokeObjectURL(blobUrl);blobUrl=null}
 if(busy)busy.classList.remove("live");busy=null;
 $("demo").classList.remove("live");$("demo").innerHTML=icon("heart")+'<b dir="ltr">Heart · Extra Slow</b>';
}
function talk(ids,b){
 if(b===busy&&busy){stopHeart();return}
 stopHeart();let token=seq;busy=b;busy?.classList.add("live");$("demo").classList.add("live");$("demo").innerHTML="■ إيقاف الصوت";
 let all=Array.isArray(ids)?ids.slice():[ids];
 async function next(){
  if(token!==seq)return;
  if(!all.length){stopHeart();return}
  let id=all.shift(),file="heart/"+id+".mp3";
  if(!(id>=0)){stopHeart();notify("تعذّر إيجاد هذا التسجيل.");return}
  const srcs=[file,"https://raw.githubusercontent.com/Anesthesiologist20/kids-learning/main/sakinah/final-34/"+file];
  async function start(i){
   if(token!==seq)return;
   if(i===srcs.length){stopHeart();notify("تعذّر تحميل صوت Heart. تأكدي من الاتصال ثم أعيدي المحاولة.");return}
   let done=false;const fail=()=>{if(done||token!==seq)return;done=true;start(i+1)};
   try{
    aborter=new AbortController();let timer=setTimeout(()=>aborterCurrent.abort(),12000),aborterCurrent=aborter;
    let res=await fetch(srcs[i],{signal:aborter.signal});if(!res.ok)throw Error("audio");
    let blob=await res.blob();clearTimeout(timer);if(token!==seq)return;
    if(blob.size<800)throw Error("clip");if(blobUrl)URL.revokeObjectURL(blobUrl);
    blobUrl=URL.createObjectURL(new Blob([blob],{type:"audio/mpeg"}));
    player.onerror=fail;player.onended=()=>{if(token===seq)setTimeout(next,260)};
    player.src=blobUrl;player.playbackRate=1;await player.play();
   }catch(e){fail()}
  }start(0);
 }next()
}
function demo(){if(busy){stopHeart();return}talk(voice("Great work, Sakinah!"),$("demo"))}
function playList(list){return '['+list.map(t=>voice(t)).join(',')+']'}
function paint(v,content,scroll=true){
 stopHeart();if(pop.open)pop.close();view=v;root.innerHTML=content;
 document.querySelector(".tophome").hidden=v==="home";
 if(scroll)window.scrollTo(0,0);
}
function modal(title,body){stopHeart();pop.innerHTML='<div class="row"><h2 id="popTitle">'+title+'</h2><button class="round" onclick="pop.close()" aria-label="إغلاق">✕</button></div>'+body;if(!pop.open)pop.showModal()}
function printMenu(){
 modal('النماذج الورقية','<p>اطبعي أوراق سكينة أولًا. مفتاح التصحيح يتضمن أمثلة الكتابة وكلمات الإملاء للقراءة بصوت عالٍ.</p><a target="_blank" rel="noopener" href="Sakinah-English-Final.pdf" class="btn primary">النماذج الثلاثة · PDF</a><a target="_blank" rel="noopener" href="Sakinah-English-Key.pdf" class="btn ghost">الإجابات وأمثلة الكتابة · PDF</a>')
}
function sectionHeading(title){return '<div class="row sectionTitle"><h2>'+title+'</h2><button class="backlink" onclick="home()">النماذج ←</button></div>'}
function home(){
 retry=null;
 let cards=pages.map((o,n)=>{
 let t=o.test,c=cnt(t),r=count(t,n),w=o.w.filter(v=>v.text.trim()).length;
 return '<article class="card" style="--accent:'+colors[n]+'"><button class="scene" aria-label="افتحي النموذج '+ids[n]+'" onclick="openSet('+n+')"><svg class="art" viewBox="0 0 240 146" preserveAspectRatio="xMidYMid slice"><use href="#'+arts[n]+'"/></svg><span class="number">النموذج '+ids[n]+'</span></button><div class="pad"><h2 dir="ltr">'+names[n]+'</h2><p>٦٠ سؤالًا · قطعة جديدة · موضوعا كتابة</p><div class="row" style="margin-top:8px"><span>'+(t.done?"النتيجة":t.mode==="test"?"اختبار":t.mode?"تدريب":"تقدّمك")+' <b dir="ltr">'+(t.done?r:c)+' / 60</b></span><span>كتابة '+w+' / 2</span></div><div class="meter"><i style="width:'+c/60*100+'%"></i></div><div style="display:grid;gap:8px;margin-top:12px"><button class="btn primary" style="width:100%;background:#08736b;color:white" onclick="chooseMode('+n+',\'train\')">⭐ تدريب مع تصحيح فوري</button><button class="btn" style="width:100%;background:#ffda64;color:#493600;border:1px solid #e8b83b" onclick="chooseMode('+n+',\'test\')">🏆 اختبار والتصحيح في النهاية</button></div><div class="start"><button class="btn primary grow" onclick="openSet('+n+')">'+(t.done?"النتيجة":t.mode?"كمّلي":"ابدئي")+' ←</button><button class="btn ghost" onclick="writePage('+n+',0)">'+icon("pen")+' الكتابة</button></div></div></article>'
 }).join("");
 paint("home",'<div class="hero"><div><div class="kicker">GRADE 4 &nbsp; / &nbsp; UNITS 3 + 4</div><h1>جاهزة للرحلة يا سكينة؟</h1><p>اختاري وجهتك، واقرئي السؤال بنفسك أولًا. اضغطي على السماعة متى احتجتِ مساعدة.</p><div class="eyebrow">'+icon("star")+' '+stars()+' من 180 نجمة</div></div><svg class="journey" viewBox="0 0 280 165" aria-hidden="true"><path d="M2 124Q52 70 88 106T110 144Q65 138 142 95L230 29" fill="none" stroke="#9bded2" stroke-width="3" stroke-dasharray="6 10"/><g transform="rotate(12 162 80)"><path d="M48 77 250 8l-52 132-57-39-31 32-8-39z" fill="#fff9e6"/><path d="M102 94 250 8 125 96l-15 37" fill="#73c4c0"/><path d="m125 96 16 5-31 32" fill="#38898b"/><path d="m125 96 125-88-52 132" fill="#ffcc67"/></g><use href="#star" width="28" height="28" x="46" y="13"/><use href="#star" width="21" height="21" x="239" y="115"/><circle cx="22" cy="64" r="5" fill="#88e1cb"/><circle cx="191" cy="12" r="4" fill="#ffae96"/></svg></div><div class="section row"><h2>نماذج الفاينل</h2><button class="btn soft mini" onclick="study(0)">'+icon("book")+' راجعي الدروس</button></div><div class="cards">'+cards+'</div><div class="slab"><span class="logo">'+icon("book")+'</span><div class="grow"><h3>مراجعة من كتابك</h3><p class="sm">٢٧ كلمة ومعانيها، ٣ قواعد، والصوتان الطويلان O و U.</p></div><div class="tools"><button class="btn soft" onclick="study(0)">بطاقات المراجعة</button><button class="btn ghost" onclick="printMenu()">طباعة النماذج</button></div></div><details style="margin-top:14px"><summary>تحديد المعلمة ونصائح المراجعة</summary><p>Cambridge Primary Path 4 · Student’s Book</p><p>الوحدة ٣ — مفردات ص ٥٣ و٦٠، قواعد ص ٥٦ و٦٧، صوتيات ص ٥٧.<br>الوحدة ٤ — مفردات ص ٨٢، قواعد ص ٧٨، صوتيات ص ٧٩.</p><p>اقرئي القطع الجديدة، ثم اكتبي البروشور والإيميل. راجعي نصوص الدفتر وكتاب Writing مع أمثلة التدريب هنا. للتدريب الإضافي راجعي Grammar Book والاختبارات السابقة وأوراق كلاسيرا.</p></details>')
}
function chooseMode(n,mode){
 m=n;retry=null;x=pages[m].test;
 if(x.mode===mode&&!x.done){showQ(x.at);return}
 if(x.mode||x.done){modal("بدء محاولة جديدة",'<p>سيتم استبدال إجابات هذا النموذج فقط، مع حفظ الكتابة وأفضل درجة.</p><button class="btn primary" onclick="restartMode('+n+',\''+mode+'\')">ابدئي محاولة جديدة</button>');return}
 beginTest(mode)
}
function restartMode(n,mode){m=n;retry=null;pages[n].test=fresh();x=pages[n].test;beginTest(mode)}
function openSet(n){
 m=n;retry=null;x=pages[m].test;
 if(x.done){results();return}
 if(x.mode){showQ(x.at);return}
 modal('النموذج '+ids[m]+' · '+names[m],'<p>اختاري طريقة الحل. تقدُّمك محفوظ حتى لو خرجتِ من الصفحة.</p><button class="btn primary" style="width:100%" onclick="beginTest(\'train\')">تدريب مع التصحيح الفوري</button><p class="sm">ثبّتي إجابتك لتري الحل والشرح وتكسبي نجمة. بعد التثبيت تُقفل الإجابة.</p><button class="btn ghost" style="width:100%" onclick="beginTest(\'test\')">اختبار مع النتيجة في النهاية</button><p class="sm">يمكنك تعديل إجاباتك قبل التسليم. حاولي القراءة بنفسك أولًا.</p><div class="note">لكل سؤال نجمة. تُراجع الكتابة بقائمة خاصة خارج درجة الأسئلة.</div>')
}
function beginTest(mode){x.mode=mode;save();showQ(0)}
function showQ(i){
 idx=i;x=retry?retry.t:pages[m].test;x.at=idx;draft=x.a[i]??(x.done?"":x.pending?.[i]??"");save();drawQ(true)
}
function qList(){return retry?retry.list:tests[m].map((q,i)=>i)}
function locked(){return x.done||(x.mode==="train"&&has(x.a,idx))}
function readLines(rows,tr=false){
 return rows.map(([t,a],i)=>'<div class="readLine" dir="ltr"><span>'+esc(t)+(tr?'<small class="translation" dir="rtl">'+a+'</small>':'')+'</span>'+playBtn(t,"الجملة "+(i+1))+'</div>').join("")
}
function article(){
 let [title,rows]=bank.stories[m];return '<section class="panel passage"><div dir="ltr" class="row"><h2>'+title+'</h2><button class="btn mini soft" onclick="talk('+playList(rows.map(r=>r[0]))+',this)">'+icon("audio")+' All</button></div>'+readLines(rows,x.done)+'</section>'
}
function drawQ(scroll=false){
 let q=tests[m][idx],list=qList(),n=list.indexOf(idx),last=n===list.length-1,lock=locked(),isRight=correct(q,draft);
 let body='<div class="row"><div class="sm">'+q.h+'</div>'+playBtn(q.read,q.s===2?"استمعي للكلمة":"استمعي للسؤال")+'</div><div class="prompt">'+htmlBlank(q.t)+'</div>';
 if(q.choices.length){
 body+=q.choices.map((opt,i)=>'<div class="answer"><button '+(lock?'disabled':'')+' class="pick '+(lock?(opt===q.a?"yes":opt===draft?"no":""):draft===opt?"picked":"")+'" aria-pressed="'+(draft===opt)+'" onclick="pick('+i+')"><b>'+String.fromCharCode(i+65)+'</b><span>'+esc(opt)+'</span>'+(lock&&opt===q.a?' ✓':'')+'</button>'+(q.s===2?'':playBtn(opt,'استمعي للخيار '+String.fromCharCode(i+65)))+'</div>').join("");
 }else body+='<input aria-label="Type your answer" id="typed" class="entry" dir="ltr" maxlength="55" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="off" value="'+esc(draft)+'" placeholder="Type your answer…" '+(lock?"disabled":"")+' oninput="typing(this.value)" onkeydown="if(event.key===\'Enter\')primaryAction()">';
 if(lock)body+=feedback(q,isRight);
 let primary=x.done?(last?"النتيجة":"التالي ←"):x.mode==="train"&&!lock?"ثبّتي الإجابة":last?"التسليم":"التالي ←";
 body+='<div class="row act" dir="rtl"><button class="btn ghost" onclick="prevQ()" '+(!n?"disabled":"")+'>→ السابق</button>'+(x.mode==="train"&&!lock?'<button class="backlink" onclick="moveQ()">'+(last?"التسليم":"تخطّي")+'</button>':'')+'<button id="commit" class="btn primary" onclick="primaryAction()">'+primary+'</button></div>';
 let meta='<div class="quizbar"><div class="row"><div class="tools"><button class="btn ghost mini" onclick="openMap()">خريطة الأسئلة</button><span id="num" class="num" dir="ltr">'+(n+1)+' / '+list.length+'</span></div><div class="tools">'+(x.done?'':'<button class="btn mini ghost '+(x.flags[idx]?'chosen':'')+'" onclick="flagIt(this)">'+icon('flag')+' مراجعة</button>')+'<button class="btn mini soft" onclick="'+(x.done?'results()':'finish()')+'">'+(x.done?"النتيجة":"إنهاء")+'</button></div></div><div class="meter"><i id="bar" style="width:'+100*cnt(x)/list.length+'%"></i></div><div class="row"><span class="sm">'+(retry?'إعادة الأخطاء':x.done?'مراجعة الحل':x.mode==="test"?"اختبار":"تدريب")+' · '+names[m]+'</span><span class="chip" dir="ltr">'+groups[q.s]+(q.p?' · SB '+q.p:'')+'</span></div></div>';
 let y=document.querySelector(".passage")?.scrollTop||0;
 paint('question','<div class="question '+(q.s===3?"withtext":"")+'">'+meta+'<div class="'+(q.s===3?"layout":"")+'" dir="ltr">'+(q.s===3?article():"")+'<section class="panel" lang="en">'+body+'</section></div></div>',scroll);
 if(!scroll&&q.s===3)document.querySelector(".passage").scrollTop=y;
}
function feedback(q,ok){
 let proof=q.s===3?bank.stories[m][1][q.line]:null;
 return '<div dir="rtl" role="status" class="feedback '+(ok?"yes":"no")+'"><div class="row"><b>'+(ok?'<span class="twinkle">'+icon("star")+'</span> أحسنتِ يا سكينة!':draft?"راجعي الحل يا سكينة":"لم تجيبي عن السؤال")+'</b>'+playBtn(q.full,"استمعي للحل")+'</div><div dir="ltr">'+esc(q.s===0?(q.mode===2?q.full:q.word+" — "+q.def):q.full)+'</div><p dir="auto">'+esc(q.hint)+'</p>'+(proof?'<div dir="ltr" class="row"><span>'+proof[0]+'</span>'+playBtn(proof[0])+'</div><p>'+proof[1]+'</p>':"")+'</div>'
}
function stash(){
 if(draft.trim())x.a[idx]=draft.trim();else delete x.a[idx];save();
 if($("bar"))$("bar").style.width=(100*cnt(x)/qList().length)+"%"
}
function rememberDraft(){if(x.mode==="test")stash();else{(x.pending??={})[idx]=draft;save()}}
function pick(k){
 if(locked())return;draft=tests[m][idx].choices[k];rememberDraft();
 document.querySelectorAll(".pick").forEach((b,i)=>{b.classList.toggle("picked",k===i);b.setAttribute("aria-pressed",k===i)});
}
function typing(t){if(!locked()){draft=t;rememberDraft()}}
function primaryAction(){if(x.done||x.mode==="test"||locked())return moveQ();if(!draft.trim())return notify("اختاري الإجابة أو اكتبيها أولًا.");stash();drawQ();document.querySelector(".feedback")?.scrollIntoView({block:"nearest"})}
function moveQ(){let l=qList(),i=l.indexOf(idx);if(i<l.length-1)showQ(l[i+1]);else x.done?results():finish()}
function prevQ(){let l=qList(),i=l.indexOf(idx);if(i>0)showQ(l[i-1])}
function flagIt(b){if(x.flags[idx])delete x.flags[idx];else x.flags[idx]=true;b.classList.toggle("chosen",!!x.flags[idx]);save()}
function openMap(){
 let l=qList();
 modal("خريطة الأسئلة",'<p class="sm">'+(x.done||x.mode==="train"?"الأخضر صحيح، والوردي يحتاج مراجعة.":"البنفسجي تمت إجابته.")+' الرمادي فارغ. ★ للمراجعة.</p>'+groups.map((title,s)=>{
 let set=l.filter(i=>tests[m][i].s===s);
 return !set.length?"":'<div class="row"><b>'+sectionNames[s]+'</b><span class="sm">'+title+'</span></div><div class="map" dir="ltr">'+set.map(i=>{
 let t=has(x.a,i)?x.done||x.mode==="train"?correct(tests[m][i],x.a[i])?"yes":"no":"violet":"";
 return '<button onclick="showQ('+i+')" class="tile '+t+(x.flags[i]?" flag":"")+(i===idx?" current":"")+'">'+(i+1)+'</button>'
 }).join("")+'</div>'}).join("")+'<button class="btn soft" onclick="home()">عودة للنماذج</button>')
}
function finish(){
 let l=qList(),un=l.filter(i=>!has(x.a,i)),f=l.filter(i=>x.flags[i]);
 modal("أنهيتِ الحل؟",'<p>أجبتِ عن '+cnt(x)+' من '+l.length+' سؤالًا.</p>'+(un.length?'<p class="note">بقي '+un.length+' سؤالًا فارغًا. ستُحسب بدون نجمة عند التسليم.</p><button class="btn soft" onclick="showQ('+un[0]+')">أول سؤال فارغ</button>':"")+(f.length?'<button class="btn gold" onclick="showQ('+f[0]+')">راجعي المعلّم بنجمة ('+f.length+')</button>':"")+'<button class="btn primary" onclick="submitSet()">تسليم وعرض النتيجة</button>')
}
function submitSet(){x.pending={};x.done=true;if(!retry)pages[m].best=Math.max(count(x,m),pages[m].best||0);save();results()}
function results(){
 let l=qList(),errors=l.filter(i=>!correct(tests[m][i],x.a[i])),r=l.length-errors.length;
 let bars=groups.map((title,s)=>{
 let items=l.filter(i=>tests[m][i].s===s);if(!items.length)return "";
 let c=items.filter(i=>!errors.includes(i)).length;
 return '<div class="row"><span>'+sectionNames[s]+' · '+title+'</span><b dir="ltr">'+c+' / '+items.length+'</b></div><div class="meter"><i style="width:'+100*c/items.length+'%"></i></div>'}).join("");
 let review='<div class="map" dir="ltr">'+l.map(i=>'<button onclick="showQ('+i+')" class="tile '+(errors.includes(i)?"no":"yes")+(x.flags[i]?" flag":"")+'">'+(i+1)+'</button>').join("")+'</div>';
 paint('result','<div class="question">'+sectionHeading((retry?"إعادة الأخطاء":"نتيجة النموذج "+ids[m])+" · "+names[m])+'<div class="panel"><div class="score"><div class="dial" style="--size:'+r*100/l.length+'%"><b dir="ltr">'+r+' / '+l.length+'</b></div><h2>'+(errors.length?r/l.length>.7?"ممتاز يا سكينة، كمّلي!":"كل محاولة تعلّمك شيئًا جديدًا!":"كل النجوم لكِ يا سكينة!")+'</h2><p>'+Math.round(100*r/l.length)+'% · '+(errors.length?errors.length+' للمراجعة':'إجابات كاملة')+' · أفضل درجة للنموذج '+pages[m].best+' من 60</p></div>'+bars+'<div class="layer">'+(errors.length?'<button class="btn primary" onclick="again()">إعادة الأخطاء والفراغات</button>':'')+'<button class="btn soft" onclick="writePage('+m+',0)">البروشور والإيميل</button><button class="btn ghost" onclick="study(0)">مراجعة الدروس</button></div><p class="sm">الكتابة مستقلة عن درجة الأسئلة. اضغطي رقمًا لقراءة السؤال والحل.</p>'+review+(retry?'<button class="btn ghost" onclick="openSet('+m+')">النتيجة الأصلية</button>':'<button class="backlink" onclick="resetTest()">محاولة جديدة للنموذج</button>')+'</div></div>')
}
function again(){let list=qList().filter(i=>!correct(tests[m][i],x.a[i]));retry={list,t:{...fresh(),mode:"train"}};showQ(list[0])}
function resetTest(){modal("بدء محاولة جديدة","<p>ستُمسح إجابات هذا النموذج فقط. ستبقى الكتابة وأفضل درجة محفوظتين.</p><button class='btn primary' onclick='pages[m].test=fresh();save();pop.close();home();openSet(m)'>ابدئي من جديد</button>")}
function vocabularyRow([, word, ar, definition, sentence]){
 const track=voice(word);
 const example=sentence.replace("___",word);
 const picture="words/"+encodeURIComponent(word.replace(/ /g,"-"))+".webp";
 return `<article class="wordrow" dir="ltr">
  <button type="button" class="wordpic" data-track="${track}" onclick="talk(${track},this)"
   aria-label="استمعي إلى كلمة ${esc(word)}" title="استمعي إلى كلمة ${esc(word)}">
   <img src="${picture}" width="240" height="240" alt="${esc(ar)}">
   <span class="round">${icon("audio")}</span>
  </button>
  <div class="row wordtitle"><h3 lang="en">${esc(word)}</h3><span dir="rtl" class="translation">${esc(ar)}</span></div>
  <div class="row wordmeaning"><p lang="en">${esc(definition)}</p>${playBtn(definition,"استمعي إلى التعريف")}</div>
  <details><summary class="sm" lang="en">Example</summary>
   <div class="row"><p lang="en">${esc(example)}</p>${playBtn(example,"استمعي إلى المثال")}</div>
  </details>
 </article>`;
}
const reviewSentences=["My dad uses his ___ to make calls and send messages.","The pilot controls the ___ from the ground.","A light ___ turns the lamp on when it gets dark.","We installed new ___ on our computer.","The robot follows a ___ that tells it how to dance.","I downloaded a drawing ___ from the app store.","The cartoon uses ___ to make the characters move.","The ___ of the shop opened it at nine.","A hen is a ___ chicken.","Every ___ needs food and water to live.","I have a happy ___ of our holiday.","This juice has a ___ color from real oranges.","There is a small scar just above his left ___.","Her angry ___ showed that she was upset.","Plants ___ to light by growing toward it.","I was ___ because I could not solve the riddle.","He nodded without speaking, using ___.","The boy felt ___ when nobody came to play with him.","The children shouted with ___ before the race.","I was ___ by my phone while doing homework.","We must ___ in the library so we do not disturb others.","My family will ___ to another city next month.","A warm hug can be ___ when you are sad.","The two players ___ before the match begins.","You must ___ when you cross the road.","Helping others is an example of kind ___.","The bird looked carefully at its ___ before landing."];
const reviewAnswers={};
const reviewOrders={};
function reviewRows(p){if(!reviewOrders[p]){const original=bank.v.filter(r=>+r[0]===p);let shuffled=mixed(original,Math.floor(Math.random()*2147483647));if(shuffled.some((r,i)=>r===original[i])){const shift=1+Math.floor(Math.random()*(original.length-1));shuffled=original.slice(shift).concat(original.slice(0,shift));}reviewOrders[p]=shuffled;}return reviewOrders[p];}
function reviewVocab(p){
 const rows=reviewRows(p);
 return '<section style="margin-top:24px;padding:16px;border:2px solid #a9d9cb;border-radius:18px;background:#f1faf6"><h3>⭐ تدريب المفردات · SB '+p+'</h3><p>أكملي الفراغ باختيار الكلمة الصحيحة.</p><p id="rvscore'+p+'" aria-live="polite">⭐ 0 / '+rows.length+'</p>'+rows.map((r,i)=>{
 const opts=mixed([r[1],...mixed(rows.filter(x=>x!==r),p+i*97).slice(0,2).map(x=>x[1])],p*17+i*137);
 return '<div style="margin:16px 0;padding:12px;background:white;border-radius:12px;color:#183d36" id="rv'+p+'-'+i+'"><p dir="ltr" style="font-size:18px;font-weight:600">'+(i+1)+'. '+htmlBlank(reviewSentences[bank.v.indexOf(r)])+'</p><div dir="ltr" style="display:flex;flex-wrap:wrap;gap:8px">'+opts.map(w=>'<button class="btn ghost" onclick="reviewPick('+p+','+i+','+rows.findIndex(x=>x[1]===w)+',this)">'+esc(w)+'</button>').join('')+'</div><p aria-live="polite" class="rvfeedback"></p></div>'
 }).join('')+'<button class="btn soft" onclick="reviewReset('+p+')">إعادة التدريب</button></section>';
}
function reviewPick(p,i,j,b){
 const rows=reviewRows(p), key=p+'-'+i, box=$('rv'+key);
 if(reviewAnswers[key])return;
 const ok=i===j;reviewAnswers[key]=ok?'right':'wrong';
 box.querySelectorAll('button').forEach(x=>{x.disabled=true;if(x.textContent===rows[i][1]){x.style.background='#c5f2d2';x.style.color='#14532d'}});
 if(!ok){b.style.background='#ffd6d6';b.style.color='#991b1b'}
 box.querySelector('.rvfeedback').textContent=ok?'⭐ أحسنتِ يا سكينة!':'الإجابة الصحيحة: '+rows[i][1];
 $('rvscore'+p).textContent='⭐ '+rows.filter((_,k)=>reviewAnswers[p+'-'+k]==='right').length+' / '+rows.length;
 const track=voice(rows[i][1]);if(track>=0)talk(track,b);
}
function reviewReset(p){
 delete reviewOrders[p];
 Object.keys(reviewAnswers).filter(k=>k.startsWith(p+'-')).forEach(k=>delete reviewAnswers[k]);
 $('rvscore'+p).closest('section').outerHTML=reviewVocab(p);
}
function study(tab){
 Object.keys(reviewAnswers).forEach(k=>delete reviewAnswers[k]);
 Object.keys(reviewOrders).forEach(k=>delete reviewOrders[k]);
 lastTab=tab;
 let body="",headers=["Vocabulary","Grammar","Phonics"],pgs=[53,60,82];
 if(!tab)body=pgs.map((p,k)=>'<div class="panel"><div class="row"><h3 dir="ltr">Unit '+(p===82?4:3)+' · SB '+p+'</h3><button class="btn mini soft" onclick="talk('+playList(bank.v.filter(r=>+r[0]===p).map(r=>r[1]))+',this)">'+icon("audio")+' الكلمات</button></div>'+bank.v.filter(r=>+r[0]===p).map(vocabularyRow).join("")+reviewVocab(p)+'</div>').join("");
 if(tab===1)body=[
 ["56 · Present perfect questions","لنسأل عن تجربة سابقة نبدأ بـ Have مع I و you و we و they، أو Has مع he و she و it. ثم نضيف الفاعل و ever والتصريف الثالث للفعل.","Have / Has + subject + ever + past participle?","Have you ever seen a dolphin?","Yes, I have.","No, I haven't."],
 ["67 · Past habits","لعادة كانت تحدث في الماضي وانتهت، نكتب used to. مع did أو didn't نحذف حرف d من used، والفعل الذي يأتي بعد to يبقى في صورته الأساسية.","used to / didn't use to + base verb","I used to walk to school.","I didn't use to swim.","Did you use to play outside?"],
 ["78 · Ever and never","نسأل بـ ever بمعنى «هل سبق؟». ونضع never بين have أو has والتصريف الثالث بمعنى «لم يحدث أبدًا». لا نضيف not معها.","have / has + never + past participle","Has she ever ridden a camel?","I have never tried it."]
 ].map(([t,d,pattern,...rows])=>'<div class="panel"><h3 dir="ltr">SB '+t+'</h3><div class="rule"><p>'+d+'</p></div><div class="note" dir="ltr">'+pattern+'</div>'+readLines(rows.map(t=>[t]))+'</div>').join("")+'<div class="panel"><h3>صيغ الأفعال</h3><p class="sm">الفعل الأساسي ← الماضي ← التصريف الثالث</p><div dir="ltr" style="overflow-x:auto"><table dir="ltr" style="direction:ltr;width:100%;border-collapse:collapse;table-layout:fixed;text-align:center;font-size:clamp(12px,3.5vw,18px)"><thead><tr><th scope="col" style="background:#087e83;color:white;padding:10px 3px;border:1px solid #dce4e5">V1 · Base</th><th scope="col" style="background:#087e83;color:white;padding:10px 3px;border:1px solid #dce4e5">V2 · Past</th><th scope="col" style="background:#087e83;color:white;padding:10px 3px;border:1px solid #dce4e5">V3 · Past Participle</th><th scope="col" style="background:#087e83;color:white;padding:10px 3px;border:1px solid #dce4e5">Meaning</th></tr></thead><tbody><tr><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">be</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">was / were</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#ddf3ef;color:#087e83;font-weight:700">been</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">يكون</td></tr><tr><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">fly</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">flew</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#ddf3ef;color:#087e83;font-weight:700">flown</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">يطير</td></tr><tr><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">eat</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">ate</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#ddf3ef;color:#087e83;font-weight:700">eaten</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">يأكل</td></tr><tr><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">catch</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">caught</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#ddf3ef;color:#087e83;font-weight:700">caught</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">يمسك</td></tr><tr><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">see</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">saw</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#ddf3ef;color:#087e83;font-weight:700">seen</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">يرى</td></tr><tr><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">make</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">made</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#ddf3ef;color:#087e83;font-weight:700">made</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">يصنع</td></tr><tr><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">write</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">wrote</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#ddf3ef;color:#087e83;font-weight:700">written</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">يكتب</td></tr><tr><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">ride</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">rode</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#ddf3ef;color:#087e83;font-weight:700">ridden</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">يركب</td></tr><tr><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">drink</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">drank</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#ddf3ef;color:#087e83;font-weight:700">drunk</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">يشرب</td></tr><tr><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">swim</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">swam</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#ddf3ef;color:#087e83;font-weight:700">swum</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">يسبح</td></tr><tr><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">do</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">did</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#ddf3ef;color:#087e83;font-weight:700">done</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">يفعل</td></tr><tr><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">try</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">tried</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#ddf3ef;color:#087e83;font-weight:700">tried</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">يحاول</td></tr><tr><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">stay</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">stayed</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#ddf3ef;color:#087e83;font-weight:700">stayed</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#fff;color:#203747;font-weight:500">يبقى</td></tr><tr><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">play</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">played</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#ddf3ef;color:#087e83;font-weight:700">played</td><td style="padding:10px 3px;border:1px solid #dce4e5;background:#f2f5f6;color:#203747;font-weight:500">يلعب</td></tr></tbody></table></div></div>';
 if(tab===2)body=[["oa","ow","oe"],["ue","ew","oo"]].map((letters,k)=>'<div class="panel"><h3 dir="ltr">SB '+(k?79:57)+' · Long '+(k?"U":"O")+'</h3><p class="sm">اسمعي كل كلمة، ولاحظي الحرفين باللون البنفسجي.</p>'+letters.map(a=>{
 let words=[...new Map(bank.ph.filter(([w])=>phrule(w)===a)).entries()];
 return '<div class="sectionTitle row"><button class="btn mini soft" onclick="talk('+playList(words.map(r=>r[0]))+',this)">'+icon('audio')+' استمعي للمجموعة</button><h2>'+a+'</h2></div>'+words.map(([w,ar])=>'<div dir="ltr" class="readLine">'+playBtn(w)+'<span>'+w.replace(a,'<b class="tag">'+a+'</b>')+'</span><small dir="rtl">'+ar+'</small></div>').join("")
 }).join("")+'</div>').join("");
 paint('study',sectionHeading('مراجعة الكتاب')+'<div class="tabs" dir="ltr">'+headers.map((h,i)=>'<button onclick="study('+i+')" class="btn '+(i===tab?"primary":"ghost")+'">'+h+'</button>').join("")+'</div>'+body+'<button class="btn primary layer" onclick="home()">عودة إلى النماذج</button>')
}
const tasks=[
 ["اسم المكان وموقعه","وقت الدخول ورسوم التذكرة بالريال","أربعة أشياء أفعلها أو أراها","سبب يشجّع على الزيارة","سبب يجعل الزيارة غير مناسبة"],
 ["التاريخ واسم المرسل إليه To واسمي From","ثماني جمل في المتن، بدون العنوان والتحية والتوقيع","سمّيت الأداة وشرحت كيف تفيدني","أنهيت الجملة الثامنة بسؤال وعلامة استفهام"]
],rubric=["الأفكار واضحة وتتعلق بالموضوع","الحروف الكبيرة وعلامات الترقيم صحيحة","الأفكار مرتبة ومترابطة","راجعت تهجئة الكلمات"];
function writePage(n,k){
 m=n;writingTab=k;
 let [title,bs,tool,to,es]=bank.writing[n],rows=k?es:bs,s=pages[n].w[k],prompt=k?"Write an email to a friend about a useful technology tool.":"Write about your favorite place.";
 let fields=k?'<div class="fields">'+["Date","To","From"].map(a=>'<label>'+a+'<input autocomplete="off" maxlength="60" value="'+esc(s[a.toLowerCase()])+'" oninput="writeTo(\''+a.toLowerCase()+'\',this.value)"></label>').join("")+'</div>':"";
 let checks=[...tasks[k],...rubric],taskList=checks.map((t,i)=>(i===tasks[k].length?'<h3 style="margin-top:14px">راجعي أسلوبك</h3>':'')+'<label class="check"><input type="checkbox" '+(s.check[i]?"checked":"")+' onchange="tick('+i+',this.checked)"><span>'+t+'</span></label>').join("");
 let sample='<details id="sample" class="panel" style="margin-top:16px"><summary>اقرئي المثال واسمعيه بعد المحاولة</summary><div class="note">'+(k?'احسبي الجمل الثماني من أول جملة بعد التحية حتى السؤال الأخير.':'هذه أماكن ومواعيد ورسوم خيالية للتدريب. اكتبي البروشور كفقرة واحدة.')+' راجعي أيضًا مثال المعلمة في الدفتر وكتاب Writing.</div><div class="row"><h3 dir="ltr">'+(k?tool:title)+'</h3><button class="btn mini soft" onclick="talk('+playList(k?["Hi "+to+",",...rows.map(r=>r[0]),"Your friend, Sakinah."]:rows.map(r=>r[0]))+',this)">'+icon('audio')+' قراءة كاملة</button></div>'+(k?'<p dir="ltr">Date: December '+(17+n)+', 2026<br>To: '+to+'<br>From: Sakinah<br><br>Hi '+to+',</p>':'')+'<p dir="ltr" style="font-size:19px;margin-top:10px">'+rows.map(r=>r[0]).join(" ")+'</p>'+(k?'<p dir="ltr">Your friend,<br>Sakinah</p>':'')+'<h3 style="margin-top:18px">جملة جملة مع المعنى</h3>'+readLines(rows,true)+'</details>';
 paint('writing',sectionHeading("ورشة الكتابة · النموذج "+ids[n])+'<div class="tabs"><button class="btn '+(k?"ghost":"primary")+'" onclick="writePage('+m+',0)">١ · البروشور</button><button class="btn '+(k?"primary":"ghost")+'" onclick="writePage('+m+',1)">٢ · الإيميل</button></div><div class="writing"><section class="panel"><div dir="ltr" class="row"><h2>'+(k?"A Useful Technology Tool":"My Favorite Place")+'</h2>'+playBtn(prompt)+'</div><p lang="en" dir="ltr" style="margin:10px 0">'+prompt+'</p><p class="sm">فكرة للمحاولة · '+(k?tool:title)+'، أو اختاري مثالًا من عندك.</p><div dir="ltr">'+fields+'<label><span class="sm">'+(k?"Body · Write 8 sentences":"Brochure · Write one paragraph")+'</span><textarea maxlength="3200" id="draft" placeholder="Write here…" oninput="writeTo(\'text\',this.value)">'+esc(s.text)+'</textarea></label></div><div id="tips" class="sm"></div><button class="btn soft layer" onclick="document.getElementById(\'sample\').open=true;document.getElementById(\'sample\').scrollIntoView()">المثال مع الصوت والترجمة ↓</button></section><section class="panel"><div class="row"><h3>شروط المعلمة</h3><b id="checks" class="progress"></b></div><p class="sm">ضعي علامة بعد التحقق من كل نقطة بنفسك.</p>'+taskList+'</section></div>'+sample+'<div class="layer"><button class="btn primary" onclick="'+(k?'home()':'writePage('+n+',1)')+'">'+(k?"النماذج":"تدريب الإيميل ←")+'</button><button class="btn ghost" onclick="openSet('+n+')">أسئلة النموذج</button></div>');
 tips()
}
function writeTo(k,v){pages[m].w[writingTab][k]=v;save();tips()}
function tick(i,v){pages[m].w[writingTab].check[i]=v;save();tips()}
function tips(){
 let k=writingTab,w=pages[m].w[k],s=w.text.trim(),sent=s.split(/[.!?]+(?:\s+|$)/).filter(t=>t.trim()),notes=[];
 $("checks").textContent=w.check.filter(Boolean).length+" من "+(tasks[k].length+rubric.length);
 if(k){
 let n=(s.match(/[.!?]+(?=\s|$)/g)||[]).length;
 notes.push("عدد الجمل المنتهية بعلامة ترقيم "+n+" من 8");
 if(s&&!s.endsWith("?"))notes.push("أنهي بسؤال وضعي علامة الاستفهام الإنجليزية (?)");
 if(!w.date.trim()||!w.from.trim()||!w.to.trim())notes.push("أكملي بيانات الإيميل")
 }
 if(s&&sent.some(t=>/^[a-z]/.test(t.trim())))notes.push("راجعي الحرف الكبير في بداية الجملة");
 if(s&&!/[.!?]$/.test(s))notes.push("أضيفي علامة ترقيم في النهاية");
 $("tips").textContent=notes.join(" · ")+(notes.length?" — ":"")+"هذه مساعدة في الشكل فقط. راجعي المعنى والإملاء مع أحد والديك."
}
window.addEventListener("pagehide",stopHeart);
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopHeart()});
home();
const queryParams=new URLSearchParams(window.location.search);
const selectedModel=queryParams.get("model");
if(["1","2","3"].includes(selectedModel))openSet(Number(selectedModel)-1);
else if(queryParams.get("view")==="words")study(0);
