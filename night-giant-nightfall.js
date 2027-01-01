// V8.2. Classic scripts share the scene; initialise only after the level registry exists.
function createJourney(){
  const key='nightGiant.journey.1';
  const resume=document.getElementById('resume-journey');
  const caption=document.getElementById('save-caption');
  let cleared=0,available=true;
  function read(){
    try{
      const value=Number(localStorage.getItem(key));
      if(Number.isInteger(value)&&value>=0&&value<=10)cleared=Math.max(cleared,value);
    }catch{available=false;}
  }
  function paint(){
    const destination=Math.min(10,cleared+1);
    resume.hidden=!cleared;
    resume.textContent=(cleared===10?'重温结局':'继续冒险')+' · '+levelNames[destination-1];
    caption.textContent=(available?'本机存档':'仅本次有效')+'  /  '+cleared+' 关通过';
  }
  read();paint();
  resume.addEventListener('click',()=>{
    if(!cleared)return;
    levelMenu.close();
    enterLevel(Math.min(10,cleared+1));
  });
  window.addEventListener('storage',e=>{if(e.key===key){read();paint();}});
  return {complete(level){
    // Testing a later chapter cannot replace the contiguous campaign save.
    read();
    if(level===cleared+1){
      cleared=level;
      try{localStorage.setItem(key,String(cleared));}catch{available=false;}
    }
    paint();
  }};
}

function createQuality(){
  const key='nightGiant.graphics.1';
  const buttons=[...document.querySelectorAll('[data-quality]')];
  const label=document.getElementById('quality-caption');
  let mode='auto',tier=-1,elapsed=0,frames=0,fast=0;
  try{const stored=localStorage.getItem(key);if(buttons.some(b=>b.dataset.quality===stored))mode=stored;}catch{}
  function apply(next){
    tier=next;
    elapsed=frames=fast=0;
    const limit=[1,1.34,1.85][tier];
    renderer.setPixelRatio(Math.min(devicePixelRatio,limit,Math.sqrt(3200000/(innerWidth*innerHeight))));
    renderer.shadowMap.enabled=tier>0;
    label.textContent=(mode==='auto'?'自动 · ':'')+['流畅','均衡','精细'][tier];
    for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.quality===mode));
  }
  for(const b of buttons)b.addEventListener('click',()=>{
    mode=b.dataset.quality;
    try{localStorage.setItem(key,mode);}catch{}
    apply(mode==='auto'?1:Number(mode));
  });
  apply(mode==='auto'?1:Number(mode));
  addEventListener('resize',()=>apply(tier));
  return {
    get tier(){return tier;},
    sample(seconds){
      if(mode!=='auto'||document.hidden||seconds<=0||seconds>.45)return;
      elapsed+=seconds;frames++;
      if(elapsed<3)return;
      const fps=frames/elapsed;
      elapsed=frames=0;
      fast=fps>54?fast+1:0;
      if(fps<28&&tier>0)apply(tier-1);
      else if(fast>=3&&tier<2)apply(tier+1);
    }
  };
}

// One monotonic timeline for motion, AI windups, collision, effects and cooldowns.
// Integrate the entire slow interval even if the tab missed its last frame.
function createBattleClock(){
  let start=0,end=0,rate=1,lag=0,paused=null,freeze=0;
  function now(wall=performance.now()){
    const t=Math.max(freeze,paused??wall);
    return t-lag-Math.max(0,Math.min(t,end)-start)*(1-rate);
  }
  return {now,
    pause(){
      if(paused===null)paused=performance.now();
    },
    resume(){
      if(paused===null)return;
      const gap=performance.now()-paused;
      lag+=gap;start+=gap;end+=gap;freeze+=gap;paused=null;
    },
    reset(){freeze=lag=start=end=0;rate=1;paused=null;},
    // Hold the whole simulation including attack timers. Simultaneous hits overlap.
    stop(ms){
      if(reduceHeroEffects.matches||paused!==null)return;
      const t=performance.now(),delta=Math.max(0,t+ms-Math.max(t,freeze));
      freeze=Math.max(t+ms,freeze);
      lag+=delta;start+=delta;end+=delta;
    },
    slow(duration,speed){
      if(reduceHeroEffects.matches)return;
      const t=Math.max(freeze,performance.now());
      lag=t-now(t);start=t;end=t+duration;rate=speed;
    },
    scale(wall=performance.now()){return wall<freeze?0:wall<end?rate:1;}
  };
}

