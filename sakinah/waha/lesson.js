

'use strict'
const icons={
  back:'M4 12h16m-7-7 7 7-7 7',go:'M20 12H4m7 7-7-7 7-7',
  close:'M6 6l12 12M6 18 18 6',check:'M4 12l5 5L20 6',
  map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zm6-2v16m6-14v16',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  star:'M12 2l3 6.5 7 1-5 5 1.3 7-6.3-3.4-6.3 3.4 1.3-7-5-5 7-1Z',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  lamp:'M12 2v3M5 10q1-3 7-6 6 3 7 6zM7 10l1 9h8l1-9M6 19h12m-6 0v3m0-9v3',
  exam:'M8 5H5v16h14V5h-3M9 3h6v4H9zM8 12h8m-8 4h5',
  redo:'M4 5v6h6M4 11a8 8 0 1 1 2 7',
  heart:'M12 21C-9 7 8-2 12 7c4-9 21 0 0 14Z',
  flag:'M5 21V4q4-3 8-1t7 0v10q-3 2-7 0t-8 1',
  drop:'M12 2C10 6 4 11 5 15a7 7 0 0 0 14 0c1-4-5-9-7-13zM9 14q0 3 3 3',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0zM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  write:'M5 15L16 4Q18 2 20 4T20 8L9 19l-6 2zM14 6l4 4m-6 11h9',
  clock:'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M12 7v5l4 2',
  moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
  trophy:'M6 3h12v5q0 7-6 7T6 8zM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 15v5m-5 1h10',
  palm:'M12 7Q14 15 11 22m1-15Q6 1 2 10q5-3 10-3Q8 5 6 15q4-6 6-8M12 7q6-6 10 3-5-3-10-3 4-2 6 8-4-6-6-8m0 0q-2-4-5-5m5 5q2-4 5-5',
  sound:'M3 9v6h4l5 4V5L7 9zM16 8q4 4 0 8m3-11q7 7 0 14',mute:'M3 9v6h4l5 4V5L7 9zM16 10l5 5m0-5-5 5',
  expand:'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5',help:'M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M9.5 9a2.5 2.5 0 1 1 4 2l-1.5 1v1M12 17h.01'
}
const icon=(key,size=21)=>`<svg aria-hidden="true" class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85" fill="none"><path d="${icons[key]}"/></svg>`
const $=s=>document.querySelector(s)
const el=id=>document.getElementById(id)
const panel=el('panel'), app=el('app')
const btn=(action,html,cls='',extra='')=>`<button type="button" class="${cls}" data-do="${action}" ${extra}>${html}</button>`
const tiny=(action,name,title,cls='')=>btn(action,icon(name),'sq '+cls,`title="${title}" aria-label="${title}"`)
const ar=n=>String(n).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const all=Array.from({length:66},(_,i)=>i)
const groups=[
  [0,'أهل بيت النبي ﷺ','أمهات المؤمنين وأبناء النبي','moon'],
  [8,'حُسن المعاملة','هدي النبي ﷺ مع أهله وخدمه','heart'],
  [16,'أكملي من ذاكرتكِ','فراغات السيرة وإكمال الحديث','book'],
  [26,'نعمة الماء','الماء والطهارة وآداب قضاء الحاجة','drop'],
  [33,'أحكام الوضوء','الفروض والنواقض والمسح','sun'],
  [40,'المسح على الخفّين','شروط المسح ومدّته وصفته','clock'],
  [46,'أجيبي بكلماتكِ','الطهارة والسواك والتّيامن','write'],
  [53,'ماذا تعلّمتِ عن الماء؟','أربع حالات وفائدتان من الآيات','drop'],
  [59,'تحدّي الوضوء','ترتيب وتصويب وتصنيف','trophy']
]
const Q=items.map(([s,n,p,o,a,kind,why,extra],i)=>({s,n,p,o,a,kind,why,extra,
  page:i<10?1:i<26?2:i<41?3:i<57?4:5,
  g:groups.reduce((k,[start],j)=>i>=start?j:k,0)}))
