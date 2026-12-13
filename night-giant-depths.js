// The three deeper rooms share an on-demand scene. Its geometry and materials
// are owned by the room and released whenever the lifecycle leaves it.
const deepCenters={5:-130,6:-164,7:-198,8:-232};
let deepRoom=null;
const nestCombat={hp:5,damage:1,slamRange:3.75,slamStun:1800,flameStun:530,flameRange:7.15};

function onDepthAction(){
  if(!deepRoom||finished||afterStory||deepRoom.fall||!grounded) return;
  const item=nearDepthControl();
  if(item) item.activate();
}

function nearDepthControl(){
  return deepRoom.controls.find(c=>Math.hypot(hero.position.x-c.x,hero.position.z-deepRoom.z-c.z)<1.55&&Math.abs(hero.position.y-(c.y??0))<.24&&!c.used());
}
function refreshDepthAction(){
  const item=nearDepthControl();
  const hidden=!item||Boolean(deepRoom.fall)||!grounded;
  if(depthAction.hidden!==hidden) depthAction.hidden=hidden;
  if(item&&depthAction.textContent!==item.label) depthAction.textContent=item.label;
}

function depthBox(parent,w,h,d,x,y,z,material){
  const object=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  object.position.set(x,y,z);
  parent.add(object);
  return object;
}

function buildDepthRoom(level){
  const group=new THREE.Group(), decor=new THREE.Group();
  group.position.z=deepCenters[level];
  group.add(decor);
  scene.add(group);
  const fog=scene.fog;
  // The earlier rooms keep their original fog. Restore it on exit.
  scene.fog=new THREE.Fog(fog.color,22,52);
  const room={group,decor,z:group.position.z,controls:[],materials:[],fall:null,fog};
  const palette=level===5?[0x313951,0xc48242,0xffcc71]:
    level===6?[0x232a52,0x7552b9,0x81fff3]:[0x3d354e,0x85556d,0xff9764];
  room.stone=depthMaterial(room,new THREE.MeshStandardMaterial({color:palette[0],roughness:.86}));
  room.trim=depthMaterial(room,new THREE.MeshStandardMaterial({color:palette[1],roughness:.44,metalness:.32}));
  room.light=depthMaterial(room,new THREE.MeshBasicMaterial({color:palette[2],toneMapped:false}));
  room.dark=depthMaterial(room,new THREE.MeshStandardMaterial({color:0x161d32,roughness:.91}));
  const wash=new THREE.PointLight(palette[2],26,21,2);
  wash.position.set(0,5,0);
  group.add(wash);
  return room;
}
function depthMaterial(room,material){
  room.materials.push(material);
  return material;
}

function releaseDepthRoom(){
  if(!deepRoom) return;
  depthAction.hidden=true;
  scene.fog=deepRoom.fog;
  if(deepRoom.slice)exitCrystalback(deepRoom);
  scene.remove(deepRoom.group);
  deepRoom.group.traverse(object=>object.geometry?.dispose());
  for(const material of deepRoom.materials) material.dispose();
  deepRoom=null;
  hero.position.y=0;
}

function depthGate(room,z){
  const base=room.gateBase??0;
  const {decor,stone,trim,group}=room;
  depthBox(decor,4.4,.38,.8,0,base+3.65,z,trim);
  for(const x of [-1.95,1.95]) depthBox(decor,.65,3.5,.75,x,base+1.75,z,stone);
  return depthBox(group,3.15,3.2,.35,0,base+1.6,z,stone);
}
function liftDepthGate(room,dt){
  const base=room.gateBase??0;
  room.gate.position.y=Math.min(base+5.25,room.gate.position.y+dt*3.8);
  return room.gate.position.y>base+4.2;
}

function startDepthFall(){
  if(deepRoom.fall) return;
  deepRoom.fall={elapsed:0,y:hero.position.y};
  resetInput();
  depthAction.hidden=true;
  cue('depth-fall');
}
function updateDepthFall(dt){
  if(!deepRoom.fall) return false;
  deepRoom.fall.elapsed+=dt;
  hero.position.y=deepRoom.fall.y-10*deepRoom.fall.elapsed**2;
  if(deepRoom.fall.elapsed>=.55){
    const {x,z,y}=deepRoom.checkpoint;
    deepRoom.fall=null;
    const ferry=deepRoom.ferries?.[deepRoom.crossed];
    if(ferry){
      ferry.deck.position.z=ferry.surface.z=ferry.start;
      ferry.docked=ferry.jet.visible=ferry.hazard.visible=ferry.landing.visible=false;
    }
    hero.position.set(x,y,deepRoom.z+z);
    grounded=true;
    jumpSpeed=coyoteTime=0;
    toast('回到最近的落脚点');
  }
  return true;
}

function depthTile(room,x,z,w,d){
  depthBox(room.decor,w,.3,d,x,-.16,z,room.stone);
  for(const edge of [-1,1]) depthBox(room.decor,w,.032,.10,x,.012,z+edge*(d/2-.10),room.trim);
}

const footSupportRadius=.24;
function platformSurface(parent,w,d,x,z,y,material,trim){
  depthBox(parent,w,.42,d,x,y-.21,z,material);
  for(const side of [-1,1]){
    depthBox(parent,w,.038,.105,x,y+.019,z+side*(d/2-.0525),trim);
    depthBox(parent,.105,.038,d-.21,x+side*(w/2-.0525),y+.019,z,trim);
  }
}

function surfaceContains(surface,x,z,radius=0){
  const dx=Math.max(0,Math.abs(x-surface.x)-surface.w/2);
  const dz=Math.max(0,Math.abs(z-surface.z)-surface.d/2);
  return dx*dx+dz*dz<=radius*radius;
}
function depthSupport(room,x,z,radius=0,maxHeight=Infinity){
  let top=null;
  for(const surface of room.surfaces){
    if(surface.enabled!==false&&surface.y<=maxHeight&&surfaceContains(surface,x,z,radius)&&(top===null||surface.y>top))top=surface.y;
  }
  return top;
}
function addDepthSurface(room,x,z,w,d,y,material=room.stone){
  const surface={x,z,w,d,y};
  room.surfaces.push(surface);
  platformSurface(room.decor,w,d,x,z,y,material,room.light);
  return surface;
}

const ferryCount=6;
const ferryTravel=7.6;
const ferrySpeed=.78;
function enterMechanicalRoom(){
  const room=deepRoom=buildDepthRoom(5);
  const {group,decor,stone,trim,light,dark}=room;
  room.surfaces=[];
  const dockLight=depthMaterial(room,new THREE.MeshBasicMaterial({color:0x8affc3,toneMapped:false}));
  const jetWarning=depthMaterial(room,new THREE.MeshBasicMaterial({color:0xffe260,transparent:true,opacity:.52,depthWrite:false}));
  room.ferries=[];
  room.vents=[];
  room.crossed=0;
  room.elapsed=0;
  room.gateZ=10.5-ferryCount*18;
  room.checkpoint={x:0,z:12.8,y:0};
  room.steam=depthMaterial(room,new THREE.MeshBasicMaterial({color:0xffa56c,transparent:true,opacity:.54,depthWrite:false}));
  for(let i=0;i<=ferryCount;i++){
    const z=13-i*18;
    addDepthSurface(room,0,z,18,7,0);
    for(const [index,tileX] of [-6.8,-3.4,0,3.4,6.8].entries()){
      depthBox(decor,3.28,.024,5.45,tileX,.014,z,index%2?dark:stone);
      for(const offset of [-1.4,1.4])depthBox(decor,2.7,.026,.045,tileX,.029,z+offset,trim);
    }
    for(const side of [-1,1]){
      depthBox(decor,.45,.62,6.7,side*8.8,.31,z,trim);
      for(const offset of [-2.7,2.7])depthBox(decor,.42,1.22,.52,side*8.8,.61,z+offset,stone);
    }
    if(i===ferryCount)break;
    const x=i%2? -6:6;
    for(const side of [-1,1]){
      const chevron=depthBox(decor,.105,.031,.83,x+side*.23,.044,z-1.36,light);
      chevron.rotation.y=side*.58;
    }
    const pylonX=x+Math.sign(x)*2.6;
    depthBox(decor,.66,2.3,.71,pylonX,1.11,z-3.1,dark);
    depthBox(decor,.49,.26,.56,pylonX,2.3,z-3.1,trim);
    depthBox(decor,.28,.12,.58,pylonX,2.4,z-3.1,light);
    const start=z-5.2,end=start-ferryTravel;
    const deck=new THREE.Group();
    deck.position.set(x,0,start);
    group.add(deck);
    platformSurface(deck,3.4,2,0,0,0,trim,light);
    const jet=depthBox(deck,1.84,.48,1.87,0,.25,0,room.steam);
    jet.visible=false;
    const surface={x,z:start,w:3.4,d:2,y:0};
    room.surfaces.push(surface);
    const landing=depthBox(group,2.7,.035,1.45,x,.058,z-15.1,dockLight);
    landing.visible=false;
    const hazard=depthBox(deck,1.84,.016,1.87,0,.055,0,jetWarning);
    hazard.visible=false;
    room.ferries.push({x,start,end,deck,surface,jet,hazard,landing,docked:false});
    depthBox(decor,.16,.16,10.5,x-1.84,-.61,(start+end)/2,trim);
    depthBox(decor,.16,.16,10.5,x+1.84,-.61,(start+end)/2,trim);
    const wheel=new THREE.Mesh(new THREE.TorusGeometry(1.38,.22,7,20),trim);
    wheel.position.set(x+Math.sign(x)*2.3,-.15,(start+end)/2);
    wheel.rotation.y=Math.PI/2;
    group.add(wheel);
    depthBox(decor,2.3,.026,1.5,x,.018,z-2.65,light);
    if(i>0){
      const ventX=x*.48,ventZ=z;
      depthBox(decor,1.05,.054,5.1,ventX,.03,ventZ,dark);
      const plume=depthBox(group,.72,.50,4.85,ventX,.26,ventZ,room.steam);
      room.vents.push({x:ventX,z:ventZ,plume,offset:i*.81});
    }
  }
  room.gate=depthGate(room,room.gateZ);
  depthBox(decor,22,.36,ferryCount*18+11,0,-4.3,13-ferryCount*9,dark);
  mergeByMaterial(decor,true,false);
  hero.position.set(room.checkpoint.x,0,room.z+room.checkpoint.z);
  tip.textContent='沿金边跳上运载车，随车到站再跳下。跳过蒸汽或换到另一侧，落空回到最近站台。';
  toast('第五关 · 机械深渊');
  updateMechanicalRoom(0);
}
function moveMechanical(dx,dz){
  const room=deepRoom,p=hero.position;
  if(room.fall)return 0;
  const x=THREE.MathUtils.clamp(p.x+dx,-8.72,8.72);
  const z=THREE.MathUtils.clamp(p.z-room.z+dz,room.gateZ-.75,16.25);
  if(z<room.gateZ+1.05&&(!room.open||room.gate.position.y<=4.2||Math.abs(x)>1.1))return 0;
  if(x===p.x&&z===p.z-room.z)return 0;
  p.set(x,p.y,room.z+z);
  return 1;
}
function updateMechanicalRoom(dt){
  const room=deepRoom;
  room.elapsed+=dt;
  if(updateDepthFall(dt))return;
  const p=hero.position;
  const ferry=room.ferries[room.crossed];
  if(ferry){
    const transit=(ferry.start-ferry.surface.z)/ferryTravel;
    const phase=(room.elapsed+room.crossed*.47)%3.2;
    const jetSide=Math.floor((room.elapsed+room.crossed*.47)/3.2)%2?1:-1;
    ferry.jet.position.x=jetSide*.77;
    ferry.jet.visible=!ferry.docked&&transit>.12&&transit<.90&&phase>1.96;
    ferry.jet.scale.y=phase>2.63?1:.15;
    ferry.hazard.position.x=ferry.jet.position.x;
    ferry.hazard.visible=ferry.jet.visible;
    ferry.landing.visible=ferry.docked;
    const hint=ferry.docked?'绿灯到站 · 跳向青绿落点':ferry.jet.visible?
      '黄色区域即将喷汽 · 跳过或换到无标记一侧':
      transit>0?'运载车行进中 · 留在甲板，等前方落点变绿':'沿金边跳上运载车 · 踏上甲板才启动';
    if(tip.textContent!==hint)tip.textContent=hint;
    if(ferry.jet.visible&&phase>2.63&&p.y<.52&&
       Math.abs(p.x-ferry.x-ferry.jet.position.x)<.92&&Math.abs(p.z-room.z-ferry.surface.z)<.96){
      startDepthFall();return;
    }
    const riding=grounded&&surfaceContains(ferry.surface,p.x,p.z-room.z,footSupportRadius);
    if(riding&&!ferry.docked){
      const advance=Math.min(ferry.surface.z-ferry.end,dt*ferrySpeed);
      ferry.deck.position.z=ferry.surface.z-=advance;
      p.z-=advance;
      if(ferry.surface.z<=ferry.end+.0001){
        ferry.docked=ferry.landing.visible=true;
        cue('plate');
        toast('运载车到站，跳上下一段站台。');
      }
    }
    const destination=room.surfaces[(room.crossed+1)*2];
    if(grounded&&surfaceContains(destination,p.x,p.z-room.z)){
      if(!ferry.docked){startDepthFall();return;}
      room.crossed++;
      room.checkpoint={x:ferry.x,z:destination.z,y:0};
      cue('depth-chime');
      toast('站台 '+room.crossed+' / '+ferryCount+' · 已保存落脚点');
    }
  }
  for(const vent of room.vents){
    const cycle=(room.elapsed+vent.offset)%3.4;
    vent.plume.visible=cycle>2.08;
    vent.plume.scale.y=cycle>2.66?1:.14;
    if(cycle>2.66&&Math.abs(p.x-vent.x)<.53&&Math.abs(p.z-room.z-vent.z)<2.44&&p.y<.53){
      startDepthFall();
      return;
    }
  }
  const seconds=Math.floor(room.elapsed);
  if(room.shownTime!==seconds||room.shownCrossed!==room.crossed){
    room.shownTime=seconds;
    room.shownCrossed=room.crossed;
    progress.textContent='第 5 / 10 关 · 站台 '+room.crossed+' / '+ferryCount+' · '+seconds+' 秒';
  }
  if(room.crossed===ferryCount&&!room.open){room.open=true;tip.textContent='所有站台已通过 · 穿过升起的石门';cue('door');}
  if(room.open&&liftDepthGate(room,dt)&&p.z-room.z<room.gateZ+.28)completeLevel(5);
}