// Authored offsets on the existing rig. Keep these actions separate from the six GLB clips.
function loadMeleeActions(model,bank){
  const rig=['body','head','armL','armR','handL','handR','legL','legR'];
  const rest={};
  const curl={body:[.48,0,0],head:[.2,0,0],armL:[-1.5,0,-.42],armR:[-1.5,0,.42],
    legL:[-1.14,0,0],legR:[-1.14,0,0]};
  const poses=[
    [{body:[.06,.56,0],armL:[.66,0,-.44],armR:[-.8,0,.18]},
     {body:[.27,-.56,-.1],armL:[-1.61,.36,-.27],armR:[.53,0,.48],legR:[-.28,0,0]}],
    [{body:[.12,-.67,0],armR:[.42,0,.8],armL:[-.7,0,-.25]},
     {body:[.17,.72,.21],armR:[-1.46,-.27,.11],armL:[.68,0,-.42],legL:[-.32,0,0]}],
    [{body:[.38,-.38,.1],head:[-.24,0,0],armR:[.55,0,.47],legR:[-.48,0,0]},
     {body:[-.2,.4,-.17],armR:[-2.39,0,.12],armL:[-.48,0,-.63],legL:[-.48,0,0]}],
    [curl,curl],
    [{body:[.33,.61,0],armL:[-.95,0,-.5],armR:[.94,0,.4]},
     {body:[.52,-.25,0],armL:[-.4,0,-.25],armR:[-1.84,0,.05],legR:[-.5,0,0]}],
    [{body:[-.32,0,0],armL:[-2.7,0,-.26],armR:[-2.7,0,.26]},
     {body:[.84,0,0],armL:[-1.08,0,-.12],armR:[-1.08,0,.12],legR:[-1,0,0]}],
    [{body:[.35,-.54,0],armL:[-.68,0,-.3],armR:[-.85,0,.35]},
     {body:[.58,-.82,0],armL:[.62,0,-.48],armR:[-1.06,0,.27],legL:[-.7,0,0]}]
  ];
  poses.forEach(([windup,impact],i)=>{
    const duration=[.31,.34,.49,.36,.44,.42,.4][i];
    const tracks=[];
    for(const name of rig){
      const bone=model.getObjectByName(name);
      if(!bone)continue;
      const values=[rest,windup,impact,rest].flatMap(pose=>{
        const offset=new THREE.Quaternion().setFromEuler(new THREE.Euler(...(pose[name]||[0,0,0])));
        return bone.quaternion.clone().multiply(offset).toArray();
      });
      tracks.push(new THREE.QuaternionKeyframeTrack(name+'.quaternion',[0,duration*.24,duration*.55,duration],values));
    }
    const name=['Jab','Hook','Uppercut','Roll','Crush','Dive','Tackle'][i];
    bank[name]=mixer.clipAction(new THREE.AnimationClip(name,duration,tracks));
  });
}

function showCountdown(button,ms){
  const active=ms>0;
  if(button.disabled!==active)button.disabled=active;
  if(active){
    const value=ms>=1000?String(Math.ceil(ms/1000)):(Math.ceil(ms/100)/10).toFixed(1);
    if(button.dataset.seconds!==value)button.dataset.seconds=value;
  }else if(button.hasAttribute('data-seconds'))button.removeAttribute('data-seconds');
}

