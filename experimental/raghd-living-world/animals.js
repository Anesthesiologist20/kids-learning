'use strict';
const zoo={
  rabbit:{set:0,row:0,ar:'أرنب',words:['hop','fur'],scene:1,x:46,y:74,size:18,sequence:[0,1,2,3,2,1,0],time:770},
  fish:{set:0,row:3,ar:'سمكة',words:['swim','scales'],scene:2,x:82,y:80,size:15,sequence:[0,1,2,3,0,1,2,3,0],time:1120},
  bird:{set:0,row:1,ar:'عصفور',words:['fly','feathers'],scene:3,x:55,y:23,size:15,sequence:[1,2,3,2,1,2,3,2,1,2,3,2,1],time:1040},
  snake:{set:1,row:2,ar:'ثعبان',words:['slither','scales'],scene:4,x:58,y:86,size:14,sequence:[0,1,2,3,2,3,2,1,0],time:1500},
  horse:{set:1,row:0,ar:'حصان',words:['run'],scene:5,x:69,y:45,size:19,sequence:[0,1,2,3,1,2,3,1,0],time:1120},
  sheep:{set:1,row:1,ar:'خروف',words:['wool','fluffy'],scene:6,x:89,y:47,size:16,sequence:[0,1,2,2,1,3,3,0],time:1720},
  turtle:{set:0,row:2,ar:'سلحفاة',words:['shell'],scene:8,x:64,y:68,size:15,sequence:[0,1,2,2,2,3,0],time:1570}
};
const animals=Object.keys(zoo);
const meanings={animals:'حيوانات',park:'حديقة',hop:'يقفز',swim:'يسبح',fly:'يطير',run:'يجري',slither:'يزحف',fur:'فرو',wool:'صوف',feathers:'ريش',shell:'درع صلب',scales:'حراشف',fluffy:'ناعم ومنفوش'};
for(const a of animals)meanings[a]=zoo[a].ar;
const materials=['fur','wool','feathers','shell'];
const titleCase=key=>key[0].toUpperCase()+key.slice(1);
function picture(id){return 'media/'+String(id+1).padStart(2,'0')+'.webp'}
function sprite(a,pose){
  const def=zoo[a]||{row:3,set:1}, n=pose??(def===zoo[a]?(a==='bird'?1:0):materials.indexOf(a));
  return '<i aria-hidden="true" class="art atlas'+def.set+' '+a+'" style="--row:'+def.row+';--col:'+n+'"></i>'
}
function friend(a,action,position={},extra=''){
  const d={...zoo[a],...position};
  return '<button type="button" data-act="'+action+'" data-id="'+a+'" aria-label="'+titleCase(a)+'" class="friend '+extra+' on-'+a+'" style="--x:'+d.x+'%;--y:'+d.y+'%;--size:'+d.size+'%">'+
         '<span class="silhouette">'+sprite(a)+'</span></button>'
}
function meadow(entries,action){
  return '<div class="meadow"><img src="media/garden.webp" draggable="false" alt="Raghd waves beside a sunny meadow and pond">'+
    '<div class="water"></div>'+dust()+entries.map(entry=>typeof entry==='string'?friend(entry,action):friend(entry[0],action,entry[1])).join('')+'</div>';
}
function dust(){
  return '<div class="dust" aria-hidden="true">'+Array.from({length:14},(_,i)=>'<i style="left:'+((i*37+13)%97)+'%;top:'+((i*29+7)%93)+'%;animation-delay:-'+(i*.89)+'s"></i>').join('')+'</div>'
}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function burst(button,kind='star'){
  if(!button || reduced())return;
  for(let i=0;i<9;i++){
    const v=document.createElement('i');
    v.className='particle '+kind;v.style.setProperty('--p',i%3);
    button.append(v);
    const angle=(i*40)*Math.PI/180, r=36+(i*39)%60;
    const anim=v.animate([{opacity:0,transform:'translate(0,0) scale(.15)'},{opacity:1,offset:.25},
      {opacity:0,transform:'translate('+Math.cos(angle)*r+'px,'+(Math.sin(angle)*r-(kind==='bubble'?70:20))+'px) scale(1.5) rotate(70deg)'}],
      {duration:700+i%3*120,easing:'ease-out',delay:i*16});
    anim.onfinish=()=>v.remove()
  }
}
// Each pose is an independent illustrated frame. Keep the touch target still.
function act(button,animal,fx=true,small=false){
  if(!button||!zoo[animal])return;
  const art=button.querySelector('.art');if(!art)return;
  const {sequence,time}=zoo[animal];
  if(fx)sound.sfx(animal);
  if(reduced())return;
  const start=performance.now();art._start=start;
  const size=art.getBoundingClientRect().width, range=Math.min(110,size*.65)*(small ? .53 : 1);
  const bounds=button.getBoundingClientRect(),dir=(bounds.right+range>window.innerWidth)?-1:1;
  function update(t){
    if(!art.isConnected || art._start!==start)return;
    const f=Math.max(0,Math.min((t-start)/time,1));
    let x=0,y=0,angle=0;
    const s=Math.sin(f*Math.PI), wave=Math.sin(f*2*Math.PI);
    let pose=sequence[Math.round(f*(sequence.length-1))];
    if(animal==='rabbit'){
      const hop=Math.max(0,Math.min(1,(f-.19)/.60));
      y=-4*hop*(1-hop)*range*.94;x=dir*range*.4*s;angle=-wave*7;
    }else if(animal==='bird'){
      x=-range*.78*s;y=-range*.57*s+Math.sin(f*Math.PI*6)*range*.09;angle=wave*9;
    }else if(animal==='horse'){
      x=range*dir*.94*s;y=-Math.abs(Math.sin(f*3*Math.PI))*range*.14;
    }else if(animal==='snake'){
      x=-range*.86*s;y=range*.055*wave;angle=Math.sin(f*4*Math.PI)*3;
    }else if(animal==='fish'){
      x=-range*.86*s;y=-range*.18*wave;angle=wave*10;
    }else if(animal==='sheep'){y=s*range*.04;angle=-wave*3}
    art.style.setProperty('--col',pose);
    art.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+angle+'deg)';
    if(f<1)requestAnimationFrame(update);else art.style.removeProperty('transform')
  }
  requestAnimationFrame(update);
  if(animal==='fish'||animal==='turtle')burst(button,'bubble');
}
// Positions within the 16:9 story illustrations, in percent from the top left.
// Multiple hits for one species cover separate animals or groups.
const spots=[
 [['rabbit',44,58,12,24],['horse',59,37,19,31],['sheep',78,44,13,19],['bird',86,14,8,12],['snake',94,32,11,10],['fish',76,76,18,10],['turtle',93,75,12,15]],
 [['rabbit',64,56,22,39],['horse',53,30,19,30],['sheep',79,37,22,20]],
 [['fish',70,81,56,27],['horse',16,23,17,24],['sheep',60,28,14,12]],
 [['bird',71,17,23,29]],
 [['snake',75,67,49,22]],
 [['horse',65,43,40,56]],
 [['sheep',60,53,38,72],['sheep',94,57,12,30]],
 [['bird',69,51,34,32],['bird',48,33,7,19],['horse',77,32,10,12],['sheep',90,32,13,13]],
 [['turtle',69,55,26,22],['fish',49,89,44,18],['horse',48,30,11,16],['sheep',60,35,9,12]],
 [['horse',25,25,29,44],['rabbit',35,71,13,31],['sheep',17,65,24,40],['bird',67,18,14,21],['fish',67,92,42,15],['snake',90,49,18,16],['turtle',81,71,21,22]]
];
function illustrated(page){
  return '<div class="illustrated"><img alt="Story scene '+(page+1)+'" src="'+picture(page)+'" draggable="false">'+dust()+
   spots[page].map(([a,x,y,w,h])=>'<button aria-label="'+titleCase(a)+'" class="spot" data-act="spot" data-id="'+a+'" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"></button>').join('')+'</div>';
}

