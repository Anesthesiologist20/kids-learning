"use strict";
// The four original handouts share the final's player and navigation.
// IDs stay in worksheet order, including the three numbered sections of Unit 3B.
const finalRevision = (() => {
  const sheets = finalWorksheets;
  const originals = sheets.flatMap(sheet => sheet.items);
  const items = sheets.flatMap((sheet, index) => sheet.items.map(q => ({...q, sheet:index})));
  const key = "sakinah-final-34-teacher-v1";
  const all = items.map((_,i) => i);
  const ids = n => n === -1 ? all : all.filter(i => items[i].sheet === n);
  const personal = q => q.kind === 'own' || q.kind === 'personal';
  const filled = (obj, i) => !!obj[i]?.trim();
  const equal = (a,b) => norm(a).replace(/[’‘]/g,"'") === norm(b).replace(/[’‘]/g,"'");
  const right = (i,v) => !!v?.trim() && (personal(items[i]) || equal(v, items[i].answer));
  const missed = n => ids(n).filter(i => !personal(items[i]) && Object.hasOwn(state.last,i) && !right(i,state.last[i]));
  let state = {sessions:{},last:{},best:{},auto:true}, run;
  try {
    const old = JSON.parse(localStorage.getItem(key));
    if (old?.sessions && old.last && old.best) state = old;
  } catch {}
  function persist(){
    try { localStorage.setItem(key,JSON.stringify(state)); }
    catch { $("storage").textContent="تعذّر حفظ التقدّم على هذا الجهاز"; }
  }
  const count = r => r.ids.filter(i => filled(r.a,i)).length;
  const current = () => run.ids[run.at];
  const locked = i => run.done || (run.mode === 'train' && filled(run.a,i));
  const mode = r => r.retry ? 'إعادة الأخطاء' : r.mode === 'test' ? 'اختبار' : 'تدريب';
  const meter = (n,total) => `<div class="meter"><i style="width:${100*n/total}%"></i></div>`;
  const button = (fn,label,css='ghost',attr='') =>
    `<button class="btn ${css}" onclick="finalRevision.${fn}" ${attr}>${label}</button>`;
  const back = () => '<button class="backlink" onclick="study(3)">مراجعة الفاينل ←</button>';
  const head = title => `<div class="row sectionTitle"><h2>${title}</h2>${back()}</div>`;
  const pdf = n => `<a class="btn ghost mini" href="revision/${sheets[n].file}.pdf" target="_blank" rel="noopener">ورقة المعلمة الأصلية · PDF</a>`;
  const audio = (track,label='',id='') => {
    const list=JSON.stringify(track);
    return button(`play(${list},this)`,icon('audio')+label,label?'soft mini':'round fr-audio',
      `aria-label="${label||'استمعي'}" ${id?'id="'+id+'"':''}`);
  };
  function play(tracks,b){
    talk(tracks,b,'revision/heart',id=>{
      root.querySelector('.fr-speaking')?.classList.remove('fr-speaking');
      const line = root.querySelector('[data-line="'+id+'"]');
      if (!line) return;
      line.classList.add('fr-speaking');
      const pos=line.getBoundingClientRect();
      if(pos.top<(root.querySelector(".fr-player")?.offsetHeight||0) || pos.bottom>innerHeight)line.scrollIntoView({block:'center',behavior:'smooth'});
    });
  }
  function retryButton(n){
    const nmiss=missed(n).length;
    return nmiss ? button('retry('+n+')','أعيدي الأخطاء ('+nmiss+')','gold') : '';
  }
  const thumbs=['past.png','ever.png','','7.png'];
  const palette=['#08675f','#23658d','#7053a6','#9b502c'];
  function dashboard(){
    const cards = sheets.map((sheet,n)=>{
      const r=state.sessions[n],wrong=missed(n).length;
      const total=sheet.items.length,done=r?count(r):0;
      const tag=r?.done?'النتيجة':r?'كمّلي':'ابدئي';
      const art=thumbs[n]?`<img src="revision/${thumbs[n]}" width="68" height="68" alt="">`:
          '<span class="fr-stamp" dir="ltr">Aa</span>';
      return `<button class="panel fr-card" onclick="finalRevision.ready(${n})" style="--accent:${palette[n]}">
        <span class="fr-name">${art}<span><small dir="ltr">${sheet.category} · 0${n+1}</small>
          <strong dir="ltr">${esc(sheet.short)}</strong></span></span>
        ${meter(done,total)}
        <span class="row"><b>${tag} ←</b><small>${wrong?'للمراجعة '+wrong:r?mode(r):'تدريب أو اختبار'}</small><bdi>${done} / ${total}</bdi></span>
      </button>`;
    }).join('');
    const done=sheets.reduce((sum,_,n)=>sum+(state.sessions[n]?count(state.sessions[n]):0),0);
    return `<section class="hero fr-hero"><div><div class="kicker">FINAL EXAM REVISION</div>
       <h1>أوراق المعلمة</h1><p>ابدئي بتصريف الأفعال يا سكينة، ثم راجعي بقية الأوراق.</p></div>
       <div class="fr-total"><bdi>${done} / ${all.length}</bdi><small>من فقرات الأوراق الأربع</small></div></section>
       <verb-pages></verb-pages><div class="row section"><h2>أوراق المراجعة الأربع</h2>${retryButton(-1)}</div>
       <div class="fr-grid">${cards}</div>
       <div class="layer"><span class="sm">لكل ورقة تقدّم مستقل. تقدرين ترجعين لأي سؤال من الخريطة.</span></div>`;
  }
  function quick(s){
    return `<details class="fr-quick"><summary dir="ltr" lang="en">Quick Vocabulary Review</summary>
      <div class="layer">${audio(s.quick.map(row=>row[3]),'استمعي للكلمات والأمثلة')}</div>
      ${s.quick.map(([w,d,e,t],k)=>`<div class="fr-line" dir="ltr" lang="en" data-line="${t}">
        <div><strong>${k+1}. ${esc(w)}:</strong> ${esc(d)} <p>Example: ${esc(e)}</p></div>${audio(t)}</div>`).join('')}</details>`;
  }
  const modes = n => `<div class="fr-actions">
      ${button(`start(${n},'train')`,'تدريب مع تصحيح فوري','primary')}
      ${button(`start(${n},'test')`,'اختبار والتصحيح في النهاية','gold')}</div>`;
  function ready(n){
    const s=sheets[n],r=state.sessions[n];
    const resume=r?`<div class="layer">${button('resume('+n+')',r.done?'شوفي النتيجة':'كمّلي من سؤالك','primary')}
      <bdi>${count(r)} / ${r.ids.length}</bdi> · ${mode(r)}
      ${button('reset('+n+')','محاولة جديدة','ghost mini')}</div>` : modes(n);
    paint('revision',head(s.category==='Grammar'?'القواعد':'المفردات')+`
      <section class="panel fr-ready"><small dir="ltr" lang="en">${esc(s.short)}</small>
      <h2 lang="en" dir="ltr">${esc(s.title)}</h2>
      <p>في التدريب تثبت إجابتك بعد التحقق، وفي الاختبار تقدرين تغيّرينها قبل التسليم.</p>
      ${n===fiction?'<p class="sm">يتغيّر ترتيب الأسئلة والخيارات في كل محاولة جديدة. عند المتابعة يبقى ترتيبك محفوظًا.</p>':''}
      ${resume}
      <div class="layer">${retryButton(n)}${state.best[n]!=null?'<span class="chip">أفضل نتيجة <bdi>'+state.best[n]+' / '+s.items.filter(q=>!personal(q)).length+'</bdi></span>':''}</div>
      ${s.quick?quick(s):''}
      <div class="row section"><h3>فقرات الورقة</h3><span class="chip">${s.items.length}</span></div>
      ${s.sections.map((t,k)=>`<div class="fr-line" lang="en" dir="ltr"><span>${esc(t)}</span><b>${s.items.filter(q=>q.sec===k).length}</b></div>`).join('')}
      ${n===1?'<p class="sm">السؤالان ٧ و٨ من اختيارك، ونتيجتك من ٦ أسئلة.</p>':''}
      <div class="layer">${pdf(n)}<small>تشمل مفتاح الإجابة</small></div></section>`);
  }
  function reset(n){
    modal('محاولة جديدة','<p>ستبدئين هذه الورقة من جديد. تبقى أفضل نتيجة وأخطاؤك للمراجعة.</p>'+modes(n));
  }
  // Sattolo's shuffle moves every item when there are at least two.
  function shuffleCycle(source){
    const order = source.slice();
    for (let j = order.length - 1; j > 0; j--) {
      const k = Math.floor(Math.random() * j);
      [order[j], order[k]] = [order[k], order[j]];
    }
    return order;
  }
  const page82 = sheets.findIndex(s => s.file === 'page-82');
  const fiction = sheets.findIndex(s => s.file === 'unit-3b');
  function questionOrder(list,previous){
    // Move questions within their section, keeping stable IDs for grading and audio.
    const order = list.slice();
    for (const n of [page82, fiction]) {
      if (!list.some(i => items[i].sheet === n)) continue;
      sheets[n].sections.forEach((_,sec) => {
        const group = list.filter(i => items[i].sheet === n && items[i].sec === sec);
        if (group.length < 2) return;
        const prior = (previous || state.sessions[n])?.ids.filter(i => group.includes(i)) || [];
        const shuffled = shuffleCycle(prior.length === group.length ? prior : group);
        group.forEach((id,j) => { order[list.indexOf(id)] = shuffled[j]; });
      });
    }
    return order;
  }
  function questionNumber(i){
    const {sheet,sec,n} = items[i];
    if (sheet !== page82 && sheet !== fiction) return n;
    // Mistake reviews refer back to the numbers in the full attempt.
    const full = run.retry ? state.sessions[sheet] : run;
    if (!full) return n;
    const list = sheet === fiction ? full.ids.filter(id => items[id].sec === sec) : full.ids;
    return list.indexOf(i) + 1;
  }
  function applyOrder(i,order){
    items[i].choices = order.map(k => originals[i].choices[k]);
    items[i].optionsAudio = order.map(k => originals[i].optionsAudio[k]);
  }
  function arrangePictures(previous){
    const pictures = run.ids.filter(i => items[i].sheet === page82 && items[i].kind === 'picture');
    if (!pictures.length) return;
    const orders = run.pictureOrders ??= {};
    // All non-original arrangements of the three words. The picture's position
    // must not give away its answer, even after the pictures have moved.
    const permutations = [[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
    pictures.forEach((i,j) => {
      if (!orders[i]) {
        const q = originals[i];
        const correct = q.choices.indexOf(q.answer);
        const last = previous?.pictureOrders?.[i];
        const neighbor = orders[pictures[j-1]];
        const pool = permutations.filter(p => p[j] !== correct &&
          p.join() !== last?.join() && p.join() !== neighbor?.join());
        orders[i] = pool[Math.floor(Math.random() * pool.length)];
      }
      applyOrder(i,orders[i]);
    });
  }
  // Share one order across each section and move the corresponding audio with it.
  function arrangeGroup(n,kind,key,previous,fresh){
    const group = run.ids.filter(i => items[i].sheet === n && items[i].kind === kind);
    if (!group.length) return;
    const choices = originals[group[0]].choices;
    const original = choices.map((_,j) => j);
    if (n === fiction && fresh) {
      const base = previous?.[key] || original;
      let order = shuffleCycle(base);
      // Invert the cycle if the two shuffles would line up all the answers A–E.
      if (choices.length > 2 && group.length === choices.length &&
          group.every((i,j) => originals[i].answer === choices[order[j]])) {
        order = base.map(k => base[order.indexOf(k)]);
      }
      run[key] = order;
    } else if (n !== fiction && !run[key]) {
      let order = shuffleCycle(original);
      if (order.join() === previous?.[key]?.join()) {
        order = order.map((_,j) => order.indexOf(j));
      }
      run[key] = order;
    }
    // Older Fiction attempts saved only the matching order.
    group.forEach(i => applyOrder(i,run[key] || original));
  }
  const ever = sheets.findIndex(s => s.file === 'have-you-ever');
  function arrangeChoices(previous,fresh=false){
    const prior = previous || (run.retry && state.sessions[fiction]);
    arrangeGroup(fiction,'match','fictionOrder',prior,fresh);
    arrangeGroup(fiction,'tf','truthOrder',prior,fresh);
    arrangeGroup(fiction,'bank','bankOrder',prior,fresh);
    arrangeGroup(ever,'bank','everOrder',previous,fresh);
    arrangePictures(previous);
    persist();
  }
  function start(n,m,redo=false){
    const list = redo?missed(n):ids(n);
    if(!list.length)return study(3);
    const slot = redo?'retry'+n:n;
    const previous = state.sessions[slot];
    run={n,mode:m,ids:questionOrder(list,previous),at:0,a:{},draft:{},flags:{},retry:redo,done:false};
    state.sessions[slot]=run;
    arrangeChoices(previous,true);
    question();
  }
  function retry(n){
    const old=state.sessions['retry'+n];
    if(old&&!old.done){
      const left=old.ids.filter(i=>!right(i,old.a[i]));
      const pending = new Set(missed(n));
      if(left.length===pending.size && left.every(i=>pending.has(i)) && left.some(i=>!filled(old.a,i))){
        run=old;arrangeChoices();return jump(run.ids.findIndex(i=>!filled(run.a,i)));
      }
    }
    start(n,'train',true);
  }
  function resume(n){
    run=state.sessions[n];
    arrangeChoices();
    if(run.done) result(); else question();
  }
  const passageIds=n=>ids(n).filter(i=>items[i].para!==undefined);
  const canRead=n=>!run.retry&&passageIds(n).length>0&&passageIds(n).every(i=>locked(i));
  const gap=(q,v)=>esc(q.prompt).replace(/_{3,}/,()=>`<span class="blank">${v?esc(v):'______'}</span>`);
  function passage(n){
    const s=sheets[n];
    const groups=[];
    if(s.intro)groups.push([{text:esc(s.intro),track:s.introTrack}]);
    for(const i of passageIds(n)){
      const q=items[i];
      const text=locked(i)?esc(q.full):gap(q,run.draft[i]||run.a[i]);
      (groups[q.para]??=[]).push({text,track:q.track,i});
      if(s.aside && q.n===2)groups[q.para].push({text:esc(s.aside),track:s.asideTrack});
    }
    return groups;
  }
  function context(n){
    if(!passageIds(n).length||run.retry)return '';
    return `<details class="fr-context"><summary>عرض القطعة كاملة</summary>
      <section dir="ltr" lang="en"><img alt="" src="revision/${thumbs[n]}" width="105" height="105">
        <h3>${esc(sheets[n].readingTitle||sheets[n].title)}</h3>
        ${passage(n).map(group=>'<p>'+group.map(line=>line.i==null?line.text:
          `<button class="fr-inline ${line.i===current()?'fr-active':''}" onclick="finalRevision.jump(${run.ids.indexOf(line.i)})">${line.text}</button>`).join(' ')+'</p>').join('')}
      </section></details>`;
  }
  function reader(fromResult=false){
    const n=run.n;
    if(!canRead(n))return;
    const groups=passage(n),tracks=groups.flat().map(o=>o.track);
    const goBack=button(fromResult?'result()':'question()','رجوع','ghost mini');
    paint('revision',head('استمعي وردّدي')+`<article class="panel fr-read">
      <div class="row"><h2 dir="ltr" lang="en">${esc(sheets[n].readingTitle||sheets[n].title)}</h2>${goBack}</div>
      <div class="fr-player">${audio(tracks,'القطعة كاملة')}${audio([...tracks,...tracks],'تكرار مرتين')}
      <button class="btn mini ghost" onclick="stopHeart()" aria-label="إيقاف القراءة">■ إيقاف</button></div>
      <p class="sm">اضغطي على أي جملة لتسمعيها وحدها.</p>
      ${groups.map(group=>`<section dir="ltr" lang="en">${group.map(({text,track})=>
        `<button class="fr-line" data-line="${track}" onclick="finalRevision.play(${track},this)"><span>${text}</span>${icon('audio')}</button>`).join('')}</section>`).join('')}
      <div class="layer">${goBack}</div></article>`);
  }
  const smallBank = q => ['bank','picture'].includes(q.kind);
  const letter = j => String.fromCharCode(65+j);
  function choices(q,v,show){
    const bank=smallBank(q),multi=['choice','match'].includes(q.kind);
    const opts=q.choices.map((word,j)=>{
      const selected=equal(word,v);
      const status=show?(personal(q)?selected?'picked':'':word===q.answer?'yes':selected?'no':''):selected?'picked':'';
      return `<button class="pick ${status}" aria-pressed="${selected}" ${show?'disabled':''}
        onclick="finalRevision.select(${j})">${multi?'<b>'+letter(j)+'</b>':''}<span>${esc(word)}</span>${status==='yes'?' ✓':status==='no'?' ✗':''}</button>`;
    }).join('');
    const sound=q.choices.length?audio(q.optionsAudio,bank?'استمعي للكلمات':'استمعي للاختيارات'):'';
    const entry=`id="fr-write" lang="en" dir="ltr" maxlength="180" autocomplete="off" spellcheck="false"
      autocorrect="off" autocapitalize="off" oninput="finalRevision.type(this.value)" aria-label="اكتبي إجابتك"`;
    if(q.kind==='own')return show?'':`<textarea ${entry} rows="2" placeholder="Have you ever…?">${esc(v)}</textarea>`;
    const text=bank&&!show?`<input ${entry} placeholder="…" value="${esc(v)}">`:'';
    const shape=bank?'fr-bank':q.kind==='tf'||q.kind==='personal'||(q.kind==='choice'&&q.sec===0)?'fr-short':'fr-stack';
    return `<div class="fr-options ${shape} ${q.kind==='choice'?'fr-abc':''}" dir="ltr" lang="en">${opts}</div>${text}
      <div class="fr-controls">${sound}${!show&&run.mode==='train'?autoSwitch():''}</div>`;
  }
  function autoSwitch(){
    return `<label class="fr-toggle"><input type="checkbox" ${state.auto?'checked':''} onchange="finalRevision.autoplay(this.checked)">قراءة بعد التحقق</label>`;
  }
  function autoplay(on){state.auto=on;persist();if(!on)stopHeart()}
  function correction(i){
    const q=items[i],v=run.a[i]||'',own=personal(q),ok=right(i,v);
    const label=own?(v?'إجابتك الشخصية':'لم تكتبي إجابة'):ok?'أحسنتِ يا سكينة!':'راجعي الإجابة';
    let solution=q.full,track=q.track;
    if(q.kind==='personal'&&v===q.choices[1]){solution=v;track=q.noTrack}
    const showValue=!!v&&(!ok||q.kind==='own');
    const explain=q.kind==='own'?'مثال المعلمة، راجعي صياغة سؤالك مع أحد والديك.':
      q.kind==='personal'&&!v?'مثال، ويمكنك اختيار أيّ من الإجابتين.':
      q.kind==='match'?letter(q.choices.indexOf(q.answer))+' · '+q.answer:'';
    return `<div class="feedback ${own?'fr-personal':ok?'yes':'no'}" role="status">
      <strong>${label}</strong>${!own&&!v?' · متروك':''}
      ${showValue?`<p>${own?'':'إجابتك '}<bdi dir="ltr" lang="en">${esc(v)}</bdi></p>`:''}
      ${explain?`<p dir="${own?'rtl':'ltr'}">${esc(explain)}</p>`:''}
      <div class="fr-solution" lang="en" dir="ltr" data-line="${track}">${esc(solution)}</div>
      <div class="fr-controls">${audio(track,q.kind==='own'?'استمعي للمثال':'استمعي للحل','fr-solution-audio')}
      ${audio([track,track,track],'تكرار ٣ مرات')}</div></div>`;
  }
  function question(scroll=true){
    const i=current(),q=items[i],s=sheets[q.sheet],show=locked(i),last=run.at===run.ids.length-1;
    const v=show?run.a[i]||'':run.draft[i]||'';
    const display=show&&!personal(q)?q.answer:'';
    const preview=display||v;
    const filledBlank=q.kind==='match'&&preview?letter(q.choices.indexOf(preview)):preview;
    const title=s.sections[q.sec].split('\n').map(esc).join('<br>');
    const canCheck=run.mode==='train'&&!show;
    const flag=run.done?'':button('flag()',icon('flag')+(run.flags[i]?' معلّمة':' علّميها'),run.flags[i]?'gold mini':'ghost mini','id="fr-flag"');
    const number=questionNumber(i);
    const prompt=q.kind==='picture'?`<div dir="ltr" lang="en"><b>${number}.</b></div><img class="fr-picture" src="revision/${q.img}" width="200" height="200" alt="Picture ${number}">`:
      `<div class="fr-prompt" dir="ltr" lang="en">${q.para===undefined?number+'. ':''}${gap(q,filledBlank)}</div>`;
    const previous=q.kind==='personal'?(run.a[i-1]||run.draft[i-1]):'';
    const prior=previous?`<div class="fr-own" dir="ltr" lang="en">${esc(previous)}</div>`:'';
    const task=smallBank(q)?'اختاري الكلمة من الصندوق أو اكتبيها.':q.kind==='match'?'اختاري الحرف مع المعنى المناسب.':'';
    const end=run.done?'result()':'submit()';
    const go=last?end:'jump('+(run.at+1)+')';
    const open=!scroll&&root.querySelector('.fr-context')?.open;
    paint('revision',`<div class="fr-round">
      <div class="row fr-top"><bdi lang="en">${esc(s.short)}</bdi>${back()}</div>
      <div class="row"><div class="tools">${button('map()','الخريطة','ghost mini')}${flag}</div>
        <span class="chip">${run.done?'مراجعة':mode(run)} · <bdi>${run.at+1} / ${run.ids.length}</bdi></span></div>
      <div id="fr-progress">${meter(count(run),run.ids.length)}</div>
      <article class="panel">
        <div class="fr-task" dir="ltr" lang="en">${title}</div>
        ${task&&!show?'<p class="sm">'+task+'</p>':''}
        ${context(q.sheet)}
        ${prior}${prompt}
        ${choices(q,v,show)}
        ${canCheck?button('check()','تحقّقي من الإجابة ✓','gold fr-check','id="fr-check" '+(!v.trim()?'disabled':'')):''}
        ${show?correction(i):''}
        ${canRead(q.sheet)?button('reader()','استمعي للقطعة كاملة','primary fr-check'):''}
        ${run.mode==='test'&&!show?'<p class="sm">تقدرين تغيّرين إجابتك قبل التسليم.</p>':''}
      </article>
      <div class="row fr-nav">${button('jump('+(run.at-1)+')','→ السابق','ghost',run.at?'':'disabled')}
        ${last?'':button(end,run.done?'النتيجة':'إنهاء','soft')}
        ${button(go,last?(run.done?'النتيجة':'تسليم'):'التالي ←','primary','id="fr-next"')}</div>
      </div>`,scroll);
    const box=root.querySelector('.fr-context');
    if(box){
      box.ontoggle=()=>{
        const line=box.querySelector('.fr-active'),panel=box.querySelector('section');
        if(!box.open||!line)return;
        panel.scrollTop+=line.getBoundingClientRect().top-panel.getBoundingClientRect().top-(panel.clientHeight-line.offsetHeight)/2;
      };
      if(open)box.open=true;
    }
  }
  function jump(at){
    if(!Number.isInteger(at)||at<0||at>=run.ids.length)return;
    run.at=at;persist();question();
  }
  function type(v){
    const i=current();
    if(locked(i))return;
    run.draft[i]=v;
    if(run.mode==='test')run.a[i]=v.trim();
    persist();
    root.querySelectorAll('.fr-options .pick').forEach((b,j)=>{
      const selected=equal(items[i].choices[j],v);
      b.classList.toggle('picked',selected);b.setAttribute('aria-pressed',String(selected));
    });
    if($('fr-check'))$('fr-check').disabled=!v.trim();
    $('fr-progress').innerHTML=meter(count(run),run.ids.length);
    for(const blank of root.querySelectorAll('.fr-active .blank,.fr-prompt .blank')){
      const q=items[i];
      const word=q.kind==='match'?letter(q.choices.indexOf(v)):v.trim();
      blank.textContent=word||'______';
    }
  }
  function select(j){
    if(locked(current()))return;
    const v=items[current()].choices[j];
    type(v);if($('fr-write'))$('fr-write').value=v;
  }
  function check(){
    const i=current(),v=run.draft[i]?.trim();
    if(locked(i)||!v||run.mode!=='train')return;
    if(items[i].kind==='own'&&!/^Have\s+you\s+ever\s+[a-z].*\?$/i.test(v)){
      notify('ابدئي بـ Have you ever وأكملي سؤالك بعلامة ?');return;
    }
    run.a[i]=v;state.last[i]=v;persist();question(false);
    root.querySelector('.feedback').scrollIntoView({block:'nearest',behavior:'smooth'});
    if(state.auto&&!personal(items[i]))$('fr-solution-audio').click();
  }
  function flag(){
    if(run.done)return;
    const i=current();run.flags[i]=!run.flags[i];persist();question(false);
  }
  function map(){
    const hidden=run.mode==='test'&&!run.done;
    const groups=[...new Set(run.ids.map(i=>items[i].sheet))];
    const grid=groups.map(n=>{
      const cells=run.ids.map((i,j)=>{
        const q=items[i];if(q.sheet!==n)return '';
        const answered=filled(run.a,i);
        const color=(hidden||personal(q))?(answered?'fr-saved':''):answered||run.done?(right(i,run.a[i])?'yes':'no'):'';
        return `<button class="tile ${color} ${i===current()?'current':''} ${run.flags[i]?'flag':''}"
          onclick="finalRevision.jump(${j})">${ref(i)}</button>`;
      }).join('');
      return `<h3 lang="en" dir="ltr">${esc(sheets[n].short)}</h3><div class="map fr-map" dir="ltr">${cells}</div>`;
    }).join('');
    modal('خريطة الأسئلة',`<p class="sm">${hidden?'البنفسجي للإجابات المحفوظة.':'الأخضر صحيح، والوردي للمراجعة، والبنفسجي لإجابتك الشخصية.'} النجمة للسؤال المعلّم.</p>${grid}`);
  }
  function ref(i){
    const q=items[i];
    return (q.sheet===2?letter(q.sec)+' · ':'')+questionNumber(i);
  }
  function submit(){
    const first=run.ids.findIndex(i=>!filled(run.a,i)),missing=run.ids.length-count(run);
    const unverified=run.mode==='train'&&run.ids.some(i=>filled(run.draft,i)&&!filled(run.a,i));
    modal('تسلّمين إجاباتك؟',`<p>أجبتِ عن ${count(run)} من ${run.ids.length}.</p>
      ${missing?`<p>باقي ${missing} بلا إجابة مؤكدة. ${unverified?'فيه إجابات ما تحققتِ منها.':''}</p>`:''}
      <div class="layer">${missing?button('jump('+first+')','أول سؤال متروك'):''}
      ${button('map()','الخريطة')}${button('finish()','سلّمي الآن','primary')}</div>`);
  }
  const graded = () => run.ids.filter(i=>!personal(items[i]));
  const mark = list=>list.filter(i=>right(i,run.a[i])).length;
  function finish(){
    if(run.done)return;
    run.done=true;
    for(const i of run.ids)if(run.mode==='test'||!filled(run.a,i))state.last[i]=run.a[i]||'';
    if(!run.retry)state.best[run.n]=Math.max(mark(graded()),state.best[run.n]||0);
    persist();result();
  }
  function result(){
    const list=graded(),score=mark(list),blank=list.filter(i=>!filled(run.a,i)).length;
    const own=run.ids.filter(i=>personal(items[i]));
    const links=run.ids.map((i,j)=>{
      const q=items[i],good=right(i,run.a[i]);
      if(!personal(q)&&good&&!run.flags[i])return '';
      const tag=!filled(run.a,i)?'متروك':personal(q)?'إجابة شخصية':good?'معلّم':'للمراجعة';
      return `<div class="fr-line"><span><bdi>${esc(sheets[q.sheet].short)} · ${ref(i)}</bdi><br><small>${tag}</small></span>
        ${button('jump('+j+')','راجعي السؤال','ghost mini')}</div>`;
    }).join('');
    paint('revision',head('نتيجة '+mode(run))+`<section class="panel score">
       <h2 dir="ltr">${run.retry?'Review':esc(sheets[run.n].short)}</h2>
       <strong class="fr-mark" dir="ltr">${score} / ${list.length}</strong>
       <p>${score} صحيحة · ${list.length-score-blank} غير صحيحة · ${blank} متروكة</p>
       ${own.length?'<small>الكتابة الشخصية خارج الدرجة · '+own.filter(i=>filled(run.a,i)).length+' من '+own.length+'</small>':''}
       <div class="fr-actions">${retryButton(run.n)}${button('map()','راجعي الإجابات','primary')}
        ${canRead(run.n)?button('reader(true)','استمعي للقطعة كاملة','soft'):''}
        ${!run.retry?button('reset('+run.n+')','محاولة جديدة'):''}</div>
       ${back()}</section>${links?'<section class="panel"><h3>فقرات للمراجعة</h3>'+links+'</section>':''}`);
  }
  return {dashboard,ready,start,resume,reset,question,check,jump,select,type,map,flag,
    autoplay,play,submit,finish,result,reader,retry};
})();

customElements.define('verb-pages',class extends HTMLElement{
 connectedCallback(){
 const pages=[
 ['Student',56,3,'fly eat be stay','flown eaten been stayed'],
 ['Activity',46,1,'be have make drive','been had made driven'],
 ['Activity',66,1,'eat swim drink be chat use','eaten swum drunk been chatted used']];
 const key='sb4-verbs-v1';
 let saved={};try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
 this.innerHTML=`<style>verb-pages{display:block;margin:18px 0}verb-pages details{padding:12px;background:white;border:1px solid #b4dcd6;border-radius:14px;margin:9px 0}verb-pages summary{cursor:pointer;color:#115452;font-weight:bold;padding:6px}verb-pages img{width:100%;display:block;margin:10px auto}verb-pages label{display:grid;grid-template-columns:5em minmax(0,1fr) 5em;align-items:center;gap:5px;margin:8px 0}verb-pages input{min-width:0;width:100%;box-sizing:border-box;padding:10px;border:1px solid #799aaf;border-radius:9px;font:inherit}verb-pages output{font-weight:bold;color:#116354}verb-pages small{font-size:14px}</style>
 <section class="panel"><h2>تصريف الأفعال · التصريف الثالث</h2><p>افتحي الصفحة، وحلّي فراغات التصريف تحت الصورة. اضغطي على الصورة لتكبيرها.</p>
 ${pages.map(([book,num,q,verbs])=>`<details><summary><bdi>${book} Book · ${num}</bdi> — ${num===56?'الشرح والتطبيق':'تدريب'}</summary>
 <a href="revision/${book}-${num}.png" target="_blank" rel="noopener"><img loading="lazy" alt="${book} Book page ${num}" src="revision/${book}-${num}.png"></a>
 <form><b>تصريف الأفعال · تمرين ${q}</b><div dir="ltr" lang="en">${verbs.split(' ').map((v,j)=>`<label><b>${'abcdef'[j]}. ${v}</b><input autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="30"><output></output></label>`).join('')}</div>
 <div class="fr-actions"><button class="btn primary">تحققي من الإجابات</button><button type="reset" class="btn soft">محاولة جديدة</button></div><p role="status"></p></form></details>`).join('')}</section>`;
 this.querySelectorAll('form').forEach((form,i)=>{
 const answers=pages[i][4].split(' '),fields=[...form.querySelectorAll('input')],status=form.querySelector('p');
 const save=()=>{saved[i]=fields.map(x=>x.value);try{localStorage.setItem(key,JSON.stringify(saved))}catch{}};
 fields.forEach((x,j)=>{x.value=saved[i]?.[j]||'';x.oninput=()=>{x.nextElementSibling.textContent='';status.textContent='';save()}});
 form.onsubmit=e=>{e.preventDefault();let correct=0;fields.forEach((x,j)=>{let ok=x.value.trim().toLowerCase()===answers[j];correct+=+ok;let o=x.nextElementSibling;o.textContent=ok?'✓':x.value.trim()?'✗ '+answers[j]:'—';o.style.color=ok?'#116354':'#ac3823'});status.textContent='الصحيح '+correct+' من '+answers.length;save()};
 form.onreset=()=>{fields.forEach(x=>{x.value='';x.nextElementSibling.textContent=''});status.textContent='';save()};
 });
 }
});