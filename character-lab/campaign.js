'use strict';
// Visual adapter only. The existing rig remains the authority for oneShot,
// replays, dodge movement, hit timing and all game input.
async function createCampaignGiant(loader,legacy){
  const [modern,armour]=await Promise.all(['rebirth','ascend'].map(name=>
    loader.loadAsync('assets/v9.8/characters/'+name+'.glb')));
  const skin=createGiantSkin(),root=modern.scene,anim=new THREE.AnimationMixer(root);
  const clips=new Map(modern.animations.map(clip=>[clip.name,clip]));
  buildMoves({root,clips});
  // The campaign already supplies the full ballistic trajectory.
  for(const name of ['JumpStart','JumpLoop','Land','AerialAttack']){
    const track=clips.get(name).tracks.find(t=>t.name==='root.position');
    for(let i=1;i<track.values.length;i+=3)track.values[i]=root.getObjectByName('root').position.y;
  }
  root.rotation.y=Math.PI;
  root.traverse(o=>{
    if(!o.isSkinnedMesh)return;
    o.castShadow=true;o.frustumCulled=false;
    if(o.material.name.startsWith('Aether'))o.material.emissiveIntensity=1.6;
    skin.finish(o.material,false,false);
  });
  const plant=skin.soleSupport(root);
  const {transform}=skin.assemble(modern,armour);
  const group=new THREE.Group(),fx=createLabEffects(group,camera);
  group.name='RebirthEffects';
  root.name='RebirthHero';
  scene.add(group);hero.add(root);
  const force=edition>=101?createGiantForce(root,group,enabled):null;
  const motionMap={
    JumpRise:'JumpStart',JumpFall:'JumpLoop',JumpLand:'Land',
    Jab:'LightAttack1',Hook:'LightAttack2',Uppercut:'HeavyAttack',
    Crush:'ChargedAttack',Tackle:'ShoulderCharge',Dive:'AerialAttack',Roll:'Dodge',
    Flame:'DarkFlame',Shield:'StoneArmor',Slam:'GroundSlam'
  };
  const loop=new Set(['Walk','Run','Idle','JumpLoop','Push']);
  let selected=true,action,pose,previousHp,base='Idle',started,lastTrail,plate,bolt,previousYaw;
  const button=document.createElement('button');
  button.type='button';button.id='switch-giant';
  button.style.cssText='width:100%;min-height:42px;margin:8px 0;color:#ffdc9b;border:1px solid #cc9a53;border-radius:9px;background:linear-gradient(110deg,#231a42,#173253);font:600 14px system-ui';
  heading.after(button);
  button.onclick=()=>{
    if(stage===5)return;
    selected=!selected;
    enter();
    levelMenu.close();
  };
  function enabled(){return selected&&stage!==5;}
  function enter(){
    root.visible=group.visible=enabled();legacy.visible=!root.visible;
    button.disabled=stage===5;
    button.textContent=stage===5?'第五关 · 像素角色':selected?'当前 · 重生巨人　切换为原版':'当前 · 原版巨人　切换为重生';
    button.setAttribute('aria-pressed',String(enabled()));
    if(!enabled()){force?.resetMotion();fx.clear();plate=bolt=null;return;}
    const now=battleClock.now();
    if(now<shieldUntil&&wardCharges)ward(shieldUntil-5000);
    update(0,now);
  }
  function clear(){
    force?.clear();fx.clear();anim.stopAllAction();transform(0);
    base='Idle';previousHp=hpMax;
    action=pose=started=previousYaw=plate=bolt=null;
    lastTrail=0;
  }
  function play(name,repeat=false){
    if(!clips.has(name)||(!repeat&&pose===name))return;
    const next=anim.clipAction(clips.get(name));
    if(action&&action!==next)action.fadeOut(.056);
    next.reset().setEffectiveWeight(1);
    next.clampWhenFinished=!loop.has(name);
    next.setLoop(name==='Push'?THREE.LoopPingPong:loop.has(name)?THREE.LoopRepeat:THREE.LoopOnce,
      loop.has(name)?Infinity:1);
    if(name==='ChargedAttack')next.time=.54; // already held for 540 ms
    if(name==='Dodge')next.timeScale=next.getClip().duration/.36;
    if(name==='AerialAttack')next.timeScale=1.6;
    if(name==='Push')next.timeScale=.72;
    if(action&&action!==next)next.fadeIn(.056);
    action=next.play();pose=name;
  }
  function motion(name,variant){
    if(stage===5)return;
    const clip=variant==='blink'?'DodgeCounter':variant==='armour'?'ArmorCounter':motionMap[name]||name;
    if(loop.has(clip)||clip==='JumpStart'||clip==='Land')base=clip;
    play(clip,!loop.has(clip));
  }
  function emit(kind,now,life,c,extra){
    const {x,y,z}=hero.position;
    return fx.emit({kind,at:now/1000,life,x,y,z,c,power:awakening.active(now),...extra});
  }
  function cast(kind,now){
    const power=awakening.active(now);
    if(kind==='slam'){
      const r=stage===1?4.5:stage===2?3.85:stage===10?nestCombat.slamRange:awakening.range(now);
      force?.rupture(r);
      emit(kind,now,1.04,power?0xffcc65:0xff682c,{r});
    }else{
      const dx=-Math.sin(hero.rotation.y),dz=-Math.cos(hero.rotation.y),p=hero.position;
      const r=stage===1?6.5:stage===2?5.7:power?9.3:nestCombat.flameRange;
      bolt=emit(kind,now,1.56,0xb34aff,{x:p.x+dx*1.1,y:p.y+1.55,z:p.z+dz*1.1,dx,dz,r});
    }
  }
  function ward(now){
    if(!enabled())return;
    if(plate)plate.life=0;
    plate=emit('ward',now,5,0x63faff,{charges:wardCharges,max:wardCharges});
  }
  function parry(now){
    if(!plate||!enabled())return;
    plate.counter=true;
    emit('counter',now,.39,0xffc14d,{y:hero.position.y+1.3,r:2.4});
  }
  function contact(kind,x,z,now){
    if(!enabled())return;
    if(kind==='flame'&&bolt&&Math.abs(bolt.at*1000-now)<1){
      const d=Math.hypot(x-hero.position.x,z-hero.position.z);
      bolt.r=Math.max(1.11,Math.min(d,bolt.r));
    }
    const c=kind==='flame'?0xc56aff:awakening.active(now)?0xffcb46:0x8beaff;
    emit('burst',now,.36,c,{x,y:kind==='slam'?.14:1.28,z,r:1.13});
  }
  function update(dt,now,movement=0){
    if(stage===5)return;
    if(!action)play(base);
    const awake=awakening.active(now),quiet=reduceHeroEffects.matches;
    if(!awake)started=null;
    else if(started==null){
      started=now;
      if(enabled())emit('wake',now,1.2,0xffc562);
      if(!oneShot&&grounded)play('Awakening');
    }
    const yaw=hero.rotation.y;
    if(finished)play(heroHp?'Victory':'Death');
    else if(!oneShot){
      if(previousHp>heroHp&&grounded)play('Hit',true);
      else if(action?.paused||!action)play(base);
      else if(grounded&&base==='Walk'&&loop.has(pose)){
        const fast=Math.hypot(dx,dy)>.84||keys.a||keys.d||keys.s||keys.w||
          keys.arrowup||keys.arrowdown||keys.arrowleft||keys.arrowright;
        if(!force&&previousYaw!=null&&Math.cos(yaw-previousYaw)<-.2)play('Turn');
        else play(fast?'Run':'Walk');
      }
    }
    previousHp=heroHp;previousYaw=yaw;
    force?.restorePose();
    anim.update(dt);
    if(!enabled())return;
    const phase=action.time/action.getClip().duration;
    const fold=pose==='Dodge'?Math.max(0,1-Math.sin(Math.PI*phase)*1.92):pose==='Death'?Math.max(0,1-phase*2.4):1;
    const amount=awake?Math.min(quiet?1:(now-started)/720,nightInk.awaken.value):0;
    transform(amount*fold);
    root.scale.copy(legacy.scale);
    root.position.y=.015;
    force?.applyPose(dt,pose,phase,movement,awake,quiet);
    if(pose==='Walk'||pose==='Run')plant(hero.position.y);
    force?.render(dt,pose,phase,awake,quiet);
    const u=skin.uniforms;
    skin.inkClock.value=quiet?0:now/1000;
    u.hurt.value=heroHurtTint.value;
    u.wounds.value=(hpMax-heroHp)*.5;
    u.extinct.value=pose==='Death'?phase:0;
    u.surge.value=['DarkFlame','ChargedAttack','GroundSlam','StoneArmor'].includes(pose)?Math.max(0,1-phase*1.6):0;
    if(force)u.surge.value=Math.max(u.surge.value,force.glow);
    if(awake&&!quiet&&base==='Walk'&&now-lastTrail>110){
      emit('trail',now,.29,0xaa6bff,{angle:yaw});lastTrail=now;
    }
    if(plate){
      Object.assign(plate,{x:hero.position.x,y:hero.position.y,z:hero.position.z});
      if(plate.charges>wardCharges&&now/1000-plate.at<5){
        if(!plate.counter)emit('burst',now,.39,0x83eaff,{y:plate.y+1.3,r:1.48});
        plate.counter=false;
      }
      plate.charges=wardCharges;
      if(!wardCharges||now>=shieldUntil){plate.life=0;plate=null;}
    }
    fx.render(now/1000,graphics.tier,quiet);
  }
  return {motion,enter,clear,update,cast,ward,parry,contact,root,fx,force,
    get enabled(){return enabled();},get pose(){return pose;},get form(){return skin.uniforms.form.value;}};
}
