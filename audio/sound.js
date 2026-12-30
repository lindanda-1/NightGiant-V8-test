'use strict';
// Safari can route a Web Audio graph as ambient sound even when its clock runs.
// Release our playback request on mute or background, leaving other sessions alone.
window.nightPlayback=(()=>{
  let previous;
  return enabled=>{
    try{
      const session=navigator.audioSession;
      if(!session)return;
      if(enabled&&session.type!=='playback'){
        previous=session.type;
        session.type='playback';
      }else if(!enabled&&previous!==undefined){
        if(session.type==='playback')session.type=previous;
        previous=undefined;
      }
    }catch{} // The API is optional in embedded browsers.
  };
})();

// Start a buffer synchronously in the gesture. A prior resume can stay pending
// until a qualifying touchend, so it must never lock out later attempts.
window.wakeNightAudio=ctx=>{
  try{
    const result=ctx.resume();
    const source=ctx.createBufferSource();
    source.buffer=ctx.createBuffer(1,1,ctx.sampleRate);
    source.connect(ctx.destination);
    source.onended=()=>source.disconnect();
    source.start();
    return Promise.resolve(result).catch(()=>{});
  }catch{return Promise.resolve();}
};
window.nightSoundCheck=(ctx,bus)=>{
  const now=ctx.currentTime;
  for(const [offset,hz] of [[0,523.25],[.17,783.99]]){
    const wave=ctx.createOscillator(),amp=ctx.createGain();
    wave.frequency.value=hz;
    amp.gain.setValueAtTime(0,now+offset);
    amp.gain.linearRampToValueAtTime(.45,now+offset+.012);
    amp.gain.exponentialRampToValueAtTime(.001,now+offset+.36);
    wave.connect(amp);amp.connect(bus);
    wave.onended=()=>{wave.disconnect();amp.disconnect();};
    wave.start(now+offset);wave.stop(now+offset+.38);
  }
};
// Original scores and the credited PCM atlas are same-origin, with no third-party player.
window.createNightSound=(()=>{
  const assets=new URL('.',document.currentScript.src);
  const url=file=>new URL(file,assets);
  const themes=['','ruins','prism','prism','hunt','forge','prism','hunt','throne','ruins','home'];
  const layers={
    'cast-flame':[['fire',.84,1.12],['rush',.49,.75],['spell',.34,1.21,.05]],
    'cast-shield':[['stone',.54,.73],['chain',.52,1.37,.048],['shimmer',.34,1.22,.12]],
    'cast-slam':[['dash',.46,.84],['sub',.98,.94,.061],['quake',.62,1.17,.064],['dirt',.55,.77,.09]],
    'skill-flame':[['boot',.51,.8],['fire',.56,.81,.04]],
    'skill-slam':[['dirt',.58,.81],['stone',.45,.65,.04]],
    'skill-ward':[['iron',.42,1.29],['stone',.29,.94]],
    swing1:[['rush',.6,1.37]],swing2:[['dash',.59,1.12]],swing3:[['rush',.65,.8],['voice',.29,1.35]],
    punch1:[['fist',.95,1.08]],punch2:[['hook',.89,.96],['boot',.32,1.25]],
    finisher:[['crush',.92,.82],['sub',.84,1.14],['stone',.34,.94,.07]],
    dodge:[['dash',.53,1.47]],perfect:[['iron',.65,1.54],['shimmer',.32,1.7,.03]],
    counter:[['iron',.42,1.07]],shatter:[['glass',.54,.84],['stone',.36,.91,.035]],
    awaken:[['voice',.61,.86],['spell',.4,.79,.09],['sub',.7,.88,.43],['chain',.36,1.27,.3]],
    pain:[['hurt',.61,1.13],['boot',.57,.83]],defeat:[['death',.64,1.16],['sub',.5,.85]],
    'warn-charge':[['ogre',.56,.89]],'warn-pulse':[['troll',.51,.8],['quake',.28,.94]],
    'warn-shards':[['shimmer',.42,1.6]],'warn-magma':[['lava',.55,1.4]],
    'warn-sweep':[['troll',.48,1.13]],'warn-prison':[['chain',.65,1.26]],
    'warn-cross':[['spell',.44,1.4]],'warn-echo':[['beast',.39,1.21]],
    'beast-charge':[['rush',.62,.62],['dirt',.68,.84],['dirt',.48,.97,.18]],
    'beast-wave':[['sub',.88,.81],['quake',.72,.86],['dash',.38,.67,.08]],
    'depth-roar':[['beast',.54,.92]],growl:[['beast',.47,.81]],
    'temple-awake':[['beast',.67,.72],['voice',.44,.78,.3]],
    'temple-phase':[['voice',.6,.76],['chain',.55,.78],['glass',.53,1.08,.23]],
    'temple-break':[['glass',.59,.73],['iron',.48,.68]],
    'temple-death':[['death',.75,.78],['quake',.66,.86,.16],['glass',.47,.72,.39]],
    'sky-parry':[['iron',.48,1.58]],'sky-alarm':[['steam',.42,1.21]],
    'depth-gear':[['chain',.42,1.41]],machine:[['steam',.63,.88],['iron',.5,.69]],
    collapse:[['steam',.62,.71],['quake',.76,.82],['iron',.49,.56,.29]],
    fault:[['stone',.63,.68],['dirt',.56,.82,.035]],
    eruption:[['lava',.78,.83],['fire',.57,.74]],hail:[['glass',.71,1.12],['dirt',.43,.84]],
    sweep:[['dash',.69,.74]],growlHit:[['grunt',.57,.81]],hiss:[['yelp',.47,1.12]],
    growlEnd:[['fall',.6,.92]],hissEnd:[['down',.56,1.17]],bossHit:[['grunt',.52,.6],['glass',.29,.76]]
  };
  const fetchAsset=async(file,signal)=>{
    const r=await fetch(url(file),{signal});
    if(!r.ok)throw Error(file+' '+r.status);
    return r;
  };

  return function createNightSound(ctx,musicBus,fxBus){
    const voices=new Set(),last=new Map();
    let bank,offsets,loading=false,track=null,desired='',controller,failed=false;
    const duck=ctx.createGain(),limiter=ctx.createDynamicsCompressor();
    limiter.threshold.value=-9;limiter.knee.value=6;limiter.ratio.value=7;
    limiter.attack.value=.003;limiter.release.value=.14;
    duck.connect(musicBus);limiter.connect(fxBus);
    function prime(){
      if(loading||bank)return;
      loading=true;
      Promise.all([
        fetchAsset('clips.json').then(r=>r.json()),
        fetchAsset('combat.wav').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
      ]).then(([map,buf])=>{offsets=map;bank=buf;})
        .catch(err=>{loading=false;console.warn('Using synthesized effects',err.message);});
    }
    function stopEffects(){
      for(const s of voices)s.stop();
      voices.clear();last.clear();
      duck.gain.cancelScheduledValues(ctx.currentTime);
      duck.gain.setTargetAtTime(1,ctx.currentTime,.05);
    }
    function play(name,stage,power=false){
      if(!bank||ctx.state==='closed')return false;
      const mechanical=stage===5;
      if(mechanical&&['depth-roar','beast-wave'].includes(name))name='machine';
      if(mechanical&&name==='temple-death')name='collapse';
      const parts=layers[name];
      if(!parts)return false;
      const now=ctx.currentTime;
      if(now-(last.get(name)??-10)<.07)return true;
      last.set(name,now);
      if(name.startsWith('warn-')||['temple-awake','temple-phase','temple-death','cast-slam','awaken','finisher','defeat'].includes(name)){
        duck.gain.cancelScheduledValues(now);
        duck.gain.setTargetAtTime(.49,now,.026);
        duck.gain.setTargetAtTime(1,now+.32,.24);
      }
      const boost=power&&(name.startsWith('cast-')||name==='finisher');
      function layer(id,vol,rate,delay=0){
        if(voices.size>=16){
          const oldest=voices.values().next().value;
          oldest.stop();voices.delete(oldest);
        }
        const [offset,seconds]=offsets[id];
        const source=ctx.createBufferSource(),gain=ctx.createGain();
        source.buffer=bank;
        source.playbackRate.value=rate*(boost?.91:1)*(.972+Math.random()*.056);
        gain.gain.value=vol;
        source.connect(gain);gain.connect(limiter);voices.add(source);
        source.onended=()=>{voices.delete(source);source.disconnect();gain.disconnect();};
        source.start(now+.005+delay,offset,seconds);
      }
      for(const part of parts)layer(...part);
      if(boost)layer('shimmer',.34,.86,.095);
      return true;
    }
    function fade(){
      if(!track)return;
      const {source,gain}=track;
      const now=ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0,now,.087);
      source.stop(now+.44);
      track=null;
    }
    async function stream(name,token){
      try{
        const r=await fetchAsset(name+'.mp3',token.signal);
        const bytes=await r.arrayBuffer();
        if(token.signal.aborted)return;
        const decoded=await ctx.decodeAudioData(bytes);
        if(token.signal.aborted||ctx.state==='closed')return;
        const source=ctx.createBufferSource(),gain=ctx.createGain();
        source.buffer=decoded;source.loop=name!=='rescue';
        gain.gain.value=0;
        gain.gain.setTargetAtTime(1,ctx.currentTime,.19);
        source.connect(gain);gain.connect(duck);
        source.onended=()=>{source.disconnect();gain.disconnect();if(track?.source===source)track=null;};
        source.start();track={source,gain,name};
      }catch(err){
        if(token.signal.aborted)return;
        failed=true;console.warn('Using synthesized score',err.message);
      }
    }
    // Only the requested room may start playback, even after a slow decode.
    function score(mode){
      const name=mode==='rescue'?'rescue':themes[mode]||'';
      if(name!==desired){
        controller?.abort();fade();desired=name;failed=false;
        if(name){controller=new AbortController();stream(name,controller);}
      }
      return !failed;
    }
    return {prime,play,score,stopEffects,get ready(){return !!bank;},
      get voices(){return voices.size;},get theme(){return track?.name||'';}};
  };
})();