function createBrawl(){
  const panel=document.getElementById('brawl');
  const dodge=document.getElementById('dodge');
  const fist=document.getElementById('punch');
  const meter=document.getElementById('combo'),caption=fist.querySelector('span');
  let roll=null,pending=null,queued=false,chain=0,recover=0,expires=0,ready=0,perfect=false;
  let held=null,follow=0,blockEnd=0;
  function release(){held=null;delete fist.dataset.charged;}
  function block(now){
    impact?.deflect(now);awakening.defend(now);blockEnd=now+1250;
    rebirth?.parry(now);
    if(soundscape)cue('perfect');
    if(!eclipse)toast('完美防御 · 接拳引爆岩甲！');
  }
  function available(){
    return (stage===2?mirrorTemple.hall>1:stage===4?!guardOpen&&!eclipse?.locked:stage===7&&deepRoom.pass?!deepRoom.fall:stage===7||stage===8?deepRoom?.enemy.hp>0&&deepRoom.enemy.mode!=='loading':false)
      &&!finished&&!afterStory&&!levelMenu.open&&!deepRoom?.show?.finale;
  }
  function reset(){
    release();follow=blockEnd=0;
    if(roll)finishRoll();
    pending=null;queued=false;chain=recover=expires=ready=0;
    perfect=false;panel.hidden=true;
    meter.textContent='';
    showCountdown(dodge,0);fist.disabled=false;
  }
  function finishRoll(){
    // The scene root owns collision and heading. Roll the model about its centre.
    const model=mixer?.getRoot();
    if(model){model.rotation.x=0;model.position.y=.015;model.position.z=0;}
    roll=null;
  }
  const precise=now=>Boolean(roll&&now>=roll.start&&now-roll.start<=160);
  function evade(now){
    if(!roll||now<roll.start||now-roll.start>275)return false;
    if(!perfect&&precise(now)){
      perfect=true;
      awakening.defend(now,true);
      if(stage===7)deepRoom.counterUntil=now+1650;
      battleClock.slow(560,.35);
      cue('perfect');
      combatContact('ward',hero.position.x,hero.position.z,now);
      toast(stage===2?'穿过光幕！':'精准闪避 · 反击！');
      recover=0;
    }
    return true;
  }
  function startDodge(now){
    if(!available()||!grounded||roll||now<ready)return;
    let x=dx+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
    let z=dy+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
    const length=Math.hypot(x,z);
    const yaw=length>.1?orbitYaw+Math.atan2(-x,-z):hero.rotation.y;
    hero.rotation.y=yaw;
    release();follow=0;
    roll={start:now,x:-Math.sin(yaw),z:-Math.cos(yaw),progress:0};
    pending=null;queued=false;perfect=false;chain=0;ready=now+1380;jumpBuffer=0;
    nightLight.dodge();playMotion('Roll',true);cue('dodge');
    slashArc(now,0,0x6bfaff);
  }
  function special(kind,now){
    const dive=kind==='dive';
    release();follow=blockEnd=0;queued=false;chain=0;
    if(dive)jumpSpeed=-13;
    const stride=kind==='dash'?1.65:kind==='blink'?1.12:0;
    pending={kind,step:3,at:now+(dive?0:kind==='blink'?90:185),stride,start:now,moved:0};
    recover=now+720;expires=0;
    playMotion(dive?'Dive':kind==='dash'?'Tackle':'Crush',true,kind);
    cue('swing3');
  }
  function punch(now){
    if(stage===2||!available())return;
    if(roll){follow=roll.start+660;return;}
    if(!grounded){
      if(!pending&&now>=recover&&jumpSupport()!==null)special('dive',now);
      return;
    }
    if(!pending&&now>=recover&&(now<blockEnd||now<follow)){
      special(now<blockEnd?'armour':'blink',now);return;
    }
    // Buffer one late tap during recovery so a quick child-sized double tap
    // can still chain a hook. Never queue across a dodge or an interrupted punch.
    if(pending||now<recover){
      if(chain<3&&recover-now<=145)queued=true;
      return;
    }
    chain=now<expires?chain%3+1:1;
    expires=now+1020;
    recover=now+[0,265,290,550][chain];
    pending={at:now+[0,135,150,222][chain],step:chain};
    playMotion(['','Jab','Hook','Uppercut'][chain],true);
    cue('swing'+chain);
  }
  function press(id,now){
    if(held||stage===2||!available())return;
    punch(now);
    if(!roll&&grounded&&pending&&!pending.kind)held={id,start:now};
  }
  function lift(id,now){
    if(held?.id!==id)return;
    const charged=now-held.start>=540;
    release();
    if(!charged||!available()||!grounded||roll||pending||now<recover)return;
    const moving=Math.hypot(dx,dy)>.15||keys.w||keys.a||keys.s||keys.d||keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright;
    special(moving?'dash':'crush',now);
  }
  function connect(step,now,kind){
    const p=hero.position,fx=-Math.sin(hero.rotation.y),fz=-Math.cos(hero.rotation.y);
    const heavy=step===3,boosted=awakening.active(now);
    const radial=boosted||kind==='dive'||kind==='armour';
    if(kind||boosted)awakening.shock(now,boosted?0xae87ff:kind==='armour'?0x91fffa:0xffb444);
    if(kind==='dive')slamEffect(now);
    if(kind)toast(({dive:'俯冲重击',armour:'岩甲爆裂',blink:'瞬身反击',dash:'肩撞',crush:'蓄力破甲'})[kind]);
    const hunt=stage===7&&deepRoom.pass;
    const actors=hunt?[]:stage===4?guards:[deepRoom.enemy];
    slashArc(now,step,heavy?0xffc060:0x92faff);
    let landed=hunt?deepRoom.strike(radial?'burst':'punch',now,step):eclipse?eclipse.strike(heavy,now):false;
    let pushed=false;
    for(const actor of actors){
      if(!actor.hp||!actor.body.visible)continue;
      const x=actor.body.position.x,z=actor.body.position.z+(stage===4?0:deepRoom.z);
      const dist=Math.hypot(x-p.x,z-p.z);
      if(dist>(radial?3.85:heavy?3.15:2.66)||(!radial&&(x-p.x)*fx+(z-p.z)*fz<dist*.22))continue;
      if(stage===7&&actor.kind==='ram'){toast('岩甲免疫拳击 · 撞柱后用暗焰');continue;}
      if(stage===8&&actor.mode!=='weak'){toast('等待晶核暴露再近战');continue;}
      if(duel?.protectedSide(actor)){
        combatContact('ward',x,z,now);continue;
      }
      if(stage===4&&!kind&&!boosted&&guardParries(actor,now,'punch'))continue;
      landed=true;
      impact?.hit(actor,now,heavy);
      if(heavy||boosted&&stage===4){
        if(stage===4){
          const counter=now<actor.counterUntil;
          const shove=heavy&&(!duel||duel.pushReady(now)&&duel.control(actor,now,2000));
          hitGuard(actor,counter||kind==='armour'||kind==='crush'?2:1,now,heavy?700:225,!duel||shove);
          if(counter)toast('破势重拳 · 双倍伤害！');
          if(shove&&actor.hp){knockGuardBack(actor,guards.indexOf(actor));pushed=true;}
        }else if(stage===7)hitNestEnemy(1,now,540,false,'flame');
        else strikeCrystalback(1,now,0,false,'flame');
      }
      if(!heavy&&!boosted)awakening.hit(now,7);
      if(!heavy||stage===4)combatContact(heavy?'slam':'ward',x,z,now,true);
    }
    // Spend once per swing, even if the same cone caught both guards.
    if(pushed)duel?.usePush(now);
    rebirth?.force?.strike(step,kind,landed);
    if(landed){
      cue(heavy?'finisher':'punch'+step);
      haptic(heavy?[20,25,32]:10);
      if(heavy&&!deepRoom?.show?.finale)battleClock.slow(100,.18);
    }
  }
  function step(now){
    panel.hidden=!available();
    if(held&&now-held.start>=540)fist.dataset.charged='';
    if(pending?.stride&&available()&&grounded){
      const amount=pending.stride*THREE.MathUtils.clamp((now-pending.start)/(pending.at-pending.start),0,1);
      while(amount-pending.moved>.001){
        const d=Math.min(.1,amount-pending.moved);
        levels[stage].move(-Math.sin(hero.rotation.y)*d,-Math.cos(hero.rotation.y)*d);
        pending.moved+=d;
      }
    }
    if(pending&&now>=pending.at&&(pending.kind!=='dive'||grounded||!available())){
      if(available())connect(pending.step,now,pending.kind);
      pending=null;
    }
    if(queued&&now>=recover){
      queued=false;
      if(now<=expires)punch(now);
    }
    showCountdown(dodge,ready-now);
    fist.disabled=!held&&!roll&&now<recover-145;
    const label=fist.hasAttribute('data-charged')?'松拳':!grounded?'俯冲':now<blockEnd?'爆裂':roll||now<follow?'反击':'连拳';
    if(caption.textContent!==label)caption.textContent=label;
    const combo=now<expires&&chain?['','◆◇◇','◆◆◇','◆◆◆'][chain]:'';
    if(meter.textContent!==combo)meter.textContent=combo;
    if(!roll)return false;
    const t=THREE.MathUtils.clamp((now-roll.start)/360,0,1);
    const progress=1-(1-t)**2;
    let dist=(progress-roll.progress)*3.28;
    // Use the level's existing collision solver at short intervals, even at low FPS.
    while(dist>0){
      const d=Math.min(.115,dist);
      levels[stage].move(roll.x*d,roll.z*d);
      dist-=d;
    }
    roll.progress=progress;
    if(t>=1||!available()){
      finishRoll();
      if(follow>now&&available())special('blink',now);
      else follow=now+300;
      return false;
    }
    const model=mixer?.getRoot();
    if(model&&!reduceHeroEffects.matches){
      const a=-2*Math.PI*THREE.MathUtils.smoothstep(t,0,1);
      model.rotation.x=a;
      model.position.y=.015+1.32*(1-Math.cos(a));
      model.position.z=-1.32*Math.sin(a);
    }
    return true;
  }
  for(const [button,action] of [[fist,punch],[dodge,startDodge]]){
    button.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      e.preventDefault();
      if(button===fist){
        if(fist.isConnected&&e.isTrusted)fist.setPointerCapture(e.pointerId);
        press(e.pointerId,battleClock.now());
      }else action(battleClock.now());
    });
    button.addEventListener('click',e=>{if(!e.detail)action(battleClock.now());});
  }
  fist.addEventListener('pointerup',e=>lift(e.pointerId,battleClock.now()));
  for(const name of ['pointercancel','lostpointercapture'])fist.addEventListener(name,e=>{if(held?.id===e.pointerId)release();});
  window.addEventListener('keyup',e=>{if(e.code==='KeyJ')lift('J',battleClock.now());});
  window.addEventListener('keydown',e=>{
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||!available()||e.target.closest?.('select,input,textarea'))return;
    if(e.code==='KeyJ')press('J',battleClock.now());
    if(e.code==='KeyK')startDodge(battleClock.now());
  });
  return {step,evade,precise,reset,punch,block,release,startDodge,get rolling(){return Boolean(roll);},
    cancelStrike(){release();follow=blockEnd=0;pending=null;queued=false;chain=0;},show(){panel.hidden=!available();}};
}

