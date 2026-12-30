// V9.0 · The astrolabe and the final escort share a visual language, but
// own no persistent state. Meshes and materials are released with each room.
function starlight(r){
  const ink=(color,opacity=1)=>depthMaterial(r,new THREE.MeshBasicMaterial({
    color,toneMapped:false,side:THREE.DoubleSide,transparent:opacity<1,depthWrite:opacity===1,opacity
  }));
  const gold=ink(0xffc85b),white=ink(0xfff5ca),blue=ink(0x4bfcff),red=ink(0xff4271);
  const bronze=depthMaterial(r,new THREE.MeshStandardMaterial({
    color:0xc48548,roughness:.35,metalness:.53,emissive:0x391428
  }));
  function piece(g,geometry,material,x,y,z){
    const o=new THREE.Mesh(geometry,material);o.position.set(x,y,z);g.add(o);return o;
  }
  function group(parent,x=0,y=0,z=0){
    const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  function halo(g,mat,size){
    const sprite=new THREE.Sprite(depthMaterial(r,new THREE.SpriteMaterial({
      color:mat.color,map:beamGlow,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
    })));
    sprite.scale.setScalar(size);g.add(sprite);return sprite;
  }
  function band(g,mat,x,y,z,rad,width=.07,start=0,len=Math.PI*2){
    const ring=piece(g,new THREE.RingGeometry(rad-width,rad,64,1,start,len),mat,x,y,z);
    ring.rotation.x=-Math.PI/2;return ring;
  }
  function star(g,x,y,z,mat,size){
    const jewel=group(g,x,y,z);
    for(const angle of [0,Math.PI/2]){
      const point=piece(jewel,new THREE.OctahedronGeometry(size),mat,0,0,0);
      point.scale.set(.24,angle?1:1.45,.24);point.rotation.z=angle;
    }
    mergeByMaterial(jewel,false,false);
    halo(jewel,mat,size*5);
    return jewel;
  }
  function compass(){
    const arrow=group(r.group);arrow.visible=false;
    for(const s of [-1,1])for(const d of [0,.6])
      depthBox(arrow,.22,.1,.92,s*.26,0,d,d?white:blue).rotation.y=s*.72;
    mergeByMaterial(arrow,false,false);
    return (x,z,enabled)=>{
      const p=hero.position,a=Math.atan2(x-p.x,z+r.z-p.z);
      arrow.visible=enabled&&Math.hypot(x-p.x,z+r.z-p.z)>2.5;
      arrow.position.set(p.x+Math.sin(a)*2.42,.33,p.z-r.z+Math.cos(a)*2.42);
      arrow.rotation.y=a+Math.PI;
    };
  }
  // Fine parallax star trails in the abyss. All strands share one line draw.
  function sky(center,span){
    const positions=[],colors=[];
    for(let j=0;j<36;j++){
      const start=j*2.39996;
      for(let i=0;i<40;i++)for(const t of [i,i+1]){
        const a=start+t*.034,rad=12+j%7*1.05;
        positions.push(Math.cos(a)*rad,-7+.08*t-1.2*(j%4),center+Math.sin(a)*rad+span*((j*13%36)/36-.5));
        const f=Math.sin(Math.PI*t/41)*.72;
        colors.push(f*(j%3?.19:1),f*.65,f);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const strands=new THREE.LineSegments(geo,depthMaterial(r,new THREE.LineBasicMaterial({
      vertexColors:true,transparent:true,opacity:.68,depthWrite:false,blending:THREE.AdditiveBlending
    })));
    r.group.add(strands);
  }
  return {ink,gold,white,blue,red,bronze,piece,group,band,star,compass,sky};
}

function buildAstrolabe(r,stone,face){
  const {ink,gold,white,blue,red,bronze,piece,group,band,star,compass,sky}=starlight(r);
  const guide=compass(),mist=ink(0x66efff,.24),amber=ink(0xffbc29,.45);
  const islandZ=[-50,-63,-76,-89],islands=[],locks=[];
  let crossed=0,saved=-1,perfect=0;
  sky(-63,54);
  scene.fog.color.setHex(0x14173d);
  const stars=[];
  for(let i=0;i<760;i++)stars.push(21*Math.sin(i*7.7),i%16-10,-40-(i*.87)%59);
  r.group.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(stars,3)),
    depthMaterial(r,new THREE.PointsMaterial({color:0xf7ccff,size:.054}))));
  // Local batches can be culled independently on the long approach.
  for(const [i,z] of islandZ.entries()){
    const g=group(r.group,0,0,z);
    islands.push(g);
    platformSurface(g,14,7,0,0,0,stone,bronze);
    r.surfaces.push({x:0,z,w:14,d:7,y:0});
    band(g,bronze,0,.021,0,3.31,.14);
    band(g,gold,0,.024,0,2.97,.035);
    for(let k=0;k<36;k++){
      const a=k*Math.PI/18;
      depthBox(g,.093,.044,k%3?.24:.69,Math.sin(a)*2.62,.023,Math.cos(a)*2.62,k%3?bronze:white).rotation.y=a;
    }
    for(const side of [-1,1]){
      const x=side*7.7;
      const shaft=piece(g,new THREE.CylinderGeometry(.39,1.38,12,7),stone,x,-4,0);
      shaft.rotation.z=side*.09;
      for(let j=0;j<3;j++)piece(g,new THREE.CylinderGeometry(.66,.72,.17,8),bronze,x-side*.45,1.87-j*.43,0);
      piece(g,new THREE.OctahedronGeometry(.52),blue,x-side*.45,2.65,0).scale.y=1.6;
    }
    mergeByMaterial(g,false,false);
  }
  // A swinging hand is a projection only. Successful alignment lifts an
  // actual solid span which shares its width and endpoints with collision.
  function station(index,x,rate,reverse,relay=false){
    const z=islandZ[index],pivot=z-3.5,g=group(r.group,x,0,pivot);
    const edge=group(g),hand=group(g),platform=group(g);
    const dial=piece(edge,new THREE.CylinderGeometry(1.52,1.66,.09,48),face,0,.062,1.95);
    dial.rotation.y=.2;
    const rim=band(g,blue,0,.135,1.95,1.53,.145);
    const tolerance=.225,bullseye=.095;
    band(edge,amber,0,.06,0,5.92,5.65,Math.PI/2-tolerance,tolerance*2);
    band(edge,gold,0,.082,0,5.86,.41,Math.PI/2-bullseye,bullseye*2);
    for(const rad of [2.58,4.55,5.96])
      band(edge,bronze,0,.073,0,rad,.1,Math.PI/2-1.06,2.12);
    for(let i=-10;i<=10;i++){
      const angle=i*.105;
      depthBox(edge,.067,.09,i%5?.34:.78,5.41*Math.sin(angle),.12,-5.41*Math.cos(angle),Math.abs(i)<3?gold:white).rotation.y=-angle;
    }
    for(const s of [-1,1])depthBox(edge,.071,.035,5.9,Math.sin(tolerance)*s*2.95,.09,-Math.cos(tolerance)*2.95,gold).rotation.y=-s*tolerance;
    const needle=depthBox(hand,.135,.12,5.52,0,.21,-2.76,blue);
    const spark=star(hand,0,.53,-5.48,blue,.48);
    const gem=piece(g,new THREE.OctahedronGeometry(.42),gold,0,.49,0);
    gem.scale.y=1.6;
    platformSurface(platform,3.2,6,0,-3,0,face,blue);
    for(let j=1;j<6;j++)for(const side of [-1,1])
      depthBox(platform,.69,.05,.11,side*.28,.042,-j,white).rotation.y=side*.64;
    mergeByMaterial(platform,false,false);mergeByMaterial(edge,false,false);
    platform.visible=false;
    const floor={x,z:pivot-3,w:3.2,d:6,y:0,enabled:false};
    if(!relay)r.surfaces.push(floor);
    const lock={index,relay,x,z:pivot+1.95,phase:-1.25,angle:0,done:false,aligned:false,rise:0};
    const eligible=()=>r.done===3&&locks[crossed]===lock;
    function activate(){
      if(!eligible()||levelMenu.open||r.fall||!grounded)return;
      if(!lock.aligned){
        cue('depth-fall');toast('等指针落入金色扇面 · 亮起时再按');return;
      }
      if(Math.abs(lock.angle)<bullseye)perfect++;
      lock.done=true;crossed++;cue('depth-chime');
      platform.position.y=-3.4;platform.visible=!relay;edge.visible=hand.visible=false;
      rim.material=gem.material=r.mint;
      if(relay)toast('双星接力 · 到对面锁住第二根指针');
      else toast('星桥已对齐 · 过桥向前');
      refreshDepthAction();
    }
    r.controls.push({x,z:lock.z,get label(){return lock.aligned?'现在定住！':'定住指针';},used:()=>!eligible(),activate});
    lock.tick=dt=>{
      if(lock.done){
        if(!relay&&lock.rise<1){
          lock.rise=Math.min(1,lock.rise+dt*2.35);
          platform.position.y=-3.4*(1-lock.rise)**3;floor.enabled=lock.rise===1;
        }
        return;
      }
      hand.visible=edge.visible=eligible();
      rim.material=eligible()?blue:bronze;
      if(!eligible())return;
      // Reverse time also introduces a short back-swing near the gold sector.
      lock.phase+=dt*rate*(expedition.reversed?1.19:1);
      const phase=expedition.reversed?-lock.phase+.34*Math.sin(lock.phase*4):lock.phase;
      lock.angle=(reverse?-1:1)*Math.sin(phase);
      lock.aligned=Math.abs(lock.angle)<=tolerance;
      hand.rotation.y=lock.angle;
      needle.material=rim.material=lock.aligned?white:blue;
      spark.scale.setScalar(lock.aligned?1.4:1);
    };
    locks.push(lock);lock.tick(0);
  }
  station(0,-4,.89,false);
  station(1,4,1.04,true);
  station(2,4,1.12,false,true);
  station(2,-4,1.19,true);

  // Both directions use the same swept interval, even at a low frame rate.
  const pendulum=group(r.group);
  depthBox(pendulum,3.22,.23,.21,0,.29,0,red);
  for(const side of [-1,1])piece(pendulum,new THREE.OctahedronGeometry(.38),white,side*1.5,.29,0);
  mergeByMaterial(pendulum,false,false);
  pendulum.visible=false;
  let cycle=0;
  function update(dt,falling){
    const p=hero.position,z=p.z-r.z;
    for(const lock of locks)lock.tick(dt);
    for(let i=0;i<islands.length;i++){
      islands[i].visible=Math.abs(z-islandZ[i])<42;
      if(i<=saved||i>crossed||falling||!grounded||Math.abs(z-islandZ[i])>3.18)continue;
      saved=i;
      r.checkpoint={x:i===0?0:i===1?-4:i===2?4:-4,y:0,z:islandZ[i]+1.7};
    }
    if(locks[1].rise===1){
      pendulum.visible=true;
      const previous=pendulum.position.z;
      cycle+=dt;
      pendulum.position.set(4,0,-69.5+Math.sin(cycle*1.68)*1.45);
      if(!falling&&Math.abs(p.x-4)<1.89&&p.y<shockwaveHeight&&cycle>dt&&
         z>=Math.min(previous,pendulum.position.z)-.38&&z<=Math.max(previous,pendulum.position.z)+.38){
        toast('起跳越过红色摆锤');startDepthFall();return;
      }
    }
    refreshDepthAction();
    const lock=locks[crossed];
    const onDeck=saved<(lock?.index??3);
    const last=locks[crossed-1];
    // Aim along the bridge before turning towards the next dial.
    const heading=saved<0?{x:0,z:z>-38?-39:-49}:
      onDeck&&last?{x:last.x,z:islandZ[last.index+1]+2}:lock||{x:0,z:clockExit};
    guide(heading.x,heading.z,!falling);
    if(!depthAction.hidden){
      const aligned=String(lock.aligned);
      if(depthAction.dataset.aligned!==aligned)depthAction.dataset.aligned=aligned;
    }
    const note=(expedition.reversed?'逆行 · ':'')+'星盘 '+crossed+' / 4　正中 '+perfect;
    if(progress.textContent!==note)progress.textContent=note;
    const hint=!depthAction.hidden?'指针变白时点「定住」或按 E':onDeck&&last?.index===1?'踏上星桥，跳过红色摆锤！':
      onDeck?'沿青色箭头走上星桥':lock?'站到亮起的青环上，准备定住指针':'穿过星门 · 驿风就在前面';
    if(tip.textContent!==hint)tip.textContent=hint;
    if(!lock)r.open=liftDepthGate(r,dt);
    if(!falling&&grounded&&r.open&&z<clockExit)completeLevel(9);
  }
  function lifting(x,z,nextZ){
    const lock=locks[crossed-1];
    if(!lock||lock.rise===1||lock.relay||Math.abs(x-lock.x)>1.6)return false;
    const lip=islandZ[lock.index]-3.5;
    return z>=lip&&nextZ<lip;
  }
  return {update,lifting,locks,get crossed(){return crossed;},get perfect(){return perfect;},pendulum};
}

