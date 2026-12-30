'use strict';
const screenEl=document.getElementById('screen'), popup=document.getElementById('popup');
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const icons={
 play:'<path d="M7 4v16l13-8z" fill="currentColor"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 back:'<path d="M15 5l-7 7 7 7"/>', next:'<path d="M9 5l7 7-7 7"/>',
 sound:'<path d="M3 9v6h4l5 4V5L7 9zM15 9q3 3 0 6M18 5q7 7 0 14"/>',
 mute:'<path d="M3 9v6h4l5 4V5L7 9zM16 10l5 5m-5 0 5-5"/>',
 more:'<path d="M4 7h4m4 0h8M4 17h9m4 0h3"/><circle cx="10" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
 close:'<path d="M5 5l14 14M19 5 5 19"/>',
 album:'<path d="M20 3H7q-3 0-3 3v13q0 2 3 2h13V3zM4 19q0-2 3-2h13M9 7h6m-6 4h4"/>',
 listen:'<path d="M3 15v-3a9 9 0 0 1 18 0v3M3 14q0-2 2-2h2v8H5q-2 0-2-2zM21 14q0-2-2-2h-2v8h2q2 0 2-2z"/>',
 replay:'<path d="M3 11a9 9 0 1 1 2 7M3 5v6h6"/>',
 house:'<path d="M2 11 12 3l10 8-2 0v10h-6v-7h-4v7H4V11z"/>',
 check:'<path d="M4 12l5 5L20 6" stroke-width="3"/>',
 star:'<path fill="currentColor" d="m12 2 3 7 7 .6-5 5 1 7-6-3.4-6 3.4 1-7-5-5L9 9z"/>',
 map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>',
 full:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
 text:'<path d="M2 19 8 5l6 14M4 14h8m9-2v7m0-4a3 3 0 1 0 0 2"/>',
 paw:'<ellipse cx="4" cy="10" rx="2" ry="2.6"/><ellipse cx="9" cy="6" rx="2" ry="3"/><ellipse cx="15" cy="6" rx="2" ry="3"/><ellipse cx="20" cy="10" rx="2" ry="2.6"/><path d="M6 17q6-11 12 0 2 5-4 3h-4q-6 2-4-3Z"/>'
};
const icon=id=>'<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">'+icons[id]+'</svg>';
const ctl=(action,img,label,cl='round',inner='')=>'<button aria-label="'+label+'" data-act="'+action+'" class="'+cl+'">'+(img?icon(img):'')+inner+'</button>';
const groups=['Find me','Move like me','Find me','Who am I?','Find me','Who am I?','Match me','Match me','Match me','What’s missing?'];
const prompts=[
 ['rabbit',0,'rabbit'],['rabbit',1,'hop'],['fish',3,'swim'],['bird',16,'bird'],['snake',7,'slither'],
 ['horse',16,'horse'],['sheep',11,'wool'],['bird',29,'feathers'],['turtle',14,'shell'],['sheep',18,'sheep']
];
const qids={rabbit:0,fish:2,bird:4,snake:6,horse:8,sheep:10,turtle:13};
const sceneTitles=['Welcome to the park','A hopping rabbit','In the pond','Up in the sky','On the sand','A fast horse','Soft wool','Blue feathers','A hard shell','Animal friends'];
const key='raghd.living.world.1';
const blank=()=>({page:0,completed:[],missed:[],first:[],wrong:[],mistakes:{},tries:{},won:[],listen:0,heard:[],clock:0,caption:true,nature:true,speed:1,pace:1.2,listens:0,cycles:0});
let storageOK=true, db=blank();
try{Object.assign(db,JSON.parse(localStorage.getItem(key)||'{}'))}catch{storageOK=false}
function save(){try{localStorage.setItem(key,JSON.stringify(db))}catch{storageOK=false}}
function add(arr,n){if(!arr.includes(n))arr.push(n)}
function remove(arr,n){if(arr.includes(n))arr.splice(arr.indexOf(n),1)}
function notify(msg){const n=$('#note');n.hidden=false;n.textContent=msg;clearTimeout(notify.timer);notify.timer=setTimeout(()=>n.hidden=true,2450)}
function shuffle(arr){let a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function html(btn){
  screenEl.innerHTML=btn;
  screenEl.scrollTop=0;
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let phase='home',mode='quest',page=0,line=0,token=0,offset=0,paused=false,review=[],game=null,extra=false;
let activeAt=performance.now(), lastTap=Date.now(),lastDialog='', currentAnimal='',doneCallback=null;
sound.settings(db);
function clock(){
  const now=performance.now();
  if(!document.hidden && (phase==='story'||phase==='play'||phase==='album')&&!popup.open&&Date.now()-lastTap<90000)
    db.clock+=Math.min(10,(now-activeAt)/1000);
  activeAt=now;
}
setInterval(()=>{clock();if(phase!=='home')save()},5000);
function stop(){token++;sound.stop();$('#note').hidden=true;return token}
function reset(to){clock();stop();phase=to;offset=0;paused=false;popup.close();sound.hush();save()}
function ensureHistory(){if(!history.state?.living)history.pushState({living:true},'',location.pathname+location.search+'#play')}
function home(){
  reset('home');review=[];extra=false;game=null;
  const all=db.completed.length===10;
  const button=all?(db.missed.length?'Review Adventure':'Play Again'):(db.completed.length||db.page)?'Continue Adventure':'Start Adventure';
  html('<section class="home">'+
    '<div class="vista">'+meadow([['rabbit',{x:47,y:71,size:18}],['bird',{x:88,y:38,size:13}],['sheep',{x:68,y:51,size:14}],['fish',{x:83,y:78,size:16}],['turtle',{x:62,y:71,size:13}]],'hello')+
    '<div class="logo"><h1><span>Raghd’s</span><b>Living World</b></h1></div></div>'+
    '<header class="edge"><a class="glass" href="../../raghd/" aria-label="Back to Raghd">'+icon('back')+'رغد</a>'+ctl('parent','more','Parents','glass','للأهل')+'</header>'+
    '<div class="homebase"><div class="homebuttons">'+
    ctl('start','play',button,'gold main-cta','<span>'+button+'</span>')+
    '<div class="alt">'+ctl('listen','listen','Listen to Story','soft','<span>Listen to Story</span>')+
    ctl('album','album','My Animals','soft','<span>My Animals</span><em>'+db.won.length+'/7</em>')+'</div></div></div></section>');
  if(!storageOK)notify('التقدّم مؤقت لأن الحفظ على هذا الجهاز غير متاح');
  // The app remains silent until a gesture.
}
function again(){
  db.completed=[];db.wrong=[];db.first=[];db.page=0;db.missed=[];delete db.missing;save();start('quest',0);
}
function start(choice,at){
  ensureHistory();mode=choice;extra=false;lastTap=Date.now();
  if(mode==='quest'&&db.completed.length===10&&at===undefined){if(db.missed.length){review=db.missed.slice();challenge(review[0])}else again();return}
  showScene(at??(choice==='listen'?db.listen:db.page));
}
function frameHeader(){
  return '<header class="edge storyhead">'+ctl('home','house','Home','round glass')+
  '<button class="glass counter" aria-label="Adventure map" data-act="map">'+icon('map')+'<span>'+ (page+1)+' / 10</span>'+
  '<span class="route">'+sceneTitles.map((_,i)=>'<i class="'+(i===page?'now':(mode==='listen'?db.heard:db.completed).includes(i)?'seen':'')+'"></i>').join('')+'</span></button>'+
  '<div class="end">'+ctl('captions','text','Toggle captions','round glass'+(db.caption?'':' off'))+ctl('full','full','Full screen','round glass')+
  ctl('parent','more','Parents','round glass')+'</div></header>';
}
function sceneControls(){
 return '<nav class="controls">'+ctl('prev','back','Previous scene')+ctl('repeat','replay','Replay scene')+
  ctl('pause','pause','Pause','round gold')+ctl('next','next',mode==='listen'?'Next scene':'Play the challenge')+'</nav>'
}
function setPause(yes){
  paused=yes;let b=$('[data-act=pause]');if(!b)return;
  b.innerHTML=icon(yes?'play':'pause');b.setAttribute('aria-label',yes?'Resume':'Pause');
  $('.stage')?.classList.toggle('paused',yes);
}
function showScene(n){
  if(n>9){finish();return}
  reset('story');game=null;page=Math.max(0,n);line=page*2;offset=0;
  if(mode==='listen')db.listen=page;else db.page=page;
  save();sound.ambient();sound.preload('tale','words','play','wild');
  if(page<9){let im=new Image();im.src=picture(page+1)}
  const found=[...new Set(spots[page].map(hit=>hit[0]))];
  const strip='<div class="discoveries"><div>Touch an animal</div><div>'+found.map(a=>'<button aria-label="Explore '+a+'" data-act="explore" data-id="'+a+'">'+sprite(a)+'</button>').join('')+'</div></div>';
  html('<section class="stage" style="--bg:url('+picture(page)+')">'+
    '<div class="sceneName">'+sceneTitles[page]+'</div><div class="artSpace">'+illustrated(page)+'</div>'+frameHeader()+
    '<footer class="lower"><div class="caption" aria-live="polite"></div>'+sceneControls()+'</footer>'+strip+'</section>');
  $('[data-act=prev]').disabled=page===0;
  readLine();
}
function wordsFor(i){
  return CUES['s'+i][3].split(' ').map((t,j)=>{
    const k=t.toLowerCase().replace(/[^a-z]/g,'');
    return '<button data-act="word" data-id="'+k+'" data-word="'+j+'" class="word'+(meanings[k]?' keyword':'')+'">'+t+'</button>'
  }).join(' ');
}
async function readLine(){
  lastTap=Date.now();const ticket=stop();setPause(false);
  let cue=CUES['s'+line];
  if(offset>=cue[2]-.02)offset=0;
  const box=$('.caption');box.hidden=!db.caption;box.innerHTML=wordsFor(line);
  let current=-1, words=$$('.word');
  const ok=await sound.say('s'+line,t=>{
    offset=t;let idx=cue[4].filter(s=>s<=t*100).length-1;
    if(idx!==current){words[current]?.classList.remove('lit');words[idx]?.classList.add('lit');current=idx}
  },offset);
  if(ticket!==token)return;
  if(!ok){setPause(true);return}
  offset=0;words.forEach(x=>x.classList.remove('lit'));
  await sleep(db.pace*1000);
  if(ticket!==token)return;
  if(line%2===0){line++;readLine();return}
  add(db.heard,page);save();advance();
}
function advance(){
  if(mode==='listen'){
    if(page===9){db.listen=0;db.listens++;finish()}else showScene(page+1)
  }else challenge(page)
}
function pauseReading(){stop();setPause(true);$$('.word.lit').forEach(w=>w.classList.remove('lit'))}
function tapWord(button){
  const wasSpeaking=!paused;pauseReading();$('.discover')?.remove();
  const key=button.dataset.id, idx=Number(button.dataset.word);
  const [file,base,dur,_,mark]=CUES['s'+line];
  const a=Math.max(0,mark[idx]/100-.04), b=mark[idx+1]?mark[idx+1]/100:dur;
  const entry=meanings[key]?key:[file,base+a,b-a];
  if(wasSpeaking)offset=a;
  const ticket=token;button.classList.add('lit');
  if(meanings[key])notify(titleCase(key)+' · '+meanings[key]);
  sound.say(entry).then(()=>{if(ticket===token)button.classList.remove('lit')});
}
function touchPicture(btn){
  const animal=btn.dataset.id;pauseReading();
  const previous=$('.discover');if(previous)previous.remove();
  const view=$('.illustrated'), tip=document.createElement('div');
  const x=Math.min(79,Math.max(21,parseFloat(btn.style.left))),y=Math.min(72,Math.max(31,parseFloat(btn.style.top)));
  tip.className='discover';tip.style.cssText='left:'+x+'%;top:'+y+'%';
  tip.innerHTML=sprite(animal)+'<strong>'+titleCase(animal)+' · '+meanings[animal]+'</strong>';
  view.append(tip);act(tip,animal,true,true);sound.say(animal);
  setTimeout(()=>tip.remove(),2100);
}
function newQuestion(n,kind){
  let [a,q,skill]=prompts[n], type=groups[n], choices=animals.slice();
  if(n===9&&!kind){
    choices=(!extra&&db.missing)||shuffle(animals).slice(0,4);
    if(!extra)db.missing=choices.slice();
    a=choices[0];skill=a;
  }
  if(kind){a=kind;q=qids[a];skill=a;type='Find me'}
  if(type==='Move like me') choices=['bird','fish','rabbit','sheep'];
  if(type==='Who am I?')choices=['horse','sheep','snake','bird'];
  if(type==='Match me') choices=['rabbit','sheep','turtle','bird'];
  return {a,q,skill,type,n,choices:shuffle(choices),count:0,solved:false,quiet:false,ready:false,show:false};
}
function challenge(n,kind,mini=false){
  reset('play');page=n;extra=!!kind||mini;game=newQuestion(n,kind);
  if(!extra&&!review.length){db.page=n;save()}
  showGame();
}
function gameBar(){
  return '<header class="edge">'+ctl(extra?'album':'home','back',extra?'My Animals':'Home','round glass')+
  '<span class="glass gameType">'+(review.length?'Try once more':game.type)+'</span>'+
  '<span class="glass earned">'+icon('album')+db.won.length+' / 7</span></header>'
}
function showGame(){
  const g=game;
  const matching=g.type==='Match me', missing=g.type==='What’s missing?';
  let content=meadow(g.choices,'choose');
  if(matching){
    const mat=g.skill;
    content+='<button class="sample" data-act="sample" data-id="'+mat+'" aria-label="'+mat+'">'+sprite(mat)+'</button>'
  }
  html('<section class="stage game" style="--bg:url(media/garden.webp)"><div class="artSpace">'+content+'</div>'+gameBar()+
    '<footer class="lower"><div class="prompt" aria-live="polite"></div><div class="feedback"></div>'+
    '<div class="tools">'+ctl('hear','sound','Hear again','smallbtn','Listen again')+
    (extra||review.length?'':ctl('backstory','replay','Repeat the story','smallbtn','Story'))+'</div></footer></section>');
  if(matching){attachDrag();$('.feedback').textContent='المسي الحيوان المناسب أو اسحبي الصورة إليه'}
  if(!missing)g.ready=true;
  speakQuestion();
}
function askText(q){$('.prompt').textContent=CUES['q'+q][3]}
async function speakQuestion(){
  const g=game,id=stop();
  if(g.solved)return;
  if(g.show){sound.say(g.a);return}
  const live=()=>id===token && game===g;
  if(g.type==='What’s missing?'){
    g.ready=false;
    $('.choices')?.remove();
    const hidden=$('.meadow [data-id="'+g.a+'"]');hidden.classList.remove('gone');
    askText(17);await sound.say('q17');if(!live())return;
    await sleep(2400);if(!live())return;
    hidden.classList.add('gone');
    const cards=document.createElement('div');cards.className='choices';
    cards.innerHTML=g.choices.map(a=>'<button aria-label="'+titleCase(a)+'" data-act="choose" data-id="'+a+'">'+sprite(a)+'</button>').join('');
    $('.feedback').after(cards);g.ready=true;
  }
  askText(g.q);
  if(g.type==='Who am I?')g.ready=false;
  await sound.say('q'+g.q);if(!live())return;
  if(g.type==='Who am I?'){
    g.ready=true;let ok=await sound.sfx(g.a,true);
    if(!live())return;
    if(!ok){askText(qids[g.a]);sound.say('q'+qids[g.a])}
  }
}
function attachDrag(){
  const el=$('.sample');let start=null;
  el.onpointerdown=e=>{
    if(game.solved)return;start=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId);
  };
  el.onpointermove=e=>{
    if(!start)return;
    el.style.transform='translate(calc(-50% + '+(e.clientX-start[0])+'px),calc(-50% + '+(e.clientY-start[1])+'px))';
  };
  el.onpointercancel=()=>{el.style.transform='';start=null};
  el.onpointerup=e=>{
    if(!start)return;let dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;el.style.transform='';
    if(Math.abs(dx)+Math.abs(dy)<9)return;
    const target=document.elementsFromPoint(e.clientX,e.clientY).map(x=>x.closest('[data-act=choose]')).find(Boolean);
    el.dataset.dragged='yes';setTimeout(()=>el.dataset.dragged='',160);
    if(target)choose(target);
  };
}
function record(g,correct){
  const item=g.skill;
  db.result??={};db.result[item]=correct?(g.show?'بعد تلميح':g.count?'بعد محاولات':'مستقلة'):"تتدرّب";
  db.tries[item]=(db.tries[item]||0)+1;
  if(!correct)db.mistakes[item]=(db.mistakes[item]||0)+1;
  if(!extra&&!review.length&&!db.completed.includes(page)){
    if(!correct){add(db.missed,page);add(db.wrong,page)}
    else if(!db.wrong.includes(page))add(db.first,page);
  }
  if(correct){
    add(db.won,g.a);
    if(!extra){
      add(db.completed,page);
      if(!review.length&&db.completed.length<10)db.page=page<9?page+1:sceneTitles.findIndex((_,i)=>!db.completed.includes(i));
      if(review.length&&g.count===0)remove(db.missed,page);
    }
  }else if(!extra)add(db.missed,page);
  save();
}
async function choose(btn){
  const g=game;
  if(!g||!g.ready||g.quiet||btn.classList.contains('gone'))return;
  if(g.solved){stop();act(btn,btn.dataset.id);sound.say(btn.dataset.id);return}
  if(g.show&&btn.dataset.id!==g.a){sound.say(g.a);return}
  if(g.type==='What’s missing?'&&!btn.closest('.choices')){notify('اختاري من الصور في الأسفل');return}
  const animal=btn.dataset.id,correct=animal===g.a;
  const ticket=stop(),alreadyOwned=db.won.includes(g.a);g.quiet=true;
  record(g,correct);
  if(!correct){
    g.count++;$('.feedback').textContent='● '.repeat(g.count)+'○ '.repeat(3-g.count);
    btn.classList.remove('shake');void btn.offsetHeight;btn.classList.add('shake');
    if(g.count<3){
      $('.prompt').textContent="Let’s try again.";
      await sound.say('q24');if(ticket!==token)return;
      askText(g.q);g.quiet=false;
      if(g.type==='Who am I?')sound.sfx(g.a,true);
      else sound.say('q'+g.q);
      return;
    }
    g.show=true;
    const help=$('.choices [data-id="'+g.a+'"]')||$('.meadow [data-id="'+g.a+'"]');
    help.classList.add('hint');$('.prompt').textContent=titleCase(g.a);
    $('.feedback').textContent='المسي الحيوان المضيء';g.quiet=false;
    sound.say(g.a);
    return;
  }
  g.solved=true;g.quiet=false;
  if(g.type==='What’s missing?'){
    $('.gone')?.classList.remove('gone');$('.choices')?.remove();
  }
  const winner=$('.meadow [data-id="'+animal+'"]');
  $('.sample')?.remove();
  $$('.friend').forEach(b=>{b.classList.remove('hint');if(b!==winner)b.classList.add('soften')});
  winner.classList.add('win');burst(winner);act(winner,animal);
  $('.earned').innerHTML=icon('album')+db.won.length+' / 7';
  $('.prompt').textContent=titleCase(animal)+'!';
  $('.feedback').textContent=alreadyOwned?'Well done!':'Added to My Animals';
  $('.tools').innerHTML=ctl('celebrate','sound','Repeat animal','round')+
    ctl('proceed','next','Continue','gold onward',extra?'My Animals':'Continue');
  await sound.say(animal);if(ticket!==token)return;
  if(g.type==='Move like me'){
    askText(19);$('.feedback').textContent='اقفزي مثل الأرنب';
    act(winner,animal);await sound.say('q19');
  }else await sound.say(g.q===0?'q22':'q23');
}
function proceed(){
  if(!game?.solved)return;
  if(extra){album();return}
  if(review.length){
    review.shift();
    if(review.length)challenge(review[0]);
    else if(db.completed.length===10)finish(true);
    else showScene(db.page);
    return;
  }
  const n=db.completed.length===10?10:(page<9?page+1:sceneTitles.findIndex((_,i)=>!db.completed.includes(i)));
  if(n<10){showScene(n);return}
  db.cycles++;db.page=0;save();
  if(db.missed.length){review=db.missed.slice();challenge(review[0]);return}
  finish(true);
}

function finish(fresh=false){
  reset('finish');review=[];
  const listen=mode==='listen', need=db.missed.length>0;
  if(listen)db.listen=0;
  html('<section class="finish"><div class="paper finishcard"><div class="prize">'+sprite('rabbit')+icon('star')+'</div>'+
   '<h1>'+(listen?'Story time complete!':'Well done, Raghd!')+'</h1>'+
   '<p>'+(listen?'You listened to the animal story.':db.first.length+' / 10 on your first try')+'</p>'+
   (!listen?'<p class="subtitle" dir="rtl">جمعتِ '+db.won.length+' من ٧ حيوانات'+(need?' · بقيت مراجعة '+db.missed.length:'')+'</p>':'')+
   (listen?ctl('start','play','Adventure','gold','Start Adventure'):
   need?ctl('review','replay','Review','gold','Try again'):ctl('album','album','My Animals','gold','My Animals'))+
   '<div class="tools">'+ctl(listen?'relisten':'again','replay','Play Again','soft','Play Again')+ctl('home','house','Home','soft','Home')+'</div></div></section>');
  if(fresh||listen){burst($('.prize'));sound.say('q23')}
  save();
}
function album(){
  reset('album');extra=false;review=[];ensureHistory();
  html('<section class="book"><header class="edge">'+ctl('home','back','Home','round white')+'<span class="pill">'+icon('paw')+db.won.length+' / 7</span>'+ctl('parent','more','Parents','round white')+'</header>'+
    '<h1>My Animals</h1><p dir="rtl">المسي البطاقة لتسمعي الكلمة، أو افتحي قفلها بلعبة.</p>'+
    '<div class="cards">'+animals.map(a=>'<button class="polaroid '+(db.won.includes(a)?'owned':'locked')+'" aria-label="'+titleCase(a)+'" data-id="'+a+'" data-act="card">'+
    '<div>'+sprite(a)+'</div><span>'+titleCase(a)+'</span>'+icon(db.won.includes(a)?'check':'lock')+'</button>').join('')+
    '<button class="polaroid library" data-act="dictionary">'+icon('album')+'<span>My Words</span></button></div>'+
    '<h2>Play together</h2><nav class="arcade">'+[0,3,6,1,9].map(i=>'<button class="soft" data-act="mini" data-id="'+i+'">'+icon(({0:'paw',3:'listen',6:'check',1:'play',9:'replay'})[i])+groups[i]+'</button>').join('')+'</nav></section>');
  sound.preload('words','wild');
}
function modal(content,kind='parent'){
  if(!popup.open && phase==='story'){doneCallback=!paused?'read':'';pauseReading()}
  if(phase!=='story')stop();
  if(phase==='play'&&game)game.quiet=false;
  lastDialog=kind;
  popup.innerHTML='<div class="dialogInner '+kind+'">'+ctl('close','close','Close','round x')+content+'</div>';
  if(!popup.open)popup.showModal();
  popup.scrollTop=0;
}
function closeDialog(){
  stop();popup.close();
  if(phase==='story'&&doneCallback==='read')readLine();
  doneCallback='';
}
function showAnimal(a){
  if(!db.won.includes(a)){challenge(zoo[a].scene,a);return}
  currentAnimal=a;
  modal('<div class="flip"><button class="life" data-act="animate" data-id="'+a+'" aria-label="Play '+a+' animation">'+sprite(a)+'</button></div>'+
   '<h2>'+titleCase(a)+'</h2><div class="arabic" lang="ar">'+meanings[a]+'</div>'+
   '<div class="wordlist">'+[a,...zoo[a].words].map(k=>'<button class="soft" data-act="say" data-id="'+k+'">'+icon('sound')+titleCase(k)+'</button>').join('')+'</div>'+
   '<div class="tools">'+ctl('flip','replay','See the other side','soft','Turn over')+ctl('practice','play','Play','gold','Play')+'</div>','animalCard');
  act($('.life'),a,true,true);sound.say(a);
}
function dictionary(){
  modal('<h2>My Words</h2><div class="dictionary">'+Object.entries(meanings).map(([k,v])=>'<button class="wordline" data-act="say" data-id="'+k+'">'+icon('sound')+titleCase(k)+'<span lang="ar">'+v+'</span></button>').join('')+'</div>','lex');
}
function toggleCard(){
  const a=currentAnimal;
  const t=$('.flip');
  const rev=t.classList.toggle('turned');
  if(rev){
    const i=zoo[a].scene*2;
    t.innerHTML='<button class="reverse" data-act="line" data-id="'+i+'"><img src="'+picture(i/2)+'" alt="">'+icon('sound')+' '+CUES['s'+i][3]+'</button>';
    sound.say('s'+i)
  }else {t.innerHTML='<button class="life" data-act="animate" data-id="'+a+'" aria-label="Play '+a+' animation">'+sprite(a)+'</button>';act($('.life'),a,true,true);sound.say(a)}
}
function mapDialog(){
  modal('<h2>Our adventure</h2><div class="map">'+sceneTitles.map((name,i)=>'<button data-act="jump" class="'+(i===page?'active':'')+'" data-id="'+i+'"><img src="'+picture(i)+'" alt=""><span>'+(i+1)+' · '+name+'</span>'+((mode==='listen'?db.heard:db.completed).includes(i)?icon('check'):'')+'</button>').join('')+'</div>','lex');
}
function parents(){
  clock();save();const stats=Object.keys(db.tries).filter(k=>Object.hasOwn(meanings,k));
  const elapsed=Math.round(db.clock);
  const makeOpts=(opts,name)=>'<div class="toggles">'+opts.map(([v,t])=>'<button data-act="set" data-pref="'+name+'" data-id="'+v+'" aria-pressed="'+(db[name]===v)+'">'+t+'</button>').join('')+'</div>';
  modal('<div lang="ar" dir="rtl"><h2>متابعة رغد</h2>'+
    '<p>القصة بصوت طفل مولّد من ChatGPT</p>'+
    '<h3>سرعة القراءة</h3>'+makeOpts([[.88,'أبطأ'],[1,'بطيء'],[1.13,'عادي']],'speed')+
    '<h3>وقت الترديد بعد كل جملة</h3>'+makeOpts([[.45,'قصير'],[1.2,'وسط'],[3,'٣ ثوانٍ']],'pace')+
    '<h3>أصوات الحديقة والحركة</h3>'+makeOpts([[true,'تشغيل'],[false,'إيقاف']],'nature')+
    '<p class="micro">يبقى صوت الحيوان في لعبة التعرّف بالصوت.</p>'+
    '<div class="report"><b>الجولة الحالية</b><p>المشاهد المكتملة '+db.completed.length+' من ١٠ · صحيحة من أول محاولة '+db.first.length+' · للمراجعة '+db.missed.length+'</p>'+
    '<p>إجمالي وقت النشاط '+Math.floor(elapsed/60)+' د و'+elapsed%60+' ث · البطاقات '+db.won.length+' من ٧</p></div>'+
    (stats.length?'<h3>كل المحاولات على هذا الجهاز</h3><table><thead><tr><th>الكلمة</th><th>المحاولات</th><th>الأخطاء</th><th>آخر أداء</th></tr></thead><tbody>'+
    stats.map(k=>'<tr><td lang="en">'+titleCase(k)+'</td><td>'+db.tries[k]+'</td><td>'+(db.mistakes[k]||0)+'</td><td>'+((db.result||{})[k]||'تتدرّب')+'</td></tr>').join('')+'</tbody></table>':'<p>يظهر سجل الكلمات بعد أول محاولة.</p>')+
    '<p class="micro">'+(storageOK?'يُحفظ التقدم على هذا المتصفح فقط.':'الحفظ غير متاح. التقدم مؤقت.')+'</p>'+
    '<div class="tools">'+(db.missed.length?ctl('review','replay','Review','soft','مراجعة الصعب'):'')+ctl('close','check','Done','gold','تم')+'</div></div>');
}
function toggleReader(){
  if(phase!=='story')return;
  if(paused)readLine();else pauseReading()
}
function toggleFull(){
  if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>notify('استخدمي وضع ملء الشاشة من المتصفح'));
  else notify('للعرض الكامل افتحي المغامرة من الشاشة الرئيسية');
}
document.addEventListener('click',event=>{
  const btn=event.target.closest('[data-act]');
  if(!btn&&phase==='story'&&event.target.closest('.illustrated')){
    const box=$('.illustrated').getBoundingClientRect(),frac=(event.clientX-box.left)/box.width;
    lastTap=Date.now();sound.unlock();
    if(frac<.13&&page>0)showScene(page-1);
    else if(frac>.87)advance();
    else toggleReader();
    return;
  }
  if(!btn||btn.disabled)return;
  lastTap=Date.now();sound.unlock();
  const {act:action,id,pref}=btn.dataset;
  switch(action){
   case 'hello':act(btn,id);sound.say(id);break;
   case 'home':history.state?.living?history.back():home();break;
   case 'start':start('quest');break;
   case 'listen':start('listen');break;
   case 'relisten':start('listen',0);break;
   case 'album':album();break;
   case 'again':again();break;
   case 'word':tapWord(btn);break;
   case 'play':case 'pause':toggleReader();break;
   case 'spot':touchPicture(btn);break;
   case 'explore':touchPicture($('.spot[data-id="'+id+'"]'));break;
   case 'prev':showScene(page-1);break;
   case 'next':stop();advance();break;
   case 'repeat':case 'backstory':showScene(page);break;
   case 'full':toggleFull();break;
   case 'captions':db.caption=!db.caption;save();$('.caption').hidden=!db.caption;btn.classList.toggle('off',!db.caption);break;
   case 'map':mapDialog();break;
   case 'jump':showScene(Number(id));break;
   case 'choose':choose(btn);break;
   case 'proceed':proceed();break;
   case 'hear':if(!game.solved){game.quiet=false;speakQuestion()}break;
   case 'celebrate':stop();act($('.win'),game.a);sound.say(game.a);break;
   case 'sample':if(!btn.dataset.dragged&&!game.quiet)sound.say(id);break;
   case 'card':showAnimal(id);break;
   case 'animate':act(btn,id,true,true);sound.say(id);break;
   case 'flip':toggleCard();break;
   case 'line':sound.say('s'+id);break;
   case 'practice':popup.close();challenge(zoo[currentAnimal].scene,currentAnimal);break;
   case 'dictionary':dictionary();break;
   case 'say':{
     sound.say(id);$('.saying')?.classList.remove('saying');btn.classList.add('saying');
     if(lastDialog==='animalCard'){
       $('.arabic').textContent=meanings[id];if($('.life'))act($('.life'),currentAnimal,false,true)
     }
     break;
   }
   case 'mini':{
     let n=Number(id);
     if(n===6)n=shuffle([6,7,8])[0];if(n===3)n=shuffle([3,5])[0];
     challenge(n,n===0?shuffle(animals)[0]:null,true);
     break;
   }
   case 'review':if(db.missed.length){mode='quest';ensureHistory();review=db.missed.slice();challenge(review[0])}break;
   case 'parent':parents();break;
   case 'set':db[pref]=JSON.parse(id);save();sound.settings(db);if(phase==='story')sound.ambient();parents();break;
   case 'close':closeDialog();break;
  }
});
popup.addEventListener('cancel',e=>{e.preventDefault();closeDialog()});
popup.addEventListener('click',e=>{if(e.target===popup)closeDialog()});
window.addEventListener('popstate',()=>{if(popup.open)popup.close();home()});
window.addEventListener('keydown',e=>{
  if(popup.open)return;
  if(e.key==='Escape'&&phase!=='home'){history.back();return}
  if(phase!=='story')return;
  if(e.key==='ArrowLeft')showScene(page-1);
  if(e.key==='ArrowRight')advance();
  if(e.code==='Space'&&!e.target.closest('button')){e.preventDefault();toggleReader()}
});
let swipe=null;
screenEl.addEventListener('touchstart',e=>{
  swipe=phase==='story'&&e.target.closest('.artSpace')&&e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY]:null;
},{passive:true});
screenEl.addEventListener('touchend',e=>{
 if(!swipe||phase!=='story')return;const x=e.changedTouches[0].clientX-swipe[0],y=e.changedTouches[0].clientY-swipe[1];swipe=null;
 if(Math.abs(x)>70&&Math.abs(y)<64){sound.unlock();if(x>0)showScene(page-1);else advance()}
},{passive:true});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(phase==='story')pauseReading();else stop();if(game)game.quiet=false;sound.hush();save()}
  else{activeAt=performance.now();lastTap=Date.now();if(phase==='story')sound.ambient();else if(phase==='play'&&game&&!game.solved&&!game.ready)speakQuestion()}
});
window.addEventListener('pagehide',()=>{clock();save();sound.hush();stop()});
history.replaceState(null,'',location.pathname+location.search);
home();

