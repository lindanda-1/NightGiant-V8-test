// V8.8 · The expedition owns progress across rooms. Only the current room
// owns GPU objects. Starting the level again creates a fresh expedition.
function enterNestRoom(){
  const run={section:0,seals:new Set(),treasure:false,rocks:0};
  // Retrying a section preserves the pack. Starting a new expedition rerolls it.
  if(edition>=96)run.elites=Array.from({length:3},()=>({
    slot:Math.random()<.5?1:2,trait:Math.random()<.5?'aegis':'ripper'
  }));
  run.enter=section=>{
    if(stage!==7||deepRoom&&deepRoom.run!==run)return;
    if(deepRoom){
      resetInput();brawl.reset();clearLevelActions();releaseDepthRoom();
      finished=false;encounter.hidden=true;hero.rotation.y=0;
      jumpSpeed=coyoteTime=0;grounded=true;
      resetOrbit();
    }
    run.section=section;
    const room=deepRoom=buildDepthRoom(7);
    room.run=run;
    room.grace=battleClock.now()+1800;
    room.counterUntil=0;
    room.rescue=run.treasure;
    heroHp=hpMax;refreshHealth();
    skills.style.display='';aimMarker.visible=true;
    if(section%2)buildHuntArena(room,section===3);
    else buildHuntPass(room,section===2);
    document.querySelector('#hud h1').textContent='07   '+['深渊狩猎','角斗石环','坠星矿道','熔心兽巢'][section];
    refreshJump();brawl.show();
  };
  run.enter(gauntlet?.section??0);
}

function huntArts(room){
  const basic=color=>depthMaterial(room,new THREE.MeshBasicMaterial({color,toneMapped:false}));
  const rock=color=>depthMaterial(room,new THREE.MeshStandardMaterial({color,flatShading:true,roughness:.7}));
  const gold=basic(0xffcd65),ice=basic(0x60fff0),red=basic(0xff4655),ivory=basic(0xfff3c6);
  const slate=rock(0x534867),bone=rock(0xefd8af),copper=rock(0xc8653c),shell=rock(0x27213d);
  function put(parent,geometry,mat,x,y,z,w=1,h=1,d=1){
    const o=new THREE.Mesh(geometry,mat);
    o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;
  }
  const chunk=(g,m,...pos)=>put(g,new THREE.DodecahedronGeometry(1,0),m,...pos);
  const fang=(g,m,...pos)=>put(g,new THREE.ConeGeometry(1,1,6),m,...pos);
  const gem=(g,m,...pos)=>put(g,new THREE.OctahedronGeometry(1),m,...pos);
  function ring(g,m,x,y,z,r,b=.085){
    const o=put(g,new THREE.RingGeometry(r-b,r,48),m,x,y,z);
    o.rotation.x=-Math.PI/2;return o;
  }
  function group(parent,x=0,y=0,z=0){
    const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);return g;
  }
  // A fossil spine frames the path. Hide near-side ribs when orbiting.
  function fossil(x,z,y,dir){
    const g=group(room.group,x,y,z);
    room.rim.push({sector:g,x,z});
    g.rotation.y=dir;
    for(let i=-4;i<=4;i++){
      const f=1-Math.abs(i)*.095;
      chunk(g,bone,0,.3,i*1.18,.54,.53,.68);
      for(const sign of [-1,1]){
        const rib=put(g,new THREE.TorusGeometry(2.35*f,.16*f,5,15,2.25),bone,0,2.52*f,i*1.18);
        rib.rotation.z=-Math.PI/2;
        rib.scale.x=sign;
        fang(g,bone,sign*1.66*f,4.27*f,i*1.18,.17*f,1.46*f,.17*f).rotation.z=sign*.98;
      }
    }
    mergeByMaterial(g,false,false);
  }
  function crystals(g,x,z,y,mat){
    for(let i=-2;i<=2;i++){
      const h=(3-Math.abs(i))*.56;
      gem(g,mat,x+i*.45,y+.58*h,z+.36*(i%2),.37,h,.37).rotation.z=-.31*i;
      chunk(g,shell,x+i*.39,y+.14,z,.54,.43,.69);
    }
  }
  return {put,chunk,fang,gem,ring,group,fossil,crystals,gold,ice,red,ivory,slate,bone,copper,shell};
}

