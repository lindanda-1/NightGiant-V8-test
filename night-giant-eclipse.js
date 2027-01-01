// V8.5 · 蚀日之眼. Arena coordinates share the guard room's X axis.
// The chapter checkpoint is deliberately separate from the saved campaign.
let eclipse=null,eclipseDelay=0;

function exitGuards(){
  clearSentinelCast(0);
  eclipseDelay=0;
  eclipse?.dispose();
  eclipse=null;
}

function beginEclipse(practice){
  exitGuards();
  court?.dispose();court=null;
  guardRoom.visible=false;
  pairPicker.hidden=true;
  resetInput();clearLevelActions();brawl.reset();battleClock.reset();
  encounter.hidden=true;finished=guardOpen=false;
  for(const guard of guards){
    guard.hp=0;guard.body.visible=guard.warning.visible=false;
    guard.knockback=null;
  }
  heroHp=hpMax;refreshHealth();hitGrace=0;
  grounded=true;jumpSpeed=coyoteTime=0;
  hero.position.set(2.65,0,arena.centerZ+7.4);
  hero.rotation.y=0;
  aimMarker.visible=true;skills.style.display='';
  eclipse=createEclipse(practice);
  resetOrbit();
  playMotion('Idle');
  document.querySelector('#hud h1').textContent='04   蚀日之眼';
  cue('temple-awake');
  toast(practice?'独立挑战 · 不改变主线存档':'日蚀降临 · 生命已恢复');
}