// Four duelists and two specialists. All displacement goes through moveGuard.
function assignTactics(guard,kind){
  guard.kind=kind;
  guard.lastGift=0;
  guard.blessing=0;
  guard.rushes=0;
  guard.leap=0;
  if(!guard.aegis){
    const disk=visual(new THREE.RingGeometry(.9,1,24),0x75eeff,.86);
    guard.body.add(disk);guard.aegis=disk;
  }
  guard.aegis.visible=false;
}
function guardParries(guard,now,attack){
  const p=guard.body.position;
  if(attack==='flame'&&awakening.active(now))return false;
  if(attack==='flame'&&now<guard.emberUntil){
    combatContact('ward',p.x,p.z,now);
    toast('橙环挡住暗焰 · 震地、第三拳或换目标');
    return true;
  }
  if(guard.mode==='stun')return false;
  if(guard.blessing>now){
    guard.blessing=0;
    combatContact('ward',p.x,p.z,now);
    toast('星盾已破 · 继续进攻');
    return true;
  }
  if(edition>=96&&attack==='flame'&&guard.mode==='idle'&&(guard.kind===1||guard.kind===4)&&
    now>=guard.evadeReady&&Math.hypot(hero.position.x-p.x,hero.position.z-p.z)>4.25){
    // One sidestep on a long cooldown. Close range, stun and awakened fire bypass it.
    const side=p.x>0?-1:1;
    guard.vx=Math.cos(hero.rotation.y)*side;
    guard.vz=-Math.sin(hero.rotation.y)*side;
    guard.evadeReady=now+8200;
    guard.mode='sidestep';guard.until=now+540;
    cue('dodge');toast('侧跃避焰 · 贴近或等冲撞蓄力再打');
    return true;
  }
  if(guard.kind!==3||guard.mode!=='idle')return false;
  const x=hero.position.x-p.x,z=hero.position.z-p.z,yaw=guard.body.rotation.y;
  if(x*Math.sin(yaw)+z*Math.cos(yaw)<.52*Math.hypot(x,z))return false;
  combatContact('ward',p.x,p.z,now);
  toast(attack==='flame'?'正面有盾 · 绕到侧面或震地破防':'震地破防后再出拳');
  return true;
}
function prepareTactics(guard,now){
  const ally=guards[0]===guard?guards[1]:guards[0];
  if(guard.kind===2&&ally.hp&&guard.mode==='idle'&&now>=guard.lastGift&&
    guard.body.position.distanceTo(ally.body.position)<6.4){
    guard.lastGift=now+8500;
    ally.blessing=now+3700;
    const p=ally.body.position;
    combatContact('ward',p.x,p.z,now);
    toast('星葵为同伴加盾 · 震地可破盾');
  }
  const shield=guard.aegis;
  const wall=guard.kind===3&&guard.mode==='idle';
  const counter=now<guard.counterUntil;
  shield.visible=counter||wall||guard.blessing>now||now<guard.emberUntil;
  shield.position.set(0,1.24,wall?1.05:0);
  shield.rotation.x=wall?0:Math.PI/2;
  shield.material.color.setHex(counter?0x50ffd3:guard.blessing>now?0x62faff:0xff982d);
  shield.scale.setScalar(counter?1.18+.12*Math.sin(now*.016):1);
  guard.orb.scale.setScalar(1);
}
function guardApproach(guard,dx,dz,d,dt,now){
  const kind=guard.kind;
  const p=guard.body.position;
  const x=dx/d,z=dz/d;
  const yaw=Math.atan2(x,z);
  if(kind===3){
    const diff=yaw-guard.body.rotation.y;
    guard.body.rotation.y+=THREE.MathUtils.clamp(Math.atan2(Math.sin(diff),Math.cos(diff)),-dt*1.65,dt*1.65);
  }else guard.body.rotation.y=yaw;
  // The winged caster retreats to its firing line. Don't backpedal into the doorway.
  if(kind===1&&guards[0].hp&&d<5.8&&castDelay<2){
    moveGuard(guard,-x*dt*1.72,-z*dt*1.72);return;
  }
  if(kind===4&&d>3.45&&d<7&&now>guard.leap){
    guard.leap=now+4800;guard.mode='sidestep';guard.until=now+540;
    guard.vx=z*(p.x>0?-1:1);guard.vz=-x*(p.x>0?-1:1);
    cue('dodge');return;
  }
  const partner=guards[guard===guards[0]?1:0];
  if(edition>=96&&partner.hp&&['windup','charge'].includes(partner.mode)&&d<7.5){
    // The second attacker circles towards the open flank until the first commits.
    const side=guard===guards[0]?1:-1;
    const speed=dt*2.55,advance=d>4.1?.42:d<2.45?-.42:0;
    moveGuard(guard,(x*advance+z*side)*speed,(z*advance-x*side)*speed);
    return;
  }
  if(d>3.8){
    const flank=partner.hp&&d<8?(guard===guards[0]? .57:-.57):0;
    const speed=(kind===3?1.46:kind===4?2.16:1.89)*dt;
    moveGuard(guard,(x+z*flank)*speed,(z-x*flank)*speed);
    return;
  }
  if(now<guard.until)return;
  guard.vx=x;guard.vz=z;
  guard.mode='windup';
  guard.until=now+(kind===5&&guard.hp===1?510:guards.some(other=>!other.hp)?655:780);
  if(edition>=96){
    guard.turns++;
    const fake=!guard.rushes&&(guard.hp===1||guard.turns%3===0);
    guard.feintAt=fake?now+440:0;
    guard.warnMaterial.color.setHex(fake?0xab65ff:0xff6e38);
    if(fake){
      guard.until=now+1060;
      toast('紫线是佯攻 · 等转红再闪');
    }
  }
  guard.warning.position.set(p.x,0,p.z);
  guard.warning.rotation.y=yaw;
  guard.warning.visible=true;
  cue('warn-charge');
}

