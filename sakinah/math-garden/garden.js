'use strict'
const $=id=>document.getElementById(id)
const app=$('app'),modal=$('modal')
const ar=x=>String(x).replace(/[0-9]/g,c=>'٠١٢٣٤٥٦٧٨٩'[Number(c)])
const digits=x=>String(x).replace(/[٠-٩۰-۹]/g,d=>d.charCodeAt(0)&15).replace(/\D/g,'').slice(0,12)
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
// Keep the stored operands, comparisons and answer keys in logical order.
// RTL lays out the terms; a whole numeral (including an underline or a missing
// digit) is a single LTR run. A math sign in its own RTL run mirrors <, > and
// parentheses, including when the sign appears by itself on an answer button.
const mathNames={'+':'زائد','−':'ناقص','×':'ضرب','÷':'قسمة','=':'يساوي','≈':'يساوي تقريبًا','>':'أكبر من','<':'أصغر من','⟶':'يعطي','◯':'فراغ','□':'فراغ','(':'افتح القوس',')':'أغلق القوس','–':'إلى'}
const mathSign=ch=>ch==='⟶'?'<bdi class="mathArrow" dir="ltr">⟵</bdi>':'<bdi class="mathSign" dir="rtl">'+esc(ch)+'</bdi>'
function mathTerm(token){
 const parts=token.match(/[0-9٠-٩۰-۹٬_□]+|[^\s]/gu)||[]
 return '<span class="mathTerm" dir="rtl">'+parts.map(part=>{
  if(/^[()<>+=×÷−≈◯⟶،–]$/u.test(part))return mathSign(part)
  return '<bdi class="mathAtom" dir="ltr">'+ar(esc(part)).replace(/_([٠-٩])_/g,'<u>$1</u>')+'</bdi>'
 }).join('')+'</span>'
}
function expression(value){
 const raw=String(value).trim()
 const tokens=raw.replace(/([+−×÷=≈<>⟶◯،–])/gu,' $1 ').trim().split(/\s+/)
 const label=raw.replaceAll('_','').replace(/[+−×÷=≈><⟶◯□()–]/gu,c=>' '+mathNames[c]+' ').replace(/\s+/g,' ').trim()
 // Wrap between complete terms on small screens, never inside a number or
 // between an operation sign and the term it introduces.
 const pieces=[]
 for(let i=0;i<tokens.length;i++){
  const pair=i>0&&i+1<tokens.length&&/^[+−×÷=≈<>⟶◯□،–]$/u.test(tokens[i])
  const op=pair?mathSign(tokens[i++])+' ':''
  pieces.push('<span class="mathPair" dir="rtl">'+op+mathTerm(tokens[i])+'</span>')
 }
 return '<bdi class="expr'+(raw.length<11?' compact':'')+'" dir="rtl" role="math" aria-label="'+esc(ar(label))+'">'+pieces.join(' ')+'</bdi>'
}
const math=s=>/^\d+(?:\s*،\s*\d+)+$/.test(s)?orderedNumbers(s.split(/\s*،\s*/)):expression(s)
const fmt=x=>String(x).split(/(\[[^\]]+\])/).map((s,i)=>i%2?math(s.slice(1,-1)):ar(esc(s))).join('')
const icons={
 mix:'M3 6L12 2L21 6L12 10ZM3 11L12 15L21 11M3 16L12 20L21 16',
 back:'M4 12H20M13 5L20 12L13 19',next:'M20 12H4M11 5L4 12L11 19',
 book:'M12 6C9 4 5 4 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
 edit:'M4 20L9 19L21 7L17 3L5 15Z M14 6L18 10M3 21H21',
 note:'M6 3H18Q20 3 20 5V19Q20 21 18 21H6Q4 21 4 19V5Q4 3 6 3M8 3V21M12 9H16M12 13H15M2 8H5M2 16H5',
 chart:'M4 3V20H21M9 15V10M14 15V5M19 15V8',
 leaf:'M12 21V12Q2 13 3 4Q12 4 12 12M12 17Q12 7 22 7Q22 17 12 17',
 grid:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
 flag:'M6 21V4Q6 3 7 3H17Q18 3 18 4V21L12 16L6 21Z', ok:'M4 12L9 17L20 6',
 x:'M6 6L18 18M6 18L18 6',redo:'M4 11A8 8 0 1 1 6 18M4 4V11H11',
 clock:'M12 3A9 9 0 1 1 11.98 3M12 7V12L15 14',pad:'M14 4H4V20H20V10M9 15L13 14L22 5L19 2L10 11Z',
 home:'M3 11L12 3L21 11V21H15V14H9V21H3Z'
}
const I=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="ico"><path d="'+icons[k]+'"/></svg>'
const B=(label,action,cls='',attrs='')=>'<button type="button" class="btn '+cls+'" onclick="'+action+'" '+attrs+'>'+label+'</button>'
const bar=(n,m)=>'<div class="track"><i style="width:'+Math.min(100,100*n/m)+'%"></i></div>'
const colors=['pink','lilac','honey']
let uid=0
function flower(k,bloom=true){
 const u='b'+ ++uid,id=k%3,ang=[8,6,12][id]
 let petals=''
 for(let j=0;j<ang;j++) petals+='<ellipse cx="50" cy="17" rx="'+[11.8,15,7.7][id]+'" ry="19" transform="rotate('+(j*360/ang)+' 50 33)" fill="url(#'+u+')" stroke="var(--rim)" stroke-width=".65"/>'
 return '<svg class="flower '+colors[id]+'" viewBox="0 0 100 105" aria-hidden="true"><defs><linearGradient id="'+u+'" x1=".1" y1="0" x2=".7" y2=".9"><stop stop-color="var(--rim)"/><stop offset=".54" stop-color="var(--petal)"/><stop offset="1" stop-color="var(--shade)"/></linearGradient><linearGradient id="'+u+'g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#a4dc94"/><stop offset="1" stop-color="#228971"/></linearGradient><radialGradient id="'+u+'y" cx=".34" cy=".22" r=".8"><stop stop-color="#fff8b0"/><stop offset=".52" stop-color="#ffcf53"/><stop offset="1" stop-color="#f69728"/></radialGradient></defs><ellipse cx="50" cy="99" rx="31" ry="4" fill="#805470" opacity=".12"/><path d="M50 92Q46 70 50 42" fill="none" stroke="#429574" stroke-width="6"/><path d="M48 80Q21 80 16 55Q40 54 48 80M51 87Q53 63 84 61Q79 87 51 87" fill="url(#'+u+'g)"/><path d="M23 61L44 77M57 81L76 68" stroke="#428b68" stroke-linecap="round" stroke-width="1.7" opacity=".7"/><path d="M30 77H70L65 96Q50 102 35 96Z" fill="url(#'+u+')"/><rect x="27" y="73" width="46" height="9" rx="4.5" fill="var(--rim)"/><g '+(bloom?'':'transform="translate(25 23) scale(.5)"')+'>'+petals+'<circle cx="50" cy="33" r="14" fill="url(#'+u+'y)"/><ellipse cx="46" cy="27" rx="4" ry="2.4" fill="#fff7c6" opacity=".8"/></g></svg>'
}
// Ordered lists are vertical. Only the digits inside a single number run LTR.
const positions=['الأول','الثاني','الثالث','الرابع','الخامس','السادس']
const reviewOrder=[367,173,477]
const numericCell=x=>'<bdi class="numberValue" dir="ltr">'+ar(esc(x))+'</bdi>'
const isRank=q=>q[6]?.[0]==='rank'
const isSequence=q=>isRank(q)||(!q[5].length&&!q[6]&&/^\d+( \d+)+$/.test(q[3]))
function orderedNumbers(values){
 return '<span class="series" role="list" aria-label="الترتيب من الأعلى إلى الأسفل">'+values.map((v,i)=>
  '<span class="seriesItem" role="listitem"><span>'+positions[i]+'</span>'+numericCell(v)+'</span>'
 ).join('')+'</span>'
}
function sequencePrompt(q){
 if(isRank(q))return fmt(q[2])
 const match=q[2].match(/\[(\d+(?:\s*،\s*\d+)+)\]/)
 if(!match)return fmt(q[2])
 const phrase=q[2].replace(match[0],'').replace(/ هي \./,' هي').trim()
 return fmt(phrase)+'<span class="readOrder">اقرئي الأعداد من الأعلى إلى الأسفل.</span>'+orderedNumbers(match[1].split(/\s*،\s*/))
}
function sequenceReview(q,actual){
 const correct=q[3].split(' '),chosen=String(actual||'').split(' '),ok=actual===q[3]
 let rows=correct.map((v,j)=>{
  const x=chosen[j]||'—',same=x===v
  return '<tr><th scope="row">'+positions[j]+'</th><td class="'+(same?'match':'mismatch')+'">'+numericCell(x)+' '+I(same?'ok':'x')+'</td>'+
   (ok?'':'<td class="expected">'+numericCell(v)+'</td>')+'</tr>'
 }).join('')
 return '<table class="sequenceReview" aria-label="مقارنة الترتيب من الأعلى إلى الأسفل"><thead><tr><th scope="col">الموقع</th><th scope="col">إجابتكِ</th>'+(ok?'':'<th scope="col">الصواب</th>')+'</tr></thead><tbody>'+rows+'</tbody></table>'
}
function rankEditor(i,parts,fixed){
 const values=parts.filter(Boolean),n=Q[i][6][1].length
 const slots=Array.from({length:n},(_,j)=>{
  const x=values[j],next=!fixed&&values.length===j
  const text=x?numericCell(x):next?'اختاري عددًا':'—'
  const title='العدد '+positions[j]+(x?' '+ar(x)+(fixed?'':'، اضغطي لإزالته'):'')
  return '<li class="'+(next?'nextSlot':'')+'"><span class="slotLabel">'+positions[j]+'</span>'+
   (x&&!fixed?'<button type="button" class="filled" aria-label="'+title+'" onclick="reorder('+j+',true)">'+text+I('x')+'</button>':'<span class="slotValue">'+text+'</span>')+'</li>'
 }).join('')
 const hint=fixed?'ترتيبكِ من الأعلى إلى الأسفل':'اختاري الأعداد بالترتيب. يُملأ الصف الأول ثم الذي يليه.'
 return '<div class="orderEditor"><p class="readOrder">'+hint+'</p><ol class="rankZone">'+slots+'</ol>'+
 (fixed?'':'<div class="tiles">'+r.order[i].map(x=>'<button type="button" onclick="reorder('+x+')" '+(values.includes(String(x))?'disabled':'')+'>'+numericCell(x)+'</button>').join('')+'</div><p class="subline">للتعديل، اضغطي على العدد المختار لإزالته.</p>')+'</div>'
}