function createEclipse(practice){
  const center=arena.centerZ,eyeZ=-5.65,radius=10.3;
  const p=hero.position;
  const view={distance:22,portraitFit:16.8,pitch:.84,min:7,max:46};
  const mirrors=[{x:0,z:4.15},{x:-5.65,z:.12},{x:5.65,z:.12}];
  const art=eclipseTemple(mirrors,eyeZ,center);
  let state='rise',age=0,time=0,broken=0,misses=0,elapsed=0;
  let dirX=0,dirZ=1,target=null,pulse=0,waveRadius=0,crossed=false;
  let freeze=0,interrupts=0;
  const flare={x:0,z:0,radius:2.1};
  let lastMirror=null;
  const locked=()=>state==='rise'||state==='collapse';
  const range=()=>Math.hypot(p.x,p.z-center-eyeZ);
  const iris={hp:1,body:{position:{x:0,z:center+eyeZ}}};
  const trackSeconds=()=>[2.65,2.25,1.95][broken];
  const aimSeconds=()=>[1.2,1.04,.93][broken];
  function transition(phase){
    state=phase;age=0;
    freeze=0;
    if(phase==='track')cue('warn-sweep');
    if(phase==='lock'){
      flare.x=p.x;flare.z=p.z-center;
      cue(target?'counter':'eclipse-lock');
    }
    if(phase==='wave'){
      crossed=false;waveRadius=0;
      cue('warn-pulse');
    }
  }
  function move(dx,dz){
    if(locked())return 0;
    let x=p.x+dx,z=p.z-center+dz;
    if(state!=='exit'){
      const distance=Math.hypot(x,z-eyeZ);
      if(distance<1.65){
        const angle=Math.atan2(x,z-eyeZ);
        x=Math.sin(angle)*1.65;z=eyeZ+Math.cos(angle)*1.65;
      }
    }
    const factor=Math.min(1,radius/(Math.hypot(x,z)||1));
    x*=factor;z*=factor;
    const moved=Math.hypot(x-p.x,center+z-p.z)>.00001;
    p.x=x;p.z=center+z;
    return moved?1:0;
  }
  // Both the warning strip and its hit test use the direction frozen at lock.
  function aim(){
    const d=range();
    dirX=p.x/d;dirZ=(p.z-center-eyeZ)/d;
    target=null;
    for(const m of mirrors){
      if(m.lit)continue;
      const along=m.x*dirX+(m.z-eyeZ)*dirZ;
      const side=Math.abs(m.x*dirZ-(m.z-eyeZ)*dirX);
      if(along>0&&along<=d+1.48&&side<=1.48){
        target=m;break;
      }
    }
  }
  function fire(now){
    impact?.emit('laser',0,center+eyeZ,now,870,0xff3623,target?Math.hypot(target.x,target.z-eyeZ):22,Math.atan2(dirX,dirZ));
    if(target){
      // A correct reflection still works when the player dodges the flare.
      if(broken&&Math.hypot(p.x-flare.x,p.z-center-flare.z)<flare.radius){
        sentinelStrike(now);
        if(finished)return;
      }
      lastMirror=target;target.lit=true;broken++;
      cue('eclipse-reflect');haptic([15,35,30]);
      combatContact('ward',target.x,center+target.z,now);
      shatter(0,center+eyeZ,now,0x56edff);
      transition('return');
    }else{
      misses++;cue('skill-flame');
      const z=p.z-center-eyeZ;
      if(p.x*dirX+z*dirZ>0&&Math.abs(p.x*dirZ-z*dirX)<1.06)sentinelStrike(now);
      transition('miss');
    }
  }
  const pulseCount=()=>broken+(expedition.moon?1:0);
  function nextPulse(){
    if(pulse<pulseCount()){
      pulse++;transition('wave');
    }else{
      transition('rest');
    }
  }
  function finish(now){
    transition('collapse');resetInput();
    cue('temple-phase');haptic([40,60,70]);
    combatContact('flame',0,center+eyeZ,now);
    shatter(0,center+eyeZ,now,0xffc361);
    aimMarker.visible=false;
  }
  function strike(heavy,now){
    const facing=(p.x*Math.sin(hero.rotation.y)+(p.z-center-eyeZ)*Math.cos(hero.rotation.y))/range();
    if(range()>(heavy?3.15:2.66)||facing<.22)return false;
    if(state==='open'&&heavy)finish(now);
    else if(!locked()&&state!=='exit'){
      combatContact('ward',0,center+eyeZ,now);
      if(state!=='open')toast('日冕护盾 · 先点亮三面棱镜');
    }
    return true;
  }
  function skill(type,now){
    if(type==='slam'){
      slamEffect(now);
      if(state==='wave'){
        interrupts++;nextPulse();cue('shatter');toast('震地化解了一道金环');
      }else if(state==='track'){
        if(duel?.resistSlam(iris,now))return;
        freeze=1.6;toast('蓄力减缓 · 趁现在移动到蓝环');
      }else toast(state==='open'?'暗焰或第三拳可以击破瞳心':'金环出现时，震地可打散它');
      return;
    }
    const ready=state==='open'&&range()<=7.15;
    if(ready)hero.rotation.y=Math.atan2(p.x,p.z-center-eyeZ);
    flameEffect(now);
    if(ready)finish(now);
    else if(state!=='exit')toast(state==='open'?'再靠近一点，瞳心才在射程内':'三次反射后，日冕护盾才会破碎');
  }
  function hud(){
    const hint={
      rise:'站进蓝色棱镜环，借敌人的光破盾。',
      track:target?'光线变蓝了！站稳，等它锁定。':'快到未点亮的蓝环上，引光破盾。',
      lock:target?(broken?'反射已锁定！立刻离开脚下的红圈。':'棱镜已锁定，准备反射！'):'红线锁定！横移、闪避或开石甲。',
      miss:'站到蓝环上，或躲到蓝色棱镜后面。',
      return:broken===3?'日冕破碎！靠近落下的眼睛。':'准备跳过金环，也可以震地打散。',
      wave:'金环 '+pulse+'/'+pulseCount()+' · 靠近时起跳或震地！',
      rest:'寻找下一座蓝色棱镜。',
      open:range()<=7.15?'瞳心暴露！用暗焰或第三拳终结。':'靠近眼睛，再释放暗焰冲击。',
      collapse:'光明回来了！',
      exit:'沿着金光，走入北边的太阳门。'
    }[state];
    const line=(practice?'练习 · ':'')+'反射 '+broken+'/3   '+(state==='track'?'追踪 '+Math.ceil((trackSeconds()-age+freeze)*10)/10+' 秒':
      state==='lock'?'锁定 '+Math.ceil((aimSeconds()-age)*10)/10+' 秒':state==='open'?'破盾剩余 '+Math.ceil(5.5-age)+' 秒':'日蚀祭坛');
    if(tip.textContent!==hint)tip.textContent=hint;
    if(progress.textContent!==line)progress.textContent=line;
  }
  function update(dt,now){
    time+=dt;
    if(state!=='exit'&&!locked())elapsed+=dt;
    if(state==='track'&&!freeze&&duel?.engage(iris,now,'eye',0))dt=0;
    const hold=Math.min(dt,freeze);
    freeze-=hold;age+=dt-hold;
    if((state==='rise'&&age>=1.8)||(state==='rest'&&age>=1.9)||(state==='miss'&&age>=1.51))transition('track');
    if(state==='track'){
      aim();
      if(age>=trackSeconds())transition('lock');
    }else if(state==='lock'&&age>=aimSeconds()){
      fire(now);
    }else if(state==='return'&&age>=.97){
      target=null;
      if(broken===3){transition('open');cue('shatter');}
      else{pulse=1;transition('wave');}
    }else if(state==='wave'){
      waveRadius=1.1+Math.max(0,age-.54)*8.6;
      if(!crossed&&range()<=waveRadius+.28){
        crossed=true;
        if(p.y<shockwaveHeight)sentinelStrike(now);
      }
      if(waveRadius>16.5)nextPulse();
    }else if(state==='open'&&age>=5.5){
      lastMirror.lit=false;broken=2;transition('rest');
      toast('日冕正在复原！重新引导最后一束光。');
    }else if(state==='collapse'&&age>=2.13){
      guardOpen=true;transition('exit');
      cue('door');toast('蚀日之眼已击破 · 太阳门开启');
    }else if(state==='exit'&&Math.hypot(p.x,p.z-center+8.92)<1.76){
      completeLevel(4);return;
    }
    impact?.sun(state,center+eyeZ,waveRadius,age/aimSeconds());
    art.draw({time,state,age,dirX,dirZ,target,waveRadius,broken,freeze,flare,
      fraction:state==='track'?age/trackSeconds():state==='lock'?age/aimSeconds():0});
    hud();
  }
  function frame(look){
    const close=1-THREE.MathUtils.smoothstep(orbitDistance,view.min,view.distance);
    look.set(0,.9,center-.65).lerp(p,.25+close*.65);
    // Keep the near edge clear of the lower control cluster on short displays.
    if(innerHeight<680){
      const sx=Math.sin(orbitYaw),sz=Math.cos(orbitYaw);
      const dx=p.x-look.x,dz=p.z-look.z;
      const near=Math.max(0,dx*sx+dz*sz-4.14);
      const right=innerWidth>innerHeight?Math.max(0,dx*sz-dz*sx-4.38):0;
      look.x+=near*sx+right*sz;
      look.z+=near*sz-right*sx;
    }
    look.y=1.25+.32*p.y;
    scene.fog.near=orbitDistance+4;scene.fog.far=orbitDistance+32;
  }
  function result(){
    const flawless=misses===0&&heroHp===hpMax;
    return (flawless?'完美折光！':'太阳门已开启。')+'反射 3 次，震散 '+interrupts+' 道金环。'+
      '日蚀战用时 '+Math.ceil(elapsed)+' 秒。'+(practice?'本次为独立练习。':'驿风还在等你。');
  }
  update(0,battleClock.now());
  return {practice,view,move,skill,strike,update,frame,result,dispose:art.dispose,
    get state(){return state;},get locked(){return locked();},get broken(){return broken;},
    get aligned(){return !!target;},get waveRadius(){return waveRadius;},get pulse(){return pulse;}};
}