// Tapered ribbons share a draw call. The spark colour follows the striking hand.
function slashArc(now,step,color){
  const group=new THREE.Group();
  group.position.copy(hero.position);
  group.position.y+=step?1.4:.17;
  group.rotation.y=hero.rotation.y;
  const blade=visual(new THREE.RingGeometry(1.9,2.04,32,1,-.94,1.88),color);
  blade.rotation.x=-Math.PI/2;
  const axis=new THREE.Group();
  group.add(axis);axis.add(blade);
  axis.rotation.z=step===3?1.32:step===1?-.25:.25;
  if(!step)axis.rotation.z=0;
  animateEffect(group,now,step?245:335,t=>{
    blade.rotation.z=Math.PI/2+(t-.5)*(step===2?-2:2);
    blade.scale.setScalar((.56+.59*t)*(step===3?1.28:step?1:.61));
    blade.material.opacity=.9*(1-t);
  });
}

function wardShell(group,now){
  const uniforms={phase:{value:0},ripple:{value:0},strength:{value:1}};
  const shell=new THREE.Mesh(new THREE.SphereGeometry(1.89,26,16),new THREE.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`
      varying vec3 vLocal;
      varying float vEdge;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        vLocal=position;
        vEdge=1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 vLocal;
      varying float vEdge;
      uniform float phase,ripple,strength;
      void main(){
        float rim=pow(vEdge,2.4);
        float wave=sin(12.*vLocal.y-phase);
        float lattice=pow(max(0.,cos(6.*vLocal.x+4.*vLocal.z)*wave),12.);
        float impact=pow(.5+.5*cos(vLocal.y*8.+phase*4.),4.)*ripple;
        vec3 ice=mix(vec3(.08,.56,1.),vec3(.76,1.,1.),impact+rim);
        gl_FragColor=vec4(ice,strength*(.045+.72*rim+.14*lattice+.5*impact));
      }`
  }));
  group.add(shell);
  shell.position.y=1.48;
  let previous=3,hit=-1;
  return age=>{
    if(previous!==wardCharges){
      if(!wardCharges&&shieldUntil===0)shatter(hero.position.x,hero.position.z,now+age*5000,0x76faff);
      previous=wardCharges;hit=age;
    }
    shell.visible=wardCharges>0&&shieldUntil===now+5000;
    uniforms.phase.value=age*19;
    uniforms.strength.value=Math.min(1,(1-age)*14);
    uniforms.ripple.value=Math.max(0,1-(age-hit)*12);
  };
}