const groupIDs=g=>all.filter(i=>Q[i].g===g)
const scores=i=>i===65?[65,66,67,68,69,70]:[i]
const correct=i=>{const q=Q[i];return q.s===7?q.o:q.o?[q.o[q.a]]:q.a.map(t=>t.split('|')[0])}
const model=i=>correct(i).join(Q[i].s===7?'، ثم ':'، ')
const norm=s=>String(s??'').normalize('NFKC').replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[\s.،,؛!؟:«»()\u200e\u200f]/g,'')
const matches=(x,pattern)=>pattern.split('|').some(v=>norm(v)===norm(x))
function complete(r,i){
  const a=r.a[i],q=Q[i]
  if(!a)return false
  return a.length===(i===65?6:correct(i).length)&&a.every(x=>String(x??'').trim())
}
function marks(r,i){
  let a=r.a[i]||[],q=Q[i]
  if(i===65)return scores(i).map((id,j)=>a[j]===model(id))
  if(!complete(r,i))return [false]
  if(r.manual[i])return [true]
  if(q.o)return [correct(i).every((v,j)=>a[j]===v)]
  const left=q.a.slice()
  if(q.kind==='unordered'||q.kind==='open'&&q.a.length>1)
    return [a.every(v=>{let k=left.findIndex(p=>matches(v,p));if(k<0)return false;left.splice(k,1);return true})]
  return [q.a.every((v,j)=>matches(a[j],v))]
}
const ok=(r,i)=>marks(r,i).every(Boolean)
const done=(r,i)=>!!r.checked[i]||!!r.end
const earned=(r,ids)=>ids.reduce((n,i)=>n+(done(r,i)?marks(r,i).filter(Boolean).length:0),0)
const max=ids=>ids.reduce((n,i)=>n+scores(i).length,0)
const flagged=(r,ids)=>ids.filter(i=>r.flags[i])
const missed=(r,ids)=>ids.filter(i=>done(r,i)&&!ok(r,i))
const progress=(r,ids)=>ids.filter(i=>r.mode==='exam'?complete(r,i):done(r,i)).length
const remaining=(r,ids)=>ids.filter(i=>!complete(r,i)||r.mode!=='exam'&&!done(r,i))
const bar=(n,total)=>`<div class="bar" role="progressbar" aria-label="التقدّم" aria-valuenow="${n}" aria-valuemin="0" aria-valuemax="${total}"><i style="width:${100*n/total}%"></i></div>`
const fresh=(mode,ids=all)=>({mode,ids,a:{},manual:{},checked:{},flags:{},at:ids[0],end:false})
const key='sakinah-islamic-oasis-1'
let S={learn:fresh('learn'),exam:fresh('exam'),sound:true,large:false},persist=true
try{let data=JSON.parse(localStorage.getItem(key));if(data?.learn?.a&&data?.exam?.a)S=data}catch{persist=false}
function save(){
  try{localStorage.setItem(key,JSON.stringify(S))}catch{persist=false}
  el('status').textContent=persist?'':'التقدّم مؤقت. الحفظ غير متاح في هذا المتصفح.'
}
let r=S.learn,ids=all,screen='home',field=0,typing=false,ctx,reviewFilter='miss',lastCard=0
function tone(win=true){
  try{
    if(!S.sound||!window.AudioContext)return
    ctx=ctx||new AudioContext()
    if(ctx.state==='suspended')ctx.resume()
    ;(win?[523,659,784]:[392,330]).forEach((f,k)=>{
      const gain=ctx.createGain(),osc=ctx.createOscillator(),start=ctx.currentTime+k*.085
      gain.gain.setValueAtTime(.0001,start)
      gain.gain.exponentialRampToValueAtTime(.055,start+.014)
      gain.gain.exponentialRampToValueAtTime(.0001,start+.38)
      osc.frequency.value=f;osc.connect(gain);gain.connect(ctx.destination)
      osc.start(start);osc.stop(start+.4)
    })
  }catch{}
}
function renderHeader(){
  document.documentElement.classList.toggle('large',S.large)
  el('top').innerHTML=`${screen==='home'?`<a class="bare" href="../">${icon('back')} ركن سكينة</a>`:btn('home',icon('palm',24)+' الواحة','bare')}<div class="row">
  ${btn('size','ع<span>+</span>','sq type',`aria-label="تكبير الخط" aria-pressed="${S.large}"`)}
  ${tiny('sound',S.sound?'sound':'mute',S.sound?'إيقاف نغمات الإجابة':'تشغيل نغمات الإجابة')}
  ${tiny('help','help','طريقة اللعب')}</div>`
}
function show(html,reset=true){
  renderHeader();app.innerHTML=html;save()
  if(reset){window.scrollTo(0,0);app.focus({preventScroll:true})}
}
function modal(title,body){
  panel.innerHTML=`<div class="spread"><h2 id="modalTitle">${title}</h2>${tiny('close','close','إغلاق')}</div>${body}`
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
}
const modeName=m=>({learn:'تدريب',exam:'اختبار',retry:'مراجعة مركّزة',quick:'تحدّي الخمسة'}[m])
const lit=g=>groupIDs(g).every(i=>done(S.learn,i))
function home(){
  screen='home'
  const l=S.learn, count=groups.filter((_,g)=>lit(g)).length, m=missed(l,all), e=S.exam, started=all.some(i=>e.a[i]||e.flags[i])
  const nxt=lit(Q[l.at].g)?groups.findIndex((_,g)=>!lit(g)):Q[l.at].g
  const tiles=groups.map(([,title,desc,img],g)=>{
    const a=groupIDs(g),n=progress(l,a)
    return btn('stage:'+g,`<div class="spread"><span class="badge">${icon(img,25)}</span><span class="number">${lit(g)?icon('lamp',24):ar(g+1).padStart(2,'٠')}</span></div>
      <strong>${title}</strong><span class="hint">${desc}</span>
      <div class="row meter">${bar(n,a.length)}<b>${ar(n)} / ${ar(a.length)}</b></div>`,'tile t'+g%3+(lit(g)?' lit':''))
  })
  const lamps=groups.map((g,i)=>`<span class="${lit(i)?'on':''}">${icon('lamp',23)}</span>`).join('')
  const practice=`${nxt<0?'نتيجة التدريب':progress(l,all)?'أكملي التدريب':'ابدئي التدريب'} ${icon('go')}`
  const resume=S.retry&&!S.retry.end?btn('resume','أكملي المراجعة المركّزة '+icon('go'),'textBtn'):''
  show(`<section class="hero">
    <div class="scenery" aria-hidden="true"></div>
    <div class="intro"><div class="mini">${icon('star',16)} الصف الرابع <span>•</span> الفترة الثانية</div>
    <h1>واحة سكينة</h1><p>الدراسات الإسلامية <span>·</span> الفصل الدراسي الأول</p>
    <div class="actions">${btn(nxt<0?'fullReport':'stage:'+nxt,practice,'gold')}${btn('exam',icon('exam')+(e.end?'نتيجة الاختبار':started?'أكملي الاختبار':'الاختبار الكامل'),'glass')}</div></div>
  </section>
  <div class="strip"><div class="row"><div class="lanterns" aria-hidden="true">${lamps}</div><b>${ar(count)} من ٩ فوانيس</b></div><span>أضيئي فانوسًا بإكمال كل محطة</span></div>
  <aside class="dua"><span>دعاء قبل المذاكرة</span> ربِّ اشرح لي صدري، ويسِّر لي أمري، واحلل عقدةً من لساني، يفقهوا قولي.</aside>
  <div class="spread heading"><h2>محطات التدريب</h2>${btn('quick',icon('star',18)+' تحدّي الخمسة','pale')}</div>
  ${m.length||flagged(l,all).length||resume||progress(l,all)?`<div class="row tools">${btn('fullReport',icon('map')+' تقدّمي','soft')}${m.length?btn('learnMiss',`راجعي الأخطاء (${ar(m.length)})`,'tint'):''}${flagged(l,all).length?btn('learnFlags',icon('flag')+' للمراجعة','soft'):''}${resume}</div>`:''}
  <div class="blockTitle">الحديث والسيرة <span>الدروس ٨ إلى ١٤</span></div>
  <div class="tiles">${tiles.slice(0,3).join('')}</div>
  <div class="blockTitle">الفقه والسلوك <span>الدروس ١ إلى ١٠</span></div>
  <div class="tiles">${tiles.slice(3).join('')}</div>
  <footer>راجعي كتاب الطالبة أثناء حل الأسئلة والمذاكرة. بالتوفيق يا سكينة!<br>
  ${btn('info','عن النموذج','textBtn')}<a href="../islamic-review-term1-period2.html">النسخة العادية ${icon('go',17)}</a></footer>`)
}



