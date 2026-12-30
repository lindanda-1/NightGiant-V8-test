// V8.4 · 星海回声. Distances on the route increase northwards, towards -Z.
// The scene is built only once the player crosses the altar gate.
function createStarEcho(practice){
  const action=document.getElementById('echo-action');
  const view={distance:19.6,portraitFit:14.35,pitch:.88,min:6,max:40};
  const world=new THREE.Group();
  world.position.z=roomZ;
  const prior={background:scene.background,fog:scene.fog};
  scene.add(world);
  scene.background=echoFirmament();
  scene.fog=new THREE.Fog(0x201b48,28,53);
  const art=echoIslands(world);
  const stations=[
    {home:0,plates:[[-6.8,1]],sun:[6.8,1]},
    {home:21,plates:[[-7.35,21]],sun:[0,34.5]},
    {home:46,plates:[[-7.35,46],[11.3,46]],sun:[0,58]}
  ];
  const titles=['初见','渡星','双生'];
  const p=hero.position;
  const north=()=>roomZ-p.z;
  const distance=(x,d)=>Math.hypot(x-p.x,d-north());
  const on=(point,r=1.29)=>grounded&&distance(...point)<r;
  const actors=[],tape=[];
  let proxy=null,section=0,clock=0,sample=0,solved=0,charge=0,carrying=false;
  let anchor=0,idle=0,stars=0,falls=0;
  const station=()=>stations[section];
  const done=()=>solved>section;
  const holding=()=>station().plates.every(([x,d],i)=>{
    const actor=actors[i];
    return actor?.arrived&&Math.hypot(actor.body.position.x-x,actor.body.position.z+d)<1.29;
  });
  function flash(){
    art.pulse.position.set(p.x,p.y+.09,-north());
    art.pulse.visible=true;
    art.pulse.userData.birth=clock;
  }
  function home(d){
    resetInput();
    p.set(0,0,roomZ-d);
    hero.rotation.y=0;
    grounded=true;jumpSpeed=jumpBuffer=coyoteTime=landingPoseTime=0;
    carrying=false;charge=sample=0;tape.length=0;
    capture();
    flash();
  }
  function recover(){
    if(finished)return;
    falls++;
    home(anchor);cue('mirror');
    toast('星光送你回来 · 已留下的回声还在');
  }
  function clearActors(){
    for(const e of actors)e.dispose();
    actors.length=0;
  }
  function checkpoint(i){
    clearActors();
    section=i;anchor=station().home;
    carrying=false;idle=charge=sample=0;
    tape.length=0;capture();
    cue('crystal');flash();
    toast('星岛 '+(i+1)+' · '+titles[i]+'　已点亮落脚点');
  }
  function capture(force=false){
    const last=tape.at(-1);
    const frame={x:p.x,y:p.y,z:p.z-roomZ,yaw:hero.rotation.y,
      clip:grounded?'Walk':jumpSpeed>0?'JumpRise':'JumpFall',light:carrying};
    // Discard pauses. At 20 samples/s one bounded tape stores up to 12 s of motion.
    if(!force&&last&&last.light===frame.light&&Math.hypot(last.x-frame.x,last.y-frame.y,last.z-frame.z)<.018)return;
    tape.push(frame);
    if(tape.length>240)tape.shift();
  }
  function nextPlate(){
    if(done()||actors.some(e=>!e.arrived))return;
    return station().plates[actors.length];
  }
  function ready(){
    const plate=nextPlate();
    return !!plate&&on(plate)&&!!mixer&&(section!==1||carrying);
  }
  function record(){
    if(!ready()||finished||afterStory||levelMenu.open||stage!==3)return;
    // A press right inside the rim must not reuse a sample from just outside it.
    capture(true);
    if(!proxy)proxy=echoProxy(mixer.getRoot());
    const actor=echoPlayback(world,proxy,tape.slice(),actors.length);
    actors.push(actor);
    action.hidden=true;idle=0;
    home(station().home);
    cue('echo');haptic([20,40,20]);
    toast('回声正在重走你的路');
    hud();
  }
  function touchRecord(event){
    // A second finger need not wait for a synthetic click while the joystick is held.
    if(event.cancelable)event.preventDefault();
    record();
  }
  function support(){
    return art.floor(p.x,p.z-roomZ,p.y)?.y??null;
  }
  function move(dx,dz){
    if(!dx&&!dz)return 0;
    const x=p.x+dx,z=p.z+dz-roomZ;
    // The sealed doorway stops a forward run on the sun. Keep the jambs solid.
    if(z < -59 && (solved<3||clock-art.gate.userData.open<.82||Math.abs(x)>1.54))return 0;
    if(art.tooHigh(x,z,p.y))return 0;
    // Completed bridges stay walkable for backtracking to missed bells.
    p.set(x,p.y,roomZ+z);
    return 1;
  }
  function lift(index){
    const span=art.spans[index];
    if(span.start===null){span.start=clock;cue('plate');}
  }
  function machinery(dt){
    for(const span of art.spans){
      if(span.start===null)continue;
      span.pieces.forEach((s,i)=>{
        const t=THREE.MathUtils.smoothstep(clock-span.start-i*.073,0,.47);
        s.object.visible=t>0;
        s.object.position.y=(t-1)*2.5;
        s.enabled=t===1;
      });
    }
    const ferry=art.ferry;
    if(section===1&&holding()&&!ferry.enabled){
      ferry.enabled=ferry.object.visible=true;
      ferry.start=clock;
      cue('tide');
    }
    if(ferry.enabled){
      const riding=grounded&&art.floor(p.x,p.z-roomZ,p.y)===ferry;
      const z=-27.9+2.1*THREE.MathUtils.clamp(1.32*Math.cos((clock-ferry.start)*1.26),-1,1);
      if(riding)p.z+=z-ferry.z;
      ferry.z=ferry.object.position.z=z;
    }
    if(section===2&&actors[0]?.arrived)lift(2);
    if(section===2&&holding())lift(3);
    if(section===1&&!actors.length&&!carrying&&on([7,21])){
      carrying=true;idle=0;capture();cue('crystal');
      toast('带着星火，跳到另一边的蓝月台');
    }
    art.spark.visible=section===1&&!actors.length;
    if(art.spark.visible)art.spark.position.set(carrying?p.x:7,(carrying?p.y+3.64:1.6)+.14*Math.sin(clock*4),carrying?p.z-roomZ:-21);
    for(const shard of art.shards){
      if(!shard.visible)continue;
      shard.rotation.y=clock*1.5;
      if(distance(shard.position.x,-shard.position.z)<1.08&&Math.abs(p.y+1.28-shard.position.y)<.87){
        shard.visible=false;stars++;
        cue('shatter');haptic(20);
        toast(stars===3?'三枚星铃 · 听见了驿风的回音':'拾得星铃 · '+stars+'/3');
      }
    }
    if(done())return;
    const sun=on(station().sun);
    const aligned=holding()&&sun;
    charge=aligned?Math.min(.75,charge+dt):0;
    art.sun[section].ring.scale.setScalar(1+.18*Math.sin(charge/.75*Math.PI));
    if(charge<.75)return;
    solved=section+1;
    anchor=section===0?0:station().sun[1];
    cue('chord');haptic([18,35,45]);idle=0;
    if(section<2)lift(section);
    else art.gate.userData.open=clock;
    toast(section<2?'星桥升起 · 走向下一座岛':'三岛共鸣 · 沿着金光走入星门');
  }
  function hud(){
    const pressed=ready(),waiting=actors.some(e=>!e.arrived);
    action.hidden=!pressed;
    const label=actors.length?'✦ 第二道回声':'✦ 留下回声';
    if(pressed&&action.textContent!==label)action.textContent=label;
    const plate=nextPlate();
    let hint,goal;
    if(done()){
      hint=section===2?'穿过星门，前往守卫大厅。':'沿金色星桥去下一岛。';
      goal=[0,section===2?60:stations[section+1].home];
    }else if(waiting){
      hint='回声会重走你的路线，替你守住星台。';
    }else if(pressed){
      hint='点「回声」或按 E，让分身留在这里。';
    }else if(holding()){
      goal=station().sun;
      hint=section===1&&north()<31.1?'站上往返的星舟，靠岸后走向金环。':'站稳在金色太阳中，等星环亮起。';
    }else if(section===1&&!carrying){
      goal=[7,21];hint='先踏入星火，再跳到对岸的蓝月台。';
    }else{
      goal=plate;
      hint=section===0?'走上蓝色月牙，留下第一道回声。':
        section===1?'带星火从平台边缘起跳，落在蓝月台上。':
        actors.length?'向右过桥，在粉色星台留下第二道回声。':'这一岛需要两个帮手。先跳到蓝月台。';
    }
    const progressText=(practice?'练习 · ':'')+titles[section]+'　星桥 '+solved+'/3　星铃 '+stars+'/3';
    if(progress.textContent!==progressText)progress.textContent=progressText;
    if(tip.textContent!==hint)tip.textContent=hint;
    art.guide.visible=!!goal&&idle>12;
    if(art.guide.visible)art.guide.position.set(goal[0],3.45+.34*Math.sin(clock*4),-goal[1]);
  }
  function update(dt){
    clock+=dt;idle+=dt;sample+=dt;
    if(!done()&&sample>=.05){sample%=.05;capture();}
    for(const [i,e] of actors.entries()){
      const was=e.arrived;
      e.update(dt);
      if(!was&&e.arrived){
        idle=0;cue('crystal');
        const target=station().plates[i];
        art.lock(section,i,target);
      }
    }
    machinery(dt);
    if(done()&&section<2&&grounded&&north()>stations[section+1].home-3.15)checkpoint(section+1);
    art.update(clock,solved);
    hud();
    if(solved===3&&north()>60.1&&grounded&&Math.abs(p.x)<1.57&&clock-art.gate.userData.open>.82){
      action.hidden=true;
      completeLevel(3);
    }
  }
  function frame(target){
    const ratio=THREE.MathUtils.clamp(orbitDistance/Math.max(view.distance,view.portraitFit/camera.aspect),0,1);
    target.set(p.x*(1-.6*ratio),1+.3*p.y,p.z-2.6*ratio);
    scene.fog.near=orbitDistance+2;scene.fog.far=orbitDistance+26;
  }
  function portrait(){
    // Capture the actual three actors together on the final dais.
    const focus=new THREE.Vector3(0,1.94,roomZ-57.85);
    const eye=new THREE.PerspectiveCamera(47,1.16,.1,90);
    eye.position.copy(focus).add(new THREE.Vector3(.4,.9,11.5));eye.lookAt(focus);
    hero.rotation.y=Math.PI;
    p.set(0,0,roomZ-57.17);
    playMotion('Idle');mixer?.update(.2);
    actors.forEach((e,i)=>{
      e.body.position.set((i?1:-1)*2.87,0,-58.4);
      e.body.rotation.y=Math.PI+(i?1:-1)*.24;
    });
    if(stars===3)art.shards.forEach((bell,i)=>{
      bell.visible=true;
      bell.position.set((i-1)*2.78,i===1?5.08:4.36,-57.7);
      bell.rotation.y=0;bell.scale.setScalar(.82);
    });
    art.guide.visible=art.pulse.visible=false;
    landingShadow.visible=false;
    // Preserve composition in the portrait story card on both screen orientations.
    const canvas=document.createElement('canvas');
    canvas.width=928;canvas.height=800;
    renderer.render(scene,eye);
    canvas.getContext('2d').drawImage(renderer.domElement,0,0,928,800);
    return canvas.toDataURL('image/jpeg',.92);
  }
  function note(){
    const trail=practice?' 星海练习完成。':' 找到 '+fragmentCount+' / 3 枚星屑。';
    return trail+(stars===3?' 三枚星铃一起响了。远处传来驿风的声音：“我听见你啦！”':' 星铃 '+stars+' / 3。');
  }
  function dispose(){
    action.hidden=true;
    action.removeEventListener('click',record);
    action.removeEventListener('touchstart',touchRecord);
    clearActors();
    proxy?.dispose();
    scene.remove(world);
    scene.background.dispose();scene.background=prior.background;scene.fog=prior.fog;
    art.dispose();
  }
  action.addEventListener('click',record);
  action.addEventListener('touchstart',touchRecord,{passive:false});
  home(0);hud();toast(practice?'星海练习 · 不改变主线存档':'星海回声 · 和过去的自己同行');
  return {practice,view,support,move,update,frame,recover,record,dispose,note,portrait,
    get solved(){return solved;},get stars(){return stars;},get section(){return section;},
    get falls(){return falls;},get actors(){return actors;},get ferry(){return art.ferry;}};
}