// Shards have separate trajectories, but just one geometry and material per burst.
function shatter(x,z,now,color){
  const count=graphics.tier===0?9:26;
  const bits=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.11),new THREE.MeshBasicMaterial({
    color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
  }),count);
  bits.position.set(x,1.2,z);bits.frustumCulled=false;
  const unit=new THREE.Object3D();
  animateEffect(bits,now,660,t=>{
    for(let i=0;i<count;i++){
      const a=i*2.4;
      const r=(.15+1.85*t)*(1+.17*(i%5));
      unit.position.set(r*Math.cos(a),.23*(i%7)-.78+3*t-4*t*t,r*Math.sin(a));
      unit.rotation.set(i+t*6,a+t*3,2*t);
      unit.scale.set(.6,1.5+(i%4)*.32,.6);
      unit.updateMatrix();bits.setMatrixAt(i,unit.matrix);
    }
    bits.instanceMatrix.needsUpdate=true;
    bits.material.opacity=1-t*t;
  });
}

// A shared seamless height map for chisel scars and grain. It is owned by the
// renderer for the session; per-room materials may all reference it.
function makeStoneRelief(){
  const size=256,pixels=new Uint8Array(size*size);
  let seed=107;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let cells=4;cells<=128;cells*=2){
    const grid=Float32Array.from({length:cells*cells},rand);
    const v=(x,y)=>grid[(y%cells)*cells+x%cells];
    for(let y=0,k=0;y<size;y++)for(let x=0;x<size;x++,k++){
      const a=x*cells/size,b=y*cells/size,i=a|0,j=b|0;
      const top=THREE.MathUtils.lerp(v(i,j),v(i+1,j),a-i);
      const bottom=THREE.MathUtils.lerp(v(i,j+1),v(i+1,j+1),a-i);
      pixels[k]+=THREE.MathUtils.lerp(top,bottom,b-j)*132/Math.sqrt(cells);
    }
  }
  const tex=new THREE.DataTexture(pixels,size,size,THREE.RedFormat);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.repeat.set(3,3);tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
}
function weatherStone(material,scale=.05){
  material.onBeforeCompile=patina;
  material.bumpMap=stoneRelief;material.bumpScale=scale;
  return material;
}