function buildHuntPass(room,mine){
  const {run,group,decor}=room;
  const art=huntArts(room);
  const {put,chunk,fang,gem,ring,group:node,fossil,crystals,gold,ice,red,ivory,slate,bone,copper,shell}=art;
  room.pillars=[];room.focus=new THREE.Vector2(0,-1.7);
  room.pass=true;room.surfaces=[];
  scene.fog=new THREE.Fog(mine?0x361428:0x242044,17,48);
  let seed=mine?111:391;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  nestCaldera(room,random);
  room.molten.uniforms.phase.value=mine?0:.34;
  const map=nestFloorMap(room,random);
  const radiance=depthMaterial(room,new THREE.MeshBasicMaterial({map:beamGlow,color:mine?0xff9435:0x32dfff,
    blending:THREE.AdditiveBlending,opacity:.65,transparent:true,depthWrite:false}));
  const bed=depthMaterial(room,new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:.12,color:mine?0xffcead:0xd4e1ff}));
  // The rock lip follows the same coordinates as the walkable ledge.
  function island(x,z,w,d,y){
    room.surfaces.push({x,z,w,d,y});
    depthBox(decor,w,.68,d,x,y-.34,z,bed);
    depthBox(decor,w-.15,2.5,d-.15,x,y-1.85,z,slate);
    for(const sign of [-1,1]){
      for(let j=0;j<2;j++){
        const length=j?w:d,steps=Math.ceil(length/1.35);
        const offset=sign*((j?d:w)/2-.15);
        for(let i=0;i<steps;i++){
          const t=((i+.5)/steps-.5)*length;
          const h=.8+random()*1.4;
          const bx=x+(j?t:offset),bz=z+(j?offset:t);
          put(decor,new THREE.CylinderGeometry(.68,.91,h,6),i%3?slate:shell,bx,y-h*.5-.06,bz);
          depthBox(decor,j?.84:.10,.018,j?.1:.84,bx,y+.012,bz,room.vein);
        }
      }
    }
    for(let i=0;i<15;i++){
      chunk(decor,i%3?shell:copper,x+(random()-.5)*(w-.6),y+.02,z+(random()-.5)*(d-.6),.05+random()*.14,.014,.09);
    }
  }
  function arrow(x,z,y,a=0){
    for(const s of [-1,1]){
      depthBox(decor,.14,.035,1,x+s*.32*Math.cos(a)+.23*Math.sin(a),y+.032,z-s*.32*Math.sin(a)+.23*Math.cos(a),ice).rotation.y=a+s*.82;
    }
  }
  const checkpoints=mine?[[0,15,0],[-6,5,.65],[4,-3,1.22],[-4,-11,.48]]:[[0,12,0]];
  const locations=mine?checkpoints.slice(1):[[-12.6,3,.72],[12.6,3,.72],[0,-12.8,.82]];
  const debris=[],jets=[];
  const blocks=[];
  function rock(x,z,y,size){
    const g=node(group,x,y,z);
    for(let i=-1;i<=1;i++){
      chunk(g,slate,i*.62,.79,z%2*.14,.89,1.48-Math.abs(i)*.48,.97);
      gem(g,gold,i*.57,.99,.77,.12,.65,.14).rotation.z=i*.6;
    }
    g.scale.setScalar(size);mergeByMaterial(g,false,false);
    blocks.push({x,z,y,size,g});
    return g;
  }
  if(!mine){
    island(0,3.9,10,20.2,0);
    for(const sign of [-1,1]){
      island(12.6*sign,3,10.4,13,.72);
      crystals(decor,16*sign,-2,.73,ice);
      crystals(decor,16*sign,8.4,.73,gold);
      arrow(4*sign,3,0,-sign*Math.PI/2);
    }
    island(0,-13.4,14,12.3,.82);
    arrow(0,-5.2,0);
    // A small side shelf is reached from the eastern hunt, behind a cracked rock.
    island(13,-8.5,6.5,6.2,1.34);
    rock(13,-7.2,1.34,1.14);
    fossil(-6,10,-1.8,.45);
    for(const side of [-1,1]){
      crystals(decor,4.12*side,9.45,.02,ice);
      for(const z of [9.45,-3])put(decor,new THREE.PlaneGeometry(5,4),radiance,side*4.1,.086,z).rotation.x=-Math.PI/2;
      crystals(decor,4.22*side,-3,.04,gold);
      for(const z of [7,-1.2]){
        chunk(decor,slate,side*4.42,.41,z,.57,.96,.57);
        depthBox(decor,.89,.18,.89,side*4.42,1.19,z,copper);
        gem(decor,ice,side*4.42,1.59,z,.23,.47,.23);
      }
    }
    for(let i=0;i<6;i++){
      const x=i%2?.36:-.36,z=9.8-i*.87;
      for(let n=-1;n<=1;n++)depthBox(decor,.079,.025,.18,x+n*.119,.021,z-.21,gold).rotation.y=-n*.33;
      chunk(decor,gold,x,.018,z,.18,.016,.14);
    }
    crystals(decor,-5.7,-16,.83,gold);crystals(decor,5.7,-16,.83,ice);
    for(let i=0;i<4;i++)ring(decor,gold,0,.04,4,1.4+i*.23,.032);
  }else{
    island(0,15,9,6,0);
    island(-6,5,9,9.6,.65);
    island(4,-3,7.6,9.6,1.22);
    island(-4,-11,5,9,.48);
    island(2,-17,7.4,5.4,0);
    for(const [x,z,y] of locations)rock(x,z,y,.86);
    arrow(-2.7,12.9,0);arrow(-2.6,1.32,.65,-Math.PI/2);
    arrow(.94,-6.78,1.22,Math.PI/2);arrow(-2.3,-14.45,.48,-Math.PI/2);
    fossil(9,-3,-1.8,.27);
    crystals(decor,-9,2,.68,red);crystals(decor,6,-6,1.24,gold);
    for(const [x,z,y] of [[-5,8,.65],[-3.4,2,.65],[2,0,1.22],[2,-5.4,1.22],[-3.4,-13.1,.48]]){
      const rim=ring(group,gold,x,y+.048,z,1.28,.155);
      const jet=node(group,x,y,z);
      for(let k=0;k<7;k++){
        const a=k*2.4;
        fang(jet,k%2?red:gold,.51*Math.sin(a),.42,.51*Math.cos(a),.26,.82+.33*Math.sin(a),.29).rotation.z=.27*Math.sin(a);
      }
      mergeByMaterial(jet,false,false);
      put(decor,new THREE.PlaneGeometry(3,3),radiance,x,y+.029,z).rotation.x=-Math.PI/2;
      jets.push({x,z,y,jet,rim});
    }
    for(let i=0;i<35;i++){
      const o=chunk(group,slate,(i%2?-1:1)*(5.7+random()*4),7+random()*11,7+random()*4,.42+random()*.55,.85,.81);
      debris.push(o);
    }
    for(let i=0;i<3;i++)blocks[i].g.visible=i>=run.rocks;
  }
  // Carved horn gate, with three inset sockets showing the remaining locks.
  const gateY=mine?0:.82,gateX=mine?1.5:0,gateZ=mine?-18:-18.3;
  const gate=node(group,gateX,gateY,gateZ);
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)depthBox(decor,1.28,.82,1.42,gateX+s*2.43,gateY+.425+i*.84,gateZ,i%2?shell:slate);
    fang(decor,bone,gateX+s*2.4,gateY+5.6,gateZ,.56,2.4,.56).rotation.z=s*.33;
    gem(decor,ice,gateX+s*2.42,gateY+3.4,gateZ+.75,.32,.78,.23);
  }
  depthBox(decor,6,.69,1.62,gateX,gateY+4.76,gateZ,copper);
  const locks=locations.map((_,i)=>gem(group,red,gateX+(i-1)*1.04,gateY+4.76,gateZ+.9,.24,.38,.24));
  for(let i=-3;i<=3;i++)depthBox(gate,.37,4.43,.33,i*.56,2.23,0,shell);
  mergeByMaterial(gate,false,false);
  const count=()=>mine?run.rocks:run.seals.size;
  const packs=room.packs=[];
  const chest=node(group,13,1.34,-9.63);
  chest.visible=!mine&&!run.treasure;
  if(!mine){
    depthBox(chest,1.95,1.14,1.17,0,.57,0,copper);
    for(const i of [-1,1])depthBox(chest,.16,1.24,1.22,i*.69,.62,0,gold);
    gem(chest,ice,0,.67,.63,.32,.44,.31);
    for(let i=0;i<3;i++){
      const [x,z,y]=locations[i],done=run.seals.has(i);
      const pad=ring(group,done?ice:gold,x,y+.055,z,2.28,.15);
      const relic=gem(group,done?ice:gold,x,y+2.8,z,.28,.58,.28);
      const pack={x,z,y,i,pad,relic,list:[],done,champion:run.elites?.[i]};
      packs.push(pack);
      if(!done)for(let n=0;n<3;n++){
        pack.list.push(huntCreature(room,art,(i+n)%3,pack,n));
      }
    }
  }
  const post=checkpoints[mine?run.rocks:0];
  function resume([x,z,y]){
    room.checkpoint={x,z,y};hero.position.set(x,y,room.z+z);
  }
  resume(post);
  room.passStep=0;
  room.rocks=blocks;room.jets=jets;
  const shade=put(group,new THREE.CircleGeometry(.87,24),depthMaterial(room,new THREE.MeshBasicMaterial({transparent:true,opacity:.46,color:0x160e2a,depthWrite:false})),0,0,0);

  shade.rotation.x=-Math.PI/2;
  const p=hero.position;
  const close=(x,z,r)=>Math.hypot(x-p.x,z+room.z-p.z)<r;
  const current=()=>packs.find(q=>!q.done&&Math.abs(q.x-p.x)<(q.i===2?7:5.25)&&Math.abs(q.z+room.z-p.z)<6.72);
  function unlock(pack){
    pack.done=true;run.seals.add(pack.i);
    pack.pad.material=pack.relic.material=ice;
    heroHp=hpMax;refreshHealth();cue('crystal');
    const x=pack.x,z=pack.z;
    arrow(x,z,pack.y,pack.i===2?Math.PI:pack.i===0?-Math.PI/2:Math.PI/2);
    room.checkpoint={x:pack.x,z:pack.z,y:pack.y};
    toast('兽印点亮 · 回满生命 · '+count()+' / 3');
  }
  room.strike=(kind,now,step=0)=>{
    const fx=-Math.sin(hero.rotation.y),fz=-Math.cos(hero.rotation.y);
    let hit=false;
    const impact=kind==='slam';
    for(const [i,o] of blocks.entries()){
      if(!o.g.visible||!impact||!close(o.x,o.z,3.75))continue;
      if(mine&&i!==run.rocks){toast('按金纹岩的顺序震碎封锁');continue;}
      o.g.visible=false;shatter(o.x,room.z+o.z,now,0xffcf6f);hit=true;cue('shatter');
      if(mine){
        run.rocks++;room.checkpoint={x:o.x,z:o.z,y:o.y};
        toast('矿道锚点 '+run.rocks+' / 3 · 已保存');
      }else toast('金纹岩碎裂 · 靠近宝箱');
    }
    const q=current();
    if(!q)return hit;
    if(!q.list.some(m=>m.hp||m.timer>0)){
      if(impact&&close(q.x,q.z,2.55)){unlock(q);return true;}
      return hit;
    }
    for(const m of q.list){
      if(!m.hp)continue;
      const v=m.body.position,x=v.x-p.x,z=v.z+room.z-p.z;
      const len=Math.hypot(x,z),dot=x*fx+z*fz;
      const boosted=awakening.active(now);
      if(impact?len>awakening.range(now):kind==='flame'?len>(boosted?9.3:7.15)||dot<0||Math.abs(x*fz-z*fx)>(boosted?2.25:1.44):
        boosted||kind==='burst'?len>3.85:len>3.12||dot<len*.04)continue;
      if(m.buried&&!impact){toast('地底有动静 · 用震地逼它现身');continue;}
      m.hit(impact?0:step===3||kind==='flame'&&boosted?2:1,now);hit=true;
    }
    return hit;
  };
  room.walk=(dx,dz)=>{
    if(room.fall)return 0;
    const attempt=(x,z)=>{
      if(blocks.some(o=>o.g.visible&&Math.hypot(o.x-x,o.z-z)<1.22*o.size))return false;
      if(z<gateZ+.85&&gate.position.y<gateY+3.8)return false;
      const height=depthSupport(room,x,z);
      if(height!==null&&height>p.y+.09)return false;
      p.x=x;p.z=z+room.z;return true;
    };
    const x=p.x,z=p.z-room.z;
    if(!attempt(x+dx,z+dz)){attempt(x+dx,z);attempt(p.x,z+dz);}
    return Math.hypot(x-p.x,z+room.z-p.z)>.0001?1:0;
  };
  room.travel=(dt,now)=>{
    if(updateDepthFall(dt)){
      shade.visible=false;
      if(!room.fall)room.grace=now+1500;
      return;
    }
    const elapsed=room.passStep+=dt;
    const z=p.z-room.z,support=jumpSupport();
    shade.visible=grounded;
    shade.position.set(p.x,(support??0)+.035,z);
    if(!reduceHeroEffects.matches){
      room.molten.uniforms.time.value+=dt*.51;
      room.embers.rotation.y+=dt*.036;
    }
    for(const o of debris)if(o.visible){
      if(reduceHeroEffects.matches)o.visible=false;
      o.position.y-=dt*(6+elapsed*5);
      if(o.position.y< -3)o.visible=false;
    }
    let hint='';
    if(mine){
      for(const [i,o] of jets.entries()){
        const t=(elapsed+i*1.3)%4.5;
        o.rim.material=t<2.15?ice:t<3.35?gold:red;
        const active=t>=3.35;
        o.jet.visible=active;
        o.jet.scale.y=active?2.5*Math.sin((t-3.35)*Math.PI/1.15):0;
        if(active&&p.y<o.y+.86&&close(o.x,o.z,1.22))nestAttack(now,false);
        if(finished)return;
      }
      const next=blocks[count()];
      hint=next&&close(next.x,next.z,3.7)?'金纹岩 · 震地重击粉碎':'沿青箭头长跳 · 躲开喷口';
    }else{
      const active=current();
      for(const q of packs){
        q.relic.rotation.y=elapsed*1.43;
        if(q.done)continue;
        for(const m of q.list){
          m.update(dt,now,q===active);
          if(finished)return;
        }
      }
      if(active){
        const n=active.list.filter(m=>m.hp).length;
        const leader=active.list.find(m=>m.elite&&m.hp);
        hint=leader?.protected?'金冠精英 · 震地或第三拳碎甲':leader?.elite==='ripper'?'青冠精英 · 残血扑击后会追震，出拳打断':n?'剩 '+n+' 只 · 连拳或暗焰，震地逼出甲虫':'站进金环，震地重击点亮兽印';
      }else if(chest.visible&&close(13,-9.63,1.86)&&grounded&&!blocks[0].g.visible){
        chest.visible=false;run.treasure=room.rescue=true;cue('crystal');
        toast('余烬护符 · 每段可抵消一次致命伤');
      }else if(p.x>8&&z<-.4&&chest.visible)hint='金色支路通宝箱 · 跳过断口，震碎岩石';
      else hint='长跳去两翼和北侧 · 清怪后震地亮印';
    }
    for(let i=0;i<3;i++)locks[i].material=i<count()?ice:red;
    if(count()===3){
      if(gate.position.y===gateY){cue('door');toast(mine?'地底封锁解除':'三印齐鸣 · 岩角兽苏醒');}
      gate.position.y=Math.min(gateY+5,gate.position.y+dt*4);
      hint=mine?'走进右前方青色石门':'到北侧猎场，走进青色石门';
      if(grounded&&gate.position.y>gateY+3.8&&close(gateX,gateZ,1.72)){
        run.enter(run.section+1);return;
      }
    }
    const text=(mine?'矿道锚点 ':'兽印 ')+count()+' / 3'+(room.rescue?'  ✦ 余烬':'');
    if(progress.textContent!==text)progress.textContent=text;
    if(tip.textContent!==hint)tip.textContent=hint;
    room.focus.y=-1.74;
  };
  mergeByMaterial(decor,true,false);
  room.travel(0,battleClock.now());
  toast(mine?'岩层塌陷 · 跳进地下矿道':'循爪印追猎 · 三座猎场任意顺序');
}

