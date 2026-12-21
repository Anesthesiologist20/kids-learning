"use strict";
const el=id=>document.getElementById(id),root=el('root'),pop=el('pop');
const esc=s=>String(s??'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const svg=(s,c='')=>`<svg class="${c}" aria-hidden="true"><use href="#${s}"/></svg>`;
const en=t=>`<bdi lang="en">${esc(t)}</bdi>`;
const letters=['A','B','C'], names=['حفلة ميندي','هدف عمر','مصباح لينا'],colors=['#08736a','#19638f','#6944a5'],tints=['#dff7eb','#e3f2ff','#efe5ff'];
const cats={v:'المفردات',p:'الضمائر',f:'ظروف التكرار',l:'حروف المكان',y:'المرادفات والأضداد',d:'الإملاء',r:'فهم المقروء',listen:'اسمع واختر',blank:'أكمل الفراغ',order:'رتّب الكلمات'};
const groups=['v','p','f','l','y','d','r'],units=['p','f','l','y'],refs={p:'2B · SB 45 · AB 34',f:'2A · SB 34 · AB 26–27',l:'1B · SB 23 · AB 14–15',y:'3B · Study Guide',d:'Spelling',r:'Reading',listen:'Listening',blank:'Vocabulary',order:'AB 15, 27, 34'};
const norm=t=>String(t??'').trim().toLowerCase().replace(/[.!?]+$/,'').replace(/\s+/g,' '),ok=(q,t)=>norm(t)===norm(q.a)||(q.a==='ant'&&norm(t)==='an ant');
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const empty=()=>({a:{},flags:{},i:0,done:false,mode:'',draft:{}}),key='aboud-cup-final-2-v1';
let mem={sets:{},best:{},write:{},read:{},speak:{}};try{Object.assign(mem,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(mem))}catch{el('status').textContent='الحفظ غير متاح في هذا المتصفح'}}
const state=k=>mem.sets[k]??(mem.sets[k]=empty()),amt=x=>Object.keys(x.a).length,stars=()=>Object.values(mem.best).reduce((a,b)=>a+b,0)+Object.keys(mem.speak).length+Object.keys(mem.read).length+book.stars()+grammarBook.stars()+revision.stars();
const meter=(n,d)=>`<div class="meter"><span style="width:${Math.min(100,n/d*100)}%"></span></div>`;
const head=(title,extra='',first=false)=>`<div class="head ${first?'first':''}"><h2>${title}</h2>${extra}</div>`;
const chip=t=>`<span class="pill">${t}</span>`;
const link=(path,t,c='')=>`<button class="${c}" onclick="go('${path}')">${t}</button>`;
const note=(title,text)=>`<div class="soft"><strong>${title}</strong><p>${text}</p></div>`;
const btn=(action,title,c='')=>`<button class="${c}" onclick="${action}">${title}</button>`;
let toastTimer;
function notify(t){el('toast').textContent=t;el('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el('toast').hidden=true,3400)}
function cheer(){for(let i=0;i<10;i++){let x=document.createElement('i');x.className='celebrate';x.textContent=i%2?'⭐':'⚽';x.style.cssText=`left:50%;--x:${(Math.random()-.5)*80}vw;--y:${-12-Math.random()*32}vh`;document.body.append(x);setTimeout(()=>x.remove(),1050)}}
const lookup=new Map(bank.keys.map((s,i)=>[s,i]));
function track(t){const n=lookup.get(t)??lookup.get(t.toLowerCase());if(n==null)throw Error('Missing Heart track '+t);return n}
function sound(t,label='',c=''){let ids=(Array.isArray(t)?t:[t]).map(track).join(',');return `<button class="${label?c:'round'}" data-ids="${ids}" aria-label="${esc(label||'استمع')}" onclick="speakAudio(this)">${svg('audio')}${label}</button>`}
const packs=new Map();
async function clip(n){
 if(window.embedded)return window.embedded[n];
 const i=Math.floor(n/12);
 if(!packs.has(i)){
  const res=await fetch('packs/'+i+'.json');
  if(!res.ok)throw Error('unavailable');
  packs.set(i,await res.json());
 }
 return packs.get(i)[n%12];
}
const player=new Audio();let token=0,active=null,delay=0;
function silence(){++token;clearTimeout(delay);player.onended=player.onerror=null;player.pause();active?.classList.remove('live');active=null;el('voice').classList.remove('live');el('voice').innerHTML=svg('heart')+' Heart · Extra Slow'}
function demo(){if(active)return silence();el('voice').dataset.ids=track('Are you ready?');speakAudio(el('voice'))}
function speakAudio(b){
 if(b===active)return silence();silence();if(recorder?.state==='recording')finishRec();el('mine')?.pause();
 let seq=token,ids=b.dataset.ids.split(',');active=b;b.classList.add('live');el('voice').classList.add('live');el('voice').textContent='■ إيقاف الصوت';
 async function next(){
  if(seq!==token)return;
  if(!ids.length)return silence();
  let n=+ids.shift(),p='heart/'+n+'.mp3',alt='https://raw.githubusercontent.com/Anesthesiologist20/kids-learning/main/aboud/final-2/'+p;
  const srcs=[p,alt];
  try{let packaged=await clip(n);if(packaged)srcs.unshift(packaged)}catch{}
  if(seq!==token)return;
  function play(){
   if(seq!==token)return;
   if(!srcs.length){silence();notify('تعذّر تشغيل Heart. تأكد من الاتصال وحاول مجددًا.');return}
   let used=false;const fail=()=>{if(!used&&seq===token){used=true;play()}};
   player.onerror=fail;player.onended=()=>{if(seq===token)delay=setTimeout(next,440)};
   player.src=srcs.shift();player.playbackRate=1;player.play().catch(e=>{if(e.name!=='AbortError')fail()});
  }play()
 }next()
}
let recorder=null,recStream=null,recUrl='',recToken=0,recTimer;
function cleanRec(){recToken++;clearTimeout(recTimer);if(recorder?.state==='recording')recorder.stop();recStream?.getTracks().forEach(t=>t.stop());recorder=recStream=null;el('mine')?.pause();if(recUrl)URL.revokeObjectURL(recUrl);recUrl=''}
function mic(){return `<div class="record center soft"><div class="middle"><button id="mic" onclick="record()">${svg('micIcon')} سجّل صوتك</button><button id="erase" hidden class="hot" onclick="eraseRec()">احذف التسجيل</button></div><audio id="mine" controls hidden onplay="silence()"></audio><div class="small" id="recInfo">يبقى التسجيل هنا فقط ويُحذف عند مغادرة التدريب.</div></div>`}
function eraseRec(){cleanRec();el('mine').removeAttribute('src');el('mine').hidden=el('erase').hidden=true;el('recInfo').textContent='تم حذف التسجيل'}
function finishRec(){if(recorder?.state==='recording')recorder.stop();recStream?.getTracks().forEach(t=>t.stop());clearTimeout(recTimer)}
async function record(){
 if(recorder?.state==='recording')return finishRec();
 silence();cleanRec();const seq=recToken;el('mic').disabled=true;el('recInfo').textContent='اسمح بالميكروفون للتسجيل';
 try{
  const st=await navigator.mediaDevices.getUserMedia({audio:true});
  if(seq!==recToken){st.getTracks().forEach(t=>t.stop());return}
  recStream=st;const rec=recorder=new MediaRecorder(st),chunks=[];
  rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onstop=()=>{st.getTracks().forEach(t=>t.stop());if(seq!==recToken)return;
   el('mic').textContent='🎙 سجّل من جديد';if(!chunks.length){el('recInfo').textContent='لم يصل صوت. جرّب مرة ثانية.';return}
   recUrl=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType}));el('mine').src=recUrl;el('mine').hidden=el('erase').hidden=false;el('recInfo').textContent='اسمع صوتك وقارنه بالمثال. لا يُرفع التسجيل.'};
  rec.start();el('mic').textContent='■ أوقف التسجيل';el('mine').hidden=el('erase').hidden=true;el('recInfo').textContent='تكلّم الآن يا عبود • حتى دقيقة ونصف';recTimer=setTimeout(finishRec,90000)
 }catch{if(seq===recToken){cleanRec();el('recInfo').textContent='تعذّر فتح الميكروفون. افتح الصفحة في Chrome واسمح بالتسجيل، أو ردّد بصوت عالٍ.'}}
 finally{if(el('mic'))el('mic').disabled=false}
}
window.addEventListener('pagehide',()=>{silence();cleanRec()});document.addEventListener('visibilitychange',()=>{if(document.hidden){silence();finishRec()}});
function render(h,scroll=true,wide=false){silence();cleanRec();if(pop.open)pop.close();root.className=wide?'':'inner';root.innerHTML=h;el('homeNav').hidden=wide;el('toast').hidden=true;if(scroll)window.scrollTo(0,0)}
function modal(title,h){silence();pop.innerHTML=`<div class="line"><h2>${title}</h2><button class="round" onclick="pop.close()" aria-label="إغلاق">✕</button></div>${h}`;if(!pop.open)pop.showModal()}
function go(path){if(location.hash.slice(1)===path)return route();location.hash=path}
function home(){
 const tiles=[['words','🎧','المفردات','١٥ كلمة مع أمثلة','#ffe8b0'],['grammar','🧩','القواعد','شرح وتدريب لكل درس','#c9f1e5'],['q-blank','🔤','أكمل الفراغ','١٥ جملة • اختر الكلمة المناسبة','#d5eaff'],['read','📚','القراءة','٣ قصص مع أسئلة','#ffdcd9'],['speak','🎙️','المحادثة','اسمع وسجّل جوابك','#e5defc'],['write','📝','الكتابة','نسخ و٣ جمل رأي','#ffebba']];
 const cards=letters.map((l,i)=>{const t=state('m'+i);return `<button class="exam" onclick="go('model-${i}')" style="--c:${colors[i]};--tint:${tints[i]}"><div class="line"><div class="row"><span class="num">${l}</span><div><b>النموذج ${['الأول','الثاني','الثالث'][i]}</b><small>${names[i]}</small></div></div><strong>${t.done?'النتيجة':t.mode?'أكمل':'ابدأ'} ←</strong></div>${meter(amt(t),49)}<div class="line small"><span>${t.mode?(t.mode==='test'?'اختبار':'تدريب'):'تدريب أو اختبار'}</span><bdi>${amt(t)} / 49</bdi></div></button>`}).join('');
 render(`<section class="hero"><div class="desc"><span class="eyebrow">GRADE 2 &nbsp; / &nbsp; TERM 1</span><h1>هيّا يا عبود!</h1><p>راجع الكلمات، حلّ الأسئلة واجمع النجوم.</p><div class="wrap">${link('words','ابدأ بالكلمات '+svg('audio'),'primary')+link('model-0','جرّب النموذج A','gold')}</div></div><svg class="illustration" viewBox="0 0 340 226"><use href="#cup"/></svg></section>
 ${head('ملعب التدريب',`<span class="score">${svg('star')} ${stars()} نجمة</span>`)}
 <div class="grid lessons">${tiles.map(([path,ic,a,b,t])=>`<button class="tile" onclick="go('${path}')"><span class="stamp" style="--tint:${t}">${ic}</span><span><b>${a}</b><small>${b}</small></span></button>`).join('')}</div>
 ${book.tile()}
 ${grammarBook.tile()}
 ${revision.tile()}
 ${head('نماذج الفاينل',link('papers','أوراق للطباعة','link'))}
 <div class="grid">${cards}</div>
 <div class="line wrap" style="margin-top:14px"><p class="small">كل نموذج فيه ٣٩ سؤالًا من التحديد و١٠ إضافية، والكتابة في قسم مستقل.</p>${link('guide','تحديد المعلمة والصفحات ←','link')}</div>`,true,true)
}
function guide(){
 render(head('صفحات المراجعة',link('','رجوع','link'),true)+`<section class="panel"><h2 dir="ltr" lang="en">Cambridge Primary Path 2</h2>
 ${note('كتاب النشاط • Activity Book','ص ١٤–١٥ للمكان، وص ٢٦–٢٧ لظروف التكرار. ص ٣٣ لفهم قصة الحفلة والسبب والنتيجة، وص ٣٤ للضمائر. تبدأ القصة في ص ٣٢.')}
 ${note('كتاب الطالب • Student’s Book','تجد المفردات في ص ٧، ٩، ١٦، ٢٩، ٣١، ٣٨، ٥٣. راجع المكان ص ٢٣، والتكرار ص ٣٤، والضمائر ص ٤٥. وللكتابة راجع الأسماء المركّبة ص ١٥ وإبداء الرأي ص ٥٨ والأضداد ص ٥٩.')}
 ${note('كتاب القواعد • Grammar Book','تدرّب على حروف المكان ص ٦–٨، وظروف التكرار ص ١٤–١٥، والضمائر ص ١٧–١٨، والمرادفات ص ١٩. صفحة ١٦ من التحديد غير مرفقة.')}
 <div class="wrap">${link('activity','كتاب النشاط')}${link('gb','كتاب القواعد','primary')}</div>
 <h3>كيف نراجع؟</h3><p>ابدأ بالكلمات، ثم تدرّب على كل قاعدة. في الاختبار تُعرض النتيجة عند التسليم. انسخ جملة على السطر الإنجليزي واكتب ثلاث جمل رأي. الإملاء والمحادثة والقصص الجديدة للتدريب الإضافي. الدرجات هنا للتدريب فقط.</p></section>`)
}
function papers(){render(head('أوراق المراجعة','',true)+`<section class="panel"><h2>نسخة عبود</h2><p>ثلاثة نماذج مع مساحة للكتابة على السطر الإنجليزي. شغّل الإملاء قبل حلّ الأسئلة الإضافية.</p><div class="wrap" style="margin:14px 0"><a class="btn primary" target="_blank" rel="noopener" href="Aboud-English-Final.pdf">النماذج الثلاثة PDF</a><a class="btn" target="_blank" rel="noopener" href="Aboud-English-Key.pdf">مفتاح التصحيح PDF</a></div>
 ${letters.map((l,i)=>`<div class="pair"><b>${en('Model '+l)}</b>${sound(bank.tests[i].filter(q=>q.s==='d').map(q=>q.a),'إملاء النموذج')}</div>`).join('')}</section>`) }
