'use strict';
async function startLab(){
  const $=id=>document.getElementById(id);
  const params=new URLSearchParams(location.search);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const {sin,cos,PI,hypot}=Math, clamp=THREE.MathUtils.clamp;
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
  const canvas=renderer.domElement;
  $('stage').append(canvas);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,1,.06,65);
  const temple=buildTemple(scene);
  const sky=new THREE.HemisphereLight(0xffffff,0x7f6971);
  function lamp(x,y,z){
    const l=new THREE.DirectionalLight();
    l.position.set(x,y,z);scene.add(l);return l;
  }
  const key=lamp(-4,6,4),rim=lamp(3,4,-4),fill=lamp(4,1,3);
  scene.add(sky);
  function light(){
    const [bg,ambient,power,edge,tint]=[
      [0x091322,0xa1c8ff,2.25,0x61cfff,0xffdbad],
      [0x374355,0xf6f7ff,2,0xfff3cc,0xffffff],
      [0x0a0b1c,0x8d86cb,1.36,0xe997ff,0x83cfff]
    ][$('light').selectedIndex];
    scene.background=new THREE.Color(bg);scene.fog=new THREE.FogExp2(bg,.044);
    sky.color.set(ambient);sky.intensity=1.07;
    key.color.set(tint);key.intensity=power;
    rim.color.set(edge);rim.intensity=3.25;
    fill.color.set(0x99caff);fill.intensity=.8;
  }
  $('light').onchange=light;light();
  const loader=new window.NightGiantLoader.GLTFLoader();
  const bytes=Uint8Array.from(atob(window.nightGiantModel),c=>c.charCodeAt(0));
  delete window.nightGiantModel;
  // Reproduce V9.7's paint in the neutral, unhurt state, using the same lights.
  const inkClock={value:0};
  const uniforms={form:{value:0},wounds:{value:0},hurt:{value:0},extinct:{value:0},surge:{value:0}};
  function finish(material,legacy,plain){
    const finishCode=legacy?`
          const float heroPulse=1.,nightDanger=0.,nightSurge=0.;
          vec3 paint = max(diffuseColor.rgb, vec3(0.0));
          float blue = smoothstep(0.075, 0.27, paint.b - paint.r) *
                       smoothstep(0.12, 0.33, paint.b) *
                       smoothstep(0.025, 0.16, paint.g - paint.r);
          float red = smoothstep(0.19, 0.54, paint.r - max(paint.g, paint.b));
          float ivory = smoothstep(0.03, 0.23, paint.r - paint.b) *
                        smoothstep(0.13, 0.40, paint.g) * (1.0 - red);
          vec3 luma = vec3(dot(paint, vec3(0.2126, 0.7152, 0.0722)));
          vec3 grade = max(mix(luma, paint, 1.20), vec3(0.002));
          grade = pow(grade, vec3(1.22)) * vec3(0.89, 0.94, 1.13);
          grade = mix(grade, paint * vec3(1.09, 0.89, 0.70), ivory * 0.74);
          float grain = sin(dot(restStone,vec3(89.,53.,113.))) * sin(dot(restStone,vec3(47.,83.,37.)));
          float vein = smoothstep(.91,.99,cos(36.*restStone.y+7.*sin(9.*restStone.x)+5.*sin(12.*restStone.z)));
          grade *= (1.+.08*grain-.12*vein);
          float falloff = 0.83 + 0.24 * max(normal.y, 0.0);
          outgoingLight = grade * falloff + outgoingLight * 0.13;
          outgoingLight = mix(outgoingLight, vec3(.014,.34,1.18)*heroPulse,blue*.87);
          float edge=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
          float arc=pow(.5+.5*cos(restStone.y*12.-nightTime*5.),5.);
          float eye=.5+.5*sin(nightTime*(3.+4.*nightDanger));
          outgoingLight+=vec3(.065,.31,.85)*(blue*(arc*.49+nightSurge*1.3)+edge*(.26+nightSurge*.7));
          outgoingLight=mix(outgoingLight,vec3(1.+eye,.018+.07*eye,.009),red*.94);
          outgoingLight+=edge*nightDanger*vec3(.42,.032,.011)*eye;

          vec3 steel=reflect(-normalize(vViewPosition),normal);
          float sheen=pow(max(0.,dot(steel,normalize(vec3(-.5,.64,.9)))),18.);
          outgoingLight+=vec3(.34,.46,.64)*sheen*(.48+.52*grain)+
            edge*(.21+.26*ivory)*vec3(.44,.56,.86)+vec3(.4,.013,.0)*red*eye;

`:`
      vec3 p=restStone;
      float d=length(p-vec3(0.,1.50,.72));
      float e=length(p-vec3(0.,2.33,.608));
      float beat=.78+.22*cos(nightTime*3.14);
      float current=pow(.5+.5*cos(d*15.-nightTime*4.),4.);
      float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      outgoingLight+=rim*vec3(.052,.102,.165);
      outgoingLight+=vec3(.005,.52,1.)*exp(-8.8*d)*beat;
      outgoingLight+=vec3(1.,.07,.01)*exp(-12.*e)*1.3;
      if(totalEmissiveRadiance.b>.4){
        outgoingLight*=.46+current*.64;
        outgoingLight+=vec3(.84,.87,1.)*exp(-12.*d);
      }
      if(e<.145){
        float iris=length(vec2(p.x*2.1,p.y-2.33));
        outgoingLight+=vec3(1.,.81,.31)*exp(-21.*iris)*3.;
      }
      float crack=1.-smoothstep(.018,.055,abs(sin(9.*p.x+6.*p.y+3.*sin(p.y*14.+2.*sin(19.*p.z)))));
      float fault=crack*smoothstep(.08,.55,abs(p.x))*smoothstep(.3,1.4,p.y);
      outgoingLight=mix(outgoingLight,vec3(.035,.008,.02),fault*wounds*.84);
      outgoingLight+=fault*max(wounds-.5,0.)*vec3(1.7,.21,.014)*beat;
      if(totalEmissiveRadiance.b>.4){
        vec3 rune=mix(vec3(1.,.42,.025),vec3(.63,.09,1.6),smoothstep(.22,.41,d)*(.5+.5*cos(p.y*8.)));
        outgoingLight=mix(outgoingLight,rune*(1.14+current+.72*beat)+vec3(1.8,.92,.1)*exp(-d*14.),form);
        outgoingLight+=surge*vec3(.76,.18,1.25);
      }
      outgoingLight+=form*rim*vec3(.45,.17,.45);
      outgoingLight+=surge*vec3(.54,.06,.81)*exp(-5.*d);
      outgoingLight=mix(outgoingLight,vec3(1.,.065,.02),hurt);
      outgoingLight*=1.-extinct*.89;
    `;
    material.customProgramCacheKey=()=>legacy?'v97':'rebirth';
    material.onBeforeCompile=shader=>{
      shader.uniforms.nightTime=inkClock;Object.assign(shader.uniforms,uniforms);
      if(plain)shader.uniforms.form={value:0};
      shader.vertexShader='varying vec3 restStone;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nrestStone=position;');
      const patch='#include <opaque_fragment>';
      shader.fragmentShader='uniform float nightTime,form,wounds,hurt,extinct,surge; varying vec3 restStone;\n'+
        shader.fragmentShader.replace(patch,finishCode+patch);
    };
  }
  // Build a small rigid sole support set once. The legacy clips were authored for
  // rounder feet. Correct only the display root of the new model, never the actor.
  function soleSupport(root){
    const feet=new Map(),v=new THREE.Vector3();
    root.traverse(o=>{
      if(!o.isSkinnedMesh)return;
      const {position,skinIndex}=o.geometry.attributes;
      for(let i=0;i<position.count;i++){
        const id=skinIndex.getX(i),bone=o.skeleton.bones[id];
        if(!bone.name.startsWith('foot'))continue;
        if(!feet.has(bone))feet.set(bone,[]);
        v.fromBufferAttribute(position,i).applyMatrix4(o.bindMatrix).applyMatrix4(o.skeleton.boneInverses[id]);
        feet.get(bone).push(v.x,v.y,v.z);
      }
    });
    return base=>{
      let low=base+.014;
      for(const [bone,points] of feet){
        bone.updateWorldMatrix(true,false);
        const m=bone.matrixWorld.elements;
        for(let i=0;i<points.length;i+=3)
          low=Math.min(low,m[13]+m[1]*points[i]+m[5]*points[i+1]+m[9]*points[i+2]);
      }
      root.position.y+=base+.014-low;
    };
  }
  function actor(gltf,legacy,plain=false){
    const root=gltf.scene,mixer=new THREE.AnimationMixer(root);
    const clips=new Map(gltf.animations.map(c=>[c.name,c]));
    let tris=0,pulse;
    root.traverse(o=>{
      if(!o.isSkinnedMesh)return;
      o.frustumCulled=false;
      tris+=(o.geometry.index||o.geometry.attributes.position).count/3;
      finish(o.material,legacy,plain);
      if(legacy){
        o.material.color.set(0xffffff);o.material.roughness=.92;
        o.material.emissive.set(0);
      }else if(o.material.name.startsWith('Aether'))pulse=o.material;
    });
    scene.add(root);
    return {root,mixer,clips,tris,pulse,shade:temple.shade(),plant:legacy?null:soleSupport(root)};
  }
  const [armour,modern,original]=await Promise.all([
    loader.loadAsync('../assets/v9.8/characters/ascend.glb'),
    loader.loadAsync('../assets/v9.8/characters/rebirth.glb'),
    loader.parseAsync(bytes.buffer,'')
  ]);
  const actors=[actor(original,true),actor(modern,false)];
  const labels=buildMoves(actors[1]);buildMoves(actors[0]);
  // Share textures, geometry and animation data. Only create the second skeleton on demand.
  let twin;
  function duplicate(){
    if(twin)return twin;
    const copy=modern.scene.clone(true),attachments=[];
    let skeleton;
    copy.traverse(o=>{
      if(o.name.startsWith('solar_'))attachments.push(o);
      if(!o.isSkinnedMesh)return;
      o.material=o.material.clone();
      skeleton??=new THREE.Skeleton(o.skeleton.bones.map(b=>copy.getObjectByName(b.name)),o.skeleton.boneInverses);
      o.bind(skeleton,o.bindMatrix);
    });
    attachments.forEach(m=>m.removeFromParent());
    twin=actor({scene:copy,animations:modern.animations},false,true);
    twin.clips=actors[1].clips;
    return twin;
  }
  const plates=armour.scene.children.slice();
  let armourTris=0;
  for(const part of plates){
    const isCrest=part.name.startsWith('crest');
    const target=modern.scene.getObjectByName(isCrest?'body':part.name);
    part.userData.slot=part.name;
    part.name='solar_'+part.name; // do not shadow the original AnimationMixer bindings
    part.position.set(0,0,0);
    part.frustumCulled=false;
    part.material.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        float gold=smoothstep(.62,.96,diffuseColor.r);
        float amethyst=smoothstep(.49,.85,diffuseColor.b);
        outgoingLight+=gold*vec3(.95,.38,.026)+amethyst*vec3(.38,.061,.92);
        #include <opaque_fragment>`);
    };
    target.add(part);part.visible=false;
    armourTris+=part.geometry.index.count/3;
  }
  function transform(amount){
    uniforms.form.value=amount;
    for(const part of plates){
      const slot=part.userData.slot,side=slot.endsWith('L')?-1:1;
      const back=slot.startsWith('crest'),arm=slot.startsWith('hand');
      const k=THREE.MathUtils.smoothstep(amount,back ? .12 : arm ? .28 : .18,.92);
      part.visible=k>.001;part.scale.setScalar(Math.max(.001,k));
      part.rotation.z=side*(1-k)*(back?1.12:.65);
      part.position.y=(k-1)*(back?1.3:.67);
    }
  }
  const fx=createLabEffects(scene,camera);
  for(const name of Object.keys(labels)){
    if(!actors.every(a=>a.clips.has(name)))throw Error('缺少动作 '+name);
    $('clip').add(new Option(labels[name],name));
  }
  let phase=0,playing=true,loop=true,duration,clip;
  function selectClip(name,blend=false){
    clip=name;phase=0;$('clip').value=name;
    duration=actors[0].clips.get(name).duration;
    for(const a of actors){
      if(a.previous)a.previous.stop();
      a.previous=blend&&a.action&&a.action.getClip().name!==name?a.action:null;
      if(!a.previous)a.mixer.stopAllAction();
      a.fade=0;
      a.action=a.mixer.clipAction(a.clips.get(name)).reset().setEffectiveWeight(1).play();
      a.action.setLoop(THREE.LoopOnce,1);
      a.action.clampWhenFinished=true;a.action.paused=true;
    }
  }
  function play(on){
    playing=on;
    $('play').classList.toggle('paused',!on);
    $('play').setAttribute('aria-label',on?'暂停':'播放');
  }
  selectClip('Idle');
  const arena=createPractice(temple,fx,(name,start=0)=>{
    selectClip(name,name!=='Idle'||clip!=='Death');
    phase=start/duration;play(true);
  });
  const state=arena.s;
  $('play').onclick=()=>{if(phase===1)phase=0;play(!playing);};
  $('clip').onchange=()=>{selectClip($('clip').value);play(true);};
  $('loop').onclick=()=>{$('loop').setAttribute('aria-pressed',loop=!loop);};
  $('scrub').oninput=()=>{play(false);phase=+$('scrub').value/1000;};
  const player=new THREE.Vector3(),focus=new THREE.Vector3();
  let mode,yaw=0,pitch=.12,zoom=1,spin=false,training=false,facing=0;
  function mark(id,v){
    for(const b of $(id).querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.val===String(v));
  }
  const duos=['original','legend','forms'];
  let duo=Math.max(0,duos.indexOf(params.get('duo')));
  const first=actors[0];
  function choose(value){
    const options={giant:'夜巨人　/　巨神',new:'夜巨人　/　重生',old:'夜巨人　/　原版',pair:'左 · 原版　右 · 重生'};
    mode=Object.hasOwn(options,value)?value:'new';
    const pair=mode==='pair';
    $('variant').textContent=options[mode];mark('mode',mode);
    $('variant').hidden=pair;$('duo').hidden=!pair;
    $('duo').textContent=['原版 / 重生 ⇄','原版 / 巨神 ⇄','重生 / 巨神 ⇄'][duo];
    const left=pair&&duo===2?duplicate():first;
    if(actors[0]!==left){
      const prev=actors[0];
      prev.shade.visible=prev.root.visible=false;
      prev.mixer.stopAllAction();
      actors[0]=left;
      left.previous=null;
      left.action=left.mixer.clipAction(left.clips.get(clip)).reset().setEffectiveWeight(1).play();
      left.action.setLoop(THREE.LoopOnce,1);left.action.clampWhenFinished=true;left.action.paused=true;
    }
    actors.forEach((a,i)=>a.shade.visible=a.root.visible=pair||(mode==='giant'&&i===1)||mode===(i?'new':'old'));
  }
  $('duo').onclick=()=>{duo=(duo+1)%3;choose('pair');};
  choose(params.get('view'));
  $('mode').onclick=e=>{if(e.target.dataset.val)choose(e.target.dataset.val);};
  function preset(v){
    spin=v===4&&!spin;mark('views',v===4&&!spin?-1:v);
    if(v===4)return;
    if(v===5)zoom=1;
    yaw=[0,PI/2,PI,0,0,0][v];pitch=v===3?1.48:.12;
  }
  $('views').onclick=e=>{if(e.target.dataset.val)preset(+e.target.dataset.val);};
  preset(clamp(parseInt(params.get('angle'),10)||0,0,3));
  if(params.get('spin')==='1')preset(4);
  const fingers=new Map();
  const span=()=>{const [a,b]=fingers.values();return hypot(b.x-a.x,b.y-a.y);};
  canvas.onpointerdown=e=>{
    if(fingers.size===2)return;
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    canvas.setPointerCapture(e.pointerId);spin=false;mark('views',-1);
  };
  canvas.onpointermove=e=>{
    const f=fingers.get(e.pointerId);if(!f)return;
    const d=fingers.size===2?span():0;
    if(fingers.size===1){
      yaw-=(e.clientX-f.x)*.009;
      pitch=clamp(pitch+(e.clientY-f.y)*.007,-.18,1.54);
    }
    f.x=e.clientX;f.y=e.clientY;
    if(d>2)zoom=clamp(zoom*d/Math.max(2,span()),.36,1.6);
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>fingers.delete(e.pointerId);
  canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(e.deltaY*.001),.36,1.6);};
  function resize(){
    const w=innerWidth,h=innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio,[1,1.5,2][$('quality').selectedIndex]));
    renderer.setSize(w,h,false);
    camera.aspect=w/h;
    camera.setViewOffset(w,h,0,h*.055,w,h);
    camera.updateProjectionMatrix();
  }
  $('quality').onchange=resize;addEventListener('resize',resize);resize();
  $('monitor').onclick=()=>{
    $('perf').hidden=!$('perf').hidden;
    $('monitor').setAttribute('aria-expanded',!$('perf').hidden);
  };
  // Isolated spatial drill. Never starts the game's loop or persistence code.
  let pointer=null,sx=0,sz=0,vy=0,floor=0;
  const keys=new Set(),stick=$('stick');
  function release(){
    pointer=null;sx=sz=0;stick.firstChild.style.transform='';
  }
  function move(e){
    if(e.pointerId!==pointer)return;
    const r=stick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,z=e.clientY-r.top-r.height/2;
    const n=Math.max(30,hypot(x,z));sx=x/n;sz=z/n;
    stick.firstChild.style.transform='translate('+25*sx+'px,'+25*sz+'px)';
  }
  stick.onpointerdown=e=>{
    if(pointer!==null)return;
    pointer=e.pointerId;stick.setPointerCapture(pointer);move(e);
  };
  stick.onpointermove=move;
  stick.onpointercancel=stick.onlostpointercapture=stick.onpointerup=e=>{if(e.pointerId===pointer)release();};
  function jump(){if(training&&player.y===floor)vy=5.9;}
  $('jump').onpointerdown=jump;
  addEventListener('keydown',e=>{
    if(!training||e.target.tagName==='SELECT')return;
    if(e.code==='Space'){e.preventDefault();if(!e.repeat)jump();}
    keys.add(e.code);
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  function resetInput(){arena.cancel();fingers.clear();keys.clear();release();}
  addEventListener('blur',resetInput);
  $('train').onclick=()=>{
    training=!training;temple.training.visible=training;
    document.body.classList.toggle('training',training);
    $('train').textContent=training?'回展台':'试走';
    $('drills').hidden=!training;
    $('help').textContent=training?'摇杆或 WASD 移动　·　空格跳跃':'拖动旋转　·　滚轮或双指缩放　·　点击帧率查看性能';
    resetInput();player.set(0,0,0);vy=floor=facing=0;
    selectClip('Idle');play(true);
  };
  let savedView;
  function battle(on){
    if(training)$('train').click();
    if(on){
      savedView={mode,yaw,pitch,zoom,spin};
      choose('new');yaw=.39;pitch=.29;zoom=1;spin=false;
    }else{
      ({yaw,pitch,zoom,spin}=savedView);choose(savedView.mode);
    }
    temple.training.visible=on;
    for(const item of temple.training.children)item.visible=!on||item===temple.dummy;
    document.body.classList.toggle('battle',on);
    $('battle').hidden=!on;
    $('fight').textContent=on?'回展台':'演武';
    $('help').textContent=on?'重置可恢复生命与冷却 · 调整距离会重开训练':'拖动旋转　·　滚轮或双指缩放　·　点击帧率查看性能';
    resetInput();arena.enable(on);
    player.set(0,0,0);facing=0;floor=0;
  }
  $('fight').onclick=()=>battle(!state.active);
  if(params.get('arena')==='1'){
    battle(true);
    if(params.get('wake')==='1'){$('anger').click();arena.wake();}
  }
  function ground(x,z){
    for(const [a,h,b] of temple.steps)if(Math.abs(x-a)<.89&&Math.abs(z-b)<.89)return h+.02;
    return hypot(x,z)<3.59?0:-.3;
  }
  function walk(dt){
    const held=(a,b)=>Number(keys.has(a)||keys.has(b));
    const x=sx+held('KeyD','ArrowRight')-held('KeyA','ArrowLeft');
    const z=sz+held('KeyS','ArrowDown')-held('KeyW','ArrowUp');
    const speed=hypot(x,z),f=3.2*dt/Math.max(1,speed);
    const dx=x*cos(yaw)+z*sin(yaw),dz=z*cos(yaw)-x*sin(yaw);
    const a=player.x+dx*f,b=player.z+dz*f;
    if(speed>.05)facing=Math.atan2(dx,dz);
    if(hypot(a,b)<5.35&&ground(a,b)<=player.y+.32){
      floor=ground(a,b);player.x=a;player.z=b;
    }
    vy-=14*dt;player.y+=vy*dt;
    if(player.y<=floor){player.y=floor;vy=0;}
    const next=player.y>floor?'JumpLoop':speed>.72?'Run':speed>.05?'Walk':'Idle';
    if(clip!==next)selectClip(next);
    $('distance').textContent='距木人 '+player.distanceTo(temple.dummy.position).toFixed(1)+' m　高度 '+player.y.toFixed(1)+' m';
  }
  let trailAt=0;
  function speedTrail(){
    if(reduced.matches)return false;
    if((clip==='Walk'||clip==='Run')&&t>=trailAt){
      trailAt=t+.085;
      fx.emit({kind:'trail',x:player.x,y:player.y,z:player.z,at:t,life:.31,angle:facing});
    }
    return true;
  }
  const info=renderer.info;
  let last=performance.now(),frames=0,stamp=last,t=0;
  function measure(now){
    frames++;
    if(now-stamp<500)return;
    const ms=(now-stamp)/frames;frames=0;stamp=now;
    $('fps').textContent=(1000/ms).toFixed(1)+' FPS';
    if($('perf').hidden)return;
    const values={'帧时间':ms.toFixed(1)+' ms','角色三角面':actors.filter(a=>a.root.visible).map(a=>(a.tris+(a===actors[1]&&plates.some(p=>p.visible)?armourTris:0)).toLocaleString()).join(' + '),
      '画面三角面':info.render.triangles.toLocaleString(),'绘制调用':info.render.calls,
      '几何体 / 纹理':info.memory.geometries+' / '+info.memory.textures,'画布':canvas.width+' × '+canvas.height};
    $('perf').innerHTML=Object.entries(values).map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('');
  }
  function draw(now){
    const real=Math.max(0,(now-last)/1000),dt=Math.min(real,.1);
    last=now;
    if(!reduced.matches)t+=dt;
    if(spin)yaw+=dt*.48;
    if(training)walk(dt);
    const live=state.active;
    let elapsed=dt;
    if(live){
      // Substep low-frame-rate browsers so an attack cannot skip a guard window.
      const steps=clamp(Math.ceil(real*60),1,240);
      elapsed=0;
      for(let i=0;i<steps;i++)elapsed+=arena.tick(real/steps,i===steps-1)||0;
    }
    if(live){player.x=-state.range/2;facing=PI/2;}
    if(playing){
      phase+=elapsed*(live?1:(training?1:+$('speed').value))/duration;
      if(phase>=1){
        if(live&&clip!=='Idle')phase=1;
        else if(live||loop||training)phase%=1;
        else{phase=1;play(false);}
      }
    }
    $('scrub').value=Math.round(1000*phase);
    $('time').value=(phase*duration).toFixed(2)+' s';
    inkClock.value=live?state.time:phase*duration;
    const age=live?state.time-state.end+12:phase*duration;
    const persistent=mode==='giant'||(mode==='pair'&&duo!==0);
    const morph=live?(arena.awake()?Math.min(1,age/.72,(state.end-state.time)/.42):0):
      persistent?1:clip==='Awakening'?Math.min(1,age/.72):0;
    // Retract the crown during a roll, and dissipate the plate assembly on death.
    const fold=clip==='Dodge'?Math.max(0,1-Math.sin(phase*PI)*1.92):
      clip==='Death'?Math.max(0,1-phase*2.4):1;
    transform(morph*fold);
    uniforms.wounds.value=live?(3-state.hp)*.5:0;
    uniforms.hurt.value=live&&state.blink>state.time?(reduced.matches ? .2 : .36+.23*Math.cos((state.blink-state.time)*32)):0;
    uniforms.extinct.value=clip==='Death'?phase:0;
    uniforms.surge.value=['DarkFlame','ChargedAttack','GroundSlam','StoneArmor'].includes(clip)?Math.max(0,1-phase*1.6):0;
    const big=persistent||clip==='Awakening';
    const pair=mode==='pair';
    actors.forEach((a,i)=>{
      if(!a.root.visible)return;
      const offset=pair?(i?1:-1)*(big?2.12:1.7):0;
      a.root.position.copy(player);
      a.root.position.x+=cos(yaw)*offset;a.root.position.z-=sin(yaw)*offset;
      a.root.position.y+=.015-(training&&clip==='JumpLoop' ? .59 : 0);a.root.rotation.y=facing;
      a.shade.position.copy(a.root.position);a.shade.position.y=floor+.024;
      // Bind both models to one scrub position. Only live actions crossfade.
      if(a.previous){
        a.fade=Math.min(1,a.fade+elapsed/.056);
        a.previous.setEffectiveWeight(1-a.fade);a.action.setEffectiveWeight(a.fade);
        if(a.fade===1){a.previous.stop();a.previous=null;}
      }
      a.action.time=a.action.getClip().duration*phase;
      a.mixer.update(0);
      if(a.plant&&['Walk','Shield','Slam'].includes(clip))a.plant(floor);
      if(a.pulse)a.pulse.emissiveIntensity=1.55+.55*sin(phase*2*PI);
    });
    const actionLift=['JumpLoop','JumpStart','AerialAttack','Victory','Dodge'].includes(clip);
    const space=pair?(big?11.55:8.15):big?4.92:actionLift?4.12:3.48;
    const height=(live?Math.max(8.64,(state.range+5.12)/camera.aspect):
      Math.max(training?7:big||actionLift?6.68:5.65,space/camera.aspect))*zoom;
    const distance=6.1;
    camera.zoom=2*distance*Math.tan(camera.fov*PI/360)/height;
    if(live&&arena.awake()&&!reduced.matches&&age<1.2)camera.zoom*=1+.08*sin(PI*age/1.2);
    camera.near=training?3.35:.24;
    camera.updateProjectionMatrix();
    // When inspecting details, bring the face and chest into the same close-up.
    const lift=training ? 0 : .94*Math.max(0,1-zoom);
    focus.set(player.x,1.42+lift+player.y*(training ? .74 : 1),player.z);
    if(live)focus.set(0,1.43,0);
    else if(big||actionLift)focus.y+=.27;
    camera.position.set(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)).multiplyScalar(distance).add(focus);
    camera.lookAt(focus);
    temple.update(t,$('quality').selectedIndex);
    if(live)fx.render(state.time,$('quality').selectedIndex,reduced.matches);
    else if(training&&morph&&speedTrail()){
      fx.render(t,$('quality').selectedIndex,reduced.matches);
    }else if(fx.count)fx.clear();
    renderer.render(scene,camera);measure(now);
  }
  document.addEventListener('visibilitychange',()=>{
    resetInput();stamp=last=performance.now();frames=0;
    renderer.setAnimationLoop(document.hidden?null:draw);
  });
  window.lab={actors,arena,fx,plates,battle,armourTris,renderer,camera,player,get phase(){return phase;},get yaw(){return yaw;},get zoom(){return zoom;}};
  draw(performance.now());renderer.setAnimationLoop(draw);
  $('loading').hidden=true;window.labReady=true;
}
startLab().catch(err=>{
  console.error(err);document.getElementById('loading').textContent='神殿未能加载，请检查 WebGL 与网络后刷新。';
});