// Cluster neighbouring vertices in bind space. Keep the original representative
// skin weights, so fingers, horns and shoulders follow the same animation rig.
// Only the low-detail geometry belongs to this scene; never dispose the hero's.
function echoProxy(model){
  let source;
  model.traverse(o=>{if(o.isSkinnedMesh)source=o;});
  const g=source.geometry,positions=g.getAttribute('position');
  const bounds=new THREE.Box3().setFromBufferAttribute(positions);
  const cell=64/Math.max(...bounds.getSize(new THREE.Vector3()).toArray());
  const ids=new Map(),keep=[],map=new Uint32Array(positions.count);
  for(let i=0;i<positions.count;i++){
    const x=Math.round((positions.getX(i)-bounds.min.x)*cell);
    const y=Math.round((positions.getY(i)-bounds.min.y)*cell);
    const z=Math.round((positions.getZ(i)-bounds.min.z)*cell);
    const key=x+y*128+z*16384;
    if(!ids.has(key)){ids.set(key,keep.length);keep.push(i);}
    map[i]=ids.get(key);
  }
  const geo=new THREE.BufferGeometry(),faces=[];
  for(const name of ['position','skinIndex','skinWeight']){
    const a=g.getAttribute(name),size=a.itemSize;
    const data=name==='skinIndex'?new Uint16Array(keep.length*size):new Float32Array(keep.length*size);
    keep.forEach((id,i)=>{
      data[i*size]=a.getX(id);data[i*size+1]=a.getY(id);data[i*size+2]=a.getZ(id);
      if(size===4)data[i*size+3]=a.getW(id);
    });
    geo.setAttribute(name,new THREE.BufferAttribute(data,size));
  }
  const raw=g.index.array;
  for(let i=0;i<raw.length;i+=3){
    const a=map[raw[i]],b=map[raw[i+1]],c=map[raw[i+2]];
    if(a!==b&&b!==c&&a!==c)faces.push(a,b,c);
  }
  geo.setIndex(faces);geo.computeVertexNormals();
  return {model,source,geo,dispose:()=>geo.dispose()};
}