function start(run,list,at){
  r=run;ids=list;screen='quiz'
  go(at??list.find(i=>!done(r,i))??list[0])
}
function go(i){
  r.at=i;field=Math.max(0,(r.a[i]||[]).findIndex(x=>!x))
  if(i===65&&field<0)field=0
  typing=r.mode==='exam'||!!r.a[i]?.some(x=>x&&!bank(i).includes(x))
  quiz(true)
}
function bank(i){
  const list=[...new Set(correct(i).concat(Q[i].extra))]
  // A stable scramble keeps word tiles in place between taps.
  let seed=(i+19)*347
  for(let j=list.length-1;j>0;j--){
    seed=seed*16807%2147483647
    const k=seed%(j+1)
    ;[list[j],list[k]]=[list[k],list[j]]
  }
  return list
}
function ref(i){
  const q=Q[i]
  return `ص ${ar(q.page)} · ${parts[q.s][0].split(' — ')[1]}${[7,9].includes(q.s)?'':' · '+ar(q.n)}`
}
function vessel(i){
  const k=i-53
  return `<svg class="cup" aria-hidden="true" viewBox="0 0 110 90">
  <ellipse cx="55" cy="79" rx="37" ry="6" fill="#153c5212"/>
  <path d="M22 13h66l-8 59q-1 6-8 6H38q-7 0-8-6Z" fill="#dff3f6" stroke="#86bdc8" stroke-width="2.5"/>
  <path d="M28 31q12-6 26 0t28 0l-6 39q0 3-5 3H39q-5 0-5-3Z" fill="${['#d8b262','#39477c','#b49779','#b9622b'][k]}"/>
  <path d="M33 19l6 43" stroke="#fff" stroke-linecap="round" opacity=".7" stroke-width="4"/>
  <circle cx="63" cy="47" r="4" fill="#fff6"/><circle cx="72" cy="40" r="2" fill="#fff6"/>
  </svg>`
}
function slots(i,locked){
  const q=Q[i], a=r.a[i]||[], n=q.a.length
  let j=0
  const slot=()=>{
    let k=j++
    if(locked)return `<span class="filled">${esc(a[k])||'…'}</span>`
    if(typing)return `<span class="inputWrap"><small>${ar(k+1)}</small><input type="text" value="${esc(a[k])}" autocomplete="off" spellcheck="false" maxlength="250" aria-label="الفراغ ${ar(k+1)}" placeholder="اكتبي هنا" data-input="${k}" class="${q.kind==='open'||i===23?'long':''}"></span>`
    return btn('field:'+k,esc(a[k])||'… '+ar(k+1)+' …','slot '+(field===k?'current':''),`aria-label="الفراغ ${ar(k+1)} ${esc(a[k])}" aria-pressed="${field===k}"`)
  }
  let st=q.p
  if(q.s===6)st=st.replace(/(﴿.+﴾)/,'<span class="aya">$1</span>')
  if(q.s===8)st+='<br>التصويب '+slot()
  else if(!st.includes('[فراغ]'))st+='<br>'+slot()
  else st=st.replaceAll('[فراغ]',slot)
  const mode=r.mode!=='exam'?`<div class="switch">${btn('bank','كلمات','',`aria-pressed="${!typing}"`)}${btn('type','كتابة','',`aria-pressed="${typing}"`)}</div>`:''
  return `${locked?'':`<div class="spread answerMode">${mode}${btn('clear',icon('redo',16)+' مسح الإجابة','textBtn')}</div>`}
    <div class="prompt blanks">${st}</div>${locked||typing?'':`
    <div class="helper">${n>1?'المسي الفراغ ثم الكلمة. يمكنكِ تكرار الكلمة.':'المسي الإجابة المناسبة.'}</div>
    <div class="row words">${bank(i).map((v,k)=>btn('word:'+k,v,'word')).join('')}</div>`}`
}
function ordering(locked){
  const a=r.a[59]||[]
  return `<div class="order"><div class="step fixed"><b>١</b> أتمضمض وأستنشق وأغسل وجهي.</div>
  ${[0,1,2].map(k=>a[k]?btn('unstep:'+k,`<b>${ar(k+2)}</b> ${esc(a[k])} ${locked?'':icon('close',17)}`,'step',locked?'disabled':''):`<div class="step open"><b>${ar(k+2)}</b> …</div>`).join('')}</div>
  ${locked?'':`<p class="helper">المسي الخطوات بالترتيب، والمسي أي خطوة مختارة لإعادتها.</p><div class="row words">${[2,0,1].map(k=>a.includes(Q[59].o[k])?'':btn('step:'+k,Q[59].o[k],'word')).join('')}</div>`}`
}
function sortBoard(locked){
  const a=r.a[65]||[], grade=marks(r,65)
  const card=k=>btn('card:'+k,`${Q[65+k].p} ${locked?icon(grade[k]?'check':'close',16):''}`,'sortCard '+(locked?grade[k]?'right':'wrong':field===k?'current':''),locked?'disabled':`aria-pressed="${field===k}"`)
  return `${locked?'':`<div class="helper">اختاري بطاقة ثم المسي المجموعة المناسبة. لتغيير مكانها اختاريها مرة أخرى.</div>
    <div class="row pool">${scores(65).map((_,k)=>!a[k]?card(k):'').join('')||'<b>اكتملت المجموعات. راجعيها قبل المتابعة.</b>'}</div>
    ${a[field]?`<p class="helper">تنقلين الآن «${Q[65+field].p}» ${btn('remove','إرجاع البطاقة','textBtn')}</p>`:''}`}
  <div class="bins">${Q[65].o.map((label,j)=>`<section>${btn('bin:'+j,label+(!locked?' ＋':''),'bin',locked?'disabled':'')}<div>${a.map((v,k)=>v===label?card(k):'').join('')||'<span class="empty">…</span>'}</div></section>`).join('')}</div>`
}
function choices(i,locked){
  let q=Q[i],a=r.a[i]?.[0]
  return `${q.s===5?vessel(i):''}<div class="prompt">${q.p}</div><div class="options ${q.s===5?'pair':''}">${q.o.map((v,k)=>{
    const selected=a===v
    return btn('choose:'+k,`<span>${('أبج')[k]}</span><b>${v}</b>${selected?icon('check'):''}`,'option '+(locked?k===q.a?'right':selected?'wrong':'':selected?'picked':''),`aria-pressed="${selected}" ${locked?'disabled':''}`)
  }).join('')}</div>`
}
function answerKey(i){
  if(i===65)return `<div class="keybins">${Q[65].o.map((c,j)=>`<p><strong>${c}</strong> · ${scores(i).filter(k=>Q[k].a===j).map(k=>Q[k].p).join('، ')}</p>`).join('')}</div>`
  const q=Q[i]
  if(q.s===8)return q.p.replace(/<u>.*<\/u>/,`<strong>${model(i)}</strong>`)
  if(q.s===7)return 'أتمضمض وأستنشق وأغسل وجهي، ثم '+model(i)
  if(q.p.includes('[فراغ]')){
    let k=0
    return q.p.replaceAll('[فراغ]',()=>`<strong>${correct(i)[k++]}</strong>`)
  }
  return model(i)
}
function why(i){
  if(i!==65)return Q[i].why
  const check=marks(r,i)
  return check.every(Boolean)?'أحسنتِ التمييز بين الفروض والسنن والنواقض.':scores(i).filter((_,k)=>!check[k]).map(k=>Q[k].why).join(' ')
}
function feedback(i){
  const win=ok(r,i),q=Q[i]
  return `<div class="feedback ${win?'good':'rev'}" role="status">
    <div class="row"><strong>${icon(win?'star':'book')} ${win?'أحسنتِ يا سكينة!':i===65?`صنّفتِ ${ar(earned(r,[i]))} من ٦ بشكل صحيح`:'لنراجعها معًا'}</strong></div>
    ${!win||q.s===8||q.s===2?`<div class="solution">${answerKey(i)}</div>`:''}
    <div>${why(i)}</div>${manualButton(i)}</div>`
}
function manualButton(i){
  if(Q[i].o||!complete(r,i))return ''
  if(r.manual[i])return btn('manual:'+i,'اعتمدها وليّ الأمر بالمعنى · تراجُع','textBtn')
  return ok(r,i)?'':btn('manual:'+i,'صياغة مختلفة؟ مراجعة وليّ الأمر','textBtn')
}
function quiz(reset=false){
  screen='quiz'
  const i=r.at,q=Q[i],locked=done(r,i),idx=ids.indexOf(i),last=idx===ids.length-1,exam=r.mode==='exam',count=progress(r,ids)
  const title=modeName(r.mode)+' · '+groups[q.g][1]
  show(`<div class="paperTop">
    <div class="spread"><strong>${title}</strong>${btn('map',icon('grid',18)+' الأسئلة','soft')}</div>
    <div class="row">${bar(count,ids.length)}<span id="position">${ar(idx+1)} من ${ar(ids.length)}</span></div></div>
    <section class="paper">
    <div class="spread"><span class="ref">${ref(i)}</span>${btn('flag',icon('flag',18)+(r.flags[i]?' محدّد':' للمراجعة'),'flag '+(r.flags[i]?'marked':''),`aria-pressed="${!!r.flags[i]}"`)}</div>
    <h2>${parts[q.s][1]}</h2>
    ${i===65?sortBoard(locked):i===59?ordering(locked):q.o?choices(i,locked):slots(i,locked)}
    ${locked?feedback(i):''}
    <div class="spread controls">${btn('prev',icon('back',18)+' السابق','soft',idx===0?'disabled':'')}
    ${exam||locked?btn('next',(last?exam?'مراجعة وتسليم':'النتيجة':'التالي')+icon('go',19),'primary'):btn('check',icon('check')+' تحقّقي','primary',!complete(r,i)?'disabled':'')}</div>
    </section>
    <div class="spread bottom"><small>${!persist?'':exam?'الحلّ مخفي حتى التسليم':'يُحفظ تقدّمكِ على هذا الجهاز'}</small>
    ${exam?btn('submit','تسليم الاختبار','textBtn'):!locked?btn('skip','تخطّي الآن '+icon('go',16),'textBtn'):btn('report','تقدّمي','textBtn')}</div>`,reset)
}
function map(){
  const i=r.at
  modal('خريطة الأسئلة',`<p class="helper">${r.mode==='exam'?'التركوازي للمجاب، والرمادي لما بقي.':'الأخضر للصحيح، والوردي لما يحتاج مراجعة.'} العلم يحدّد أسئلة المراجعة.</p>`+
    groups.map((g,j)=>{
      const a=ids.filter(k=>Q[k].g===j)
      if(!a.length)return ''
      return `<div class="blockTitle">${g[1]}</div><div class="row mapGrid">${a.map(k=>btn('jump:'+k,ar(ids.indexOf(k)+1)+(r.flags[k]?icon('flag',13):''),`${i===k?'here ':''}${done(r,k)?ok(r,k)?'right':'wrong':complete(r,k)?'picked':''}`,`aria-label="السؤال ${ar(ids.indexOf(k)+1)} ${r.flags[k]?'للمراجعة':''}"`)).join('')}</div>`
    }).join('')+`<div class="actions">${btn(r.mode==='exam'?'submit':'report',r.mode==='exam'?'مراجعة وتسليم':'نتيجة التدريب','primary')}</div>`)
}
function submit(){
  const gaps=remaining(r,all),flags=flagged(r,all)
  modal('قبل التسليم',`<p>أجبتِ عن ${ar(66-gaps.length)} من ٦٦. بعد التسليم ستثبت الإجابات وتظهر النتيجة من ٧١.</p>
   ${gaps.length?`<p>سيُحتسب أي فراغ متروك ضمن الأخطاء.</p><div class="row">${gaps.map(i=>btn('jump:'+i,ar(i+1),'soft')).join('')}</div>`:''}
   ${flags.length?`<h3>حدّدتِ للمراجعة</h3><div class="row">${flags.map(i=>btn('jump:'+i,ar(i+1),'tint')).join('')}</div>`:''}
   <div class="actions">${btn('close','العودة للأسئلة','soft')}${btn('finish','تسليم وتصحيح','primary')}</div>`)
}