const topics=['القيمة المنزلية وصيغ الأعداد','المقارنة والترتيب والتقريب','الجمع والطرح وحلّ المسائل','الجداول والتمثيل البياني','الاحتمالات','القواسم والمضاعفات والقسمة','الضرب والتقدير']
const glyphs=['١٢٣','>','±','▥','◔','÷','×']
const challenges=['الورد','البنفسج','الأقحوان']
const notes=[
 [['قيمة الرقم','عدّي المنازل من اليمين. الآحاد ثم العشرات ثم المئات، ثم الآلاف. اضربي الرقم في قيمة منزلته.','في [4_7_213] قيمة الرقم 7 هي [7 × 1000 = 7000].'],
 ['الدورات','ضعي فاصلًا بعد كل ثلاثة أرقام من اليمين، ثم اقرئي من اليسار. دورة الملايين، ثم الألوف، ثم الآحاد.','[2٬034٬005] مليونان وأربعة وثلاثون ألفًا وخمسة.'],
 ['القياسية واللفظية','نستخدم الأرقام في الصيغة القياسية، والكلمات في الصيغة اللفظية. اكتبي صفرًا مكان المنزلة الخالية.','خمسة آلاف وثلاثة تكتب [5003].'],
 ['الصيغة التحليلية','اكتبي قيمة كل رقم غير صفري، ثم اربطي القيم بعلامات الجمع.','[63042 = 60000 + 3000 + 40 + 2]']],
 [['المقارنة','اقرئي العدد الأول على اليمين. إذا تساوى عدد المنازل فقارني الأرقام بدءًا بأكبر منزلة في كل عدد. فتحة إشارة المقارنة تتجه إلى العدد الأكبر.','[5621 > 5612] لأن رقم العشرات 2 أكبر من 1.'],
 ['الترتيب','التصاعدي يبدأ بالأصغر، والتنازلي يبدأ بالأكبر. اقرئي القائمة من الأعلى إلى الأسفل.','مثال على الترتيب التصاعدي [304 ، 340 ، 403 ، 430]'],
 ['التقريب','انظري إلى الرقم يمين المنزلة المطلوبة. إن كان 5 أو أكبر فزيدي المنزلة واحدًا. ضعي أصفارًا مكان الأرقام على يمينها.','إلى أقرب مئة، [2468 ≈ 2500].'],
 ['التقدير','قرّبي كل عدد إلى المنزلة المطلوبة قبل إجراء العملية. قارني الناتج بما تتوقعينه.','لأقرب عشرة، [67 + 24 ≈ 70 + 20 = 90].']],
 [['العبارة والجملة','العبارة فيها أعداد وعمليات. إذا أضفنا علامة مساواة أو مقارنة وطرفًا آخر تصبح جملة عددية.','عبارة [9 − 3] وجملة [9 − 3 = 6].'],
 ['خصائص الجمع','الإبدال يغيّر ترتيب الأعداد. التجميع يغيّر مكان الأقواس. الصفر عنصر محايد في الجمع.','[3 + 6 = 6 + 3] و[(1 + 2) + 3 = 1 + (2 + 3)].'],
 ['إعادة التجميع','رتّبي الآحاد تحت الآحاد وابدئي منها. في الطرح يمكنك استبدال عشرة واحدة بعشرة آحاد.','في [52 − 28] نطرح [12 − 8 = 4] ثم [4 − 2 = 2]، فالناتج 24.'],
 ['التحقّق من الطرح','اجمعي الفرق مع المطروح. إذا عدتِ إلى العدد الأول فالحل صحيح. طرح العدد من نفسه يعطي صفرًا.','[81 − 36 = 45] لأن [45 + 36 = 81].'],
 ['المسألة اللفظية','افهمي المطلوب، خطّطي، حلّي، ثم تحقّقي. عندما تسألك المسألة عمّا كان في البداية، اعكسي الخطوات بدءًا من النهاية.','بقي 12 بعد إنفاق 3. كان المبلغ [12 + 3 = 15].'],
 ['الحساب الذهني','ابحثي عن عددين يكوّنان عشرة كاملة ثم أضيفي بقية الأعداد.','[38 + 17 + 2 = 40 + 17 = 57]']],
 [['قاعدة الجدول','جرّبي عملية تحوّل المدخلة إلى المخرجة. تحققي من كل عمود ثم طبّقيها على المجهول.','إذا كانت القاعدة [س × 3] فإن المدخلة 5 تعطي 15.'],
 ['إيجاد المدخلة','اعكسي العملية إذا عرفتِ المخرجة فقط. عكس الجمع الطرح، وعكس الضرب القسمة.','إذا كانت القاعدة [س + 6] والمخرجة 15، فالمدخلة [15 − 6 = 9].'],
 ['التكرار والإشارات','التكرار هو عدد مرات ظهور القيمة. نرسم أربع إشارات رأسية ثم نقطعها بخط مائل عند الخامسة.','حزمتان وثلاث إشارات تساوي [5 + 5 + 3 = 13].'],
 ['الأعمدة والخطوط','الأعمدة تقارن فئات مختلفة. الخطوط تبيّن تغيّر قيمة عبر الزمن. لإيجاد الفرق اطرحي الأقل من الأكبر.','عند تسجيل 7 و12 هدفًا، الفرق [12 − 7 = 5].'],
 ['القطاعات الدائرية','الدائرة تمثّل الكل. القطاع الأكبر للفئة الأكثر تكرارًا. النصف جزء من اثنين متساويين، والربع جزء من أربعة.','إذا كان المجموع 32 فإن ربعه [32 ÷ 4 = 8].']],
 [['فرصة وقوع الحدث','عند تساوي الفرص، عدّي النواتج المطلوبة ثم قارنيها بالعدد الكلي للنواتج.','في قرص من 1 إلى 8، الأعداد الزوجية 4 من 8.'],
 ['مؤكّد أو مستحيل','إذا تحقّق المطلوب في كل الحالات فهو مؤكّد. إذا لم يتحقّق في أي حالة فهو مستحيل.','من بطاقات 1 إلى 5، سحب 6 مستحيل وسحب عدد أقل من 6 مؤكد.'],
 ['المقارنة بالنصف','أقل من النصف يعني أقل احتمالًا. النصف متساوي الإمكانية. أكثر من النصف دون الكل يعني أكثر احتمالًا.','كيس فيه 4 خرزات بيضاء وواحدة زرقاء. سحب البيضاء أكثر احتمالًا.'],
 ['اختيارات مرتّبة','لكل اختيار أول، عدّي الاختيارات المتبقية. ارسمي شجرة صغيرة كي لا تكرّري ترتيبًا.','لقميصين وثلاث تنانير [2 × 3 = 6] تنسيقات.']],
 [['القواسم','ابحثي عن أزواج أعداد حاصل ضربها العدد المطلوب. اجمعي الأعداد في قائمة دون تكرار.','قواسم 12 هي [1 ، 2 ، 3 ، 4 ، 6 ، 12].'],
 ['المضاعفات','للمضاعفات الموجبة ابدئي بالعدد نفسه وأضيفيه في كل خطوة.','مضاعفات 6 الأولى هي [6 ، 12 ، 18 ، 24 ، 30].'],
 ['المجموعات المتساوية','اقسمي الكل على عدد المجموعات. تحقّقي بالضرب وإضافة الباقي إن وجد.','نوزّع 14 وردة على 4 مزهريات. لكل واحدة 3 وتبقى وردتان.'],
 ['القسمة والضرب','يمكن إيجاد عامل مجهول بالقسمة. تبديل ترتيب العاملين لا يغيّر حاصل الضرب.','[7 × 8 = 56] لذلك [56 ÷ 8 = 7].']],
 [['الضرب في العشرات والمئات','اضربي دون أصفار النهاية، ثم أعيدي الأصفار إلى يمين الناتج.','[40 × 300 = 12000]'],
 ['الضرب في رقم','ابدئي بالآحاد ثم العشرات وتذكّري إضافة ما أعدتِ تجميعه. يمكنك أيضًا التفكيك.','[34 × 3 = 90 + 12 = 102]'],
 ['الضرب في رقمين','اضربي في الآحاد، ثم في العشرات مع وضع صفر في منزلة الآحاد للناتج الثاني. اجمعي الناتجين.','[24 × 13 = 72 + 240 = 312]'],
 ['تقدير حاصل الضرب','قرّبي العدد لأكبر منزلة مناسبة. إذا كان أحد العاملين رقمًا واحدًا اتركيه كما هو.','[198 × 4 ≈ 200 × 4 = 800]']]
]


