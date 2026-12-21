"use strict";
// Keep the original book order. Older saved attempts refer to these question IDs.
const book = (() => {
  const rows = [
    ["14 • Mark the correct sentences", "The apartment building is behind the school.|The apartment building is next to the school.", 0],
    ["14 • Mark the correct sentences", "The bikes are next to the school.|The bikes are in front of the school.", 0],
    ["14 • Mark the correct sentences", "The supermarket is between the hospital and the fire station.|The fire station is between the hospital and the supermarket.", 0],
    ["14 • Mark the correct sentences", "The park is in front of the apartment building.|The park is next to the apartment building.", 1],
    ["15 • Unscramble", "Where’s / hospital / the / ?", "Where’s the hospital?"],
    ["15 • Circle the answer", "It’s in front of the park.|It’s behind the park.", 1],
    ["15 • Unscramble", "fire trucks / are / Where / the / ?", "Where are the fire trucks?"],
    ["15 • Circle the answer", "They’re next to the fire station.|They’re behind the fire station.", 0],
    ["15 • Unscramble", "the / library / Where’s / ?", "Where’s the library?"],
    ["15 • Circle the answer", "It’s behind the school.|It’s between the supermarket and the school.", 1],
    ["15 • Dialogue", "Where’s the park?", "It’s in front of the museum."],
    ["15 • Dialogue", "school / behind / supermarket — Write the question.", "Where’s the school?"],
    ["15 • Dialogue", "Where’s the school?", "It’s behind the supermarket."],
    ["26 • Read and choose the marks", "In China, people always celebrate their Spring Festival, or New Year, between January and February.|✓✓✓✓✓|✓✓✓|✓✓|✗", 0],
    ["26 • Read and choose the marks", "Families usually have dinner together.|✓✓✓✓✓|✓✓✓|✓✓|✗", 1],
    ["26 • Read and choose the marks", "They sometimes give each other money in red envelopes as a present.|✓✓✓✓✓|✓✓✓|✓✓|✗", 2],
    ["26 • Read and choose the marks", "Chinese people never stop celebrating New Year.|✓✓✓✓✓|✓✓✓|✓✓|✗", 3],
    ["26 • Read and choose the marks", "They always eat delicious food and make a wish for good luck.|✓✓✓✓✓|✓✓✓|✓✓|✗", 0],
    ["26 • Circle the correct word", "My friend Myriam ___ sings. ✓✓|usually|sometimes", 1],
    ["26 • Circle the correct word", "Clara and Hugo ___ read a poem. ✓✓✓|sometimes|usually", 1],
    ["26 • Circle the correct word", "Our parents ___ go to the festival. ✓✓✓✓✓|always|sometimes", 0],
    ["26 • Circle the correct word", "My classmates ___ play the piano. ✗|never|usually", 0],
    ["26 • Circle the correct word", "They ___ play the guitar. ✓✓|sometimes|always", 0],
    ["27 • Unscramble", "We / in the United States / celebrate / Independence Day / always", "We always celebrate Independence Day in the United States."],
    ["27 • Unscramble", "usually / have / We / fireworks", "We usually have fireworks."],
    ["27 • Unscramble", "Families / together / dinner / always / have", "Families always have dinner together."],
    ["27 • Unscramble", "usually / wear / hats / red, white, and blue / We", "We usually wear red, white, and blue hats."],
    ["27 • Unscramble", "bake / cupcakes / sometimes / People", "People sometimes bake cupcakes."],
    ["27 • Write sentences", "He / ✓✓✓ / wear / costume", "He usually wears a costume."],
    ["27 • Write sentences", "They / ✗ / look sad", "They never look sad."],
    ["27 • Write sentences", "They / ✓✓ / put on paper masks", "They sometimes put on paper masks."],
    ["27 • Write sentences", "He / ✓✓✓✓✓ / make a wish", "He always makes a wish."],
    ["33 • Circle the correct statement", "Mindy invites her friends to the party.|Mindy invites her grandparents to the party.", 0],
    ["33 • Circle the correct statement", "Mindy is wearing a purple hat.|Mindy is wearing a purple dress.", 1],
    ["33 • Circle the correct statement", "Ava’s pants are black.|Ava’s pants are colorful.", 1],
    ["33 • Circle the correct statement", "Mindy turns off the lights.|Mindy’s mother turns off the lights.", 1],
    ["33 • Circle the correct statement", "The ring is under the table.|The ring is on the table.", 0],
    ["33 • Match cause and effect", "Today is Mindy’s birthday.|They aren’t bored.|Adam looks for the ring.|She invites her friends.", 2],
    ["33 • Match cause and effect", "Mindy’s friends play games.|They aren’t bored.|Adam looks for the ring.|She invites her friends.", 0],
    ["33 • Match cause and effect", "The ring is not on the cake.|They aren’t bored.|Adam looks for the ring.|She invites her friends.", 1],
    ["33 • Select the cause", "Mindy wants a costume party.|All her friends wear costumes.", 0],
    ["33 • Select the cause", "Mindy wants to be a princess.|She puts on a long, purple dress and a pink hat.", 0],
    ["33 • Select the cause", "Mindy’s mom makes a chocolate birthday cake.|Mindy loves chocolate.", 1],
    ["33 • Select the cause", "Mindy’s mother turns off the lights.|It’s dark.", 0],
    ["34 • Match subject with object", "I|him|me|them|you|us|it|her", 1],
    ["34 • Match subject with object", "you|him|me|them|you|us|it|her", 3],
    ["34 • Match subject with object", "he|him|me|them|you|us|it|her", 0],
    ["34 • Match subject with object", "she|him|me|them|you|us|it|her", 6],
    ["34 • Match subject with object", "it|him|me|them|you|us|it|her", 5],
    ["34 • Match subject with object", "we|him|me|them|you|us|it|her", 4],
    ["34 • Match subject with object", "they|him|me|them|you|us|it|her", 2],
    ["34 • Identify the pronoun", "Vera invites them to a party. (them)|Subject pronoun|Object pronoun", 1],
    ["34 • Identify the pronoun", "Grandpa and Grandma bring a large present for her. (her)|Subject pronoun|Object pronoun", 1],
    ["34 • Identify the pronoun", "Vera puts it on a table. (it)|Subject pronoun|Object pronoun", 1],
    ["34 • Identify the pronoun", "Then, she plays with Sarah. (she)|Subject pronoun|Object pronoun", 0],
    ["34 • Identify the pronoun", "Vera says, “We are good friends.” (We)|Subject pronoun|Object pronoun", 0],
    ["34 • Identify the pronoun", "Sarah says, “Please give us some cake!” (us)|Subject pronoun|Object pronoun", 1],
    ["34 • Replace the words with pronouns", "Hilda and I are good friends.", "We are good friends."],
    ["34 • Replace the words with pronouns", "I can give Hilda a storybook on her birthday.", "I can give her a storybook on her birthday."],
    ["34 • Replace the words with pronouns", "Will she like the storybook?", "Will she like it?"],
    ["34 • Replace the words with pronouns", "Grandma reads Hilda and me stories.", "Grandma reads us stories."]
  ];
  const levels = [
    {name:'حروف المكان', pages:[14,15], title:'City Explorer', icon:'🏘️'},
    {name:'ظروف التكرار', pages:[26,27], title:'Festival Quest', icon:'🎉'},
    {name:'قصة ميندي', pages:[33], title:'Detective Mindy', icon:'🔍'},
    {name:'الضمائر', pages:[34], title:'Pronoun Heroes', icon:'🦸'}
  ];
  const instructions = {
    'Mark the correct sentences':'انظر إلى الصورة واختر الجملة الصحيحة.',
    'Unscramble':'رتّب الكلمات بالضغط عليها. اضغط على الكلمة مرة ثانية لإرجاعها.',
    'Circle the answer':'اختر الإجابة التي تطابق الصورة.',
    'Dialogue':'أكمل الحوار بجملة كاملة.',
    'Read and choose the marks':'اختر العلامات التي تدلّ على تكرار الفعل.',
    'Circle the correct word':'انظر إلى العلامات واختر الكلمة المناسبة.',
    'Write sentences':'اكتب جملة كاملة باستخدام الكلمات والعلامات.',
    'Circle the correct statement':'اقرأ القصة واختر الجملة الصحيحة.',
    'Match cause and effect':'اقرأ السبب واختر النتيجة.',
    'Select the cause':'أيّ الجملتين تذكر السبب؟',
    'Match subject with object':'اختر ضمير المفعول المناسب لضمير الفاعل.',
    'Identify the pronoun':'هل الكلمة الملوّنة ضمير فاعل أم ضمير مفعول؟',
    'Replace the words with pronouns':'أعد كتابة الجملة كاملة واستبدل الكلمات التي تحتها خط بضمير.'
  };
  const questions = rows.map(([label,text,key],id) => {
    const [page,task] = label.split(' • ');
    const parts = text.split('|');
    const choice = typeof key === 'number', order = task==='Unscramble';
    const prompt = choice ? (parts.length>2 ? parts.shift() : '') : text;
    const level = levels.findIndex(l=>l.pages.includes(+page))+1;
    return {id,level,page:+page,task,prompt,choices:choice?parts:[],words:order?text.split(' / '):[],
      answer:choice?parts[key]:key};
  });
  const saved = () => {
    if(!mem.activity){
      const data = mem.activity = {sessions:{},last:{},best:{}};
      // Keep stars and mistakes earned on the former standalone page.
      try {
        const old = JSON.parse(localStorage.getItem('aboud-ab-games-v1')||'{}');
        for(const q of questions){
          const rec=old?.[q.id];
          if(!rec || typeof rec.ok!=='boolean')continue;
          const previous = q.choices.length ? q.choices[rec.v] : rec.v;
          data.last[q.id] = rec.ok ? q.answer : String(previous??'');
        }
      } catch {}
    }
    return mem.activity;
  };
  function stem(q){
    if([5,7,9].includes(q.id))return esc(questions[q.id-1].answer);
    if(q.task==='Identify the pronoun'){
      const [,sentence,word] = q.prompt.match(/^(.+) \((\w+)\)$/);
      return esc(sentence).replace(new RegExp('\\b'+word+'\\b'),'<mark>'+word+'</mark>');
    }
    if(q.id>=57){
      const target=['Hilda and I','Hilda','the storybook','Hilda and me'][q.id-57];
      return esc(q.prompt).replace(target,'<u>'+target+'</u>');
    }
    return q.words.length?'':esc(q.prompt).replace('___','<b>____</b>');
  }
  function context(q,test){
    if(q.level===1)return town(q.id);
    if(q.level===3){
      const [title,,,lines]=bank.stories[0];
      return `<details class="ab-story"><summary>اقرأ قصة ميندي • ${en(title)}</summary>
        <div class="readbox" dir="ltr" lang="en">${lines.map(l=>esc(l[0])).join(' ')}
        ${test?'':sound(lines.map(l=>l[0]))}</div></details>`;
    }
    return '';
  }
  function hintFor(q){
    if(q.level===1)return [
      'المبنى السكني خلف المدرسة.','الدراجات بجانب المدرسة.','المتجر بين المستشفى ومحطة الإطفاء.',
      'الحديقة بجانب المبنى السكني.','نسأل عن مكان المستشفى بصيغة المفرد.','المستشفى خلف الحديقة.',
      'سيارات الإطفاء جمع، لذلك نستخدم are.','سيارات الإطفاء بجانب محطة الإطفاء.',
      'نسأل عن مكان المكتبة بصيغة المفرد.','المكتبة بين المتجر والمدرسة.',
      'الحديقة أمام المتحف.','نبدأ السؤال عن مكان المدرسة بـ Where’s.','المدرسة خلف المتجر.'
    ][q.id];
    if(q.level===2){
      const frequency=bank.freq.find(f=>new RegExp('\\b'+f[0]+'\\b','i').test(q.prompt+' '+q.answer));
      return frequency?en(frequency[0]+'  '+frequency[3])+' • '+frequency[1]+(q.page===27?'، وتأتي هنا قبل الفعل.':''):'';
    }
    if(q.level===3){
      if(q.task==='Select the cause')return 'النتيجة هي '+en(q.choices.find(c=>c!==q.answer));
      if(q.task==='Match cause and effect')return 'السبب هو '+en(q.prompt);
      return ['دعت ميندي أصدقاءها إلى الحفلة.','فستان ميندي بنفسجي وقبّعتها وردية.','ترتدي آفا بنطالًا ملوّنًا.','أم ميندي هي التي أطفأت الأنوار.','وجد آدم الخاتم تحت الطاولة.'][q.id-32];
    }
    if(q.task==='Match subject with object')return 'من ضمير الفاعل إلى ضمير المفعول '+en(q.prompt+' → '+q.answer);
    if(q.task==='Identify the pronoun')return q.answer.startsWith('Subject')?'ضمير فاعل، يدلّ على من يقوم بالفعل.':'ضمير مفعول، يأتي هنا بعد الفعل أو حرف الجر.';
    return en(['Hilda and I → We','Hilda → her','the storybook → it','Hilda and me → us'][q.id-57]);
  }
  // A diagram for each picture prompt. Locations in exercise 3 are independent
  // of the city in exercise 1. A front building must sit below the one behind.
  const scenes = [
    ['Apartments','School'], ['School','Bikes'], ['Hospital','Supermarket','Fire station'],
    ['Park','Apartments'], ['Hospital','Park'], ['Hospital','Park'],
    ['Fire trucks','Fire station'], ['Fire trucks','Fire station'],
    ['Supermarket','Library','School'], ['Supermarket','Library','School'],
    ['Museum','Park'], ['School','Supermarket'], ['School','Supermarket']
  ];
  function town(id){
    const names=scenes[id], depth=[0,4,5,10,11,12].includes(id);
    const width=names.length===3?480:360, height=depth?251:154;
    const road=height-25;
    const trees=[12,width-15].map(x=>tree(x,road-20,.74)).join('');
    const row=names.map((name,i)=>{
      const x=depth?(i?155:205):width*(i+.5)/names.length;
      const y=depth?(i?191:81):94;
      return `<g transform="translate(${x} ${y})">
       <ellipse cx="0" cy="-1" rx="65" ry="6" fill="#7db78f" stroke="none" opacity=".55"/>
       ${landmark(name)}
       <rect x="-70" y="4" width="140" height="25" rx="10" fill="white" stroke="none"/>
       <text x="0" y="22" text-anchor="middle" fill="#123550" stroke="none" font-family="Arial,sans-serif" font-weight="bold" font-size="17">${name}</text></g>`;
    }).join('');
    return `<svg class="ab-town" dir="ltr" viewBox="0 0 ${width} ${height}" role="img" aria-label="${names.join(' • ')}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#d9f4ff" stroke="none"/>
      <circle cx="32" cy="26" r="13" fill="#ffce5c" stroke="none"/>
      <path d="M0 63Q40 37 96 57T226 54T${width} 55V${height}H0Z" fill="#c0e9ae" stroke="none"/>
      <path d="M0 ${road}h${width}v25H0Z" fill="#829db2" stroke="none"/>
      <path d="M0 ${road+1}h${width}" stroke="#fff4d8" stroke-width="6"/>
      <path d="M0 ${road+14}h${width}" stroke="white" stroke-width="2.5" stroke-dasharray="14 13"/>
      ${trees}${depth?tree(63,89,.85)+tree(width-71,road-21,.97):''}${row}</svg>`;
  }
  const tree=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0v-20" stroke="#875733" stroke-width="5"/><path d="M0-12c-26 0-14-39 0-39s26 39 0 39Z" fill="#2ab583" stroke="#157562"/><path d="M-9-30q1-7 7-11" stroke="#8dec95" stroke-width="4" fill="none"/></g>`;
  function landmark(name){
    const rect=(x,y,w,h,color,r=2)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="${r}"/>`;
    const glass=(x,y)=>rect(x,y,13,12,'#a3e3fc')+`<path d="M${x+4} ${y+8}l5-5" stroke="white" stroke-width="2"/>`;
    const windows=y=>[-46,-27,14,33].map(x=>glass(x,y)).join('');
    const entry=rect(-10,-23,20,23,'#4a829f')+'<path d="M0-22V0" stroke="#e0f4ff"/>';
    const building=(base,roof,h=54)=>rect(-53,-h,106,h,base,3)+rect(-58,-h-5,116,8,roof,2)+windows(-h+9)+entry;
    const bike=(x,y,c)=>`<g transform="translate(${x} ${y})" fill="none" stroke-width="3">
      <circle cx="-20" cy="-13" r="13" fill="#ffffff88"/><circle cx="20" cy="-13" r="13" fill="#ffffff88"/>
      <path d="M-20-13l12-19 8 19h-20M0-13l13-18H-8m28 18-8-25" stroke="${c}" stroke-width="4"/><path d="M8-39h9M-13-34h9"/><circle cy="-13" r="2.5" fill="#244055"/></g>`;
    const truck=(x,y)=>`<g transform="translate(${x} ${y}) scale(.83)">
      ${rect(-35,-34,46,28,'#ea5152')}${rect(11,-29,22,23,'#fa6266',5)}
      ${rect(15,-26,14,10,'#aae9ff')}${rect(-30,-28,34,17,'#ffdf8d')}
      ${rect(-34,-42,52,7,'#fff9e8')}${rect(20,-35,7,6,'#50c3f2')}
      <path d="M-27-41v5m9-5v5m9-5v5m9-5v5m9-5v5M-29-20H4"/>
      <circle cx="-20" cy="-6" r="7" fill="#324968"/><circle cx="20" cy="-6" r="7" fill="#324968"/>
      <path d="M-20-6h.3M20-6h.3" stroke="white" stroke-width="5"/></g>`;
    switch(name){
      case 'Apartments':return building('#ffcb85','#cd6c4b',65)+windows(-35)+glass(-6.5,-56)+rect(-16,-27,32,5,'#e98956');
      case 'Hospital':return building('#f4fdff','#4d99c6')+windows(-22)+rect(-14,-68,28,28,'#ffffff',6)+'<path d="M0-61v14M-7-54H7" stroke="#ef5562" stroke-width="6"/>';
      case 'School':return building('#ffcc79','#e6664d',44)+windows(-18)+
        '<path d="M-29-42L0-65 29-42Z" fill="#f56b54"/><circle cy="-46" r="9" fill="white"/><path d="M0-51v5l4 2M0-65v-13l18 5-18 6" fill="#339cca"/>';
      case 'Park':return tree(-45,-1,1.18)+tree(48,-1,.9)+
        '<path d="M-33 0l15-46h34L34 0" stroke="#ef8846" stroke-width="5" fill="none"/><path d="M-11-46v31h22v-31" fill="none"/>'+rect(-16,-16,32,6,'#f7c332');
      case 'Supermarket':return building('#fff0c7','#ea6158',45)+rect(-47,-32,29,24,'#88d8ee')+rect(18,-32,29,24,'#88d8ee')+
        Array.from({length:9},(_,j)=>rect(-54+j*12,-45,12,16,j%2?'#fffdfa':'#ff7866',3)).join('')+rect(-25,-64,50,16,'#ffda5a',5)+'<path d="M-10-57h20" stroke="#fff" stroke-width="4"/>';
      case 'Fire station':return building('#fa9072','#b83c3c',50)+rect(-42,-30,37,30,'#ad4150')+rect(5,-30,37,30,'#ad4150')+
        '<path d="M-40-23h33M7-23h33M-40-16h33M7-16h33" stroke="#ffc3a6"/><circle cy="-52" r="13" fill="#ffce58"/><path d="M-5-49q0-4 5-11 0 4 5 8t-5 7q-5 0-5-4" fill="#ed503d" stroke="none"/>';
      case 'Library':return building('#c4b5fa','#856ab9',49)+windows(-19)+
        '<path d="M-22-64Q-10-68 0-61Q10-68 22-64V-46Q10-50 0-44Q-10-50-22-46ZM0-61v17" fill="#fff9da"/>';
      case 'Museum':return rect(-56,-8,112,8,'#f2c080')+[-44,-17,10,37].map(x=>rect(x,-45,9,37,'#fff7df')).join('')+
        '<path d="M-59-44L0-71 59-44Z" fill="#ebb66b"/><circle cy="-55" r="6" fill="#fff9d9"/>';
      case 'Bikes':return bike(-24,-17,'#397fdb')+bike(24,0,'#eb5656');
      case 'Fire trucks':return truck(-29,-8)+truck(28,0);
    }
  }

  return makeWorkbook({
    name:'تمارين الكتاب', label:'AB', routeName:'activity', roundName:'round', controller:'book',
    levels, questions, instructions, saved, stem, context, hintFor,
    eyebrow:'ABOUD’S GRAMMAR QUEST', icon:'🎮', tint:'#c9f1e5',
    title:'Activity Book', range:'14–15 · 26–27 · 33–34'
  });
})();

// All workbooks use the same interaction, scoring, map and review flows.
// Each owns its own question IDs, sessions and route names.
function makeWorkbook({
  name, label, routeName, roundName, controller, levels, questions, instructions,
  saved, stem, context, hintFor, eyebrow, icon, tint, title, range,
  lesson=()=>'', customInputs, buildAnswer,
  roundsTitle='جولات الكتاب', questionsTitle='أسئلة الكتاب', source=''
}) {
  const ref = q => label+' '+q.page+(q.ref?' · '+q.ref:'');
  const action = (fn, args='') => controller+'.'+fn+'('+args+')';
  const idsFor = n => questions.filter(q=>!n||q.level===n).map(q=>q.id);
  const clean = s => String(s||'').toLowerCase().replace(/[’‘']/g,'')
    .replace(/\bwhere is\b/g,'wheres').replace(/\bit is\b/g,'its')
    .replace(/[.?!,]/g,'').replace(/\s+/g,' ').trim();
  const correct = (id,value) => {
    const q=questions[id];
    return q.accept ? q.accept(value) : clean(q.answer)===clean(value);
  };
  const count = s => s.ids.filter(id=>own(s.a,id)).length;
  const wrong = s => s.ids.filter(id=>!correct(id,s.a[id]));
  const modeName = s => s.retry?'إعادة الأخطاء':s.mode==='test'?'اختبار':'تدريب';
  const pending = n => idsFor(n).filter(id=>own(saved().last,id)&&!correct(id,saved().last[id]));
  const stars = () => idsFor(0).filter(id=>correct(id,saved().last[id])).length;
  const back = () => link(routeName,name+' ←','link');
  const pages = n => levels[n-1].pages.join('–');
  const reviewLink = (n,text,c='gold') => btn(action('retry',n),text+' ('+pending(n).length+')',c);
  const tile = () => `<button class="tile ab-tile" onclick="go('${routeName}')">
    <span class="stamp" style="--tint:${tint}">${icon}</span><span><b>${name} • ${en(title)}</b>
    <small>${en(range)}</small></span>
    <span class="ab-tile-end">${pending(0).length?'للمراجعة '+pending(0).length+' · ':''}تدريب أو اختبار ←</span></button>`;

  function open(n=0) {
    if(levels[n-1])return ready(n);
    const missed = pending(0).length;
    const cards=levels.map((l,i)=>{
      const k=i+1, s=saved().sessions[k], ids=idsFor(k), missed=pending(k).length;
      const done=s?count(s):ids.filter(id=>own(saved().last,id)).length;
      return `<button class="exam" onclick="go('${routeName}-${k}')" style="--c:${colors[i]||'#9b4b25'};--tint:${tints[i]||'#ffeada'}">
        <div class="line"><div class="row"><span class="num">${l.icon}</span><div><b>${l.name}</b><small dir="ltr">${l.title}</small></div></div>
        <strong>${s?.done?'النتيجة':s?'أكمل':'ابدأ'} ←</strong></div>
        ${meter(done,ids.length)}
        <div class="line small"><bdi>${label} ${pages(k)}</bdi><span>${s?modeName(s):'تدريب أو اختبار'}</span><bdi>${done} / ${ids.length}</bdi></div>
        ${missed?'<div class="ab-needed">للمراجعة · '+missed+'</div>':''}</button>`;
    }).join('');
    const next=levels.findIndex((l,i)=>!saved().sessions[i+1]?.done)+1||1;
    const active=saved().sessions[next];
    render(`<section class="hero ab-hero"><div class="desc"><span class="eyebrow">${eyebrow}</span>
      <h1>${name}</h1><p>أربع جولات يا عبود! اختر تدريبًا أو اختبارًا واجمع النجوم.</p>
      <div class="wrap">${link(routeName+'-'+next,active&&!active.done?'أكمل جولتك':'اختر '+levels[next-1].name,'primary')}
      ${missed?reviewLink(0,'أعد أخطاءك'):link('','كأس عبود','gold')}</div></div>
      <svg class="illustration" viewBox="0 0 340 226"><use href="#cup"/></svg></section>
      ${head(roundsTitle,`<span class="score">${svg('star')} ${en(stars()+' / '+questions.length)}</span>`)}
      <div class="grid ab-grid">${cards}</div>${source}
      <div class="line wrap ab-review">${link('','رجوع إلى كأس عبود','link')}
      ${missed?btn(action('list',0),'مراجعة الأخطاء في الأقسام الأربعة ('+missed+')','hot'):'<span class="small">ستظهر هنا الأسئلة التي تحتاج إلى مراجعة.</span>'}</div>`,true,true);
  }
  function ready(n){
    const l=levels[n-1],s=saved().sessions[n],ids=idsFor(n),missed=pending(n).length;
    let actions=modeButtons(action("start",n+",'train'"),action("start",n+",'test'"));
    if(s)actions=`<div class="line wrap"><span>${modeName(s)} • ${count(s)} من ${ids.length}</span>
      ${link(roundName+'-'+n,s.done?'شاهد النتيجة':'أكمل من سؤالك','primary')}</div>${meter(count(s),ids.length)}
      ${btn(action('reset',n),'بدء محاولة جديدة','link')}`;
    const tally={};
    ids.forEach(id=>{const t=questions[id].task;tally[t]=(tally[t]||0)+1});
    render(head(l.name,back(),true)+`<section class="panel"><div class="line"><h2>جاهز يا بطل؟</h2>${sound('Are you ready?')}</div>
      <p>في التدريب تثبت إجابتك بعد التحقق منها. في الاختبار تقدر تعدّلها حتى تسلّم. خذ وقتك وارجع متى حبيت.</p>
      <div class="soft">${actions}</div>
      ${missed?`<div class="wrap">${reviewLink(n,'أعد الأخطاء')}${btn(action('list',n),'راجع التصحيح','link')}</div>`:''}
      ${lesson(n)}
      <div class="head"><h3>${questionsTitle} • ${ids.length}</h3>${chip(en(label+' '+pages(n)))}</div>
      ${Object.entries(tally).map(([t,c])=>`<div class="pair" dir="ltr"><span lang="en">${t}</span><b>${c}</b></div>`).join('')}
      ${saved().best[n]!=null?`<div class="score">${svg('star')} أفضل نتيجة ${en(saved().best[n]+' / '+ids.length)}</div>`:''}</section>`);
  }
  let run;
  function start(n,mode,retry=false){
    const ids=retry?pending(n):idsFor(n);
    if(!ids.length)return go(n?routeName+'-'+n:routeName);
    const key=retry?'R'+n:String(n);
    saved().sessions[key]={...empty(),mode,n,retry,ids};
    save();go(roundName+'-'+key);
  }
  function reset(n){
    modal('محاولة جديدة',`<p>ستبدأ جولة جديدة في ${levels[n-1].name} فقط. تبقى أفضل نتيجة وأخطاؤك السابقة للمراجعة.</p>
      ${modeButtons(action("start",n+",'train'"),action("start",n+",'test'"))}${btn('pop.close()','إلغاء')}`);
  }
  function retry(n){
    const key='R'+n, prev=saved().sessions[key];
    if(prev&&!prev.done&&prev.ids.filter(id=>!own(prev.a,id)||!correct(id,prev.a[id])).join()===pending(n).join()
       &&prev.ids.some(id=>!own(prev.a,id)))return go(roundName+'-'+key);
    start(n,'train',true);
  }
  function round(key){
    if(!/^(?:[1-4]|R[0-4])$/.test(key)||!saved().sessions[key])return open();
    run=saved().sessions[key];
    if(run.done)result();else question();
  }
  function list(n){
    const ids=pending(n);
    modal('مراجعة الأخطاء',`<p>قارن إجابتك بالصحيحة ثم جرّب مرة ثانية.</p>
      <div class="study">${reviewLink(n,'أعد الأخطاء')}</div>
      ${ids.map(id=>correction(id,saved().last[id],false,true)).join('')}`);
  }
  const voice = t => lookup.has(t)||lookup.has(t.toLowerCase()) ? sound(t) : '';
  function correction(id,v,yes,summary=false){
    const q=questions[id];
    const sample=q.sample??q.build;
    const questionText=q.review||stem(q)||esc(q.words.length?q.prompt:q.task);
    return `<div class="feedback ${yes?'ok':'no'}" role="status">
      ${summary?`<span class="small">${levels[q.level-1].name} • ${en(ref(q))}</span>
      ${q.picture||''}<p dir="ltr" lang="en">${questionText}</p>`:yes?'⭐ أحسنت يا عبود!':'خلّنا نراجعها معًا'}
      ${yes?'':`<div>إجابتك • ${v?en(v):'بدون إجابة'}</div>`}
      <div class="ab-answer">${sample?(yes?'جملتك الصحيحة':'مثال على إجابة صحيحة'):'الإجابة الصحيحة'}</div>
      <div class="line ab-key" dir="ltr" lang="en"><b>${esc(sample&&yes?v:q.answer)}</b>${voice(sample&&yes?v:q.answer)}</div>
      <p>${hintFor(q,v)}</p></div>`;
  }

  const current = () => run.ids[run.i];
  const locked = () => run.done || (run.mode==='train' && own(run.a,current()));
  function value(q){
    const draft=run.draft[q.id];
    if(q.build)return buildAnswer(q,draft);
    if(!q.words.length)return (draft||'').trim();
    if(draft?.length!==q.words.length)return '';
    const sentence=draft.map(i=>q.words[i]).join(' ').replace(/ \?/g,'?');
    return q.format?q.format(sentence):sentence;
  }
  function storeDraft(id,draft){
    run.draft[id]=draft;
    const v=value(questions[id]);
    if(run.mode==='test'){
      if(v)run.a[id]=v;else delete run.a[id];
    }
    save();
  }
  function typeAnswer(t){
    if(locked())return;
    storeDraft(current(),t);
    const check=el('ab-check');
    if(check)check.disabled=!t.trim();
    if(el('ab-meter'))el('ab-meter').innerHTML=meter(count(run),run.ids.length);
  }
  function pick(index){
    if(locked())return;
    const id=current();
    storeDraft(id,questions[id].choices[index]);question(false);
  }
  function fill(part,index){
    if(locked())return;
    const id=current(), draft=run.draft[id]||[];
    draft[part]=index;
    storeDraft(id,draft);question(false);
  }
  function move(index,remove){
    if(locked())return;
    const id=current(), words=run.draft[id]||[];
    if(remove)words.splice(index,1);else if(!words.includes(index))words.push(index);
    storeDraft(id,words);question(false);
  }
  function check(){
    if(locked()||run.mode!=='train')return;
    const id=current(),v=value(questions[id]);
    if(!v)return notify('أكمل الإجابة أولًا يا بطل.');
    run.a[id]=v;
    saved().last[id]=v;
    save();question(false);
    if(correct(id,v))cheer();
    root.querySelector('.feedback')?.scrollIntoView({block:'nearest'});
  }
  function inputs(q,show){
    const id=q.id, v=show?run.a[id]:value(q);
    const custom=customInputs?.(q,v,show,run.draft[id]);
    if(custom!=null)return custom;
    if(q.choices.length){
      const compact=q.choices.length>3 && !q.full;
      return `<div class="${compact?'ab-options':''}" dir="ltr">${q.choices.map((option,j)=>{
        const chosen=option===v,yes=correct(id,option);
        const style=show?(yes?'ok':chosen?'no':''):chosen?'chosen':'';
        return `<div class="choice"><button class="pick ${style}" aria-pressed="${chosen}" lang="en" ${show?'disabled':''} onclick="${controller}.pick(${j})">
          <span class="letter">${String.fromCharCode(65+j)}</span><span>${esc(option)}</span>${show&&yes?' ✓':show&&chosen?' ✗':''}</button>
          ${compact?'':voice(option)}</div>`;
      }).join('')}</div>`;
    }
    if(show)return '';
    if(q.words.length){
      const used=run.draft[id]||[];
      return `<div class="dash middle" dir="ltr">${used.map((j,i)=>btn(action('move',i+',true'),esc(q.words[j]),'token primary')).join('')||'<span class="small">…</span>'}</div>
        <div class="middle ab-bank" dir="ltr">${q.words.map((w,j)=>used.includes(j)?'':btn(action('move',j+',false'),esc(w),'token')).join('')}</div>`;
    }
    return `<textarea id="ab-written" lang="en" dir="ltr" rows="2" spellcheck="false" autocorrect="off" autocomplete="off" placeholder="Write your sentence …" aria-label="اكتب إجابتك" oninput="${controller}.typeAnswer(this.value)">${esc(run.draft[id]||'')}</textarea>`;
  }
  function question(scroll=true){
    const id=current(),q=questions[id],show=locked(),test=run.mode==='test'&&!run.done;
    const expanded=scroll?null:[...root.querySelectorAll('details')].map(d=>d.open);
    const stemText=stem(q), last=run.i===run.ids.length-1, name=levels[q.level-1].name;
    const ask=q.ask||(q.words.length?'Put the words in order.':q.task);
    const flag=btn(action('flag'),svg('flagIcon')+(run.flags[id]?' معلّم':' علّم السؤال'),run.flags[id]?'gold':'');
    const submit=run.done?action('result'):action('submit');
    const next=last?submit:action('jump',(run.i+1));
    const verify=!show&&!test?`<button class="gold wide" id="ab-check" onclick="${controller}.check()" ${value(q)?'':'disabled'}>تحقّق من الإجابة ✓</button>`:'';
    render(`<div class="line wrap"><h3>${run.retry?'إعادة الأخطاء • ':''}${name}</h3><div class="row">
      ${btn(action('map'),'الخريطة')}<bdi class="count">${run.i+1} / ${run.ids.length}</bdi></div></div>
      <div id="ab-meter">${meter(count(run),run.ids.length)}</div>
      <div class="line wrap"><span class="small">${run.done?'مراجعة':modeName(run)} · ${en(ref(q))}</span>
        ${run.done?back():flag}</div>
      <article class="panel ab-panel"><div class="line" dir="ltr"><div class="ask">${ask}</div>${voice(ask)}</div>
      <p class="small ab-guide">${q.guide||instructions[q.task]}</p>${context(q,test)}
      ${stemText?`<div class="question" dir="ltr" lang="en"><span>${stemText}</span>${voice(q.prompt)}</div>`:''}
      ${inputs(q,show)}${verify}
      ${show?correction(id,run.a[id],correct(id,run.a[id])):''}
      ${test?'<p class="small">تقدر تعدّل إجابتك قبل التسليم.</p>':''}</article>
      <div class="line wrap"><button onclick="${controller}.jump(${run.i-1})" ${run.i?'':'disabled'}>→ السابق</button>
      ${last?'':btn(submit,run.done?'النتيجة':'إنهاء','link')}
      ${btn(next,last?(run.done?'النتيجة':'تسليم'):'التالي ←','primary')}</div>
      <div class="middle ab-return">${back()}</div>`,scroll);
    if(expanded)root.querySelectorAll('details').forEach((d,i)=>d.open=!!expanded[i]);
  }
  function jump(i){
    if(!Number.isInteger(i)||i<0||i>=run.ids.length)return;
    run.i=i;save();question();
  }
  function flag(){
    if(run.done)return;
    const id=current();
    run.flags[id]=!run.flags[id];save();question(false);
  }
  function map(){
    const hide=run.mode==='test'&&!run.done;
    const groups=[...new Set(run.ids.map(id=>questions[id].page))];
    const grid=groups.map(p=>{
      const numbers=run.ids.map((id,i)=>{
        if(questions[id].page!==p)return '';
        const status=own(run.a,id)?hide?'marked':correct(id,run.a[id])?'ok':'no':run.done?'no':'';
        return btn(action('jump',i),i+1,[run.i===i?'now':'',run.flags[id]?'flag':'',status].join(' '));
      }).join('');
      return `<h3>${en(label+' '+p)}</h3><div class="numbers">${numbers}</div>`;
    }).join('');
    modal('خريطة الأسئلة',`<p class="small">النقطة الصفراء للمراجعة. ${hide?'الأخضر سؤال أجبت عنه.':'الأخضر صحيح والأحمر يحتاج مراجعة.'} ${run.done?'':'الأبيض سؤال متروك.'}</p>${grid}`);
  }
  function submit(){
    const missing=run.ids.length-count(run);
    const unchecked=run.ids.filter(id=>!own(run.a,id)&&run.draft[id]?.length).length;
    const flagged=run.ids.filter(id=>run.flags[id]).length;
    modal('تسلّم إجاباتك؟',`<p>أجبت عن ${count(run)} من ${run.ids.length}. ${flagged?'عندك '+flagged+' للمراجعة.':''}</p>
      ${missing?`<p>${unchecked?'عندك إجابات لم تُكملها أو تتحقق منها. ':''}سيُحسب المتروك ضمن الأخطاء.</p>`:''}
      <div class="wrap ab-submit">${missing?btn(action('jump',run.ids.findIndex(id=>!own(run.a,id))),'أول سؤال متروك'):''}
      ${btn(action('map'),'الخريطة')+btn(action('finish'),'سلّم الآن','primary')}</div>`);
  }
  function finish(){
    if(run.done)return;
    run.done=true;
    const data=saved(),score=run.ids.length-wrong(run).length;
    // Never overwrite a submitted mark with an unchecked draft.
    run.ids.forEach(id=>{if(run.mode==='test'||!own(run.a,id))data.last[id]=run.a[id]||''});
    if(!run.retry)data.best[run.n]=Math.max(data.best[run.n]||0,score);
    save();result();if(score)cheer();
  }
  function result(){
    const misses=wrong(run), total=run.ids.length, score=total-misses.length;
    const needs=pending(run.n), marked=run.ids.filter(id=>run.flags[id]&&!misses.includes(id));
    const review=misses.concat(marked).map(id=>{
      const i=run.ids.indexOf(id),q=questions[id];
      return `<div class="pair"><span>${i+1} · ${levels[q.level-1].name} ${run.flags[id]?'🚩':''}
        <small>${!own(run.a,id)?'متروك':correct(id,run.a[id])?'صحيح':'راجع إجابتك'}</small></span>
        ${btn(action('jump',i),'راجع السؤال')}</div>`;
    }).join('');
    render(head(run.retry?'نتيجة المراجعة':levels[run.n-1].name,back(),true)+`
      <section class="panel center"><h1>${score===total?'🏆 الكأس لك يا عبود!':'⭐ أحسنت المحاولة يا عبود!'}</h1>
        <div class="big" dir="ltr">${score} / ${total}</div>
        <p>${score} صحيحة · ${count(run)-score} غير صحيحة · ${total-count(run)} متروكة</p>
        <div class="middle ab-submit">${needs.length?reviewLink(run.n,'أعد الأخطاء المتبقية'):''}
        ${btn(action('map'),'راجع الإجابات')}${link(routeName,roundsTitle,'primary')}</div>
      </section><section class="panel">
        ${[...new Set(run.ids.map(id=>questions[id].page))].map(page=>{
          const ids=run.ids.filter(id=>questions[id].page===page), good=ids.filter(id=>correct(id,run.a[id])).length;
          return `<div class="line"><strong>${en(label+' '+page)}</strong><bdi>${good} / ${ids.length}</bdi></div>${meter(good,ids.length)}`;
        }).join('')}
        <div class="wrap">${run.n&&pending(0).length>needs.length?reviewLink(0,'أعد أخطاء الأقسام الأربعة','hot'):''}
        ${run.retry?(run.n&&saved().sessions[run.n]?.done?link(roundName+'-'+run.n,'النتيجة الأصلية'):back()):btn(action('reset',run.n),'محاولة جديدة')}</div>
      </section>
      ${review?head('أخطاء المحاولة والأسئلة المعلّمة')+review:''}`);
  }
  return {tile, stars, open, start, reset, retry, list, round, pick, fill, move, typeAnswer, check, jump, flag, map, submit, finish, result};
}