function own(i){
  const a=r.a[i]||[]
  if(i===65)return scores(i).map((k,j)=>`<div>${Q[k].p} · ${esc(a[j])||'—'} ${icon(marks(r,i)[j]?'check':'close',15)}</div>`).join('')
  return a.map(v=>esc(v)||'…').join('، ')||'لم تجيبي'
}
function report(reset=true){
  screen='result'
  const wrong=missed(r,ids),marksList=flagged(r,ids),pending=remaining(r,ids),exam=r.mode==='exam',learn=r.mode==='learn',full=ids.length===66
  const answered=ids.filter(i=>done(r,i)),points=earned(r,ids),total=max(ids),finished=r.end||!pending.length
  const g=Q[ids[0]].g
  if(finished&&!learn)r.end=true
  const title=exam?'نتيجة الاختبار':learn?full?'تقدّمي في الواحة':groups[g][1]:modeName(r.mode)
  const freshStart=learn&&!full&&g<8&&finished?btn('stage:'+(g+1),'المحطة التالية '+icon('go'),'primary'):''
  let view=reviewFilter==='miss'&&wrong.length?wrong:reviewFilter==='flag'&&marksList.length?marksList.filter(i=>done(r,i)):answered
  const sum=groups.map(([,name],j)=>{
    const a=ids.filter(i=>j===Q[i].g)
    if(!a.length)return ''
    return `<div class="summaryRow"><span>${name}</span>${bar(earned(r,a),max(a))}<b>${ar(earned(r,a))} / ${ar(max(a))}</b></div>`
  })
  show(`<section class="paper results">
   <div class="scoreLine"><div class="medal" style="--score:${points*360/total}deg"><strong>${ar(points)} <small>من ${ar(total)}</small></strong></div>
   <div><span class="ref">${finished?points===total?'أحسنتِ، أتممتِها بإتقان!':'أحسنتِ المحاولة يا سكينة':'يمكنكِ المتابعة من حيث توقّفتِ'}</span>
   <h1>${title}</h1>
   <div>${finished?`حصلتِ على ${ar(Math.round(points*100/total))}٪ من النقاط`:`بقي ${ar(pending.length)} من ${ar(ids.length)}`}</div></div></div>
   ${ids.includes(65)?'<p class="helper">لكل سؤال نقطة، وفي لوحة التصنيف نقطة لكل بطاقة من الست.</p>':''}
   ${full?`<details class="summary" open><summary>نتيجتي في كل محطة</summary>${sum.join('')}</details>`:''}
   <div class="actions">${!finished?btn('jump:'+pending[0],'أكملي التدريب '+icon('go'),'primary'):freshStart}
   ${wrong.length?btn('retry',icon('redo')+' تدرّبي على الأخطاء ('+ar(wrong.length)+')','tint'):''}
   ${marksList.length?btn('flags',icon('flag')+' الأسئلة المحدّدة','soft'):''}
   ${finished?btn(learn?'resetLearn':exam?'resetExam':r.mode==='quick'?'quick':'repeat',exam?'اختبار جديد':learn?full?'إعادة التدريب كاملًا':'إعادة المحطة':r.mode==='quick'?'خمسة أخرى':'إعادة المحاولة','soft'):''}
   ${btn('home',icon('palm')+' الواحة','soft')}</div>
   ${answered.length?`<div class="spread heading"><h2>دفتر المراجعة</h2>${btn('flash',icon('book',18)+' بطاقات تذكّر','pale')}</div>
   <div class="row filters">${btn('filter:all','الكل','chip',`aria-pressed="${view===answered}"`)}
   ${wrong.length?btn('filter:miss','أخطائي','chip',`aria-pressed="${view===wrong}"`):''}
   ${marksList.some(i=>done(r,i))?btn('filter:flag','المحدّدة','chip',`aria-pressed="${reviewFilter==='flag'}"`):''}</div>
   ${view.map(i=>`<details class="reviewItem"><summary><span class="${ok(r,i)?'tick':'cross'}">${icon(ok(r,i)?'check':'redo',18)}</span>
   <span><small>${ref(i)}</small>${i===65?'تصنيف أفعال الوضوء':Q[i].p.replaceAll('[فراغ]','…')}</span></summary>
   <div class="myAnswer">إجابتكِ · ${own(i)}</div><div class="solution">النموذج · ${answerKey(i)}</div>
   <p>${why(i)}</p>${manualButton(i)}</details>`).join('')}`:''}
   </section>`,reset)
}
function flash(k){
  let cards=ids.filter(i=>done(r,i))
  if(reviewFilter==='miss'&&missed(r,ids).length)cards=missed(r,ids)
  if(reviewFilter==='flag'&&cards.some(i=>r.flags[i]))cards=flagged(r,cards)
  const i=cards[k]
  lastCard=k
  modal(`تذكّري · ${ar(k+1)} من ${ar(cards.length)}`,`<div class="flash">
  <div class="ref">${parts[Q[i].s][1]}</div>
  <h3>${i===65?scores(i).map(v=>Q[v].p).join('، '):Q[i].p.replaceAll('[فراغ]','…')}</h3>
  ${Q[i].s===5?'<p>هل يصحّ التطهّر به؟</p>':''}
  <details><summary>أجيبي بصوتكِ ثم اكشفي الحلّ</summary><div class="solution">${answerKey(i)}</div><p>${why(i)}</p></details></div>
  <div class="spread">${btn('cardPrev','السابق','soft',k===0?'disabled':'')}${k===cards.length-1?btn('close','انتهيتُ','primary'):btn('cardNext','التالي '+icon('go'),'primary')}</div>`)
}
function launchExam(){
  r=S.exam;ids=all
  if(r.end){reviewFilter='miss';report();return}
  start(r,all,r.at)
}
function retry(list){
  if(!list.length)return
  S.retry=fresh('retry',list);start(S.retry,list)
}
function quick(){
  let pool=all.slice(0,65),list=[]
  const candidates=missed(S.learn,pool)
  if(candidates.length)list.push(candidates[Math.floor(Math.random()*candidates.length)])
  pool=pool.filter(i=>!list.includes(i))
  while(list.length<5)list.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])
  S.quick=fresh('quick',list);start(S.quick,list)
}
function stage(g){
  r=S.learn;ids=groupIDs(g);reviewFilter='miss'
  if(lit(g))return report()
  start(r,ids,ids.includes(r.at)&&!done(r,r.at)?r.at:undefined)
}
function check(){
  if(!complete(r,r.at)||done(r,r.at)||r.mode==='exam')return
  r.checked[r.at]=true
  tone(ok(r,r.at));quiz()
  $('.feedback').scrollIntoView({block:'nearest'})
  $('.controls .primary').focus({preventScroll:true})
}
function advance(skip=false){
  const idx=ids.indexOf(r.at)
  if(idx<ids.length-1)return go(ids[idx+1])
  if(r.mode==='exam')return submit()
  const pending=remaining(r,ids)
  if(pending.length&&!skip)return go(pending[0])
  reviewFilter='miss';report()
}
function inputValues(i){
  return [...(r.a[i]||Array(i===65?6:correct(i).length).fill(''))]
}
function change(a){
  if(done(r,r.at))return
  r.a[r.at]=a
  quiz()
}
function moveTo(k){
  if(!ids.includes(k))return
  if(r===S.learn&&ids.length===66)ids=groupIDs(Q[k].g)
  go(k)
}
document.addEventListener('input',e=>{
  if(!e.target.hasAttribute('data-input')||done(r,r.at))return
  const i=r.at, a=inputValues(i)
  a[+e.target.dataset.input]=e.target.value
  r.a[i]=a;save()
  const b=$('[data-do="check"]')
  if(b)b.disabled=!complete(r,i)
  const meter=$('.paperTop .bar')
  if(meter)meter.outerHTML=bar(progress(r,ids),ids.length)
})
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]')
  if(!b||b.disabled)return
  const [op,val]=b.dataset.do.split(':'),k=Number(val)
  if(panel.open&&!['flash','cardPrev','cardNext'].includes(op))panel.close()
  const i=r.at,q=Q[i],a=inputValues(i)
  switch(op){
    case 'home':home();break
    case 'sound':S.sound=!S.sound;renderHeader();save();if(S.sound)tone();break
    case 'size':S.large=!S.large;renderHeader();save();break
    case 'help':modal('كيف أستخدم الواحة؟',`<h3>التدريب</h3><p>اختاري أي محطة ثم ثبّتي إجابتكِ بالضغط على «تحقّقي». اقرئي التفسير قبل الانتقال. يضيء الفانوس عند إتمام المحطة، ويمكنكِ التدرب على الأخطاء في جولة منفصلة.</p><h3>الاختبار الكامل</h3><p>تظهر الأسئلة بترتيب الورقة من دون تلميحات أو بنك كلمات. غيّري إجابتكِ قبل التسليم واستعملي العَلَم للعودة إلى أي سؤال. لكل محاولة نتيجتها المستقلة.</p><h3>تحدّي الخمسة</h3><p>جولة قصيرة تضمّ سؤالًا من أخطائكِ في التدريب إن وُجد ضمن أول ٦٥ سؤالًا. من دفتر المراجعة جرّبي بطاقات التذكّر من دون خيارات.</p><p>يُحفظ تقدّمكِ في هذا المتصفح على هذا الجهاز. الزر «ع+» يكبّر النص، ومكبّر الصوت يتحكم في النغمات.</p>`);break
    case 'info':modal('نموذج الفترة الثانية',`<p>الدراسات الإسلامية للصف الرابع الابتدائي، الفصل الأول. تشمل الواحة أسئلة الصفحات الخمس في عشرة أقسام، موزّعة على تسع محطات.</p><p>تنتقل الورقة من ١٣ إلى ١٥ في اختيارات الفقه، ومن ٣ إلى ٥ في السؤال الثاني منه. حافظنا على أرقام البنود كما في الورقة مع تنقيح إملائي يسير.</p><p>المجموع التدريبي ٧١ نقطة في ٦٦ شاشة. لوحة التصنيف تضم ست بطاقات. عند اختلاف صياغة الإجابة الكتابية يمكن لوليّ الأمر اعتماد المعنى بعد التصحيح.</p>`);break
    case 'stage':stage(k);break
    case 'fullReport':r=S.learn;ids=all;reviewFilter='miss';report();break
    case 'exam':launchExam();break
    case 'quick':if(S.quick&&!S.quick.end)start(S.quick,S.quick.ids,S.quick.at);else quick();break
    case 'resume':start(S.retry,S.retry.ids,S.retry.at);break
    case 'learnMiss':retry(missed(S.learn,all));break
    case 'learnFlags':retry(flagged(S.learn,all));break
    case 'choose':change([q.o[k]]);break
    case 'type':typing=true;quiz();$('.inputWrap input')?.focus();break
    case 'bank':typing=false;quiz();break
    case 'field':field=k;quiz();break
    case 'word':a[field]=bank(i)[k];field=a.indexOf('')<0?(field+1)%a.length:a.indexOf('');change(a);break
    case 'clear':delete r.a[i];field=0;quiz();break
    case 'step':change([...(r.a[i]||[]),q.o[k]]);break
    case 'unstep':a.splice(k,1);change(a);break
    case 'card':field=k;quiz();break
    case 'bin':a[field]=q.o[k];field=a.indexOf('')<0?field:a.indexOf('');change(a);break
    case 'remove':a[field]='';change(a);break
    case 'prev':go(ids[ids.indexOf(i)-1]);break
    case 'next':advance();break
    case 'skip':advance(true);break
    case 'flag':r.flags[i]=!r.flags[i];quiz();break
    case 'check':check();break
    case 'map':map();break
    case 'jump':moveTo(k);break
    case 'submit':submit();break
    case 'finish':r.end=true;reviewFilter='miss';tone();report();break
    case 'report':reviewFilter='miss';report();break
    case 'filter':reviewFilter=val;report(false);break
    case 'flash':flash(0);break
    case 'cardPrev':flash(lastCard-1);break
    case 'cardNext':flash(lastCard+1);break
    case 'retry':retry(missed(r,ids));break
    case 'flags':retry(flagged(r,ids));break
    case 'repeat':retry(ids);break
    case 'manual':modal('مراجعة وليّ الأمر',`<p>إجابة سكينة</p><div class="myAnswer">${own(k)}</div><p>إجابة النموذج</p><div class="solution">${answerKey(k)}</div>
    <p>${r.manual[k]?'هل تريد إلغاء الاعتماد والرجوع إلى التصحيح الآلي؟':'هل الإجابة صحيحة بالمعنى وتحتوي كل الأجزاء المطلوبة؟'}</p>
    <div class="actions">${btn('approve:'+k,r.manual[k]?'إلغاء الاعتماد':'اعتماد الإجابة صحيحة','primary')}${btn('close','رجوع','soft')}</div>`);break
    case 'approve':r.manual[k]=!r.manual[k];if(screen==='result')report(false);else quiz();break
    case 'resetLearn':case 'resetExam':modal('بدء محاولة جديدة',`<p>سيُمسح تقدّم ${r.mode==='exam'?'الاختبار الكامل فقط':ids.length===66?'التدريب في المحطات التسع فقط':'هذه المحطة فقط'}. هل نبدأ من جديد؟</p><div class="actions">${btn('close','احتفظي بإجاباتي','soft')}${btn('restart','ابدئي من جديد','tint')}</div>`);break
    case 'restart':
      if(r.mode==='exam'){S.exam=fresh('exam');launchExam()}
      else{
        ids.forEach(j=>['a','manual','checked','flags'].forEach(k=>delete r[k][j]))
        r.at=ids[0];stage(Q[r.at].g)
      }break
  }
})
save()
if(new URLSearchParams(location.search).get('mode')==='exam')launchExam()
else home()