const KEY='sakinah.math.garden.1448.v1'
let S={runs:{},wrong:{},best:{},history:[],read:{},seen:{},last:'',seeds:0}
let storageOK=true,timer,current='',route='',r=null
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{storageOK=false}
function toast(s){$('hint').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('hint').textContent='',2400)}
function save(){
 try{localStorage.setItem(KEY,JSON.stringify(S));storageOK=true}
 catch{storageOK=false;toast('تعذّر الحفظ على الجهاز. اتركي الصفحة مفتوحة.')}
}
const count=x=>Object.keys(x).length
const fy=xs=>{const a=xs.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const done=k=>S.runs[k]?.end
const live=k=>S.runs[k]&&!done(k)
const score=t=>t.ids.filter(i=>t.a[i]===Q[i][3]).length
const missed=t=>t.ids.filter(i=>t.a[i]!==Q[i][3])
const isTest=k=>k==='btest'||k==='bexam50'||/^[em]/.test(k)
const nameOf=k=>Book.groups[k]?.label||(k==='order'?'تدريب ترتيب الأعداد':k==='quick'?'جولة الإحماء':k==='fix'?'تدريب الأخطاء':k[0]==='m'?'النموذج '+ar(+k.slice(1)+1):k[0]==='e'?'تحدّي '+challenges[+k.slice(1)]:topics[+k.slice(1)])
const sizeOf=k=>k==='order'?reviewOrder.length:k==='quick'?5:k[0]==='e'?30:k[0]==='m'?MODELS[+k.slice(1)].length:12
const more=k=>live(k)?'متابعة · '+ar(count(S.runs[k].a))+' من '+ar(S.runs[k].ids.length):done(k)?'نتيجتي · '+ar(score(S.runs[k]))+' من '+ar(S.runs[k].ids.length):ar(sizeOf(k))+' سؤالًا'
const goBtn=(title,k,cls='')=>B(title,"start('"+k+"')",cls)
function header(to='',label='الحديقة',middle=''){
 const top=to==='parent'?'<a class="link" href="../?math=garden">'+I('back')+' ركن سكينة</a>':'<button class="link" onclick="nav(\''+to+'\')">'+I('back')+label+'</button>'
 return '<nav class="row nav">'+top+middle+'<div class="rowStart">'+B(I('chart')+'نتائجي',"nav('results')")+B(I('note')+'دفتر أخطائي'+(count(S.wrong)?'<span class="badge">'+ar(count(S.wrong))+'</span>':''),"nav('errors')")+'</div></nav>'
}
function title(t,s){return '<header class="topicHero"><h1>'+t+'</h1><p>'+s+'</p></header>'}
function render(html,narrow=true,reset=true){
 app.className=narrow?'narrow':''
 app.innerHTML=html
 if(reset)window.scrollTo(0,0)
}
function nav(dest='',replace=false){
 if(modal.open)modal.close()
 if(dest!==route)history[replace?'replaceState':'pushState']({garden:dest},'',location.pathname+location.search+(dest?'#'+dest:''))
 view(dest)
}
function view(dest=''){
 if(modal.open)modal.close()
 route=dest
 current='';r=null
 if(Book.view(dest))return
 if(dest==='models')models()
 else if(dest==='errors')errors()
 else if(dest==='results')results()
 else if(/^topic[0-6]$/.test(dest))lesson(+dest[5])
 else if(dest==='run-order'&&!S.runs.order)return start('order')
 else if(/^run-(quick|order|fix|btest|bexam50|btrain50|b[cl][0-5]|e[0-2]|p[0-6]|m\d{1,2})$/.test(dest)&&S.runs[dest.slice(4)]){
  current=dest.slice(4);r=S.runs[current]
  if(r.end)result()
  else{S.last=current;save();question()}
 }else home()
}
window.addEventListener('popstate',e=>view(e.state?.garden??location.hash.slice(1)))
function home(){
 let last=live(S.last)?S.last:Object.keys(S.runs).reverse().find(live)
 const text=last?'كمّلي '+nameOf(last):'ابدئي بـ٥ أسئلة'
 const intro=last?'وصلتِ إلى السؤال '+ar(S.runs[last].pos+1)+' من '+ar(S.runs[last].ids.length)+'، يا سكينة.':'أهلًا يا سكينة! مع كل ٥ إجابات تتفتّح زهرة جديدة.'
 const cards=challenges.map((name,i)=>'<button class="chal '+colors[i]+'" onclick="start(\'e'+i+'\')">'+flower(i)+'<span><b>'+name+'</b><span class="txt">'+more('e'+i)+'</span></span><span class="go">'+I('next')+'</span></button>').join('')
 const lessons=topics.map((name,i)=>{
  let k='p'+i,n=PRACTICE[i].filter(id=>S.seen[id]).length
  return '<section class="lesson '+colors[(i+1)%3]+'"><span class="glyph" dir="ltr">'+glyphs[i]+'</span><div class="grow"><h3>'+name+'</h3><small>'+(S.read[i]?'✓ تمّت المراجعة':ar(notes[i].length)+' أفكار')+' · '+(live(k)?ar(count(S.runs[k].a))+' من ١٢':n?ar(n)+' إجابة صحيحة':'١٢ سؤالًا')+'</small></div>'+B(I('book')+'مراجعة',"nav('topic"+i+"')",'ghost')+B(I('edit')+(live(k)?'كمّلي':'تدرّبي'),"practice("+i+")",'soft')+'</section>'
 }).join('')
 const finished=MODELS.filter((e,i)=>done('m'+i)).length
 render(header('parent')+'<section class="hero"><div class="art" role="img" aria-label="مستكشفة صغيرة تقرأ في حديقة الزهور والأعداد"></div><i class="glint" style="--x:6%;--y:22%"></i><i class="glint" style="--x:37%;--y:44%;--d:-1s;--s:15px"></i><i class="glint" style="--x:22%;--y:61%;--d:-2s;--s:12px"></i><div class="heroText"><div class="eyebrow">'+I('leaf')+'رابع ابتدائي · الفصل الأول</div><h1>حديقة <span>الأعداد</span></h1><p>'+intro+'</p>'+B(text+I('next'),last?"start('"+last+"')":"start('quick',true)",'rose')+'</div></section>'+
 '<div class="hgroup"><h2>تحدّيات الزهور</h2><small>٣٠ سؤالًا لكل تحدٍّ</small></div><section class="challenges">'+cards+'</section>'+
 '<button class="catalog" onclick="nav(\'models\')"><span class="book">'+I('book')+'</span><span class="grow"><b>نماذج الاختبار النهائي</b><small>١٦ نموذجًا · '+(finished?'أكملتِ '+ar(finished)+' من ١٦':ar(Book.first)+' فقرة من التجميعة')+'</small></span><span class="open">اختاري نموذجًا '+I('next')+'</span></button>'+
 Book.entry()+
 '<div class="hgroup"><h2>المراجعة والتدريب</h2>'+(last?B('جولة من ٥ أسئلة',live('quick')?"start('quick')":"start('quick',true)",'ghost'):'<small>تصحيح فوري</small>')+'</div>'+lessons+
 '<footer>'+(storageOK?'يُحفظ تقدّمك في هذا المتصفّح على جهازك.':'تعذّر الحفظ على هذا الجهاز.')+'<br>أسئلة تفاعلية بتصرّف من تجميعة كتبي لنهائي رياضيات رابع ١٤٤٨ هـ.</footer>',false)
}
function models(){
 render(header()+title('نماذج الاختبار النهائي','اختاري أيّ نموذج. لكل فقرة درجة واحدة، وتظهر الحلول بعد التسليم. يمكنكِ التوقّف والعودة من مكانك.')+
 '<div class="models">'+MODELS.map((ids,i)=>{
  const k='m'+i,t=S.runs[k],n=t?count(t.a):0
  return '<div class="model"><div class="row"><span class="modelNo">'+nameOf(k)+'</span><small>'+ar(ids.length)+' فقرة</small></div><small>صفحات '+math(Q[ids[0]][0]+' – '+Q[ids.at(-1)][0])+'</small>'+bar(n,ids.length)+'<button onclick="start(\''+k+'\')">'+(t?more(k):'ابدئي النموذج')+I('next')+'</button></div>'
 }).join('')+'</div>'+Book.entry())
}
function lesson(i){
 render(header()+title(topics[i],'راجعي الفكرة وجرّبي المثال، ثم ابدئي التدريب.')+
 '<div class="notes">'+notes[i].map(([t,x,e])=>'<article class="note"><h3>'+t+'</h3><p>'+fmt(x)+'</p><div class="demo">'+fmt(e)+'</div>'+(i===6&&(t==='الضرب في رقم'||t==='الضرب في رقمين')?B('جرّبي الضرب خطوة بخطوة',"nav('"+(t==='الضرب في رقم'?'multiply-25-6':'before-final')+"')",'soft orderPractice'):i===1&&t==='الترتيب'?goBtn(live('order')?'كمّلي تدريب الترتيب':'تدريب الترتيب · ٣ أسئلة','order','soft orderPractice'):'')+'</article>').join('')+'</div><div class="rowStart">'+B(I('edit')+'تدرّبي الآن','readTopic('+i+',true)','violet')+B('أنهيت المراجعة '+I('ok'),'readTopic('+i+',false)')+'</div>')
}
function readTopic(i,play){S.read[i]=1;save();if(play)practice(i);else nav('')}
function practice(i){start('p'+i,!!done('p'+i))}
function pickPool(pool,n){
 const picked=fy(pool.filter(i=>!S.seen[i]))
 return picked.concat(fy(pool.filter(i=>S.seen[i]))).slice(0,n)
}
function start(k,fresh=false,ids=null){
 if(!S.runs[k]||fresh){
  const i=+k.slice(1)
  if(!ids){
   if(Book.groups[k])ids=Book.roundIds(k,S.runs[k]?.ids[0])
   else if(k==='order')ids=reviewOrder.slice()
   else if(k==='quick')ids=S.runs.quick?fy(PRACTICE).slice(0,5).map(pool=>pickPool(pool,1)[0]):[47,255,26,32,104]
   else if(k==='fix')ids=Object.keys(S.wrong).map(Number)
   else if(k[0]==='m')ids=MODELS[i].slice()
   else if(k[0]==='e')ids=TESTS[i].slice()
   else ids=pickPool(PRACTICE[i],12)
  }
  if(!ids.length){nav('errors');return}
  let order={}
  ids.forEach(j=>{
   let options=Q[j][5]
   if(options.length)order[j]=options.includes('صح')?['صح','خطأ']:fy(options)
   if(Q[j][6]?.[0]==='rank'){
    let a=fy(Q[j][6][1])
    if(a.join(' ')===Q[j][3])a.reverse()
    order[j]=a
   }
  })
  S.runs[k]={ids,order,pos:0,a:{},draft:{},flags:{},ink:{},end:0}
  save()
 }
 nav('run-'+k)
}
function saveWrong(t,i){
 if(t.a[i]===Q[i][3]){delete S.wrong[i];S.seen[i]=1}
 else S.wrong[i]=t.a[i]??''
}
function finish(){
 if(!r||r.end)return
 if(isTest(current))r.ids.forEach(i=>saveWrong(r,i))
 r.end=Date.now()
 let points=score(r)
 S.best[current]=Math.max(S.best[current]||0,points)
 S.history.unshift({k:current,at:r.end,points,total:r.ids.length})
 S.history=S.history.slice(0,80)
 r.ink={};r.draft={};r.order={};save()
 modal.close();result()
}
function showModal(t,body){
 modal.innerHTML='<div class="row"><h2>'+t+'</h2>'+B(I('x'),'modal.close()','icoBox','aria-label="إغلاق"')+'</div>'+body
 if(!modal.open)modal.showModal()
}
function askRestart(){
 let k=current
 showModal('محاولة جديدة','<p>ستبقى الدرجة في سجلّ النتائج، وتبدأ محاولة جديدة بإجابات فارغة.</p><div class="rowStart">'+B('ابدئي من جديد',"modal.close();start('"+k+"',true)",'violet')+B('إلغاء','modal.close()')+'</div>')
}
function results(){
 const date=new Intl.DateTimeFormat('ar-EG',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'Asia/Riyadh'})
 render(header()+title('نتائجي','تُحفظ آخر ٨٠ محاولة مكتملة على هذا الجهاز.')+(S.history.length?S.history.map(x=>'<article class="past row"><div><h3>'+nameOf(x.k)+'</h3><small>'+date.format(x.at)+'</small></div><div class="score">'+ar(x.points)+' من '+ar(x.total)+'</div>'+(S.runs[x.k]?.end===x.at?goBtn('التفاصيل',x.k,'soft'):'')+'</article>').join(''):'<div class="panel">هنا ستظهر درجتكِ بعد أول جولة.</div>'))
}


