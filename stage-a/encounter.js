// The Stage A encounter is now level eight in the campaign.

function freeSliceTrees(roots){
  const resources=new Set(),images=new Set();
  for(const root of roots)root.traverse(o=>{
    if(o.geometry)resources.add(o.geometry);
    if(o.skeleton)resources.add(o.skeleton);
    for(const m of [].concat(o.material||[])){
      resources.add(m);
      for(const t of Object.values(m))if(t?.isTexture){
        resources.add(t);images.add(t.source?.data);
      }
    }
  });
  for(const resource of resources)resource.dispose();
  for(const image of images)image?.close?.();
  for(const root of roots)root.removeFromParent();
}
function releaseCrystalbackAssets(room){
  room.mixer?.stopAllAction();
  if(room.model)room.mixer.uncacheRoot(room.model);
  freeSliceTrees(room.assets);
  room.assets.length=0;
  room.core.clear();
  room.fadingActions.clear();
  room.model=room.mixer=room.actions=room.action=null;
}
function exitCrystalback(room){
  room.acceptAssets=false;
  for(const [el,text] of room.labels)el.textContent=text;
  releaseCrystalbackAssets(room);
}
function setBeastState(room,mode,until,clip){
  const enemy=room.enemy;enemy.mode=mode;enemy.until=until;
  if(mode!=='attack')room.pendingEcho=false;
  const action=room.actions?.[clip];
  if(action&&room.action!==action){
    if(room.action){
      room.action.fadeOut(.12);
      room.fadingActions.add(room.action);
    }
    room.fadingActions.delete(action);
    action.reset().setEffectiveWeight(1).fadeIn(.12).play();
    room.action=action;
  }
  room.line.visible=mode==='warn'&&!room.pulse;
  room.ring.visible=(mode==='warn'||mode==='echo')&&room.pulse;
  room.ring.scale.setScalar(mode==='echo'?5.15/4.05:1);
  showCounterWindow(room,mode==='weak');
  for(const m of room.core){
    m.emissive.setHex(mode==='weak'?0xffaa32:0x358aff);
    m.emissiveIntensity=mode==='weak'?3.3:.8;
  }
}
function crystalStatus(room){
  progress.textContent=room.open?'北门已开 · 穿过神殿出口':
    '第 8 / 10 关 · 晶背兽 · 第 '+room.phase+' 阶段 · 生命 '+room.enemy.hp+' / 10';
}
const templeWidthFactor=1.23;
const sliceHalfWidth=8*templeWidthFactor;
function enterCrystalback(){
  const room=deepRoom=buildDepthRoom(8);
  room.bounds={halfWidth:7.75*templeWidthFactor,gate:-13.7,near:13.35};
  room.slice=true;room.assets=[];room.core=new Set();room.phase=1;room.turn=0;
  room.acceptAssets=true;room.fadingActions=new Set();
  room.labels=['title','#hud h1','#foot'].map(selector=>{
    const el=document.querySelector(selector),old=el.textContent;
    el.textContent=selector==='#foot'?'V8.0 · 深渊神殿':'夜巨人 · 觉醒 V8.0';return [el,old];
  });
  scene.fog=new THREE.FogExp2(0x172442,.027);
  const actor=new THREE.Group();actor.position.z=-3.8;room.group.add(actor);
  room.enemy={body:actor,hp:10,mode:'loading'};room.grace=performance.now()+1400;
  heroHp=hpMax;refreshHealth();hero.position.set(0,0,room.z+5.7);
  skills.style.display='';aimMarker.visible=true;tip.textContent='正在载入深渊神殿与晶背兽…';crystalStatus(room);
  const warning=depthMaterial(room,new THREE.MeshBasicMaterial({color:0xffae52,side:THREE.DoubleSide,transparent:true,opacity:.65,depthWrite:false}));
  room.warningMaterial=warning;
  addCounterMarker(room);
  room.line=depthBox(room.group,2.0,.02,7,0,.07,0,warning);
  room.ring=new THREE.Mesh(new THREE.RingGeometry(3.84,4.08,56),warning);
  room.ring.rotation.x=-Math.PI/2;room.group.add(room.ring);
  room.line.visible=room.ring.visible=false;
  room.gate=new THREE.Group();room.gate.position.set(0,1.6,-13.7);room.group.add(room.gate);
  for(let i=-3;i<=3;i++)depthBox(room.gate,.1,3.65-.1*Math.abs(i),.19,i*.44,.16,0,room.trim);
  for(const y of [-.76,.76])depthBox(room.gate,3.16,.13,.23,0,y,0,room.trim);
  const positions=new Float32Array(60*3);
  for(let i=0;i<60;i++){positions.set([7.7*Math.sin(2.41*i),.35+i%11*.31,11.5*Math.cos(3.87*i)],3*i);}
  const dust=new THREE.BufferGeometry();dust.setAttribute('position',new THREE.BufferAttribute(positions,3));
  room.dust=new THREE.Points(dust,depthMaterial(room,new THREE.PointsMaterial({color:0x9dbfff,size:.051,transparent:true,opacity:.75,depthWrite:false})));
  room.group.add(room.dust,new THREE.HemisphereLight(0xc2d7ff,0x54446c,1.1));
  const key=new THREE.DirectionalLight(0xb3dbff,1.35);key.position.set(-5,9,4);room.group.add(key,key.target);
  function load(name,attach){
    new window.NightGiantLoader.GLTFLoader().load('stage-a/assets/'+name+'.glb',g=>{
      if(deepRoom!==room||!room.acceptAssets){freeSliceTrees([g.scene]);return;}
      room.assets.push(g.scene);attach(g);
      if(room.assets.length===2){tip.textContent='横移避开冲撞，或用石甲格挡。金色晶核可用暗焰击破。';setBeastState(room,'idle',performance.now()+1000,'Idle');}
    },undefined,()=>{
      if(deepRoom!==room||!room.acceptAssets) return;
      room.acceptAssets=false;
      releaseCrystalbackAssets(room);
      tip.textContent='资源加载失败，请点重新开始。';
    });
  }
  load('temple',g=>{
    g.scene.scale.x*=templeWidthFactor;
    room.group.add(g.scene);
  });
  load('beast',g=>{
    room.model=g.scene;room.modelRest=g.scene.rotation.clone();g.scene.scale.setScalar(.84);actor.add(g.scene);
    room.mixer=new THREE.AnimationMixer(g.scene);room.actions={};
    for(const clip of g.animations){
      const action=room.mixer.clipAction(clip);room.actions[clip.name]=action;
      if(!['Idle','Move'].includes(clip.name)){action.setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;}
    }
    g.scene.traverse(o=>{if(o.material?.name==='Exposed_Core')room.core.add(o.material);});
  });
}
function strikeCrystalback(damage,now,stun,shove,feedback){
  const room=deepRoom,e=room.enemy;
  if(!e.hp||e.mode==='loading'||e.mode==='phase')return;
  if(feedback)combatContact(feedback,e.body.position.x,room.z+e.body.position.z,now);
  e.hp=Math.max(0,e.hp-damage*(e.mode==='weak'&&!shove?3:1));
  if(!e.hp){setBeastState(room,'death',now+1850,'Death');cue('crystal');}
  else if(e.hp<=5&&room.phase===1){room.phase=2;room.turn=0;setBeastState(room,'phase',now+2000,'Phase');tip.textContent='二阶段 · 橙环震波可用震地打断。';}
  else if(shove)setBeastState(room,'stagger',now+1000,'Stagger');
  else if(!['weak','warn','echo','attack'].includes(e.mode))setBeastState(room,'hit',now+340,'Hit');
  crystalStatus(room);
}
function atSliceAltar(x,z,r){return Math.abs(Math.abs(x)-4.9*templeWidthFactor)<1.25*templeWidthFactor+r&&Math.abs(z+12.69)<.825+r;}
function crystalAttackEffect(room,now,radius=4.05){
  const p=room.enemy.body.position;
  monsterRelease(room.pulse,p.x,room.z+p.z,room.enemy.body.rotation.y,now,radius);
}
function updateCrystalback(dt,now){
  const room=deepRoom,e=room.enemy,p=e.body.position;
  room.mixer?.update(dt);
  if(room.model){
    const winding=e.mode==='warn'||e.mode==='echo';
    const tilt=winding?(room.pulse?-.13:.16):0;
    const roll=e.mode==='echo'?.13:0;
    const blend=1-Math.exp(-dt*9);
    room.model.rotation.x=THREE.MathUtils.lerp(room.model.rotation.x,room.modelRest.x+tilt,blend);
    room.model.rotation.z=THREE.MathUtils.lerp(room.model.rotation.z,room.modelRest.z+roll,blend);
  }
  for(const action of room.fadingActions){
    if(action.getEffectiveWeight()===0){
      action.stop();
      room.fadingActions.delete(action);
    }
  }
  room.dust.position.y=.14*Math.sin(now*.00053);
  if(room.open){if(liftDepthGate(room,dt)&&hero.position.z-room.z< -13.1)completeLevel(8);return;}
  const x=hero.position.x-p.x,z=hero.position.z-room.z-p.z,d=Math.hypot(x,z);
  function walk(vx,vz){if(!atSliceAltar(p.x+vx,p.z+vz,1))moveNestEnemy(e,vx,vz);}
  function expose(){
    setBeastState(room,'weak',now+1900,'Stagger');
    cue('counter');
    tip.textContent='青绿圈 · 金色晶核暴露，面向晶背兽释放暗焰。';
  }
  switch(e.mode){
    case 'loading':return;
    case 'death':if(now>=e.until){room.open=true;cue('door');crystalStatus(room);}return;
    case 'warn':
      paintDepthWarning(room,room.pulse?'pulse':'charge',now);
      if(now<e.until)return;
      setBeastState(room,'attack',now+(room.pulse?450:650),'Attack');
      crystalAttackEffect(room,now);
      if(room.pulse){
        if(d<4.05&&hero.position.y<shockwaveHeight)nestAttack(now,false);
        room.pendingEcho=!finished&&room.phase===2;
      }
      return;
    case 'echo':
      paintDepthWarning(room,'echo',now);
      if(now<e.until)return;
      setBeastState(room,'attack',now+430,'Attack');
      crystalAttackEffect(room,now,5.15);
      if(d<5.15&&hero.position.y<shockwaveHeight)nestAttack(now,false);
      return;
    case 'attack':
      if(!room.pulse){
        walk(e.vx*dt*9.9,e.vz*dt*9.9);
        if(Math.hypot(hero.position.x-p.x,hero.position.z-room.z-p.z)<1.62&&!e.contact){
          e.contact=true;
          if(nestAttack(now,false)){expose();return;}
        }
      }
      if(now>=e.until){
        if(room.pendingEcho){
          setBeastState(room,'echo',now+760,'Windup');
          paintDepthWarning(room,'echo',now);
          cue('warn-echo');
          tip.textContent='震波余响 · 外圈即将扩散，跳过贴地余响、离开大圆环或用震地打断。';
        }else expose();
      }
      return;
    case 'stagger':if(now>=e.until)expose();return;
    case 'weak':case 'hit':case 'idle':case 'phase':
      if(now<e.until)return;
      if(e.mode==='weak')tip.textContent='晶核已收起 · 留意下一次蓄力';
      setBeastState(room,'move',now+580,'Move');break;
  }
  if(d>.001)e.body.rotation.y=Math.atan2(x,z);
  room.pulse=room.phase===2&&room.turn%2===0;
  if(d>(room.pulse?3.65:5.45)){walk(x/d*1.78*dt,z/d*1.78*dt);return;}
  if(now<e.until)return;
  room.turn++;e.contact=false;e.vx=x/(d||1);e.vz=z/(d||1);
  room.line.rotation.y=e.body.rotation.y;room.line.position.set(p.x+3.5*e.vx,.074,p.z+3.5*e.vz);
  room.ring.position.set(p.x,.074,p.z);
  tip.textContent=room.pulse?'震波蓄力 · 跳过贴地震波、退出橙环或震地打断':'冲撞蓄力 · 横移后反击，或用石甲挡停冲撞';
  setBeastState(room,'warn',now+(room.pulse?1250:970),'Windup');
  paintDepthWarning(room,room.pulse?'pulse':'charge',now);
  cue(room.pulse?'warn-pulse':'warn-charge');
}
