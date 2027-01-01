
'use strict'
const $=id=>document.getElementById(id)
const app=$('app'), modal=$('modal')
const ar=x=>String(x).replace(/\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[+c])
const esc=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')
const fmt=x=>esc(x).replace(/\*([^*]+)\*/g,'<em>$1</em>')
const norm=x=>String(x).normalize('NFC').replace(/[\u064B-\u0652\u0670\u0640\u200c-\u200f.,،؟!]/g,'').trim().replace(/\s+/g,' ')
const size=x=>Object.keys(x).length
const iconPaths={
 person:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1',
 home:'M3 11 12 3 21 11V21H15V14H9V21H3Z',
 book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 pen:'M4 16L16 4Q18 2 20 4T20 8L8 20L3 21Z M14 6L18 10 M13 21H21',
 chart:'M4 3V20H21M9 15V10M14 15V5M19 15V8',
 note:'M6 3H18Q20 3 20 5V19Q20 21 18 21H6Q4 21 4 19V5Q4 3 6 3M8 3V21M12 9H16M12 13H15M2 8H5M2 16H5',
 leaf:'M12 22V13Q2 13 3 4Q12 4 12 13M12 18Q12 7 22 8Q22 18 12 18',
 play:'M6 4L20 12 6 20Z',
 grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 flag:'M5 22V3Q9 1 13 3T21 3V14Q17 16 13 14T5 14',
 tick:'M4 12L10 18 21 6',
 x:'M6 6L18 18 M18 6L6 18',
 reset:'M3 10A9 9 0 1 1 4.5 17M3 4V10H9',
 map:'M3 6 9 3 15 6 21 3V18L15 21 9 18 3 21ZM9 3V18M15 6V21'
}
const I=n=>`<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${iconPaths[n]}"/></svg>`
const art=(i,w='')=>`<span class="art" aria-hidden="true" style="--x:${i%4*100/3}%;--y:${Math.floor(i/4)*50}%;${w?'width:'+w+'px':''}"></span>`
const B=(text,act,cls='',other='')=>`<button type="button" class="btn ${cls}" onclick="${act}" ${other}>${text}</button>`
const A=(title,url,cls='btn')=>`<a class="${cls}" href="${url}">${title}</a>`
const bar=(a,b)=>`<span class="bar" role="progressbar" aria-label="التقدّم" aria-valuenow="${a}" aria-valuemin="0" aria-valuemax="${b}"><i style="width:${100*a/b}%"></i></span>`
const colors=['blush','aqua','lilac','honey']
const tests=['فراشة الورد','فراشة النّدى','فراشة البنفسج']
const key='sakinah.lughati.garden.v1'
const S={runs:{},history:[],wrong:{},solved:{},read:{},drafts:{},last:'',ink:{},tab:0}
let storageOK=true, toastId,route='',r=null,earned=false
try{Object.assign(S,JSON.parse(localStorage.getItem(key)||'{}'))}catch{storageOK=false}
function toast(t){$('toast').textContent=t;clearTimeout(toastId);toastId=setTimeout(()=>$('toast').textContent='',2900)}
function save(){try{localStorage.setItem(key,JSON.stringify(S));storageOK=true}catch{storageOK=false;toast('تعذّر الحفظ في هذا المتصفّح. اتركي الصفحة مفتوحة.')}}
function showDialog(t,body){
 modal.innerHTML=`<div class="cap"><h2 id="modalTitle">${t}</h2>${B(I('x'),'modal.close()','x','aria-label="إغلاق"')}</div>${body}`
 modal.showModal()
}
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left||e.target===modal&&e.clientX>modal.getBoundingClientRect().right)modal.close()}
function render(content,thin=true,top=true){
 app.className=thin?'thin':''
 app.innerHTML=content
 if(top){window.scrollTo(0,0);const h=app.querySelector('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
}
function go(to=''){if(route===to)view();else location.hash=to}
window.addEventListener('hashchange',view)
function head(home=false){
 return `<nav>${home?A(I('person')+'ركن سكينة','../','btn back'):A(I('home')+'الحديقة','#','btn back')}<div class="tools">${A(I('note')+'أخطائي'+(size(S.wrong)?`<span class="badge">${ar(size(S.wrong))}</span>`:''),'#errors','btn')}${A(I('chart')+'نتائجي','#results','btn')}</div></nav>`
}
const intro=(t,p,i,c=2)=>`<div class="intro ${colors[c]}">${art(i)}<div><h1>${t}</h1><p>${p}</p></div></div>`
const cap=(t,trailing='')=>`<div class="cap"><h2>${t}</h2>${trailing}</div>`
const small=t=>`<small>${t}</small>`
function live(k){return S.runs[k]&&!S.runs[k].end}
function nameOf(k){
 let i=+k.slice(1)
 return ({t:tests[i],p:lessons[i]?.[0],w:sheets[i],e:sheets[i],s:stories[i]?.[0]})[k[0]]||({quick:'جولة سريعة',mistakes:'مراجعة الأخطاء',retry:'إعادة التدريب'})[k]||'تدريب'
}
const mode=k=>['t','e'].includes(k[0])?'اختبار':'تدريب'
const collected=()=>Math.floor(size(S.solved)/5)
const tally=x=>x.ids.filter(id=>x.answers[id]?.ok).length
const tried=x=>size(x.answers)
function info(k,alt){
 const x=S.runs[k]
 if(live(k))return 'كمّلي · '+ar(tried(x))+' من '+ar(x.ids.length)
 if(x?.end)return 'آخر نتيجة · '+ar(tally(x))+' من '+ar(x.ids.length)
 return alt
}
function home(){
 const k=live(S.last)?S.last:Object.keys(S.runs).reverse().find(live)
 const sub=k?'وصلتِ إلى السؤال '+ar(S.runs[k].at+1)+' من '+ar(S.runs[k].ids.length)+' في «'+nameOf(k)+'».':'أهلًا يا سكينة! كلّ ٥ إجابات صحيحة عن أسئلة جديدة تمنحكِ فراشة.'
 const total=size(S.solved)
 const portals=[
  ['maps',5,'خرائط الدروس',size(S.read)?ar(size(S.read))+' من ١٣ درسًا':'١٣ درسًا تفاعليًّا'],
  ['sheets',9,'أوراق العمل','٤ مجموعات متنوّعة'],
  ['stories',4,'فهم المقروء','قصّتان و١٦ سؤالًا'],
  ['write',10,'دفتر الكتابة','خطّ النسخ والإملاء']
 ]
 render(head(true)+`<section class="hero"><div class="heroArt" role="img" aria-label="فتاة تكتب بريشة وردية في كتاب مضيء بين الأزهار"></div>
 <i class="spark" style="--x:33%;--y:24%;--d:-1s"></i><i class="spark" style="--x:12%;--y:69%;--d:-2s"></i><i class="spark" style="--x:41%;--y:57%;--d:0s"></i>
 <div class="heroCopy"><div class="label">${I('leaf')}لغتي الجميلة · رابع ابتدائي</div><h1>حديقة <span>الكلمات</span></h1><p>${sub}</p>
 ${B(I('play')+(k?'واصلي من هنا':'ابدئي بـ ٥ أسئلة'),`start('${k||'quick'}')`,'rose')}</div></section>`+
 cap('مغامراتي',A(art(collected()%3,29)+'فراشاتي '+ar(collected()),'#album','btn pink'))+
 `<div class="shelf">${portals.map(([url,i,title,desc],j)=>A(art(i)+`<span><strong>${title}</strong>${small(desc)}</span>`,'#'+url,'card '+colors[[1,3,2,0][j]])).join('')}</div>`+
 cap('تحدّيات الفراشات',small('٣٠ سؤالًا لكلّ تحدٍّ'))+`<div class="runs">${tests.map((t,i)=>`<button class="card ${colors[i]}" onclick="offer('t${i}')">${art(i)}<span><strong>${t}</strong>${small(info('t'+i,['كلمات وجمل','أفعال وأساليب','إملاء وتطبيق'][i]))}</span></button>`).join('')}</div>
 ${k&&k!=='quick'?`<div class="subnav">${B(I('play')+'جولة سريعة من ٥ أسئلة',"start('quick')",'pale')}</div>`:''}
 <footer>${storageOK?'يُحفظ تقدّمك في هذا المتصفّح على جهازك.':'تعذّر الحفظ في هذا المتصفّح.'}${total?' · '+ar(total)+' من '+ar(bank.length)+' بإجابة صحيحة':''}</footer>`,false)
}
const byTopic=i=>bank.filter(q=>q.l===i).map(q=>q.id)
const bySheet=i=>bank.filter(q=>q.sheet===i).map(q=>q.id)
function maps(){
 render(head()+intro('خرائط الدروس','اختاري درسًا لتراجعي القاعدة وتجرّبيها في جملة.',5,1)+lessons.map(([t,a],i)=>{
 let k='p'+i, ids=byTopic(i),n=ids.filter(id=>S.solved[id]).length
 return `<div class="card rowCard ${colors[i%4]}">${art(a,49)}<div class="grow"><h3>${t}</h3>${small((S.read[i]?'تمّت المراجعة · ':'')+(n?ar(n)+' من '+ar(ids.length)+' صحّ':ar(ids.length)+' سؤالًا'))}${n?bar(n,ids.length):''}</div><div class="tools">${A('راجعي','#map'+i,'btn mint')}${B(live(k)?'كمّلي':'تدرّبي',`start('${k}')`,'pale')}</div></div>`
 }).join(''))
}
function lesson(i,j=0){
 const [title,icon,subtitle,parts]=lessons[i], [label,ex,rule,tip]=parts[j]
 render(head()+intro(title,subtitle,icon,1)+`<section class="sheet map">
 <div class="root">${title}</div><div class="stem"></div>
 <div class="branch ${parts.length>4?'wide':''}" style="--n:${parts.length}">${parts.map(([t],n)=>`<button class="${colors[n%4]} ${j===n?'active':''}" aria-pressed="${j===n}" onclick="lesson(${i},${n})">${t}</button>`).join('')}</div>
 <div class="sample ${colors[j%4]}" aria-live="polite"><h2>${rule}</h2><div class="quote">${fmt(ex)}</div><p class="tip">${tip}</p></div>
 <div class="subnav">${j<parts.length-1?B('الفرع التالي',`lesson(${i},${j+1})`,'pale'):B(I('tick')+'أنهيتُ المراجعة',`readLesson(${i},false)`,'mint')}${B(I('pen')+(live('p'+i)?'واصلي التدريب':'تدرّبي على الدرس'),`readLesson(${i},true)`,'rose')}</div>
 </section><div class="subnav">${A(I('map')+'كلّ الدروس','#maps','btn back')}</div>`,true,j===0)
}
function readLesson(i,play){S.read[i]=1;save();if(play)start('p'+i);else go('maps')}
function worksheets(){
 render(head()+intro('أوراق العمل','في التدريب يظهر الشرح بعد كلّ إجابة. في الاختبار يظهر التصحيح بعد التسليم.',9,3)+`<div class="grid">${sheets.map((s,i)=>{
 const ids=bySheet(i),n=ids.filter(id=>S.solved[id]).length
 return `<article class="sheet"><div class="line">${small('الصفحات '+ranges[i])}${small(ar(ids.length)+' سؤالًا')}</div><h2>${s}</h2>${bar(n,ids.length)}${small(ar(n)+' بإجابة صحيحة · '+info('e'+i,'لم تبدئي الاختبار'))}
 <div class="tools">${B(I('pen')+(live('w'+i)?'كمّلي التدريب':'تدريب'),`start('w${i}')`,'mint')}${B(I('note')+(live('e'+i)?'كمّلي الاختبار':'اختبار'),`offer('e${i}')`,'pale')}</div></article>`
 }).join('')}</div><div class="subnav">${A(I('pen')+'الخطّ والإملاء والتعبير','#write','btn')}</div>`)
}
function storiesMenu(){
 render(head()+intro('فهم المقروء','اقرئي نصًّا جديدًا من خارج الكتاب، ثم استدلّي من أحداثه على إجابتك.',4,2)+stories.map(([t,ico],i)=>`<div class="card rowCard">${art(ico,56)}<div class="grow"><h2>${t}</h2>${small(info('s'+i,'٨ أسئلة'))}</div>${B(live('s'+i)?'كمّلي':'اقرئي',`start('s${i}')`,'pale')}</div>`).join(''))
}
function album(){
 const n=collected(),left=5-size(S.solved)%5
 render(head()+intro('فراشاتي',n===bank.length/5?'اكتملت مجموعة الفراشات!':'كلّ سؤال تحلّينه صحّ يُحسب مرّة واحدة، حتى لو أعدتِه.',n%3,0)+`<section class="panel">${cap(ar(n)+' من '+ar(bank.length/5),small(n<bank.length/5?'باقي '+ar(left)+' للفراشة التالية':'اكتملت الحديقة'))}${bar(size(S.solved),bank.length)}
 <div class="gallery mini">${Array.from({length:bank.length/5},(_,i)=>`<div class="${i>=n?'empty':''}" style="filter:${i>=n?'grayscale(1)':'hue-rotate('+Math.floor(i/3)*17+'deg)'}">${art(i%3)}</div>`).join('')}</div><div class="subnav">${B('جولة من ٥ أسئلة',"start('quick')",'rose')}</div></section>`)
}


// The run owns its order and option shuffle. Revisiting a question never changes an approved answer.
function shuffle(list){
 const a=list.slice()
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function sample(ids,n){return [...shuffle(ids.filter(i=>!S.solved[i])),...shuffle(ids.filter(i=>S.solved[i]))].slice(0,n)}
function challenge(i){
 let ids=[],mix=i===0?[0,1,2,3]:i===1?[4,5,6,7,8]:[9,10,11,12]
 for(let j=0;j<mix.length;j++)ids.push(...sample(byTopic(mix[j]),Math.floor(30/mix.length)+(j<30%mix.length?1:0)))
 return shuffle(ids)
}
function questionsFor(k){
 let type=k[0],i=+k.slice(1)
 if(k==='quick'){
  const groups=shuffle([[0,1,2,3],[4,5],[6,7,8],[9,10],[11,12]])
  return groups.map(ls=>sample(ls.flatMap(byTopic),1)[0])
 }
 if(k==='mistakes')return Object.keys(S.wrong).map(Number)
 if(type==='p')return shuffle(byTopic(i))
 if(type==='t')return challenge(i)
 if(type==='s')return bySheet(4+i)
 return bySheet(i)
}
function offer(k){
 if(live(k)){start(k);return}
 showDialog(nameOf(k),`<p>اختبار من ${ar(k[0]==='t'?30:bySheet(+k.slice(1)).length)} سؤالًا. لن يظهر التصحيح حتى تسلّمي الاختبار. يمكنكِ التوقّف والعودة في أيّ وقت.</p><div class="tools">${B('لاحقًا','modal.close()')}${B('ابدئي الاختبار',`start('${k}')`,'rose')}</div>`)
}
function orderFor(q){
 const seq=list=>list.map((_,i)=>i)
 if(q.kind==='group')return q.opts.map(row=>shuffle(seq(row[1])))
 if(q.kind==='judge')return seq(q.opts)
 let order=shuffle(seq(q.opts))
 if(q.kind==='sort'&&order.every((a,i)=>a===i))order.push(order.shift())
 return order
}
function start(k,fresh=false,ids=null){
 if(modal.open)modal.close()
 if(fresh||!live(k)){
  ids=ids||questionsFor(k)
  if(!ids.length){toast('لا توجد أسئلة متبقية.');return}
  S.runs[k]={k,uid:Date.now(),ids,exam:mode(k)==='اختبار',order:Object.fromEntries(ids.map(id=>[id,orderFor(bank[id])])),answers:{},draft:{},flags:{},at:0,end:false}
 }
 S.last=k;save();go('do-'+k)
}
const toParent=k=>k==='mistakes'?'errors':k==='retry'?'results':({s:'stories',p:'maps',e:'sheets',w:'sheets'})[k[0]]||''
const current=()=>bank[r.ids[r.at]]
const shown=(id)=>r.answers[id]?.value??r.draft[id]
const ready=(q,v)=>q.kind==='fill'?!!norm(v??''):['sort','group'].includes(q.kind)?q.opts.every((_,n)=>Number.isInteger(v?.[n])):Number.isInteger(v)
function correct(q,x){
 if(q.kind==='fill')return q.a.some(a=>norm(x)===norm(a))
 if(Array.isArray(q.a))return q.a.every((a,i)=>x?.[i]===a)
 return q.a===x
}
function valueText(q,x,solution=false){
 if(x==null)return 'بلا إجابة'
 if(q.kind==='fill')return esc(solution?x[0]:x)
 if(q.kind==='group')return q.opts.map(([label,opts],i)=>label+' «'+opts[x[i]]+'»').join('، ')
 if(q.kind==='sort')return x.map(i=>q.opts[i]).join(' ')
 return q.opts[x]
}
function record(id,ans){
 if(ans?.ok){S.solved[id]=1;delete S.wrong[id]}
 else S.wrong[id]={value:ans?.value??null}
}
function choose(i,n=-1){
 const q=current(),id=q.id
 if(r.answers[id]||r.end)return
 earned=false
 if(n>=0){let v=r.draft[id]||[];v[n]=i;r.draft[id]=v}
 else if(q.kind==='sort'){
  let v=r.draft[id]||[]
  if(v.includes(i))v.splice(v.indexOf(i),1);else v.push(i)
  r.draft[id]=v
 }else r.draft[id]=i
 save();question(false)
}
function typed(el){
 const q=current()
 if(r.answers[q.id]||r.end)return
 r.draft[q.id]=el.value;save();$('approve').disabled=!ready(q,el.value)
}
function approve(){
 const q=current(),id=q.id,v=r.draft[id]
 if(r.end||r.answers[id]||!ready(q,v))return
 const before=collected(),ans=r.answers[id]={value:v,ok:correct(q,v)}
 delete r.draft[id]
 if(!r.exam)record(id,ans)
 earned=collected()>before;save()
 question(false)
 requestAnimationFrame(()=>{const f=$('feedback');if(f)f.scrollIntoView({block:'nearest',behavior:'auto'})})
}
function changeTo(i){
 if(modal.open)modal.close()
 if(i<0||i>=r.ids.length||r.end)return
 r.at=i;earned=false;save();question()
}
function advance(){
 if(r.at<r.ids.length-1)changeTo(r.at+1)
 else{
  const missed=r.ids.findIndex(id=>!r.answers[id])
  if(missed>=0)changeTo(missed);else askSubmit()
 }
}
function flag(){
 let id=current().id
 if(r.flags[id])delete r.flags[id];else r.flags[id]=true
 save();question(false)
}
function showMap(){
 const grid=r.ids.map((id,i)=>{
  const ans=r.answers[id]
  let cls=ans?(r.exam?'saved':ans.ok?'ok':'no'):''
  return `<button onclick="changeTo(${i})" class="${cls} ${r.at===i?'now':''} ${r.flags[id]?'marked':''}" aria-label="السؤال ${ar(i+1)}${r.flags[id]?' معلّم للمراجعة':''}${ans?' تم الاعتماد':''}">${ar(i+1)}</button>`
 }).join('')
 let open=r.ids.findIndex(id=>!r.answers[id])
 showDialog('خريطة الأسئلة',`<p>${ar(tried(r))} من ${ar(r.ids.length)} معتمدة. ${r.exam?'البنفسجي للإجابة المعتمدة.':'الأخضر للصواب والوردي للخطأ.'} النقطة البرتقالية للمراجعة.</p><div class="numbers">${grid}</div><div class="tools">${open>=0?B('أول سؤال متبقٍّ',`changeTo(${open})`,'pale'):''}${B(r.exam?'تسليم الاختبار':'إنهاء التدريب','askSubmit()','rose')}</div>`)
}
function askSubmit(){
 if(modal.open)modal.close()
 let n=r.ids.length-tried(r),flags=size(r.flags)
 const text=n?`بقي ${ar(n)} من دون اعتماد. ستُحسب هذه الأسئلة ضمن الأخطاء، حتى لو اخترتِ إجابة ولم تعتمديها.`:'اعتمدتِ كلّ الإجابات. هل تريدين رؤية النتيجة الآن؟'
 showDialog(r.exam?'تسليم الاختبار':'إنهاء التدريب',`<p>${text}</p>${flags?`<p>عدد الأسئلة المعلّمة للمراجعة ${ar(flags)}.</p>`:''}<div class="tools">${B(n||flags?'مراجعة الأسئلة':'عودة',n||flags?'modal.close();showMap()':'modal.close()')}${B('تأكيد وإنهاء','finish()','rose')}</div>`)
}
function finish(){
 if(!r||r.end)return
 modal.close()
 const before=collected()
 r.end=true;r.date=Date.now()
 for(let id of r.ids)if(r.exam||!r.answers[id])record(id,r.answers[id])
 r.gain=collected()-before;delete r.draft;delete r.order
 S.history.unshift({k:r.k,uid:r.uid,ids:r.ids,answers:r.answers,flags:r.flags,date:r.date,exam:r.exam,gain:r.gain})
 S.history=S.history.slice(0,60)
 save();result(r)
}
function boxState(selected,reveal,ok){
 if(reveal&&ok)return 'right'
 if(reveal&&selected)return 'wrong'
 return selected?'chosen':''
}
function sign(state){return state==='right'?I('tick'):state==='wrong'?I('x'):''}
function inputs(q,v,locked,reveal){
 const {opts,a,id,kind}=q,order=r.order[id],dis=locked?'disabled':''
 if(kind==='fill')return `<input class="wordin" id="wordin" dir="rtl" maxlength="42" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(v)}" ${dis} placeholder="اكتبي هنا" aria-label="إجابتك" oninput="typed(this)" onkeydown="if(event.key==='Enter'){this.blur();approve()}">`
 if(kind==='group')return opts.map(([t,row],n)=>`<div class="pickrow"><strong>${t}</strong><div class="flex">${order[n].map(i=>{
  let selected=v?.[n]===i,state=boxState(selected,reveal,a[n]===i)
  return `<button class="tile ${state}" ${dis} aria-pressed="${selected}" onclick="choose(${i},${n})">${row[i]}${sign(state)}</button>`
 }).join('')}</div></div>`).join('')
 if(kind==='sort'){
  v=v||[]
  const button=(i,block=false)=>`<button ${block||locked?'disabled':''} class="word" onclick="choose(${i})">${opts[i]}</button>`
  return `<div class="sub center">${locked?'ترتيبك':'اضغطي الكلمات بالترتيب، واضغطي الكلمة المختارة لإعادتها.'}</div><div class="place">${v.length?v.map(i=>button(i)).join(''):'<small>جملتك هنا</small>'}</div>`+(!locked?`<div class="words">${order.map(i=>button(i,v.includes(i))).join('')}</div>`:'')
 }
 const letters=opts.every(o=>o.length===1)
 const layout=letters?'letters':opts.some(x=>x.length>15)?'long':opts.length===3?'cols3':''
 return `<div class="answerGrid ${layout}">${order.map((i,j)=>{
  const state=boxState(v===i,reveal,i===a)
  return `<button ${dis} class="answer ${state}" aria-pressed="${v===i}" onclick="choose(${i})">${letters?'':'<span class="key">'+'أبجد'[j]+'</span>'}<span>${opts[i]}</span>${sign(state)}</button>`
 }).join('')}</div>`
}
function storyFor(q,open=false){
 if(q.l!==13)return ''
 let [t,,txt]=stories[q.sheet-4]
 return `<details id="reading" class="story" ${open?'open':''}><summary>${t} · اقرئي النصّ</summary>${txt}</details>`
}
function feedback(q,ans){
 if(!ans)return ''
 if(r.exam)return `<div id="feedback" class="feedback" role="status">${I('tick')} تمّ اعتماد إجابتك. يظهر التصحيح بعد التسليم.</div>`
 return `<div id="feedback" class="feedback ${ans.ok?(earned?'earned':''):'missed'}" role="status"><div class="flex">${ans.ok?(earned?art((collected()-1)%3,45)+'فراشة جديدة لكِ يا سكينة!':I('tick')+'أحسنتِ يا سكينة!'):I('note')+'لنراجعها معًا'}</div>${ans.ok?'':`<div class="correctText">الصواب هو ${valueText(q,q.a,true)}</div>`}<p>${q.why}</p></div>`
}
function question(top=true){
 const q=current(),id=q.id,ans=r.answers[id],v=shown(id),locked=!!ans,stars=r.flags[id],n=r.ids.length,at=r.at
 const title=r.k==='quick'?'جولة سريعة':nameOf(r.k)
 const label=q.l===13?'فهم المقروء':r.exam?'اختبار':lessons[q.l][0]
 const source=q.page<17&&['w','e'].includes(r.k[0])?' · ص '+ar(q.page):''
 const parent=toParent(r.k)
 const reading=storyFor(q,top?(r.at===0||r.k==='retry'||r.k==='mistakes'):$('reading')?.open)
 const end=at===n-1&&tried(r)===n
 render(`<nav>${A(I(parent?'grid':'home')+(parent?'رجوع':'الحديقة'),'#'+parent,'btn back')}<div class="tools">${B(I('grid')+'الأسئلة','showMap()')}${B(r.exam?'تسليم':'إنهاء','askSubmit()','pink')}</div></nav>
 <div class="navbar"><h2>${title}</h2><span class="sub">${ar(at+1)} من ${ar(n)}</span></div><div class="trail" style="--at:${100*tried(r)/n}%">${bar(tried(r),n)}${art(r.k.startsWith('t')?+r.k.slice(1):collected()%3).replace('class="art"',locked?'class="art fly"':'class="art"')}</div>
 <article class="sheet question"><div class="line"><span class="tag">${label+source}</span>${B(I('flag')+(stars?'للمراجعة':'علّمي السؤال'),'flag()','flag '+(stars?'pink':'quiet'),`aria-pressed="${!!stars}"`)}</div>
 ${reading}<h1>${q.p}</h1>${q.s?`<div class="sentence">${fmt(q.s)}</div>`:''}
 ${inputs(q,v,locked,locked&&!r.exam)}${feedback(q,ans)}
 <div class="actions">${B('السابق',`changeTo(${at-1})`,'',at===0?'disabled':'')}
 ${!locked&&n>1?B('تخطّي',at===n-1?'showMap()':'advance()','quiet'):''}
 ${locked?B(end?'النتيجة':at===n-1?'الأسئلة المتبقّية':'التالي','advance()','mainact teal'):B(I('tick')+'اعتماد الإجابة','approve()','mainact rose',`id="approve" ${ready(q,v)?'':'disabled'}`)}</div></article>
 <div class="quizFoot">${storageOK?'تُحفظ إجابتك ولا تتغيّر بعد الاعتماد.':'تعذّر الحفظ، اتركي المتصفّح مفتوحًا.'}${B(I('reset')+'بدء محاولة جديدة','restart()','quiet')}</div>`,true,top)
}
function restart(){
 showDialog('محاولة جديدة',`<p>ستُلغى إجابات هذه المحاولة فقط. ستبقى نتائجك السابقة وفراشاتك.</p><div class="tools">${B('رجوع','modal.close()')}${B('ابدئي من جديد',"start(r.k,true,r.k==='retry'?r.ids:null)",'pink')}</div>`)
}


let inspected=null
function detail(q,answer,n,marked){
 const id=q.id,ok=answer?.ok,label=ok?'صحّ':answer?.value==null?'متروك':'خطأ'
 return `<details class="details"><summary><span class="${ok?'yes':'no'}">${ar(n+1)} · ${label}</span>${q.p} ${q.s?' &nbsp; '+fmt(q.s):''} ${marked?I('flag'):''}</summary>
 ${storyFor(q)}<p>إجابتكِ &nbsp; ${valueText(q,answer?.value)}</p>${ok?'':`<p class="yes"><b>الصواب &nbsp; ${valueText(q,q.a,true)}</b></p>`}
 <p class="sub">${q.why}</p>${q.l===13?'':A('راجعي القاعدة','#map'+q.l,'btn quiet')}</details>`
}
function result(x,filter='missed'){
 inspected=x
 const n=x.ids.length,ok=tally(x),missing=n-tried(x),p=Math.round(ok*100/n)
 const missed=x.ids.filter(id=>!x.answers[id]?.ok),f=x.ids.filter(id=>x.flags[id])
 if(!missed.length&&filter==='missed')filter='all'
 const topics=missed.reduce((t,id)=>{const l=bank[id].l;t[l]=(t[l]||0)+1;return t},{})
 const focus=+Object.keys(topics).sort((a,b)=>topics[b]-topics[a])[0]
 const show=filter==='missed'?missed:filter==='marked'?f:x.ids
 render(head()+`<div class="panel resultHead">${art(ok===n?3:ok===0?7:(x.k==='t1'?1:x.k==='t2'?2:0))}
 <h1>${ok===n?'أتقنتِها يا سكينة!':'نتيجة '+nameOf(x.k)}</h1>${small((x.exam?'اختبار':'تدريب')+' · '+nameOf(x.k))}<div class="bigResult">${ar(ok)} من ${ar(n)} · ${ar(p)}٪</div>
 ${x.gain?`<p>زاد رصيد الفراشات بمقدار ${ar(x.gain)}</p>`:''}
 <div class="statRow"><b class="mint">${ar(ok)} صحيحة</b><b class="pink">${ar(n-ok-missing)} خاطئة</b><b class="pale">${ar(missing)} متروكة</b></div>
 <div class="subnav">${missed.length?B(I('note')+'تدرّبي على الأخطاء',"retryMissed()",'rose'):''}${B(I('reset')+'محاولة جديدة',"playAgain()",'pale')}</div></div>
 ${Number.isFinite(focus)?'<div class="nextTopic">'+A(I('book')+'راجعي '+(focus===13?'فهم المقروء':lessons[focus][0]),focus===13?'#stories':'#map'+focus,'btn mint')+'</div>':''}
 ${cap('مراجعة الإجابات',small('اضغطي لقراءة الشرح'))}
 <div class="tabs">${[['missed','أخطائي'],['all','الكلّ'],['marked','المعلّمة']].map(([k,t])=>`<button class="tab ${filter===k?'chosen':''}" onclick="result(inspected,'${k}')">${t} ${ar(k==='all'?n:k==='marked'?f.length:missed.length)}</button>`).join('')}</div>
 ${show.map(id=>detail(bank[id],x.answers[id],x.ids.indexOf(id),x.flags[id])).join('')||'<p class="center">لا أسئلة في هذه القائمة.</p>'}
 <div class="subnav">${A(I('home')+'حديقة الكلمات','#','btn')}${A(I('chart')+'كلّ النتائج','#results','btn')}</div>`,true,inspected.uid!==Number(app.dataset.lastResult))
 app.dataset.lastResult=x.uid
}
function playAgain(){
 let x=inspected
 if(live(x.k)){
  showDialog('لديكِ محاولة لم تكتمل',`<p>يمكنكِ إكمالها أو استبدالها بمحاولة جديدة. لن تتغيّر نتائجك السابقة.</p><div class="tools">${B('واصلي السابقة',"start(inspected.k)")}${B('ابدئي من جديد',"start(inspected.k,true,['mistakes','retry'].includes(inspected.k)?inspected.ids:null)",'rose')}</div>`)
  return
 }
 if(x.k==='mistakes'||x.k==='retry')start(x.k,true,x.ids)
 else if(x.exam)offer(x.k)
 else start(x.k,true)
}
function retryMissed(){
 const ids=inspected.ids.filter(i=>!inspected.answers[i]?.ok)
 if(live('retry')){
  showDialog('لديكِ مراجعة غير مكتملة',`<p>هل تريدين إكمالها أم استبدالها بأخطاء هذه المحاولة؟</p><div class="tools">${B('واصلي السابقة',"start('retry')")}${B('مراجعة هذه الأخطاء',"start('retry',true,inspected.ids.filter(i=>!inspected.answers[i]?.ok))",'rose')}</div>`)
 }else start('retry',true,ids)
}
function errors(){
 let ids=Object.keys(S.wrong).map(Number)
 render(head()+intro('دفتر أخطائي',ids.length?'عندما تحلّين السؤال بشكل صحيح يُحذف من الدفتر، وتبقى النتيجة القديمة محفوظة.':'دفترك خالٍ من الأخطاء. هنا تظهر الأسئلة التي تحتاج إلى مراجعة.',9,0)+
 (ids.length||live('mistakes')?`<div class="subnav">${B(live('mistakes')?'واصلي المراجعة':'تدرّبي على '+ar(ids.length)+' من أخطائك',"start('mistakes')",'rose')}</div>`:'')+
 ids.map((id,i)=>detail(bank[id],S.wrong[id],i,false)).join('')+`<div class="subnav">${A('أوراق العمل','#sheets','btn pale')}</div>`)
}
const dateFormat=new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})
function results(){
 const liveList=Object.keys(S.runs).filter(live)
 const past=S.history.map(x=>`<a class="card" href="#past${x.uid}"><div class="grow"><h3>${nameOf(x.k)}</h3>${small((x.exam?'اختبار':'تدريب')+' · '+dateFormat.format(x.date))}</div><div class="score">${ar(tally(x))} من ${ar(x.ids.length)}</div>${I('book')}</a>`).join('')
 render(head()+intro('نتائجي','هنا آخر ٦٠ محاولة مكتملة في هذا المتصفّح. افتحي النتيجة لقراءة تفاصيلها.',3,3)+`<div class="scores">`+
 (liveList.length?cap('أكملي محاولتكِ')+liveList.map(k=>`<a class="card" href="#do-${k}"><div class="grow"><h3>${nameOf(k)}</h3>${small(mode(k)+' · '+info(k))}</div>${I('play')}</a>`).join(''):'')+
 cap('المحاولات المكتملة',A('دفتر أخطائي','#errors','btn pink'))+(past||'<p class="center mini">ستظهر النتيجة هنا بعد إنهاء أوّل محاولة.</p>')+'</div>')
}
// Handwriting stays on this device as normalised pen strokes. It is never auto-scored.
const phrases=[
 ['مثّلي لجملة فيها مبتدأ وخبر.','السّماءُ صافيةٌ.'],
 ['اكتبي جملة فعلية فيها جارّ ومجرور.','ذهبَ محمدٌ إلى المدرسةِ.'],
 ['مثّلي لجملة اسمية منفيّة.','ليسَ الحادثُ خطيرًا.'],
 ['مثّلي لجملة فعلية منفيّة.','لن ينجحَ المهملُ.'],
 ['اكتبي جملة فيها فعل وفاعل ومفعول به.','يقرأُ التلميذُ قصّةً.'],
 ['اكتبي جملة فعلها لازم.','طارَ العصفورُ.'],
 ['اكتبي جملة فعلها متعدٍّ.','كتبَ خالدٌ الدرسَ.'],
 ['اكتبي جملة فعلها أمر.','حافظْ على وقتك.'],
 ['اكتبي جملة فيها أمر ودعاء.','ساعديني يا أمّي، بارك الله فيكِ.'],
 ['اجمعي بين النهي والأمر في جملة.','لا تتأخّرْ، وأسرعْ إلى المدرسة.'],
 ['اكتبي جملة فيها تلطّف ونهي.','من فضلك، لا تؤجّلْ عمل اليوم إلى الغد.'],
 ['اجمعي بين النهي والدعاء.','لا تُسرِعْ يا أبي، حفظك الله.'],
 ['حاكي هذا الأسلوب بكلماتكِ «حدّثنا عن ذلك يا جدّي، أطال الله في عمرك».','اقرئي لي قصّةً يا أمّي، بارك الله فيكِ.']
]
const spellList=['هذا كتاب مفيد','أقبل الربيع','أولئك طلاب مجتهدون','سارت السيارات ببطء','طار العصفور في السماء','أعيش في قرية صغيرة بعيدة عن المدينة','حلقت الطائرة في السماء','هذه حديقة جميلة']
let canvasResize
function switchBook(t,n=0){
 S.tab=t;S['page'+t]=n;save();writing(false)
}
function writing(top=true){
 if(canvasResize)canvasResize.disconnect()
 const t=S.tab,n=S['page'+t]||0,items=[copybook,spellList,phrases][t]
 const index='d'+t+'-'+n
 let block=''
 if(t===0){
  block=`<div class="copy ${n===7?'sml':''}">${copybook[n]}</div>
  <div class="line wrap">${B('تراجُع','undoStroke()','pale')}${B('مسح الصفحة','clearInk()','pink')}${n<7?B('إظهار النموذج أو إخفاؤه',"$('trace').hidden=!$('trace').hidden",'quiet'):''}</div>
  <div class="canvasZone"><div class="trace" id="trace">${n<7?copybook[n]:''}</div><canvas id="paper" aria-label="اكتبي بالقلم أو الإصبع"></canvas></div>
  <p class="sub">اكتبي بإصبعك أو بالقلم. اتركي مسافةً بين الكلمات، وراجعي مواضع النقط والسطر. تُحفظ محاولتك للمقارنة من دون درجة.</p>`
 }else if(t===1){
  block=`<p>اقرئي الجملة، ثم أخفيها واكتبيها من ذاكرتك. ويمكن أن يمليها عليكِ أحد أفراد أسرتك.</p>
  <div class="copy sml" id="dict">${items[n]}</div><div class="subnav">${B('أخفي الجملة وابدئي',"beginDict()",'teal')}</div>
  <div id="dictBox" hidden><textarea id="spelling" autocorrect="off" autocomplete="off" spellcheck="false" maxlength="220" aria-label="اكتبي ما أُملي عليكِ" oninput="saveDraft('${index}',this.value);$('spellingCheck').innerHTML=''" placeholder="اكتبي الجملة هنا">${esc(S.drafts[index])}</textarea>
  <div class="subnav">${B('قارني إجابتي',`compareDict(${n})`,'rose')}</div><div id="spellingCheck" role="status"></div></div>`
 }else{
  block=`<h2 class="mini">${items[n][0]}</h2><textarea maxlength="600" id="essay" aria-label="جملتك" placeholder="اكتبي بأسلوبكِ" oninput="saveDraft('${index}',this.value)">${esc(S.drafts[index])}</textarea>
  <details class="details"><summary>قارني بمثال بعد الكتابة</summary><p class="naskh">${items[n][1]}</p><small>يمكن أن تختلف جملتكِ عن المثال. تأكّدي من تحقيق المطلوب، ثم راجعي الإملاء.</small></details>`
 }
 render(head()+intro('دفتر الكتابة','تدرّبي على الخطّ والإملاء، أو اكتبي جملة من عندك.',10,0)+`<div class="tabs">${['خطّ النسخ','الإملاء','تعبيري'].map((label,i)=>`<button class="tab ${i===t?'chosen':''}" onclick="switchBook(${i},S.page${i}||0)">${label}</button>`).join('')}</div>
 <div class="panel"><div class="line">${B('السابق',`switchBook(${t},${n-1})`,'',n===0?'disabled':'')}<b>${ar(n+1)} من ${ar(items.length)}</b>${B(n===items.length-1?'الأوّل':'التالي',`switchBook(${t},${(n+1)%items.length})`,'pale')}</div>${block}</div>`,true,top)
 if(t===0)setupInk(n)
}
function saveDraft(k,v){S.drafts[k]=v;save()}
function beginDict(){$('dict').hidden=true;$('dictBox').hidden=false;$('spelling').focus()}
function compareDict(i){
 let v=$('spelling').value
 if(!norm(v)){toast('اكتبي الجملة أولًا.');return}
 const ok=norm(v)===norm(spellList[i])
 $('spellingCheck').innerHTML=`<div class="feedback ${ok?'':'missed'}">${ok?'أحسنتِ، إملاؤكِ صحيح!':'قارني ما كتبتِه بالنموذج، ثم حاولي مرّة أخرى.'}<p class="naskh">${spellList[i]}</p></div>`
}
function paint(){
 const canvas=$('paper');if(!canvas)return
 const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height
 g.clearRect(0,0,w,h);g.strokeStyle=g.fillStyle='#593080';g.lineWidth=Math.max(2.5,w/215);g.lineCap='round';g.lineJoin='round'
 for(const stroke of S.ink[S.page0||0]||[]){
  if(stroke.length<2)continue
  g.beginPath()
  g.moveTo(stroke[0]*w/1000,stroke[1]*h/1000)
  if(stroke.length===2)g.lineTo(stroke[0]*w/1000+.1,stroke[1]*h/1000+.1)
  for(let i=2;i<stroke.length;i+=2)g.lineTo(stroke[i]*w/1000,stroke[i+1]*h/1000)
  g.stroke()
 }
}
function setupInk(n){
 let canvas=$('paper'),stroke=null,pid=null
 const list=S.ink[n]??=[]
 const point=e=>{
  const b=canvas.getBoundingClientRect(),x=Math.round((e.clientX-b.left)/b.width*1000),y=Math.round((e.clientY-b.top)/b.height*1000)
  if(!stroke.length||Math.abs(stroke.at(-2)-x)+Math.abs(stroke.at(-1)-y)>2)stroke.push(x,y)
  paint()
 }
 canvasResize=new ResizeObserver(()=>{
  const b=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2)
  canvas.width=b.width*d;canvas.height=b.height*d;paint()
 })
 canvasResize.observe(canvas)
 canvas.onpointerdown=e=>{if(pid!==null)return;pid=e.pointerId;canvas.setPointerCapture(pid);stroke=[];list.push(stroke);point(e)}
 canvas.onpointermove=e=>{if(e.pointerId===pid)point(e)}
 canvas.onpointercancel=canvas.onlostpointercapture=canvas.onpointerup=e=>{if(e.pointerId===pid){stroke=null;pid=null;save()}}
}
function undoStroke(){S.ink[S.page0||0].pop();save();paint()}
function clearInk(){
 if(!S.ink[S.page0||0].length)return
 showDialog('مسح الخطّ',`<p>هل تريدين مسح محاولتك في هذه الصفحة فقط؟</p><div class="tools">${B('رجوع','modal.close()')}${B('مسح',"S.ink[S.page0||0].length=0;save();paint();modal.close()",'pink')}</div>`)
}
function view(){
 if(modal.open)modal.close()
 if(canvasResize)canvasResize.disconnect()
 route=location.hash.slice(1)
 delete app.dataset.lastResult
 earned=false;r=null;inspected=null
 const pages={maps,stories:storiesMenu,sheets:worksheets,write:writing,errors,results,album}
 if(Object.hasOwn(pages,route)){pages[route]();return}
 if(/^map\d+$/.test(route)&&lessons[+route.slice(3)]){lesson(+route.slice(3));return}
 if(/^past\d+$/.test(route)){const x=S.history.find(h=>h.uid===+route.slice(4));if(x)result(x);else results();return}
 if(/^do-[a-z0-9]+$/.test(route)&&Object.hasOwn(S.runs,route.slice(3))){
  r=S.runs[route.slice(3)]
  S.last=r.k;save()
  if(r.end)result(r);else question()
  return
 }
 home()
}
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return
 try{Object.assign(S,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
 view()
})
view()
if('serviceWorker' in navigator&&location.pathname.startsWith('/kids-learning/'))navigator.serviceWorker.register('../../sw.js',{scope:'../../'}).catch(()=>{})

