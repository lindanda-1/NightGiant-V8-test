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