function createAtmosphere(){
  const tint=[0,0xff8842,0x54faff,0xcb94ff,0xff5e34,0xffc369,0x60ddff,0x73b4ff,0x91baff,0xffcf87,0xffcd74];
  const group=new THREE.Group();
  const fill=new THREE.PointLight(0xffffff,0,9,2);
  const groundShade=visual(new THREE.PlaneGeometry(3.8,3.4),0x080620,.86,false);
  groundShade.material.map=beamGlow;groundShade.rotation.x=-Math.PI/2;
  group.add(fill,groundShade);
  // Slanted shafts with a soft edge and a luminous pool where they touch the floor.
  const shafts=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.ShaderMaterial({
    transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{ink:{value:new THREE.Color()},time:{value:0}},
    vertexShader:`
      varying vec2 vUv;
      void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying vec2 vUv;
      uniform vec3 ink;
      uniform float time;
      void main(){
        float u=vUv.x+.04*sin(vUv.y*3.14+time);
        float light=pow(max(0.,1.-abs(u*2.-1.)),2.);
        float s=.68+.17*sin(u*48.+time)+.09*sin(u*87.-time*2.);
        float veil=smoothstep(0.,.14,vUv.y)*(1.-smoothstep(.42,1.,vUv.y));
        ${edition>=97?`
        float threads=pow(.5+.5*sin(112.*u+sin(27.*u+time)*2.),5.);
        float scatter=.62+.38*sin(u*13.+time*.7+vUv.y);
        gl_FragColor=vec4(ink,(.25*s+.066*threads)*veil*light*scatter);
        `:'gl_FragColor=vec4(ink,.20*veil*light*s);'}
      }
    `
  }),6);
  shafts.frustumCulled=false;shafts.material.forceSinglePass=true;
  const pools=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({
    color:0xffffff,transparent:true,opacity:.19,map:beamGlow,blending:THREE.AdditiveBlending,depthWrite:false
  }),6);
  pools.frustumCulled=false;
  group.add(shafts,pools);
  let seed=579;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const dust=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',
    new THREE.Float32BufferAttribute(Array.from({length:360},()=>[(rand()-.5)*26,rand()*7,(rand()-.5)*30]).flat(),3)),
    new THREE.PointsMaterial({size:.125,map:beamGlow,transparent:true,opacity:.91,depthWrite:false,blending:THREE.AdditiveBlending}));
  group.add(dust);
  scene.add(group,sun.target);
  Object.assign(sun.shadow.camera,{left:-10,right:10,bottom:-10,top:10,near:.5,far:43});
  sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.037;sun.shadow.bias=-.00045;
  const pose=new THREE.Object3D();
  function enter(){
    group.visible=!forgePrototype;
    if(!group.visible)return;
    const center=deepRoom?.z??[-1,-1.5,-31.5,gravityLayout.centerZ,arena.centerZ][stage];
    const color=expedition.moon?0xff384f:tint[stage];
    dust.material.color.setHex(color);
    dust.position.z=center;
    fill.color.setHex(color);
    pools.material.color.setHex(color);
    shafts.material.uniforms.ink.value.setHex(color);
    for(let i=0;i<6;i++){
      const side=i%2?1:-1;
      const x=side*(stage===8?6.3:7.6+(i%3)*.68),z=(Math.floor(i/2)-1)*8.5;
      pose.position.set(x+side*1.68,5.4,z);
      pose.rotation.set(0,0,-side*.31);
      pose.scale.set(5.7,11.5,1);pose.updateMatrix();shafts.setMatrixAt(i,pose.matrix);
      pose.position.set(x,.058,z);
      pose.rotation.set(-Math.PI/2,0,0);pose.scale.set(7.3,4.6,1);pose.updateMatrix();
      pools.setMatrixAt(i,pose.matrix);
    }
    shafts.position.z=pools.position.z=center;
    shafts.instanceMatrix.needsUpdate=pools.instanceMatrix.needsUpdate=true;
    update(battleClock.now());
  }
  function update(now){
    const t=reduceHeroEffects.matches?0:now*.001;
    const tier=graphics.tier;
    const p=hero.position;
    // Stabilise the centre in whole texels when following the hero down the campaign.
    const x=Math.round(p.x*51.2)/51.2,z=Math.round(p.z*51.2)/51.2;
    sun.target.position.set(x,0,z);sun.position.set(x-8.5,17,z+8);
    fill.position.set(p.x+1.55,p.y+2.81,p.z-1.36);
    fill.intensity=(tier?9:4.8)*(1+.11*Math.sin(t*3.2));
    groundShade.visible=stage>=7;
    groundShade.position.set(p.x,.063,p.z+.08);
    groundShade.material.opacity=.93/(1+p.y*.56);
    if(radiance){
      const support=jumpSupport(),air=Math.max(0,p.y-(support??0));
      groundShade.visible=!!(support!==null&&(stage>=5||eclipse||starEcho)&&!deepRoom?.fall);
      groundShade.position.set(p.x+.09,(support??0)+.038,p.z+.03);
      groundShade.scale.set(.61+.09*air,.49+.1*air,1);
      groundShade.material.opacity=.84/(1+air*.85);
    }
    if(starEcho||stage===7||stage===9){dust.position.z=shafts.position.z=pools.position.z=p.z;}
    shafts.visible=tier>0;
    shafts.material.uniforms.time.value=t*.38;
    pools.visible=!starEcho&&!eclipse&&stage!==5&&stage!==6&&stage!==9;
    pools.material.opacity=.17+.04*Math.sin(t*1.75);
    dust.visible=stage>=5&&tier>0;
    dust.geometry.setDrawRange(0,tier===2?360:144);
    dust.position.y=Math.sin(t*.9)*.48;
    dust.position.x=Math.cos(t*.31)*1.2;
  }
  return {enter,update};
}