function echoPlayback(world,proxy,tape,index){
  const body=new THREE.Group();
  const model=proxy.model.clone(true);
  const skeleton=proxy.source.skeleton;
  const bones=skeleton.bones.map(b=>model.getObjectByName(b.name));
  const rig=new THREE.Skeleton(bones,skeleton.boneInverses);
  const hue=index?0xff76da:0x52efff;
  const mat=new THREE.ShaderMaterial({
    transparent:true,depthWrite:true,
    uniforms:{hue:{value:new THREE.Color(hue)},phase:{value:0}},
    vertexShader:`#include <common>
      #include <skinning_pars_vertex>
      varying float rim; varying float altitude;
      void main(){
        #include <skinbase_vertex>
        #include <beginnormal_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        #include <project_vertex>
        rim=1.-abs(dot(normalize(normalMatrix*objectNormal),normalize(mvPosition.xyz)));
        altitude=(modelMatrix*vec4(transformed,1.)).y;
      }`,
    fragmentShader:`uniform vec3 hue; uniform float phase;
      varying float rim; varying float altitude;
      void main(){
        float shine=pow(.5+.5*cos(altitude*8.-phase),7.);
        vec3 color=hue*(.21+.61*rim+.27*shine)+vec3(.64)*pow(rim,3.);
        gl_FragColor=vec4(color,.59+.38*rim);
        #include <colorspace_fragment>
      }`
  });
  model.traverse(o=>{
    if(!o.isSkinnedMesh)return;
    o.geometry=proxy.geo;o.material=mat;o.castShadow=false;o.frustumCulled=false;
    o.bind(rig,proxy.source.bindMatrix);
  });
  const light=new THREE.Sprite(new THREE.SpriteMaterial({color:0xffb854,map:beamGlow,
    depthWrite:false,blending:THREE.AdditiveBlending}));
  light.scale.setScalar(3.5);light.position.y=3.42;
  body.add(model,light);world.add(body);
  const player=new THREE.AnimationMixer(model);
  let time=0,prev=null,arrived=false;
  const duration=Math.min(3.25,Math.max(.48,(tape.length-1)*.043));
  function update(dt){
    time+=dt;
    const t=Math.min(1,time/duration)*(tape.length-1);
    const a=tape[Math.floor(t)],b=tape[Math.ceil(t)],mix=t%1;
    if(!arrived){
      body.position.set(a.x+(b.x-a.x)*mix,a.y+(b.y-a.y)*mix,a.z+(b.z-a.z)*mix);
      const delta=b.yaw-a.yaw;
      body.rotation.y=a.yaw+Math.atan2(Math.sin(delta),Math.cos(delta))*mix;
      light.visible=a.light;
      arrived=time>=duration;
    }
    const clip=arrived?'Idle':a.clip;
    const next=player.clipAction((actions[clip]??standardJumps[clip]).getClip());
    if(prev!==next){
      prev?.fadeOut(.09);next.reset().fadeIn(.09).play();
      if(standardJumps[clip]){next.setLoop(THREE.LoopOnce,1);next.clampWhenFinished=true;}
      prev=next;
    }
    player.update(dt);
    if(!reduceHeroEffects.matches)mat.uniforms.phase.value=time*4;
  }
  function dispose(){
    world.remove(body);player.stopAllAction();player.uncacheRoot(model);
    rig.dispose();mat.dispose();light.material.dispose();
  }
  update(0);
  return {body,update,dispose,get arrived(){return arrived;}};
}

