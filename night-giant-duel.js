// V10.4 · A single locked melee lane per arena. Original AI and spell
// windows keep their own timers. All deadlines use the pausable combat clock.
function createDuel(){
  const hud=document.getElementById('duel-read'),meter=document.getElementById('push-clock');
  const styles=[
    {label:'低扫　跳起 / 格挡',color:0xffc344,half:1.36,lead:740},
    {label:'破甲　侧闪 / 精准格挡',color:0xff493e,half:.93,lead:840},
    {label:'蓄力爪　震地打断 / 绕背',color:0xcd83ff,half:1.06,lead:910}
  ];
  const root=new THREE.Group();
  root.name='DuelArc';root.visible=false;scene.add(root);
  const parts=[];
  // The outer rim and the hit test share a radius, bearing and half angle.
  function band(opacity,order){
    const geo=new THREE.BufferGeometry(),verts=new THREE.BufferAttribute(new Float32Array(41*6),3);
    const faces=[];
    for(let i=0;i<80;i+=2)faces.push(i,i+1,i+2,i+2,i+1,i+3);
    geo.setAttribute('position',verts);geo.setIndex(faces);
    const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({transparent:true,opacity,
      depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
    mesh.frustumCulled=false;mesh.renderOrder=order;root.add(mesh);parts.push(mesh);
    return (half,inner,outer,rise=0)=>{
      for(let i=0;i<=40;i++){
        const u=i/40,a=half*(2*u-1),x=Math.sin(a),z=Math.cos(a);
        verts.setXYZ(i*2,x*inner,0,z*inner);
        verts.setXYZ(i*2+1,x*outer,rise*Math.sin(Math.PI*u),z*outer);
      }
      verts.needsUpdate=true;
    };
  }
  const ground=band(.19,3),edge=band(.9,4),clock=band(.92,5),slash=band(.86,6);
  const [field,rim,needle,blade]=parts;
  needle.material.color.setHex(0xfff0c4);
  let state=new WeakMap(),wind=null,openAt=0,pushAt=0;
  const held=actor=>wind?.actor===actor&&!wind.released;
  function clear(){
    wind=null;root.visible=false;hud.hidden=true;
  }
  function reset(){
    clear();state=new WeakMap();openAt=pushAt=0;meter.hidden=true;
  }
  function info(actor){
    if(!state.has(actor))state.set(actor,{turn:0,next:0,brace:0,retort:false});
    return state.get(actor);
  }
  // A surviving opponent may be damaged again, but repeated hits cannot
  // refresh the stun. A successful slam still cancels a violet windup.
  function control(actor,now,span){
    const s=info(actor);
    if(s.brace>now)return false;
    s.brace=now+span;s.retort=true;
    return true;
  }
  function pushReady(now){return now>=pushAt;}
  function usePush(now){pushAt=now+2800;}
  function protectedSide(actor){
    if(!held(actor))return false;
    const {x,z,dx,dz}=wind,p=hero.position;
    return (p.x-x)*dx+(p.z-z)*dz>=0;
  }
  function cancel(actor){
    if(held(actor))clear();
  }
  function resistSlam(actor,now){
    if(held(actor)){
      if(wind.type===1){
        combatContact('ward',wind.x,wind.z,now);
        toast('红爪霸体 · 闪避或精准格挡');return true;
      }
      cancel(actor);info(actor).brace=0;
    }
    return false;
  }
  function engage(actor,now,family,variant=0){
    if(held(actor))return true;
    if(wind||now<openAt||finished||afterStory||deepRoom?.fall||!actor.hp)return false;
    const s=info(actor);
    if(now<s.next)return false;
    const p=actor.body.position,x=p.x,z=p.z+(stage===4?0:deepRoom.z);
    const y=family==='pack'?p.y:0;
    const vx=hero.position.x-x,vz=hero.position.z-z,len=Math.hypot(vx,vz);
    const big=family==='temple'||family==='ram'||family==='hunter';
    const range=big?3.65:family==='pack'?2.55:3.12;
    if(len>range||Math.abs(hero.position.y-y)>1.65)return false;
    // Force a response after hard control, otherwise cycle each species' opener.
    const fixed=family==='eye'||family==='ram';
    const type=s.retort?1:(variant+s.turn)%(fixed?2:3);
    const style=styles[type],lead=style.lead-(expedition.moon?70:0);
    s.turn++;s.retort=false;s.next=now+lead+2350;
    const yaw=len>.001?Math.atan2(vx,vz):actor.body.rotation?.y||0;
    if(actor.body.rotation)actor.body.rotation.y=yaw;
    const reach=range+.38;
    wind={actor,family,type,x,y,z,reach,dx:Math.sin(yaw),dz:Math.cos(yaw),
      half:style.half,at:now+lead,lead,released:false};
    root.position.set(x,y+.135,z);root.rotation.y=yaw;root.scale.setScalar(reach);
    ground(style.half,.08,1);edge(style.half,.964,1);clock(style.half,.94,.977);
    slash(style.half,.64,1.01,type===0?.13:.46);
    field.visible=rim.visible=needle.visible=true;blade.visible=false;
    for(const part of [field,rim,blade])part.material.color.setHex(style.color);
    needle.scale.setScalar(.08);
    root.visible=true;
    hud.textContent=style.label;hud.hidden=false;
    hud.style.setProperty('--claw','#'+style.color.toString(16));
    hud.style.setProperty('--left','100%');
    cue('warn-sweep');
    return true;
  }
  function punish(w,now){
    const a=w.actor;
    if(w.family==='guard'){
      hitGuard(a,0,now,1400);a.counterUntil=a.until;
    }else if(w.family==='hunter'){
      deepRoom.counterUntil=now+1550;
    }else if(w.family==='temple'){
      setBeastState(deepRoom,'weak',now+1450,'Stagger');
    }
    toast(w.family==='ram'?'反击成功 · 仍需引它撞柱':'完美化解 · 趁机反击');
  }
  function release(w,now){
    const p=hero.position,x=p.x-w.x,z=p.z-w.z,d=Math.hypot(x,z);
    w.released=true;w.at=now;openAt=now+530;
    hud.hidden=true;field.visible=rim.visible=needle.visible=false;
    blade.visible=true;blade.material.opacity=.86;
    blade.scale.set(1,1,1);blade.position.y=w.type===0?.04:.12;
    cue('swing3');
    if(w.family==='guard')w.actor.until=Math.max(w.actor.until,now+420);
    else if(w.family==='hunter'||w.family==='ram'||w.family==='temple')w.actor.until=now+420;
    if(d>w.reach||x*w.dx+z*w.dz<Math.cos(w.half)*d||w.type===0&&p.y>w.y+.58)return;
    if(brawl.evade(now)){
      if(brawl.precise(now))punish(w,now);
      return;
    }
    const shield=wardCharges>0&&now<shieldUntil,perfect=shield&&shieldUntil-now>=4640;
    // Only a fresh parry catches the red attack. Consume one older charge
    // and let the original hurt/grace/defeat handler resolve the blow.
    const pierce=w.type===1&&shield&&!perfect;
    if(pierce){
      if(!--wardCharges)shieldUntil=0;
      toast('破甲命中 · 看红爪再开盾');
    }
    if(stage===4)sentinelStrike(now,pierce);
    else nestAttack(now,false,false,pierce);
    if(perfect&&!finished)punish(w,now);
    if(!finished)combatContact(shield&&!pierce?'ward':'slam',p.x,p.z,now);
  }
  function tick(now){
    const wait=pushAt-now;
    if(wait>0){
      const label='击退 '+(Math.ceil(wait/100)/10).toFixed(1);
      if(meter.textContent!==label)meter.textContent=label;
      meter.hidden=false;
    }else if(!meter.hidden)meter.hidden=true;
    const w=wind;
    if(!w)return;
    if(finished||afterStory||!w.actor.hp||deepRoom?.fall){clear();return;}
    if(w.released){
      const t=(now-w.at)/235;
      if(t>=1){clear();return;}
      blade.material.opacity=.86*(1-t);
      if(!reduceHeroEffects.matches){
        blade.scale.set(1,1+t,1);blade.position.y=(w.type===0?.04:.12)+t*.13;
      }
    }else if(now>=w.at)release(w,now);
    else{
      const t=Math.max(0,1-(w.at-now)/w.lead);
      needle.scale.setScalar(.08+.92*t);
      hud.style.setProperty('--left',(100-t*100).toFixed(1)+'%');
    }
  }
  return {tick,reset,held,cancel,engage,protectedSide,control,resistSlam,pushReady,usePush,
    get current(){return wind;}};
}