// The three species share a timing loop. A locked target never follows the hero.
function huntCreature(room,art,kind,pack,n){
  const {group,chunk,fang,gem,ring,slate,copper,ice,gold,red,ivory,shell}=art;
  // Each blood moon pack has one red-spined mutant. A second strike
  // follows the first landing. Hitting it cancels the pending strike.
  const mutant=expedition.moon&&n===0;
  const elite=pack.champion?.slot===n?pack.champion.trait:null;
  const color=mutant?red:[gold,ice,ivory][kind],bat=kind===1,beetle=kind===2;
  const base=pack.y,homeX=pack.x+[-2.7,2.7,0][n],homeZ=pack.z+[1.3,1.3,-2.7][n];
  const body=group(room.group,homeX,base,homeZ),skin=group(body);
  const wing=[];
  if(mutant)for(const x of [-.32,0,.32])gem(skin,red,x,1.37,-.27,.14,x?.62:.92,.18);
  // Horned molten hounds, swept crystal wings and striped digging armour.
  chunk(skin,beetle?slate:shell,0,.66,0,.78,.67,.91);
  chunk(skin,beetle?shell:copper,0,.78,.54,.55,.47,.46);
  for(const side of [-1,1]){
    gem(skin,color,side*.25,.89,.93,.15,.087,.11).rotation.z=side*.29;
    if(bat){
      const joint=group(skin,side*.46,.92,0);
      wing.push(joint);
      for(let i=0;i<3;i++){
        gem(joint,i===1?slate:ice,side*(.38+i*.23),.18+i*.15,-.04-i*.36,.19,.87+i*.1,.38).rotation.z=-side*1.19;
      }
      fang(skin,shell,side*.34,1.29,.51,.24,.78,.23).rotation.z=-side*.24;
    }else{
      for(let i=-1;i<=1;i++){
        const foot=chunk(skin,beetle?copper:slate,side*.58,.34,i*.54,.24,.37,.23);
        foot.rotation.z=side*.38;
        gem(skin,color,side*.48,1.02,i*.38,.16,.26,.18);
      }
      fang(skin,color,side*.36,beetle ? .64:1.33,.86,.17,.8,.18).rotation.x=beetle?1.96:-.32;
    }
  }
  if(!kind)for(let i=0;i<4;i++)fang(skin,gold,0,1.32,-.04-i*.21,.21,.67,.2).rotation.x=-.43;
  if(beetle)for(let i=0;i<3;i++)chunk(skin,copper,0,1.1,.08-i*.33,.57,.33,.24);
  if(elite){
    for(const s of [-1,0,1])fang(skin,elite==='aegis'?gold:ice,s*.27,1.58,.12,.16,s?.38:.65,.16);
    skin.scale.setScalar(1.12);
  }
  mergeByMaterial(skin,false,false);
  const radius=[1.65,1.9,2][kind];
  const target=group(room.group);target.visible=false;
  const edge=ring(target,red,0,.056,0,radius,.11),clock=ring(target,ivory,0,.069,0,radius);
  const shadow=ring(room.group,shell,homeX,base+.035,homeZ,.54,.47);
  const hp=group(body,0,1.93,0);
  const maxHp=mutant||elite?4:3;
  for(let i=0;i<maxHp;i++)gem(hp,color,(i-(maxHp-1)/2)*.34,0,0,.14,.17,.14);
  const position=body.position,p=hero.position;
  let mode='watch',age=0,rest=.68+n*.83,startX=0,startZ=0;
  const m={body,hp:maxHp,timer:0,buried:false,mutant,elite,protected:elite==='aegis'};
  const armour=m.protected?ring(body,gold,0,.45,0,1.02,.11):null;
  const mark=(r,seconds)=>{
    target.position.set(p.x,base,p.z-room.z);
    target.visible=true;
    edge.scale.setScalar(r/radius);
    m.timer=seconds;
  };
  function recover(delay){
    mode='rest';rest=delay;m.buried=false;target.visible=false;m.timer=0;shadow.material=shell;
    position.y=base;skin.rotation.x=0;
  }
  m.hit=(damage,now)=>{
    if(!m.hp)return;
    if(duel&&(!damage?duel.resistSlam(m,now):duel.protectedSide(m))){
      combatContact('ward',position.x,position.z+room.z,now);return;
    }
    if(m.protected){
      if(damage===1&&!awakening.active(now)){
        combatContact('ward',position.x,position.z+room.z,now);
        toast('金甲免疫轻击 · 震地或第三拳碎甲');
        return;
      }
      m.protected=armour.visible=false;
      cue('shatter');shatter(position.x,position.z+room.z,now,0xffce68);
    }
    if(damage)awakening.hit(now);
    m.hp=Math.max(0,m.hp-damage);
    if(soundscape&&damage)cue(m.hp?'hiss':'hissEnd');
    hp.children.forEach((pip,i)=>pip.visible=i<m.hp);
    combatContact(damage?'flame':'slam',position.x,position.z+room.z,now);
    if(m.hp&&mode==='aim'&&m.timer<=.8&&damage===1){
      toast('扑击已锁定 · 闪开、震地或第三拳打断');
      return;
    }
    if(m.hp&&duel&&damage===1&&mode!=='burst'&&mode!=='aftershock')return;
    duel?.cancel(m);
    if(duel&&m.hp&&!duel.control(m,now,damage?1500:2950))return;
    recover(damage ? .68 : 1.95);
    if(m.hp){skin.rotation.x=.46;return;}
    body.visible=shadow.visible=false;
    shatter(position.x,position.z+room.z,now,color.color.getHex());
    if(kind===0){
      mark(2.42,1.36);target.position.set(position.x,base,position.z);
      mode='burst';toast('幼兽即将爆炸 · 离开红圈');
    }
  };
  m.update=(dt,now,active)=>{
    if(!m.hp&&!m.timer)return;
    age+=dt;
    if(mode==='burst'||mode==='aftershock'){
      m.timer=Math.max(0,m.timer-dt);
      clock.scale.setScalar(m.timer*2.42/(radius*1.36));
      if(!m.timer){
        target.visible=false;combatContact('slam',position.x,position.z+room.z,now);
        if(Math.hypot(p.x-position.x,p.z-room.z-position.z)<2.42&&(mode==='burst'||p.y<base+shockwaveHeight))nestAttack(now,false);
        if(mode==='aftershock')recover(1.18);
      }
      return;
    }
    if(!active){
      duel?.cancel(m);
      if(mode!=='watch'){
        recover(.7+n*.72);mode='watch';position.set(homeX,base,homeZ);
      }
    }
    for(let i=0;i<wing.length;i++)wing[i].rotation.z=(i?1:-1)*Math.sin(age*8)*.56;
    hp.visible=active&&!m.buried;
    skin.rotation.x*=.89;
    if(!m.buried)skin.position.y=bat?1.14+.29*Math.sin(age*3):Math.sin(age*5)*.046;
    shadow.position.set(position.x,base+.035,position.z);
    const dx=p.x-position.x,dz=p.z-room.z-position.z;
    if(!duel?.held(m))body.rotation.y=Math.atan2(dx,dz);
    if(!active)return;
    if(mode==='watch'||mode==='rest'){
      if(duel&&(mode==='watch'||rest<=.4)&&duel.engage(m,now,'pack',kind)){
        skin.rotation.x=reduceHeroEffects.matches?0:-.32;
        rest=.32;mode='rest';return;
      }
      rest-=dt;if(rest>0)return;
      if(pack.list.some(o=>o!==m&&o.timer>.72))return;
      mode='aim';startX=position.x;startZ=position.z;
      m.buried=beetle;
      mark(radius,beetle?1.54:1.17);
      cue('warn-shards');
    }
    // Bats and burrowers follow the first sidestep, but never move the mark
    // during the last 0.8 s. The hit and its preview share one target.
    if((bat||beetle)&&m.timer>.8){
      const goal=target.position;
      const dx=p.x-goal.x,dz=p.z-room.z-goal.z;
      const follow=Math.min(1,dt*3.8/Math.max(.001,Math.hypot(dx,dz)));
      goal.x+=dx*follow;goal.z+=dz*follow;
    }
    const t=m.timer=Math.max(0,m.timer-dt);
    clock.scale.setScalar(t/(beetle?1.54:1.17));
    const a=1-Math.min(1,t/(beetle?1.54:.46)),to=target.position;
    const x=THREE.MathUtils.clamp(to.x,pack.x-4.66,pack.x+4.66);
    const z=THREE.MathUtils.clamp(to.z,pack.z-5.67,pack.z+5.67);
    position.x=startX+(x-startX)*a;position.z=startZ+(z-startZ)*a;
    skin.position.y=beetle?-1.78:bat?2.36*(1-a):Math.sin(a*Math.PI)*1.04;
    shadow.material=beetle?gold:shell;
    if(!t){
      const rage=edition>=96&&m.hp===1;
      recover((pack.list.some(other=>other!==m&&other.hp)?1.86:1.28)*(rage?.68:1)+n*.15);skin.position.y=0;
      combatContact('slam',to.x,to.z+room.z,now);
      if(Math.hypot(to.x-p.x,to.z+room.z-p.z)<radius&&(bat||p.y<base+.64))nestAttack(now,false);
      if((mutant||elite==='ripper'&&m.hp<=2)&&!finished){
        mode='aftershock';mark(2.42,1.36);target.position.set(position.x,base,position.z);
        cue('warn-pulse');toast(mutant?'红棘兽追震 · 跳起或出拳打断':'青冠追震 · 跳起或出拳打断');
      }
    }
  };
  return m;
}

