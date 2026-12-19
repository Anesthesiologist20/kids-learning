"use strict";
const grammarBook = (() => {
  const levels = [
    {name:'حروف المكان',pages:[6,7,8],title:'Prepositions of Place',icon:'🏘️'},
    {name:'ظروف التكرار',pages:[14,15],title:'Adverbs of Frequency',icon:'🎉'},
    {name:'الضمائر',pages:[17,18],title:'Subject & Object Pronouns',icon:'🦸'},
    {name:'المرادفات',pages:[19],title:'Synonyms',icon:'💬'}
  ];
  const saved = () => mem.grammarBook ??= {sessions:{},last:{},best:{}};
  const instructions = {
    'Read the story':'اقرأ قصة لويس وماكس ثم اختر الجواب.',
    'Complete the sentences':'ارجع للقصة واختر ما يُكمل الجملة.',
    'Circle the correct words':'اختر الكلمات المناسبة للفراغ.',
    'Find the place on the map':'اضغط على المكان المناسب للكلمة التي تحتها خط. الشارع في الأمام.',
    'Unscramble the questions':'اضغط على الكلمات بالترتيب. تقدر ترجع الكلمة بالضغط عليها مرة ثانية.',
    'Answer from the map':'انظر إلى الخريطة واختر ما يُكمل الجواب. الشارع في الأمام.',
    'Your neighborhood':'كوّن جملة عن حيّك. اختر بداية الجملة، ثم حرف المكان ومعلمًا مناسبًا. يمكنك اختيار أكثر من إجابة صحيحة.',
    'Match the pictures':'اختر الصورة التي تصفها الجملة.',
    'Underline the adverb':'اضغط على الكلمة التي تدلّ على عدد مرات حدوث الفعل.',
    'Look and circle':'انظر إلى العلامات واختر ظرف التكرار المناسب.',
    'Rewrite with the adverb':'أعد بناء الجملة بالضغط على الكلمات. ضع الظرف في موقعه المعتاد بجوار الفعل.',
    'Read the table':'اقرأ الجدول واختر ظرف التكرار المناسب.',
    'Read and match':'اقرأ الجملة واختر الردّ المناسب.',
    'Underline the object pronoun':'اضغط على ضمير المفعول في الردّ.',
    'Replace with pronouns':'استبدل كل جزء تحته خط بضمير. اضغط على الكلمات لتكوين الجملة الجديدة.',
    'Complete the dialogue':'اقرأ الحوار واختر الضمير المناسب للفراغ المحدّد.',
    'Name the picture':'اختر الكلمة التي تصف الصورة.',
    'Match the synonyms':'اختر الكلمة التي لها نفس المعنى.',
    'Replace with a synonym':'اختر مرادف الكلمة التي تحتها خط.'
  };
  const questions=[];
  const letter=i=>String.fromCharCode(97+i);
  function add(page,ref,task,prompt,choices,answer,hint,extra={}){
    const level=levels.findIndex(l=>l.pages.includes(page))+1;
    questions.push({id:questions.length,level,page,ref,task,prompt,choices,answer,hint,words:[],...extra});
  }
  const places=['behind','between','in front of'];
  const freq=['always','usually','sometimes','never'];
  const marks=['✓✓✓✓','✓✓✓','✓✓','✗'];
  const meanings=['دائمًا','عادةً','أحيانًا','أبدًا'];
  const sceneLabels=[
    'Louis and Max with Mom and a moving box','Louis shows Max his new school',
    'The boys at the bus stop near the stores','Max points to a building in the park',
    'A child receives a decorated envelope','A family eats food from boxes','An empty classroom',
    'A girl blows out her candles','Two people watching a scary movie',
    'A girl crashing cymbals together','A prize ribbon with a gold star','A smiling boy'
  ];
  const picture=i=>`<span class="gb-picture" role="img" aria-label="${sceneLabels[i]}" style="background-position:${(i%4)*100/3}% ${Math.floor(i/4)*50}%"></span>`;

  // Pages 6–8. The comic and both maps are available in both modes.
  const comic=[
    ['Mom, can I show Max our new neighborhood?'],
    ['There’s my new school, and behind it is the vet where Mom works.','Cool!'],
    ['And where are the stores?','They’re up the street. The bus stop is in front of them.','Is there a park?','Yes. Let’s go.'],
    ['Oh, no … I can’t remember how to get home!','Don’t worry. Look up! Can you see your apartment building?',
     'There! Between those trees and the red building. Yeah! Let’s go that way.']
  ];
  add(6,'1','Read the story','Why do you think Louis can’t remember how to get back home?',
    ['He can’t find Max.','He is new to the neighborhood.','He lives at school.'],
    'He is new to the neighborhood.','لويس يعرّف ماكس على حيّه الجديد، ولسّه ما حفظ طريق البيت.');
  [
    ['___ the apartment buildings?',['Where’s','Where are'],'Where are','المباني جمع، فنستخدم Where are.'],
    ['There are a few up the street. The bus stop is ___ of them.',['behind','in front','between'],'in front','كلمة of موجودة بعد الفراغ. العبارة الكاملة in front of تعني أمام.'],
    ['There! ___ those trees and the red building.',['Behind','Between','In front of'],'Between','المبنى بين الأشجار والمبنى الأحمر.'],
    ['And ___ the stores?',['where are','where’s'],'where are','المتاجر جمع.'],
    ['There’s my new school, and ___ it is the vet where Mom works.',places,'behind','عيادة الحيوانات خلف المدرسة.']
  ].forEach((r,i)=>add(6,'2'+letter(i),'Complete the sentences',...r));
  add(6,'2','Read the story','What do the prepositions describe?',
    ['How often something happens','What color something is','Where something is'],
    'Where something is','هذه الكلمات تصف موقع الشيء.');
  ['library','apartments','fire station','cars'].forEach((thing,i)=>{
    const plural=i%2===1;
    add(7,'3'+letter(i),'Circle the correct words','___ the '+thing+'?',['Where are','Where’s'],
      plural?'Where are':'Where’s', plural?'نسأل عن الجمع باستخدام Where are.':'نسأل عن المفرد باستخدام Where’s وهي اختصار Where is.');
  });
  [
    ['The *apartments* are behind the supermarket.','A','الشقق خلف السوبرماركت.'],
    ['The *toy store* is between the library and the café.','D','متجر الألعاب بين المكتبة والمقهى.'],
    ['The bikes are in front of the *swimming pool*.','C','الدراجات أمام المسبح، إذن المسبح خلفها مباشرة.'],
    ['The *barbershop* is behind the swimming pool.','B','محل الحلاقة خلف المسبح، والمسبح خلف الدراجات.']
  ].forEach(([prompt,key,hint],i)=>add(7,'4'+letter(i),'Find the place on the map',prompt,['A','B','C','D'],key,hint,{map:true}));
  [
    ['the / Where’s / bus stop?','Where’s the bus stop?','the park.',2,'محطة الحافلة أمام الحديقة.'],
    ['benches? / Where / the / are','Where are the benches?','the swings.',2,'المقاعد أمام الأراجيح.'],
    ['Where’s / restaurant? / the','Where’s the restaurant?','the library and the bakery.',1,'المطعم بين المكتبة والمخبز.'],
    ['the / parking lot? / Where’s','Where’s the parking lot?','the supermarket.',0,'موقف السيارات خلف السوبرماركت.'],
    ['the / Where / swings? / are','Where are the swings?','the picnic tables and the benches.',1,'الأراجيح بين طاولات النزهة والمقاعد.']
  ].forEach(([mix,question,tail,index,hint],i)=>{
    add(8,'5 · '+(i+1),'Unscramble the questions',mix,[],question,
      question.startsWith('Where are')?'نستخدم Where are مع الجمع.':'نستخدم Where’s مع المفرد.',{words:mix.split(' / '),hideStem:true});
    const options=['Behind','Between','In front of'];
    // Avoid giving away the previous word order before the test is submitted.
    const subject=question.slice(question.indexOf('the ')+4,-1);
    add(8,'5'+letter(i),'Answer from the map',subject[0].toUpperCase()+subject.slice(1)+' → ___ '+tail,
      options,options[index],hint,{solution:question+' '+options[index]+' '+tail});
  });

  const starters=['It’s','They’re'];
  const landmarks=['my house','the library','the café','the supermarket','the hospital','the bakery'];
  const partLists=[starters,places,landmarks,landmarks];
  function buildAnswer(q,d=[]){
    const [start,place,one,two]=partLists.map((list,i)=>list[d[i]]);
    if(!start||!place||!one||(place==='between'&&(!two||one===two)))return '';
    return start+' '+place+' '+one+(place==='between'?' and '+two:'')+'.';
  }
  [
    ['Where’s your school?','It’s behind my house.'],
    ['Where’s the nearest bus stop?','It’s in front of the library.'],
    ['Where’s your favorite restaurant?','It’s between the café and the bakery.'],
    ['Where are the stores?','They’re behind the hospital.'],
    ['Where’s the park?','It’s in front of the supermarket.']
  ].forEach(([prompt,example],i)=>{
    const start=starters[i===3?1:0];
    add(8,'6'+letter(i),'Your neighborhood',prompt,[],example,
      (i===3?'المتاجر جمع فنبدأ بـ They’re.':'المكان مفرد فنبدأ بـ It’s.')+' اختر المكان بحسب حيّك، ومع between اختر مكانين مختلفين.',
      {build:true,accept:v=>!!v&&v.startsWith(start+' ')});
  });


  // Pages 14–15. The table in this book uses four ticks for always.
  const freqHint=i=>marks[i]+' تعني '+meanings[i]+' ('+freq[i]+').';
  const japan=[
    ['Japanese people usually eat special foods in a box on January 1.',1,1,'الأسرة تتناول الطعام من علب خاصة.'],
    ['Japanese children never go to school on New Year’s.',2,3,'الفصل فارغ لأن الأطفال لا يذهبون إلى المدرسة في ذلك اليوم.'],
    ['On January 1, people give money to children. They always put it inside a decorated envelope.',0,0,'الظرف المزيّن يُعطى للأطفال.']
  ];
  japan.forEach(([text,photo,f,hint],i)=>{
    const choices=['A','B','C'];
    add(14,'3 · '+(i+1),'Match the pictures',text,choices,choices[photo],hint,{photos:true});
  });
  function underline(page,ref,task,text,answer,hint){
    const words=text.split(' ').map(w=>w.replace(/[.,?!]+$/,''));
    add(page,ref,task,text,words,answer,hint,{inline:true,hideStem:true,review:text});
  }
  japan.forEach(([text,photo,f],i)=>underline(14,'3 · '+(i+1),'Underline the adverb',text,freq[f],freqHint(f)));
  [
    ['My mom ___ decorates the house with balloons on my birthday.',[2,0],2],
    ['Children in the U.K. ___ give out candy to their classmates on their birthday.',[3,1],1],
    ['I ___ make a wish when I blow out my candles.',[0,3],0],
    ['Children in Mexico ___ have a piñata on their birthday.',[1,3],1]
  ].forEach(([text,opts,f],i)=>add(14,'4'+letter(i),'Look and circle',text,opts.map(j=>freq[j]),freq[f],
    freqHint(f),{ticks:marks[f]}));
  [
    ['People','celebrate','Mother’s Day on a Sunday.',0],
    ['Children','give','their mother a card.',1],
    ['Moms','are','bored of Mother’s Day!',3],
    ['Children','make','breakfast for their mom.',2]
  ].forEach(([s,verb,rest,f],i)=>{
    const be=verb==='are';
    const answer=[s,be?verb:freq[f],be?freq[f]:verb,rest].join(' ');
    add(15,'5'+letter(i),'Rewrite with the adverb','('+freq[f]+') '+[s,verb,rest].join(' '),[],answer,
      be?'مع فعل be يأتي ظرف التكرار بعده، فنقول Moms are never bored.':'يأتي ظرف التكرار هنا قبل الفعل الرئيسي.',
      {words:[rest,verb,s,freq[f]],ask:'Rewrite with the adverb'});
  });
  const tableRows=[['Katy',0,3,1],['Samir and Nasreen',3,2,0]];
  [
    ['Katy ___ makes a present for her mom on Mother’s Day.',0,0],
    ['Samir and Nasreen ___ invite their friends on their birthdays.',1,2],
    ['Katy ___ stays up until midnight on January 31—she’s too young!',0,1],
    ['Katy ___ invites friends to her house on her birthday.',0,2],
    ['Samir and Nasreen ___ stay up until midnight on January 31.',1,1]
  ].forEach(([text,row,col],i)=>{
    const f=tableRows[row][col+1];
    add(15,'6'+letter(i),'Read the table',text,freq,freq[f],freqHint(f),{table:true});
  });

  // Pages 17–18. Keep replies a–e in printed order for the second part.
  const responses=[
    ['Yes, please! Can you take us?','us','ضمير us يعني إيانا، ويعود على الشخصين.'],
    ['Yes. Can you help me, please?','me','الشخص يطلب المساعدة لنفسه، فنستخدم me.'],
    ['I live here. I can help you.','you','الشخص الضائع هو الذي سيحصل على المساعدة.'],
    ['Yes. Do you like them?','them','يشير them إلى الحذاءين.'],
    ['OK. I’ll help him.','him','يعود him على الأب.']
  ];
  [
    ['Help! I’m lost.',2,'الشخص الذي يسكن هنا يستطيع مساعدة التائه.'],
    ['Are those your new shoes?',3,'يسأل عن الحذاءين، فيردّ الآخر ويسأله عن رأيه فيهما.'],
    ['Dad is busy in the garden.',4,'سيقدّم المتحدث المساعدة للأب.'],
    ['Do you have some homework?',1,'يطلب المتحدث مساعدة في الواجب.'],
    ['Do you both want to go see the fireworks?',0,'السؤال لشخصين، وهما يطلبان الذهاب مع السائل.']
  ].forEach(([prompt,key,hint],i)=>add(17,'3 · '+(i+1),'Read and match',prompt,responses.map(r=>r[0]),responses[key][0],hint,{full:true}));
  responses.forEach(([text,word,hint],i)=>underline(17,'3'+letter(i),'Underline the object pronoun',text,word,hint));
  [
    ['Many people start a healthy habit for the new year. It’s a good time to try ___.','them it him','it','العادة شيء واحد، لذلك نستخدم it.'],
    ['Fireworks are very loud. Some children are scared of ___.','them it him','them','الألعاب النارية جمع، ويعود عليها them.'],
    ['The cousins are playing hide-and-seek with Max. But they can’t find ___.','them it him','him','الذي يبحثون عنه هو ماكس، فنستخدم him.'],
    ['I made my dad a card for Father’s Day. He liked ___.','us her it','it','البطاقة شيء واحد.'],
    ['It’s my sister’s birthday today. I gave ___ a big balloon.','us her it','her','الأخت هي من تلقّت البالون، فنختار her.'],
    ['It’s raining and we’re bored. Can you play a game with ___, Mom?','us her it','us','يتحدث الأطفال عن أنفسهم. نستخدم us بعد with.']
  ].forEach(([prompt,options,answer,hint],i)=>add(17,'4'+letter(i),'Circle the correct words',prompt,options.split(' '),answer,hint));
  [
    ['*Eva* invites *her friends* to her birthday party.','She','invites','them','to her birthday party.','إيفا هي الفاعل، والأصدقاء هم المدعوّون.'],
    ['*The children* give *Eva* presents.','They','give','her','presents.','الأطفال هم الفاعل، وإيفا هي من تأخذ الهدايا.'],
    ['*Eva’s mom* makes *Eva* a special cake.','She','makes','her','a special cake.','الأم هي التي تصنع الكعكة لإيفا.'],
    ['*Eva* is enjoying *her party*.','She','is enjoying','it','.','إيفا هي الفاعل، والحفلة شيء واحد.']
  ].forEach(([prompt,subject,verb,object,tail,hint],i)=>{
    const answer=[subject,verb,object,tail].join(' ').replace(' .','.');
    // Distractors make the learner choose both pronouns, not just arrange the words.
    add(18,'5'+letter(i),'Replace with pronouns',prompt,[],answer,hint,{
      replace:true,subject,verb,object,tail,ask:'Replace with pronouns',
      guide:'اختر ضمير الفاعل ثم ضمير المفعول بدل الجزأين اللذين تحتهما خط.',
      build:true,accept:v=>v===answer
    });
  });
  const dialogue=[
    ['Dad','Can you help (a) ___ get ready for your party?'],
    ['Child','Sure, Dad. What can I do?'],
    ['Dad','First, here are the plates. Put (b) ___ on the table.'],
    ['Child','OK.'],
    ['Dad','Thanks. I made this smoothie. Pour (c) ___ into this jug, please.'],
    ['Child','Thanks, Dad! I love smoothies.'],
    ['Dad','Now we need to blow up all of these balloons. Where’s your mom? Can you ask (d) ___ to help!'],
    ['Child','Sure! Mom, can you come and help (e) ___ blow up the balloons, please?']
  ];
  [
    [0,'me','الأب يطلب من الطفل أن يساعده هو.'],
    [2,'them','الأطباق جمع.'],
    [4,'it','المشروب شيء واحد.'],
    [6,'her','السؤال عن الأم.'],
    [7,'us','الطفل يطلب المساعدة له ولأبيه.']
  ].forEach(([line,answer,hint],i)=>add(18,'6'+letter(i),'Complete the dialogue',dialogue[line][1],
    ['us','it','me','them','her'],answer,hint,{line}));

  // Page 19. Synonyms are keyed by meaning.
  const labels=['loud','scared','glad','fantastic'];
  [
    ['scared','الأب والطفل خائفان.'],
    ['loud','الصنجان يصدران صوتًا عاليًا.'],
    ['fantastic','وسام الفوز يدل على أداء رائع.'],
    ['glad','الولد مبتسم وسعيد.']
  ].forEach(([answer,hint],i)=>add(19,'1'+letter(i),'Name the picture','',labels,answer,hint,{picture:picture(8+i)}));
  [
    ['fantastic','great','رائع'],['quick','fast','سريع'],['big','large','كبير'],
    ['sad','unhappy','حزين'],['afraid','scared','خائف']
  ].forEach(([prompt,answer,meaning],i)=>add(19,'2 · '+(i+1),'Match the synonyms',prompt,
    ['large','scared','fast','unhappy','great'],answer,'كلتا الكلمتين تعني «'+meaning+'».'));
  [
    ['The party was very *noisy*.','loud','صاخب أو مرتفع الصوت.'],
    ['I am *scared* of the new movie.','afraid','خائف.'],
    ['I gave my mom some *pretty* flowers.','beautiful','جميلة.'],
    ['I feel *sad*, and I want to cry.','unhappy','حزين أو غير سعيد.'],
    ['The fireworks for Independence Day were *great*!','fantastic','رائعة.']
  ].forEach(([prompt,answer,hint],i)=>add(19,'3'+letter(i),'Replace with a synonym',prompt,
    ['beautiful','fantastic','unhappy','loud','afraid'],answer,hint));


  function lesson(n){
    const block=(ar,example)=>`<p>${ar}</p><div lang="en" dir="ltr">${example}</div>`;
    const example=(a,b)=>`<div class="gb-example" lang="en" dir="ltr">${a}<br><strong>${b}</strong></div>`;
    const audioWord=w=>lookup.has(w)||lookup.has(w.toLowerCase())?sound(w):'';
    let body='';
    if(n===1){
      body=block('نسأل عن مكان واحد بـ Where’s، وعن أكثر من مكان بـ Where are.','');
      const rows=[
        ['خلف','Where are the apartments?','They’re behind the school.'],
        ['بين','Where’s the bakery?','The bakery is between the barbershop and the post office.'],
        ['أمام','Where’s the ambulance?','The ambulance is in front of the hospital.']
      ];
      rows.forEach(([ar,a,b],i)=>{
        body+=`<div class="line"><strong>${ar}</strong><span class="row">${en(places[i])} ${audioWord(places[i])}</span></div>`+example(a,b);
      });
    }else if(n===2){
      const sentences=['On my birthday, I always have a birthday cake with candles.',
        'My brother usually goes to the movie theater and has popcorn on his birthday.',
        'My grandparents sometimes have dinner with us on my birthday.',
        'I never do any homework or chores on my birthday.'];
      body=picture(7)+'<p>ظرف التكرار يوضح كم مرّة يحدث الفعل. نضعه عادةً قبل الفعل الرئيسي، وبعد am أو is أو are.</p>';
      freq.forEach((w,i)=>{
        body+=`<div class="line"><strong>${meanings[i]}</strong><span class="row">${en(w+'  '+marks[i])} ${audioWord(w)}</span></div>
          <div class="gb-example" lang="en" dir="ltr">${sentences[i].replace(w,'<b>'+w+'</b>')}</div>`;
      });
      body+=block('لاحظ مكان الظرف مع فعل الكينونة.','Moms are <b>never</b> bored.');
    }else if(n===3){
      body=block('ضمير الفاعل يبيّن من يقوم بالفعل. ضمير المفعول يبيّن من يقع عليه الفعل.',
        '<div class="gb-pronouns">'+['I → me','you → you','he → him','she → her','it → it','we → us','they → them'].map(p=>'<b>'+p+'</b>').join('')+'</div>');
      body+=example('Dad helps my sister and me make cakes.','He helps us make cakes.')+
        example('The children hit the piñata.','They hit it.')+
        example('Lucy invites her classmates to the party.','She invites them to the party.')+
        example('My cousin and I make my grandma a present.','We make her a present.');
    }else{
      body=block('المرادفات كلمات لها معانٍ متشابهة. نستخدمها حتى لا نكرّر الكلمة نفسها.',
        'Synonyms are words with similar meanings. Using synonyms means that we don’t have to repeat the same word.');
      [['small','little'],['noisy','loud'],['pretty','beautiful'],['happy','glad']].forEach(([a,b])=>{
        body+=`<div class="pair" dir="ltr">${en(a)} → <strong>${en(b)}</strong>${audioWord(b)}</div>`;
      });
    }
    return `<details class="gb-lesson"><summary>${svg('book')} راجع القاعدة والأمثلة</summary><div class="soft">${body}</div></details>`;
  }

  function comicStrip(open){
    return `<details class="ab-story gb-comic" ${open?'open':''}><summary>اقرأ القصة • ${en('Our New Neighborhood')}</summary>
      <div lang="en" dir="ltr">${comic.map((lines,i)=>`<section>${picture(i)}<div>${lines.map(t=>'<p>'+esc(t)+'</p>').join('')}</div></section>`).join('')}</div></details>`;
  }
  const site=(icon,text)=>`<div class="gb-site"><span aria-hidden="true">${icon}</span>${text}</div>`;
  const road='<div class="gb-road"></div>';
  const town=()=>`<div class="gb-town" dir="ltr" lang="en">
    <div class="gb-park"><strong>Park</strong>${site('🧺','Picnic tables')}${site('<svg viewBox="0 0 92 44"><path d="M4 42 20 4H72L88 42" stroke="#c05238" stroke-width="5"/><path d="M29 5V32H42V5M50 5V32H63V5"/><path d="M27 32H44M48 32H65" stroke="#086998" stroke-width="5"/></svg>','Swings')}${site('🪑🪑','Benches')}</div>
    <div class="gb-center">${site('🚙 🚕','Parking lot')}${site('🛒','Supermarket')}</div>
    <div class="gb-shops">${site('🥖','Bakery')}${site('🍕','Restaurant')}${site('📚','Library')}</div>
    <div class="gb-bus">🚏 Bus stop</div>${road}</div>`;
  function table(){
    return `<table class="gb-table" lang="en" dir="ltr"><thead><tr><th scope="col">Name</th>
      <th scope="col">Make a present for Mother’s Day</th><th scope="col">Stay up until midnight on January 31</th>
      <th scope="col">Invite friends for birthday</th></tr></thead><tbody>
      ${tableRows.map(([name,...row])=>`<tr><th scope="row">${name}</th>${row.map(f=>'<td>'+marks[f]+'</td>').join('')}</tr>`).join('')}</tbody></table>`;
  }
  function conversation(q){
    return `<details class="ab-story"><summary>اقرأ الحوار كاملًا • ${en('Getting ready')}</summary>
      <div lang="en" dir="ltr" class="gb-talk">${dialogue.map(([speaker,text],i)=>
        `<p class="${i===q.line?'gb-active':''}"><b>${speaker}</b> · ${text}</p>`).join('')}</div></details>`;
  }
  function context(q,test){
    let html='';
    if(q.page===6)html=comicStrip(q.ref==='1');
    if(q.page===8&&!q.build)html=town();
    if(q.picture)html=q.picture;
    if(q.ticks)html=`<div class="gb-marks" dir="ltr">${q.ticks}</div>`;
    if(q.table)html=table();
    if(q.line!=null)html=conversation(q);
    return (test?'':lesson(q.level))+html;
  }
  function stem(q){
    if(q.hideStem)return '';
    return esc(q.prompt).replace(/\*([^*]+)\*/g,'<u>$1</u>').replace('___','<b>____</b>');
  }
  function hintFor(q){
    const solution=q.solution||(q.prompt.includes('___')?q.prompt.replace('___',q.answer):'');
    return (solution?`<span class="gb-solution" lang="en" dir="ltr">${esc(solution)}</span>`:'')+esc(q.hint);
  }
  const subjects=['I','You','He','She','It','We','They'];
  const objects=['me','you','him','her','it','us','them'];
  function sentence(q,d=[]){
    if(!q.replace)return buildAnswer(q,d);
    if(!subjects[d[0]]||!objects[d[1]])return '';
    return [subjects[d[0]],q.verb,objects[d[1]],q.tail].join(' ').replace(' .','.');
  }
  function builder(q,d=[]){
    const row=(i,opts,label)=>`<div class="gb-field"><span class="small" dir="rtl">${label}</span>
      <div class="middle">${opts.map((w,j)=>`<button class="token ${d[i]===j?'primary':''}" aria-pressed="${d[i]===j}" onclick="grammarBook.fill(${i},${j})">${esc(w)}</button>`).join('')}</div></div>`;
    let text,fields;
    if(q.replace){
      fields=row(0,subjects,'١ · ضمير الفاعل')+row(1,objects,'٢ · ضمير المفعول');
      text=[subjects[d[0]]||'___',q.verb,objects[d[1]]||'___',q.tail].join(' ').replace(' .','.');
    }else{
      const [start,place,first,last]=partLists.map((list,i)=>list[d[i]]||'___');
      const two=place==='between';
      text=start+' '+place+' '+first+(two?' and '+last:'')+'.';
      fields=row(0,starters,'١ · بداية الجملة')+row(1,places,'٢ · حرف المكان')+row(2,landmarks,'٣ · المكان');
      if(two)fields+=row(3,landmarks,'٤ · المكان الثاني')+
        (first===last&&first!=='___'?'<p class="ab-needed" dir="rtl">اختر مكانين مختلفين.</p>':'');
    }
    return `<div dir="ltr" lang="en"><div class="gb-built" aria-live="polite">${esc(text)}</div>${fields}</div>`;
  }
  function customInputs(q,v,show,draft){
    if(q.build)return show?'':builder(q,draft);
    function option(j,html,css=''){
      const selected=v===q.choices[j],yes=q.choices[j]===q.answer;
      const style=show?(yes?'ok':selected?'no':''):selected?'chosen':'';
      return `<button lang="en" class="pick ${css} ${style}" aria-pressed="${selected}" ${show?'disabled':''} onclick="grammarBook.pick(${j})">${html}${show&&yes?' ✓':show&&selected?' ✗':''}</button>`;
    }
    if(q.map){
      const slot=i=>option(i,q.choices[i],'gb-slot');
      return `<div class="gb-map" dir="ltr" lang="en"><div class="gb-west">${slot(0)}${site('🛒','Supermarket')}</div>
        <div class="gb-east">${slot(1)}${slot(2)}${site('🚲 🚲','Bikes')}</div>
        ${road}<div class="gb-south">${site('📖','Library')}${slot(3)}${site('☕','Café')}</div></div>
        ${q.ref==='4d'?'<p class="small center" dir="ltr" lang="en">The bikes are in front of the swimming pool.</p>':''}`;
    }
    if(q.photos)return `<div class="gb-photos" dir="ltr">${q.choices.map((w,i)=>option(i,picture(i+4)+w)).join('')}</div>`;
    if(q.inline)return `<div class="gb-inline" dir="ltr">${q.prompt.split(' ').map((w,i)=>option(i,esc(w))).join(' ')}</div>`;
    return null;
  }

  return makeWorkbook({
    name:'كتاب القواعد',label:'GB',routeName:'gb',roundName:'gbround',controller:'grammarBook',
    levels,questions,instructions,saved,stem,context,hintFor,lesson,customInputs,buildAnswer:sentence,
    eyebrow:'ABOUD’S GRAMMAR BOOK',icon:'📘',tint:'#dbeaff',title:'Grammar Book',range:'6–8 · 14–15 · 17–19'
  });
})();