// Yifeng holds a paired seal while the giant follows his trail or shields
// his beacon. A retry restores the last meeting place, not an in-flight cast.
function buildHomeward(r){
  const {ink,blue,white,gold,red,bronze,piece,group,band,star,sky}=starlight(r);
  const west=group(r.group),east=group(r.group),paired=group(r.group);
  const dawn=group(r.group,0,2.26,-12.28);
  const mist=ink(0x6efbff,.16),rose=ink(0xff315c,.24);
  const trail=[[-7,2.2],[-4.5,-1],[-8,-5.7]];
  const guard=[7.5,-4.65],radius=2.12;
  let phase='',next=0,age=0,waveHit=false,blocked=0;
  sky(0,7);
  const anchors=homeRoute.slice(0,2).map(([x,z])=>{
    const base=group(r.group,x,0,z);
    band(base,bronze,0,.081,0,1.87,.18);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5;
      depthBox(base,.13,.09,.46,1.88*Math.sin(a),.11,1.88*Math.cos(a),white).rotation.y=a;
    }
    mergeByMaterial(base,false,false);
    return band(base,gold,0,.117,0,1.62,.092);
  });
  const lens=piece(paired,new THREE.SphereGeometry(1.58,22,12,0,Math.PI*2,0,Math.PI/2),mist,0,.06,0);
  lens.scale.y=1.63;
  const crown=star(paired,0,2.89,0,gold,.41);
  const thread=depthBox(paired,.065,.042,1,0,.23,0,white);
  const seeds=trail.map(([x,z],i)=>{
    const mark=group(west,x,0,z);
    const ring=band(mark,blue,0,.16,0,i===2?1.86:1.25);
    return {ring,seed:star(mark,0,1.1,0,blue,.57)};
  });
  const wave=group(west);
  depthBox(wave,8,.21,.26,0,.29,0,red);
  depthBox(wave,8,.04,1.1,0,.11,0,rose);
  for(let i=-3;i<=3;i++)piece(wave,new THREE.OctahedronGeometry(.2),white,i,.29,0);
  mergeByMaterial(wave,false,false);
  const disk=band(east,blue,guard[0],.14,guard[1],radius,.155);
  const fuse=band(east,white,guard[0],.155,guard[1],radius,.088);
  const missile=star(east,0,0,0,red,.65);
  const trailLine=depthBox(east,.18,.08,6.2,guard[0],.12,guard[1]-3.1,rose);
  const charges=[-1,1].map(s=>piece(east,new THREE.OctahedronGeometry(.43),gold,guard[0]+s,1.45,guard[1]-1.6));
  // Light the portal one arc at a time. Keep it behind both actors for the
  // ending portrait so the original character models stay unobstructed.
  const arcs=[0,1].map(i=>{
    const arc=group(dawn);
    for(const rad of [2.02,2.55])
      piece(arc,new THREE.TorusGeometry(rad,.048,6,60,Math.PI-.1),i?blue:gold,0,0,0).rotation.z=Math.PI*i+.05;
    for(let k=0;k<12;k++){
      const a=(k+.5)*Math.PI/12+Math.PI*i;
      const tip=piece(arc,new THREE.OctahedronGeometry(.13),white,2.51*Math.cos(a),2.51*Math.sin(a),0);
      tip.scale.x=k%3?1.5:3.1;tip.rotation.z=a;
    }
    mergeByMaterial(arc,false,false);return arc;
  });
  const glow=new THREE.Sprite(depthMaterial(r,new THREE.SpriteMaterial({
    map:beamGlow,color:0xffb042,opacity:.84,depthWrite:false,blending:THREE.AdditiveBlending
  })));
  glow.scale.setScalar(9);dawn.add(glow);
  const sparks=[];
  for(let i=0;i<130;i++)sparks.push(Math.sin(i*7.31)*2.15,(i%19)*.22-2,Math.cos(i*2.74)*.45);
  const glitter=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(sparks,3)),
    depthMaterial(r,new THREE.PointsMaterial({color:0xffdfad,map:beamGlow,transparent:true,depthWrite:false,size:.24})));
  dawn.add(glitter);
  function sync(){
    west.visible=phase==='gather';east.visible=phase==='guard';
    paired.visible=Boolean(phase);
    for(let i=0;i<2;i++){
      anchors[i].parent.visible=r.escort;
      anchors[i].material=r.way>i?blue:gold;
      arcs[i].visible=r.way>i;
    }
    r.portal.visible=glow.visible=glitter.visible=r.way>=2;
  }
  function begin(){
    phase=r.way?'guard':'gather';next=blocked=age=0;waveHit=false;
    const [x,z]=homeRoute[r.way];
    paired.position.set(x,0,z);
    r.drop=0;r.warning.visible=r.shard.visible=false;
    r.guide.visible=r.beacon.visible=false;
    cue('crystal');sync();
    toast(phase==='gather'?'驿风守住了星座 · 跟着他的星光走！':'驿风正在开门 · 替他挡下两枚流星！');
  }
  function finish(now){
    const [x,z]=homeRoute[r.way];
    shatter(x,r.z+z,now,0xffcc78);
    phase='';r.way++;sync();r.drop=0;
    heroHp=Math.min(hpMax,heroHp+1);refreshHealth();
    r.guide.visible=false;
    cue(r.way===2?'door':'depth-chime');
    toast(r.way===2?'星门开了 · 和驿风一起回家！':'第一道门锁已解开 · 去另一枚金环');
  }
  function approach(x,z,range){
    return grounded&&Math.hypot(hero.position.x-x,hero.position.z-r.z-z)<=range;
  }
  function slam(now){
    if(phase==='gather'&&next===3&&approach(...trail[2],1.86))finish(now);
    else toast(phase==='guard'?'在青环内用石甲拦截流星':'拾齐三颗星，在金环内震地');
  }
  function update(dt,now){
    const p=hero.position,k=r.kid.position,a=paired.position;
    const dist=Math.hypot(k.x-a.x,k.z-a.z);
    const walking=dist>.02;
    if(walking)k.lerp(a,Math.min(1,dt*5.6/dist));
    k.y=0;r.kid.rotation.y=Math.atan2(p.x-k.x,p.z-r.z-k.z);
    r.poseKid(walking?1:0,!walking);
    const dx=p.x-a.x,dz=p.z-r.z-a.z;
    thread.position.set(dx*.5,.23,dz*.5);
    thread.scale.z=Math.hypot(dx,dz);thread.rotation.y=Math.atan2(dx,dz);
    if(!reduceHeroEffects.matches)crown.rotation.y+=dt;
    age+=dt;
    let goal,help,label;
    if(phase==='gather'){
      const z=-8+Math.max(0,age-1.18)*5.1;
      wave.visible=z<6;wave.position.set(-6,0,z);
      if(!waveHit&&z>=p.z-r.z-.32){
        waveHit=true;
        if(p.x<=-2&&p.x>=-10&&p.z-r.z>=-8.35&&p.y<shockwaveHeight)sanctumImpact(r,now);
        if(finished)return;
      }
      if(age>5.3){age=0;waveHit=false;cue('warn-pulse');}
      if(next<3&&approach(...trail[next],next===2?1.86:1.25)){
        const [x,z]=trail[next++];shatter(x,r.z+z,now,0x77eaff);cue('crystal');
      }
      for(const [i,o] of seeds.entries()){
        o.seed.visible=next===i;
        o.ring.material=next>i?gold:next===i?blue:bronze;
        if(!reduceHeroEffects.matches)o.seed.rotation.y=r.time*1.6;
      }
      goal=trail[Math.min(next,2)];
      help=next===3?'站在最后的金环里，震地解锁！':'跟着驿风的星光走 · 跳过红线';
      label='星光 '+next+' / 3';
    }else{
      goal=guard;
      // Wait for the player before starting the volley. Each cast has its
      // own warning and consumes exactly one charge at impact.
      const protectedAtImpact=shieldUntil>now+2250&&wardCharges>0;
      if(age<=dt&&(!approach(...guard,radius)||(cd.shield>now+1200&&!protectedAtImpact)))age=0;
      const u=Math.min(1,age/2.25);
      missile.visible=trailLine.visible=age>0;
      missile.position.set(guard[0],1.12+6*(1-u*u),guard[1]-6.2*(1-u));
      fuse.scale.setScalar(Math.max(.01,1-u));
      disk.material=age>0?gold:blue;
      if(age===dt)cue('warn-shards');
      if(u>=1){
        age=0;
        if(approach(...guard,radius)){
          if(sanctumImpact(r,now)){
            blocked++;cue('counter');shatter(guard[0],r.z+guard[1],now,0x8ceaff);
          }
          if(finished)return;
        }else toast('流星偏离了 · 回到青环重试');
        if(blocked===2){finish(now);return;}
      }
      charges.forEach((m,i)=>{m.material=i<blocked?blue:bronze;});
      help=age?'流星飞来了！保持石甲，留在环里':approach(...guard,radius)?'等石甲冷却 · 不要离开青环':'到青环里用石甲挡住两枚流星';
      label='拦截 '+blocked+' / 2';
    }
    const angle=Math.atan2(goal[0]-p.x,goal[1]-p.z+r.z);
    r.guide.visible=!approach(...goal,2.15);
    r.guide.position.set(p.x+Math.sin(angle)*2.25,.23,p.z+Math.cos(angle)*2.25-r.z);
    r.guide.rotation.y=angle+Math.PI;
    if(tip.textContent!==help)tip.textContent=help;
    if(progress.textContent!==label)progress.textContent=label;
  }
  function resume(way,station){
    r.lit=3;r.cage.visible=false;r.escort=true;r.way=way;
    for(const lamp of r.lamps){
      lamp.band.material=lamp.gem.material=r.amber;lamp.ray.visible=true;
    }
    const [x,z]=station?homeRoute[way]:way?homeRoute[way-1]:[0,0];
    hero.position.set(x,0,r.z+z);r.kid.position.set(x,0,z+1);
    if(station)begin();else sync();
  }
  sync();
  return {begin,slam,update,resume,sync,get phase(){return phase;},get stars(){return next;},get blocked(){return blocked;}};
}