function words(){
 render(head('كلمات الفاينل',sound(bank.v.map(r=>r[0]),'اسمع الكل'),true)+`<div class="segment">${link('q-listen','🎧 اسمع واختر','primary')+link('q-d','إملاء')+link('q-blank','أكمل الفراغ')}</div>
 <p>اضغط على السماعة، ثم ردّد الكلمة. افتح المثال لتسمعها في جملة.</p><div class="study">${bank.v.map(([w,ar,p,ic,df,t],i)=>{let s=t.replace('___',w);return `<article class="panel word" dir="ltr"><div class="stamp" style="--tint:${tints[i%3]}">${ic}</div><div><h2 lang="en">${w}</h2><span dir="rtl">${ar}</span> <small>· p.${p}</small></div>${sound(w)}<details><summary dir="rtl">المعنى بالإنجليزي والمثال</summary>${[df,s].map(x=>`<div class="line" lang="en">${x}${sound(x)}</div>`).join('')}</details></article>`}).join('')}</div><div class="middle">${link('q-listen','جاهز للتحدّي؟ اسمع واختر','gold')}</div>`)
}
function art(i,o){const box='<span class="box"></span>',obj=`<span class="obj">${['⚽','🐱','🎁'][o]}</span>`;return `<div role="img" aria-label="انظر إلى موضع الشيء والصندوق" class="artBox ${['front','behind','between'][i]}">${[box+obj,obj+box,box+obj+box][i]}</div>`}
function grammar(n=0){
 const k=units[n],title=['Subject pronouns','Adverbs of frequency','Prepositions of place','Synonyms'][n];
 let h=[`<p>من يقوم بالفعل؟ نختار ضمير الفاعل. من يقع عليه الفعل؟ نختار ضمير المفعول. وبعد كلمات مثل ${en('to')} و${en('with')} نستخدم ضمير المفعول.</p>
 <div class="pair" dir="ltr"><b>Subject</b>${sound('Subject pronouns')}<span>→</span><b>Object</b>${sound('Object pronouns')}</div>
 ${bank.pron.map(([a,b,ar])=>`<div class="line rule" dir="ltr"><div class="row">${sound(a)}<b lang="en">${a}</b></div><small dir="rtl">${ar}</small><div class="row"><b lang="en">${b}</b>${sound(b)}</div></div>`).join('')}${note('مثال','علي صديقي. ألعب معه.')}<div class="line" dir="ltr" lang="en"><b>Ali is my friend. I play with him.</b>${sound('Ali is my friend. I play with him.')}</div>`,
 `<p>كم مرة يحدث الشيء؟ استخدم علامات الصح مثل كتاب النشاط. ضع ظرف التكرار قبل الفعل العادي.</p>${bank.freq.map(([a,ar,hint,m,t])=>`<div class="rule"><div class="pair" dir="ltr"><div class="row">${sound(a)}<b lang="en">${a}</b></div><em>${m}</em><strong dir="rtl">${ar}</strong></div><div class="line" dir="ltr" lang="en">${t.replace('___',a)}${sound(t.replace('___',a))}</div></div>`).join('')}`,
 `<p>راقب الكرة. إذا اختفى جزء منها وراء الصندوق فهي خلفه. وإذا غطّت جزءًا منه فهي أمامه.</p>${bank.place.map(([a,ar,t],j)=>`<div class="rule center">${art(j,0)}<div class="middle"><b lang="en">${a}</b> · ${ar}${sound(a)}</div><div class="middle" dir="ltr" lang="en">${t.replace('___',a)}${sound(t.replace('___',a))}</div></div>`).join('')}`,
 `<p>المرادف له المعنى نفسه أو معنى قريب، والضد معناه عكس الكلمة.</p>${[1,3].map(c=>`<div class="line caption"><b>${c===1?'المرادفات • Synonyms':'الأضداد • Antonyms'}</b>${sound(c===1?'Synonyms':'Antonyms')}</div>${bank.pairs.filter(r=>r[c]).map(r=>`<div class="pair" dir="ltr"><div><b lang="en">${r[0]} ${c===1?'=':'≠'} ${r[c]}</b><div dir="rtl" class="small">${r[2]}${c===3?' ↔ '+r[4]:''}</div></div>${sound([r[0],r[c]])}</div>`).join('')}`).join('')}`][n];
 render(head('القواعد',link('q-order','رتّب الجمل','gold'),true)+`<div class="segment">${units.map((u,i)=>link('grammar-'+i,cats[u],n===i?'primary':'')).join('')}</div><section class="panel"><div class="line wrap"><h2 lang="en">${title}${n===3?' & Antonyms':n===0?' & object pronouns':''}</h2>${chip(en(refs[k]))}</div>${h}</section><div class="middle">${link('q-'+k,'تدرّب على '+cats[k],'primary')+link('q-order','رتّب الكلمات')}</div>`)
}
function reading(n=0){
 const [title,subtitle,ic,lines]=bank.stories[n];
 render(head('نادي القراءة',chip('تدريب إضافي'),true)+`<div class="segment">${names.map((a,j)=>link('read-'+j,bank.stories[j][2]+' '+a,n===j?'primary':'')).join('')}</div>
 <section class="panel"><div class="line wrap"><h2 lang="en" dir="ltr">${title}</h2>${sound(lines.map(r=>r[0]),'اسمع القصة')}</div>
 <p class="small">${subtitle}</p><div class="line wrap rule"><span>اقرأ أولًا، ثم اسمع وسجّل قراءتك.</span><button onclick="translations(this)">أظهر الترجمة</button></div>
 ${lines.map(([line,ar],i)=>`<div class="practice" dir="ltr">${sound(line)}<div style="flex:1"><bdi>${line}</bdi><p class="tr" dir="rtl" hidden>${ar}</p></div><button class="round ${mem.read[n+'-'+i]?'gold':''}" onclick="stamp(this,'read','${n}-${i}')" aria-label="قرأت هذه الجملة">${mem.read[n+'-'+i]?'⭐':'☆'}</button></div>`).join('')}
 ${mic()}<div class="middle">${link('q-r'+n,'جاوب عن القصة • ٥ أسئلة','primary')}</div></section>`)
}
function stamp(b,k,j){if(!mem[k][j]){mem[k][j]=true;save();cheer()}b.classList.add('gold');b.textContent=k==='read'?'⭐':'⭐ أحسنت يا عبود!'}
function translations(b){const show=document.querySelector('.tr').hidden;document.querySelectorAll('.tr').forEach(t=>t.hidden=!show);b.textContent=show?'أخفِ الترجمة':'أظهر الترجمة'}
function speaking(n=0){
 let [t,ar,a,arab]=bank.speak[n];
 render(head('تحدّي المحادثة',chip('تدريب إضافي'),true)+`<p>اسمع السؤال، وجاوب بطريقتك قبل ما تفتح المثال.</p>
 <section class="panel"><div class="line"><strong>سؤال ${n+1} من ٩</strong>${sound(t,'اسمع السؤال','primary')}</div>
 ${meter(n+1,9)}${n===3?art(2,0):''}<p class="question" dir="ltr" lang="en">${t}</p>
 <details class="soft"><summary>معنى السؤال</summary>${ar}</details>
 <details class="soft"><summary>اسمع جوابًا ممكنًا</summary><div class="line" dir="ltr"><b class="big" lang="en">${a}</b>${sound(a)}</div><p>${arab}</p></details>
 ${mic()}<div class="middle"><button class="${mem.speak[n]?'gold':''}" onclick="stamp(this,'speak',${n})">${mem.speak[n]?'⭐ أحسنت يا عبود!':'☆ تدرّبت على الجواب'}</button></div></section>
 <div class="line">${n?link('speak-'+(n-1),'السابق'):link('','الرئيسية')}${n===8?link('','أنهيت التدريب','gold'):link('speak-'+(n+1),'التالي ←','primary')}</div>
 <div class="numbers" dir="ltr">${bank.speak.map((_,i)=>link('speak-'+i,i+1,(n===i?'now ':'')+(mem.speak[i]?'ok':''))).join('')}</div>`)
}
function example(i,alt=false,long=false){
 let [w,,,,a,b,why]=bank.opin[i];return 'I think '+(i?'a ':'')+w+' is '+(alt?b:a)+(long?' because '+why:'')+'.'
}
function writing(n=0){
 const k='w'+n,w=mem.write[k]??(mem.write[k]=['','','','']);
 const field=(j,title)=>`<textarea rows="2" id="txt${j}" aria-label="${title}" placeholder="${j?'I think …':'Copy here …'}" autocapitalize="sentences" spellcheck="false" autocorrect="off" autocomplete="off" oninput="saveText(${n},${j},this.value)">${esc(w[j])}</textarea><div class="line wrap"><button onclick="reviewWriting(${n},${j})">راجع كتابتي</button><button class="link" onclick="board(${n},${j})">اكتب بإصبعك ${svg('pen')}</button></div><p id="res${j}" class="statusline" role="status"></p>`;
 render(head('دفتر الكتابة',link('papers','الطباعة','link'),true)+`<div class="segment">${letters.map((l,i)=>link('write-'+i,'نموذج '+l,i===n?'primary':'')).join('')}</div>
 <section class="panel"><div class="line"><h2>١ • انسخ الجملة</h2>${sound('Copy the sentence.')}</div><p>ابدأ بحرف كبير، واترك مسافة بين الكلمات. لا تنسَ النقطة.</p>
 <div class="question" lang="en" dir="ltr">${bank.copy[n]}${sound(bank.copy[n])}</div>${field(0,'Copy the sentence')}</section>
 <section class="panel"><div class="line"><h2>٢ • اكتب ثلاثة آراء</h2>${sound('Write three opinion sentences.')}</div>
 <p>اجمع الكلمتين في اسم واحد، ثم اكتب رأيك. اختر صفة من كل زوج.</p><div class="soft center" lang="en" dir="ltr"><b>I think + noun + is + adjective.</b></div>
 <p>نقول ${en('a rainbow')} و${en('a toothbrush')} لأن كل واحد منهما شيء واحد نقدر نعدّه. ونقول ${en('sunshine')} بدون ${en('a')}.</p>
 <div class="wrap" style="margin-top:14px">${sound(bank.opin.map((_,i)=>example(i)),'اسمع الجمل الثلاث','primary')}<button onclick="hideHints(this)">أخفِ التلميحات</button></div></section>
 ${bank.opin.map(([word,left,right,ar,a,b,why,icon],i)=>`<section class="panel"><div class="line" dir="ltr"><h2 lang="en">${icon} ${word}</h2>${sound(word)}</div>
 <div class="hint"><p>${ar} • ${en(left+' + '+right)}</p><div class="pair" dir="ltr"><b lang="en">${a} = ${b}</b>${sound([a,b])}</div>
 <details><summary>مثال قصير ومرادفه، ومثال مع السبب</summary>${[[false,false],[true,false],[false,true]].map(([alt,long])=>`<div class="practice" dir="ltr" lang="en">${example(i,alt,long)}${sound(example(i,alt,long))}</div>`).join('')}</details></div>
 ${field(i+1,word)}</section>`).join('')}
 <p class="small">المراجعة الآلية تتحقق من القالب والصفات المحددة. راجع السبب وأي صياغة أخرى مع أحد والديك.</p>`)
}
function hideHints(b){let show=document.querySelector('.hint').hidden;document.querySelectorAll('.hint').forEach(x=>x.hidden=!show);b.textContent=show?'أخفِ التلميحات':'أظهر التلميحات'}
function saveText(n,j,t){mem.write['w'+n][j]=t;save();el('res'+j).textContent=''}
function reviewWriting(n,j){
 let s=el('txt'+j).value.trim().replace(/\s+/g,' '),msg='',pass=false;
 if(!s)msg='جرّب الكتابة أولًا.';
 else if(!/^[A-Z]/.test(s))msg='ابدأ بحرف كبير.';
 else if(!s.endsWith('.'))msg='ضع نقطة في النهاية.';
 else if(!j){pass=s===bank.copy[n];msg=pass?'نسخ ممتاز!':'طابق الحروف والكلمات مع الجملة بالأعلى.'}
 else{
  const bases=[false,true].map(alt=>example(j-1,alt).slice(0,-1));
  pass=bases.some(b=>s===b+'.'||s===b+' because '+bank.opin[j-1][6]+'.');
  msg=pass?'ممتاز! استخدمت القالب والصفة المناسبة.':bases.some(b=>s.startsWith(b+' because '))?'بداية الجملة صحيحة. راجع السبب مع أحد والديك.':'راجع ترتيب الجملة والصفة. افتح المثال وقارنه بكتابتك.'
 }
 const r=el('res'+j);r.textContent=(pass?'⭐ ':'')+msg;r.className='statusline answer '+(pass?'ok':'soft');if(pass)cheer()
}
function board(n,j){
 const text=j?example(j-1):bank.copy[n];
 modal('تدرّب على السطر',`<div class="line" dir="ltr" lang="en"><b>${text}</b>${sound(text)}</div><canvas class="board" width="1080" height="540"></canvas><div class="wrap"><button id="trace">أخفِ المثال</button><button id="undo">تراجع</button><button id="clear">امسح</button></div><p class="small">جرّب بالقلم أو بإصبعك. الرسم مؤقت ويُمسح عند إغلاق اللوحة.</p>`);
 let c=pop.querySelector('canvas'),ctx=c.getContext('2d'),paths=[],drawing=false,trace=true;
 function draw(){ctx.clearRect(0,0,c.width,c.height);
  for(let y of [38,208,378]){for(let j=0;j<4;j++){ctx.beginPath();ctx.lineWidth=2;ctx.setLineDash(j===1?[10,8]:[]);ctx.strokeStyle=j===2?'#ec8177':'#9bc0da';ctx.moveTo(10,y+40*j);ctx.lineTo(1070,y+40*j);ctx.stroke()}
   if(trace&&y===38){ctx.fillStyle='#b1bdc8';ctx.font='70px Arial';ctx.fillText(text,19,y+79,1040)}}
  ctx.lineWidth=6;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#143550';
  for(let p of paths){ctx.beginPath();ctx.moveTo(...p[0]);for(let pt of p)ctx.lineTo(...pt);ctx.stroke()}
 }
 function point(e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)*1080/r.width,(e.clientY-r.top)*540/r.height]}
 c.onpointerdown=e=>{if(!e.isPrimary)return;drawing=true;c.setPointerCapture(e.pointerId);paths.push([point(e)]);draw()};c.onpointermove=e=>{if(drawing&&e.isPrimary){paths.at(-1).push(point(e));draw()}};c.onpointerup=c.onpointercancel=()=>drawing=false;
 el('trace').onclick=()=>{trace=!trace;el('trace').textContent=trace?'أخفِ المثال':'أظهر المثال';draw()};el('undo').onclick=()=>{paths.pop();draw()};el('clear').onclick=()=>{paths=[];draw()};draw()
}
const all=bank.tests.flat(), decks={};
for(let k of ['p','l','f'])decks[k]=all.filter(q=>q.s===k);
decks.y=bank.tests.slice(0,2).flat().filter(q=>q.s==='y');
for(let n=0;n<3;n++){decks['m'+n]=bank.tests[n];decks['r'+n]=bank.tests[n].filter(q=>q.s==='r')}
decks.blank=all.filter(q=>q.s==='v'&&q.kind==='fill').map(q=>{
 // Shuffle a copy once per session so practice keeps the model questions intact.
 const o=q.o.slice();
 for(let j=o.length-1;j>0;j--){
  const k=Math.floor(Math.random()*(j+1));
  [o[j],o[k]]=[o[k],o[j]];
 }
 return {...q,s:'blank',o};
});
decks.d=all.filter(q=>q.s==='d').sort((x,y)=>x.ref*7%16-y.ref*7%16);
decks.listen=decks.d.map(({a,ref},i)=>{let o=bank.v[ref][6].split(',');o.splice((i*7+Math.floor(i/3))%3,0,a);return {s:'listen',a,ref,t:'',full:a,o}});
decks.order=bank.order.map(([a,ar])=>({s:'order',t:'',a,ar,o:[],full:a}));
let deck=[],which='',st,review=false,repeat=false,model=-1;
const score=(list,x)=>list.reduce((sum,q,i)=>sum+Number(ok(q,x.a[i])),0);
function modeButtons(train,test){
 return `<div class="study">${btn(train,'⭐ تدريب مع تصحيح فوري','primary')+btn(test,'🏆 اختبار والتصحيح في النهاية','gold')}</div>`
}
function modelPage(n){
 let k='m'+n,s=state(k);
 let options=modeButtons("launch('"+k+"','train')","launch('"+k+"','test')");
 if(s.mode)options=`<div class="line"><span>${s.mode==='test'?'الاختبار':'التدريب'} • ${amt(s)} من ٤٩</span>${btn("launch('"+k+"')",s.done?'شاهد النتيجة':'أكمل من سؤالك','primary')}</div>${meter(amt(s),49)}${btn("resetAsk('"+k+"')",'بدء محاولة جديدة','link')}`;
 render(head('النموذج '+letters[n],link('papers','أوراق للطباعة','link'),true)+`<div class="panel"><div class="line"><h2>جاهز يا بطل؟</h2>${sound('Are you ready?')}</div><p>في التدريب تثبت إجابتك بعد التحقق منها. في الاختبار تقدر تعدّلها حتى تسلّم. خذ وقتك وارجع متى حبيت.</p><div class="soft">${options}</div>
 <h3>أسئلة التحديد</h3><div class="pair"><span>المفردات</span><b>15</b></div><div class="pair"><span>الضمائر والتكرار والمكان</span><b>14</b></div><div class="pair"><span>المرادفات والأضداد</span><b>10</b></div><h3>تدريب إضافي</h3><div class="pair"><span>إملاء وقراءة • ${names[n]}</span><b>10</b></div>
 <div class="line wrap">${link('write-'+n,'الكتابة والنسخ ←','link')+link('read-'+n,'قراءة القصة ←','link')}</div></div>`)
}
function resetAsk(k=which){
 modal('محاولة جديدة',`<p>ستُمسح إجابات هذه المحاولة فقط، وتبقى أفضل نتيجة وكتاباتك محفوظة.</p><div class="wrap" style="margin-top:12px">${btn("resetDeck('"+k+"')",'ابدأ من جديد','primary')+btn('pop.close()','إلغاء')}</div>`)
}
function resetDeck(k){mem.sets[k]=empty();save();if(k.startsWith('m'))modelPage(+k[1]);else launch(k,'train')}
function launch(k,mode='train'){
 which=k;model=k.startsWith('m')?+k[1]:-1;deck=decks[k];st=state(k);if(!st.mode)st.mode=mode;save();review=repeat=false;
 if(st.done)result();else question()
}
function instruction(q){
 if(q.s==='blank')return 'Choose the correct word.';
 return ({def:'Choose the correct word.',meaning:'Choose the correct meaning.',same:'Choose the word with the same meaning.',opposite:'Choose the word with the opposite meaning.'})[q.kind]||({listen:'Listen and choose.',d:'Write the word.',r:q.o.length===2?'True or false?':q.o.length?'Read and answer.':'Write one word.',order:'Put the words in order.'})[q.s]||'Complete the sentence.'
}
function hint(q){
 const r=q.ref;
 switch(q.s){
 case 'p':return (q.kind==='subject'?'نحتاج من يقوم بالفعل.':'نحتاج ضمير المفعول هنا.')+' '+en(bank.pron[r][0]+' → '+bank.pron[r][1])+' • '+bank.pron[r][2]
 case 'f':return bank.freq[r][1]+' • '+bank.freq[r][2]+' '+en(bank.freq[r][3]);
 case 'l':return bank.place[r][1]+' • '+en(q.a);
 case 'y':return (q.kind==='opposite'?'معنى عكسي':'معنى مشابه')+' • '+en(q.t+(q.kind==='opposite'?' ≠ ':' = ')+q.a);
 case 'r':return 'الدليل من القصة • '+bank.stories[q.story][3][q.line][1];
 case 'order':return q.ar;
 default:return bank.v[r][3]+' '+bank.v[r][1]+' • '+en(bank.v[r][0]);
 }
}
function feedback(q,a){
 const yes=ok(q,a),ex=q.s==='r'?bank.stories[q.story][3][q.line][0]:['d','listen'].includes(q.s)?bank.v[q.ref][5].replace('___',q.a):q.full;
 return `<div class="feedback ${yes?'ok':'no'}" role="status">${yes?'⭐ أحسنت يا عبود!':'خلّنا نراجعها معًا'}${!yes?`<div>إجابتك • ${a?en(a):'بدون إجابة'}</div>`:''}
 <div class="line" lang="en" dir="ltr"><b>${esc(q.a)}</b>${sound(q.a)}</div><p>${hint(q)}</p>${ex!==q.a?`<div class="line" dir="ltr" lang="en"><span>${ex}</span>${sound(ex)}</div>`:''}</div>`
}
const buttonFlag=()=>btn('flag()',svg('flagIcon')+(st.flags[st.i]?' معلّم':' علّم السؤال'),st.flags[st.i]?'gold':'');
function flag(){st.flags[st.i]=!st.flags[st.i];if(!repeat)save();el('flag').innerHTML=buttonFlag()}
function choose(a){
 if(st.done||(own(st.a,st.i)&&st.mode==='train'))return;
 if(!a.trim())return notify('اكتب إجابتك أولًا يا بطل.');
 st.a[st.i]=a.trim();delete st.draft[st.i];if(!repeat)save();question(false);
 if(st.mode==='train'){if(ok(deck[st.i],a))cheer();document.querySelector('.feedback')?.scrollIntoView({block:'nearest'})}
}
function entered(t){if(st.mode==='test'){if(t.trim())st.a[st.i]=t;else delete st.a[st.i]}else st.draft[st.i]=t;if(!repeat)save()}
function orderItems(q){
 let ws=q.a.split(' '),used=st.draft[st.i]||[];
 let indices=ws.map((_,j)=>j).reverse();if(indices.length>3)[indices[0],indices[1]]=[indices[1],indices[0]];
 return `<p class="center">اضغط الكلمات بالترتيب. اضغط الكلمة في السطر لإرجاعها.</p><div class="dash middle" dir="ltr">${used.map((j,i)=>btn('moveWord('+i+',true)',ws[j],'token primary')).join('')}</div><div class="middle" dir="ltr">${indices.filter(i=>!used.includes(i)).map(j=>btn('moveWord('+j+',false)',ws[j],'token')).join('')}</div>
 <div class="middle" style="margin:14px 0"><button class="gold" onclick="orderCheck()" ${used.length!==ws.length?'disabled':''}>تحقق</button></div>`
}
function moveWord(i,remove){let used=st.draft[st.i]??(st.draft[st.i]=[]);if(remove)used.splice(i,1);else used.push(i);if(!repeat)save();question(false)}
function orderCheck(){choose(st.draft[st.i].map(i=>deck[st.i].a.split(' ')[i]).join(' '))}
function question(scroll=true){
 const i=st.i,q=deck[i],a=st.a[i],answered=own(st.a,i),show=st.done||(st.mode==='train'&&answered),last=i===deck.length-1;
 const title=repeat?'إعادة الأخطاء':model>=0?'نموذج '+letters[model]+' • '+cats[q.s]:cats[q.s];
 const prompt=instruction(q),audioOnly=q.s==='d'||q.s==='listen',test=st.mode==='test'&&!st.done,hiddenAudio=test&&q.s==='r';
 let pre='';
 if(q.s==='f')pre=`<div class="middle" dir="ltr"><b class="big" style="color:var(--green)">${bank.freq[q.ref][3]}</b></div><div class="small center" dir="ltr">✓✓✓✓✓ always · ✓✓✓ usually · ✓✓ sometimes · ✗ never</div>`;
 if(q.s==='l')pre=art(q.ref,q.obj);
 if(q.s==='r'){let [name,,,rows]=bank.stories[q.story];pre=`<div class="readbox" dir="ltr" lang="en"><div class="line"><b>${name}</b>${hiddenAudio?'':sound(rows.map(r=>r[0]))}</div>${rows.map(([s],j)=>show&&q.line===j?'<mark>'+s+'</mark>':s).join(' ')}</div>`}
 const filled=q.s==='blank'&&show;
 const stem=audioOnly?`<div class="middle" style="margin:25px 0">${sound(q.a,'اسمع الكلمة','gold')}</div>`:q.t?`<div class="question" dir="ltr" lang="en"><span>${esc(q.t).replace('___',filled?'<b>'+esc(q.a)+'</b>':'<b>____</b>')}</span>${hiddenAudio?'':sound(filled?q.full:q.t)}</div>`:'';
 let choices='';
 if(q.o.length)choices=q.o.map((w,j)=>`<div class="choice" dir="ltr"><button class="pick ${show?(ok(q,w)?'ok':w===a?'no':''):a===w?'chosen':''}" lang="en" ${show?'disabled':''} onclick="choose(deck[st.i].o[${j}])"><span class="letter">${String.fromCharCode(65+j)}</span><span>${esc(w)}</span>${show&&w===q.a?' ✓':''}</button>${q.s==='listen'||hiddenAudio?'':sound(w)}</div>`).join('');
 else if(!show)choices=q.s==='order'?orderItems(q):`<form class="row" dir="ltr" onsubmit="event.preventDefault();choose(el('typed').value)"><input id="typed" aria-label="اكتب الإجابة" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="off" value="${esc(a??st.draft[i]??'')}" oninput="entered(this.value)" placeholder="Type here …"><button class="primary">${test?'حفظ':'تحقق'}</button></form>`;
 const nav=`<div class="line wrap"><button onclick="jump(${i-1})" ${!i?'disabled':''}>→ السابق</button>${st.done?btn('result()','النتيجة','gold'):btn('submitAsk()','إنهاء','link')}
 ${last?btn(st.done?'result()':'submitAsk()',st.done?'النتيجة':'تسليم','primary'):btn('jump('+(i+1)+')','التالي ←','primary')}</div>`;
 render(`<div class="line wrap"><h3>${title}</h3><div class="row">${btn('mapView()','الخريطة')}<bdi class="count">${i+1} / ${deck.length}</bdi></div></div>
 ${meter(amt(st),deck.length)}<div class="line"><span class="small">${st.done?'مراجعة':test?'اختبار':'تدريب'} · ${en(q.s==='v'?'SB '+bank.v[q.ref][2]:refs[q.s])}${['r','d'].includes(q.s)?' • إضافي':''}</span><div id="flag">${!st.done?buttonFlag():''}</div></div>
 <article class="panel">${pre}<div class="line" dir="ltr"><div class="ask">${prompt}</div>${sound(prompt)}</div>${stem+choices}${show?feedback(q,a):''}
 ${!show&&test&&answered?'<div class="small" style="margin-top:8px">حُفظت الإجابة، وتقدر تعدّلها قبل التسليم.</div>':''}</article>${nav}`,scroll)
}
function jump(i){st.i=i;if(!repeat)save();question()}
function mapView(){
 const grid=[...groups,'listen','blank','order'].map(k=>{
 const part=deck.map((q,i)=>q.s===k?btn('jump('+i+')',i+1,[st.i===i?'now':'',st.flags[i]?'flag':'',own(st.a,i)?st.mode==='test'&&!st.done?'marked':ok(q,st.a[i])?'ok':'no':''].join(' ')):'').join('');
 return part?`<h3>${cats[k]}</h3><div class="numbers">${part}</div>`:''
 }).join('');
 modal('خريطة الأسئلة',`<p class="small">الأبيض سؤال متروك. النقطة الصفراء للمراجعة. ${st.mode==='test'&&!st.done?'الأخضر سؤال أجبت عنه.':'الأخضر صحيح والأحمر يحتاج مراجعة.'}</p>${grid}`)
}
function submitAsk(){
 const remaining=deck.length-amt(st),flagged=Object.values(st.flags).filter(Boolean).length;
 modal('تسلّم إجاباتك؟',`<p>أجبت عن ${amt(st)} من ${deck.length}. ${remaining?'سيُحسب المتروك ضمن الأخطاء.':''} ${flagged?'عندك '+flagged+' للمراجعة.':''}</p><div class="wrap" style="margin-top:16px">${remaining?btn('jump(deck.findIndex((q,i)=>!own(st.a,i)))','أول سؤال متروك'):''}${btn('mapView()','الخريطة')+btn('finish()','سلّم الآن','primary')}</div>`)
}
function finish(){st.done=true;if(!repeat){mem.best[which]=Math.max(mem.best[which]||0,score(deck,st));save()}result();if(score(deck,st)>0)cheer()}
function retryErrors(){
 deck=deck.filter((q,i)=>!ok(q,st.a[i]));repeat=true;st=empty();st.mode='train';question()
}
function result(){
 const right=score(deck,st),count=deck.length,full=model>=0&&!repeat;
 const summary=full?`<div class="middle"><div class="soft"><span>أسئلة التحديد</span><div class="big" dir="ltr">${score(deck.slice(0,39),st)} / 39</div></div><div class="soft"><span>التدريب الإضافي</span><div class="big" dir="ltr">${right-score(deck.slice(0,39),st)} / 10</div></div></div>`:`<div class="big" dir="ltr">${right} / ${count}</div>`;
 render(`<section class="panel center"><h1>${right===count?'🏆 الكأس لك يا عبود!':'⭐ أحسنت المحاولة يا عبود!'}</h1>${summary}
 <div class="middle">${right<count?btn('retryErrors()','أعد الأخطاء ('+(count-right)+')','gold'):''}${btn('mapView()','راجع الإجابات')+link('','الرئيسية','primary')}</div></section>
 <section class="panel">${[...new Set(deck.map(q=>q.s))].map(k=>{let d=0,r=0;deck.forEach((q,i)=>{if(q.s===k){d++;r+=+ok(q,st.a[i])}});return `<div class="line"><strong>${cats[k]}</strong><bdi>${r} / ${d}</bdi></div>${meter(r,d)}`}).join('')}
 <div class="wrap">${full?link('write-'+model,'أكمل الكتابة والنسخ','primary'):''}${repeat?btn("launch('"+which+"')",'النتيجة الأصلية'):btn('resetAsk()','ابدأ من جديد')}</div></section>
 ${deck.map((q,i)=>ok(q,st.a[i])&&!st.flags[i]?'':`<div class="pair"><span>${i+1} · ${cats[q.s]} ${st.flags[i]?'🚩':''} ${ok(q,st.a[i])?'✓':'✕'}</span>${btn('jump('+i+')','راجع السؤال')}</div>`).join('')}`)
}
function route(){
 let [p,a]=location.hash.slice(1).split('-'),j=Number(a||0);if(!Number.isInteger(j)||j<0)j=0;
 switch(p){
 case 'revision':return revision.open(j);
 case 'revround':return revision.round(a);
 case 'gb':return grammarBook.open(j);
 case 'gbround':return grammarBook.round(a);
 case 'activity':return book.open(j);
 case 'round':return book.round(a);
 case 'model':return modelPage(j%3);case 'guide':return guide();case 'papers':return papers();case 'words':return words();case 'grammar':return grammar(j%4);case 'read':return reading(j%3);case 'write':return writing(j%3);case 'speak':return speaking(j%9);
 case 'q':if(own(decks,a)&&!a.startsWith('m'))return launch(a);
 default:return home()
 }
}
window.addEventListener('hashchange',route);route();