const palette=['#9568c0','#f4869d','#ffc351','#5ec7ad','#708bd5','#ee855b','#c769a4']
function tally(n){
 let paths=''
 for(let i=0;i<n;i++){
  let base=Math.floor(i/5)*37, x=base+5+(i%5)*7
  paths+='<path d="'+(i%5===4?'M'+(base+1)+' 23l29 -18':'M'+x+' 3v22')+'"/>'
 }
 return '<svg class="tally" role="img" aria-label="إشارات العد" viewBox="0 0 '+(Math.ceil(n/5)*37)+' 28">'+paths+'</svg>'
}
function answer(a){
 const s=String(a)
 return s[0]==='@'?tally(+s.slice(1)):/^\d+( \d+)+$/.test(s)?expression(s.replaceAll(' ',' ، ')):/^[0-9<>=+×÷−]+$/.test(s)?math(s):fmt(s)
}
function wheel(nums){
 let n=nums.length,svg=''
 let xy=(ang,rad)=>[100+rad*Math.sin(ang),100-rad*Math.cos(ang)]
 for(let j=0;j<n;j++){
  let an=j*2*Math.PI/n, t=Math.PI/n
  const [x,y]=xy(an,62)
  svg+='<path d="M100 100 L'+xy(an-t,96).join(' ')+' A96 96 0 0 1 '+xy(an+t,96).join(' ')+' Z" fill="'+['#ffdfa3','#d2b6fc','#f8adc8','#9ae2d4','#fdbb92','#adcaff'][j%6]+'" stroke="#fff" stroke-width="2"/><text x="'+x+'" y="'+(y+8)+'" font-weight="bold" font-size="24" fill="#40244d" text-anchor="middle">'+ar(nums[j])+'</text>'
 }
 return '<div class="wheelbox"><div class="spinner"><svg role="img" aria-label="قرص متساوي الأقسام، أعداده '+ar(nums.join('، '))+'" viewBox="0 0 200 200" class="wheel">'+svg+'<circle cx="100" cy="100" r="11" fill="#593365" stroke="white" stroke-width="5"/></svg><span class="pointer"></span></div><button class="spinBtn" onclick="spin(this)">'+I('redo')+' جرّبي الدوران</button></div>'
}
function spin(el){
 const disk=el.parentElement.querySelector('.wheel')
 let n=disk.querySelectorAll('path').length,step=Math.floor(Math.random()*n)
 let rot=Number(el.dataset.turn||0)+3
 el.dataset.turn=String(rot)
 disk.style.transform='rotate('+(360*rot-step*360/n)+'deg)'
 el.disabled=true
 setTimeout(()=>{el.disabled=false},1180)
}
function lineGraph(names,values,segment=-1){
 let max=Math.max(...values),points=values.map((n,i)=>[362-i*(328/(values.length-1)),143-n*109/max])
 const highlight=segment<0?'':'<polyline points="'+points.slice(segment,segment+2).map(a=>a.join(',')).join(' ')+'" fill="none" stroke="#15755c" stroke-linecap="round" stroke-width="7"/>'
 return '<svg class="linechart" viewBox="0 0 396 184" role="img" aria-label="'+ar(names.map((n,i)=>n+' '+values[i]).join('، '))+'">'+[35,62,89,116,143].map(y=>'<path d="M17 '+y+'H381" stroke="#e4d6ef"/>').join('')+'<polyline points="'+points.map(a=>a.join(',')).join(' ')+'" fill="none" stroke="#ac3870" stroke-width="4" stroke-linejoin="round"/>'+highlight+points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="6" fill="#a8346b" stroke="#fff" stroke-width="2"/><text font-size="17" text-anchor="middle" fill="#642c6b" x="'+x+'" y="'+(y-12)+'">'+ar(values[i])+'</text><text font-size="15" x="'+x+'" y="169" text-anchor="middle" fill="#48244f">'+names[i]+'</text>').join('')+'</svg>'
}
function graphic(v,field=null){
 if(!v)return ''
 let [type,a,b,c]=v
 if(type==='array')return Book.flowers(a,b)
 if(type==='sum')return '<div class="sum"><b dir="ltr">'+ar(a)+'</b><span>'+b+'</span><b dir="ltr">'+ar(c)+'</b></div>'
 if(type==='rank')return graphic(b)
 if(type==='dots')return '<div class="dots">'+Array.from({length:a},(_,j)=>'<b>'+(j<b?'×':'')+'</b>').join('')+'</div>'
 if(type==='tally')return tally(a)
 if(type==='letters'||type==='tokens')return '<div class="'+type+'">'+a.map(x=>'<span>'+x+'</span>').join('')+'</div>'
 if(type==='wheel')return wheel(a)
 if(type==='line')return lineGraph(a,b)
 if(type==='bar')return '<div class="plot">'+a.map((name,i)=>'<b>'+name+'</b><p><i style="width:'+b[i]*88/Math.max(...b)+'%"></i><span>'+ar(b[i])+'</span></p>').join('')+'</div>'
 if(type==='pie'){
  let total=b.reduce((x,y)=>x+y),pos=0
  let seg=b.map((n,i)=>{let start=pos;pos+=n*360/total;return palette[i]+' '+start+'deg '+(pos-.85)+'deg,white '+(pos-.85)+'deg '+pos+'deg'}).join(',')
  let show=total>=40
  return '<div class="piewrap"><div class="pie" style="background:conic-gradient('+seg+')" role="img" aria-label="'+a.map((x,i)=>x+' '+ar(b[i])+' من '+ar(total)).join('، ')+'"></div><div class="key">'+a.map((x,i)=>'<span><i style="background:'+palette[i]+'"></i>'+x+(show?'<b>'+ar(b[i])+'</b>':'')+'</span>').join('')+'</div></div>'
 }
 if(type==='marks'||type==='list'){
  return '<table>'+a.map((name,i)=>'<tr><th>'+name+'</th><td>'+(type==='marks'?tally(b[i]):ar(b[i]))+'</td></tr>').join('')+'</table>'
 }
 if(type==='table'){
  let j=0
  return '<table class="func" dir="rtl">'+[a,b].map((row,i)=>'<tr><th>'+(i?'المخرجة':'المدخلة')+'</th>'+row.map(x=>'<td>'+(field&&x==='؟'?field(j++):ar(x))+'</td>').join('')+'</tr>').join('')+'</table>'
 }
 return ''
}
function questionInfo(i){
 return '<span class="tag">'+Book.tag(i)+'</span>'
}
function detail(i,a){
 if(Book.isForm(Q[i]))return Book.detail(i,a)
 const q=Q[i],ok=a===q[3],empty=!a
 return '<div class="slab">'+questionInfo(i)+' <small>'+Book.atPage(i)+'</small><div class="reviewText">'+sequencePrompt(q)+'</div><div class="visual">'+graphic(q[6])+'</div>'+(isSequence(q)?sequenceReview(q,a):(!ok?'<div class="bad">'+(empty?'بدون إجابة':'إجابتكِ &nbsp; '+answer(a))+'</div>':'')+'<p class="ok"><b>'+(ok?'إجابتكِ الصحيحة':'الصواب')+' &nbsp; '+answer(q[3])+'</b></p>')+'<p>'+fmt(q[4])+'</p></div>'
}
function errors(){
 let ids=Object.keys(S.wrong).map(Number)
 const pending=live('fix')
 render(header()+title('دفتر أخطائي',ids.length?'لديكِ '+ar(ids.length)+' فقرة للمراجعة. تختفي الفقرة عندما تحلّينها صح.':'دفتركِ خالٍ من الأخطاء يا سكينة.')+
 (pending||ids.length?'<div class="hgroup">'+B(pending?'كمّلي تدريب الأخطاء':'تدرّبي على الأخطاء '+I('next'),pending?"start('fix')":"start('fix',true)",'violet')+'</div>':'')+
 ids.map(i=>'<details><summary>'+Book.tag(i)+' · '+Book.atPage(i)+' · عرض الحل</summary>'+detail(i,S.wrong[i])+'</details>').join(''))
}
function result(){
 let points=score(r),n=r.ids.length,bad=missed(r),all=bad.length===0,k=current
 let parts=Book.groups[k]?Book.breakdown(k,r.ids):topics.map((name,c)=>[name,r.ids.filter(j=>Q[j][1]===c)])
 let topicsHtml=parts.map(([name,ids])=>{
  let good=ids.filter(j=>r.a[j]===Q[j][3]).length
  return ids.length?'<div class="stat"><div class="row"><b>'+name+'</b><span>'+ar(good)+' من '+ar(ids.length)+'</span></div>'+bar(good,ids.length)+'</div>':''
 }).join('')
 const color=k[0]==='e'?+k.slice(1):0
 const blooms=Math.floor(count(r.a)/5)
 const retry=bad.length?B('تدرّبي على أخطاء الجولة '+I('next'),'retryMissed()','violet'):''
 render(header(Book.back(k),Book.backLabel(k))+
 '<div class="scoreBox"><div class="eyebrow">'+nameOf(k)+'</div><div class="bouquet">'+Array.from({length:Math.min(8,blooms)},(_,j)=>'<span class="bloom" style="animation-delay:'+j*.055+'s">'+flower(color+j)+'</span>').join('')+'</div><h1>'+(all?'أبدعتِ يا سكينة!':points/n>.7?'أحسنتِ يا سكينة!':'نراجعها معًا يا سكينة')+'</h1><div class="big">'+ar(points)+' من '+ar(n)+'</div><p>'+ar(Math.round(100*points/n))+'٪'+(isTest(k)?' · أفضل نتيجة '+ar(S.best[k])+' من '+ar(n):'')+'</p><div class="rowStart">'+retry+(k!=='fix'?B(!isTest(k)?'جولة جديدة':'إعادة الاختبار','askRestart()'):'')+(Book.groups[k]?B('العودة للمراجعة',"nav('"+Book.back(k)+"')",'soft'):'')+B('الحديقة',"nav('')")+'</div></div>'+
 '<div class="panel"><h2>'+(k==='btest'?'نتيجتكِ حسب الفصل':'نتيجتكِ حسب المهارة')+'</h2>'+topicsHtml+'</div>'+
 (bad.length?'<div class="hgroup"><h2>نراجع هذه الأسئلة</h2><small>'+ar(bad.length)+' من '+ar(n)+'</small></div>'+bad.map(i=>detail(i,r.a[i])).join(''):'')+
 (points?'<details><summary>إجاباتي الصحيحة · '+ar(points)+'</summary>'+r.ids.filter(i=>r.a[i]===Q[i][3]).map(i=>detail(i,r.a[i])).join('')+'</details>':''))
}
function retryMissed(){
 const ids=missed(r)
 if(current!=='fix'&&live('fix')){
  let f=S.runs.fix
  for(let i of ids)if(!f.ids.includes(i)){
   f.ids.push(i)
   if(Q[i][5].length)f.order[i]=fy(Q[i][5])
   if(Q[i][6]?.[0]==='rank')f.order[i]=Q[i][6][1].slice()
  }
  save();start('fix')
 }else start('fix',true,ids)
}


