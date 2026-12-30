'use strict';
// V10.1. One visual rig for the lifetime of the campaign. No movement, damage,
// cooldown, randomness or collision state is shared with the simulation.
function createGiantForce(root,parent,enabled){
  const {sin,cos,exp,PI,abs}=Math;
  const clamp=THREE.MathUtils.clamp;
  const kit=new THREE.Group();
  kit.name='GiantForce';parent.add(kit);
  const bones={};
  for(const name of ['body','head','armL','armR','handL','handR','legL','legR','footL','footR','fistL','fistR']){
    bones[name]=root.getObjectByName(name);
  }
  const joints=Object.values(bones).map(bone=>({bone,q:new THREE.Quaternion(),p:new THREE.Vector3()}));
  const last=new THREE.Vector3(),point=new THREE.Vector3();
  let captured=false,valid=false,yaw=0,travel=0,speed=0,brake=0,compression=0,launch=0;
  let recoil=0,glow=0,turn=0,awakeBefore=false,stride=0,side=1;
  function restorePose(){
    if(!captured)return;
    for(const {bone,q,p} of joints){bone.quaternion.copy(q);bone.position.copy(p);}
    root.rotation.y=PI;captured=false;
  }
  function pose(dt,name,phase,movement,awake,quiet){
    // Save the mixer's exact result and undo additive offsets before its next evaluation.
    for(const {bone,q,p} of joints){q.copy(bone.quaternion);p.copy(bone.position);}
    captured=true;
    const pos=hero.position,heading=hero.rotation.y;
    const dist=valid?Math.hypot(pos.x-last.x,pos.z-last.z):0;
    const change=valid?Math.atan2(sin(yaw-heading),cos(yaw-heading)):0;
    const moving=grounded&&movement!==0&&!brawl.rolling&&dist<.65;
    const next=dt>0?(moving?Math.min(1,dist/dt/levels[stage].speed):0):speed;
    if(valid&&speed>.55&&grounded&&next<.12&&name==='Idle')brake=speed;
    const steer=name==='Walk'||name==='Run'||name==='Idle'||name==='Turn';
    turn=steer?clamp(turn+change,-1.04,1.04)*exp(-dt*13):0;
    const drive=clamp(next-speed,-1,1);
    speed+=(next-speed)*(1-exp(-dt*12));
    travel=moving?dist:0;
    last.copy(pos);yaw=heading;valid=true;
    const k=quiet?.18:1;
    const b=bones.body;
    if(steer){
      // The visual torso catches up to a change of direction. Never turn the hit volume.
      root.rotation.y=PI+turn*k;
      b.rotateY(turn*.32*k);bones.head.rotateY(-turn*.46*k);
      b.rotateZ(-turn*.21*k);b.rotateX((drive*.18+brake*.31)*k);
      b.position.y-=brake*.16*k;
      bones.armL.rotateX(-brake*.55*k);bones.armR.rotateX(-brake*.48*k);
    }
    if(!grounded&&(name==='JumpStart'||name==='JumpLoop')){
      const fall=clamp(-jumpSpeed/6,0,1);
      // Curl into takeoff, open both arms for balance and bring the feet forward before impact.
      b.position.y-=launch*.15*k;
      b.rotateX((launch*.19-fall*.16)*k);
      bones.armL.rotateX(fall*1.34*k);bones.armR.rotateX(-fall*1.06*k);
      bones.armR.rotateZ(fall*.46*k);
      bones.legR.rotateX((fall*.9-launch*.23)*k);bones.legL.rotateX(-fall*.76*k);
      bones.footR.rotateX(fall*.24*k);bones.footL.rotateX(fall*.22*k);
    }
    if(grounded&&compression>0&&(steer||name==='Land')){
      const settle=sin(compression*PI)*Math.min(1,compression*3)*k;
      b.position.y-=.135*settle;
      b.rotateX(.15*settle);bones.head.rotateX(-.18*settle);
      bones.armL.rotateZ(-.27*settle);bones.armR.rotateZ(.27*settle);
    }
    if(recoil>0&&name!=='Death'&&name!=='Dodge'){
      b.rotateX(-.19*recoil*k);b.position.z-=.105*recoil*k;
      bones.head.rotateX(.135*recoil*k);
    }
    if(name==='HeavyAttack'||name==='ChargedAttack'||name==='ShoulderCharge'){
      const wind=sin(PI*clamp(phase/(name==='HeavyAttack'?.4:.625),0,1));
      b.rotateY(-wind*.24*k);b.position.y-=wind*.08*k;
      glow=Math.max(glow,wind*.69);
    }
    brake=Math.max(0,brake-dt*4.3);launch=Math.max(0,launch-dt*8);
    compression=Math.max(0,compression-dt*4.7);
    recoil*=exp(-dt*16);glow*=exp(-dt*7);
  }

  // Pooled stone, ember and glass splinters. Each burst follows a ballistic arc
  // and a short, damped bounce. New events recycle the oldest slots.
  const temp=new THREE.Object3D(),tint=new THREE.Color();
  function batch(geometry,material,size){
    const mesh=new THREE.InstancedMesh(geometry,material,size);
    mesh.frustumCulled=false;mesh.count=0;mesh.visible=false;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    kit.add(mesh);return mesh;
  }
  function add(mesh,color){
    temp.updateMatrix();mesh.setMatrixAt(mesh.count,temp.matrix);
    mesh.setColorAt(mesh.count++,tint.setHex(color));
  }
  function flush(mesh){
    mesh.visible=mesh.count>0;
    if(mesh.visible)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
  }
  const rocks=batch(new THREE.DodecahedronGeometry(.62),new THREE.MeshStandardMaterial({
    roughness:.74,metalness:.15,flatShading:true
  }),96);
  const sparks=batch(new THREE.OctahedronGeometry(.76),new THREE.MeshBasicMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.89
  }),96);
  const pool=Array.from({length:96},()=>({life:0}));
  const tones=[0,0xff9a48,0x7efaff,0xc099ff,0xff7647,0,0x58eaff,0xff8440,0x84baff,0xffd983,0xffc87f];
  let cursor=0;
  function burst(p,n,energy,bright,base=p.y){
    if(reduceHeroEffects.matches)return;
    const total=Math.ceil(n*[.37,.68,1][graphics.tier]);
    for(let j=0;j<total;j++){
      const id=cursor++%pool.length,s=pool[id],angle=id*2.4;
      const speed=energy*(.6+1.7*(id%11)/10);
      s.life=.37+.42*(id%7)/6;s.age=0;
      s.x=p.x;s.y=p.y+.064;s.z=p.z;s.base=base;
      s.vx=sin(angle)*speed;s.vz=cos(angle)*speed;s.vy=energy*(1.34+id%5*.58);
      s.light=id%3===1;s.size=(.066+id%4*.033)*energy;
      s.color=s.light?bright:id%2?0x726579:0x484056;
    }
  }
  function scatter(dt){
    rocks.count=sparks.count=0;
    for(const s of pool){
      if(s.life<=0)continue;
      s.age+=dt;
      if(s.age>=s.life){s.life=0;continue;}
      s.vy-=dt*15;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;
      if(s.y<s.base){
        s.y=s.base+.01;s.vy=Math.max(0,-s.vy*.24);s.vx*=.62;s.vz*=.62;
      }
      const w=s.size*Math.min(1,3*(1-s.age/s.life));
      temp.position.set(s.x,s.y,s.z);
      temp.rotation.set(s.age*6,s.x,s.age*9);
      temp.scale.set(w,s.light?w*2.3:w*.75,w*.74);
      add(s.light?sparks:rocks,s.color);
    }
    flush(rocks);flush(sparks);
  }

  // On broad fixed floors only, stamp a short-lived fracture with a dark bevel
  // and mineral seams. Suspended platforms must never look wider than they are.
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const pen=canvas.getContext('2d');
  pen.translate(128,128);pen.lineJoin='round';
  for(let i=0;i<11;i++){
    pen.rotate(PI*2/11);const length=87+28*sin(i*7);
    for(const [width,color] of [[5,'#080616dc'],[1.65,'#fff3ccda']]){
      pen.strokeStyle=color;pen.lineWidth=width;
      pen.beginPath();pen.moveTo(0,0);
      for(let j=1;j<=8;j++){
        const x=length*j/8,y=sin(13*i+7*j)*10+cos(j*4)*6;
        pen.lineTo(x,y);
        if(j===4||j===6){
          pen.lineTo(x+8,y+12);pen.lineTo(x+20,y+18);pen.moveTo(x,y);
        }
      }
      pen.stroke();
    }
  }
  const crackMap=new THREE.CanvasTexture(canvas);
  const plane=new THREE.PlaneGeometry(1,1);
  const prints=Array.from({length:4},()=>{
    const mesh=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({
      map:crackMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
    }));
    mesh.visible=false;mesh.rotation.x=-PI/2;kit.add(mesh);
    return {mesh,age:0};
  });
  let printIndex=0;
  function stamp(p,size,c){
    if(reduceHeroEffects.matches||starEcho||eclipse||stage===2&&mirrorTemple.hall!==1||
        deepRoom?.pass||stage===6||stage===9||p.y>.03)return;
    const mark=prints[printIndex++%prints.length],m=mark.mesh;
    mark.age=0;mark.size=size;
    m.position.set(p.x,p.y+.034,p.z);m.rotation.z=printIndex*2.4;
    m.material.color.setHex(c);m.scale.setScalar(.2);m.visible=true;
  }
  function fade(dt){
    for(const mark of prints){
      const m=mark.mesh;if(!m.visible)continue;
      const age=mark.age+=dt;
      m.scale.setScalar(mark.size*Math.min(1,.26+age*6.8));
      m.material.opacity=.84*Math.max(0,1-age/1.38)**2;
      if(age>=1.38)m.visible=false;
    }
  }


  // Hand trails use actual fist sockets, sampled after the mixer and the follow-through.
  // A tapered double-sided strip preserves the punched arc as the camera turns.
  function makeTrail(bone){
    const n=12,samples=Array.from({length:n},()=>new THREE.Vector3());
    const geo=new THREE.BufferGeometry(),verts=new THREE.BufferAttribute(new Float32Array(n*6),3);
    verts.setUsage(THREE.DynamicDrawUsage);
    const uv=[],idx=[];
    for(let i=0;i<n;i++){
      uv.push(i/(n-1),0,i/(n-1),1);
      const k=i*2;
      if(i)idx.push(k-2,k-1,k,k,k-1,k+1);
    }
    geo.setAttribute('position',verts);
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);
    const ink={value:new THREE.Color()},light={value:0};
    const ribbon=new THREE.Mesh(geo,new THREE.ShaderMaterial({
      uniforms:{ink,light},transparent:true,side:THREE.DoubleSide,depthWrite:false,
      blending:THREE.AdditiveBlending,
      vertexShader:`varying vec2 st;
        void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 st;uniform vec3 ink;uniform float light;
        void main(){
          float d=abs(st.y*2.-1.);
          float hot=exp(-d*9.);
          float edge=exp(-abs(d-.68)*24.);
          vec3 col=mix(ink,vec3(1.,.94,.73),hot);
          gl_FragColor=vec4(col,(.21+.64*hot+.25*edge)*(1.-d*d)*light*pow(1.-st.x,1.6));
        }`
    }));
    ribbon.material.forceSinglePass=true;ribbon.visible=false;ribbon.frustumCulled=false;
    kit.add(ribbon);
    let count=0,energy=0,delay=0;
    function reset(){count=energy=delay=0;ribbon.visible=false;}
    function draw(dt,active,power,color){
      if(!dt)return;
      energy=active?1:Math.max(0,energy-dt*6);
      if(!energy){reset();return;}
      delay+=dt;
      if(delay<1/90&&count>1)return;
      delay=0;
      bone.getWorldPosition(point);
      if(count&&samples[0].distanceToSquared(point)>16)count=0;
      for(let i=Math.min(n-1,count);i>0;i--)samples[i].copy(samples[i-1]);
      samples[0].copy(point);
      count=Math.min(n,count+1);
      ribbon.visible=count>1;
      ink.value.setHex(color);light.value=energy*power;
      for(let i=0;i<count;i++){
        const p=samples[i],w=(1-i/n)*.34*power;
        const x=w*cos(hero.rotation.y)*.55,z=-w*sin(hero.rotation.y)*.55;
        verts.setXYZ(i*2,p.x-x,p.y-w,p.z-z);
        verts.setXYZ(i*2+1,p.x+x,p.y+w,p.z+z);
      }
      geo.setDrawRange(0,(count-1)*6);verts.needsUpdate=true;
    }
    return {draw,reset};
  }
  const left=makeTrail(bones.fistL),right=makeTrail(bones.fistR);
  // Frangible seams live on the peripheral masonry, outside the movement lane.
  // Intact facets and the bases left after fracture share one draw call.
  const outcrops=batch(new THREE.OctahedronGeometry(1),new THREE.MeshStandardMaterial({
    flatShading:true,metalness:.42,roughness:.34,emissive:0x151025
  }),64);
  const nodes=[];
  let zone=null;
  function drawNodes(){
    outcrops.count=0;
    for(const {pos,broken} of nodes){
      for(let j=-2;j<=2;j++){
        const h=(.74-.18*abs(j))*(broken?.15:1);
        temp.position.set(pos.x+.095*abs(j)*Math.sign(pos.x),h*.42,pos.z+j*.29);
        temp.scale.set(.29,h,.24);
        temp.rotation.set(j*.24,1.9*j,.32*Math.sign(pos.x));
        add(outcrops,broken||abs(j)===2?0x62536b:j?0x78658c:tones[stage]);
      }
    }
    flush(outcrops);
  }
  function syncRoom(){
    const key=stage===1||stage===4&&!eclipse?court:
      (stage===7&&!deepRoom?.pass||stage===8)?deepRoom:null;
    if(key===zone)return;
    resetMotion();zone=key;nodes.length=0;
    if(key){
      const x=stage===1?11.47:stage===4?10.74:stage===8?8.07:15.9;
      const z=stage===1?-1.5:stage===4?arena.centerZ:deepRoom.z;
      for(const sign of [-1,1])for(const off of [-7.3,0,7.3]){
        nodes.push({pos:new THREE.Vector3(x*sign,0,z+off),broken:false});
      }
    }
    drawNodes();
  }
  function fracture(p,r){
    if(!zone)return;
    let changed=false;
    for(const node of nodes){
      if(node.broken||node.pos.distanceToSquared(p)>r*r)continue;
      node.broken=changed=true;
      burst(node.pos,25,1.36,tones[stage]);
    }
    if(changed){
      drawNodes();
      if(audio?.state==='running'&&fxOn&&!document.hidden)grit(audio.currentTime+.03,.26,.19,2850);
    }
  }

  // The original gameplay events own the timings. Sound is routed through
  // the existing effects gain rather than creating another audio context.
  let soundAt=-Infinity;
  function tread(strength){
    if(audio?.state!=='running'||!fxOn||document.hidden)return;
    const at=audio.currentTime+.01;
    if(at<soundAt+.105&&strength<1)return;
    soundAt=at;
    const hard=stage===2||stage===6||stage===9;
    tone(fxGain,at,hard?124:91,.15,.16*strength,'sine',hard?56:31);
    grit(at,.089,.085*strength,hard?1900:720);
  }
  function takeOff(){
    if(!enabled())return;
    launch=1;compression=0;
    burst(hero.position,10,.68,tones[stage]);
  }
  function land(velocity){
    if(!enabled())return;
    const force=clamp(velocity/6.5,.42,1.54);
    compression=Math.min(1,force);launch=0;stride=0;
    burst(hero.position,25,force,tones[stage]);
    if(force>.86)stamp(hero.position,1.94*force,tones[stage]);
    tread(force);
  }
  function strike(step,kind,landed){
    if(!enabled())return;
    const heavy=step===3,p=hero.position;
    const range=kind==='dive'||kind==='armour'?0:heavy?1.74:1.15;
    point.set(p.x-range*sin(hero.rotation.y),p.y,p.z-range*cos(hero.rotation.y));
    if(heavy)fracture(point,kind==='dive'?3.1:1.52);
    if(!landed&&kind!=='dive')return;
    glow=heavy?1:.52;recoil=heavy?1:.45;
    if(heavy){
      stamp(point,2.84,0xffaa53);
      burst(point,29,1.4,0xffb661);
    }
  }
  function rupture(radius){
    if(!enabled())return;
    fracture(hero.position,radius);
    stamp(hero.position,Math.min(radius*1.5,5.8),0xffa554);
  }
  function render(dt,name,phase,awake,quiet){
    syncRoom();
    if(quiet){resetMotion();return;}
    if(awake!==awakeBefore){
      awakeBefore=awake;
      if(!awake){
        // Scatter visual fragments from the six armour sockets on reversion.
        for(const bone of [bones.handL,bones.handR,bones.armL,bones.armR,bones.body,bones.head]){
          bone.getWorldPosition(point);burst(point,8,.77,0xe7acff,hero.position.y);
        }
      }
    }
    if(travel>0&&(name==='Run'||name==='Walk'||name==='Push')){
      stride+=travel;
      const distance=name==='Run'?1.28:name==='Push'?.72:1.04;
      if(stride>=distance){
        stride-=distance;side*=-1;
        (side===1?bones.footL:bones.footR).getWorldPosition(point);
        point.y=hero.position.y;
        burst(point,awake?13:7,awake?.68:.43,awake?0xffcc67:tones[stage]);
        tread(awake?.67:name==='Run'?.43:.28);
      }
    }
    const both=name==='GroundSlam'||name==='Awakening'||name==='ArmorCounter'||name==='DodgeCounter';
    const light=name==='LightAttack1'||name==='LightAttack2';
    const heavy=name==='HeavyAttack'||name==='ChargedAttack'||name==='AerialAttack'||name==='ShoulderCharge';
    const attack=phase<.82&&(light||heavy||both);
    const weight=(awake?1.32:1)*(heavy?1.48:1);
    left.draw(dt,attack&&(both||name==='LightAttack1'),weight,awake?0xc586ff:0x41e9ff);
    right.draw(dt,attack&&(both||name!=='LightAttack1'),weight,awake?0xffce5e:heavy?0xff802e:0x63bfff);
    scatter(dt);fade(dt);
  }
  function resetMotion(){
    restorePose();valid=awakeBefore=false;
    travel=speed=turn=brake=glow=launch=compression=recoil=stride=0;
    left.reset();right.reset();
    for(const s of pool)s.life=0;
    rocks.visible=sparks.visible=false;rocks.count=sparks.count=0;
    for(const mark of prints)mark.mesh.visible=false;
  }
  function clear(){
    resetMotion();zone=null;nodes.length=0;drawNodes();soundAt=-Infinity;
  }
  return {takeOff,land,strike,rupture,applyPose:pose,restorePose,render,resetMotion,clear,
    get glow(){return glow;},get broken(){return nodes.filter(n=>n.broken).length;}};
}
