'use strict';
(() => {
const {bank, ids, topics, groups, paragraph, photos} = Garden;
const $ = selector => document.querySelector(selector);
const app = $('#app'), sheet = $('#sheet');
const ar = v => String(v).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const escape = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths = {
  back:'M4 12h16m-7-7 7 7-7 7', next:'M20 12H4m7-7-7 7 7 7', left:'m15 6-6 6 6 6',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  history:'M3 4v5h5M3 9a9.3 9.3 0 1 1 1 9M12 7v6l4 2',
  close:'m6 6 12 12M6 18 18 6', check:'m4 12 5 5L20 6',
  mark:'M6 21V5q0-2 2-2h8q2 0 2 2v16l-6-4z',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  zoom:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0zm-2 6 6 6M6.5 10h7M10 6.5v7',
  flip:'M3 10a9 9 0 0 1 15-5l3 3m-6 0h6V2M21 14A9 9 0 0 1 6 19l-3-3m0 6v-6h6',
  leaf:'M20 3C20 9 24 19 13 20c-7 .5-10-6-7-10 3-4 8-2 14-7zM3 22l11-10',
  picture:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2zM4 17l6-6 4 4 2-2 5 5M16 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  eye:'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  undo:'M3 5v6h6M4 11q4-8 12-5t3 13',
  lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  pencil:'m4 15 12-12q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM14 5l5 5'
};
const icon = name => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[name]+'"/></svg>';
const sticker = i => '<i aria-hidden="true" class="sticker" style="background-position:'+(i%3*50)+'% '+Math.floor(i/3)*50+'%"></i>';
const button = (name,label,css='',attr='') => '<button class="'+css+'" data-action="'+name+'" '+attr+'>'+label+'</button>';
const textEN = (s,css='') => '<bdi class="'+css+'" dir="ltr" lang="en">'+escape(s)+'</bdi>';
const count = o => Object.keys(o).length;
const bar = (n,total) => '<span class="bar"><i style="width:'+Math.round(100*n/total)+'%"></i></span>';
const labelCount = n => ar(n)+(n===1?' سؤال':n===2?' سؤالان':n<=10?' أسئلة':' سؤالًا');
const key = 'sakinah.english-garden.grade4.1';
const fresh = () => ({runs:{}, history:[], progress:{},album:0});
let state, storageOK=true;
try {state=JSON.parse(localStorage.getItem(key))||fresh()} catch {state=fresh();storageOK=false}
function save(){
  try{localStorage.setItem(key,JSON.stringify(state))}
  catch{storageOK=false;notify('تعذّر الحفظ على هذا الجهاز. تابعي في هذه الصفحة.')}
}
let toast;
function notify(message) {
  const el=$('#notice');
  el.textContent=message;el.hidden=false;
  clearTimeout(toast);toast=setTimeout(()=>el.hidden=true,2900);
}
function openSheet(title,content,cls=''){
  sheet.className=cls;
  sheet.innerHTML='<div class="dialogHeader"><h2 id="sheet-title">'+title+'</h2>'+button('dismiss',icon('close'),'round','aria-label="إغلاق"')+'</div>'+content;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop=0;
}
function paint(html,cls='',top=true){
  if(sheet.open) sheet.close();
  app.className=cls;
  app.innerHTML=html;
  if(top) window.scrollTo(0,0);
}
const wrongs = () => ids.filter(i=>state.progress[i]===false);
const learned = list => list.filter(i=>state.progress[i]===true).length;
const progress = run => count(run.answers);
const isLocked = (run,i) => Object.hasOwn(run.answers,i);
const correct = (run,i) => run.answers[i]===bank[i].answer;
const groupFor = k => k==='fix'?wrongs(): k.endsWith('all') ? ids : groups[+k.slice(1)];
const isExam = k => k.startsWith('e');
const mode = k => isExam(k)?'اختبار':'تدريب';
const title = k => k==='fix'?'تدريب الأخطاء':mode(k)+(k.endsWith('all')?' شامل':' · '+topics[+k.slice(1)][0]);
const record = uid => state.history.find(h=>h.uid===uid);
const score = run=>run.list.filter(i=>correct(run,i)).length;
const date = t => new Date(t).toLocaleDateString('ar-EG',{day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});
const footer = () => '<footer><a href="../">'+icon('back')+' ركن سكينة</a><span>'+(storageOK?'تقدّمكِ محفوظ على هذا الجهاز':'الحفظ غير متاح على هذا الجهاز')+'</span></footer>';
function nav(home=false,other=''){
  return '<nav>'+(home?'<a class="back" href="../">'+icon('back')+' ركن سكينة</a>':'<a class="back" href="#home">'+icon('back')+' الحديقة</a>')+
    '<div class="links">'+(other||'<a href="#mistakes">'+icon('book')+' أخطائي'+(wrongs().length?'<small class="badge">'+ar(wrongs().length)+'</small>':'')+'</a><a href="#history">'+icon('history')+' نتائجي</a>')+'</div></nav>';
}
function actionCard(k) {
  const r=state.runs[k],exam=isExam(k);
  return button('start/'+k,sticker(exam?7:6)+'<span class="grow"><strong>'+(r?'واصلي '+(exam?'الاختبار':'التدريب'):title(k))+'</strong><small>'+
    (r?ar(progress(r))+' من '+ar(r.list.length)+' معتمدة':exam?'النتيجة بعد التسليم':'تصحيح وشرح فوري')+'</small></span>'+icon('left'),'mode '+(exam?'purple':'mint'));
}
function home(){
  const done=learned(ids);
  const cards=topics.map(([arTitle,enTitle],t)=>{
    const list=groups[t], active=state.runs['p'+t]||state.runs['e'+t], right=learned(list);
    return button('topic/'+t,sticker(t)+'<span class="grow"><strong>'+arTitle+'</strong>'+textEN(enTitle,'topicEN')+
      '<span class="topicProgress">'+(right?bar(right,list.length):'')+'<small>'+(active?'تابعي من حيث توقّفتِ':right?ar(right)+' من '+ar(list.length)+' صحيحة':labelCount(list.length))+'</small></span></span>'+icon('left'),'topic t'+t);
  }).join('');
  const sparks=Array.from({length:7},(_,i)=>'<i style="--x:'+([17,25,35,46,53,61,27][i])+'%;--y:'+[70,84,68,54,72,45,22][i]+'%;--delay:-'+(i*1.42)+'s"></i>').join('');
  paint(nav(true)+'<header class="hero"><div class="gardenArt" aria-hidden="true">'+sparks+'</div><section class="greeting"><div class="eyebrow">'+icon('leaf')+' سكينة <em>·</em> الصف الرابع</div><h1>حديقة الإنجليزي</h1><div class="serif" lang="en" dir="ltr">English Garden</div><div class="facts">٤ صفحات <em>·</em> ٦ أقسام <em>·</em> ٨٤ سؤالًا</div>'+
    (done||count(state.progress)?'<div class="mastery">'+bar(done,84)+'<small>'+ar(done)+' من ٨٤ صحيحة</small></div>':'')+'</section></header>'+
    '<div class="modes">'+actionCard('pall')+actionCard('eall')+'</div>'+
    '<div class="heading"><h2>تدرّبي حسب القسم</h2><a class="albumLink" href="#album">'+icon('picture')+' ألبوم الصور</a></div>'+
    '<section class="topics">'+cards+'</section>'+footer(),'home');
}
function topicSheet(t){
  const list=groups[t],right=learned(list),last=state.history.find(r=>r.k==='e'+t);
  openSheet(topics[t][0],'<div class="summary">'+sticker(t)+'<h3 lang="en" dir="ltr">'+topics[t][1]+'</h3><p>'+labelCount(list.length)+' · '+ar(right)+' صحيحة</p>'+
    (last?'<p>آخر اختبار '+ar(score(last))+' من '+ar(list.length)+'</p>':'')+'</div><div class="miniModes">'+actionCard('p'+t)+actionCard('e'+t)+'</div>');
}
function shuffle(items){
  const a=[...items];
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function sentence(q,tiles){
  return tiles.join(' ').replace(/ \?/g,'?')+(q.period&&tiles.length===q.options.length?'.':'');
}
function makeRun(k){
  const list=[...groupFor(k)];
  const order={},shared={};
  for(const id of list){
    const q=bank[id],same=['passage','wordbank','match','check'].includes(q.kind);
    if(q.kind==='check') order[id]=q.options;
    else if(same) order[id]=shared[q.kind]??=shuffle(q.options);
    else {
      const tiles=shuffle(q.options);
      if(q.kind==='order'&&sentence(q,tiles)===q.answer)tiles.reverse();
      order[id]=tiles;
    }
  }
  return {k,uid:Date.now().toString(36),list,order,at:0,answers:{},draft:{},flags:{}};
}
function go(path){
  if(location.hash==='#'+path) route();else location.hash=path;
}
function replace(path){
  history.replaceState(null,'','#'+path);
  route();
}
function start(k,confirmed=false){
  let r=state.runs[k];
  if(!r){
    if(!groupFor(k)?.length){notify('دفتر الأخطاء فارغ.');return}
    if(isExam(k)&&!confirmed){
      openSheet(title(k),'<div class="summary">'+sticker(7)+'<h3>'+labelCount(groupFor(k).length)+'</h3><p>راجعي اختياركِ قبل اعتماده. بعد الاعتماد تُقفل الإجابة، ويظهر التصحيح بعد التسليم. يمكنكِ التوقّف والعودة لإكمال الاختبار.</p></div>'+
        '<div class="actions">'+button('create/'+k,'ابدئي الاختبار '+icon('next'),'primary')+button('dismiss','لاحقًا','plain')+'</div>');
      return;
    }
    r=state.runs[k]=makeRun(k); save();
  }
  go('play/'+k+'/'+r.uid);
}
function picture(n,zoom=true){
  const ix=n-1,start=ix<9?0:ix<18?9:ix<30?18:30;
  const sheetKey=({0:'a',9:'b',18:'c',30:'d'})[start],cell=ix-start;
  const style='--file:url(art/'+sheetKey+'.webp);--rows:'+(start<18?3:4)+';--row:'+Math.floor(cell/3)+';--col:'+(cell%3);
  const art='<span aria-hidden="true" class="illustration" style="'+style+'"></span>'+
    (n===9?'<b class="percent">100%</b>':'')+
    (n===29?'<svg class="arrows" viewBox="0 0 100 100" aria-hidden="true"><path d="m24 38-13 15m1-7-1 7 7-1M76 38l13 15m-1-7 1 7-7-1"/></svg>':'');
  return zoom?button('zoom/'+n,art+icon('zoom'),'picture','aria-label="تكبير الصورة"'):'<div class="picture">'+art+'</div>';
}
function zoom(n){
  openSheet('الصورة',picture(n,false),'lightbox');
}

// Work with a draft until the student explicitly confirms her answer.
let active, review;
const position = () => review ? review.at : active.at;
const currentList = () => review ? review.list : active.list;
const current = () => currentList()[position()];
const selection = (r,i) => isLocked(r,i)?r.answers[i]:r.draft[i];
const canCheck = (q,v) => q.kind==='order'?v?.length===q.options.length:q.options.includes(v);
const reveal = () => review||!isExam(active.k);
function passage(q,v){
  return '<div class="passage">'+paragraph.map((part,j)=>{
    if(j===5) return part;
    const here=j===q.gap;
    const otherId=15+j;
    const w=here?v:(reveal()&&isLocked(active,otherId)?bank[otherId].answer:active.answers[otherId]);
    return part+'<span class="gap '+(here?'here':'')+'"><sup>'+(j+1)+'</sup> '+(w?escape(w):'_____')+'</span>';
  }).join('')+'</div>';
}
function reorder(q,locked,v){
  if(locked) return '<div class="formed">'+(v?escape(v):'—')+'</div>';
  const picked=v||[];
  return '<div class="build"><div class="formed">'+(picked.length?
    picked.map((tile,n)=>button('remove/'+n,escape(tile),'tile on','aria-label="Remove '+escape(tile)+'"')).join('')+
      (q.period&&canCheck(q,picked)?'.':''):'<span dir="rtl" lang="ar">اضغطي الكلمات بالترتيب</span>')+
    '</div><div class="buildbar">'+(picked.length?button('clear',icon('undo')+' من جديد','textButton','dir="rtl" lang="ar"'):'<span></span>')+'<span>'+picked.length+' / '+q.options.length+'</span></div>'+
    '<div class="tiles">'+active.order[q.id].map((word,j)=>button('pick/'+j,escape(word),'tile',picked.includes(word)?'disabled':'')).join('')+'</div></div>';
}
function options(q,locked,v){
  const compact=['spell','word','wordbank','passage','check'].includes(q.kind);
  const letters=q.kind==='spell',tf=q.kind==='check';
  const cols=compact?'flexChoices':'longChoices';
  return '<div class="answers '+cols+'">'+active.order[q.id].map((opt,j)=>{
    const selected=opt===v, show=locked&&reveal();
    const status=show&&opt===q.answer?'right':selected?(show?'wrong':'selected'):'';
    const visual=tf?icon(opt==='True'?'check':'close'):compact?'':'<span class="abc">'+String.fromCharCode(65+j)+'</span>';
    const end=status==='right'?'check':status==='wrong'?'close':selected&&!compact?'check':'';
    return button('pick/'+j,visual+'<span class="phrase">'+escape(opt)+'</span>'+(end&&!tf?icon(end):''),
      'choice '+status+(letters?' letter':''),'aria-pressed="'+selected+'" '+(locked?'disabled':''));
  }).join('')+'</div>';
}
function promptContent(q,locked,v){
  const p=q.prompt;
  const instruction=q.instruction||({
    choice:'Choose the correct answer.',passage:'Fill in the missing word ('+(q.gap+1)+').',order:'Rearrange the words to form a sentence.',
    spell:'Choose the missing letter.',check:'Does the sentence match the picture?',
    scene:p,match:p,word:p,wordbank:p
  })[q.kind];
  let main='';
  if(q.kind==='passage')main=passage(q,v);
  if(q.kind==='spell')main='<div class="spelling">'+p.replace('_','<span class="missing">'+(escape(v)||'&nbsp;')+'</span>')+'</div>';
  if(['choice','check'].includes(q.kind)) {
    const shown=escape(p).replace('___','<span class="blank">'+(escape(v)||'&nbsp;')+'</span>').replace('my mom.', 'my <u>mom</u>.');
    main=(q.example?'<blockquote>'+escape(q.example)+'</blockquote>':'')+'<h1 class="question">'+shown+'</h1>';
  }
  return '<div class="promptSide" lang="en" dir="ltr"><p class="instruction">'+escape(instruction)+'</p>'+main+
    (q.kind==='order'?reorder(q,locked,v):options(q,locked,v))+'</div>';
}
function solution(q){
  if(q.kind==='spell')return q.caption;
  if(q.kind==='check')return q.caption;
  if(q.prompt.includes('___'))return q.prompt.replace('___',q.answer);
  if(q.kind==='passage')return ['I usually sweep the floor.','Then, I feed the animals.','My brother takes out the trash.','My brother always clears the table after we eat.','I wash the dishes for my grandma.'][q.gap];
  return q.answer;
}
function explanation(q){
  if(!reveal())return '<div class="locked" role="status">'+icon('lock')+' اعتُمدت إجابتكِ. التصحيح بعد التسليم.</div>';
  const ok=correct(active,q.id);
  const skipped=!isLocked(active,q.id);
  const feedback=skipped?'لم تعتمدي إجابة':ok?'إجابة صحيحة':'راجعي الإجابة';
  const answer=ok?textEN(solution(q)):'<span class="solution">الصواب '+textEN(solution(q))+'</span>';
  return '<div class="feedback '+(ok?'good':'bad')+'" role="status"><div class="line"><strong>'+icon(ok?'check':skipped?'book':'close')+feedback+'</strong>'+
    answer+'</div><p>'+escape(q.why).replace(/[A-Za-z0-9][A-Za-z0-9%’]*(?: [A-Za-z0-9%’]+)*/g,'<bdi dir="ltr">$&</bdi>')+'</p></div>';
}
function question(top=true){
  const r=active, list=currentList(), i=current(), q=bank[i], at=position(), n=list.length;
  const locked=!!review||isLocked(r,i), v=selection(r,i), flagged=r.flags[i];
  const left=n-progress(r), exam=isExam(r.k);
  const badge=review?'مراجعة':mode(r.k);
  const head=review?'<a href="#result/'+r.uid+'">'+icon('history')+' النتيجة</a>':
    button('map',icon('grid')+' الخريطة','navButton')+button('finish',exam?'تسليم':'إنهاء','navButton');
  const tool=review?'':button('flag',icon('mark')+'<span>'+(flagged?'معلّم':'للمراجعة')+'</span>','flag '+(flagged?'flagged':''),'aria-pressed="'+!!flagged+'" aria-label="تعليم السؤال للمراجعة"');
  const available=canCheck(q,v);
  let primary='';
  if(review)primary=at===n-1?button('result','النتيجة '+icon('next'),'primary'):button('next','التالي '+icon('next'),'primary');
  else if(!locked)primary=button('approve',icon('check')+' اعتماد الإجابة','primary',available?'':'disabled');
  else if(!left)primary=button('finish',exam?'تسليم الاختبار':'عرض النتيجة','primary');
  else primary=button('next',(at===n-1?'أول سؤال متبقٍّ':'التالي')+' '+icon('next'),'primary');
  const next=(!locked&&!review&&left>1)?button('skip','تخطّي','skip'):'';
  const previous=button('prev',icon('back')+' السابق','plain previous',at===0?'disabled':'');
  const heading='<div class="quizHead">'+sticker(q.topic)+'<div class="grow"><strong>'+topics[q.topic][0]+'</strong>'+
    '<small>'+badge+' <em>·</em> الصفحة '+ar(q.page)+'</small></div>'+
    '<div class="position"><strong>'+ar(at+1)+' <span>من '+ar(n)+'</span></strong><small>'+(review?'مراجعة الحلول':ar(progress(r))+' معتمدة')+'</small></div>'+tool+'</div>';
  paint(nav(false,head)+'<article class="quiz t'+q.topic+'">'+heading+bar(review?at+1:progress(r),n)+
    '<div class="bodyQ type-'+q.kind+(q.pic?' illustrated':'')+'">'+(q.pic?picture(q.pic):'')+promptContent(q,locked,v)+'</div>'+
    (locked?explanation(q):'')+'<div class="controls">'+previous+next+primary+'</div></article>','play',top);
  if(locked&&!top){
    requestAnimationFrame(()=>{
      const focus=$('.controls');
      if(focus&&focus.getBoundingClientRect().bottom>innerHeight-6) focus.scrollIntoView({block:'end'});
    });
  }
}
function choose(action,j){
  const r=active,i=current(),q=bank[i];
  if(review||isLocked(r,i))return;
  if(action==='pick'){
    const word=r.order[i][j];
    if(!q.options.includes(word))return;
    if(q.kind==='order') {
      const seq=r.draft[i]??=[];
      if(!seq.includes(word))seq.push(word);
    }else r.draft[i]=word;
  }else if(action==='remove') r.draft[i]?.splice(j,1);
  else if(action==='clear')delete r.draft[i];
  save();question(false);
  if(action==='pick'&&canCheck(q,r.draft[i])) {
    const controls=$('.controls');
    if(controls.getBoundingClientRect().bottom>innerHeight)controls.scrollIntoView({block:'nearest'});
  }
}
function approve(){
  const r=active,i=current(),q=bank[i],v=r.draft[i];
  if(review||isLocked(r,i)||!canCheck(q,v))return;
  r.answers[i]=q.kind==='order'?sentence(q,v):v;
  delete r.draft[i];
  if(!isExam(r.k))state.progress[i]=correct(r,i);
  save();question(false);
}
function jump(j){
  if(j<0||j>=currentList().length)return;
  (review||active).at=j;
  if(!review)save();
  question();
}
function advance(){
  if(review){jump(position()+1);return}
  const {list,at}=active;
  for(let step=1;step<=list.length;step++){
    const j=(at+step)%list.length;
    if(!isLocked(active,list[j])){jump(j);return}
  }
  confirmFinish();
}
function mapSheet(){
  const r=active;
  const grid=topics.map(([t],i)=>{
    const section=r.list.map((id,j)=>{
      if(bank[id].topic!==i)return '';
      const locked=isLocked(r,id);
      const css=locked?isExam(r.k)?'saved':correct(r,id)?'right':'wrong':r.draft[id]?.length?'draft':'';
      const flag=!!r.flags[id];
      return button('jump/'+j,ar(j+1),'num '+css+(flag?' flagged':'')+(j===r.at?' current':''),
        'aria-label="السؤال '+ar(j+1)+(flag?' للمراجعة':'')+'"');
    }).join('');
    return section?'<h3>'+t+'</h3><div class="mapgrid">'+section+'</div>':'';
  }).join('');
  const missing=r.list.findIndex(id=>!isLocked(r,id));
  openSheet('خريطة الأسئلة','<div class="legend">'+ar(progress(r))+' من '+ar(r.list.length)+' معتمدة. '+
    (isExam(r.k)?'البنفسجي للمعتمد.':'الأخضر للصحيح والوردي للخطأ.')+' النقطة البرتقالية للمراجعة والإطار المتقطّع للمسودّة.</div>'+
    grid+'<div class="actions">'+(missing>=0?button('jump/'+missing,'أول سؤال متبقٍّ','plain'):'')+
    button('finish',isExam(r.k)?'تسليم الاختبار':'إنهاء التدريب','primary')+'</div>','map');
  const target=sheet.querySelector('.current');if(target)target.scrollIntoView({block:'nearest'});
}
function confirmFinish(){
  const r=active, left=r.list.length-progress(r),flags=count(r.flags);
  if(!left&&!isExam(r.k)&&!flags){finish();return}
  openSheet(isExam(r.k)?'تسليم الاختبار':'إنهاء التدريب','<p>'+(left?'عدد الأسئلة دون إجابة معتمدة '+ar(left)+'. ستُحسب ضمن الأخطاء حتى لو اخترتِ الإجابة دون اعتمادها.':'اعتمدتِ جميع الإجابات.')+
    (flags?' عدد الأسئلة المعلّمة للمراجعة '+ar(flags)+'.':'')+'</p><div class="actions">'+button('map','راجعي الأسئلة','plain')+
    button('submit',isExam(r.k)?'تأكيد التسليم':'تأكيد الإنهاء','primary')+'</div>');
}
function finish(){
  const r=active;
  if(review||state.runs[r.k]!==r)return;
  for(const id of r.list)if(isExam(r.k)||!isLocked(r,id))state.progress[id]=correct(r,id);
  r.ended=Date.now();
  r.draft={};
  delete state.runs[r.k];
  state.history.unshift(r);
  state.history=state.history.slice(0,30);
  save();replace('result/'+r.uid);
}

function results(r){
  const points=score(r), total=r.list.length, percent=Math.round(points/total*100);
  const missed=total-points, left=total-progress(r);
  const rows=groups.map((group,t)=>{
    const list=r.list.filter(id=>group.includes(id));
    if(!list.length)return '';
    const n=list.filter(id=>correct(r,id)).length;
    return button('review/'+t,sticker(t)+'<strong>'+topics[t][0]+'</strong>'+bar(n,list.length)+
      '<span>'+ar(n)+' من '+ar(list.length)+'</span>'+icon('left'),'resultRow t'+t);
  }).join('');
  const repeat=r.k==='fix'? (wrongs().length?button('start/fix','تدريب الأخطاء','plain'):''):
    button('start/'+r.k,icon('flip')+(state.runs[r.k]?'واصلي المحاولة':'محاولة جديدة'),'plain');
  const filtered=missed?button('review/wrong','راجعي الأخطاء ('+ar(missed)+')','primary'):'';
  paint(nav()+'<section class="paper result"><div class="summary">'+sticker(8)+'<p>'+title(r.k)+'</p><h1>'+
    (points===total?'أحسنتِ يا سكينة!':percent>=75?'عمل جميل يا سكينة!':'نراجعها معًا يا سكينة')+'</h1>'+
    '<div class="grade">'+ar(points)+' من '+ar(total)+' <b>'+ar(percent)+'٪</b></div>'+
    '<p>'+ar(points)+' صحيحة <em>·</em> '+ar(missed-left)+' خاطئة <em>·</em> '+ar(left)+' دون إجابة</p></div>'+
    '<div class="actions">'+filtered+button('review/all','كل الإجابات',missed?'plain':'primary')+'</div>'+
    '<div class="breakdown">'+rows+'</div><div class="actions">'+repeat+
    (count(r.flags)?button('review/flag','الأسئلة المعلّمة','plain'):'')+
    (wrongs().length&&r.k!=='fix'?'<a class="primary" href="#mistakes">'+icon('book')+' دفتر أخطائي</a>':'')+
    '</div></section>'+footer(),'narrow');
}
function historyPage(){
  const past=state.history.map(r=>'<a href="#result/'+r.uid+'" class="activity">'+sticker(isExam(r.k)?7:6)+
    '<span class="grow"><strong>'+title(r.k)+'</strong><small>'+date(r.ended)+'</small></span><b>'+ar(score(r))+' من '+ar(r.list.length)+'</b>'+icon('left')+'</a>');
  const open=Object.values(state.runs).reverse().map(r=>button('start/'+r.k,sticker(isExam(r.k)?7:6)+'<span class="grow"><strong>'+
    title(r.k)+'</strong><small>'+ar(progress(r))+' من '+ar(r.list.length)+' معتمدة</small></span>واصلي '+icon('left'),'activity'));
  paint(nav()+'<section class="paper"><h1>نتائجي</h1>'+(open.length?'<h3>محاولات لم تكتمل</h3>'+open.join(''):'')+
    (past.length?'<h3>المحاولات المكتملة</h3>'+past.join(''):'<p>ستظهر نتيجتكِ هنا بعد إنهاء التدريب أو تسليم الاختبار.</p>')+'</section>'+footer(),'narrow');
}
function mistakes(){
  const list=wrongs(),pending=state.runs.fix;
  const items=list.map(id=>{
    const q=bank[id];
    let prompt=q.kind==='order'?q.options.join(' / '):q.prompt;
    if(q.kind==='passage')prompt=paragraph[q.gap].trim()+' ___ '+paragraph[q.gap+1].split('.')[0].trim()+'.';
    return '<details><summary>'+(q.pic?picture(q.pic,false):sticker(q.topic))+'<span class="grow"><small>'+topics[q.topic][0]+' · صفحة '+ar(q.page)+
      '</small>'+textEN(prompt)+'</span>'+icon('left')+'</summary>'+textEN(solution(q),'fixWord')+'<p>'+escape(q.why)+'</p></details>';
  });
  paint(nav()+'<section class="paper"><h1>دفتر أخطائي</h1><p>'+(list.length?'افتحي السؤال لمراجعة الحل. إذا أجبتِ عنه بشكل صحيح في التدريب يخرج من الدفتر، وتبقى نتيجتكِ السابقة محفوظة.':'دفتركِ خالٍ من الأخطاء الآن.')+
    '</p>'+(pending||list.length?button('start/fix',icon('pencil')+(pending?'واصلي تدريب الأخطاء':'تدرّبي على الأخطاء · '+ar(list.length)),'primary'):'')+
    '<div class="notes">'+items.join('')+'</div></section>'+footer(),'narrow');
}
let face=false;
function album(){
  const i=state.album,q=bank[photos[i]];
  const caption=q.caption||q.answer;
  const strip=photos.map((id,j)=>button('card/'+j,picture(bank[id].pic,false),j===i?'chosen':'','aria-label="بطاقة '+ar(j+1)+'"')).join('');
  const content=face?'<div class="answerCard">'+textEN(caption)+'<p>'+escape(q.why)+'</p></div>':picture(q.pic,false);
  paint(nav()+'<section class="paper album"><div class="heading"><h1>ألبوم الصور</h1><span>'+ar(i+1)+' من '+ar(photos.length)+'</span></div>'+
    '<div class="film">'+strip+'</div>'+button('flip',content+'<span class="flipHint">'+icon('flip')+(face?'العودة إلى الصورة':'اقلبي البطاقة للحل')+'</span>',
    'flash'+(face?' turned':''))+'<div class="actions">'+button('card/'+(i-1),icon('back')+' السابق','plain',i===0?'disabled':'')+
    button('card/'+((i+1)%photos.length),(i+1===photos.length?'من البداية':'التالي')+icon('next'),'primary')+'</div></section>'+footer(),'narrow');
  $('.film .chosen')?.scrollIntoView({block:'nearest',inline:'center'});
}
function route(){
  const [page,k,uid,filter]=location.hash.slice(1).split('/');
  active=null;review=null;
  if(page==='play'&&state.runs[k]?.uid===uid&&uid){
    active=state.runs[k]; question();
  }else if(page==='result'&&record(k)){
    active=record(k);
    if(uid==='review'){
      const list=active.list.filter(id=>filter==='all'||(filter==='wrong'&&!correct(active,id))||
        (filter==='flag'&&active.flags[id])||bank[id].topic===Number(filter));
      if(list.length){review={at:0,list};question();return}
    }
    results(active);
  }else if(page==='mistakes')mistakes();
  else if(page==='history')historyPage();
  else if(page==='album'){face=false;album()}
  else home();
}
function act(action){
  const [name,param]=action.split('/');
  switch(name){
    case 'dismiss': sheet.close(); break;
    case 'topic': topicSheet(+param);break;
    case 'start': case 'create': start(param,name==='create');break;
    case 'card':
      state.album=+param;face=false;save();album();break;
    case 'flip':
      face=!face;album();break;
    case 'zoom': zoom(+param);break;
    case 'pick':case 'remove':case 'clear': choose(name,+param);break;
    case 'approve': approve();break;
    case 'flag':{
      const id=current();
      if(active.flags[id])delete active.flags[id];else active.flags[id]=true;
      save();question(false);break;
    }
    case 'map':mapSheet();break;
    case 'finish':confirmFinish();break;
    case 'submit':finish();break;
    case 'prev':jump(position()-1);break;
    case 'jump':jump(+param);break;
    case 'skip':case 'next':advance();break;
    case 'review':go('result/'+active.uid+'/review/'+param);break;
    case 'result':go('result/'+active.uid);break;
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-action]');
  if(!b||b.disabled)return;
  act(b.dataset.action);
});
sheet.addEventListener('click',e=>{
  if(e.target!==sheet)return;
  const r=sheet.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close();
});
function reload(){
  try{const data=localStorage.getItem(key);if(data)state=JSON.parse(data)}catch{}
  route();
}
window.addEventListener('hashchange',route);
window.addEventListener('pageshow',e=>{if(e.persisted)reload()});
window.addEventListener('storage',e=>{if(e.key===key)reload()});
route();
if('serviceWorker' in navigator&&location.pathname.startsWith('/kids-learning/')){
  navigator.serviceWorker.register('../../sw.js',{scope:'../../'}).catch(()=>{});
}
for(const name of ['a','b','c','d']){
  const img=new Image();img.fetchPriority='low';img.src='art/'+name+'.webp';
}
})();
