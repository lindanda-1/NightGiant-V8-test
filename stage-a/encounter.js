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
  fx.gateTarget=new THREE.Vector3(0,2.1,room.z-13.3);fx.gateEye=new THREE.Vector3();
  const title=fx.title=document.createElement('div');
  title.id='temple-title';title.hidden=true;
  title.innerHTML='<span>深 渊 神 殿　·　守 门 者</span><strong>晶 背 兽</strong><small>轻触跳过</small>';
  document.body.append(title);
  fx.skip=()=>{
    fx.interacted=true;
    if(!fx.intro)return;
    fx.intro=false;title.hidden=true;
    if(room.enemy.mode==='idle')room.enemy.until=battleClock.now()+1000;
  };
  const skip=fx.endButton=document.createElement('button');
  skip.id='temple-skip';skip.hidden=true;skip.textContent='跳过击败演出';
  skip.onclick=()=>{if(fx.finale)fx.elapsed=4600;};
  document.body.append(skip);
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
  if(kind==='death'){
    resetInput();
    fx.elapsed=0;fx.lastFrame=now;fx.finale=true;
    fx.pan=!reduceHeroEffects.matches;
    fx.endButton.hidden=true;
    fx.title.innerHTML='<span>深 渊 神 殿</span><strong>晶背兽已败</strong>';
    fx.title.hidden=false;
    aimMarker.visible=false;
  }
  fx.burst.material.color.setHex(kind==='death'?0xffd997:kind==='phase'?0xff488e:0xffb329);
  fx.burst.material.emissive.copy(fx.burst.material.color);
  cue('temple-'+kind);
}
function updateTempleShow(room,now){
  const fx=room.show,e=room.enemy,p=e.body.position;
  const reduced=reduceHeroEffects.matches;
  const t=Math.max(0,(now-fx.start)*.001);
  if(fx.finale){
    fx.endButton.hidden=t<.65;
    if(t>=4.6){
      // Rejoin the gameplay clock without rewinding a skipped death or gate.
      fx.start=fx.lastFrame-4600;
      e.until=fx.lastFrame-1950;
      room.gate.position.y=5.25;
      fx.finale=false;fx.pan=false;
      fx.title.hidden=fx.endButton.hidden=true;
      resetInput();
    }
    if(reduced)fx.pan=false;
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
  e.body.visible=!dead||t<2.15;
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
  const duration=dead?2.65:phase?2:.78;
  fx.burst.visible=Boolean(fx.event&&!reduced&&t<duration);
  if(!fx.burst.visible)return;
  const obj=fx.pose;
  for(let i=0;i<fx.burst.count;i++){
    const a=i*2.39996,delay=(i%9)*.027;
    const u=THREE.MathUtils.clamp((t/duration-delay)/(1-delay),0,1);
    const arc=Math.sin(Math.PI*u),r=(1.3+i%6*.29);
    if(dead){
      const v=THREE.MathUtils.smoothstep(u,.38,1);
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
    const p=room.enemy.body.position;
    const focus=THREE.MathUtils.smoothstep(t,0,.42)*(1-THREE.MathUtils.smoothstep(t,3.85,4.6));
    const gate=THREE.MathUtils.smoothstep(t,1.55,2.76);
    const v=fx.pivot;
    target.lerp(v.set(p.x,1.22,room.z+p.z).lerp(fx.gateTarget,gate),focus);
    const a=room.enemy.body.rotation.y+.78;
    const d=Math.max(6.7,4.1/camera.aspect);
    v.set(p.x+Math.sin(a)*d,4.7,room.z+p.z+Math.cos(a)*d);
    // Use an elevated view near a wall instead of looking through masonry.
    if(Math.abs(v.x)>sliceHalfWidth-.5||Math.abs(v.z-room.z)>13){
      v.set(p.x*.52,Math.max(8,d),room.z+p.z*.55);
    }
    v.lerp(fx.gateEye.set(0,3.65,room.z-13.3+Math.min(15,Math.max(7,4.6/camera.aspect))),gate);
    eye.lerp(v,focus);
    return;
  }
  if(!fx.intro)return;
  const t=THREE.MathUtils.clamp((battleClock.now()-fx.intro)/3000,0,1);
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
  fx.title.remove();fx.endButton.remove();
  fx.burst.dispose();
  progress.style.removeProperty('--boss-hp');
  progress.style.removeProperty('--boss-step');
  progress.style.removeProperty('--boss-color');
  for(const [el,text] of room.labels)el.textContent=text;
  releaseCrystalbackAssets(room);
}
function setBeastState(room,mode,until,clip){
  if(room.show.intro&&mode!=='idle')room.show.skip();
  if(room.spell&&mode!=='erupt'){
    room.spell.group.visible=false;room.spell=null;
  }
  const enemy=room.enemy;enemy.mode=mode;enemy.until=until;
  if(mode!=='attack')room.pendingEcho=false;
  if(mode!=='erupt'&&mode!=='cast')room.followSpell=null;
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
  progress.style.setProperty('--boss-step',100/room.enemy.maxHp+'%');
  progress.style.setProperty('--boss-hp',(100*room.enemy.hp/room.enemy.maxHp)+'%');
  progress.style.setProperty('--boss-color',room.open?'#82ffdb':room.phase===2?'#ff6999':'#67dfff');
  progress.textContent=room.open?'北门已开 · 穿过神殿出口':
    '第 8 / 10 关 · 晶背兽 · '+(room.enemy.eclipse?'逆月':('第 '+room.phase+' 阶段'))+' · 生命 '+room.enemy.hp+' / '+room.enemy.maxHp;
}
const templeWidthFactor=1.23;
const sliceHalfWidth=8*templeWidthFactor;
function enterCrystalback(restarting){
  const room=deepRoom=buildDepthRoom(8);
  room.bounds={halfWidth:7.75*templeWidthFactor,gate:-13.7,near:13.35};
  room.retry=restarting;room.slice=true;room.assets=[];room.core=new Set();room.phase=1;room.turn=0;
  room.hunt=crystalHunt(room);
  room.acceptAssets=true;room.fadingActions=new Set();
  room.labels=['title','#hud h1','#foot'].map(selector=>{
    const el=document.querySelector(selector),old=el.textContent;
    el.textContent=selector==='#foot'?editionLabel:selector==='title'?old:'08   深渊神殿';return [el,old];
  });
  scene.fog=new THREE.FogExp2(0x172442,.027);
  const actor=new THREE.Group();actor.visible=false;actor.position.z=-3.8;room.group.add(actor);
  const maxHp=expedition.moon?16:13;
  room.enemy={body:actor,hp:maxHp,maxHp,retaliations:0,mode:'loading'};room.grace=battleClock.now()+1400;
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
  buildTempleShow(room);buildTempleSpells(room);
  room.mirrors=templeMirrors(room);
  function load(name,attach){
    new window.NightGiantLoader.GLTFLoader().load('stage-a/assets/'+name+'.glb',g=>{
      if(deepRoom!==room||!room.acceptAssets){freeSliceTrees([g.scene]);return;}
      room.assets.push(g.scene);attach(g);
      if(room.assets.length===2){
        tip.textContent='横移避开冲撞，或用石甲格挡。晶甲破裂时，用暗焰击中金色晶核。';
        actor.visible=true;
        const now=battleClock.now();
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
    g.scene.traverse(o=>{
      if(!o.isMesh)return;
      o.receiveShadow=true;
      if(o.material?.metalness>.12)radiance?.polish(o.material);
    });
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
      if(o.isMesh)o.castShadow=true;
      if(o.material?.name==='Exposed_Core')room.core.add(o.material);
      if(o.material?.name==='Iolite crystal'){
        room.show.crystals.add(o.material);
        radiance?.polish(o.material,true);
      }
    });
  });
}
// The same local coordinates drive the floor telegraph and the damage check.
const templePatterns=[['charge','cross','charge','prison'],['pulse','cross','prison','charge']];
const templeReach={pulse:3.65,charge:5.45,cross:9,prison:7.4};
const templeSpellSize={crossWidth:1.35,crossReach:9,inner:3.15,outer:9.4};
function buildTempleSpells(room){
  const {crossWidth:w,crossReach:r,inner,outer}=templeSpellSize;
  const spells=room.spells={};
  for(const kind of ['cross','prison']){
    const cross=kind==='cross',color=cross?0xf550f5:0x36cfff;
    const group=new THREE.Group(),spikes=new THREE.Group();
    room.group.add(group);group.add(spikes);
    group.visible=false;
    const fill=depthMaterial(room,new THREE.MeshBasicMaterial({
      color,transparent:true,opacity:.33,depthWrite:false,side:THREE.DoubleSide
    }));
    const glow=depthMaterial(room,new THREE.MeshBasicMaterial({color:cross?0xffc0fa:0xc1ffff}));
    const stone=depthMaterial(room,new THREE.MeshStandardMaterial({
      color,emissive:color,emissiveIntensity:.42,flatShading:true,roughness:.25,metalness:.33
    }));
    const disk=(a,b,material)=>{
      const circle=new THREE.Mesh(new THREE.RingGeometry(a,b,72),material);
      circle.rotation.x=-Math.PI/2;circle.position.y=.025;group.add(circle);
    };
    const spike=(x,z,h)=>{
      const shape=new THREE.Mesh(new THREE.OctahedronGeometry(1),stone);
      shape.scale.set(.42,h,.42);shape.position.set(x,0,z);spikes.add(shape);
      const tip=new THREE.Mesh(new THREE.OctahedronGeometry(.14),glow);
      tip.position.set(x,h*.91,z);tip.scale.y=2.3;spikes.add(tip);
    };
    if(cross){
      for(const sign of [-1,1]){
        depthBox(group,w*2,.016,r-w,0,0,sign*(r+w)/2,fill);
        depthBox(group,2*r,.03,.07,0,.028,sign*w,glow);
        depthBox(group,.07,.03,2*r,sign*w,.028,0,glow);
      }
      depthBox(group,2*r,.016,w*2,0,0,0,fill);
      for(let i=-8;i<=8;i++){
        spike(i,0,i%2?2.4:3.5);
        if(i)spike(0,i,i%2?2.4:3.5);
      }
    }else{
      disk(inner,outer,fill);disk(inner,inner+.11,glow);disk(outer-.09,outer,glow);
      for(let i=0;i<48;i++){
        const a=i*Math.PI/24;
        for(const radius of [inner+.47,outer-.5])
          spike(Math.cos(a)*radius,Math.sin(a)*radius,i%2?1.8:2.9);
      }
    }
    mergeByMaterial(spikes,false,false);mergeByMaterial(group,false,false);
    const timer=new THREE.Mesh(new THREE.RingGeometry(.97,1,48),glow);
    timer.position.y=.065;timer.rotation.x=-Math.PI/2;group.add(timer);
    spells[kind]={group,spikes,fill,timer};
  }
}
function castTempleSpell(room,kind,now){
  const e=room.enemy,p=e.body.position,s=room.spells[kind],cross=kind==='cross';
  const duration=(cross?1360:1560)-(room.phase===2?180:0);
  setBeastState(room,'cast',now+duration,'Windup');
  room.spell=s;s.kind=kind;s.duration=duration;
  s.group.position.set(cross?hero.position.x:p.x,.095,cross?hero.position.z-room.z:p.z);
  s.group.rotation.y=cross&&room.phase===2?Math.PI/4:0;
  s.group.visible=s.timer.visible=true;s.spikes.visible=false;
  s.fill.opacity=.28;
  s.timer.scale.setScalar(cross?2.5:templeSpellSize.outer);
  tip.textContent=cross?'裂晶十字 · 避开两道紫色光带！':'冰棘囚笼 · 冲进内圈，或撤出蓝色环带！';
  cue('warn-'+kind);
}
function updateTempleSpell(room,now){
  const e=room.enemy,s=room.spell;
  const {crossWidth:w,crossReach:r,inner,outer}=templeSpellSize;
  const cross=s.kind==='cross';
  if(e.mode==='cast'){
    const left=THREE.MathUtils.clamp((e.until-now)/s.duration,0,1);
    s.timer.scale.setScalar(cross?2.5*left:inner+(outer-inner)*left);
    s.fill.opacity=.28+.22*(1-left);
    if(left>0)return;
    setBeastState(room,'erupt',now+540,'Attack');
    s.timer.visible=false;s.spikes.visible=true;
    const dx=hero.position.x-s.group.position.x,dz=hero.position.z-room.z-s.group.position.z;
    const a=s.group.rotation.y;
    const x=Math.abs(dx*Math.cos(a)-dz*Math.sin(a)),z=Math.abs(dx*Math.sin(a)+dz*Math.cos(a));
    const d=Math.hypot(dx,dz);
    const hit=cross?Math.min(x,z)<=w&&Math.max(x,z)<=r:d>=inner&&d<=outer;
    if(hit)nestAttack(now,false);
    impact?.emit('storm',s.group.position.x,room.z+s.group.position.z,now,780,0xb694ff,4);
    impact?.crash(s.group.position.x,room.z+s.group.position.z,now,0x57eaff);
    cue(cross?'crystal':'impact');
  }
  const u=THREE.MathUtils.clamp(1-(e.until-now)/540,0,1);
  s.spikes.scale.y=reduceHeroEffects.matches ? .7 : Math.max(.12,Math.sin(Math.PI*Math.sqrt(u)));
  s.fill.opacity=.46*(1-u);
}

function strikeCrystalback(damage,now,stun,shove,feedback){
  const room=deepRoom,e=room.enemy;
  if(!e.hp||e.mode==='loading'||e.mode==='phase'||room.mirrors.active)return;
  if(shove||feedback==='slam'){
    if(duel?.resistSlam(e,now))return;
    duel?.control(e,now,2000);
    // The third skill is control-only in the temple, including on a weak core.
    if(feedback)combatContact(feedback,e.body.position.x,room.z+e.body.position.z,now);
    if(e.mode!=='weak'){
      setBeastState(room,'stagger',now+1000,'Stagger');
      tip.textContent='震地打断 · 等待金色晶核暴露，再用暗焰！';
    }
    return;
  }
  if(duel?.protectedSide(e)&&duel.current.type!==0){toast('晶爪抵挡暗焰 · 侧闪或绕后');return;}
  const exposed=e.mode==='weak';
  if(room.phase===2&&!exposed){
    combatContact('ward',e.body.position.x,room.z+e.body.position.z,now);
    toast('绯晶甲挡住了攻击 · 震地打断，等金色晶核亮起再打！');
    return;
  }
  duel?.cancel(e);
  if(feedback)combatContact(feedback,e.body.position.x,room.z+e.body.position.z,now);
  if(damage)awakening.hit(now,exposed?28:16);
  e.hp=Math.max(0,e.hp-damage*(exposed?3:1));
  if(soundscape&&damage&&e.hp)cue('bossHit');
  if(!e.hp){
    room.seal=null;
    impact?.down(e,now);
    room.hunt.reset();
    battleClock.slow(920,.42);
    templeCue(room,'death',now);
    setBeastState(room,'death',now+2650,'Death');
    tip.textContent='晶核熄灭 · 星光正在解开北门封印。';
  }
  else if(e.hp<=e.maxHp-6&&room.phase===1){
    room.phase=2;room.turn=0;room.recall=e.body.position.clone();
    templeCue(room,'phase',now);
    setBeastState(room,'phase',now+2000,'Phase');
    tip.textContent='绯晶甲共鸣 · 准备进入青环接住镜光！';
  }
  else if(exposed){
    templeCue(room,'break',now);
    if(room.phase===2){
      // Alternate a player-locked cross with a boss-centred prison.
      if(edition>=96&&expedition.moon&&e.hp<=4&&!e.eclipse){
        e.eclipse=true;cue('temple-phase');toast('隐藏阶段 · 逆月双咒');
      }
      const cross=e.retaliations++%2===0;
      castTempleSpell(room,cross?'cross':'prison',now);
      tip.textContent=cross?'绯晶反击 · 直线跑出斜十字，或震地打断！':
        '绯晶反击 · 冲入兽脚下的安全圈，或撤出冰环！';
      if(e.eclipse){
        room.followSpell=cross?'prison':'cross';
        tip.textContent='逆月 · '+(cross?'先避十字，再进内圈':'先进内圈，再避十字')+'。震地可中断连咒！';
      }
    }
  }
  else if(!['weak','warn','echo','attack','cast','erupt'].includes(e.mode))setBeastState(room,'hit',now+340,'Hit');
  crystalStatus(room);
}
function atSliceAltar(x,z,r){return Math.abs(Math.abs(x)-4.9*templeWidthFactor)<1.25*templeWidthFactor+r&&Math.abs(z+12.69)<.825+r;}
function crystalAttackEffect(room,now,radius=4.05){
  const p=room.enemy.body.position;
  monsterRelease(room.pulse,p.x,room.z+p.z,room.enemy.body.rotation.y,now,radius);
}
function updateCrystalback(dt,now){
  const room=deepRoom;
  const fx=room.show;
  if(fx.finale){
    // A suspended tab or a missed frame must not swallow the whole finale.
    fx.elapsed+=Math.min(100,Math.max(0,now-fx.lastFrame));
    fx.lastFrame=now;
    now=fx.start+fx.elapsed;
  }
  if(edition>=99)impact.lordTick(room,now);
  impact?.tick(now);
  if(!room.mirrors.active&&!finished)room.hunt.update(dt,now);
  if(finished)return;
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
    const winding=e.mode==='warn'||e.mode==='echo'||e.mode==='cast';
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
  if(duel&&!room.show.intro&&!room.mirrors.active&&['idle','move','hit'].includes(e.mode)&&
      duel.engage(e,now,'temple',room.phase===2?2:1))return;
  switch(e.mode){
    case 'loading':return;
    case 'cast':case 'erupt':
      updateTempleSpell(room,now);
      if(e.mode==='erupt'&&now>=e.until){
        if(room.followSpell){
          const next=room.followSpell;
          room.followSpell=null;
          castTempleSpell(room,next,now);
        }else expose();
      }
      return;
    case 'death':if(now>=e.until){room.open=true;cue('door');tip.textContent='沿金色路标穿过北门。';crystalStatus(room);}return;
    case 'warn':
      paintDepthWarning(room,room.pulse?'pulse':'charge',now);
      if(now<e.until)return;
      setBeastState(room,'attack',now+(room.pulse?450:650),'Attack');
      crystalAttackEffect(room,now);
      if(room.pulse){
        if(!impact&&d<4.05&&hero.position.y<shockwaveHeight)nestAttack(now,false);
        room.pendingEcho=!finished&&room.phase===2;
      }
      return;
    case 'echo':
      paintDepthWarning(room,'echo',now);
      if(now<e.until)return;
      setBeastState(room,'attack',now+430,'Attack');
      crystalAttackEffect(room,now,5.15);
      if(!impact&&d<5.15&&hero.position.y<shockwaveHeight)nestAttack(now,false);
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
    case 'phase':{
      // Draw the beast north, leaving both mirrors and the lane between them clear.
      const travel=THREE.MathUtils.smoothstep(now,room.show.start,e.until);
      p.copy(room.recall).multiplyScalar(1-travel);p.z-=4.6*travel;
      if(now>=e.until)room.mirrors.begin(now);
      return;
    }
    case 'mirror':room.mirrors.update(now);return;
    case 'weak':case 'hit':case 'idle':
      if(now<e.until)return;
      if(e.mode==='weak')tip.textContent='晶核已收起 · 留意下一次蓄力';
      setBeastState(room,'move',now+580,'Move');break;
  }
  if(d>.001)e.body.rotation.y=Math.atan2(x,z);
  const series=room.phase===2&&room.turn>=4?['prison','charge','pulse','cross']:templePatterns[room.phase-1];
  const move=series[room.turn%series.length];
  room.pulse=move==='pulse';
  if(d>templeReach[move]){const pace=room.phase===2?2.62:2.04;walk(x/d*pace*dt,z/d*pace*dt);return;}
  if(now<e.until)return;
  room.turn++;e.contact=false;e.vx=x/(d||1);e.vz=z/(d||1);
  if(move==='cross'||move==='prison'){castTempleSpell(room,move,now);return;}
  room.line.rotation.y=e.body.rotation.y;room.line.position.set(p.x+3.5*e.vx,.074,p.z+3.5*e.vz);
  room.ring.position.set(p.x,.074,p.z);
  tip.textContent=room.pulse?'震波蓄力 · 跳过贴地震波、退出橙环或震地打断':'冲撞蓄力 · 横移后反击，或用石甲挡停冲撞';
  setBeastState(room,'warn',now+(room.pulse?1250:970),'Windup');
  paintDepthWarning(room,room.pulse?'pulse':'charge',now);
  cue(room.pulse?'warn-pulse':'warn-charge');
}

// The mirrors belong to this visit. The scene, shield window and reflected
// ray all use the same local target and the same paused combat clock.
function templeMirrors(room){
  const e=room.enemy,b=e.body.position;
  const root=new THREE.Group();room.group.add(root);root.visible=false;
  const ink=(color,opacity=1)=>depthMaterial(room,new THREE.MeshBasicMaterial({
    color,toneMapped:false,transparent:opacity<1,opacity,depthWrite:opacity===1,side:THREE.DoubleSide
  }));
  const aqua=ink(0x55fff9),honey=ink(0xffcf74),white=ink(0xfff4d6),red=ink(0xff365f);
  const glass=ink(0x39d9ff,.22),hot=ink(0xff5965,.24),shine=ink(0x97ffff,.46);
  const brass=depthMaterial(room,new THREE.MeshStandardMaterial({
    color:0xbd7f3c,metalness:.64,roughness:.26,emissive:0x4c230e
  }));
  function mesh(parent,geo,mat,x=0,y=0,z=0){
    const m=new THREE.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);return m;
  }
  function band(parent,r,width,mat,y){
    const o=mesh(parent,new THREE.RingGeometry(r-width,r,64),mat,0,y);
    o.rotation.x=-Math.PI/2;return o;
  }
  function halo(parent,size,color){
    const sprite=new THREE.Sprite(depthMaterial(room,new THREE.SpriteMaterial({
      map:beamGlow,color,opacity:.82,depthWrite:false,blending:THREE.AdditiveBlending
    })));
    parent.add(sprite);sprite.scale.setScalar(size);
    return sprite;
  }
  const radius=2.12;
  function mirror(side){
    const g=new THREE.Group(),dial=new THREE.Group(),base=new THREE.Group();
    g.position.set(5.6*side,0,side*1.8+2);root.add(g);g.add(base,dial);
    band(base,2.4,.22,brass,.083);
    band(base,1.65,.035,honey,.09);
    for(let i=0;i<24;i++){
      const a=i*Math.PI/12;
      depthBox(base,.084,.055,i%3?.23:.61,2.39*Math.sin(a),.105,2.39*Math.cos(a),i%3?brass:white).rotation.y=a;
    }
    // A vertical, sun-shaped lens stands behind each reflecting pool.
    dial.position.set(0,1.78,-2.32);
    dial.rotation.y=-side*.33;
    for(const r of [1.12,1.34])mesh(dial,new THREE.TorusGeometry(r,.074,6,48),brass);
    mesh(dial,new THREE.CircleGeometry(1.07,48),glass);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      const prism=mesh(dial,new THREE.OctahedronGeometry(.18),honey,1.3*Math.sin(a),1.3*Math.cos(a),0);
      prism.scale.y=i%3?1.7:3;prism.rotation.z=-a;
    }
    mergeByMaterial(dial,false,false);mergeByMaterial(base,false,false);
    const lens=mesh(g,new THREE.OctahedronGeometry(.46),aqua,0,1.78,-2.32);
    lens.scale.y=1.75;
    const aura=halo(g,5,0x48edff);aura.position.copy(lens.position);
    const rim=band(g,radius,.11,aqua,.116);
    const pool=mesh(g,new THREE.CircleGeometry(radius,48),glass,0,.08);
    pool.rotation.x=-Math.PI/2;
    return {g,lens,rim,pool,aura};
  }
  const mirrors=[mirror(-1),mirror(1)];
  const marker=new THREE.Group();root.add(marker);
  for(const side of [-1,1])for(const dz of [0,.7])
    depthBox(marker,.24,.08,1,side*.29,0,dz,dz?white:aqua).rotation.y=side*.71;
  mergeByMaterial(marker,false,false);
  const bolt=mesh(root,new THREE.OctahedronGeometry(.43),white);
  const shell=mesh(bolt,new THREE.OctahedronGeometry(.67),hot);
  const flare=halo(bolt,4,0xff345a);
  const ray=depthBox(root,1,1,1,0,0,0,shine);
  const ripple=band(root,1,.075,white,.17);
  const sweep=new THREE.Group();root.add(sweep);
  depthBox(sweep,19.3,.25,.19,0,.25,0,red);
  depthBox(sweep,19.3,.05,.92,0,.13,0,hot);
  for(let i=-8;i<=8;i+=2){
    const shard=mesh(sweep,new THREE.OctahedronGeometry(.17),white,i,.28);
    shard.scale.x=2;
  }
  mergeByMaterial(sweep,false,false);
  const from=new THREE.Vector3(),to=new THREE.Vector3();
  let count=0,state='',start=0,waveAt=0,passed=false;
  const distance=()=>Math.hypot(hero.position.x-mirrors[count].g.position.x,
    hero.position.z-room.z-mirrors[count].g.position.z);
  function enter(next,now){
    state=next;start=now;
    ray.visible=bolt.visible=ripple.visible=marker.visible=false;
    if(next==='aim'){cue('warn-charge');setBeastState(room,'mirror',Infinity,'Windup');}
    if(next==='hold'){cue('counter');toast('接住了！在金环里用暗焰反射');}
    if(next==='back'){cue('crystal');setBeastState(room,'mirror',Infinity,'Hit');}
  }
  function begin(now){
    root.visible=true;sweep.visible=false;
    room.hunt.reset();
    setBeastState(room,'mirror',Infinity,'Idle');
    enter('find',now);
    tip.textContent='双镜锁住了晶核 · 跟随青色箭头';
  }
  function release(now){
    if(state!=='hold'||now-start>=4200||distance()>radius||!grounded){
      toast(state==='hold'?'回到金环内释放暗焰':'站进青环，用石甲接住光球');return;
    }
    hero.rotation.y=Math.atan2(hero.position.x-b.x,hero.position.z-room.z-b.z);
    flameEffect(now);enter('back',now);
  }
  function update(now){
    const active=mirrors[count],target=active.g.position,p=hero.position;
    const t=now-start,inside=grounded&&distance()<=radius;
    const reduced=reduceHeroEffects.matches;
    const color=state==='hold'||state==='back'?honey:aqua;
    for(const [i,item] of mirrors.entries()){
      item.lens.material=item.rim.material=i<count?honey:i===count?color:brass;
      item.pool.visible=item.aura.visible=i===count;
      if(!reduced)item.lens.rotation.y=now*.0017;
    }
    active.aura.material.color.copy(color.color);
    const label='双镜反击 · '+count+' / 2　晶背兽 '+e.hp+' / '+e.maxHp;
    if(progress.textContent!==label)progress.textContent=label;
    e.body.rotation.y=Math.atan2(target.x-b.x,target.z-b.z);
    const angle=Math.atan2(target.x-p.x,target.z+room.z-p.z);
    marker.visible=!inside&&state!=='back';
    marker.rotation.y=angle+Math.PI;
    marker.position.set(p.x+Math.sin(angle)*2.25,.42,p.z-room.z+Math.cos(angle)*2.25);
    // The reflected blast crosses the floor once between the two mirrors.
    if(waveAt){
      const age=now-waveAt,z=Math.max(-3.5,-3.5+age*.0046);
      sweep.position.z=z;sweep.visible=z<13.8;
      sweep.scale.y=age<0?.28:1;
      if(age>=0&&!passed&&p.z-room.z<=z+.32){
        passed=true;
        if(p.z-room.z>=-4&&p.y<shockwaveHeight)nestAttack(now,false);
        if(finished)return;
      }
      if(!sweep.visible)waveAt=0;
    }
    if(state==='find'){
      tip.textContent=waveAt&&!passed?'跳过红线，去第二座青环！':'进入青环 · 石甲接光，暗焰反击';
      if(inside&&now>=cd.shield-1200)enter('aim',now);
      else if(inside)tip.textContent='等石甲冷却 · 保持在青环中';
      return;
    }
    from.set(b.x,2.02,b.z);to.set(target.x,1.24,target.z);
    ray.visible=true;ray.position.lerpVectors(from,to,.5);
    ray.lookAt(to.x,to.y,to.z+room.z);
    const width=state==='back'?.23:.062;
    ray.scale.set(width,width,from.distanceTo(to));
    ray.material=shell.material=state==='aim'?hot:shine;
    flare.material.color.setHex(state==='aim'?0xff345a:0xffcf74);
    if(state==='aim'){
      const u=Math.min(1,t/2550);
      ripple.position.set(target.x,.17,target.z);ripple.visible=true;
      ripple.scale.setScalar(radius*(1-u)+.01);
      bolt.visible=true;bolt.position.lerpVectors(from,to,u*u);
      tip.textContent='青环中开启石甲接光 · '+Math.max(0,2.55-t/1000).toFixed(1)+' 秒';
      if(u<1)return;
      if(inside&&nestAttack(now,false)){enter('hold',now);return;}
      if(!finished){
        enter('find',now);toast('光球散了 · 再进青环用石甲接光');
      }
    }else if(state==='hold'){
      bolt.visible=true;bolt.position.copy(to);bolt.position.y=3.35;
      tip.textContent='在金环里释放暗焰！剩 '+Math.max(0,4.2-t/1000).toFixed(1)+' 秒';
      if(t>=4200){enter('find',now);toast('镜光散去 · 再接一次');}
    }else{
      tip.textContent='镜光逆转 · 绯晶甲正在碎裂';
      bolt.visible=true;bolt.position.lerpVectors(to,from,Math.min(1,t/720));
      if(t<720)return;
      shatter(b.x,room.z+b.z,now,0xffdb83);cue('shatter');
      if(++count===2){
        state='';root.visible=false;
        heroHp=Math.min(hpMax,heroHp+1);refreshHealth();
        setBeastState(room,'weak',now+3250,'Stagger');
        templeCue(room,'break',now);crystalStatus(room);
        tip.textContent='双镜已破 · 靠近金核反击！';return;
      }
      waveAt=now+1000;passed=false;
      enter('find',now);cue('warn-pulse');
    }
  }
  return {begin,release,update,root,get active(){return !!state;},get state(){return state;},
    get count(){return count;},get target(){return mirrors[count]?.g.position;}};
}