// Paint the sky and the inlaid basalt once per visit. No downloads or extra
// render targets. The foreground particles and suspended ruins supply parallax.
function echoPaint(size,paint){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  let seed=18439;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const c=canvas.getContext('2d');
  c.scale(size/512,size/512);
  paint(c,random);
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;
  return tex;
}
function echoFirmament(){
  return echoPaint(1024,(c,rnd)=>{
    const sky=c.createLinearGradient(0,0,0,512);
    for(const [t,h] of [[0,'#060c28'],[.22,'#343871'],[.45,'#101c46'],[.74,'#221448'],[1,'#080e28']])sky.addColorStop(t,h);
    c.fillStyle=sky;c.fillRect(0,0,512,512);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<670;i++){
      const x=rnd()*560-25,y=320-.46*x+58*Math.sin(x*.012)+112*(rnd()-.5),r=6+rnd()*49;
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,i%3?'#674ec313':'#07d1e719');g.addColorStop(1,'#15277700');
      c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
    }
    for(let i=0;i<1900;i++){
      const x=rnd()*512,y=rnd()*512,r=.11+rnd()*.56;
      c.fillStyle=i%4?'#b6dfff9c':'#ffbe8fa0';c.fillRect(x,y,r,r);
      if(i%36===0){c.fillRect(x-1.7,y,3.8,.35);c.fillRect(x,y-1.9,.39,4.2);}
    }
    for(let i=0;i<90;i++){
      c.beginPath();c.moveTo(-4,260+i*1.14);
      c.bezierCurveTo(162,86+i,312,369-i,517,120+i*.58);
      c.strokeStyle='#49ffee0b';c.lineWidth=.72;c.stroke();
    }
  });
}
function echoPaving(){
  return echoPaint(512,(c,rnd)=>{
    const grad=c.createRadialGradient(256,227,9,256,261,341);
    grad.addColorStop(0,'#353975');grad.addColorStop(.8,'#222b51');grad.addColorStop(1,'#0a132e');
    c.fillStyle=grad;c.fillRect(0,0,512,512);
    for(let i=0;i<50;i++){
      const x=rnd()*512,y=rnd()*512;
      c.beginPath();c.moveTo(x,y);
      for(let j=1;j<=7;j++)c.lineTo(x+j*18,y-j*11+rnd()*12);
      c.strokeStyle=i%3?'#8ec2ee20':'#070c2a4d';c.lineWidth=.4+rnd()*1.5;c.stroke();
    }
    for(let i=0;i<14000;i++){
      c.fillStyle=i%3?'#c2d3ff1c':'#09092148';c.fillRect(rnd()*512,rnd()*512,1.6,1.6);
    }
    c.translate(256,256);
    for(const r of [226,220,202,149,104,81]){
      c.strokeStyle=r===220?'#e8b880':'#947fac';c.lineWidth=r===220?3:1;
      c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.stroke();
    }
    for(let i=0;i<48;i++){
      c.rotate(Math.PI/24);
      c.strokeStyle='#eebd81aa';c.lineWidth=1.15;
      c.beginPath();c.moveTo(0,217);c.lineTo(0,i%3?209:186);c.stroke();
      if(i%6)continue;
      c.beginPath();c.moveTo(-42,96);c.lineTo(0,188);c.lineTo(42,96);c.lineTo(0,55);c.closePath();
      c.fillStyle='#526aa435';c.fill();c.stroke();
      c.fillStyle='#e8c692';c.fillRect(-3,195,6,6);
    }
    for(const a of [236,243]){
      c.strokeStyle='#f0ca9166';c.strokeRect(-a,-a,2*a,2*a);
    }
  });
}