const idNow=()=>r.ids[r.pos]
const locked=i=>Object.hasOwn(r.a,i)
function active(i){return locked(i)?r.a[i]:r.draft[i]}
function editable(i){return !!r&&!r.end&&i===idNow()&&!locked(i)}
function canCheck(i){
 let q=Q[i],a=r.draft[i]
 if(!a||typeof a!=='string')return false
 return q[5].length?q[5].includes(a):a.split(' ').length===q[3].split(' ').length&&a.split(' ').every(x=>/^\d+$/.test(x))
}
function choose(j){
 const i=idNow()
 if(!editable(i))return
 r.draft[i]=r.order[i][j]
 save()
 document.querySelectorAll('.choice').forEach((b,index)=>{b.classList.toggle('picked',j===index);b.setAttribute('aria-pressed',j===index?'true':'false')})
 $('confirm').disabled=false
}
function inputChanged(el){
 let i=idNow()
 if(!editable(i))return
 let digitsOnly=digits(el.value)
 el.value=ar(digitsOnly)
 const parts=[]
 document.querySelectorAll('#app .digit').forEach((x,j)=>{parts[x.dataset.slot??j]=digits(x.value)})
 r.draft[i]=parts.join(' ')
 save();$('confirm').disabled=!canCheck(i)
}
function keyMove(e,idx){
 if(e.key!=='Enter')return
 e.preventDefault()
 const all=Array.from(document.querySelectorAll('#app .digit'))
 let next=all.slice(idx+1).find(x=>!x.value)||all.find(x=>!x.value)
 if(next)next.focus()
 else if(canCheck(idNow())){$('confirm').focus()}
}
function reorder(n,remove=false){
 const i=idNow()
 if(!editable(i))return
 const values=(r.draft[i]||'').split(' ').filter(Boolean)
 if(remove)values.splice(n,1)
 else if(r.order[i].includes(n)&&!values.includes(String(n)))values.push(String(n))
 r.draft[i]=values.join(' ')
 save();question(false)
}
function renderInputs(i){
 const [,,t,a,w,o,v]=Q[i],fixed=locked(i),value=active(i)??'',parts=value.split(' '),n=a.split(' ').length,table=v?.[0]==='table'&&!o.length&&v.slice(1).flat().filter(y=>y==='؟').length===n
 const field=(j,slot=j)=>'<input data-slot="'+slot+'" inputmode="numeric" type="text" pattern="[0-9٠-٩۰-۹]*" autocomplete="off" class="digit" aria-label="الإجابة '+ar(j+1)+'" dir="ltr" placeholder="؟" maxlength="12" value="'+ar(digits(parts[slot]??''))+'" oninput="inputChanged(this)" onkeydown="keyMove(event,'+j+')" '+(fixed?'disabled':'')+'>'
 if(Book.isForm(Q[i]))return Book.tableInput(i,value,field,fixed&&!isTest(current))
 const art='<div class="visual">'+graphic(v,table?field:null)+'</div>'
 if(o.length){
  const cls=o.every(x=>x.length===1&&/[<>=+×÷−]/.test(x))?'symbols':o.some(x=>x.length>13||x.includes(' ، '))||o.length===5||o.some(x=>x==='@12'||x==='@13'||x==='@14')?'long':''
  const hint=o.includes('>')&&o.includes('<')?'<p class="readOrder">الطرف الأول على اليمين.</p>':''
  return art+hint+'<div class="alts '+cls+'">'+r.order[i].map((x,j)=>{
   let selected=x===value,show=fixed&&!isTest(current)
   let color=show&&x===a?'success':show&&selected?'fail':selected?'picked':''
   return '<button class="choice '+color+'" onclick="choose('+j+')" aria-pressed="'+selected+'" '+(fixed?'disabled':'')+'><span class="letter">'+(show&&x===a?I('ok'):selected?(show?I('x'):I('ok')):'أبجدهوز'[j])+'</span><span class="answer">'+answer(x)+'</span></button>'
  }).join('')+'</div>'
 }
 if(isRank(Q[i])){
  if(fixed&&!isTest(current))return art+sequenceReview(Q[i],value)
  return art+rankEditor(i,parts,fixed)
 }
 if(isSequence(Q[i])){
  if(fixed&&!isTest(current))return art+sequenceReview(Q[i],value)
  return '<p class="readOrder">اكتبي القيم من الأعلى إلى الأسفل.</p><div class="orderedFields">'+Array.from({length:n},(_,j)=>'<label><span>'+positions[j]+'</span>'+field(j)+'</label>').join('')+'</div>'
 }
 if(v?.[0]==='tokens'&&n>1){
  const labels=[...new Set(v[1])]
  if(labels.length===n)return art+'<div class="numInputs labelled">'+labels.map((x,j)=>'<label>'+esc(x)+field(j)+'</label>').join('')+'</div>'
 }
 return art+(table?'':'<div class="numInputs">'+Array.from({length:n},(_,j)=>field(j)).join('')+'</div>')+(n>1&&!fixed?'<p class="subline">ابدئي بأول خانة من اليمين.</p>':'')
}
function question(reset=true,bloom=false){
 let i=idNow(),q=Q[i],test=isTest(current),fixed=locked(i),flagged=r.flags[i],ok=fixed&&r.a[i]===q[3]
 let n=r.ids.length,m=count(r.a),left=n-m,last=r.pos===n-1
 let feedback=''
 if(fixed)feedback=test?'<div class="notice">'+I('ok')+' اعتُمدت إجابتكِ. يظهر التصحيح بعد التسليم.</div>':
 '<div class="notice '+(ok?'yes':'no')+'" role="status"><strong>'+(ok?'إجابة صحيحة يا سكينة!':Book.isForm(q)?'راجعي الخانات المصحّحة بالأخضر.':isSequence(q)?'راجعي الأعداد بجانب علامة ✕.':'الصواب &nbsp; '+answer(q[3]))+'</strong><p>'+fmt(q[4])+'</p></div>'
 let action=fixed?(left===0?B(test?'تسليم الاختبار':'عرض النتيجة',test?'submitAsk()':'finish()','rose mainAction'):B((last?'سؤال متبقٍّ':'التالي')+I('next'),'nextQuestion()','violet mainAction')):
  B('اعتماد الإجابة '+I('ok'),'approve()','rose mainAction','id="confirm" '+(canCheck(i)?'':'disabled'))
 let label= nameOf(current)
 let controls='<nav class="quizNav row"><button class="link" onclick="leave()">'+I('back')+Book.backLabel(current)+'</button><div class="rowStart">'+B(I('pad')+'مسوّدة','openPad()')+B(I('grid')+'الأسئلة','mapQuestions()')+'</div></nav>'
 render(controls+'<div class="progressBar"><div class="grow"><div class="row status"><strong>'+label+'</strong><span>السؤال '+ar(r.pos+1)+' من '+ar(n)+'</span></div>'+bar(m,n)+'</div><div class="'+(bloom?'bloom':'')+'">'+flower(Math.floor(Math.max(0,m-1)/5),m>0&&m%5===0)+'</div></div>'+
 '<section class="panel quiz"><div class="row">'+questionInfo(i)+'<button aria-pressed="'+!!flagged+'" class="mark '+(flagged?'active':'')+'" onclick="flag()">'+I('flag')+(flagged?'للمراجعة':'علّمي السؤال')+'</button></div>'+
 '<h1>'+sequencePrompt(q)+'</h1>'+renderInputs(i)+feedback+'</section>'+
 '<div class="actions">'+B(I('back')+'السابق','moveTo('+(r.pos-1)+')','',r.pos===0?'disabled':'')+action+(!fixed&&left>1?B('تخطّي','nextQuestion()','ghost'):'')+'</div>'+
 '<div class="row subline"><span>'+ar(m)+' من '+ar(n)+' معتمدة · '+(test?'اختبار':'تدريب')+'</span>'+(test?B('تسليم الاختبار','submitAsk()','ghost'):'<small>'+Book.atPage(i)+'</small>')+'</div>'+
 '<p class="subline">'+(storageOK?'يُحفظ تقدّمك تلقائيًا، ولا تتغيّر الإجابة بعد اعتمادها.':'تعذّر الحفظ، اتركي الصفحة مفتوحة.')+'</p>',true,reset)
}
function leave(){nav(Book.back(current))}
function approve(){
 let i=idNow()
 if(!editable(i)||!canCheck(i))return
 r.a[i]=Q[i][5].length?r.draft[i]:r.draft[i].split(' ').map(n=>String(+n)).join(' ')
 delete r.draft[i]
 if(!isTest(current))saveWrong(r,i)
 let flowerNow=count(r.a)%5===0
 save();question(false,flowerNow)
 if(flowerNow)toast('تفتّحت زهرة جديدة يا سكينة!')
 const action=app.querySelector('.mainAction')
 if(Book.isForm(Q[i])&&!isTest(current))app.querySelector('.workTable').scrollIntoView({block:'nearest'})
 else if(action.getBoundingClientRect().bottom>window.innerHeight)action.scrollIntoView({block:'end'})
}
function moveTo(n){
 if(!r||r.end||n<0||n>=r.ids.length)return
 if(modal.open)modal.close()
 r.pos=n;save();question()
}
function nextQuestion(){
 const n=r.ids.length
 if(!locked(idNow())){
  for(let j=1;j<n;j++){let pos=(r.pos+j)%n;if(!locked(r.ids[pos]))return moveTo(pos)}
 }
 if(r.pos<n-1)moveTo(r.pos+1)
 else{let pos=r.ids.findIndex(i=>!locked(i));if(pos!==-1)moveTo(pos);else if(isTest(current))submitAsk();else finish()}
}
function flag(){
 let i=idNow()
 if(r.flags[i])delete r.flags[i]
 else r.flags[i]=true
 save();question(false)
}
function mapQuestions(){
 const test=isTest(current),left=r.ids.length-count(r.a)
 let cells=r.ids.map((i,n)=>'<button class="'+(n===r.pos?'current ':'')+(r.flags[i]?'flag ':'')+(locked(i)?test?'done':r.a[i]===Q[i][3]?'yes':'no':'')+'" onclick="moveTo('+n+')">'+ar(n+1)+'</button>').join('')
 showModal('خريطة الأسئلة','<p class="muted">'+(test?'البنفسجي للإجابات المعتمدة.':'الأخضر للصحيح والوردي لما يحتاج مراجعة.')+' النقطة البرتقالية للسؤال المعلّم.</p><div class="jump">'+cells+'</div><p>المتبقي '+ar(left)+' · للمراجعة '+ar(count(r.flags))+'</p><div class="rowStart">'+(left?B('أول سؤال متبقٍّ','moveTo('+r.ids.findIndex(j=>!locked(j))+')','soft'):'')+(test?B('تسليم الاختبار','submitAsk()','violet'):!left?B('عرض النتيجة','finish()','violet'):'')+'</div>')
}
function submitAsk(){
 const left=r.ids.length-count(r.a),flags=count(r.flags)
 showModal('تسليم الاختبار', '<p>'+(left?'بقي لديكِ '+ar(left)+' من الأسئلة دون اعتماد. ستُحسب كل فقرة غير معتمدة خطأ عند التسليم.':'اعتمدتِ كل إجاباتكِ.')+(flags?' عدد الأسئلة المعلّمة للمراجعة '+ar(flags)+'.':'')+'</p><div class="rowStart">'+B('راجعي الأسئلة','mapQuestions()','soft')+B('تأكيد التسليم','finish()','violet')+'</div>')
}
function openPad(){
 const i=idNow()
 let lines=r.ink[i]||=[]
 showModal('مسوّدة الحل','<div class="reviewText">'+sequencePrompt(Q[i])+'</div>'+(Q[i][6]?.[0]==='sum'?'<div class="visual">'+graphic(Q[i][6])+'</div>':'')+
 '<canvas class="pad" id="pad" width="1080" height="720" aria-label="اكتبي بإصبعك هنا"></canvas><div class="rowStart">'+B('تراجع','undoStroke()')+B('مسح','undoStroke(true)')+B('تمّ','modal.close()','violet')+'</div><p class="muted">للحساب فقط. اكتبي جوابكِ في خانة السؤال.</p>')
 let canvas=$('pad'),pen=canvas.getContext('2d'),activePointer=null,stroke
 function repaint(){
  pen.clearRect(0,0,1080,720);pen.lineWidth=5.5;pen.strokeStyle='#72398d';pen.lineCap='round';pen.lineJoin='round'
  for(let l of lines){pen.beginPath();for(let j=0;j<l.length;j+=2)pen.lineTo(l[j],l[j+1]);pen.stroke()}
 }
 window.undoStroke=all=>{if(all)lines.length=0;else lines.pop();repaint();save()}
 function point(e){
  let box=canvas.getBoundingClientRect()
  stroke.push(Math.round((e.clientX-box.left)*1080/box.width),Math.round((e.clientY-box.top)*720/box.height))
  repaint()
 }
 canvas.onpointerdown=e=>{
  if(activePointer!==null)return
  activePointer=e.pointerId;canvas.setPointerCapture(activePointer)
  stroke=[];lines.push(stroke);point(e);point(e)
 }
 canvas.onpointermove=e=>{if(e.pointerId===activePointer)point(e)}
 canvas.onlostpointercapture=e=>{if(e.pointerId===activePointer){activePointer=null;save()}}
 repaint()
}
view(location.hash.slice(1))
if('serviceWorker' in navigator && location.protocol==='https:')navigator.serviceWorker.register('/kids-learning/sw.js',{scope:'/kids-learning/'}).catch(()=>{})

