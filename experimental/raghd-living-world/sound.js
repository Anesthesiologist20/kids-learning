'use strict';
// Use decoded, same-origin audio sprites. A tap always unlocks playback synchronously.
const sound = (() => {
  const decoded = new Map();
  let ctx, voice, fx, bed, unlocked = false, rate = 1, nature = true, master = true;
  let spoken = 0, effect = 0, ambience = 0;
  function unlock() {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)({sampleRate:24000});
      if (ctx.state !== 'running') ctx.resume().catch(()=>{});
      if (!unlocked) {
        const n=ctx.createBufferSource(); n.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
        n.connect(ctx.destination); n.start(); unlocked=true;
      }
    } catch {}
  }
  function buffer(name) {
    if (!ctx) return Promise.reject(Error('audio unavailable'));
    if(!decoded.has(name)){
      const ac=ctx;
      decoded.set(name,fetch('media/'+name+'.mp3').then(r=>{
        if(!r.ok)throw Error('missing audio');
        return r.arrayBuffer();
      }).then(data=>ac.decodeAudioData(data)).catch(e=>{decoded.delete(name);throw e}));
    }
    return decoded.get(name);
  }
  function cut(track) {
    if (!track) return;
    const now=ctx.currentTime;
    track.g.gain.cancelScheduledValues(now); track.g.gain.setTargetAtTime(0,now,.005);
    track.src.onended = null;
    try {track.src.stop(now+.025)} catch {}
    track.finish?.(false);
  }
  function stop(){spoken++;effect++;cut(voice);voice=null;cut(fx);fx=null}
  function create(data,start,duration,speed,volume,loop=false) {
    const src=ctx.createBufferSource(), g=ctx.createGain();
    src.buffer=data; src.playbackRate.value=speed;
    src.connect(g); g.connect(ctx.destination);
    const at=ctx.currentTime;
    g.gain.value=0;g.gain.linearRampToValueAtTime(volume,at+.018);
    if(loop){src.loop=true;src.loopStart=start;src.loopEnd=start+duration;src.start(0,start)}
    else {g.gain.setValueAtTime(volume,at+Math.max(.025,duration/speed-.03));g.gain.linearRampToValueAtTime(0,at+duration/speed);src.start(0,start,duration)}
    return {src,g,at,speed};
  }
  function hush(){ambience++;cut(bed);bed=null}
  async function ambient(){
    if(!ctx||!nature||!master||bed||document.hidden)return;
    const id=++ambience;
    try{
      const [name,s,d]=CUES.amb;
      const audio=await buffer(name);
      if(id===ambience && !document.hidden)bed=create(audio,s,d,1,.052,true);
    }catch{}
  }
  async function say(key,progress,from=0) {
    const cue=Array.isArray(key)?key:CUES[key];
    if (!cue) return false;
    const [name,start,seconds]=cue;
    const id=++spoken;
    cut(voice);voice=null;
    if (!master)return true;
    try{
      const data=await buffer(name);
      if (id!==spoken || document.hidden) return false;
      if(ctx.state!=='running'){await ctx.resume();if(id!==spoken || document.hidden)return false}
      const node=voice=create(data,start+from,Math.max(.04,seconds-from),rate,.95);
      const tick=()=>{
        if(id!==spoken||voice!==node)return;
        progress?.(from+(ctx.currentTime-node.at)*node.speed);
        if(progress)requestAnimationFrame(tick);
      };
      tick();
      return await new Promise(done=>{
        node.finish=done;
        node.src.onended=()=>{if (voice===node)voice=null;done(id===spoken)};
      });
    }catch{if(id===spoken)notify('تعذّر تشغيل الصوت. اضغطي زر الإعادة.');return false}
  }
  async function sfx(key,force=false) {
    let cue=CUES['e'+key];if(!cue||(!nature&&!force)||!master)return false;
    const [name,start,d]=cue,id=++effect;
    cut(fx);fx=null;
    try{
      let data=await buffer(name);
      if(id!==effect||document.hidden)return false;
      const node=fx=create(data,start,d,1,(force ? .72 : .33)*(key==='snake' ? .45 : 1));
      return await new Promise(done=>{
        node.finish=done;node.src.onended=()=>{if(fx===node)fx=null;done(id===effect)};
      });
    }catch{if(force)notify('تعذّر تشغيل صوت الحيوان. اضغطي الإعادة.');return false}
  }
  function settings(pref){rate=pref.speed;nature=pref.nature;if(!nature)hush()}
  return {unlock,say,sfx,stop,settings,ambient,hush,preload:(...names)=>names.forEach(k=>buffer(k).catch(()=>{}))};
})();