const crystalPlatforms=[
  [0,13,5,5,0],[-3,9.2,4,3.2,.65],[-6,5.5,3.8,3.3,1.3],
  [-4,1.7,3.5,3.6,2],[-7,-2,4.2,3.8,2.65],
  [0,.5,3.4,3.6,2.55],[4,-1,3.5,3.6,3.15],[7,-4.9,4.4,3.8,3.8],
  [5,-8.8,4,3.4,4.45],[1.1,-11.4,4,3.5,5.1],[0,-16.2,5.1,4.5,5.1]
];
const crystalGateZ=-17.38;
function enterCrystalRoom(){
  const room=deepRoom=buildDepthRoom(6);
  const {group,decor,stone,trim,light,dark}=room;
  room.surfaces=[];
  room.crystals=[];
  room.checkpoint={x:0,z:13,y:0};
  const facets=depthMaterial(room,new THREE.MeshStandardMaterial({color:0x48628a,roughness:.28,metalness:.27}));
  const veins=depthMaterial(room,new THREE.MeshBasicMaterial({color:0x997de4,toneMapped:false}));
  for(const [x,z,w,d,y] of crystalPlatforms){
    addDepthSurface(room,x,z,w,d,y);
    depthBox(decor,w*.78,.018,.065,x,y+.02,z,veins);
    depthBox(decor,.065,.018,d*.74,x,y+.02,z,veins);
    const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),dark);
    rock.position.set(x,y-1.57,z);
    rock.scale.set(w*.43,2.05,d*.42);
    decor.add(rock);
  }
  for(let i=0;i<48;i++){
    const angle=i*2.39996,radius=9+(i%7)*1.04;
    const shard=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),i%4?facets:veins);
    shard.position.set(Math.cos(angle)*radius,-1.45+(i%5)*.29,Math.sin(angle)*radius*1.3-1);
    shard.scale.set(.3+(i%3)*.23,1.2+(i%6)*.35,.42);
    shard.rotation.z=Math.sin(i)*.41;
    decor.add(shard);
  }
  const guideInk=depthMaterial(room,new THREE.MeshBasicMaterial({color:0x86ffc6,toneMapped:false,depthWrite:false}));
  room.paths=[[1,2,3,4],[3,5,6,7],[8,9]].map(route=>{
    const group=new THREE.Group();
    room.group.add(group);
    for(const id of route){
      const [x,z,w,d,y]=crystalPlatforms[id];
      const marker=depthBox(group,w*.42,.018,d*.34,x,y+.037,z,guideInk);
      marker.rotation.y=Math.PI/4;
    }
    mergeByMaterial(group,true,false);
    return group;
  });
  for(const [index,pad] of [4,7,9].entries()){
    const [x,z,,,y]=crystalPlatforms[pad];
    const pedestal=depthBox(group,1.1,.35,1.1,x,y+.18,z,trim);
    const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.65,0),facets);
    gem.position.set(x,y+1.08,z);
    gem.scale.y=1.48;
    group.add(gem);
    for(let i=0;i<=index;i++)depthBox(decor,.11,.025,.40,x+(i-index/2)*.21,y+.024,z+.83,light);
    const beacon=new THREE.Mesh(new THREE.CylinderGeometry(.06,.38,2.35,8),guideInk);
    beacon.position.set(x,y+2.55,z);
    group.add(beacon);
    const state={gem,beacon,lit:false};
    room.crystals.push(state);
    room.controls.push({x,z,y,label:'点亮 '+(index+1)+' 道刻纹的晶塔',used:()=>state.lit,activate:()=>{
      if(room.crystals.slice(0,index).some(crystal=>!crystal.lit)){
        toast('沿发光的边缘返回，先点亮前一座晶塔。');return;
      }
      state.lit=true;
      gem.material=pedestal.material=light;
      room.checkpoint={x,z,y};
      cue('depth-chime');
      toast(index===2?'晶桥已显现，跳到北边出口。':'已保存落脚点，寻找下一座更高的晶塔。');
    }});
  }
  room.bridge={x:.5,z:-13.55,w:2.9,d:.8,y:5.1,enabled:false};
  room.surfaces.push(room.bridge);
  room.bridgeMesh=new THREE.Group();
  platformSurface(room.bridgeMesh,room.bridge.w,room.bridge.d,room.bridge.x,room.bridge.z,room.bridge.y,trim,light);
  room.bridgeMesh.visible=false;
  group.add(room.bridgeMesh);
  room.gateBase=5.1;
  room.gate=depthGate(room,crystalGateZ);
  room.gate.position.y+=room.gateBase;
  mergeByMaterial(decor,true,false);
  hero.position.set(0,0,room.z+13);
  tip.textContent='沿青光边缘跳到更高的岩台。依次点亮三座晶塔，最后一座会显现通往出口的晶桥。';
  toast('第六关 · 幻影晶窟');
  updateCrystalRoom(0);
}
function moveCrystal(dx,dz){
  const room=deepRoom,p=hero.position;
  if(room.fall)return 0;
  const step=(x,z)=>{
    const local=z-room.z;
    if(Math.abs(x)>15||local>16.8||local<-18.1)return 0;
    if(local<crystalGateZ+1&&(!room.open||room.gate.position.y-room.gateBase<=4.2||Math.abs(x)>1.15))return 0;
    const top=depthSupport(room,x,local);
    if(top!==null&&top>p.y+.025)return 0;
    if(x===p.x&&z===p.z)return 0;
    p.set(x,p.y,z);
    return 1;
  };
  return step(p.x+dx,p.z+dz)||step(p.x+dx,p.z)||step(p.x,p.z+dz);
}
function updateCrystalRoom(dt){
  if(updateDepthFall(dt))return;
  const room=deepRoom;
  for(const item of room.crystals)item.gem.rotation.y+=dt*(item.lit?1.12:.52);
  const lit=room.crystals.filter(item=>item.lit).length;
  if(room.shownProgress!==lit){
    room.shownProgress=lit;
    room.paths.forEach((path,index)=>{path.visible=index===lit;});
    room.crystals.forEach((item,index)=>{item.beacon.visible=index===lit;});
    tip.textContent=lit===3?'晶桥已显现 · 沿青绿桥面去出口':`沿绿色落脚标记寻找第 ${lit+1} 座晶塔 · 落地后点亮`;
    progress.textContent='第 6 / 10 关 · 晶塔 '+lit+' / 3';
  }
  if(lit===3&&!room.open){
    room.open=room.bridge.enabled=room.bridgeMesh.visible=true;
    cue('door');
  }
  if(room.open&&liftDepthGate(room,dt)&&hero.position.z-room.z<crystalGateZ)completeLevel(6);
  refreshDepthAction();
}

