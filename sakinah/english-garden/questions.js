/* Four-page Grade 4 review. IDs follow the printed order, starting at 1.
   The bank's order is independent of the shuffled tiles shown in a run. */
'use strict';
const Garden = (() => {
  const topics = [
    ['المحادثة','General Questions'],
    ['الكتابة','Controlled Writing'],
    ['قراءة الجمل','Reading'],
    ['القواعد','Grammar'],
    ['المفردات','Vocabulary'],
    ['الإملاء','Spelling']
  ];
  const paragraph = [
    'My brother and I help our grandparents on Saturdays. I usually ',
    ' the floor. Then, I ', ' the animals. My brother ', ' the trash. My brother always ',
    ' the table after we eat and then I ', ' the dishes for my grandma.'
  ];
  let topic = 0;
  const bank = {};
  const ids = [];
  const add = (prompt, options, answer, why, extra = {}) => {
    const id = ids.length + 1;
    ids.push(id);
    bank[id] = {id, topic, page: id < 15 ? 1 : id < 34 ? 2 : id < 57 ? 3 : 4,
      kind: 'choice', prompt, options, answer, why, ...extra};
  };
  const pick = (prompt, options, right, why, extra) => add(prompt, options, options[right], why, extra);

  // I. General questions
  pick('What is your favorite story?', ['I like to jump a rope.', 'Cinderella.'], 1,
    'السؤال عن قصّتكِ المفضلة. سندريلا اسم قصة، أمّا القفز بالحبل فهو نشاط.');
  pick('How was your day at school yesterday?', ['It was great.', 'I played soccer.'], 0,
    'نسأل كيف كان اليوم، فنصفه بكلمة great. أمّا لعب الكرة فيخبرنا عمّا فعلتِه.');
  pick('What time do you get up in the morning?', ['At 6 o’clock.', 'Yes, she did.'], 0,
    'السؤال الذي يبدأ بـ What time يحتاج إلى وقت محدّد. نضع at قبل الساعة.');
  pick('Whose dress is this?', ['I usually do it on weekend.', 'It is mine.'], 1,
    'نسأل بـ Whose عن صاحب الشيء. تعني mine أن الفستان لي.');
  pick('Can I help you with your homework?', ['Yes, please!', 'No, I couldn’t.'], 0,
    'هنا يعرض شخص مساعدتكِ في الواجب. تقبلين العرض بأدب بقولكِ Yes, please!');
  pick('What are you doing now?', ['I am watching TV.', 'It was boring.'], 0,
    'كلمة now تعني الآن. نجيب عن الفعل الجاري بـ I am وفعل ينتهي بـ ing.');
  pick('How many brothers do you have?', ['No, I didn’t.', 'I have 3 brothers.'], 1,
    'نسأل بـ How many عن العدد، فنذكر عدد الإخوة.');
  pick('How often do you visit your grandparents?', ['I always visit them.', 'I love my grandpa.'], 0,
    'يسأل How often عن تكرار الزيارة. كلمة always تعني دائمًا.');
  pick('Is this your bag?', ['Yes, I have.', 'Yes, it is mine.'], 1,
    'السؤال عن ملكية الحقيبة. تعني It is mine أنها لي.');
  pick('What is your favorite place to visit?', ['Diriyah is my favorite place.', 'I usually visit my uncle.'], 0,
    'يطلب السؤال اسم مكانكِ المفضّل. الدرعية اسم مكان.');
  pick('What are you doing?', ['I am reading.', 'I am eating.'], 0,
    'يمسك الولد كتابًا مفتوحًا ويقرأه.', {pic:1});
  pick('How often do you sweep the floor?', ['Yes, I am.', 'I usually sweep the floor.'], 1,
    'نجيب عن عدد مرات كنس الأرض بظرف تكرار مثل usually، أي عادةً.');
  pick('What time do you go to sleep?', ['I wake up at 7:00.', 'I go to sleep at 10:30 p.m.'], 1,
    'السؤال عن وقت النوم. تعني wake up الاستيقاظ، وgo to sleep الذهاب للنوم.');
  pick('What chores do you help your family with?', ['I make the bed.', 'Yes, I can.'], 0,
    'كلمة chores تعني الأعمال المنزلية. ترتيب السرير مثال على هذه الأعمال.');

  // II. Controlled writing
  topic = 1;
  const chores = ['takes out','feed','sweep','wash','clears'];
  [
    [2,'مع I نستخدم الفعل في صورته الأساسية. عبارة sweep the floor تعني أكنس الأرض.'],
    [1,'نقول feed the animals عندما نقدّم الطعام للحيوانات.'],
    [0,'أخي شخص واحد. نضيف s إلى take فنقول My brother takes out the trash.'],
    [4,'بعد الأكل يرفع أخي الأطباق عن الطاولة. نضيف s إلى clear مع My brother.'],
    [3,'أنا أغسل الصحون لجدّتي. نستخدم wash من دون s مع I.']
  ].forEach(([n,why],gap)=>pick('Fill in the missing word.',chores,n,why,{kind:'passage',gap}));
  const build = (tiles,answer,why,period=false) => add('Rearrange the words.', tiles,answer,why,{kind:'order',period});
  build(['took photos','zoo','at the','She'], 'She took photos at the zoo.',
    'نبدأ بالفاعل She ثم ما فعلته took photos، ثم المكان at the zoo.',true);
  build(['he','the movie?','like','Did'], 'Did he like the movie?',
    'يبدأ سؤال الماضي بـ Did ثم الفاعل he ثم الفعل الأساسي like.');
  build(['often','does','How','your','dad','cook','?'], 'How often does your dad cook?',
    'نبدأ بـ How often، ثم نضع does قبل your dad، وبعده الفعل cook.');
  pick('My mom and dad are my ___.',['uncle','parents','grandparents'],1,
    'الأم والأب معًا هما الوالدان، أي parents. أمّا grandparents فتعني الأجداد.');
  pick('They ___ (100%) have dinner together.',['always','usually','sometimes'],0,
    'النسبة 100% تعني كل مرة بلا استثناء. نستخدم always قبل الفعل have.');
  pick('She is my mom.',['daddy','granny','mommy'],2,
    'كلمة mommy اسم محبّب للأم. نستخدم daddy للأب وgranny للجدة.',
    {instruction:'Choose the informal word for “mom”.'});
  build(['wash','Can','you','help','me','my','car','?'], 'Can you help me wash my car?',
    'نبدأ الطلب بـ Can you help me، ثم نذكر ما نريد المساعدة فيه وهو wash my car.');
  pick('I am reading a ___.',['pen','grass','comic book'],2,'نقرأ قصّة مصوّرة. كلمة pen تعني قلمًا وgrass تعني عشبًا.');
  pick('They take the ___ to school every day.',['bike','bus','plane'],1,
    'تعبير take the bus يعني ركوب الحافلة. وللدراجة نقول عادةً ride a bike.');
  pick('They water the ___ in the yard.',['trash','flower','table'],1,
    'هنا water فعل بمعنى يسقون. نسقي الزهرة في فناء المنزل.');

  // III. Reading short sentences, matching and picture checks
  topic = 2;
  const scene = (pic, options, right, why) => pick('Choose the correct sentence.',options,right,why,{pic,kind:'scene'});
  scene(2,['They set the table.','They cut the grass.'],0,'يضع الأطفال الأطباق على الطاولة استعدادًا للطعام.');
  scene(3,['I fix the hose.','I water the plants.'],1,'يصبّ الولد الماء على النباتات. تعني fix the hose إصلاح خرطوم الماء.');
  scene(4,['I play video games.','I play board games.'],0,'تظهر يد تحكّم وشاشة عليها لعبة سباق. ألعاب الطاولة تُسمى board games.');
  scene(5,['She is shy.','She is lazy.'],0,'تنظر الفتاة بخجل ووجنتاها محمرّتان. كلمة shy تعني خجولة.');
  const matches = ['She feeds the chickens.','I always read comic books.','They catch the bus.'];
  [[7,1,'يقرأ الولد كتابًا فيه رسوم وحوارات داخل فقاعات.'],[8,2,'يصعد الأطفال إلى الحافلة. عبارة catch the bus تعني يلحقون بالحافلة ويركبونها.'],
   [6,0,'تنثر الفتاة الحبوب للدجاج. نضيف s إلى feed بعد She.']].forEach(([pic,n,why]) =>
     pick('Match the picture to a sentence.',matches,n,why,{pic,kind:'match'}));
  const check = (pic,prompt,correct,why,caption=prompt) =>
    pick(prompt,['True','False'],correct?0:1,why,{pic,kind:'check',caption});
  check(9,'I always walk in the park.',true,'الولد يمشي في الحديقة. تعني 100% أنه يفعل ذلك دائمًا.');
  check(10,'He is fishing in a boat.',true,'يمسك الولد صنّارة ويصطاد من داخل القارب.');
  check(11,'She is playing soccer.',false,'تمسك الفتاة مضربًا وتلعب التنس، بينما كلمة soccer تعني كرة القدم.','She is playing tennis.');
  check(12,'I wash the dishes.',true,'يغسل الولد الصحون بالماء والإسفنجة.');
  check(13,'Sweep the floor.',false,'الفتاة ترتدي سترتها. عبارة Sweep the floor تعني اكنسي الأرض.','She is getting dressed.');
  check(14,'Take out the trash.',true,'يحمل الولد كيس النفايات إلى الحاوية في الخارج.');

  // IV. Grammar
  topic = 3;
  pick('She ___ a movie.', ['didn’t see','didn’t saw'],0,
    'بعد didn’t نستخدم الفعل الأساسي see، لأن did نفسها تدل على الماضي.');
  pick('They ___ football every day.', ['play','are playing'],0,
    'تدلّ every day على عادة يومية. مع They في المضارع البسيط نستخدم play.');
  pick('How often ___ you help your family?', ['does','do'],1,
    'مع you نستخدم do للسؤال عن العادات. نستخدم does مع he وshe وit.');
  pick('Did you ___ photos in the park?', ['take','took'],0,
    'تدلّ Did على الماضي، فيبقى الفعل بعدها في صورته الأساسية take.');
  pick('She ___ early.', ['always sleeps','sleeps always'],0,
    'نضع ظرف التكرار always قبل الفعل الرئيسي sleeps.');
  pick('___ he send an e-mail last week?', ['Does','Did'],1,
    'عبارة last week تعني الأسبوع الماضي. يبدأ السؤال بـ Did ثم نستخدم send.');
  pick('I like soccer, ___ I don’t like tennis.', ['and','but'],1,
    'الجملة الأولى فيها شيء نحبه والثانية فيها شيء لا نحبه. نربط الفكرتين المختلفتين بـ but.');
  pick('How often ___ you see your cousin?', ['does','do','are'],1,
    'نضع do قبل you في سؤال عن تكرار فعل مثل see.');
  pick('How often does ___ have a cold?', ['she','you','they'],0,
    'توافق does الضمير she. مع you أو they نستخدم do.');
  pick('Whose dress was it? It was ___.', ['my','your','mine'],2,
    'نستخدم mine وحدها دون اسم بعدها. نضع بعد my وyour اسمًا مثل my dress.');
  pick('Can you help me set the table?', ['Offer','Request','Order'],1,
    'المتحدث يطلب من شخص آخر مساعدته. نستخدم Can you …? لطلب شيء بأدب.',
    {instruction:'What does this question express?'});
  pick('He is ___ TV right now.', ['watching','watch','watches'],0,
    'يحدث الفعل الآن. يتكوّن المضارع المستمر هنا من is ثم watching.');
  pick('She ___ to school by bus every day.', ['is going','goes','go'],1,
    'تصف every day عادة. مع She في المضارع البسيط يصبح go في صيغة goes.');
  pick('We use “Can I …?” to express a / an ___.', ['offer','request','Can’t'],0,
    'في هذا المثال أعرض عليكِ المساعدة، وهذا offer. أمّا Can I borrow a pen? فهو طلب إذن، والمعنى يتغيّر حسب الموقف.',
    {example:'“Can I help you with your homework?”'});

  // V. Vocabulary
  topic = 4;
  const words = ['present','helpful','fix','piano','cry','wash the dishes','graduation'];
  [[2,'تُستخدم الأداة لإصلاح الأنبوب. كلمة fix تعني يُصلح.'],
   [5,'تفرك الفتاة طبقًا بالصابون. تعني العبارة غسل الصحون.'],
   [0,'العلبة الملفوفة بشريط هدية. هنا تعني present هدية.'],
   [6,'القبعة والشهادة من رموز التخرّج.'],
   [1,'تمدّ الفتاة يدها لتساعد الولد على النهوض. نصفها بأنها متعاونة.'],
   [4,'تسيل الدموع على وجه الطفل. الفعل cry يعني يبكي.'],
   [3,'هذه آلة موسيقية لها مفاتيح بيضاء وسوداء.']].forEach(([n,why],i)=>
      pick('Choose the matching word.',words,n,why,{pic:15+i,kind:'wordbank'}));
  const word = (pic,options,n,why) => pick('Choose the correct word.',options,n,why,{pic,kind:'word'});
  word(22,['Strong','Weak'],1,'الثقل أكبر من قدرة الولد ولا يستطيع رفعه. تعني weak ضعيفًا وstrong قويًا.');
  word(23,['Helpful','Lazy'],1,'يستلقي على الأريكة ويترك الفوضى من حوله. تصف كلمة lazy الكسل.');
  word(24,['Cycling','Fishing'],1,'الصنّارة والسمكة تدلّان على الصيد. تعني cycling ركوب الدرّاجة.');
  word(25,['Running','Reading'],0,'الولد يركض في المضمار. انتبهي إلى الفرق بين running وreading.');
  word(26,['Dad','Grandma'],0,'يحمل الأب طفلته على كتفيه. تعني grandma الجدّة.');
  word(27,['Wake up','Get up'],1,'الولد واقف خارج سريره. تعني wake up أن تستيقظي، وget up أن تنهضي من السرير.');
  word(28,['Trash can','Leaves'],0,'هذه حاوية تضعين فيها النفايات. كلمة leaves تعني أوراق الشجر.');
  word(29,['Get dressed','Get undressed'],1,'يخلع الولد سترته كما تبيّن الأسهم. نقول get dressed عندما نرتدي ملابسنا.');
  word(30,['Water','Feed'],1,'تُطعم الفتاة الزرافة أوراق الشجر. نستخدم feed لتقديم الطعام وwater للسقي.');
  word(31,['Leaves','Dishes'],0,'هذه أوراق شجر. مفردها leaf وجمعها leaves.');

  // VI. Orthography
  topic = 5;
  const spell = (pic,pattern,options,letter,why) =>
    add(pattern,[...options],letter,why,{pic,kind:'spell',caption:pattern.replace('_',letter)});
  spell(32,'chicke_','mn','n','دجاجة. تنتهي كلمة chicken بالحرفين en.');
  spell(33,'te_ting','xk','x','إرسال رسائل نصية. نكتب text ثم نضيف ing.');
  spell(34,'mu_ic','sk','s','موسيقى. نكتب حرف s في الوسط، حتى لو سمعناه قريبًا من صوت الزاي.');
  spell(35,'dr_p','ou','o','يُسقط شيئًا من يده. نكتب o بين r وp في drop.');
  spell(36,'shou_','et','t','يصيح بصوت عالٍ. تنتهي كلمة shout بالمقطع out.');
  spell(37,'grand_a','pm','p','الجدّ هو grandpa، أمّا الجدّة فهي grandma.');
  spell(38,'kitte_','bn','n','قطّ صغير. تنتهي كلمة kitten بالحرفين en.');
  spell(39,'ch_tty','ae','a','كثيرة الكلام. ابدئي بكلمة chat ثم أضيفي ty لتكتبي chatty.');
  spell(40,'g_ass','rt','r','عشب. تبدأ كلمة grass بالحرفين gr.');
  spell(41,'mos_uito','bq','q','بعوضة. تذكّري أنّ q يأتي قبل u في mosquito.');
  spell(42,'Bi_e','fk','k','درّاجة. نضع k بين i وe لتكتمل كلمة Bike.');

  const photos = ids.filter(id=>bank[id].pic).sort((a,b)=>bank[a].pic-bank[b].pic);
  const groups = topics.map((_,i)=>ids.filter(id=>bank[id].topic===i));
  return {bank,ids,topics,paragraph,photos,groups};
})();