// Etched floor, solar atmosphere and iris are generated once, on entry only.
function eclipseSky(){
  return echoPaint(1024,(c,rnd)=>{
    const dusk=c.createLinearGradient(0,0,0,512);
    for(const [stop,color] of [[0,'#0e112c'],[.2,'#673462'],[.34,'#ed6853'],[.43,'#ffd693'],[.53,'#ab4240'],[.74,'#421131'],[1,'#090e23']])
      dusk.addColorStop(stop,color);
    c.fillStyle=dusk;c.fillRect(0,0,512,512);
    for(let i=0;i<1600;i++){
      const x=rnd()*512,y=rnd()*512;
      c.fillStyle=i%4?'#fff7e6a1':'#ffb56ba6';
      c.fillRect(x,y,.2+rnd()*.78,.5);
      if(i%49===0){c.fillRect(x-2,y,4,.4);c.fillRect(x,y-2,.35,4);}
    }
    for(let i=0;i<250;i++){
      const x=rnd()*710-95,y=56+rnd()*334;
      c.beginPath();
      c.ellipse(x,y,24+rnd()*113,.5+rnd()*6,-.13,0,Math.PI*2);
      c.fillStyle=i%4?'#ffcb8511':'#59185420';c.fill();
    }
    for(let j=0;j<5;j++){
      c.beginPath();c.moveTo(0,512);
      for(let x=0;x<=512;x+=2){
        const y=237+j*35+17*Math.sin(x*.03+j)+8*Math.sin(x*.11+j)+16*(rnd()-.5);
        c.lineTo(x,y);
      }
      c.lineTo(512,512);c.fillStyle=['#ab43468f','#962748af','#571938cc','#26132acc','#100e27d9'][j];c.fill();
    }
  });
}
function eclipseInlay(){
  return echoPaint(1024,(c,rnd)=>{
    c.translate(256,256);
    const grad=c.createRadialGradient(0,0,0,0,0,253);
    for(const [t,h] of [[0,'#4f4562'],[.53,'#292439'],[.88,'#434255'],[1,'#1f142a']])grad.addColorStop(t,h);
    c.fillStyle=grad;c.fillRect(-256,-256,512,512);
    function arc(r,a,b,color,width){
      c.beginPath();c.arc(0,0,r,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
    const tau=Math.PI*2;
    for(let j=0;j<6;j++){
      const count=(j+1)*6,span=tau/count;
      for(let i=0;i<count;i++){
        const a=(i+j*.5)*span;
        arc(22+j*42,a+.005,a+span-.005,i%2?'#1d1730aa':'#47344a7a',41);
        arc(21+j*42,a+.008,a+span-.008,i%2?'#514d72a0':'#2b263cb0',39.6);
      }
    }
    for(let i=0;i<26000;i++){
      c.fillStyle=i%3?'#dec8be19':'#0a142d52';c.fillRect(rnd()*512-256,rnd()*512-256,.55+rnd(),.8);
    }
    for(const r of [21,24,61,87,127,130,190,196,222,227,242,247])
      arc(r,0,tau,r===242?'#ffe3a4':'#c99068ae',r===242?1.65:.64);
    for(let j=0;j<96;j++){
      c.rotate(tau/96);c.fillStyle=j%4?'#be8667':'#ffe59a';c.fillRect(-.48,228,1,j%4?4:10);
      if(j%6)continue;
      for(const d of [0,139]){
        c.beginPath();c.moveTo(-12,d+37);c.lineTo(0,d+79);c.lineTo(12,d+37);c.lineTo(0,d+14);c.closePath();
        c.fillStyle='#17142f87';c.fill();c.strokeStyle='#f4b07690';c.lineWidth=.82;c.stroke();
        c.fillStyle='#e2af73';c.fillRect(-1.6,d+34,3.2,3.2);
      }
    }
  });
}
function eclipseIris(){
  return echoPaint(512,(c,rnd)=>{
    c.translate(256,256);
    const g=c.createRadialGradient(0,0,0,0,0,256);
    for(const [t,col] of [[0,'#fff4a2'],[.23,'#fffad5'],[.42,'#ffce36'],[.65,'#fb5119'],[.86,'#900e27'],[.95,'#240a23'],[1,'#ffcc70']])g.addColorStop(t,col);
    c.fillStyle=g;c.fillRect(-256,-256,512,512);
    for(let i=0;i<850;i++){
      c.rotate(.071);
      c.beginPath();c.moveTo(0,18+rnd()*163);c.quadraticCurveTo(42*(rnd()-.5),168,0,188+rnd()*63);
      c.strokeStyle=i%3?'#fff49567':'#6f0d284e';c.lineWidth=rnd()*3;c.stroke();
    }
    c.resetTransform();c.translate(256,256);
    c.beginPath();c.moveTo(0,-203);c.quadraticCurveTo(118,0,0,203);c.quadraticCurveTo(-118,0,0,-203);
    c.fillStyle='#10051a';c.fill();c.strokeStyle='#fff9ac';c.lineWidth=7;c.stroke();
    c.fillStyle='#fffff6dd';c.beginPath();c.arc(-23,-83,22,0,Math.PI*2);c.fill();
  });
}

function eclipseTemple(mirrors,eyeZ,center){
  const pi=Math.PI,tau=2*pi;
  const oldSky=scene.background,oldFog=scene.fog;
  const sky=eclipseSky(),floorMap=eclipseInlay(),iris=eclipseIris();
  scene.background=sky;scene.fog=new THREE.Fog(0x62263f,27,55);
  const root=new THREE.Group();root.position.z=center;scene.add(root);
  const owned=new Set([sky,floorMap,iris]);
  function keep(m){owned.add(m);return m;}
  const flat=color=>keep(new THREE.MeshBasicMaterial({color,toneMapped:false}));
  const gold=flat(0xffcb69),pearls=flat(0xfff2bc),blue=flat(0x52eaff),fire=flat(0xff5126);
  const stone=keep(mat(0x2b182c,.47)),bronze=keep(mat(0xa86236,.64)),brass=keep(mat(0xe0a34e,.52));
  function add(parent,o,x=0,y=0,z=0){
    o.position.set(x,y,z);parent.add(o);return o;
  }
  const group=(parent,x,y,z)=>add(parent,new THREE.Group(),x,y,z);
  const mesh=(parent,geo,m,...coords)=>add(parent,new THREE.Mesh(geo,m),...coords);
  const bar=(parent,m,x,y,z,w,h,d)=>mesh(parent,new THREE.BoxGeometry(w,h,d),m,x,y,z);
  function ring(parent,m,r,t,flat=true,y=0){
    const obj=mesh(parent,new THREE.TorusGeometry(r,t,7,64),m,0,y,0);
    if(flat)obj.rotation.x=-pi/2;
    return obj;
  }
  function glow(parent,x,y,z,size,color,opacity){
    const light=add(parent,new THREE.Sprite(new THREE.SpriteMaterial({map:beamGlow,color,opacity,
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})),x,y,z);
    light.scale.setScalar(size);return light;
  }
  const base=group(root);
  const tile=keep(new THREE.MeshStandardMaterial({map:floorMap,roughness:.62,metalness:.19,
    emissive:0x8c779f,emissiveMap:floorMap}));
  const floor=mesh(base,new THREE.CircleGeometry(10.94,96),tile);
  floor.rotation.x=-pi/2;floor.receiveShadow=true;
  mesh(base,new THREE.CylinderGeometry(10.98,9.5,2.4,80),stone,0,-1.24,0);
  ring(base,brass,10.95,.17);ring(base,gold,10.72,.038);
  for(let i=0;i<36;i++){
    const a=tau*i/36,x=Math.sin(a),z=Math.cos(a),r=13+1.62*Math.cos(i*2);
    const top=z<-.55?2.8+Math.sin(i*9)*2.5:-.38;
    const h=4+6*Math.abs(Math.cos(i*3.7));
    mesh(base,new THREE.CylinderGeometry(.61,1.17,h,7),stone,x*r,top-h/2,z*r);
    mesh(base,new THREE.CylinderGeometry(.78,.78,.24,7),bronze,x*r,top,z*r);
    const altar=mesh(base,new THREE.OctahedronGeometry(.45),i%3?gold:fire,x*r,top+.67,z*r);
    altar.scale.y=1.45;
    for(let k=0;k<3;k++){
      const shard=mesh(base,new THREE.OctahedronGeometry(.61+k*.25),k===1?bronze:stone,
        x*(r+2+k*1.4),-4+5*Math.sin(a*8+k),z*(r+2+k*1.4));
      shard.scale.y=2.25;shard.rotation.z=i*.53;
    }
  }
  mergeByMaterial(base,true,false);
  const dustData=[];
  for(let i=0;i<780;i++)dustData.push(16*Math.cos(i*1.713),9*Math.sin(i*9.128),16*Math.sin(i*2.1));
  const dust=add(root,new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(dustData,3)),
    new THREE.PointsMaterial({map:beamGlow,color:0xffac50,size:.27,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));
  // The coronal clockwork faces the camera while its iris tracks the player.
  const sunDisk=group(root,0,3.6,eyeZ),wheel=group(sunDisk);
  glow(sunDisk,0,0,-.46,17,0xff650f,.9);
  mesh(wheel,new THREE.CylinderGeometry(2.45,2.12,.55,64),stone).rotation.x=pi/2;
  for(const [r,w,m] of [[1.54,.16,brass],[1.81,.036,pearls],[2.18,.15,bronze],[2.41,.065,gold],[2.88,.038,gold]]){
    ring(wheel,m,r,w,false).position.z=.34;
  }
  for(let i=0;i<48;i++){
    const a=tau*i/48,x=Math.sin(a),y=Math.cos(a),major=i%6===0;
    const blade=mesh(wheel,new THREE.OctahedronGeometry(major?.39:.136),major?brass:i%2?gold:fire,x*2.73,y*2.73,.21);
    blade.scale.y=major?3.52:3.2;blade.rotation.z=-a;
    bar(wheel,pearls,x*2,y*2,.32,.064,.19,.08).rotation.z=-a;
  }
  mergeByMaterial(wheel,false,false);
  const pupil=group(sunDisk,0,0,.6);
  const face=mesh(pupil,new THREE.CircleGeometry(1.53,64),
    keep(new THREE.MeshBasicMaterial({map:iris,toneMapped:false})));
  const lids=[];
  for(const side of [-1,1]){
    const wing=group(sunDisk,side*1.65,0,.23);
    for(let i=0;i<6;i++){
      const a=side*(.48+i*.19),x=side*(1.31+i*.46),y=1.21-i*.46;
      const feather=mesh(wing,new THREE.OctahedronGeometry(.54),i%2?brass:bronze,x,y,-.55);
      feather.scale.set(.68,4.65-i*.24,.69);feather.rotation.z=-a;
      bar(wing,i%2?gold:pearls,x,y,-.156,.063,3.74-i*.29,.05).rotation.z=-a;
    }
    mergeByMaterial(wing,false,false);lids.push(wing);
  }
  const locks=[];
  for(let i=0;i<3;i++){
    const lock=group(sunDisk,(i-1)*1.1,-2.52,.74);
    mesh(lock,new THREE.OctahedronGeometry(.48),blue).scale.y=1.26;
    bar(lock,brass,0,0,-.15,.76,.76,.1).rotation.z=pi/4;locks.push(lock);
  }
  const mark=group(root,0,.054,eyeZ);
  ring(mark,gold,1.79,.046);
  const pool=add(mark,visual(new THREE.CircleGeometry(1.74,48),0xf05026,.33));
  pool.rotation.x=-pi/2;
  const fires=[];
  for(const m of mirrors){
    const plate=group(root,m.x,.052,m.z);
    const rim=ring(plate,blue,1.47,.07);
    ring(plate,brass,1.72,.05);
    const gem=mesh(plate,new THREE.OctahedronGeometry(.63),blue,0,1.41,0);
    gem.scale.y=1.9;
    const cage=group(plate);
    for(let i=0;i<4;i++){
      const a=i*pi/2;
      bar(cage,pearls,1.38*Math.sin(a),.04,1.38*Math.cos(a),.45,.07,.33).rotation.y=a;
    }
    mergeByMaterial(cage,false,false);
    const light=glow(plate,0,.76,0,4.6,0x50e8ff,.56);
    fires.push({m,rim,gem,cage,light});
  }
  const ray=group(root,0,.11,eyeZ);
  const path=add(ray,visual(new THREE.PlaneGeometry(2.12,1),0xff2910,.4,false));
  path.rotation.x=-pi/2;
  const borders=group(ray);
  for(const side of [-1,1])bar(borders,pearls,side*1.04,.018,.5,.055,.035,1);
  mergeByMaterial(borders,false,false);
  const spine=bar(ray,fire,0,.026,.5,.12,.04,1);
  const bolt=group(root);
  const core=mesh(bolt,new THREE.CylinderGeometry(.12,.12,1,10),pearls);
  const glowRay=add(bolt,visual(new THREE.CylinderGeometry(.36,.36,1,10),0xff5834,.72));
  const up=new THREE.Vector3(0,1,0),beam=new THREE.Vector3();
  const wave=group(root,0,.14,eyeZ);
  ring(wave,pearls,1,.035);
  const ripple=add(wave,visual(new THREE.RingGeometry(.85,1.03,72),0xff8d1a,.71));
  ripple.rotation.x=-pi/2;
  const portal=group(root,0,.13,-8.92);
  const arch=group(portal,0,2.06,0);
  ring(arch,brass,2.21,.185,false);ring(arch,gold,2.04,.08,false);
  mesh(arch,new THREE.CircleGeometry(2,48),flat(0xffb043));
  glow(arch,0,0,.24,7,0xfff89c,.98);
  ring(portal,gold,1.8,.067);
  for(let i=0;i<6;i++){
    for(const s of [-1,1])bar(portal,gold,s*.25,.025,.61+i*1.37,.71,.03,.135).rotation.y=-s*.51;
  }
  mergeByMaterial(portal,false,false);
  const shock=add(root,visual(new THREE.RingGeometry(1,1.057,80),0xffce61),0,.19,eyeZ);
  shock.rotation.x=-pi/2;
  const smooth=THREE.MathUtils.smoothstep;
  const impact=group(root);
  const danger=mesh(impact,new THREE.CircleGeometry(1,48),keep(new THREE.MeshBasicMaterial({
    color:0xff3c19,transparent:true,opacity:.46,depthWrite:false
  })),0,0,0);
  danger.rotation.x=-pi/2;
  ring(impact,fire,1,.034);
  const closing=ring(impact,pearls,1,.025,true,.04);
  function draw({time,state,age,dirX,dirZ,target,waveRadius,broken,freeze,flare,fraction}){
    impact.visible=!!(state==='lock'&&target&&broken);
    impact.position.set(flare.x,.21,flare.z);
    impact.scale.setScalar(flare.radius);
    closing.scale.setScalar(Math.max(.025,1-fraction));
    const motion=reduceHeroEffects.matches?0:time;
    const rising=state==='rise',ending=state==='collapse',exposed=state==='open',gone=state==='exit';
    const loss=ending?smooth(age,.35,1.85):0;
    const arrival=rising?smooth(age,0,1.48):1;
    const hurt=state==='return'?Math.sin(Math.min(1,age/.97)*pi):0;
    dust.position.y=Math.sin(motion*.7);
    sunDisk.visible=!gone;
    const sinking=state==='return'&&broken===3?smooth(age,.17,.97):exposed||ending?1:0;
    sunDisk.position.y=3.95-2.01*sinking+.23*Math.sin(motion*2.12)+(1-arrival)*3;
    sunDisk.scale.setScalar((1-.38*sinking)*(.12+.88*arrival)*(1-loss)*(1-hurt*.16));
    sunDisk.quaternion.copy(camera.quaternion);
    wheel.rotation.z=motion*.174+(reduceHeroEffects.matches?0:loss*4);
    pupil.scale.y=.09+.91*(rising?smooth(age,.51,1.66):1)-hurt*.55;
    pupil.position.x=THREE.MathUtils.clamp(hero.position.x*.037,-.3,.3);
    face.material.color.setHex(exposed?0xaaffff:0xffffff);
    // Fold the wings as the third prism disarms the eye.
    const behind=hero.position.x*Math.sin(orbitYaw)+(hero.position.z-center-eyeZ)*Math.cos(orbitYaw)<-1;
    lids.forEach((o,i)=>{
      o.rotation.z=(i?1:-1)*(.11*Math.sin(motion*1.5)+.46*(1-arrival)+loss);
      o.scale.setScalar(1-sinking);
      o.visible=!behind&&!exposed&&!ending;
    });
    locks.forEach((o,i)=>{o.visible=i>=broken;});
    mark.visible=!gone;
    pool.material.opacity=exposed?.82:.32;
    for(const {m,rim,gem,cage,light} of fires){
      const active=target===m,lit=m.lit;
      rim.material=gem.material=lit?gold:active?pearls:blue;
      cage.rotation.y=motion*(active?1.54:.4);
      gem.rotation.y=motion*2;
      gem.position.y=lit?.43:1.57+.21*Math.sin(motion*2+m.x);
      gem.scale.setScalar(lit?.34:.94);gem.scale.y*=1.86;
      light.material.color.setHex(lit?0xff9121:0x38eaff);
      light.material.opacity=active?.97:lit?.36:.65;
    }
    ray.visible=state==='track'||state==='lock'||state==='miss'&&age<.39;
    if(ray.visible){
      const len=eyeZ*-dirZ+Math.sqrt(10.8**2-eyeZ**2*dirX**2);
      ray.rotation.y=Math.atan2(dirX,dirZ);
      path.position.z=spine.position.z=len*.5;
      borders.scale.z=spine.scale.z=len;path.scale.y=len;
      path.material.color.setHex(target?0x07f6ff:0xff1736);
      path.material.opacity=state==='track'?.28+.17*fraction:.61;
      spine.material=target?blue:fire;
      borders.visible=state==='lock';
      spine.scale.x=freeze?1:1+3*fraction;
    }
    bolt.visible=state==='return'&&age<.69||state==='miss'&&age<.38;
    if(bolt.visible){
      beam.set(target?target.x:dirX*17,(target?1:.28)-sunDisk.position.y,target?target.z-eyeZ:dirZ*17);
      bolt.position.copy(sunDisk.position).addScaledVector(beam,.5);
      bolt.scale.y=beam.length();bolt.quaternion.setFromUnitVectors(up,beam.normalize());
      glowRay.material.color.setHex(target?0x54edff:0xff5834);
      core.material=target?blue:pearls;
    }
    wave.visible=state==='wave';
    if(wave.visible)wave.scale.setScalar(waveRadius);
    portal.visible=gone;arch.quaternion.copy(camera.quaternion);
    shock.visible=ending;
    if(ending){
      shock.scale.setScalar(1+loss*15);
      shock.material.opacity=1-loss;
    }
  }
  function dispose(){
    scene.remove(root);
    scene.background=oldSky;scene.fog=oldFog;
    root.traverse(o=>{
      if(o.isMesh||o.isPoints)owned.add(o.geometry);
      if(o.material)owned.add(o.material);
    });
    for(const resource of owned)resource.dispose();
  }
  return {draw,dispose};
}