function nestEnemy(room,kind){
  const body=new THREE.Group(), armor=new THREE.Group();
  room.group.add(body);
  body.add(armor);
  const ram=kind==='ram';
  const shell=depthMaterial(room,new THREE.MeshStandardMaterial({
    color:ram?0x4a5261:0x45365e,roughness:.61,metalness:.20,flatShading:true
  }));
  const plate=depthMaterial(room,new THREE.MeshStandardMaterial({
    color:ram?0x9b633f:0x527aa7,roughness:.47,metalness:.27,flatShading:true
  }));
  const glow=depthMaterial(room,new THREE.MeshBasicMaterial({color:ram?0xffa254:0xa6efff,toneMapped:false}));
  function part(geometry,material,x,y,z,sx=1,sy=1,sz=1){
    const mesh=new THREE.Mesh(geometry,material);
    mesh.position.set(x,y,z);
    mesh.scale.set(sx,sy,sz);
    armor.add(mesh);
    return mesh;
  }
  part(new THREE.IcosahedronGeometry(1,1),shell,0,1.14,-.33,1.14,.88,1.48);
  part(new THREE.IcosahedronGeometry(1,1),plate,0,1.34,.81,.78,.74,.78);
  part(new THREE.DodecahedronGeometry(1,0),shell,0,.91,1.43,.66,.39,.54);
  for(const side of [-1,1]){
    part(new THREE.SphereGeometry(.13,9,6),glow,side*.47,1.46,1.34,1,.65,1);
    part(new THREE.IcosahedronGeometry(.47,0),plate,side*.80,1.29,.51,1,1,1.3);
    for(const z of (ram?[-.92,.59]:[-1.1,-.35,.48])){
      const leg=part(new THREE.CylinderGeometry(.21,.17,1,6),shell,side*(ram?.76:1.01),.53,z);
      leg.rotation.z=side*.30;
      part(new THREE.DodecahedronGeometry(.31,0),plate,side*(ram?.91:1.22),.22,z+.1,1,.72,1.2);
    }
    if(ram){
      const curve=new THREE.CatmullRomCurve3([
        new THREE.Vector3(side*.55,1.62,.96),new THREE.Vector3(side*.85,1.96,1.18),
        new THREE.Vector3(side*1.13,2.09,1.49),new THREE.Vector3(side*1.17,2.14,1.86)
      ]);
      const horn=part(new THREE.TubeGeometry(curve,10,.17,6,false),plate,0,0,0);
      horn.castShadow=true;
      const tip=part(new THREE.ConeGeometry(.17,.50,6),glow,side*1.17,2.17,1.92);
      tip.rotation.x=1.38;
    }else{
      for(let i=0;i<4;i++){
        const shard=part(new THREE.OctahedronGeometry(.45,0),i===1?glow:plate,
          side*(.40+i*.11),1.95-i*.07,.54-i*.46,.87,1.7,1.18);
        shard.rotation.set(-.37,side*.35,-side*.34);
      }
    }
  }
  mergeByMaterial(armor,false,false);
  return body;
}

const nestOutline=[
  [-2.4,-20],[2.4,-20],[4.7,-17],[10.8,-15],[14.2,-10],[13,-4],
  [16.2,1],[15,7],[9.7,10.1],[7.5,15.8],[2.8,17.8],[-4.4,17.3],
  [-9.2,14.7],[-10.4,10.2],[-15.3,6.4],[-16.1,.1],[-12.4,-5],
  [-13.2,-10.5],[-9.2,-15.4],[-4.6,-17.1]
];
function nestInside(x,z,radius){
  let inside=false;
  for(let i=0,j=nestOutline.length-1;i<nestOutline.length;j=i++){
    const [ax,az]=nestOutline[j],[bx,bz]=nestOutline[i];
    if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
    const dx=bx-ax,dz=bz-az,t=THREE.MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
    if(Math.hypot(x-ax-t*dx,z-az-t*dz)<radius)return false;
  }
  return inside;
}
function buildNestTerrain(room){
  const {decor,stone,trim,dark}=room;
  const shape=new THREE.Shape(nestOutline.map(([x,z])=>new THREE.Vector2(x,-z)));
  const floor=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.40,bevelEnabled:false,curveSegments:1}),stone);
  floor.rotation.x=-Math.PI/2;
  floor.position.y=-.40;
  decor.add(floor);
  for(let i=0;i<nestOutline.length;i++){
    const [ax,az]=nestOutline[i],[bx,bz]=nestOutline[(i+1)%nestOutline.length];
    const dx=bx-ax,dz=bz-az,span=Math.hypot(dx,dz);
    if(i===0)continue;
    const ridge=depthBox(decor,span+.12,.55,1,(ax+bx)*.5,.26,(az+bz)*.5,dark);
    ridge.rotation.y=-Math.atan2(dz,dx);
    for(let j=0;j<Math.ceil(span/1.9);j++){
      const t=(j+.5)/Math.ceil(span/1.9),height=.7+((i*17+j*13)%13)*.13;
      const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1,(i+j)%3===0?1:0),j%4===0?trim:dark);
      rock.position.set(ax+dx*t,height*.43,az+dz*t);
      rock.scale.set(.71+((i+j)%3)*.23,height,.61+(i%4)*.16);
      rock.rotation.set(j*.31,i*.44,j*.27);
      decor.add(rock);
    }
  }
  for(let i=0;i<29;i++){
    const x=Math.sin(i*13.41)*14,z=Math.cos(i*5.17)*16.5;
    if(!nestInside(x,z,1.75))continue;
    const strata=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),i%3?dark:trim);
    strata.position.set(x,.012,z);
    strata.scale.set(1.18+i%4*.18,.022+i%5*.009,.32+i%6*.16);
    strata.rotation.y=i*1.71;
    decor.add(strata);
  }
  for(let i=0;i<96;i++){
    const x=Math.sin(i*2.399)*15.4,z=Math.cos(i*1.859)*17.3;
    if(!nestInside(x,z,.65))continue;
    const rock=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),i%7===0?trim:dark);
    rock.position.set(x,.024,z);
    rock.scale.set(.13+i%5*.065,.038+i%3*.024,.24+i%6*.055);
    rock.rotation.y=i*1.1;
    decor.add(rock);
  }
}

