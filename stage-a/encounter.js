// The Stage A encounter is now level eight in the campaign.

// All meshes, materials and presentation state belong to this visit. The GLB
// keeps its own skeleton and mixer; the added crest follows the animated spine.
function buildTempleShow(room){
  const own=m=>depthMaterial(room,m);
  const mesh=(parent,g,m)=>{
    const o=new THREE.Mesh(g,m);parent.add(o);return o;
  };
  const glow=(color,opacity)=>own(new THREE.MeshBasicMaterial({
    color,transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide
  }));
  const fx=room.show={start:0,crystals:new Set(),pivot:new THREE.Vector3(),pose:new THREE.Object3D()};
  const title=fx.title=document.createElement('div');
  title.id='temple-title';title.hidden=true;
  title.innerHTML='<span>深 渊 神 殿　·　守 门 者</span><strong>晶 背 兽</strong><small>轻触跳过</small>';
  document.body.append(title);
  fx.skip=()=>{
    fx.interacted=true;fx.pan=false;
    if(!fx.intro)return;
    fx.intro=false;title.hidden=true;
    if(room.enemy.mode==='idle')room.enemy.until=performance.now()+1000;
  };
  window.addEventListener('pointerdown',fx.skip,true);
  window.addEventListener('keydown',fx.skip,true);
  const body=room.enemy.body;
  const shadow=mesh(body,new THREE.CircleGeometry(1,40),own(new THREE.MeshBasicMaterial({
    color:0x080720,transparent:true,opacity:.48,depthWrite:false
  })));
  shadow.rotation.x=-Math.PI/2;shadow.scale.set(1.38,2.27,1);shadow.position.set(0,.045,-.22);
  fx.light=new THREE.PointLight(0x68cbff,0,8,2);
  fx.light.position.set(0,3.75,.2);body.add(fx.light);
  // Three interrupted arcs surround the core during armor break and ascension.
  fx.seal=new THREE.Group();body.add(fx.seal);
  fx.ink=glow(0x77eaff,.92);
  for(let i=0;i<3;i++){
    const arc=mesh(fx.seal,new THREE.TorusGeometry(2.27,.036,5,32,1.83),fx.ink);
    arc.rotation.z=i*Math.PI*2/3;
    const a=arc.rotation.z-.13;
    const gem=mesh(fx.seal,new THREE.OctahedronGeometry(.21),fx.ink);
    gem.position.set(Math.cos(a)*2.27,Math.sin(a)*2.27,0);
    gem.rotation.z=a;gem.scale.y=.55;
  }
  mergeByMaterial(fx.seal,false,false);
  fx.seal.visible=false;
  fx.crest=new THREE.Group();body.add(fx.crest);
  const ruby=own(new THREE.MeshStandardMaterial({
    color:0xf767a3,emissive:0x9e134b,metalness:.32,roughness:.22,flatShading:true
  }));
  const tips=glow(0xffb66e,.94);
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const spine=mesh(fx.crest,new THREE.OctahedronGeometry(1),ruby);
    spine.position.set(side*(.57+.095*i),.8-i*.07,.78-i*.55);
    spine.rotation.set(-.4,0,-side*(.44+i*.12));
    spine.scale.set(.24,1.04-i*.08,.3);
    const tip=mesh(fx.crest,new THREE.OctahedronGeometry(1),tips);
    tip.position.copy(spine.position).add(new THREE.Vector3(0,spine.scale.y*.84,0).applyEuler(spine.rotation));
    tip.rotation.copy(spine.rotation);tip.scale.set(.076,.23,.09);
  }
  mergeByMaterial(fx.crest,false,false);
  fx.crest.visible=false;
  fx.burst=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),own(new THREE.MeshStandardMaterial({
    flatShading:true,roughness:.24,metalness:.42,emissiveIntensity:.48
  })),36);
  fx.burst.frustumCulled=false;fx.burst.visible=false;room.group.add(fx.burst);
  fx.exit=new THREE.Group();room.group.add(fx.exit);
  fx.exit.position.set(0,.09,-13.31);
  const gold=glow(0xffdb8e,.92);
  for(const side of [-1,1])depthBox(fx.exit,.055,3.3,.06,side*1.52,1.65,0,gold);
  const arch=mesh(fx.exit,new THREE.TorusGeometry(1.52,.05,5,40,Math.PI),gold);
  arch.position.y=3.3;
  for(let i=0;i<5;i++)for(const side of [-1,1]){
    depthBox(fx.exit,.67,.045,.095,side*.29,0,1+i*1.14,gold).rotation.y=-side*.54;
  }
  mergeByMaterial(fx.exit,false,false);fx.exit.visible=false;
}
function templeCue(room,kind,now){
  const fx=room.show;
  fx.event=kind;fx.start=now;
  if(kind==='death')fx.pan=!reduceHeroEffects.matches&&joyId===null&&!orbitPointers.size&&!Object.values(keys).some(Boolean);
  fx.burst.material.color.setHex(kind==='death'?0xffd997:kind==='phase'?0xff488e:0xffb329);
  fx.burst.material.emissive.copy(fx.burst.material.color);
  cue('temple-'+kind);
}
function updateTempleShow(room,now){
  const fx=room.show,e=room.enemy,p=e.body.position;
  const reduced=reduceHeroEffects.matches;
  const t=Math.max(0,(now-fx.start)*.001);
  if(fx.pan){
    if(reduced||t>=3.7)fx.pan=false;
    fx.panTime=t;
  }
  const phase=e.mode==='phase',dead=e.mode==='death',weak=e.mode==='weak';
  const rise=phase?THREE.MathUtils.smoothstep(t,.12,1.55):room.phase===2?1:0;
  if(fx.intro&&reduced)fx.skip();
  if(fx.intro&&(e.mode!=='idle'||now>=fx.intro+3000)){
    fx.intro=false;fx.title.hidden=true;
  }
  fx.exit.visible=room.open;
  if(!room.model||e.mode==='loading')return;
  const dying=dead?1-THREE.MathUtils.smoothstep(t,1,1.82):1;
  e.body.visible=!room.open;
  fx.crest.visible=rise>0&&dying>0;
  if(fx.crest.visible){
    fx.spine.getWorldPosition(fx.pivot);
    e.body.worldToLocal(fx.pivot);fx.crest.position.copy(fx.pivot);
    fx.crest.scale.setScalar(rise*dying);
  }
  const color=weak||dead?0xffab35:room.phase===2?0xff3473:0x459eff;
  for(const m of fx.crystals){
    m.emissive.setHex(color);
    m.emissiveIntensity=(weak?1.45:phase?1.5:.24+rise*.55)*dying;
  }
  fx.light.color.setHex(color);
  fx.light.intensity=(fx.intro?20:phase||weak||dead?32:7+rise*8)*dying;
  fx.seal.visible=Boolean(fx.intro||phase||weak||(dead&&t<1.35));
  if(fx.seal.visible){
    fx.ink.color.setHex(weak||dead?0xffc85a:phase?0xff609a:0x74dfff);
    fx.seal.rotation.set(Math.PI/2,0,reduced?0:now*.001);
    fx.seal.position.y=phase&&!reduced ? .12+rise*2.6 : .115;
    fx.seal.scale.setScalar(dead?dying:weak ? .92 : 1.12);
  }
  // One reusable batch. Shell fragments arc out; the dying core travels
  // through the air to the north gate, where the exit markings light up.
  const duration=dead?1.85:phase?2:.78;
  fx.burst.visible=Boolean(fx.event&&!reduced&&t<duration);
  if(!fx.burst.visible)return;
  const obj=fx.pose;
  for(let i=0;i<fx.burst.count;i++){
    const a=i*2.39996,delay=(i%9)*.027;
    const u=THREE.MathUtils.clamp((t/duration-delay)/(1-delay),0,1);
    const arc=Math.sin(Math.PI*u),r=(1.3+i%6*.29);
    if(dead){
      const v=THREE.MathUtils.smoothstep(u,.12,1);
      obj.position.set(p.x*(1-v)+Math.cos(a)*arc*r,1.4+v*1.9+arc*(1+i%5*.43),
        THREE.MathUtils.lerp(p.z,-13.31,v)+Math.sin(a)*arc*r);
    }else if(phase){
      const angle=a+u*4.2;
      obj.position.set(p.x+Math.cos(angle)*r,.12+3.9*u,p.z+Math.sin(angle)*r);
    }else{
      obj.position.set(p.x+Math.cos(a)*r*u*1.4,1.6*(1-u)+arc*(1+i%4*.42),p.z+Math.sin(a)*r*u*1.4);
    }
    obj.rotation.set(a+u*5,a,u*7);
    const w=arc*(.045+.014*(i%5));
    obj.scale.set(w,w*(phase?3.5:2),w);
    obj.updateMatrix();fx.burst.setMatrixAt(i,obj.matrix);
  }
  fx.burst.instanceMatrix.needsUpdate=true;
}
function frameTemple(room,eye,target){
  const fx=room.show;
  if(fx.pan){
    const t=fx.panTime??0;
    const mix=THREE.MathUtils.smoothstep(t,.6,1.86)*(1-THREE.MathUtils.smoothstep(t,2.95,3.7));
    // Keep the camera inside the temple even on narrow displays.
    const v=fx.pivot;
    target.lerp(v.set(0,2.1,room.z-13.3),mix);
    eye.lerp(v.set(0,3.65,room.z-13.3+Math.min(15,Math.max(7,4.6/camera.aspect))),mix);
    return;
  }
  if(!fx.intro)return;
  const t=THREE.MathUtils.clamp((performance.now()-fx.intro)/3000,0,1);
  const ease=THREE.MathUtils.smoothstep(t,.43,1);
  const angle=1.02-.91*t,d=Math.max(5.9,4.05/camera.aspect);
  const z=room.z+room.enemy.body.position.z;
  const v=fx.pivot;
  target.lerp(v.set(0,1.53,z),1-ease);
  eye.lerp(v.set(Math.sin(angle)*d,1.45+t*2.8,z+Math.cos(angle)*d),1-ease);
}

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
  room.show.crystals.clear();room.show.spine=null;
  room.fadingActions.clear();
  room.model=room.mixer=room.actions=room.action=null;
}
function exitCrystalback(room){
  room.acceptAssets=false;
  const fx=room.show;
  window.removeEventListener('pointerdown',fx.skip,true);
  window.removeEventListener('keydown',fx.skip,true);
  fx.title.remove();
  fx.burst.dispose();
  progress.style.removeProperty('--boss-hp');
  progress.style.removeProperty('--boss-color');
  for(const [el,text] of room.labels)el.textContent=text;
  releaseCrystalbackAssets(room);
}
function setBeastState(room,mode,until,clip){
  if(room.show.intro&&mode!=='idle')room.show.skip();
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
    m.emissive.setHex(mode==='weak'?0xffaa32:room.phase===2?0xff3866:0x358aff);
    m.emissiveIntensity=mode==='weak'?3.3:.8;
  }
}
function crystalStatus(room){
  progress.style.setProperty('--boss-hp',room.enemy.hp*10+'%');
  progress.style.setProperty('--boss-color',room.open?'#82ffdb':room.phase===2?'#ff6999':'#67dfff');
  progress.textContent=room.open?'北门已开 · 穿过神殿出口':
    '第 8 / 10 关 · 晶背兽 · 第 '+room.phase+' 阶段 · 生命 '+room.enemy.hp+' / 10';
}
const templeWidthFactor=1.23;
const sliceHalfWidth=8*templeWidthFactor;
function enterCrystalback(restarting){
  const room=deepRoom=buildDepthRoom(8);
  room.bounds={halfWidth:7.75*templeWidthFactor,gate:-13.7,near:13.35};
  room.retry=restarting;room.slice=true;room.assets=[];room.core=new Set();room.phase=1;room.turn=0;
  room.acceptAssets=true;room.fadingActions=new Set();
  room.labels=['title','#hud h1','#foot'].map(selector=>{
    const el=document.querySelector(selector),old=el.textContent;
    el.textContent=selector==='#foot'?'V8.0 · 深渊神殿':'夜巨人 · 觉醒 V8.0';return [el,old];
  });
  scene.fog=new THREE.FogExp2(0x172442,.027);
  const actor=new THREE.Group();actor.visible=false;actor.position.z=-3.8;room.group.add(actor);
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
  buildTempleShow(room);
  function load(name,attach){
    new window.NightGiantLoader.GLTFLoader().load('stage-a/assets/'+name+'.glb',g=>{
      if(deepRoom!==room||!room.acceptAssets){freeSliceTrees([g.scene]);return;}
      room.assets.push(g.scene);attach(g);
      if(room.assets.length===2){
        tip.textContent='横移避开冲撞，或用石甲格挡。晶甲破裂时，用暗焰击中金色晶核。';
        actor.visible=true;
        const now=performance.now();
        const intro=!reduceHeroEffects.matches&&!room.show.interacted&&!room.retry;
        room.show.intro=intro?now:false;
        room.show.title.hidden=!intro;
        setBeastState(room,'idle',now+(intro?4000:1000),'Idle');
        if(intro)cue('temple-awake');
      }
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
    room.show.spine=g.scene.getObjectByName('spine')||g.scene;
    g.scene.traverse(o=>{
      if(o.material?.name==='Exposed_Core')room.core.add(o.material);
      if(o.material?.name==='Iolite crystal')room.show.crystals.add(o.material);
    });
  });
}
function strikeCrystalback(damage,now,stun,shove,feedback){
  const room=deepRoom,e=room.enemy;
  if(!e.hp||e.mode==='loading'||e.mode==='phase')return;
  const exposed=e.mode==='weak'&&!shove;
  if(feedback)combatContact(feedback,e.body.position.x,room.z+e.body.position.z,now);
  e.hp=Math.max(0,e.hp-damage*(exposed?3:1));
  if(!e.hp){
    templeCue(room,'death',now);
    setBeastState(room,'death',now+1850,'Death');
    tip.textContent='晶核熄灭 · 星光正在解开北门封印。';
  }
  else if(e.hp<=5&&room.phase===1){
    room.phase=2;room.turn=0;
    templeCue(room,'phase',now);
    setBeastState(room,'phase',now+2000,'Phase');
    tip.textContent='绯晶觉醒 · 震波会再次扩散，留意粉色余响。';
  }
  else if(exposed)templeCue(room,'break',now);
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
  const room=deepRoom;
  advanceCrystalback(dt,now);
  if(deepRoom===room)updateTempleShow(room,now);
}
function advanceCrystalback(dt,now){
  const room=deepRoom,e=room.enemy,p=e.body.position;
  // The phase and death clips must finish with the real-time combat state,
  // even when the frame delta is capped on a slow device.
  if((e.mode==='phase'||e.mode==='death')&&room.action&&!room.action.paused){
    room.action.time=Math.max(0,(now-room.show.start)/1000-dt);
  }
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
  if(room.open){
    // Keep the portcullis in step with the exit shot on slow renderers.
    room.gate.position.y=Math.min(5.25,1.6+Math.max(0,now-e.until)*.0038);
    if(room.gate.position.y>4.2&&hero.position.z-room.z< -13.1)completeLevel(8);
    return;
  }
  const x=hero.position.x-p.x,z=hero.position.z-room.z-p.z,d=Math.hypot(x,z);
  function walk(vx,vz){if(!atSliceAltar(p.x+vx,p.z+vz,1))moveNestEnemy(e,vx,vz);}
  function expose(){
    setBeastState(room,'weak',now+1900,'Stagger');
    templeCue(room,'break',now);
    cue('counter');
    tip.textContent='晶甲破裂 · 对准金色晶核释放暗焰，造成三倍伤害。';
  }
  switch(e.mode){
    case 'loading':return;
    case 'death':if(now>=e.until){room.open=true;cue('door');tip.textContent='沿金色路标穿过北门。';crystalStatus(room);}return;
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