// Raise the eye just enough for the sightline to clear a solid obstacle. Yaw,
// movement speed and the user's orbit distance stay independent of the correction.
function clearSight(eye){
  if(inspectSide||deepRoom?.show?.pan||deepRoom?.show?.intro)return;
  const p=hero.position;
  const vx=eye.x-p.x,vz=eye.z-p.z,length=Math.hypot(vx,vz);
  if(length<1)return;
  const head=p.y+1.82;
  let height=eye.y;
  function pillar(x,z,r,top){
    const t=((x-p.x)*vx+(z-p.z)*vz)/(length*length);
    if(t<=0||t>=1)return;
    const d=Math.hypot(x-p.x-t*vx,z-p.z-t*vz);
    if(d>=r+.38)return;
    const near=Math.max(.11,t-r*.55/length);
    const required=head+(top+.25-head)/near;
    const weight=1-THREE.MathUtils.smoothstep(d,r*.73,r+.38);
    height=Math.max(height,THREE.MathUtils.lerp(eye.y,required,weight));
  }
  if(stage===1)pillar(fallenPillar.x,fallenPillar.z,1.17,2.12);
  if(stage===2)mirrorTemple.sight(pillar);
  if(stage===2&&mirrorTemple.hall===1){
    for(const item of opticalFixtures)pillar(item.point.x,item.point.y,item.radius,3.03);
    pillar(railMirror.point.x,railMirror.point.y,1.1,3.4);
    for(const k of [-1,0,1])pillar(stoneScreen.x,stoneScreen.z+k*stoneScreen.halfZ*.7,.88,3.5);
  }
  if(stage===3&&!starEcho)for(const o of chamberPillars)pillar(o.x,o.z,o.half+.16,4.4);
  if(stage===4&&!eclipse)for(const z of guardPillarRows)for(const x of [-10.7,10.7])pillar(x,z,1.2,3.7);
  if(stage===6)for(const o of deepRoom.controls.slice(0,3))pillar(o.x,o.z-1.03+deepRoom.z,.73,o.y+2.62);
  if(stage===7){
    for(const o of deepRoom.pillars)if(!o.spent)pillar(o.x,o.z+deepRoom.z,.84,4);
    for(const o of deepRoom.rocks??[])if(o.g.visible)pillar(o.x,o.z+deepRoom.z,1.14,o.y+2.1);
  }
  if(stage===8)for(const sign of [-1,1])pillar(sign*4.9*templeWidthFactor,deepRoom.z-12.69,1.59,4.4);
  if(stage===10)for(const o of deepRoom.lamps)pillar(o.x,o.z+deepRoom.z,.62,2.55);
  eye.y=Math.min(height,eye.y+length*.83);
}