const attackColors={charge:0xffa05c,sweep:0xff705c,pulse:0xffd65f,shards:0xc9a7ff,echo:0xffa4de};
function paintDepthWarning(room,attack,now){
  const material=room.warningMaterial;
  material.color.setHex(attackColors[attack]);
  material.opacity=reduceHeroEffects.matches ? .65 : .62+.15*Math.sin(now*.018);
}
function addCounterMarker(room){
  const material=depthMaterial(room,new THREE.MeshBasicMaterial({
    color:0x8effd3,transparent:true,opacity:.82,depthWrite:false,side:THREE.DoubleSide
  }));
  const marker=new THREE.Mesh(new THREE.RingGeometry(1.46,1.62,36),material);
  marker.rotation.x=-Math.PI/2;
  marker.visible=false;
  room.group.add(marker);
  room.counterMarker=marker;
}
function showCounterWindow(room,active){
  const marker=room.counterMarker;
  marker.visible=active;
  if(active){
    const p=room.enemy.body.position;
    marker.position.set(p.x,.085,p.z);
  }
}
function enterNestRoom(){
  const room=deepRoom=buildDepthRoom(7);
  const {decor,group,stone,trim,light}=room;
  room.bounds={halfWidth:16.3,gate:-19.05,near:17.8};
  buildNestTerrain(room);
  scene.fog=new THREE.Fog(scene.fog.color,27,72);
  room.gate=depthGate(room,room.bounds.gate);
  const warningMaterial=depthMaterial(room,new THREE.MeshBasicMaterial({
    color:0xff794e,transparent:true,opacity:.48,depthWrite:false,toneMapped:false
  }));
  room.line=depthBox(group,1.75,.025,6.5,0,.039,0,warningMaterial);
  room.ring=new THREE.Mesh(new THREE.RingGeometry(3.90,4.07,44),warningMaterial);
  room.ring.rotation.x=-Math.PI/2;
  room.ring.position.y=.045;
  group.add(room.ring);
  room.line.visible=room.ring.visible=false;
  room.warningMaterial=warningMaterial;
  addCounterMarker(room);
  room.zone=new THREE.Mesh(new THREE.RingGeometry(2.26,2.49,36),warningMaterial);
  room.zone.rotation.x=-Math.PI/2;
  room.zone.visible=false;
  group.add(room.zone);
  room.sweep=new THREE.Group();
  const arc=new THREE.Mesh(new THREE.RingGeometry(.32,2.65,34,1,-Math.PI/2-Math.acos(.16),2*Math.acos(.16)),warningMaterial);
  arc.rotation.x=-Math.PI/2;
  room.sweep.add(arc);
  room.sweep.visible=false;
  group.add(room.sweep);
  room.phase=0;
  room.enemies=[{kind:'ram',body:nestEnemy(room,'ram'),hp:3},
    {kind:'pulse',body:nestEnemy(room,'pulse'),hp:4}];
  room.enemies[1].body.visible=false;
  room.grace=performance.now()+1300;
  heroHp=nestCombat.hp;
  refreshHealth();
  hero.position.set(0,0,room.z+9.8);
  skills.style.display='';
  aimMarker.visible=true;
  beginNestPhase(0,performance.now());
  mergeByMaterial(decor,true,false);
  toast('第七关 · 深渊兽巢');
}
function beginNestPhase(phase,now){
  const room=deepRoom;
  room.phase=phase;
  room.wasCounter=false;
  showCounterWindow(room,false);
  const beast=room.enemy=room.enemies[phase];
  beast.body.position.set(phase?1.8:0,0,phase?-6:-2);
  beast.body.visible=true;
  beast.mode='pursue';beast.until=now+1100;beast.slide=0;beast.turn=0;
  tip.textContent=phase?'棱晶猎兽会释放贴地震波，并在你的脚下标记落晶。跳过震波，离开落晶标记。':
    '岩角兽会冲撞和近身角扫。侧移避开直线，角扫蓄力时退开，也可用石甲反震。';
  showNestStatus();
}
function showNestStatus(){
  if(deepRoom.slice)return crystalStatus(deepRoom);
  const room=deepRoom;
  progress.textContent=room.open?'第 7 / 10 关 · 两重守卫已击退 · 穿过石门':
    '第 7 / 10 关 · 守关 '+(room.phase+1)+' / 2 · 守卫 '+room.enemy.hp+' · 生命 '+heroHp+' / 5';
}
function moveNest(dx,dz){
  const room=deepRoom,p=hero.position,enemy=room.enemy;
  const {halfWidth,gate,near}=room.bounds;
  const x=THREE.MathUtils.clamp(p.x+dx,-halfWidth,halfWidth);
  const z=THREE.MathUtils.clamp(p.z-room.z+dz,gate-.25,near);
  if(z<gate+1.45&&(!room.open||room.gate.position.y<=4.2||Math.abs(x)>1.16)) return 0;
  const allowed=(a,b)=>(room.slice?!atSliceAltar(a,b,.4):nestInside(a,b,.43))&&(!enemy.hp||
    Math.hypot(a-enemy.body.position.x,b-enemy.body.position.z)>=
    Math.min(1.36,Math.hypot(p.x-enemy.body.position.x,p.z-room.z-enemy.body.position.z))-1e-6);
  const beforeX=p.x,beforeZ=p.z;
  if(allowed(x,z))p.set(x,p.y,room.z+z);
  else{
    if(allowed(x,p.z-room.z))p.x=x;
    if(allowed(p.x,z))p.z=room.z+z;
  }
  return Math.hypot(p.x-beforeX,p.z-beforeZ)>1e-5?1:0;
}
function moveNestEnemy(enemy,dx,dz){
  const p=enemy.body.position;
  const {halfWidth,gate,near}=deepRoom.bounds;
  const x=THREE.MathUtils.clamp(p.x+dx,-halfWidth+.63,halfWidth-.63);
  const z=THREE.MathUtils.clamp(p.z+dz,gate+1.8,near-1.35);
  if(deepRoom.slice||nestInside(x,z,.88))p.set(x,0,z);
  else if(nestInside(x,p.z,.88))p.x=x;
  else if(nestInside(p.x,z,.88))p.z=z;
}
function hitNestEnemy(damage,now,stun,shove=false,feedback=shove?'slam':'flame'){
  if(deepRoom.slice)return strikeCrystalback(damage,now,stun,shove,feedback);
  const room=deepRoom,enemy=room.enemy;
  if(!enemy.hp) return;
  if(feedback)combatContact(feedback,enemy.body.position.x,room.z+enemy.body.position.z,now);
  enemy.hp=Math.max(0,enemy.hp-damage);
  enemy.mode='stun';enemy.until=now+stun;
  room.line.visible=room.ring.visible=room.zone.visible=room.sweep.visible=false;
  if(!enemy.hp){
    enemy.body.visible=false;
    showCounterWindow(room,false);
    enemy.slide=0;
    cue('crystal');
    if(room.phase===0){
      room.nextPhase=now+1250;
      toast('岩角兽已退，棱晶猎兽正在苏醒。');
    }else{
      room.open=true;
      cue('door');
      toast('兽巢石门已开。');
    }
  }else if(shove){
    const p=enemy.body.position;
    const dx=p.x-hero.position.x,dz=p.z-(hero.position.z-room.z),length=Math.hypot(dx,dz);
    enemy.kx=length>.001?dx/length:Math.sin(hero.rotation.y);
    enemy.kz=length>.001?dz/length:Math.cos(hero.rotation.y);
    enemy.slide=.30;
  }
  showNestStatus();
}
function useNestSkill(type,now){
  const room=deepRoom,enemy=room.enemy,p=enemy.body.position;
  const x=p.x-hero.position.x,z=p.z-hero.position.z+room.z;
  if(type==='shield'){wardEffect(now);return;}
  if(type==='slam'){
    slamEffect(now);
    if(Math.hypot(x,z)<nestCombat.slamRange)hitNestEnemy(nestCombat.damage,now,nestCombat.slamStun,true);
    return;
  }
  flameEffect(now);
  const fx=-Math.sin(hero.rotation.y),fz=-Math.cos(hero.rotation.y),ahead=x*fx+z*fz;
  if(ahead>.23&&ahead<nestCombat.flameRange&&Math.abs(x*fz-z*fx)<1.1){
    hitNestEnemy(nestCombat.damage,now,nestCombat.flameStun);
  }
}
function nestAttack(now,contact){
  const room=deepRoom;
  if(now<shieldUntil&&wardCharges>0){
    if(--wardCharges===0)shieldUntil=0;
    if(contact)hitNestEnemy(1,now,1450,false,null);
    combatContact('ward',hero.position.x,hero.position.z,now);
    haptic([20,30,35]);
    cue('impact');
    return true;
  }
  if(now<room.grace) return;
  damageHero(now);
  showNestStatus();
  cue('impact');
  room.grace=now+1000;
  if(!heroHp)failLevel(stage);
}
function nestSweepEffect(x,z,yaw,now){
  const group=new THREE.Group();
  group.position.set(x,.34,z);
  group.rotation.y=yaw;
  const arc=visual(new THREE.RingGeometry(.78,1,36,1,-Math.PI/2-Math.acos(.16),2*Math.acos(.16)),0xffa357);
  arc.rotation.x=-Math.PI/2;
  group.add(arc);
  animateEffect(group,now,410,age=>{
    arc.scale.setScalar(.82+age*2.15);
    arc.material.opacity=1-age;
  });
  cue('beast-charge');
}
function nestShardEffect(x,z,now){
  const group=new THREE.Group();
  group.position.set(x,.14,z);
  const burst=visual(new THREE.RingGeometry(2.06,2.53,32),0xa3efff);
  burst.rotation.x=-Math.PI/2;
  group.add(burst);
  const shards=Array.from({length:9},(_,i)=>{
    const shard=visual(new THREE.OctahedronGeometry(.32,0),i%2?0x9effee:0xd1b2ff);
    shard.scale.y=2.1;
    group.add(shard);
    return shard;
  });
  animateEffect(group,now,490,age=>{
    burst.material.opacity=(1-age)*.86;
    for(const [i,shard] of shards.entries()){
      const a=i*2.39996,r=.45+i*.195;
      shard.position.set(Math.cos(a)*r,Math.max(.14,3.25-age*11),Math.sin(a)*r);
      shard.rotation.z=i*.33+age;
      shard.material.opacity=1-age;
    }
  });
  cue('depth-chime');
}

function updateNestRoom(dt,now){
  if(deepRoom.slice)return updateCrystalback(dt,now);
  const room=deepRoom;
  if(room.open){
    if(liftDepthGate(room,dt)&&hero.position.z-room.z<room.bounds.gate+.5)completeLevel(7);
    return;
  }
  const enemy=room.enemy;
  if(!enemy.hp){
    if(now>=room.nextPhase)beginNestPhase(1,now);
    return;
  }
  const p=enemy.body.position;
  const x=hero.position.x-p.x,z=hero.position.z-room.z-p.z,range=Math.hypot(x,z);
  if(enemy.slide>0){
    const next=Math.max(0,enemy.slide-dt),travel=2.25*(enemy.slide**3-next**3)/.30**3;
    moveNestEnemy(enemy,enemy.kx*travel,enemy.kz*travel);
    enemy.slide=next;
  }
  const counter=enemy.mode==='recover'||enemy.mode==='stun';
  showCounterWindow(room,counter);
  if(counter&&!room.wasCounter){
    tip.textContent='青绿圈 · 守卫收招，趁机反击';
    cue('counter');
  }
  room.wasCounter=counter;
  const armor=enemy.body.children[0];
  armor.position.y=enemy.mode==='charge'?.11*Math.sin(now*.038):.035*Math.sin(now*.013);
  const warning=enemy.mode==='warn';
  const tension=warning?THREE.MathUtils.clamp(1-(enemy.until-now)/(enemy.kind==='ram'?800:1070),0,1):0;
  armor.rotation.x=warning?(.08+.18*tension)*(enemy.attack==='pulse'||enemy.attack==='shards'?-1:1):enemy.mode==='charge'?-.12:0;
  armor.rotation.z=warning&&enemy.attack==='sweep'?-.28*tension:0;
  if(warning&&enemy.attack==='pulse')armor.position.y+=.24*tension;
  if(warning&&enemy.attack==='shards')armor.position.y+=.12*tension;
  if(enemy.mode==='stun'||enemy.mode==='recover'){
    if(now>=enemy.until){
      enemy.mode='pursue';enemy.until=now+775;
      showCounterWindow(room,false);
      room.wasCounter=false;
      tip.textContent='留意守卫蓄力 · 直线横移、扇面绕后、贴地震波起跳';
    }
  }else if(enemy.mode==='warn'){
    paintDepthWarning(room,enemy.attack??(enemy.kind==='ram'?'charge':'pulse'),now);
    if(now>=enemy.until){
      room.line.visible=room.ring.visible=false;
      room.zone.visible=room.sweep.visible=false;
      if(enemy.attack==='shards'){
        enemy.mode='recover';enemy.until=now+1120;
        nestShardEffect(room.zone.position.x,room.z+room.zone.position.z,now);
        if(Math.hypot(hero.position.x-room.zone.position.x,hero.position.z-room.z-room.zone.position.z)<2.49)nestAttack(now,false);
      }else if(enemy.attack==='sweep'){
        enemy.mode='recover';enemy.until=now+1250;
        nestSweepEffect(p.x,room.z+p.z,enemy.body.rotation.y,now);
        if(range<2.65&&(range<.6||(x*enemy.vx+z*enemy.vz)/range>.16))nestAttack(now,true);
      }else if(enemy.kind==='ram'){
        enemy.mode='charge';enemy.until=now+530;
        monsterRelease(false,p.x,room.z+p.z,Math.atan2(enemy.vx,enemy.vz),now);
      }else{
        enemy.mode='recover';enemy.until=now+1150;
        monsterRelease(true,p.x,room.z+p.z,0,now);
        if(range<4.05&&hero.position.y<shockwaveHeight)nestAttack(now,false);
      }
    }
  }else if(enemy.mode==='charge'){
    moveNestEnemy(enemy,enemy.vx*9.8*dt,enemy.vz*9.8*dt);
    const reached=Math.hypot(hero.position.x-p.x,hero.position.z-room.z-p.z)<1.38;
    if(reached||now>=enemy.until){
      enemy.mode='recover';enemy.until=now+1200;
      if(reached)nestAttack(now,true);
    }
  }else if(range>.001){
    const trigger=enemy.kind==='ram'?5.55:enemy.turn%2?6.8:3.9;
    enemy.body.rotation.y=Math.atan2(x,z);
    if(range>trigger)moveNestEnemy(enemy,x/range*1.92*dt,z/range*1.92*dt);
    else if(now>=enemy.until){
      enemy.vx=x/range;enemy.vz=z/range;
      enemy.attack=enemy.kind==='ram'?(range<2.65&&enemy.turn%2?'sweep':'charge'):(enemy.turn%2?'shards':'pulse');
      enemy.turn++;
      enemy.mode='warn';enemy.until=now+(enemy.kind==='ram'?800:1070);
      room.line.rotation.y=enemy.body.rotation.y;
      room.line.position.set(p.x+enemy.vx*3.25,.039,p.z+enemy.vz*3.25);
      room.ring.position.set(p.x,.045,p.z);
      room.line.visible=enemy.attack==='charge';
      room.ring.visible=enemy.attack==='pulse';
      room.zone.visible=enemy.attack==='shards';
      room.sweep.visible=enemy.attack==='sweep';
      if(enemy.attack==='shards')room.zone.position.set(hero.position.x,.056,hero.position.z-room.z);
      if(enemy.attack==='sweep'){room.sweep.position.set(p.x,.061,p.z);room.sweep.rotation.y=enemy.body.rotation.y;}
      tip.textContent={
        charge:'岩角兽 · 沿直线冲撞，横移闪避。',
        sweep:'岩角兽 · 橙色扇面即将横扫，退开或绕到身后。',
        pulse:'棱晶猎兽 · 贴地震波，起跳或撤离圆环。',
        shards:'棱晶猎兽 · 落晶已锁定，马上离开圆环。'
      }[enemy.attack];
      paintDepthWarning(room,enemy.attack,now);
      cue('warn-'+enemy.attack);
    }
  }
}

