'use strict';
const $=s=>document.querySelector(s),root=$('#app'),dlg=$('#dlg'),topBtn=$('#top');
const key='aboud-lughati-1448-full-v1';
const ar=x=>String(x).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]).replace('.', '٫');
const esc=s=>String(s??'').replace(/[&.<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','.':'.'})[x]);
const plain=s=>String(s??'').normalize('NFC').replace(/[\u0640\u064b-\u065f\u0670\u06d6-\u06ed\u200b-\u200f]/g,'').replace(/[^\u0621-\u063a\u0641-\u064a\s]/g,'').trim().replace(/\s+/g,' ');
const icon=(id,cls='')=>'<svg aria-hidden="true" class="'+cls+'"><use href="#'+id+'"/></svg>';
const btn=(cmd,text,c='light',extra='')=>'<button type="button" data-cmd="'+cmd+'" class="'+c+'" '+extra+'>'+text+'</button>';
const amount=(n,total)=>'<bdi dir="ltr">'+ar(n)+' / '+ar(total)+'</bdi>';
const bar=(n,total)=>'<span class="track"><i style="width:'+100*n/total+'%"></i></span>';
const fullCount=papers.reduce((n,p)=>n+p.qs.length,0);
const heroArt='<svg class="art" viewBox="0 0 360 230" aria-hidden="true"><circle cx="161" cy="135" r="119" fill="#0c7069"/><circle cx="155" cy="107" r="84" fill="#1b877a"/><circle cx="219" cy="59" r="30" fill="#ffca58"/><path d="M33 65h81q-3-12-20-11-22-44-43-2-17 0-18 13m217 34h74q-2-11-20-12-17-32-36 0-17 0-18 12" fill="#e5fff7" opacity=".82"/><path d="M-20 158Q75 110 212 169Q309 214 390 189V249H-20Z" fill="#4aad96"/><path d="M-20 204Q80 204 139 174T380 165V240H-20Z" fill="#8fd4af"/><ellipse cx="165" cy="211" rx="113" ry="12" fill="#037567" opacity=".44"/><use href="#palm" x="8" y="47" width="107" height="135"/><use href="#book" x="69" y="49" width="188" height="182"/><use href="#pencil" x="189" y="40" width="142" height="153" transform="rotate(-14 245 121)"/></svg>';
let db={runs:{},redos:{},best:{},last:0,mode:'exam'},paper,run,index=0,redo=false,screen='home',noticeTimeout,failed=false;
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.runs&&saved.redos&&saved.best)db=saved}catch{}
function notify(t){clearTimeout(noticeTimeout);$('#notice').textContent=t;noticeTimeout=setTimeout(()=>$('#notice').textContent='',3500)}
function save(){try{localStorage.setItem(key,JSON.stringify(db));failed=false}catch{failed=true;notify('تعذّر الحفظ على الجهاز. لا تغلق الصفحة الآن.')}}
function total(r){return r.ids.reduce((n,id)=>n+papers[r.n].qs[id].pts,0)}
function count(r){return r?r.ids.filter(i=>r.locks[i]).length:0}
const current=()=>paper.qs[run.ids[run.at]],getA=(q)=>run.answers[q.id]??{},locked=q=>run.done||!!run.locks[q.id];
function grade(q,a,mark){
 if(a==null)return 0;
 switch(q.kind){
 case 'copy':case 'dict':
  if(a.method!=='type'||q.kind==='copy'||a.custom)return mark??null;
  return plain(q.answer)===plain(a.v)?q.pts:0;
 case 'pull':return q.accepted.includes(plain(a.v))?q.pts:0;
 case 'text':return [q.answer,...q.alt].some(v=>plain(v)===plain(a.v))?q.pts:0;
 case 'order':return a.seq.reduce((s,v,i)=>s+(v===i?q.pts/q.answer.length:0),0);
 case 'arrange':{
   const text=a.seq.map(k=>q.answer[k]).join(' ');
   const ok=[q.answer.join(' '),...q.alt].some(v=>plain(v)===plain(text));
   return (ok?1:0)+(ok&&plain(text)===plain(a.v)?1:0);
 }
 case 'multi':return q.answer.length===a.values.length&&a.values.every(v=>q.answer.includes(v))?q.pts:0;
 case 'split':{
   const ok=splitView(q,a).join('|')===q.answer.join('|');
   return q.rewrite?((ok?1:0)+(plain(a.v)===plain(q.prompt)?1:0))*q.pts/2:ok?q.pts:0;
 }
 default:return [q.answer,...(q.alt||[])].includes(a.v)?q.pts:0;
 }
}
function score(r,id){return r.locks[id]?grade(papers[r.n].qs[id],r.answers[id],r.marks[id]):0}
function metrics(r){
 const m={earned:0,correct:0,pending:[],wrong:[],blank:0,waiting:0};
 for(const id of r.ids){
  const n=score(r,id),max=papers[r.n].qs[id].pts;
  if(n==null){m.pending.push(id);m.waiting+=max;continue}
  m.earned+=n;
  if(n===max)m.correct++;else m.wrong.push(id);
  if(!r.locks[id])m.blank++;
 }
 return m;
}
function theme(p){document.body.style.setProperty('--accent',p?.color||'#08695f');document.body.style.setProperty('--tint',p?.light||'#e2f5ef')}
function paint(name,markup,reset=true){
 if(dlg.open)dlg.close();
 screen=name;root.className=name==='home'?'':'inner';
 topBtn.textContent=name==='home'?'قسم عبود ←':name==='review'?'النتيجة ←':'النماذج ←';
 root.innerHTML=markup;
 if(reset)window.scrollTo(0,0);
}
function modal(title,html){
 dlg.innerHTML='<div class="spread"><h2 id="caption">'+title+'</h2>'+btn('close','×','close','aria-label="إغلاق"')+'</div>'+html;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function home(){
 theme();let done=0,finished=0;
 const cards=papers.map((p,n)=>{
  const r=db.runs[n],k=count(r),m=r?.done?metrics(r):null;
  done+=k;if(r?.done)finished++;
  const stat=m?(m.pending.length?'تقييم الخطّ':amount(m.earned,40)):amount(k,p.qs.length);
  return btn('open:'+n,'<span class="badge">'+icon(p.icon)+'</span><span><small>النموذج '+ar(n+1)+'</small><strong>'+p.title+'</strong></span>'+bar(k,p.qs.length)+'<span class="spread"><span>'+stat+'</span><b>'+(m?'النتيجة':r?'أكمل':'ابدأ')+' ←</b></span>','card','style="--accent:'+p.color+';--tint:'+p.light+'"')
 }).join('');
 const target=db.runs[db.last]&&!db.runs[db.last].done?db.last:papers.findIndex((_,n)=>!db.runs[n]?.done);
 const next=target<0?'overall':'open:'+target;
 const mode=done||Object.keys(db.runs).length?'أكمل الاختبار':'ابدأ الاختبار';
 paint('home','<section class="banner">'+heroArt+'<div><small>الفصل الدراسي الأوّل · ١٤٤٨ هـ</small><h1>اختبار لُغَتِي النهائي</h1><p>٦ نماذج • '+ar(fullCount)+' فقرة تفاعلية</p>'+btn(next,target===-1?'شاهد النتائج ←':mode+' ←','amber')+'</div></section>'+
 '<div class="subhead"><h2>نماذج عبود</h2><span class="small">'+(finished?'أتممت '+ar(finished)+' من ٦ نماذج':'كل نموذج من ٤٠ درجة')+'</span></div>'+
 '<section class="cards">'+cards+'</section>'+
 '<div class="spread note"><span>'+(failed?'تعذّر الحفظ':'يُحفظ تقدّمك على هذا الجهاز')+' · '+amount(done,fullCount)+'</span>'+btn('overall','سجلّ النتائج','light')+'</div>'+
 '<details><summary>دليل وليّ الأمر</summary><p class="parentText">يقدر عبود يبدأ من أيّ نموذج، ويتابع البقية بالترتيب. يعتمد كل إجابة قبل الانتقال. في الاختبار يظهر التصحيح بعد التسليم، وفي التدريب يظهر فورًا.</p><p class="parentText">للخطّ والإملاء مساحة للكتابة بالإصبع أو بالقلم. بعد التسليم قيِّم الكتابة من النتيجة. جمل الإملاء مقترحة لأن الأوراق تركت النص فارغًا. لا تُرفع إجابات عبود إلى الموقع.</p><p class="parentText">حافظنا على الأسئلة المكررة بين النماذج. في الرابع حُسبت جمل التوصيل الثلاث بثلاث درجات. وفي السادس لم يُطبع السؤال ١٤، فلكلٍّ من كلمتَي «ال» القمرية درجة. مجموع كل نموذج ٤٠.</p></details>')
}
function overview(){
 modal('سجلّ النتائج',papers.map((p,n)=>{
  const r=db.runs[n],m=r?.done?metrics(r):null;
  return btn('open:'+n,'<span>'+ar(n+1)+' · '+p.title+'<br><small>'+(db.best[n]!=null?'أفضل درجة '+amount(db.best[n],40):r?'أجبت عن '+ar(count(r))+' فقرة':'لم يبدأ')+'</small></span><b>'+(m?m.pending.length?'بانتظار التقييم':amount(m.earned,40):r?'أكمل':'ابدأ')+' ←</b>','summary')
 }).join('')+'<p class="small">تُحفظ أفضل نتيجة مكتملة لكل نموذج. إعادة الأخطاء لا تغيّر درجة الاختبار الأصليّة.</p>')
}
function setup(n){
 const p=papers[n],r=db.runs[n],again=!!r;
 modal((again?'محاولة جديدة · ':'')+p.title,
 '<p>النموذج '+ar(n+1)+' • '+ar(p.qs.length)+' فقرة • ٤٠ درجة</p>'+
 (again?'<p class="feedback wait">سيبدأ هذا النموذج من جديد. ستبقى أفضل نتيجة مكتملة محفوظة.</p>':'')+
 '<div class="modebar">'+btn('mode:exam','اختبار',db.mode==='exam'?'active':'')+btn('mode:train','تدريب',db.mode==='train'?'active':'')+'</div>'+
 '<p>'+(db.mode==='exam'?'التصحيح بعد تسليم النموذج.':'يظهر التصحيح فور اعتماد كل إجابة.')+' تقدر تتخطّى أي سؤال وترجع له قبل التسليم.</p>'+
 '<label class="row"><input type="checkbox" id="mix" checked> خلط الأسئلة داخل كل فقرة</label>'+
 '<p class="small">الخيارات مخلوطة. بعد الاعتماد تثبت إجابتك.</p>'+btn('begin:'+n,db.mode==='exam'?'ابدأ الاختبار':'ابدأ التدريب','primary full'));
 dlg.dataset.for=n;
}
function shuffle(list,avoid){
 const a=list.slice();
 for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}
 if(a.length>1&&JSON.stringify(a)===JSON.stringify(avoid))a.push(a.shift());
 return a;
}
function fresh(n,ids,practice,mix){
 const p=papers[n],previous=practice?db.redos[n]:db.runs[n];
 const r={n,ids:[...ids],at:0,practice,mode:practice?'train':db.mode,locks:{},answers:{},flags:{},marks:{},options:{},done:false};
 if(mix){
   const groups=new Map();
   for(const id of ids){const q=p.qs[id],key=q.page+q.part;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(id)}
   r.ids=[...groups.values()].flatMap(group=>shuffle(group,previous?.ids.filter(i=>group.includes(i))||group));
 }
 for(const id of ids){
   const q=p.qs[id],list=q.opts||q.forms||(['order','arrange'].includes(q.kind)?q.answer.map((_,i)=>i):null);
   if(!list)continue;
   let order=shuffle(list,previous?.options[id]||list);
   if((q.kind==='order'||q.kind==='arrange')&&order.every((v,i)=>v===i)){order.reverse();if(order.length>2&&order.join()===previous?.options[id]?.join())order.push(order.shift())}
   r.options[id]=order;
 }
 (practice?db.redos:db.runs)[n]=r;
 if(!practice)delete db.redos[n];
 return r;
}
function use(r){
 db.last=index=r.n;paper=papers[index];redo=r.practice;run=r;theme(paper);save();
 if(!history.state?.inside)history.pushState({inside:true},'');
 if(run.done)result();else question();
}
function openPaper(n){if(db.runs[n])use(db.runs[n]);else setup(n)}
function letters(q){return Array.from(q.prompt.normalize('NFC').matchAll(/[\u0621-\u064a][\u064b-\u065f]*/gu),m=>m[0])}
function splitView(q,a){
 const parts=[''];
 letters(q).forEach((l,k)=>{if((a.cuts||[]).includes(k))parts.push('');parts[parts.length-1]+=l});
 return parts;
}
function ready(q,a){
 if(q.kind==='multi')return !!a.values?.length;
 if(q.kind==='order'||q.kind==='arrange')return a.seq?.length===q.answer.length&&(q.kind==='order'||!!plain(a.v));
 if(q.kind==='split')return !!a.cuts?.length&&(!q.rewrite||!!plain(a.v));
 if(['copy','dict'].includes(q.kind))return a.method==='type'?!!plain(a.v):!!a.ink?.length;
 return !!a.v;
}
function input(a,off,placeholder='اكتب إجابتك هنا'){
 return '<input class="answer" id="typed" type="text" dir="rtl" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="180" value="'+esc(a.v)+'" placeholder="'+placeholder+'" aria-label="'+placeholder+'" '+off+'>'
}
function passage(q,a,off){
 const select=q.kind==='pull';let j=0;
 const text=paper.passage.split('\n').map(p=>'<p>'+p.split(/(\s+)/).map(w=>{
   if(!select||!plain(w))return esc(w);
   return '<button class="word" data-cmd="word:'+j+++'" aria-pressed="'+(a.pos===j-1)+'" '+off+'>'+esc(w)+'</button>'
 }).join('')+'</p>').join('');
 return select?'<div class="reader">'+text+'</div>':'<details '+(run.showPassage?'open':'')+' id="passage"><summary>اقرأ النصّ كاملًا</summary>'+text+'</details>';
}
function choices(q,a,off){
 const opts=run.options[q.id],multi=q.kind==='multi';
 return (multi?'<p class="small">يمكنك اختيار أكثر من إجابة.</p>':'')+(q.img?icon(q.img,'questionImage'):'')+
 '<div class="options '+(q.img||q.fixed?'duo':'')+'">'+opts.map((s,j)=>{
  let on=multi?a.values?.includes(s):a.v===s;
  return btn('pick:'+j,(q.img||q.fixed?'':'<b>'+(multi?(on?'✓':''):'أبجدهوزحطي'[j])+'</b>')+'<span>'+esc(s)+'</span>','option','aria-pressed="'+!!on+'" '+off)
 }).join('')+'</div>'
}
function buildOrder(q,a,off){
 const seq=a.seq||[],order=run.options[q.id],words=q.kind==='arrange';
 const help=words?'اضغط الكلمات بالترتيب. اضغط الكلمة من جديد لإعادتها.':'اضغط على الحدث الأوّل ثم الذي يليه. اضغط مرة ثانية لإلغاء اختيارك.';
 return '<p class="small">'+help+'</p>'+
  (words?'<div class="build">'+seq.map(j=>btn('part:'+j,q.answer[j],'chip',off)).join('')+'</div>':'')+
  '<div class="'+(words?'chips':'options')+'">'+order.map(j=>{
   const pos=seq.indexOf(j);
   return btn('part:'+j,words?q.answer[j]:'<b>'+(pos>=0?ar(pos+1):'')+'</b><span>'+q.answer[j]+'</span>',words?'chip':'option',(words&&pos>=0?'disabled ':off)+' aria-pressed="'+(pos>=0)+'"')
  }).join('')+'</div>'+(words?input(a,off,'اكتب الجملة بعد ترتيبها'):'')
}
function inkPanel(q,a,off){
 const dict=q.kind==='dict',type=a.method==='type';
 return (dict?'<p>استمع لمن يُملي عليك، ثم اكتب.</p>'+(!off?btn('parent','جملة مقترحة لوليّ الأمر','light')+'<p class="small">جملة تدريبية من الدرس، أو إملاء من وليّ الأمر.</p>':''):
 '<div class="line">'+q.answer+'</div>')+
 (!off?'<div class="modebar">'+btn('method:ink','قلم أو إصبع',type?'':'active')+btn('method:type','لوحة المفاتيح',type?'active':'')+'</div>':'')+
 (type?'<textarea class="answer" id="typed" rows="3" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="360" aria-label="دفتر الكتابة" placeholder="اكتب هنا" '+off+'>'+esc(a.v)+'</textarea>':
 '<canvas class="board '+(off?'locked':'')+'" id="pad" width="1080" height="750" aria-label="مساحة للكتابة بخطّ اليد"></canvas>'+
 (!off?'<div class="row">'+btn('undo','تراجع','light')+btn('erase','مسح اللوحة','light')+'</div>':''))+
 '<p class="note">يراجع وليّ الأمر الخطّ والكتابة اليدوية بعد التسليم.</p>'
}
function drawPad(){
 const pad=$('#pad');if(!pad)return;
 const a=getA(current()),ctx=pad.getContext('2d');
 ctx.clearRect(0,0,pad.width,pad.height);
 ctx.strokeStyle=ctx.fillStyle='#104983';ctx.lineWidth=6;ctx.lineCap=ctx.lineJoin='round';
 for(const path of a.ink||[]){
  ctx.beginPath();ctx.moveTo(path[0],path[1]);
  if(path.length===2)ctx.lineTo(path[0]+1,path[1]+1);
  for(let i=2;i<path.length;i+=2)ctx.lineTo(path[i],path[i+1]);
  ctx.stroke();
 }
}
function initPad(q){
 const pad=$('#pad');if(!pad)return;
 drawPad();if(locked(q))return;
 let pointer=null;
 function point(e){
  const box=pad.getBoundingClientRect(),a=getA(q),path=a.ink.at(-1);
  const x=Math.round((e.clientX-box.left)/box.width*pad.width),y=Math.round((e.clientY-box.top)/box.height*pad.height);
  if(path.length&&Math.hypot(x-path.at(-2),y-path.at(-1))<3)return;
  path.push(x,y);drawPad();
 }
 pad.onpointerdown=e=>{
  if(pointer!==null)return;pointer=e.pointerId;pad.setPointerCapture(pointer);
  const a=run.answers[q.id]??={};(a.ink??=[]).push([]);point(e);
 };
 pad.onpointermove=e=>{if(e.pointerId===pointer)point(e)};
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===pointer){pointer=null;save();syncButton()}};
}
function exercise(q,a,off){
 let html='';
 const selected=a.v?' <span class="blank">'+esc(a.v)+'</span> ':' <span class="blank"></span> ';
 if(q.part==='فهم المقروء')html+=passage(q,a,off);
 if(q.kind==='pull')return '<h2 class="question">اضغط على '+(plain(q.prompt)==='فعل'?'فِعْل في النَّصّ':plain(q.prompt).startsWith('كلمة')?q.prompt:'كلمة فيها '+q.prompt)+'.</h2><div class="selection" id="extract">'+(a.v?'<small>اختيارك</small> '+esc(a.v):'<small>اختر من النَّصّ مباشرةً</small>')+'</div>'+passage(q,a,off);
 if(q.kind==='split'){
  html+='<h2 class="question">حَلِّلْ كَلِمَةَ «'+q.prompt+'» إِلَى مَقَاطِعَ.</h2><p class="small">اضغط بين الحروف للفصل، واضغط مرة أخرى للوصل.</p>';
  html+='<div class="segments">'+letters(q).map((c,i)=>{
   const cut=!!a.cuts?.includes(i);
   return (i?btn('cut:'+i,cut?'|':'+','cut '+(cut?'on':''),'aria-label="فاصل قبل الحرف '+ar(i+1)+'" aria-pressed="'+cut+'" '+off):'')+'<span class="part">'+c+'</span>';
  }).join('')+'</div><div class="line center">'+splitView(q,a).join('   /   ')+'</div>';
  return html+(q.rewrite?input(a,off,'أعد كتابة الكلمة كاملة'):'');
 }
 html+='<h2 class="question">'+esc(q.prompt).replace('___',q.kind==='text'?'<span class="blank"></span>':selected)+'</h2>';
 switch(q.kind){
 case 'pick':case 'multi':return html+choices(q,a,off);
 case 'order':case 'arrange':return html+buildOrder(q,a,off);
 case 'copy':case 'dict':return html+inkPanel(q,a,off);
 case 'text':return html+input(a,off);
 case 'tanween':return html+'<div class="selection center">'+(a.v||q.word)+'</div><p class="small">اختر حركة التنوين. جرّب تغييره قبل الاعتماد.</p><div class="chips">'+run.options[q.id].map((s,j)=>btn('pick:'+j,['ـٌ','ـٍ','ـً'][q.forms.indexOf(s)],'chip','aria-pressed="'+(a.v===s)+'" aria-label="'+['ضمتان','كسرتان','فتحتان'][q.forms.indexOf(s)]+'" '+off)).join('')+'</div>';
 }
 return html;
}
function solution(q){
 switch(q.kind){
  case 'pull':return 'مثال صحيح من النَّصّ: '+paper.passage.split(/\s+/).find(w=>plain(w)===q.answer)?.replace(/[،:؛.«»]/g,'');
  case 'order':return q.answer.map((s,j)=>ar(j+1)+' · '+s).join('\n');
  case 'arrange':return q.answer.join(' ');
  case 'multi':return q.answer.join('، ');
  case 'split':return q.answer.join(' / ')+' ← '+q.prompt;
  default:return q.answer;
 }
}
function feedback(q,a){
 const n=score(run,q.id),wrote=q.kind==='copy'||q.kind==='dict';
 if(n===null)return '<div class="feedback wait" id="feedback"><strong>بانتظار تقييم وليّ الأمر</strong>'+
 (run.done?btn('mark','قيّم الكتابة من '+ar(q.pts),'light'):'يتم التقييم بعد التسليم.')+'</div>';
 const right=n===q.pts;
 const text=!run.locks[q.id]?'سؤال متروك':right?'إجابة صحيحة':n?'إجابة صحيحة جزئيًا':'راجع إجابتك';
 const example=a.custom?'':solution(q);
 return '<div class="feedback '+(right?'':'no')+'" id="feedback" role="status"><strong>'+text+' · '+amount(n,q.pts)+'</strong>'+
 (!right&&example?'<p>'+esc(example)+'</p>':'')+(q.note?'<small>'+q.note+'</small>':'')+
 (wrote&&run.marks[q.id]!=null?btn('mark','تعديل تقييم وليّ الأمر','light'):'')+'</div>';
}
function syncButton(){
 const b=$('#confirm');if(b)b.disabled=!ready(current(),getA(current()));
}
function question(reset=true){
 const q=current(),a=getA(q),off=locked(q)?'disabled':'',num=run.at+1,len=run.ids.length;
 const reveal=run.done||run.mode==='train'&&off;
 const flag=run.flags[q.id],cnt=count(run);
 const label=run.done?'المراجعة':redo?'إعادة الأخطاء':run.mode==='train'?'تدريب':'اختبار';
 const main=off?btn('next',num===len?(run.done?'النتيجة':'تسليم النموذج'):'التالي ←','primary'):btn('confirm',run.mode==='train'?'تحقّق من إجابتي':num===len?'اعتمد الإجابة':'اعتمد وتابع ←','primary','id="confirm"');
 paint(run.done?'review':'question','<section class="roundHead"><div class="spread"><h2 class="paperName">'+paper.title+'</h2><small>'+label+' · '+amount(num,len)+'</small></div>'+
 bar(cnt,len)+'<div class="spread"><div class="row">'+btn('map','الخريطة','light')+(run.done?'':btn('flag',flag?'مُعلَّم ✓':'علِّم للمراجعة',flag?'amber':'light','aria-pressed="'+!!flag+'"'))+'</div><small>'+ar(cnt)+' مُعتمدة</small></div></section>'+
 '<article class="panel"><div class="spread"><span class="dot">'+q.part+'</span><small>ص '+ar(q.page)+' • '+ar(q.pts)+(q.pts===2?' درجتان':' درجة')+'</small></div>'+
 '<div id="task">'+exercise(q,a,off)+'</div>'+(reveal?feedback(q,a):off?'<div class="feedback wait">اعتمدت إجابتك. يظهر التصحيح بعد التسليم.</div>':'')+'</article>'+
 '<nav class="nav">'+btn('prev','→ السابق','outline',num===1?'disabled':'')+main+(!off&&num<len?btn('next','تخطَّ','soft'):'')+'</nav>'+
 '<div class="center">'+(run.done?btn('result','العودة إلى النتيجة','end'):btn('finish',redo?'إنهاء المراجعة':'إنهاء النموذج','end'))+'</div>',reset);
 initPad(q);syncButton();
 const t=$('#typed');
 if(t&&!off)t.oninput=()=>{const a=run.answers[q.id]??={};a.v=t.value;save();syncButton()};
 const p=$('#passage');if(p)p.ontoggle=()=>{if(p.isConnected){run.showPassage=p.open;save()}};
}
function move(pos){if(pos>=0&&pos<run.ids.length){run.at=pos;save();question()}}
function map(){
 const groups=new Map();
 run.ids.forEach((id,j)=>{
   const q=paper.qs[id],label='ص '+ar(q.page)+' · '+q.part;
   if(!groups.has(label))groups.set(label,[]);
   const show=run.done||run.mode==='train'&&run.locks[id];
   const value=show?score(run,id):0;
   const state=show?(value==null?'pending':value===q.pts?'right':'wrong'):run.locks[id]?'saved':'';
   const cls='tile '+state+(run.flags[id]?' marked':'')+(run.at===j?' current':'');
   groups.get(label).push(btn('jump:'+j,ar(j+1),cls));
 });
 modal('خريطة الأسئلة','<p class="small">'+(run.done||run.mode==='train'?'الأخضر صحيح، والبرتقالي للمراجعة.':'الأزرق إجابة معتمدة، والرمادي لم يُعتمد بعد.')+' العلامة الذهبية لسؤال علّمته.</p>'+[...groups].map(([name,tiles])=>'<h3>'+name+'</h3><div class="map">'+tiles.join('')+'</div>').join('')+(!run.done?btn('finish','تسليم الإجابات','primary full'):''));
 const active=dlg.querySelector('.current');if(active&&active.offsetTop>dlg.clientHeight-60)dlg.scrollTop=active.offsetTop-150;
}
function finish(){
 const left=run.ids.length-count(run),first=run.ids.findIndex(i=>!run.locks[i]);
 modal('تسليم '+(redo?'المراجعة':'النموذج')+'؟','<p>اعتمدت '+ar(count(run))+' من '+ar(run.ids.length)+' إجابة.</p>'+
 (left?'<p class="feedback wait">باقي '+ar(left)+' بلا اعتماد. الإجابات غير المعتمدة لن تُحتسب عند التسليم.</p>'+btn('jump:'+first,'ارجع لأول سؤال متروك','primary full'):'')+
 btn('map','مراجعة الخريطة','light full')+btn('submit','سلّم الآن',left?'soft full':'primary full'));
}
function best(){
 const m=metrics(run);
 if(!redo&&run.done&&!m.pending.length)db.best[index]=Math.max(db.best[index]||0,m.earned);
 save();
}
function result(){
 const m=metrics(run),max=total(run);
 const pending=m.pending.length;
 const items=run.ids.map((id,j)=>{
  const q=paper.qs[id],scoreValue=score(run,id);
  const title=scoreValue==null?'بانتظار التقييم':!run.locks[id]?'متروك':scoreValue!==q.pts?'راجع الإجابة':run.flags[id]?'مُعلَّم':'';
  return title?btn('jump:'+j,'<span>'+ar(j+1)+' · '+q.part+' <small>ص '+ar(q.page)+'</small></span><b>'+title+' ←</b>','summary'):'';
 }).join('');
 const next=papers.findIndex((p,n)=>n>index&&!db.runs[n]?.done);
 const nextOpen=next>=0?next:papers.findIndex((p,n)=>!db.runs[n]?.done);
 const r=db.redos[index];
 paint('result','<section class="panel center"><span class="dot">'+(redo?'إعادة الأخطاء':'نتيجة النموذج '+ar(index+1))+'</span><h1>'+paper.title+'</h1>'+
 '<div class="resultNum">'+amount(m.earned,max-m.waiting)+'</div>'+
 (pending?'<p>هذه درجة الفقرات المصحّحة. بقي '+ar(m.waiting)+' درجات لتقييم وليّ الأمر.</p>'+btn('jump:'+run.ids.indexOf(m.pending[0]),'تقييم الكتابة','amber full'):'<p class="subtle">'+(m.earned===max?'أحسنت يا عبود، كلّ الإجابات صحيحة!':'انتهيت يا عبود. راجع الأسئلة التي تحتاج إلى تدريب.')+'</p>')+
 '<div class="stats"><div><b>'+ar(m.correct)+'</b>صحيحة</div><div><b>'+ar(m.wrong.length-m.blank)+'</b>للمراجعة</div><div><b>'+ar(m.blank)+'</b>متروكة</div></div>'+
 (m.wrong.length?btn('retry',(!redo&&r&&!r.done?'أكمل إعادة الأخطاء':'أعد الأخطاء والمتروك')+' ←','primary full'):'')+
 btn('map','راجع كل الإجابات','soft full')+
 (redo?btn('original','نتيجة النموذج الأصلية','light full'):
  (nextOpen>=0?btn('open:'+nextOpen,'تابع إلى النموذج '+ar(nextOpen+1)+' ←','primary full'):btn('overall','سجلّ النتائج','primary full'))+
  (r?.done?btn('lastredo','نتيجة آخر مراجعة','light full'):'')+btn('reset','محاولة جديدة','light full'))+'</section>'+
 (items?'<section class="panel"><h2>أسئلة للمراجعة</h2>'+items+'</section>':''));
}
function parentScore(){
 const q=current(),a=getA(q);
 modal('تقييم وليّ الأمر',(a.custom?'':('<div class="line">'+q.answer+'</div>'))+'<p>راجع كتابة عبود ثم حدّد الدرجة من '+ar(q.pts)+'.</p>'+
 '<div class="map">'+Array.from({length:q.pts+1},(_,i)=>btn('award:'+i,ar(i),'tile '+(run.marks[q.id]===i?'saved':''))).join('')+'</div>');
}
function commit(){
 const q=current();if(locked(q)||!ready(q,getA(q)))return;
 run.locks[q.id]=true;save();
 if(run.mode==='train'){
  question(false);$('#feedback')?.scrollIntoView({block:'nearest',behavior:'smooth'});
 }else if(run.at+1===run.ids.length){question();finish()}else move(run.at+1);
}
function goHome(){if(history.state?.inside)history.back();else home()}
topBtn.onclick=()=>{if(screen==='home')location.href='../';else if(screen==='review')result();else goHome()};
function handle(action){
 const [op,val]=action.split(':'),n=Number(val);
 if(op==='close')return dlg.close();
 if(op==='overall')return overview();
 if(op==='open')return openPaper(n);
 if(op==='mode'){
  db.mode=val;const checked=$('#mix').checked;setup(+dlg.dataset.for);$('#mix').checked=checked;return;
 }
 if(op==='begin')return use(fresh(n,papers[n].qs.map(q=>q.id),false,$('#mix').checked));
 if(!run)return;
 const q=current();
 switch(op){
  case 'map':return map();
  case 'jump':return move(n);
  case 'prev':return move(run.at-1);
  case 'next':return run.at+1<run.ids.length?move(run.at+1):run.done?result():finish();
  case 'flag':run.flags[q.id]=!run.flags[q.id];save();return question(false);
  case 'confirm':return commit();
  case 'finish':return finish();
  case 'submit':run.done=true;best();return result();
  case 'result':return result();
  case 'reset':return setup(index);
  case 'original':return use(db.runs[index]);
  case 'lastredo':return use(db.redos[index]);
  case 'retry':{
    if(!redo&&db.redos[index]&&!db.redos[index].done)return use(db.redos[index]);
    return use(fresh(index,metrics(run).wrong,true,true));
  }
  case 'mark':return parentScore();
  case 'award':run.marks[q.id]=n;best();return result();
 }
 if(locked(q))return;
 const a=run.answers[q.id]??={};
 function toggle(arr,v){const j=arr.indexOf(v);if(j<0)arr.push(v);else arr.splice(j,1)}
 switch(op){
 case 'word':{
   const words=[...document.querySelectorAll('.word')];a.pos=n;a.v=words[n].textContent;
   words.forEach((b,j)=>b.setAttribute('aria-pressed',j===n?'true':'false'));
   $('#extract').innerHTML='<small>اختيارك</small> '+esc(a.v);save();syncButton();return;
 }
 case 'pick':{
   const value=run.options[q.id][n];
   if(q.kind==='multi')toggle(a.values??=[],value);else a.v=value;
   break;
 }
 case 'part':toggle(a.seq??=[],n);break;
 case 'cut':toggle(a.cuts??=[],n);break;
 case 'parent':return modal('لوليّ الأمر فقط','<p>هذه جملة مقترحة لأن ورقة الإملاء فارغة. أغلِق النافذة قبل أن يبدأ عبود الكتابة.</p><div class="line">'+q.answer+'</div>'+btn('dict:provided','سأُملي هذه الجملة','primary full')+btn('dict:custom','سأُملي نصًّا آخر وأقيّمه بنفسي','light full'));
 case 'dict':a.custom=val==='custom';break;
 case 'method':a.method=val;break;
 case 'undo':a.ink?.pop();break;
 case 'erase':return modal('مسح اللوحة؟','<p>سيُمسح خطّ هذه الفقرة فقط.</p>'+btn('clear','امسح','primary full'));
 case 'clear':a.ink=[];break;
 default:return;
 }
 save();question(false);
}
document.addEventListener('click',e=>{const b=e.target.closest('button[data-cmd]');if(b&&!b.disabled)handle(b.dataset.cmd)});
window.addEventListener('popstate',e=>{if(e.state?.inside&&run){if(run.done)result();else question()}else home()});
window.addEventListener('pagehide',save);
history.replaceState({inside:false},'');
home();
