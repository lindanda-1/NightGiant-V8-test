'use strict';
// Lab-only combat clock, in seconds. Guard-room rules from V9.7 useSkill / useGuardSkill.
// All hits are decided on cast (fists at their contact frame), never on particle arrival.
function createPractice(temple,fx,motion){
  const $=id=>document.getElementById(id);
  const {dummy}=temple;
  const home=dummy.position.clone(),quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const titles={flame:'暗焰',slam:'震地',shield:'岩甲'};
  const timings={flame:1.85,slam:3.3,shield:6.8};
  const cd={},s={};
  let next=Infinity,notice=0,until=0,ward=null,hitAt=-10,held=null,pending=null,chain=0,recover=0;
  const awake=()=>s.time<s.end;
  // Practice has its own opt-in effects bus. Never write the campaign preferences.
  let context,ear,output,listen=false;
  const monitor=$('listen');
  function wakePractice(){
    if(!listen||!s.active||document.hidden)return;
    nightPlayback(true);
    if(context.state!=='running')wakeNightAudio(context);
  }
  for(const event of ['touchend','pointerup','keydown','click']){
    addEventListener(event,wakePractice,{capture:true,passive:true});
  }
  function pausePractice(){
    ear?.stopEffects();
    if(context)context.suspend().catch(()=>{});
    window.nightPlayback?.(false);
  }
  document.addEventListener('visibilitychange',()=>document.hidden?pausePractice():wakePractice());
  addEventListener('pagehide',pausePractice);
  addEventListener('pageshow',wakePractice);
  monitor.onclick=()=>{
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context||!window.createNightSound)return;
    if(!context){
      nightPlayback(true);
      context=new Context();
      output=context.createGain();output.gain.value=.46;output.connect(context.destination);
      ear=createNightSound(context,context.createGain(),output);
    }
    listen=!listen;
    monitor.setAttribute('aria-pressed',String(listen));
    if(listen){
      wakePractice();ear.prime();nightSoundCheck(context,output);
      say('演武音效 · 两声试音');
    }else pausePractice();
  };
  function hear(kind){if(listen)ear.play(kind,4,awake());}
  function say(msg,seconds=1.16){$('message').textContent=msg;notice=s.time+seconds;}
  function swing(name,length,start=0){
    motion(name,start);until=s.time+length;
  }
  function add(kind,x,y,z,c,r,life,extra){
    return fx.emit({kind,x,y,z,c,r,life,at:s.time,...extra});
  }
  function schedule(){
    next=+$('pace').value?s.time+Number($('pace').value):Infinity;
  }
  function reset(){
    fx.clear();ear?.stopEffects();
    Object.assign(s,{time:0,hp:3,end:0,fury:0,ward:0,charges:0,hits:0,damage:0,
      stun:0,stagger:false,push:0,blink:0,block:0,rate:1,fall:0,attack:0,range:+$('range').value,impact:0,slowUntil:0});
    ward=pending=held=null;
    hitAt=-10;chain=recover=until=0;
    for(const k in timings)cd[k]=0;
    $('slow').setAttribute('aria-pressed','false');
    schedule();say('点技能试招 · 长按连拳蓄力',3);
    dummy.rotation.set(0,0,0);motion('Idle');
  }
  function enable(active){
    monitor.hidden=!active;
    s.active=active;reset();
    if(listen)active?wakePractice():pausePractice();
    if(!active){
      dummy.position.copy(home);dummy.children[2].material.emissive.setHex(0);
    }
  }
  function gain(n){if(!awake())s.fury=Math.min(100,s.fury+n);}
  function impact(damage,stun){
    s.damage+=damage;s.hits++;s.impact=s.time;hitAt=s.time;
    s.stun=Math.max(s.stun,s.time+stun);
    if(next<s.stun)next=s.stun+.65;
    if(damage)gain(14);
  }
  function cast(kind){
    if(!s.active||s.hp<=0||cd[kind]>s.time)return;
    const power=awake(),x=-s.range/2;
    cd[kind]=s.time+timings[kind];hear('cast-'+kind);
    pending=held=null;chain=0;
    if(kind==='shield'){
      swing('StoneArmor',.737);
      s.charges=power?4:3;s.ward=s.time+5;
      if(ward)ward.life=Math.min(ward.life,s.time-ward.at);
      ward=add('ward',x,0,0,power?0xffcd53:0x63faff,1.5,5.36,{power,charges:s.charges,max:s.charges});
      say('岩甲展开 · '+s.charges+' 次格挡');
    }else if(kind==='slam'){
      const r=power?5.1:3.75;
      swing('GroundSlam',.674);
      add('slam',x,.05,0,power?0xffcc65:0xff682c,r,1.04,{power});
      if(s.range<r){
        hear('skill-slam');impact(0,1.8);s.push=s.time+.4;s.stagger=true;
        say('打断 · 眩晕 1.8 秒 · 无伤害');
      }else say('超出震地范围');
    }else{
      swing('DarkFlame',.632);
      const range=power?9.3:7.15,hit=s.range<range;
      add('flame',x+1.1,1.55,0,0xb34aff,Math.min(range,s.range),1.56,{dx:1,dz:0,power});
      if(hit){
        hear('skill-flame');impact(power?2:1,.53);
        add('burst',-x,1.45,0,0xcd6fff,.91,.32);
        say(power?'穿甲暗焰 · 2 点':'暗焰命中 · 1 点');
      }else say('超出暗焰射程');
    }
  }
  function punch(charged=false){
    if(!s.active||s.hp<=0||s.time<recover||pending)return;
    chain=s.time-recover>.74?1:chain%3+1;
    const block=s.time<s.block;
    hear('swing'+(block||charged?3:chain));
    const name=block?'ArmorCounter':charged?'ChargedAttack':['','LightAttack1','LightAttack2','HeavyAttack'][chain];
    const delay=block||charged ? .185 : [0,.135,.15,.222][chain];
    const length=block ? .54 : charged ? .62 : [0,.265,.29,.55][chain];
    swing(name,length,charged&&!block ? .54 : 0);
    recover=s.time+length;
    pending={at:s.time+delay,heavy:block||charged||chain===3,strong:block||charged,block};
    s.block=0;
  }
  function connect(){
    const {heavy,strong,block}=pending;
    pending=null;
    const power=awake();
    const reach=power||block?3.85:heavy?3.15:2.66;
    if(s.range>reach){say('距离太远');return;}
    const damage=strong?2:heavy||power?1:0;
    hear(heavy?'finisher':'punch'+chain);
    impact(damage,heavy ? .7 : 0);
    if(!damage)gain(7);
    add('punch',s.range/2-.34,1.4,0,power?0xffc966:0xa7dbff,heavy?1.2:.66,.32);
    if(block)add('counter',-s.range/2,0,0,0xffd798,3.85,.48);
    say(block?'岩甲反击':strong?'破甲重拳':'连拳 · '+chain+' 段');
  }
  function incoming(){
    const x=-s.range/2;
    add('burst',x+.88,1.45,0,0xff603c,.82,.37);
    if(s.time<s.ward&&s.charges>0){
      const perfect=s.ward-s.time>=4.64-1e-7;
      ward.charges=--s.charges;
      if(!s.charges){s.ward=0;ward.life=s.time-ward.at;}
      hear(perfect?'perfect':'skill-ward');
      if(perfect){
        gain(30);s.block=s.time+1.25;s.slowUntil=s.time+.204;
        add('counter',x,.25,0,0xffdd72,3.85,.56);
        say('完美防御 · 按连拳反击');
      }else say('格挡 · 岩甲碎裂');
      add('burst',x+1.26,1.4,0,perfect?0xffde53:0x55faff,1.34,.39);
    }else{
      s.hp--;s.blink=s.time+.34;hear(s.hp?'pain':'defeat');
      if(!s.hp){
        held=pending=null;s.fall=s.time;s.end=0;swing('Death',1.55);say('训练结束 · 稍后恢复',2);
      }else if(!pending)swing('Hit',.318);
    }
  }
  function wake(){
    if(!s.active||s.hp<=0||awake())return;
    if(s.fury<100){say('击中木人积攒怒气，或点「满怒」');return;}
    s.fury=0;s.end=s.time+12;hear('awaken');
    if(!pending)swing('Awakening',1.2);
    add('wake',-s.range/2,0,0,0xc477ff,3.7,1.2);
    say('巨神觉醒 · 可立即施法');
  }
  function tick(dt,display=true){
    if(!s.active)return;
    const delta=dt*s.rate*(s.time<s.slowUntil&&!quiet.matches ? .4 : 1);
    s.time+=delta;
    const t=s.time;
    if(!s.hp&&t-s.fall>2){reset();return 0;}
    if(t>=until&&until&&s.hp){motion('Idle');until=0;}
    if(held!==null&&t-held>=.54&&!pending&&t>=recover){held=null;punch(true);}
    if(pending&&t>=pending.at)connect();
    if(t>=s.ward&&s.charges){
      s.charges=0;add('burst',-s.range/2,.52,0,0x66fff9,1.5,.46);
    }
    if(t>=next&&s.hp){incoming();schedule();}
    if(!display)return delta;
    const warn=Math.max(0,1-(next-t)/.65);
    s.attack=warn;
    if(warn>0&&s.hp&&t>=s.block)$('message').textContent='木人出招 · '+(next-t).toFixed(1)+' 秒';
    else if(t>=notice)$('message').textContent='';
    const k=Math.max(0,1-(t-hitAt)/.42);
    const push=Math.max(0,1-((s.push||0)-t)/.4);
    const shift=s.stagger?Math.sin(Math.min(1,push)*Math.PI/2)*Math.min(1,Math.max(0,(s.stun-t)/.4)):0;
    dummy.position.set(s.range/2+shift*.65,0,0);
    dummy.rotation.z=warn*.32-k*.22;
    dummy.children[2].material.emissive.setHex(warn?0xff2600:k?0xff9b14:t<s.stun?0x4679ff:0x311306);
    $('hearts').textContent='◆'.repeat(s.hp)+'◇'.repeat(3-s.hp);
    $('guard').textContent=s.charges?'盾 '+s.charges+' · '+(s.ward-t).toFixed(1)+'s':'怒气 '+s.fury;
    $('target').textContent='命中 '+s.hits+' · 伤害 '+s.damage;
    for(const key in timings){
      const left=cd[key]-t;
      $(key).disabled=left>0;
      $(key).textContent=left>0?left.toFixed(1)+'s':titles[key];
    }
    $('wake').textContent=awake()?(s.end-t).toFixed(1)+'s':'觉醒';
    $('anger').disabled=awake();
    return delta;
  }
  $('range').onchange=reset;
  $('pace').onchange=schedule;
  $('restore').onclick=reset;
  $('anger').onclick=()=>{if(!awake()){s.fury=100;say('怒气已满 · 点觉醒');}};
  $('wake').onclick=wake;
  $('slow').onclick=()=>{
    s.rate=s.rate===1 ? .25 : 1;
    $('slow').setAttribute('aria-pressed',s.rate!==1);
  };
  for(const k in timings)$(k).onclick=()=>cast(k);
  $('punch').onpointerdown=e=>{
    if(!s.hp||held!==null||pending||s.time<recover)return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const normal=s.time>=s.block;
    punch();
    held=normal?s.time:null;
  };
  $('punch').onpointerup=()=>{held=null;};
  $('punch').onpointercancel=$('punch').onlostpointercapture=()=>{held=null;};
  $('punch').onclick=e=>{if(!e.detail)punch();};
  return {s,cd,enable,tick,cast,wake,punch,awake,cancel(){held=null;}};
}