function echoIslands(world){
  const pi=Math.PI,cyan=0x53edff,pink=0xff7cde,gold=0xffcf65;
  const fixed=new THREE.Group();world.add(fixed);
  const textures=[echoPaving()];
  const deck=weatherStone(new THREE.MeshStandardMaterial({map:textures[0],roughness:.44,
    metalness:.17,emissiveMap:textures[0],emissive:0x626ca1}));
  const brass=mat(0xc99554,.43),rock=weatherStone(mat(0x201b3c)),edge=mat(0x425384,.24);
  const palette=new Map();
  function ink(color){
    if(!palette.has(color))palette.set(color,new THREE.MeshBasicMaterial({color,toneMapped:false}));
    return palette.get(color);
  }
  function place(parent,obj,x,y,z){obj.position.set(x,y,z);parent.add(obj);return obj;}
  function mesh(parent,geo,m,x,y,z){return place(parent,new THREE.Mesh(geo,m),x,y,z);}
  function block(parent,m,x,y,z,w,h,d){return mesh(parent,new THREE.BoxGeometry(w,h,d),m,x,y,z);}
  function ring(parent,m,x,y,z,r,width,flat=true){
    const obj=mesh(parent,new THREE.TorusGeometry(r,width,6,48),m,x,y,z);
    if(flat)obj.rotation.x=pi/2;
    return obj;
  }
  function gem(parent,m,x,y,z,r,h){
    const obj=mesh(parent,new THREE.OctahedronGeometry(r),m,x,y,z);obj.scale.y=h;return obj;
  }
  function glow(parent,color,x,y,z,size){
    const m=new THREE.SpriteMaterial({map:beamGlow,color,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.82});
    const o=place(parent,new THREE.Sprite(m),x,y,z);o.scale.setScalar(size);return o;
  }
  const surfaces=[];
  function surface(x,n,w,d,y,object,enabled=true){
    const s={x,z:-n,w,d,y,object,enabled};surfaces.push(s);return s;
  }
  function floor(x,z,y){
    return surfaces.find(s=>s.enabled&&y>=s.y-.036&&surfaceContains(s,x,z,footSupportRadius));
  }
  function tooHigh(x,z,y){
    return surfaces.some(s=>s.enabled&&s.y>y+.036&&surfaceContains(s,x,z,0));
  }
  function island(x,n,w,d,y=0,color=0x999aff){
    surface(x,n,w,d,y,fixed);
    const z=-n;
    block(fixed,rock,x,y-.5,z,w,.91,d);
    block(fixed,brass,x,y-.17,z,w+.06,.115,d+.06);
    block(fixed,deck,x,y-.057,z,w,.105,d);
    const keel=mesh(fixed,new THREE.CylinderGeometry(.65,.24,2.42,8),edge,x,y-1.7,z);
    keel.scale.set(w*.78,1,d*.78);
    gem(fixed,ink(color),x,y-3.28,z,.47,2.8);
    for(const sign of [-1,1]){
      block(fixed,ink(color),x+sign*(w/2-.1),y+.014,z,.043,.035,d-.16);
      block(fixed,ink(color),x,y+.014,z+sign*(d/2-.1),w-.16,.035,.043);
      for(const f of [-1,1]){
        const sx=x+sign*(w/2-.21),sz=z+f*(d/2-.21);
        block(fixed,brass,sx,y+.04,sz,.44,.13,.44).rotation.y=pi/4;
        block(fixed,ink(gold),sx,y+.12,sz,.21,.04,.21).rotation.y=pi/4;
      }
    }
  }
  // Use the same island bounds for contact, jumping, ferry riding and falling.
  for(const d of [0,21,46])island(0,d,7,7.2);
  island(-6.8,1,4.6,5.1,0,cyan);island(6.8,1,4.6,5.1,0,gold);
  island(0,-6.57,3.2,3.1,0,gold);
  island(-7.35,21,4.2,5.33,.72,cyan);island(7,21,4.7,5.2,0,gold);
  island(0,34.5,6.4,6.6,0,gold);
  island(-7.35,46,4.2,5.33,.62,cyan);island(11.3,46,4.6,5.2,0,pink);
  island(11.3,52.55,3.7,3.55,.71,gold);
  island(0,58,8.35,7.6,0,gold);
  function walkTile(parent,x,z,w,d,color){
    block(parent,edge,x,-.19,z,w,.37,d);
    for(const side of [-1,1]){
      const along=w<d;
      block(parent,ink(color),x+(along?side*(w/2-.08):0),.015,z+(along?0:side*(d/2-.08)),along?.084:w,.04,along?d:.084);
    }
  }
  for(const [x,n,w] of [[-4,1,1.08],[4,1,1.08],[4.08,21,1.22]]){
    walkTile(fixed,x,-n,w,2.63,gold);surface(x,n,w,2.63,0,fixed);
  }
  const spans=[];
  function bridge(start,end,width,xAxis=false){
    const span={pieces:[],start:null};spans.push(span);
    const count=Math.ceil((end-start)/1.83),step=(end-start)/count;
    for(let i=0;i<count;i++){
      const c=start+(i+.5)*step,x=xAxis?c:0,n=xAxis?46:c;
      const tile=place(world,new THREE.Group(),x,-2.5,-n);
      tile.visible=false;
      const w=xAxis?step:width,d=xAxis?width:step;
      block(tile,deck,0,-.128,0,w-.025,.246,d-.025);
      for(const s of [-1,1]){
        block(tile,ink(gold),xAxis?0:s*(width/2-.12),.013,xAxis?s*(width/2-.12):0,
          xAxis?step-.05:.1,.044,xAxis?.1:step-.05);
        const mark=block(tile,ink(gold),xAxis?0:s*.29,.018,xAxis?s*.29:0,.74,.03,.085);
        mark.rotation.y=(xAxis?pi/2:0)-s*.55;
      }
      mergeByMaterial(tile,false,false);
      span.pieces.push(surface(x,n,w,d,0,tile,false));
      gem(fixed,ink(0x80aaff),x,-.94,-n,.095,1.7);
    }
  }
  bridge(3.6,17.4,3.32);bridge(37.8,42.4,3.35);
  bridge(3.5,9,3.1,true);bridge(49.6,54.2,3.5);
  const boat=place(world,new THREE.Group(),0,0,-25.8);
  walkTile(boat,0,0,4.2,3.65,cyan);
  ring(boat,ink(cyan),0,.033,0,1.38,.062);
  for(const side of [-1,1])gem(boat,brass,side*2,.15,0,.34,1.5);
  mergeByMaterial(boat,false,false);boat.visible=false;
  const ferry=surface(0,25.8,4.2,3.65,0,boat,false);
  const sun=[],moons=[[],[],[]];
  function seal(x,n,y,color){
    const plate=place(world,new THREE.Group(),x,y+.062,-n);
    ring(plate,brass,0,0,0,1.5,.1);
    const rim=ring(plate,ink(color),0,.026,0,1.32,.067);
    const mark=ink(color);
    if(color===cyan){
      const crescent=new THREE.Shape();
      crescent.moveTo(.38,.93);
      crescent.bezierCurveTo(-1.59,.96,-1.46,-1.48,.56,-.84);
      crescent.bezierCurveTo(-.42,-.62,-.51,.54,.38,.93);
      const moon=mesh(plate,new THREE.ShapeGeometry(crescent),mark,0,.04,0);
      moon.rotation.x=-pi/2;
      block(plate,mark,.55,.063,-.22,.38,.056,.38).rotation.y=pi/4;
    }else if(color===pink){
      for(const yaw of [0,pi/2]){
        const ray=gem(plate,mark,0,.09,0,.35,.3);
        ray.scale.set(1,.25,3.1);ray.rotation.y=yaw;
      }
    }else{
      const rays=place(plate,new THREE.Group(),0,0,0);
      mesh(rays,new THREE.CylinderGeometry(.54,.54,.044,32),mark,0,.033,0);
      for(let i=0;i<8;i++){
        const a=i*pi/4;
        block(rays,mark,.85*Math.sin(a),.047,.85*Math.cos(a),.17,.043,.42).rotation.y=a;
      }
      mergeByMaterial(rays,false,false);
    }
    const halo=glow(plate,color,0,.31,0,4.6);
    const crystal=gem(plate,mark,0,1.59,0,.32,1.65);
    return {plate,ring:rim,halo,crystal};
  }
  moons[0].push(seal(-6.8,1,0,cyan));
  moons[1].push(seal(-7.35,21,.72,cyan));
  moons[2].push(seal(-7.35,46,.62,cyan),seal(11.3,46,0,pink));
  sun.push(seal(6.8,1,0,gold),seal(0,34.5,0,gold),seal(0,58,0,gold));
  const spark=place(world,new THREE.Group(),7,1.5,-21);
  gem(spark,ink(0xff885e),0,0,0,.53,1.55);
  ring(spark,ink(0xffefaa),0,0,0,.82,.055,false);
  glow(spark,0xff7441,0,0,0,5);
  const shards=[];
  for(const [x,n,y] of [[0,-6.57,1.26],[7,21,2.91],[11.3,52.55,2.02]]){
    const o=place(world,new THREE.Group(),x,y,-n);
    mesh(o,new THREE.CylinderGeometry(.19,.47,.68,12),ink(gold),0,0,0);
    ring(o,ink(0xfff4cf),0,-.34,0,.5,.043);
    ring(o,brass,0,.43,0,.2,.057,false);
    gem(o,ink(0xffaa4e),0,-.51,0,.14,1.4);
    glow(o,0xffb03b,0,0,0,3.2);shards.push(o);
  }
  const gate=place(world,new THREE.Group(),0,0,-61.12);
  for(const s of [-1,1]){
    block(gate,rock,s*2.26,1.8,0,.8,3.6,1.12);
    for(const y of [.21,2.86,3.27])block(gate,brass,s*2.26,y,0,1,.21,1.33);
    block(gate,ink(0xffdda5),s*2.26,1.58,.59,.14,2.1,.07);
  }
  for(const r of [2.18,2.44,2.67]){
    mesh(gate,new THREE.TorusGeometry(r,r===2.44?.17:.048,7,48,pi),
      r===2.44?brass:ink(0xffdd97),0,3.31,0);
  }
  for(let i=0;i<17;i++){
    const a=i*pi/16;
    gem(gate,ink(gold),2.88*Math.cos(a),3.31+2.88*Math.sin(a),0,.105,i%4?1.3:3.6).rotation.z=a-pi/2;
  }
  mergeByMaterial(gate,false,false);
  const gateLight=glow(gate,0xffcc74,0,2,0,8.7);
  const veil=block(gate,edge,0,1.73,0,4.06,3.48,.52);
  const jewel=gem(gate,ink(pink),0,3.34,.4,.71,1.38);
  const guide=gem(world,ink(gold),0,0,0,.41,1.8);
  const pulse=ring(world,new THREE.MeshBasicMaterial({color:cyan,transparent:true,depthWrite:false}),
    0,0,0,1,.05);
  // Celestial arches beyond the reachable edges, shifting with the camera.
  for(let i=0;i<12;i++)for(const side of [-1,1]){
    const x=side*(15+2.1*Math.sin(i*1.82))+(side>0&&i>6?4:0),z=8-i*6.77;
    const h=7.7+4.3*Math.cos(i*1.49);
    const col=mesh(fixed,new THREE.CylinderGeometry(.74,1.26,h,7),rock,x,-8+h/2,z);
    col.rotation.y=i*.57;
    for(const y of [-.4,-.86])mesh(fixed,new THREE.CylinderGeometry(1,.88,.18,7),brass,x,-8+h+y,z);
    gem(fixed,ink(side>0?0xf6b8ff:0x76e2fa),x,h-7.1,z,.53,2.1);
    for(let j=1;j<=3;j++){
      const m=gem(fixed,edge,x+side*(1.45+j*1.48),-5-Math.sin(i+j)*3,z-j,.83+j*.2,2.8);
      m.rotation.z=.4*side;
    }
  }
  // Orbital instruments hover beside the islands. The large circles stand clear of the paths.
  const wheels=[];
  for(const [x,y,n,color] of [[-11.9,1.8,10,cyan],[11.9,2.7,30,gold],[-11,1.7,54,pink],[0,3.35,65,gold]]){
    const wheel=place(world,new THREE.Group(),x,y,-n);
    wheel.rotation.y=-Math.sign(x)*.38;
    const globe=mesh(wheel,new THREE.IcosahedronGeometry(1.54,1),edge,0,0,0);
    globe.material=mat(0x3c3a77,.5);
    for(const [r,angle,m] of [[2.54,.67,ink(color)],[3.7,-.47,brass],[3.93,-.47,ink(color)],[4.3,.54,brass]]){
      const arc=ring(wheel,m,0,0,0,r,.048,false);arc.rotation.x=angle;
    }
    for(let i=0;i<24;i++){
      const a=i*pi/12;
      gem(wheel,ink(color),4.03*Math.cos(a),3.59*Math.sin(a),-1.82*Math.sin(a),i%3?.074:.21,1.5);
    }
    mergeByMaterial(wheel,false,false);
    glow(wheel,color,0,0,0,7.6);wheels.push(wheel);
  }
  const motes=[];
  for(let i=0;i<1200;i++)motes.push(18*Math.sin(i*19.17),5.4*Math.sin(i*.964)-1,7-i*71/1200);
  const dust=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(motes,3)),
    new THREE.PointsMaterial({color:0xc4deff,map:beamGlow,size:.23,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  world.add(dust);
  mergeByMaterial(fixed,true,false);
  function lock(section,i){
    const from=moons[section][i],to=sun[section];
    const va=from.plate.position.clone(),vb=to.plate.position.clone();
    va.y+=.2;vb.y+=.2;
    const mid=va.clone().lerp(vb,.5);mid.y=-1.79;
    const path=new THREE.QuadraticBezierCurve3(va,mid,vb);
    mesh(world,new THREE.TubeGeometry(path,32,.064,6,false),ink(i?pink:cyan),0,0,0);
    from.locked=true;
  }
  function update(t,solved){
    const motion=reduceHeroEffects.matches?0:t;
    for(const wheel of wheels)wheel.rotation.z=motion*.17;
    dust.position.y=.43*Math.sin(motion*.6);
    if(pulse.visible){
      const u=Math.min(1,(t-pulse.userData.birth)*1.45);
      pulse.scale.setScalar(1+2.4*u);pulse.material.opacity=1-u;pulse.visible=u<1;
    }
    for(let i=0;i<3;i++){
      for(const o of [sun[i],...moons[i]]){
        const held=o.locked||solved>i;
        o.crystal.visible=!held;
        o.crystal.rotation.y=motion*1.85;
        o.crystal.position.y=1.59+.2*Math.sin(motion*3);
        o.halo.material.opacity=held?.72:.43+.19*Math.sin(motion*2.7);
        if(held)o.ring.material=ink(0xfff4b3);
      }
    }
    const f=solved===3?THREE.MathUtils.smoothstep(t-gate.userData.open,0,.84):0;
    veil.position.y=1.73-f*3.64;veil.visible=f<1;
    jewel.rotation.y=motion;jewel.material=ink(f===1?gold:pink);
    gateLight.material.opacity=f*.6;
  }
  function dispose(){
    const owned=new Set([...textures,...palette.values()]);
    world.traverse(o=>{
      if(o.isMesh||o.isPoints)owned.add(o.geometry);
      if(o.material)owned.add(o.material);
    });
    for(const resource of owned)resource.dispose();
  }
  return {floor,tooHigh,spans,ferry,spark,shards,sun,pulse,gate,guide,lock,update,dispose};
}
