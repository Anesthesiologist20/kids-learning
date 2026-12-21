"use strict";
const revision = (function initRevision(){
  const levels = [
    {name:'المفردات',title:'Vocabulary',pages:[1],icon:'🎧'},
    {name:'القواعد',title:'Grammar',pages:[2],icon:'🧩'},
    {name:'الفونكس',title:'Phonics',pages:[2],icon:'🔤'},
    {name:'الكتابة',title:'Writing',pages:[3],icon:'📝'}
  ];
  const saved = () => mem.revision ??= {sessions:{},last:{},best:{}};
  const tasks = [
    '',
    'Q1. Write the correct word from the box to complete each sentence.',
    'Q2. Choose the correct word to complete each sentence.',
    'Q3. Read each sentence. Write the correct adverb.',
    'Q4. Look at the clues. Complete each sentence with: in front of – behind – between.',
    'Q5. Unscramble the words to make correct sentences.',
    'Q6. Circle the words with the “long o sound”.',
    'Q7. Copy the sentence.',
    'Q8. Write Three Opinion sentences by using synonyms.'
  ];
  const writeGuide='اكتب الإجابة أو اضغط على الكلمة المناسبة من الصندوق.';
  const guides=[
    '',writeGuide,'اضغط على الكلمة الصحيحة بين القوسين.',writeGuide,writeGuide,
    'اضغط على الكلمات بالترتيب. اضغط على الكلمة مرة ثانية لإرجاعها.',
    'اضغط على كل كلمة فيها صوت o الطويل لتضع حولها دائرة. اضغط مرة ثانية لإزالة الدائرة.',
    'انسخ الجملة كما هي، وانتبه للحرف الكبير والنقطة.',
    'اكتب جملة رأي عن الكلمة المحددة. ابدأ بحرف كبير واختم بنقطة.'
  ];
  const questions=[];
  function add(num,part,prompt,answer,hint,extra={}){
    const level=num<=2?1:num<=5?2:num===6?3:4;
    const ref='Q'+num+(part?' · '+part:'');
    const task=tasks[num];
    questions.push({id:questions.length,num,part,level,page:levels[level-1].pages[0],ref,
      task,ask:task,guide:guides[num],prompt,answer,hint,choices:[],words:[],...extra});
  }
  // Keep the school's word banks and the two alternatives in printed order.
  const banks={
    1:['flashlight','bored','hospital','turn on','alarm'],
    3:['always','usually','sometimes','never'],
    4:['in front of','behind','between']
  };
  function blanks(num,items){
    items.forEach(([text,answer,hint],i)=>add(num,i+1,text,answer,hint,{choices:banks[num]}));
  }
  blanks(1,[
    ['The doctor works in a ____________________.','hospital','يعمل الطبيب في المستشفى.'],
    ['It is dark. I need a ____________________.','flashlight','نحتاج إلى مصباح يدوي في الظلام.'],
    ['Please ____________________ the light.','turn on','نطلب تشغيل الضوء.'],
    ['The ____________________ rings in the morning.','alarm','يرنّ المنبّه في الصباح.'],
    ['I have nothing to do. I feel ____________________.','bored','حين لا أجد شيئًا أفعله أشعر بالملل.']
  ]);
  [
    ['We buy fruit and vegetables at the ( supermarket / barbershop ).','supermarket','نشتري الفواكه والخضار من السوبرماركت.'],
    ['My family will ( celebrate / invite ) my birthday.','celebrate','تحتفل عائلتي بعيد ميلادي.'],
    ['I eat a ( banana / alarm ) for breakfast.','banana','الموز فاكهة نأكلها على الفطور.'],
    ['I want to ( invite / wish ) my friends to my party.','invite','أريد دعوة أصدقائي إلى الحفلة.'],
    ['I make a ( wish / barbershop ) before I blow out the candles.','wish','أتمنّى أمنية قبل إطفاء الشموع.'],
    ['My father gets his hair cut at the ( barbershop / supermarket ).','barbershop','يقصّ أبي شعره في محل الحلاقة.'],
    ['The little girl is ( scared / celebrate ) of the big dog.','scared','البنت الصغيرة خائفة من الكلب الكبير.']
  ].forEach(([prompt,answer,hint],i)=>{
    const choices=prompt.match(/\( (.+) \)/)[1].split(' / ');
    add(2,i+1,prompt,answer,hint,{choices,review:prompt});
  });
  blanks(3,[
    ['I brush my teeth every morning and every night. I __________________ brush my teeth.','always','كل صباح وكل ليلة تعني دائمًا.'],
    ['I do not eat fish. I __________________ eat fish.','never','لا آكل السمك أبدًا.'],
    ['I play football on some weekends. I __________________ play football.','sometimes','في بعض عطلات نهاية الأسبوع تعني أحيانًا.'],
    ['I go to school on most days. I __________________ go to school.','usually','في معظم الأيام تعني عادةً.']
  ]);
  blanks(4,[
    ['The ball is at the back of the box. The ball is __________________ the box.','behind','الكرة خلف الصندوق.'],
    ['The girl is standing before the door. She is __________________ the door.','in front of','البنت واقفة أمام الباب.'],
    ['The bank is in the middle of the school and the park. It is __________________ them.','between','يقع البنك بين المدرسة والحديقة.'],
    ['The cat is at the back of the chair. It is __________________ the chair.','behind','القطة خلف الكرسي.']
  ]);
  [
    ['( reads – every night – a story – Dad – to me )',
     ['Dad reads a story to me every night','Every night Dad reads a story to me'],
     'من يقرأ؟ أبي. ماذا يقرأ؟ قصة. لمن؟ لي. متى؟ كل ليلة.'],
    ['( at the zoo – saw – We – big elephants – yesterday )',
     ['We saw big elephants at the zoo yesterday','We saw big elephants yesterday at the zoo',
      'Yesterday we saw big elephants at the zoo','At the zoo we saw big elephants yesterday',
      'Yesterday at the zoo we saw big elephants','At the zoo yesterday we saw big elephants'],
     'رأينا أفيالًا كبيرة في حديقة الحيوان أمس.']
  ].forEach(([prompt,answers,hint],i)=>{
    const words=prompt.slice(2,-2).split(' – ');
    add(5,i+1,prompt,answers[0]+'.',hint,{words,sample:true,
      format:v=>(answers.find(s=>norm(s)===norm(v))||v)+'.',
      accept:v=>answers.some(s=>norm(s)===norm(v))});
  });
  [
    ['The rose grows close to the stone.','rose grows close stone','نسمع صوت o الطويل في الكلمات الأربع. كلمة to لها صوت مختلف.'],
    ['Joe rode his bike home on the road.','Joe rode home road','نسمع صوت o الطويل في الكلمات الأربع. كلمة on فيها صوت قصير.']
  ].forEach(([prompt,answer,hint],i)=>{
    add(6,i+1,prompt,answer,hint,{build:true,sample:false,review:prompt,
      choices:prompt.replace(/\.$/,'').split(' ')});
  });
  const copy='The children celebrate their birthdays with family and friends.';
  const tidy=v=>String(v||'').trim().replace(/\s+/g,' ');
  add(7,0,copy,copy,'ابدأ بحرف T كبير، وراجع تهجئة الكلمات والنقطة في النهاية.',{accept:v=>tidy(v)===copy});

  const opinionText='Write Three opinion sentences by using compound noun + Synonyms ( sunshine – toothbrush - rainbow) follow this structure ( I think + noun + is + adjective.)';
  const synonyms='Synonyms: (beautiful, pretty – useful, helpful- wonderful, amazing )';
  // One attempt per sentence lets Aboud repeat only the sentence that needs work.
  bank.opin.forEach(([noun,,,ar,a,b],i)=>{
    const subject=i?'(?:a |the |my )'+noun:'(?:the )?sunshine';
    const pattern=new RegExp('^I think '+subject+' is (?:beautiful|pretty|useful|helpful|wonderful|amazing)\\.$');
    add(8,i+1,noun,`I think ${i?'a ':''}${noun} is ${a}.`,'', {
      sample:true,accept:v=>pattern.test(tidy(v)),
      hint:`${ar} • ${a} / ${b}`,review:tasks[8]+'<br>'+noun
    });
  });
  function stem(q){
    if(q.num===2||q.num===6)return '';
    if(q.num===8)return `<span class="rev-noun">${esc(q.prompt)}</span>`;
    const text=esc(q.prompt).replace(/_+/, '<b>_____</b>');
    return (q.part?q.part+'. ':'')+text;
  }
  function context(q){
    if(q.num!==8)return '';
    return `<div class="readbox rev-opinion" dir="ltr" lang="en">${esc(opinionText)}<br>${esc(synonyms)}</div>`;
  }
  function hintFor(q,value){
    if(q.num===8){
      const text=tidy(value);
      const tip=!text?'':!text.startsWith('I think ')?'ابدأ بـ I think. ':
        !text.endsWith('.')?'ضع نقطة في آخر الجملة. ':
        /think (toothbrush|rainbow) is /.test(text)?'ضع a قبل الاسم المفرد هنا. ':'';
      const alt=example(q.part-1,true);
      return `${tip}${esc(q.hint)}<span class="gb-solution" dir="ltr" lang="en">${esc(text===alt?q.answer:alt)}</span>`;
    }
    const solution=q.num===2?q.prompt.replace(/\( .+ \)/,q.answer):
      banks[q.num]?q.prompt.replace(/_+/,q.answer):'';
    return (solution?`<span class="gb-solution" dir="ltr" lang="en">${esc(solution)}</span>`:'')+esc(q.hint);
  }
  function customInputs(q,v,show,draft=[]){
    const selected=String(v||'').split(' ');
    const listen=()=>!show&&q.choices.every(w=>lookup.has(w))?sound(q.choices):'';
    function token(word,i){
      const circle=q.num===6;
      const pressed=circle?selected.includes(word):norm(v)===norm(word);
      const right=circle?q.answer.split(' ').includes(word):word===q.answer;
      const style=show?(right?'ok':pressed?'no':''):pressed?'chosen':'';
      const click=circle?`fill(${i},${draft[i]?0:1})`:`pick(${i})`;
      return `<button class="pick token ${style}" aria-pressed="${pressed}" ${show?'disabled':''} onclick="revision.${click}">${esc(word)}${show&&right?' ✓':show&&pressed?' ✗':''}</button>`;
    }
    if(q.num===2){
      const text=esc(q.prompt).replace(/\( .+ \)/,`( ${q.choices.map(token).join(' / ')} )`);
      return `<div class="rev-line" lang="en" dir="ltr">${q.part}. ${text} ${listen()}</div>`;
    }
    if(q.num===6){
      return `<div class="rev-line rev-circle" lang="en" dir="ltr">${q.part}. ${q.choices.map(token).join(' ')}.</div>`;
    }
    if(banks[q.num]){
      const choices=q.choices.map(token).join(' ');
      return `<div class="middle soft rev-bank" lang="en" dir="ltr">${choices}${listen()}</div>
        ${show?'':`<input id="ab-written" lang="en" dir="ltr" type="text" spellcheck="false" autocomplete="off" autocorrect="off" autocapitalize="none" aria-label="اكتب الإجابة" placeholder="…" value="${esc(draft.toString())}" oninput="revision.write(this.value)">`}`;
    }
    return null;
  }
  function write(value){
    revision.typeAnswer(value);
    root.querySelectorAll('.rev-bank button').forEach(b=>{
      const chosen=norm(b.textContent)===norm(value);
      b.classList.toggle('chosen',chosen);
      b.setAttribute('aria-pressed',String(chosen));
    });
  }
  const workbook=makeWorkbook({
    name:'مراجعة الفاينل',label:'Page',routeName:'revision',roundName:'revround',controller:'revision',
    levels,questions,saved,stem,context,hintFor,customInputs,
    buildAnswer:(q,d=[])=>q.choices.filter((word,i)=>d[i]).join(' '),
    eyebrow:'FINAL EXAM REVISION',icon:'📋',tint:'#efe5ff',title:'Final Exam Revision',range:'Grade 2 · Q1–Q8',
    roundsTitle:'أقسام المراجعة',questionsTitle:'فقرات المراجعة',
    source:'<div class="middle ab-review"><a class="btn" href="Final-Exam-Revision.pdf" target="_blank" rel="noopener">ورقة المدرسة الأصلية للطباعة · PDF</a></div>'
  });
  return {...workbook,write};
})();