// Arena hazards have one owner and one clock. A transition, knockout or
// interruption can cancel the entire cast without leaving a pending timeout.
function huntArenaEffects(r){
  const {group,ring,put,gem,chunk,fang,fossil,crystals,ice,gold,red,ivory,slate,copper}=huntArts(r);
  const player=hero.position,enemy=r.enemy;
  const queen=r.phase===1;
  const root=group(r.group);
  const danger=group(root);
  const close=ring(danger,ivory,0,.17,0,1);
  const light=depthMaterial(r,new THREE.MeshBasicMaterial({color:0xff3c52,transparent:true,opacity:.28,depthWrite:false}));
  const disk=put(danger,new THREE.CircleGeometry(1,64),light,0,.13,0);
  disk.rotation.x=-Math.PI/2;
  const crown=group(danger);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    gem(crown,ice,Math.sin(a),.82,Math.cos(a),.09,1.65,.09);
  }
  mergeByMaterial(crown,false,false);
  const bolts=[-1,1].map(sign=>{
    const g=group(root);
    const line=depthBox(g,1.94,.028,14,0,.15,0,light);
    const ghost=group(g);
    const glass=depthMaterial(r,new THREE.MeshStandardMaterial({color:0x6795ff,emissive:0x2744aa,
      flatShading:true,transparent:true,opacity:.74,depthWrite:false}));
    chunk(ghost,glass,0,1.14,0,1.15,1,1.44);
    for(const s of [-1,1]){
      fang(ghost,glass,s*.81,2.17,.41,.34,2.7,.36).rotation.z=-s*.64;
      gem(ghost,ivory,s*.41,1.33,1.16,.13,.11,.14);
      for(let i=0;i<3;i++)gem(ghost,glass,s*.75,.82,i*.76-1,.42,.87,.56);
    }
    mergeByMaterial(ghost,false,false);
    return {g,ghost,line,sign};
  });
  const rubble=[0,1,2].map(i=>{
    const g=group(root);
    ring(g,red,0,.114,0,1.66,.14);
    const rock=chunk(g,copper,0,7,0,.91,1.12,.87);
    return {g,rock,i};
  });
  const refuge=group(root);
  ring(refuge,ice,0,.13,0,2.82,.24);
  for(let i=0;i<8;i++)gem(refuge,ice,Math.sin(i*.7854)*2.6,.7,Math.cos(i*.7854)*2.6,.11,.74,.11);
  mergeByMaterial(refuge,false,false);
  const floor=ring(root,gold,0,.112,0,1,.03);
  const halo=ring(r.group,gold,0,.16,0,1.48,.096);
  const scenery=group(r.group);
  if(queen){
    fossil(17,-3,-.55,-.54);
    for(let i=0;i<14;i++){
      const a=i*Math.PI/7;
      crystals(scenery,Math.sin(a)*17.55,Math.cos(a)*18.5,-.32,i%3?ice:red);
    }
    ring(scenery,ice,0,.047,0,10.5,.042);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      gem(scenery,ice,Math.sin(a)*10.5,.055,Math.cos(a)*10.5,.22,.034,.22);
    }
  }else{
    fossil(-17,2,-1.04,-.34);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      fang(scenery,ivory,Math.sin(a)*16,-.06,Math.cos(a)*17,.39,3.8,.38).rotation.z=-.38*Math.sin(a);
    }
  }
  mergeByMaterial(scenery,false,false);
  let mode='',elapsed=0,duration=0;
  const pos=enemy.body.position;
  // At each armour break the hunter draws power from a physical crystal.
  // Its position is independent of the spell, so dodging cannot move the goal.
  const core=group(r.group),arrow=group(r.group);
  core.visible=arrow.visible=false;
  let cycle='',pause=0,ready=false;
  if(queen){
    ring(core,gold,0,.145,0,2.42,.13);
    ring(core,ivory,0,.15,0,2.16,.045);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      gem(core,gold,Math.cos(a)*.68,.72,Math.sin(a)*.68,.17,.83,.17);
    }
    gem(core,ivory,0,1.85,0,.49,1.42,.49);
    for(const s of [-1,1])depthBox(arrow,.26,.08,1.23,s*.36,.23,2.54,gold).rotation.y=-s*.7;
    mergeByMaterial(core,false,false);mergeByMaterial(arrow,false,false);
  }
  function lock(){
    const x=player.x,z=player.z-r.z;
    const start=Math.atan2(-z,-x)+1.05;
    // Select an interior destination away from the beast and with a clear approach.
    let score=-1;
    for(let i=0;i<24;i++){
      const a=start+i*Math.PI/12,dx=Math.cos(a),dz=Math.sin(a);
      const sx=x+dx*9,sz=z+dz*9;
      if(!nestInside(sx,sz,2.56))continue;
      const projection=THREE.MathUtils.clamp((pos.x-x)*dx+(pos.z-z)*dz,0,9);
      const free=Math.hypot(pos.x-x-projection*dx,pos.z-z-projection*dz);
      const value=Math.min(4,free)+Math.min(9,Math.hypot(pos.x-sx,pos.z-sz))*.34;
      if(value>score){score=value;core.position.set(sx,0,sz);}
    }
    core.visible=arrow.visible=true;ready=false;
    cycle=({6:'twins',4:'cage',2:'nova'})[enemy.hp];
    r.lava.visible=false;r.lavaTick=0;r.hunt.reset();
    enemy.slide=0;enemy.mode='cast';
    cast(cycle);
    toast('晶核供能 · 躲过攻击后去金环震地！');
  }
  const distance=()=>Math.hypot(player.x-core.position.x,player.z-r.z-core.position.z);
  function breakCore(now){
    if(mode==='cage'){
      cancel();ready=true;pause=enemy.hp<=4?3.85:4.85;cue('shatter');toast('晶牢已碎 · 去金环震地');return;
    }
    if(!ready||distance()>2.42){
      toast(ready?'沿金色箭头走到晶核旁':'先躲开这次攻击！');return;
    }
    shatter(core.position.x,r.z+core.position.z,now,0xffdc74);
    core.visible=arrow.visible=false;cycle='';ready=false;cancel();
    enemy.mode='recover';enemy.until=now+3100;
    cue('shatter');toast('晶核已碎 · 追上猎兽反击');
  }
  function cancel(){
    mode='';root.visible=false;
    for(const o of root.children)o.visible=false;
  }
  cancel();
  function cast(name){
    cancel();mode=name;elapsed=0;root.visible=true;
    const x=player.x,z=player.z-r.z;
    duration={rockfall:1.64,twins:1.9,cage:2.65,nova:3.42}[name];
    if(name==='rockfall'){
      for(const {g,rock,i} of rubble){
        g.visible=true;g.position.set(x+(i-1)*3.5,0,z);rock.position.y=8;
      }
      toast('岩壁崩裂 · 避开三个红圈');
    }else if(name==='twins'){
      for(const {g,ghost,line,sign} of bolts){
        g.position.set(x,0,z);
        g.rotation.y=Math.atan2(x-pos.x,z-pos.z)+sign*.71;
        g.visible=line.visible=true;ghost.position.z=-7;
      }
      tip.textContent='幻兽夹击 · 离开交叉的红色轨迹';
    }else if(name==='cage'){
      danger.visible=crown.visible=true;disk.visible=true;
      danger.position.set(x,0,z);crown.scale.set(3.14,.36,3.14);disk.scale.setScalar(3.14);
      tip.textContent='晶牢 · 立即出圈或震地破牢';
    }else{
      const a=Math.atan2(-x,-z);
      for(let i=0;i<16;i++){
        const angle=a+(i%2?-1:1)*Math.ceil(i/2)*Math.PI/8;
        const sx=x+Math.sin(angle)*6.5,sz=z+Math.cos(angle)*6.5;
        if(nestInside(sx,sz,2.9)&&Math.hypot(pos.x-sx,pos.z-sz)>3.1){
          refuge.position.set(sx,0,sz);break;
        }
      }
      if(cycle)refuge.position.copy(core.position);
      refuge.visible=floor.visible=true;floor.position.set(x,.14,z);
      r.hunt.reset();
      tip.textContent='熔心爆发 · 进青环或开石甲！';
    }
    cue('warn-shards');
  }
  const inside=()=>Math.hypot(player.x-danger.position.x,player.z-r.z-danger.position.z);
  function update(dt,now){
    halo.visible=enemy.hp>0&&(queen&&enemy.mode!=='stun'&&enemy.mode!=='recover'||enemy.kind==='ram'&&enemy.hp===1&&enemy.mode!=='stun');
    halo.material=queen?gold:red;
    halo.position.set(pos.x,.14,pos.z);
    if(cycle){
      const dist=distance();
      if(!reduceHeroEffects.matches)core.rotation.y+=dt;
      arrow.visible=dist>2.42;
      arrow.position.set(player.x,0,player.z-r.z);
      arrow.rotation.y=Math.atan2(core.position.x-player.x,core.position.z-arrow.position.z);
      if(!mode){
        const hint=dist>2.42?'沿金箭头靠近晶核 · '+Math.ceil(dist)+' 米':'站在金环内 · 震地重击破晶核！';
        if(tip.textContent!==hint)tip.textContent=hint;
        pause-=dt;
        if(pause<=0)cast(cycle);
        return true;
      }
    }
    if(!mode)return false;
    elapsed+=dt;
    const f=Math.min(1,elapsed/duration);
    let hit=false;
    const x=player.x,z=player.z-r.z;
    if(mode==='rockfall'){
      for(const {g,rock} of rubble){
        rock.position.y=8.4-8.1*f*f;rock.rotation.y=elapsed;
        if(impact){
          rock.visible=false;
          if(f===1)impact.crash(g.position.x,r.z+g.position.z,now,0xff511e,1.66);
        }
        if(f===1&&Math.hypot(g.position.x-x,g.position.z-z)<1.66)hit=true;
      }
      impact?.rain(rubble,r.z,f);
    }else if(mode==='twins'){
      for(const {g,ghost} of bolts){
        ghost.position.z=-7+14*THREE.MathUtils.smoothstep(f,.67,1);
        const dx=x-g.position.x,dz=z-g.position.z;
        if(f===1&&Math.abs(dx*Math.cos(g.rotation.y)-dz*Math.sin(g.rotation.y))<.97&&Math.hypot(dx,dz)<7)hit=true;
      }
    }else if(mode==='cage'){
      if(impact){
        r.cageFX={x:danger.position.x,z:r.z+danger.position.z,f};
        if(f===1)impact.emit('storm',r.cageFX.x,r.cageFX.z,now,640,0x57eaff,3.14);
      }
      crown.scale.y=.28+Math.min(f*1.5,1);
      close.scale.setScalar(3.14*(1-f));
      hit=f===1&&inside()<3.14;
    }else{
      floor.scale.setScalar(1+f*23);
      hit=f===1&&Math.hypot(x-refuge.position.x,z-refuge.position.z)>2.82;
    }
    const special=mode!=='rockfall';
    if(f===1){
      if(cycle){ready=true;pause=6.5;}
      else if(special){enemy.mode='recover';enemy.until=now+2150;}
      if(hit)nestAttack(now,false);
      if(!finished){cue('impact');combatContact('slam',x,r.z+z,now);}
      cancel();
    }
    return special;
  }
  function spread(){
    if(!r.lava.visible||!r.lavaTick)return;
    const reach=Math.min(1,.48+(r.lavaTick-1)*.13);
    r.lava.scale.setScalar(reach);
  }
  function blocks(x,z){
    if(mode!=='cage'||elapsed<1.22)return false;
    const d=Math.hypot(x-danger.position.x,z-danger.position.z);
    return (inside()<3.14)!==(d<3.14);
  }
  return {cast,cancel,update,blocks,spread,lock,breakCore,
    get core(){return cycle?core.position:null;},
    get ready(){return ready;},
    get mode(){return mode;},
    get remaining(){return duration-elapsed;},get duration(){return duration;},
    get focus(){return cycle?core.position:mode==='nova'?refuge.position:null;}
  };
}