// Side-scrolling level five shares the campaign renderer, clock and hero.
function runForgePrototype(){
  const previousTitle=document.title;
  document.title="第五关 · 云桥遗迹 | 夜巨人";
  const listeners=new AbortController();
  const world=new THREE.Scene();
  // Paint once at low resolution. The camera samples a moving window of the valley.
  function pixelMap(w,h,paint){
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext('2d');
    paint((color,x,y,width,height)=>{
      ctx.fillStyle=color;
      ctx.fillRect(Math.round(x),Math.round(y),width,height);
    });
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    map.magFilter=map.minFilter=THREE.NearestFilter;
    map.generateMipmaps=false;
    return map;
  }
  const valley=pixelMap(1024,320,rect=>{
    let seed=721;
    const random=n=>{seed=seed*16807%2147483647;return seed%n;};
    const sky=['#235295','#2868b5','#3382ce','#439be0','#60b4eb','#80ccef','#a1def5','#c1ebf2','#ffedca','#ffcf99'];
    sky.forEach((color,i)=>rect(color,0,i*16,1024,16));
    for(let i=0;i<90;i++)rect('#baeaff',random(1024),random(76),1,1);
    for(let x=104;x<1024;x+=342){
      for(let y=-18;y<=18;y++){
        const r=Math.round(Math.sqrt(324-y*y));
        rect(y<5?'#fffbd3':'#ffe486',x-r,90+y,r*2,1);
      }
    }
    for(let i=0;i<38;i++){
      const x=random(1024),y=59+random(64);
      for(const dx of [-1024,0,1024]){
        const a=x+dx;
        rect('#b1ddff',a-18,y,39,4);
        rect('#fff5e0',a-12,y-5,25,6);
        rect('#fff5e0',a-5,y-9,12,6);
        rect('#ffffff',a-4,y-9,9,2);
        rect('#fff5e0',a-23,y-1,45,2);
      }
    }
    // Periodic ridges meet at the wrap seam. Warm window lights mark the aqueduct.
    for(let x=0;x<1024;x+=2){
      const a=x*Math.PI/512;
      const y=134+Math.floor(14*Math.sin(a*7)+6*Math.cos(a*19)+random(3));
      rect('#7399cb',x,y,2,90);
      rect('#c2d9eb',x,y,2,Math.max(1,127-y));
      const ledge=153+Math.round(8*Math.sin(a*12)+4*Math.sin(a*31));
      rect('#466798',x,ledge,2,90);
      rect('#66b6b5',x,ledge,2,3);
    }
    for(let x=18;x<1024;x+=128){
      const top=107+random(25);
      rect('#485680',x,top,11,60);
      rect('#6976a1',x,top,4,52);
      rect('#324670',x-2,top,15,3);
      rect('#ffde84',x+2,top+5,2,6);
      rect('#ffde84',x+7,top+5,2,6);
      for(let j=0;j<6;j++)rect('#ba5964',x+5-j,top-12+j*2,2+j*2,2);
      rect('#423e69',x+5,top-20,1,10);
      rect('#ff7954',x+6,top-20,9,4);
    }
    rect('#394775',0,160,1024,6);
    rect('#c88479',0,160,1024,2);
    for(let x=0;x<1024;x+=32){
      rect('#394775',x,166,7,60);
      for(let j=0;j<5;j++)rect('#394775',x-9+j*2,166+j*2,25-j*4,2);
    }
    for(let x=0;x<1024;x+=2){
      const a=x*Math.PI/512;
      const y=203+Math.round(13*Math.cos(a*9)+6*Math.sin(a*22)+random(5));
      rect('#253660',x,y,2,170);
      rect('#33708a',x,y,2,3);
      const base=245+Math.floor(11*Math.sin(a*13)+random(8));
      rect('#172345',x,base,2,100);
    }
    for(let i=0;i<220;i++)rect('#ffbf72',random(1024),220+random(100),1,2);
  });
  valley.wrapS=THREE.RepeatWrapping;
  world.background=valley;
  const sideCamera=new THREE.OrthographicCamera(-12,12,7,-7,.1,90);
  const key=new THREE.DirectionalLight(0xffd8a2,2);
  key.position.set(-3,8,6);
  world.add(key,new THREE.HemisphereLight(0xc9e7ff,0x62404f,1.65),hero);
  const iron=mat(0x384b64,.52),dark=mat(0x1c293d,.45),copper=mat(0xa76947,.57);
  const brass=mat(0xd59451,.43),teal=mat(0x268b87,.38),cap=mat(0xaf6532,.26);
  const lamp=new THREE.MeshBasicMaterial({color:0xffbf72});
  const green=new THREE.MeshBasicMaterial({color:0x93ffd6});
  const hazard=new THREE.MeshBasicMaterial({color:0xffa252,transparent:true,opacity:.62});
  const hpMaterial=new THREE.MeshBasicMaterial({color:0xff615a});
  const brick=mat(0xd56547,.58),trim=mat(0xffcc68,.45);
  const moss=mat(0x48be91,.44);
  const geometry={
    ball:new THREE.IcosahedronGeometry(1,1),gear:new THREE.TorusGeometry(.66,.19,6,15),
    rod:new THREE.CylinderGeometry(.18,.24,.48,8)
  };
  const finish=306,pace=4.5,platforms=[],foes=[],mushrooms=[],vents=[];
  const checkpoints=[3,79,157,235];
  function platform(x,w,y,lift=0,thickness=0){
    const group=new THREE.Group();
    group.position.set(x,y,0);
    world.add(group);
    const height=w>20?2.4:.84;
    depthBox(group,w,height-.2,3.4,0,-(height+.2)/2,0,iron);
    depthBox(group,w,.20,3.54,0,-.095,0,lift?green:moss);
    depthBox(group,w,.09,.14,0,-.23,1.76,trim);
    for(let row=0;row<(w>20?4:1);row++){
      for(let left=-w/2-row%2*.62;left<w/2;left+=1.24){
        const min=Math.max(left,-w/2),max=Math.min(left+1.24,w/2);
        if(max-min>.08)depthBox(group,max-min-.06,.46,.11,(min+max)/2,-.54-row*.52,1.74,row<2?brick:copper);
      }
    }
    mergeByMaterial(group,true,false);
    if(thickness)group.scale.y=thickness/height;
    // Separate upper decks in depth instead of toggling blended materials.
    const offset=y>0&&!thickness?-.26:0;
    if(offset){
      group.scale.z=.3;group.position.z=-1.36;group.position.y+=offset;
    }
    const item={x,w,y,base:y,lift,offset,group};
    platforms.push(item);
    return item;
  }
  function orb(parent,material,x,y,z,sx,sy,sz){
    const item=new THREE.Mesh(geometry.ball,material);
    item.position.set(x,y,z);
    item.scale.set(sx,sy,sz);
    parent.add(item);
    return item;
  }
  function pixelBeast(rows,colors){
    const palette={X:'#221b40',W:'#fff7cf',Y:'#ffc452',...colors};
    const map=pixelMap(16,14,rect=>rows.forEach((row,y)=>{
      [...row].forEach((c,x)=>{if(palette[c])rect(palette[c],x,y,1,1);});
    }));
    return new THREE.MeshBasicMaterial({map,alphaTest:.5,side:THREE.DoubleSide});
  }
  const rivetCoat=pixelBeast([
    '..XX........XX..','..XRX......XRX..','..XYRXXXXXXRYX..','..XRYRRRRRRYRX..',
    '.XRRROOOOOORRRX.','XRRROXXXXXXORRRX','XROXXWWXXWWXXORX','XROXXWYXXYWXXORX',
    '.XOOXXXXXXXXOOX.','..XOOWWYYWWOOX..','...XOOOYYOOOX...','....XXOOOOXX....',
    '......XXXX......','................'
  ],{R:'#ff7336',O:'#bd3545'});
  const wheelCoat=pixelBeast([
    '......XXXX......','..XX..XYYX..XX..','.XTTXXBBBBXXTTX.','.XTBTTTTTTTTBTX.',
    '..XBTXXXXXXTBX..','XXBTXWWYYWWXTBXX','XYBTXWXXXXWXTBYX',
    'XYBTXWXXXXWXTBYX','XXBTXWWYYWWXTBXX','..XBTXXXXXXTBX..','.XTBTTTTTTTTBTX.',
    '.XTTXXBBBBXXTTX.','..XX..XYYX..XX..','......XXXX......'
  ],{T:'#29ebd1',B:'#197fa7'});
  const coatPlane=new THREE.PlaneGeometry(1.86,1.62);
  function crawler(x,lo,hi,kind){
    const group=new THREE.Group(),feet=new THREE.Group();
    world.add(group);group.add(feet);
    const shell=new THREE.Mesh(coatPlane,kind==='wheel'?wheelCoat:rivetCoat);
    shell.position.y=.89;
    group.add(shell);
    for(const n of [-1,1])depthBox(feet,.4,.29,.39,n*.38,.15,.05,dark);
    foes.push({x,start:x,lo,hi,kind,dir:1,group,shell,feet,state:'patrol'});
  }
  function mushroom(x,y){
    const group=new THREE.Group(),stem=new THREE.Mesh(geometry.rod,brass);
    stem.position.y=.28;
    group.add(stem);
    orb(group,cap,0,.58,0,.50,.29,.45);
    for(const n of [-1,1])orb(group,lamp,n*.22,.75,.19,.10,.07,.09);
    group.position.set(x,y,0);
    world.add(group);
    mushrooms.push({x,y,group,used:false});
  }

  // Floating energy caches are pass-through so the giant can run underneath.
  const caches=[],shots=[];
  function spark(){
    const group=new THREE.Group();
    world.add(group);
    orb(group,lamp,0,0,0,.31,.31,.31);
    const halo=new THREE.Mesh(geometry.gear,green);
    halo.scale.setScalar(.55);
    group.add(halo);
    group.visible=false;
    return group;
  }
  for(const x of [7,42,85,121,187,225,278]){
    const box=depthBox(world,1.42,1.34,1,x,4.65,0,teal);
    const rune=depthBox(box,.64,.64,.08,0,0,.53,green);
    rune.rotation.z=Math.PI/4;
    depthBox(rune,.32,.32,.1,0,0,.06,brass);
    const drop=new THREE.Sprite();
    drop.visible=false;drop.scale.set(1.95,1.46,1);world.add(drop);
    caches.push({x,box,rune,drop,age:-1});
  }
  for(let i=0;i<3;i++){
    const group=spark();
    group.scale.setScalar(.66);
    orb(group,brass,-.46,0,0,.42,.14,.14);
    shots.push({group,life:0});
  }
  const pickups={
    flame:['火焰弹','🔥'], ladle:['饭勺','🥄'], poison:['毒蘑菇','☠'],
    wings:['翅膀','🪽'], feast:['大鸡腿','🍗'], card:['变身卡','🌙']
  };
  // Deal one of each and one bonus. Checkpoint retries keep the same deal.
  function deal(){
    const keys=Object.keys(pickups);
    const bag=[...keys,keys[Math.floor(Math.random()*keys.length)]];
    for(const cache of caches){
      cache.kind=bag.splice(Math.floor(Math.random()*bag.length),1)[0];
    }
  }
  deal();
  const icons={};
  for(const [kind,[name,icon]] of Object.entries(pickups)){
    const canvas=document.createElement('canvas');
    canvas.width=128;canvas.height=96;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle=['poison','feast'].includes(kind)?'#9d173e':'#104956';
    ctx.fillRect(0,0,128,96);
    ctx.strokeStyle='#ffe699';ctx.lineWidth=5;ctx.strokeRect(2,2,124,92);
    ctx.textAlign='center';ctx.fillStyle='#fff6cf';ctx.font='44px sans-serif';
    ctx.fillText(icon,64,48);ctx.font='bold 30px sans-serif';ctx.fillText(name,64,84);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    icons[kind]=new THREE.SpriteMaterial({map});
  }
  const spoon=new THREE.Group();
  world.add(spoon);
  depthBox(spoon,1.65,.13,.15,.82,0,0,brass);
  orb(spoon,trim,1.85,0,0,.52,.29,.24);
  const wings=new THREE.Group();
  world.add(wings);
  for(const sign of [-1,1]){
    for(let i=0;i<3;i++){
      orb(wings,green,sign*(1.13-i*.13),.52-i*.33,0,.87-i*.12,.18,.14).rotation.z=sign*.47;
    }
  }
  // Original star knight in violet armour, a crescent plume and a split cape.
  const knight=new THREE.Group();
  world.add(knight);
  const violet=mat(0x824cc8,.3),silver=mat(0xe4efff,.35),skin=mat(0xffbd86,.4);
  const limbs=[];
  for(const n of [-1,1]){
    const boot=new THREE.Group();
    boot.position.set(n*.22,1,0);knight.add(boot);limbs.push(boot);
    depthBox(boot,.31,.88,.34,0,-.43,0,violet);
    depthBox(boot,.42,.21,.44,.05,-.89,0,silver);
    orb(knight,violet,-.49,n*.14+1.31,-.28,.43,.85,.18).rotation.z=-.47;
    orb(knight,silver,n*.46,1.68,0,.2,.4,.22).rotation.z=n*.24;
    orb(knight,trim,n*.45,1.96,0,.28,.19,.25);
  }
  orb(knight,violet,0,1.57,0,.46,.58,.34);
  depthBox(knight,.92,.14,.72,0,1.26,0,trim);
  orb(knight,green,0,1.8,.35,.13,.16,.1);
  orb(knight,skin,.09,2.4,0,.44,.49,.42);
  orb(knight,dark,-.06,2.65,-.08,.54,.43,.5);
  orb(knight,dark,-.4,2.22,0,.26,.53,.4);
  for(const x of [0,.34])orb(knight,dark,x,2.4,.39,.046,.097,.05);
  depthBox(knight,.97,.11,.88,0,2.66,0,trim);
  const crest=new THREE.Mesh(new THREE.TorusGeometry(.22,.056,6,15,4.5),lamp);
  crest.position.set(.04,2.9,.44);crest.rotation.z=.8;knight.add(crest);
  const spinners=[],armLength=.65;
  for(const x of [28,69,128,285]){
    const pivot=new THREE.Group();
    pivot.position.set(x,1.25,0);world.add(pivot);
    orb(pivot,brass,0,0,0,.2,.2,.2);
    depthBox(pivot,armLength,.09,.1,armLength/2,0,0,iron);
    const ball=new THREE.Group();pivot.add(ball);ball.position.x=armLength;
    orb(ball,dark,0,0,0,.4,.4,.39);
    orb(ball,hpMaterial,0,0,.38,.16,.16,.09);
    const spike=new THREE.ConeGeometry(.14,.34,5);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,tip=new THREE.Mesh(spike,trim);
      tip.position.set(.45*Math.cos(a),.45*Math.sin(a),0);
      tip.rotation.z=a-Math.PI/2;ball.add(tip);
    }
    spinners.push({x,pivot});
  }
  for(let section=0;section<8;section++){
    const start=section*39;
    const canyon=section===4||section===6;
    if(canyon){
      platform(start+2,4,0);
      platform(start+6.6,2.18,.45,0,1.42);
      platform(start+10,section===4?1.72:1.36,.88,0,.53);
      platform(start+13.7,1.94,.31,0,1.05);
      platform(start+26,20,0);
    }else platform(start+18,36,0);
    if(section) crawler(start+(canyon?21:19),start+(canyon?19:16),start+24,section%2||section===2?'wheel':'rivet');
    if(section>=2){
      const x=start+28,plume=depthBox(world,1.28,1.22,1.8,x,.61,0,hazard);
      vents.push({x,plume,offset:section*.63,active:false});
    }
    if(section<7&&section%2===1)platform(start+37.5,1.55,-.3,1.08);
  }
  crawler(12,10,15,'rivet');
  crawler(101,100.1,101.9,'rivet');
  for(const x of [21,209])mushroom(x,0);
  platform(46,3.2,.68);
  platform(50,3.4,1.38);
  platform(58,12,2.05);

  const barrier=depthBox(world,.84,1.55,.9,56,2.57,-1.36,copper);
  depthBox(barrier,.12,.66,.04,0,0,.47,hpMaterial).rotation.z=.54;
  const floorBarrier=depthBox(world,.83,1.23,2.5,109,.61,0,copper);
  depthBox(floorBarrier,.12,.66,.04,0,0,1.26,hpMaterial).rotation.z=.54;
  platform(135,4.4,.58,.52);
  platform(140,3.8,1.4);

  const beacons=checkpoints.slice(1).map(x=>{
    depthBox(world,.20,2.35,.36,x,1.14,-1.45,brass);
    return depthBox(world,.88,.36,.20,x+.37,2.21,-1.43,lamp);
  });
  for(const z of [-1.4,1.4])depthBox(world,.7,3.65,.61,finish,1.82,z,copper);
  depthBox(world,.78,.27,3.45,finish,3.7,0,green);


  document.body.classList.add('forge-prototype');
  const style=document.createElement('style');
  style.textContent=`
    .forge-prototype #game-controls>:not(.forge-ui):not(#restart):not(#choose-level):not(#audio-tools),.forge-prototype #hud,.forge-prototype #inspect-hero{display:none}
    .forge-prototype #foot{display:none}
    .forge-prototype #audio-tools{bottom:calc(max(24px,env(safe-area-inset-bottom)) + 76px)}
    @media(max-height:480px){.forge-prototype #audio-tools{bottom:22px;right:50%;transform:translateX(50%)}}
    .forge-prototype #restart,.forge-prototype #choose-level{top:max(12px,env(safe-area-inset-top))}
    @media(max-width:365px){.forge-summary strong{font-size:14px!important}.forge-summary span{font-size:11px!important}}
    .forge-ui{position:absolute;inset:0;pointer-events:none!important;color:#fff0dd}
    .forge-ui button{pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none}
    .forge-summary{position:absolute;top:max(12px,env(safe-area-inset-top));left:14px;right:14px;display:flex;justify-content:space-between;gap:12px;text-shadow:0 2px 3px #152552}
    .forge-summary strong{display:block;font-size:17px;color:#ffd298}
    .forge-summary span{font-size:13px}
    .forge-ui button{border:1px solid #c9a476;background:#25263ae8;color:#fff4e5;border-radius:12px;font:inherit}
    .forge-hint{position:absolute;top:max(65px,calc(env(safe-area-inset-top) + 53px));left:14px;right:14px;color:white;font-size:13px;text-shadow:0 1px 3px #102043;background:#14234dbd;padding:7px 10px;border-radius:6px}
    .forge-ui .forge-drive{position:absolute;bottom:max(24px,env(safe-area-inset-bottom));left:12px;width:min(39vw,156px);height:62px;border-radius:34px;padding:0;display:flex;align-items:center;justify-content:space-between;color:#ffce90;box-shadow:inset 0 3px 12px #07091d}
    .forge-drive span{padding:0 9px}
    .forge-drive i{position:absolute;left:calc(50% - 26px);width:52px;height:52px;background:radial-gradient(circle at 40% 32%,#ffe5a9,#b76d3c 74%);border-radius:50%;box-shadow:0 3px 7px #080a18;pointer-events:none}
    .forge-ui .forge-action{position:absolute;bottom:max(24px,env(safe-area-inset-bottom));right:12px;width:min(20vw,78px);height:64px;font-weight:bold;border-radius:28px}
    .forge-ui #forge-fire{right:calc(22px + min(20vw,78px));color:#9affdf;border-color:#72e9be;background:#143c44}
    #forge-fire:disabled{opacity:.52}
    .forge-result{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);width:min(88%,330px);padding:22px;background:#21253a;color:#fff0ce;border:1px solid #e5bd84;border-radius:13px;text-align:center}
    .forge-result strong{display:block;font-size:20px;margin-bottom:8px}
    #forge-score{font-size:13px}
    .forge-result button{padding:10px 12px;margin-top:14px}
    #forge-next{background:#ffd291;color:#26213a;margin-left:6px}
  `;
  document.head.append(style);
  const ui=document.createElement('section');
  ui.className='forge-ui';
  ui.innerHTML=`
    <header class="forge-summary"><div><strong>第五关 · 云桥遗迹</strong><span id="forge-status"></span></div></header>
    <p class="forge-hint" id="forge-hint"></p>
    <button class="forge-drive" id="forge-stick" aria-label="水平摇杆"><span>◀</span><i></i><span>▶</span></button>
    <button class="forge-action" id="forge-fire" disabled>未充能</button>
    <button class="forge-action" id="forge-jump">跳跃</button>
    <div class="forge-result" id="forge-result" hidden role="status"><strong>第五关通过</strong><div id="forge-score"></div><button id="forge-retry">再跑一次</button><button id="forge-next">前往晶窟</button></div>`;
  gameControls.append(ui);
  const label=ui.querySelector('#forge-status'),hint=ui.querySelector('#forge-hint');
  const result=ui.querySelector('#forge-result'),score=ui.querySelector('#forge-score');
  const input=new Map(),directions={ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1,KeyF:'fire',Space:'jump',ArrowUp:'jump'};
  const state={x:3,y:0,vy:0,on:platforms[0],facing:1,large:false,shield:0,elapsed:0,checkpoint:0,
    powered:false,cooldown:0,jumpBuffer:0,grace:0,land:0,stomps:0,falls:0,done:false};
  let jumpHeld=false;
  function jumpMultiplier(){return state.wings?2:state.feast?Math.SQRT1_2:1;}
  function syncJump(){
    const next=[...input.values()].includes('jump');
    if(next&&!jumpHeld)state.jumpBuffer=.15;
    if(!next&&jumpHeld&&state.vy>0)state.vy=Math.min(state.vy,3.2*jumpMultiplier());
    jumpHeld=next;
  }
  const stick=ui.querySelector('#forge-stick'),knob=stick.querySelector('i'),fire=ui.querySelector('#forge-fire');
  let owner=null;
  function steer(id,x){
    if(owner!==id)return;
    const r=stick.getBoundingClientRect(),limit=r.width/2-29;
    const dx=THREE.MathUtils.clamp(x-r.left-r.width/2,-limit,limit);
    knob.style.transform='translateX('+dx+'px)';
    input.set(id,Math.abs(dx)<8?0:Math.sign(dx));
  }
  function release(id){
    if(owner===id){owner=null;knob.style.transform='';}
    input.delete(id);syncJump();
  }
  function press(id,x,value){
    if(value==='stick'){
      if(owner!==null)return;
      owner=id;steer(id,x);
    }else input.set(id,value);
    syncJump();
  }
  stick.addEventListener('touchmove',event=>{
    event.preventDefault();
    for(const t of event.changedTouches)steer('t'+t.identifier,t.clientX);
  },{passive:false});
  stick.addEventListener('pointermove',e=>steer('p'+e.pointerId,e.clientX));
  function controls(button,value){
    button.addEventListener('touchstart',event=>{
      event.preventDefault();
      for(const touch of event.changedTouches)press('t'+touch.identifier,touch.clientX,value);
      enableAudio();
    },{passive:false});
    for(const name of ['touchend','touchcancel'])button.addEventListener(name,event=>{
      for(const touch of event.changedTouches)release('t'+touch.identifier);
    });
    button.addEventListener('pointerdown',event=>{
      if(event.pointerType==='touch'||event.button!==0)return;
      button.setPointerCapture(event.pointerId);
      press('p'+event.pointerId,event.clientX,value);enableAudio();
    });
    for(const name of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(name,event=>{
      release('p'+event.pointerId);
    });
  }
  controls(stick,'stick');
  controls(fire,'fire');
  controls(ui.querySelector('#forge-jump'),'jump');
  for(const type of ['keydown','keyup'])window.addEventListener(type,event=>{
    const value=directions[event.code];
    if(!value||levelMenu.open||afterStory||state.done)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if(type==='keydown'){input.set(event.code,value);enableAudio();}
    else input.delete(event.code);
    syncJump();
  },{capture:true,signal:listeners.signal});
  function clearForgeInput(){release(owner);input.clear();syncJump();state.jumpBuffer=0;}
  addEventListener('blur',clearForgeInput,{signal:listeners.signal});
  document.addEventListener('visibilitychange',clearForgeInput,{signal:listeners.signal});

  function resetEffects(){
    Object.assign(state,{weapon:'flame',swing:0,card:0,wings:0,feast:0,noticeTime:0});
  }
  resetEffects();
  function placeCheckpoint(){
    resetEffects();
    clearForgeInput();
    state.powered=false;state.cooldown=0;state.facing=1;
    for(const shot of shots){shot.life=0;shot.group.visible=false;}
    for(const cache of caches){
      if(cache.x<checkpoints[state.checkpoint])continue;
      cache.age=-1;cache.rune.visible=true;cache.drop.visible=false;
    }
    state.x=checkpoints[state.checkpoint];state.y=0;state.vy=0;state.large=false;
    state.on=platforms.find(item=>item.y===0&&Math.abs(state.x-item.x)<item.w/2);
    state.shield=1.35;state.land=0;state.grace=0;
  }
  function retry(){
    deal();
    Object.assign(state,{checkpoint:0,elapsed:0,falls:0,stomps:0,done:false});
    for(const foe of foes){foe.x=foe.start;foe.dir=1;foe.state='patrol';foe.group.visible=true;}
    for(const item of mushrooms){item.used=false;item.group.visible=true;}
    for(const beacon of beacons)beacon.material=lamp;
    barrier.visible=floorBarrier.visible=true;result.hidden=true;
    placeCheckpoint();state.shield=0;
  }
  ui.querySelector('#forge-retry').addEventListener('click',restartCurrentLevel);
  ui.querySelector('#forge-next').addEventListener('click',()=>{
    if(state.done&&!afterStory)completeLevel(5);
  });

  function fall(){
    state.falls++;
    cue('depth-fall');
    placeCheckpoint();
  }
  function hurt(){
    if(state.shield>0)return;
    if(state.powered)state.powered=false;
    else if(!state.large){fall();return;}
    else state.large=false;
    state.shield=1.5;
    heroHurtAt=performance.now();
    cue('impact');
  }
  function breakBarrier(block){
    block.visible=false;
    cue('plate');
  }
  function collect(kind){
    state.notice=pickups[kind][0];state.noticeTime=1.5;
    switch(kind){
      case 'flame': case 'ladle':
        state.powered=true;state.weapon=kind;state.cooldown=0;break;
      case 'poison':
        if(!state.large){fall();state.notice='毒蘑菇 · 返回站台';state.noticeTime=2;return;}
        state.large=false;state.shield=1.5;heroHurtAt=performance.now();cue('impact');return;
      case 'wings':state.wings=14;state.feast=0;break;
      case 'feast':state.feast=7;state.wings=0;break;
      case 'card':state.card=20;break;
    }
    cue('crystal');
  }
  function attacks(dt,firing){
    state.swing=Math.max(0,state.swing-dt);
    if(state.powered&&state.weapon==='ladle'&&firing&&!state.cooldown){
      state.swing=.26;state.cooldown=.42;state.strike=state.facing;cue('depth-gear');
    }
    if(state.swing>0){
      for(const foe of foes){
        const dx=(foe.x-state.x)*state.strike;
        if(foe.state!=='gone'&&dx>=0&&dx<=2.55&&state.y<1.18&&state.y>-.8){
          foe.state='gone';cue('impact');
        }
      }
    }
  }
  function updateSparks(dt,firing,direction){
    for(const cache of caches){
      const {x,drop}=cache;
      if(cache.age<0){
        if(state.vy<=0||state.y<.56||Math.abs(state.x-x)>.98)continue;
        cache.age=0;cache.rune.visible=false;drop.visible=true;
        cache.dir=direction;
        drop.material=icons[cache.kind];
        cue('plate');
      }
      if(!drop.visible)continue;
      cache.age+=dt;
      const t=cache.age;
      const bad=cache.kind==='poison'||cache.kind==='feast';
      // Red items settle ahead and give the player time to jump over them.
      const travel=bad?(cache.dir||1)*Math.min(2.6,t*3):cache.dir*Math.min(3.6,t*pace);
      drop.position.set(x+travel,Math.max(.63,4.7+3*t-10*t*t),.8);
      if(bad&&t<1.1){state.notice='红色道具 · '+pickups[cache.kind][0]+'，跳过可躲开';state.noticeTime=.55;}
      if(bad?(t>1.1&&Math.abs(drop.position.x-state.x)<.65&&state.y<.76&&state.y>-.6):
        (t>.32&&Math.abs(drop.position.x-state.x)<1.05&&Math.abs(drop.position.y-state.y-1.2)<1.75)){
        drop.visible=false;
        const falls=state.falls;
        collect(cache.kind);
        if(state.falls!==falls)return true;
      }
    }
    state.cooldown=Math.max(0,state.cooldown-dt);
    attacks(dt,firing);
    if(state.powered&&state.weapon==='flame'&&firing&&!state.cooldown){
      const shot=shots.find(s=>!s.life);
      if(shot){
        shot.life=1.28;shot.dir=state.facing;shot.vy=-2;
        shot.group.position.set(state.x+.45*shot.dir,state.y+1.15,.65);
        shot.group.visible=true;shot.group.rotation.y=shot.dir>0?0:Math.PI;
        state.cooldown=.36;cue('depth-gear');
      }
    }
    for(const shot of shots){
      if(!shot.life)continue;
      const p=shot.group.position,oldY=p.y;
      p.x+=shot.dir*11*dt;shot.vy-=21*dt;p.y+=shot.vy*dt;
      shot.life=Math.max(0,shot.life-dt);
      for(const floor of platforms){
        if(Math.abs(floor.x-p.x)<=floor.w/2&&oldY>=floor.y+.26&&p.y<=floor.y+.26){
          p.y=floor.y+.26;shot.vy=4;
        }
      }
      if((floorBarrier.visible&&Math.abs(p.x-109)<.64&&p.y<1.45)||
         (barrier.visible&&Math.abs(p.x-56)<.65&&Math.abs(p.y-2.83)<1))shot.life=0;
      for(const foe of foes){
        if(!shot.life||foe.state==='gone'||Math.abs(foe.x-p.x)>.85||p.y<0||p.y>1.45)continue;
        foe.state='gone';shot.life=0;cue('impact');
      }
      shot.group.visible=shot.life>0;
    }
  }
  function viewWidth(){return 2*Math.max(11,Math.min(17,innerWidth/innerHeight*9.2));}
  function tick(dt){
    if(state.done)return;
    state.elapsed+=dt;
    for(const key of ['card','wings','feast','noticeTime'])state[key]=Math.max(0,state[key]-dt);
    for(const trap of spinners){
      const angle=trap.x-state.elapsed*2.45;
      trap.pivot.rotation.z=angle;
      const dx=state.x-trap.x-armLength*Math.cos(angle);
      const dy=trap.pivot.position.y+armLength*Math.sin(angle)-state.y;
      if(!state.shield&&Math.abs(dx)<.71&&dy>-.48&&dy<(state.large?3.7:2.65)){hurt();return;}
    }
    state.shield=Math.max(0,state.shield-dt);
    state.land=Math.max(0,state.land-dt);
    for(const item of platforms){
      if(!item.lift)continue;
      item.y=item.base+item.lift*(.5+.5*Math.sin(state.elapsed*1.65+item.x));
      item.group.position.y=item.y+item.offset;
    }
    for(const vent of vents){
      const phase=(state.elapsed+vent.offset)%3.8;
      vent.active=phase>3;
      vent.plume.visible=phase>2.28;
      vent.plume.scale.y=vent.active?1:.14;
    }
    const step=[...input.values()];
    const direction=Number(step.includes(1))-Number(step.includes(-1));
    if(direction)state.facing=direction;
    const beforeX=state.x;
    state.x=THREE.MathUtils.clamp(state.x+direction*pace*dt*(state.feast ? .5:1),1,finish+1);
    if(barrier.visible&&state.y>1.66&&state.y<3.64&&Math.abs(state.x-56)<.69&&Math.abs(state.x-56)<Math.abs(beforeX-56)){
      if(state.large)breakBarrier(barrier);
      else state.x=beforeX;
    }
    if(floorBarrier.visible&&state.y<1.25&&Math.abs(state.x-floorBarrier.position.x)<.70&&
       Math.abs(state.x-floorBarrier.position.x)<Math.abs(beforeX-floorBarrier.position.x)){
      if(state.large)breakBarrier(floorBarrier);
      else state.x=beforeX;
    }
    if(state.on&&Math.abs(state.x-state.on.x)>state.on.w/2+.19){
      state.on=null;state.grace=.12;
    }
    if(state.jumpBuffer>0&&(state.on||state.grace>0)){
      state.vy=(jumpHeld?6.8:4.5)*jumpMultiplier();state.on=null;state.grace=0;state.jumpBuffer=0;state.land=0;
      cue('depth-gear');
    }
    state.grace=Math.max(0,state.grace-dt);
    state.jumpBuffer=Math.max(0,state.jumpBuffer-dt);
    const beforeY=state.y;
    if(state.on)state.y=state.on.y;
    else{
      state.y+=state.vy*dt-8.25*dt*dt;state.vy-=16.5*dt;
    }

    if(updateSparks(dt,step.includes('fire'),direction))return;
    const pixel=viewWidth()/innerWidth;
    for(const foe of foes){
      if(foe.state==='gone')continue;
      if(foe.state==='patrol'){
        foe.x+=foe.dir*.74*dt;
        if(foe.x<foe.lo||foe.x>foe.hi){foe.x=THREE.MathUtils.clamp(foe.x,foe.lo,foe.hi);foe.dir*=-1;}
      }
      if(foe.state==='rolling'){
        foe.x+=foe.dir*9*dt;
        if(floorBarrier.visible&&Math.abs(foe.x-floorBarrier.position.x)<.86)breakBarrier(floorBarrier);
        const floor=platforms.some(item=>item.base===0&&!item.lift&&Math.abs(foe.x-item.x)<=item.w/2);
        if(!floor){foe.state='gone';continue;}
        for(const other of foes){
          if(other!==foe&&other.state!=='gone'&&Math.abs(other.x-foe.x)<.92)other.state='gone';
        }
      }
      const distance=Math.abs(state.x-foe.x),reach=state.large?.94:.74;
      const top=foe.state==='patrol'?1.19:.60;
      if(distance<reach+pixel&&state.vy<0&&beforeY>=top-pixel&&state.y<=top){
        state.y=top;state.vy=jumpHeld?5.75:4.7;
        state.stomps++;
        foe.state=foe.kind==='rivet'?'gone':'shell';
        cue('impact');
      }else if(distance<reach&&state.y<top-.07&&state.y>-1.3){
        if(foe.state==='shell'){
          foe.state='rolling';foe.dir=state.x<foe.x?1:-1;
          foe.x+=foe.dir*.36;state.shield=Math.max(.22,state.shield);
          cue('depth-gear');
        }else if(state.shield===0){hurt();return;}
      }
    }
    if(!state.on&&state.vy<=0){
      const landing=platforms.filter(item=>Math.abs(state.x-item.x)<=item.w/2+.19&&
        beforeY>=item.y-.045&&state.y<=item.y).sort((a,b)=>b.y-a.y)[0];
      if(landing){state.y=landing.y;state.on=landing;state.vy=0;state.land=.24;}
    }
    for(const item of mushrooms){
      if(!item.used&&Math.abs(state.x-item.x)<.92&&Math.abs(state.y-item.y)<.80){
        item.used=true;item.group.visible=false;state.large=true;
        cue('crystal');
      }
    }
    if(vents.some(vent=>vent.active&&Math.abs(state.x-vent.x)<.72&&state.y<1.16)&&!state.shield){hurt();return;}
    if(state.y< -4.7){fall();return;}
    const next=checkpoints[state.checkpoint+1];
    if(next!==undefined&&state.x>=next&&state.on){
      beacons[state.checkpoint].material=green;
      state.checkpoint++;
      cue('depth-chime');
    }
    if(state.x>=finish&&state.on){
      state.done=true;
      clearForgeInput();
      score.textContent=`${Math.floor(state.elapsed)} 秒 · 踩踏 ${state.stomps} 次 · 重试 ${state.falls} 次`;
      result.hidden=false;
      cue('door');
    }
    return direction;
  }
  let cameraX=state.x;
  const targetScale=new THREE.Vector3();
  function frame(dt){
    let direction=0;
    // Small substeps keep fast shells and platform landings from tunneling.
    for(let i=0;i<3;i++)direction=tick(dt/3)||direction;
    const pose=state.on?(state.land>0?'JumpLand':direction?'Walk':'Idle'):state.vy>0?'JumpRise':'JumpFall';
    playMotion(pose);
    mixer?.update(dt);
    hero.position.set(state.x,state.y,0);
    hero.rotation.y=-state.facing*Math.PI/2;
    const size=state.large?1.42:1;
    const width=size*(state.feast?1.55:1);
    hero.scale.lerp(targetScale.set(width,size,width),1-Math.exp(-dt*14));
    hero.visible=!state.card;
    knight.visible=Boolean(state.card);
    knight.position.copy(hero.position);
    knight.scale.set(width*state.facing,size,1);
    limbs.forEach((leg,i)=>leg.rotation.z=(i?1:-1)*(state.on?(direction ? .47*Math.sin(state.elapsed*14):0):.62));
    wings.visible=Boolean(state.wings);
    wings.position.set(state.x,state.y+size*1.5,-.7);
    wings.scale.y=.85+.25*Math.sin(state.elapsed*17);
    spoon.visible=Boolean(state.swing);
    if(state.swing){
      spoon.position.set(state.x,state.y+1.22,1);
      spoon.scale.x=state.strike;
      spoon.rotation.z=state.strike*(state.swing*6-.56);
    }
    updateHeroHurt(performance.now());
    for(const item of mushrooms)if(!item.used)item.group.rotation.y=state.elapsed*1.7;
    for(const foe of foes){
      foe.group.visible=foe.state!=='gone';
      const walking=foe.state==='patrol';
      foe.group.position.set(foe.x,0,0);
      foe.feet.visible=walking;
      foe.shell.position.y=walking ? .89+.055*Math.sin(foe.x*8):.43;
      foe.shell.scale.setScalar(walking?1:.62);
      foe.shell.rotation.z=walking ? .09*Math.sin(foe.x*5):foe.state==='rolling'?-foe.dir*foe.x*2:0;
      foe.feet.rotation.z=.18*Math.sin(foe.x*8);
    }
    const target=state.x+2.45;
    cameraX=Math.abs(target-cameraX)>18?target:THREE.MathUtils.lerp(cameraX,target,1-Math.exp(-dt*5.5));
    const halfWidth=viewWidth()/2;
    const halfHeight=halfWidth*innerHeight/innerWidth;
    valley.repeat.x=innerWidth/innerHeight*320/1024;
    valley.offset.x=(32+cameraX*2.4)/1024;
    sideCamera.left=-halfWidth;sideCamera.right=halfWidth;
    sideCamera.top=halfHeight;sideCamera.bottom=-halfHeight;sideCamera.updateProjectionMatrix();
    sideCamera.position.set(cameraX,7.2,21);
    sideCamera.lookAt(cameraX,3.1,0);
    const display=`${Math.floor(state.elapsed)} 秒 · 站台 ${state.checkpoint+1}/4 · ${state.large?'巨型':'普通'}`;
    if(label.textContent!==display)label.textContent=display;
    const action=state.powered?pickups[state.weapon][0]:'未充能';
    if(fire.disabled===state.powered)fire.disabled=!state.powered;
    if(fire.textContent!==action)fire.textContent=action;
    const message=state.noticeTime?state.notice:
      state.feast?'大鸡腿 · 移速和跳高减半 '+Math.ceil(state.feast)+' 秒':
      state.wings?'翅膀 · 跳高四倍 '+Math.ceil(state.wings)+' 秒':
      state.card?'星月女战士 · '+Math.ceil(state.card)+' 秒':
      caches.some(c=>c.age<0&&Math.abs(state.x-c.x)<5)?'顶箱抽道具 · 留意红色危险道具':
      spinners.some(t=>t.x>state.x&&t.x-state.x<7)?'等铁刺球从右侧下摆，再长按跳跃':
      (state.x>=156&&state.x<172)||(state.x>=234&&state.x<250)?'峡谷连跳 · 看准青色台面，落稳再跳':
      state.powered?'按住'+action+'或 F 攻击 · 受击会失去武器':
      state.x<26?'左右拖动摇杆 · 长按跳跃或空格，从上方踩机械兽':
      state.x<77?'长按跳得更高 · 巨型能撞碎高架裂纹门，也能沿地面前进':
      '踩停甲轮兽，靠近踢出齿轮可破门 · 蒸汽冒起前看黄色预警';
    if(hint.hidden!==state.done)hint.hidden=state.done;
    if(hint.textContent!==message)hint.textContent=message;
    renderer.render(world,sideCamera);
  }
  function dispose(){
    clearForgeInput();
    listeners.abort();
    ui.remove();
    style.remove();
    document.body.classList.remove('forge-prototype');
    document.title=previousTitle;
    // Reparent the shared character before disposing the level's assets.
    scene.add(hero);
    hero.visible=true;
    hero.scale.setScalar(1);
    const resources=new Set([valley,...Object.values(icons)]);
    world.traverse(object=>{
      if(object.isMesh)resources.add(object.geometry);
      if(object.material)resources.add(object.material);
    });
    for(const asset of resources)if(asset.map)resources.add(asset.map);
    for(const asset of resources)asset.dispose();
  }
  return {state,platforms,foes,mushrooms,caches,spinners,shots,floorBarrier,input,syncJump,tick,retry,frame,dispose,clearForgeInput};
}
