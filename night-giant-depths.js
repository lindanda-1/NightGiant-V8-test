// The deeper rooms share an on-demand scene. Its geometry and materials
// are owned by the room and released whenever the lifecycle leaves it.
const deepCenters={5:-130,6:-164,7:-198,8:-232,9:-290,10:-385};
let deepRoom=null;
const nestCombat={damage:1,slamRange:3.75,slamStun:1800,flameStun:530,flameRange:7.15};

function onDepthAction(){
  if(!deepRoom||finished||afterStory||levelMenu.open||deepRoom.fall||!grounded) return;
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
  const palette=level===9?[0x354469,0xc7823a,0xffdb87]:level===5?[0x313951,0xc48242,0xffcc71]:
    level===6?[0x232a52,0x7552b9,0x81fff3]:[0x3d354e,0x85556d,0xff9764];
  room.stone=depthMaterial(room,new THREE.MeshStandardMaterial({color:palette[0],roughness:.86}));
  weatherStone(room.stone,.038);
  room.trim=depthMaterial(room,new THREE.MeshStandardMaterial({color:palette[1],roughness:.44,metalness:.32}));
  radiance?.polish(room.trim);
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
  deepRoom.maps?.forEach(map=>map.dispose());
  if(deepRoom.lakeMesh)radiance?.release();
  if(deepRoom.slice)exitCrystalback(deepRoom);
  scene.remove(deepRoom.group);
  deepRoom.group.traverse(object=>object.geometry?.dispose());
  for(const material of deepRoom.materials) material.dispose();
  deepRoom=null;
  hero.position.y=0;
}

function depthGate(room,z,x=0){
  const base=room.gateBase??0;
  const {decor,stone,trim,group}=room;
  depthBox(decor,4.4,.38,.8,x,base+3.65,z,trim);
  for(const offset of [-1.95,1.95]) depthBox(decor,.65,3.5,.75,x+offset,base+1.75,z,stone);
  return depthBox(group,3.15,3.2,.35,x,base+1.6,z,stone);
}
function liftDepthGate(room,dt){
  const base=room.gateBase??0;
  room.gate.position.y=Math.min(base+5.25,room.gate.position.y+dt*3.8);
  return room.gate.position.y>base+4.2;
}

function startDepthFall(){
  if(deepRoom.fall) return;
  expedition.fall();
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
  [-5.4,1.7,3.7,3.6,2],[-8.3,-2,4.2,3.8,2.65],
  [1.8,1.7,3.6,3.6,2.7],[5.2,-1.3,3.5,3.6,3.15],[8,-5,4.4,3.8,3.8],
  [7,-9,4.5,3.6,4.45],[-.8,-9,4,3.8,5.1],[-.8,-17,5.1,4.5,5.1],
  [3.9,10,3.2,3.2,.7],[7.5,8,3,3,1.36],[10.8,11.2,3.5,3.5,2.02]
];
const crystalGateZ=-18.18;

// Bake the mineral grain, fissures and engraved border once per visit.
function cavernMaps(room,random){
  room.maps=[];
  const texture=(size,paint)=>{
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    paint(canvas.getContext('2d'),size);
    const map=new THREE.CanvasTexture(canvas);
    map.colorSpace=THREE.SRGBColorSpace;
    room.maps.push(map);
    return map;
  };
  const slate=texture(512,(ctx,n)=>{
    const pixels=ctx.createImageData(n,n);
    const fields=[];
    for(let s=4;s<=128;s*=2){
      const grid=Float32Array.from({length:s*s},()=>random()-.5);
      fields.push((x,y)=>{
        const u=x*s/n,v=y*s/n,i=Math.floor(u),j=Math.floor(v);
        const row=r=>grid[(r%s)*s+i]*(1-u+i)+grid[(r%s)*s+(i+1)%s]*(u-i);
        return row(j)*(1-v+j)+row(j+1)*(v-j);
      });
    }
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const warp=fields[0](x,y)*35+fields[1](x,y)*13;
      const strata=Math.sin((y+.38*x+warp)*.31);
      const f=fields[2](x,y)*36+fields[3](x,y)*26+fields[4](x,y)*17+fields[5](x,y)*11;
      const value=85+warp+f+strata*6+random()*21;
      const i=(y*n+x)*4;
      pixels.data[i]=value*.72;pixels.data[i+1]=value*.85;pixels.data[i+2]=value*1.15;pixels.data[i+3]=255;
    }
    ctx.putImageData(pixels,0,0);
    for(let i=0;i<58;i++){
      let x=random()*n,y=random()*n;
      ctx.beginPath();ctx.moveTo(x,y);
      const dx=random()*16-8;
      for(let j=0;j<14;j++)ctx.lineTo(x+=dx+random()*12-6,y+=random()*10);
      ctx.lineWidth=random()*2.5+.4;
      ctx.strokeStyle=i%4?'#0b122d77':'#afedff66';ctx.stroke();
    }
  });
  const tile=texture(512,(ctx,n)=>{
    ctx.drawImage(slate.image,0,0);
    const frame=(inset,color,line)=>{
      ctx.strokeStyle=color;ctx.lineWidth=line;
      ctx.strokeRect(inset,inset,n-2*inset,n-2*inset);
    };
    frame(7,'#162446',14);frame(18,'#ceac73',6);frame(36,'#142345',7);frame(42,'#d7c19c',2);
    ctx.translate(256,256);
    for(let i=0;i<4;i++){
      ctx.rotate(Math.PI/2);
      ctx.fillStyle='#172342';ctx.fillRect(-205,-2,410,5);
      ctx.save();ctx.translate(182,182);ctx.rotate(Math.PI/4);
      ctx.fillStyle='#cba367';ctx.fillRect(-23,-23,46,46);
      ctx.fillStyle='#14334c';ctx.fillRect(-16,-16,32,32);
      ctx.fillStyle='#a9fff8';ctx.fillRect(-8,-8,16,16);
      ctx.restore();
    }
    for(const r of [95,106,140]){
      ctx.strokeStyle=r===106?'#263047':'#b39b76';ctx.lineWidth=4;
      ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
    }
    for(let i=0;i<48;i++){
      ctx.rotate(Math.PI/24);ctx.fillStyle='#d5c191';ctx.fillRect(-2,113,4,i%3?8:20);
    }
  });
  const glow=texture(128,ctx=>{
    const g=ctx.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#fff');g.addColorStop(.18,'#ffffff88');g.addColorStop(.48,'#ffffff32');g.addColorStop(1,'#ffffff00');
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
  });
  return {slate,tile,glow};
}

function enterCrystalRoom(){
  const room=deepRoom=buildDepthRoom(6);
  const {group,decor,light}=room;
  let seed=637;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const {slate,tile,glow}=cavernMaps(room,random);
  const own=material=>depthMaterial(room,material);
  const standard=params=>own(new THREE.MeshStandardMaterial(params));
  const ink=color=>own(new THREE.MeshBasicMaterial({color,toneMapped:false}));
  const basalt=standard({map:slate,color:0x687497,flatShading:true,roughness:.92});
  const bedrock=standard({map:slate,color:0x9aa1c0,flatShading:true,roughness:.8});
  const paving=standard({map:tile,roughness:.54,metalness:.14,bumpMap:slate,bumpScale:.034});
  const gold=standard({color:0xe1ae60,metalness:.42,roughness:.36,emissive:0x381900});
  const jade=ink(0x74ffde),lilac=ink(0xdba7ff),amber=ink(0xffcd70),white=ink(0xedffff);
  const aura=own(new THREE.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0x27ceff,opacity:.5}));
  const mist=own(aura.clone());mist.color.setHex(0x7943ff);mist.opacity=.63;
  scene.fog=new THREE.Fog(0x153055,16,50);
  const put=(parent,geometry,material,x,y,z)=>{
    const obj=new THREE.Mesh(geometry,material);
    obj.position.set(x,y,z);parent.add(obj);return obj;
  };
  const halo=(parent,x,y,z,size,material=aura)=>{
    const plane=put(parent,new THREE.PlaneGeometry(size,size),material,x,y,z);
    plane.rotation.x=-Math.PI/2;return plane;
  };
  const ring=(parent,x,y,z,r,t,material)=>{
    const loop=put(parent,new THREE.TorusGeometry(r,t,5,36),material,x,y,z);
    loop.rotation.x=Math.PI/2;return loop;
  };
  // Facets have independent normals and baked colour gradients. A grazing highlight
  // follows the camera without an environment map or another render pass.
  const quartz=own(new THREE.MeshBasicMaterial({vertexColors:true}));
  quartz.onBeforeCompile=shader=>{
    shader.vertexShader='varying float vLustre;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec3 eye = normalize(-mvPosition.xyz);
      vec3 facet = normalize(normalMatrix * normal);
      vLustre = pow(max(0.,1.0-abs(dot(facet,eye))),3.0)*0.18+
        pow(max(0.0,dot(reflect(-eye,facet),normalize(vec3(-.4,.68,.6)))),20.0);
    `);
    shader.fragmentShader='varying float vLustre;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=vec3(0.65,0.95,1.0)*vLustre;
      ${edition>=97?'outgoingLight+=vec3(.18,.31,.55)*smoothstep(.14,.47,vLustre)+vec3(.56,.29,.79)*vLustre*vLustre;':''}
      #include <opaque_fragment>
    `);
  };
  function shard(parent,x,y,z,r,h,purple,tilt=0){
    const geo=new THREE.CylinderGeometry(1,1,1,6,2,true).toNonIndexed();
    const pos=geo.attributes.position,colors=[];
    const base=new THREE.Color(purple?0x412880:0x085284),tip=new THREE.Color(purple?0xeeaaff:0x8affff);
    for(let i=0;i<pos.count;i++){
      const row=pos.getY(i),face=Math.floor(i/12);
      const edge=row===0;
      const radius=row>0 ? .003:edge ? .64:1;
      const fraction=row>0?1:edge ? .71:0;
      pos.setXYZ(i,pos.getX(i)*radius,fraction,pos.getZ(i)*radius);
      const value=[.8,.19,.61,.11,.42,.92][face];
      const color=base.clone().lerp(tip,row>0?1:edge ? .58:.025);
      colors.push(...color.multiplyScalar(row>0?1.5:value).toArray());
    }
    geo.computeVertexNormals();
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const obj=put(parent,geo,quartz,x,y,z);
    obj.scale.set(r,h,r);obj.rotation.z=tilt;obj.rotation.y=random()*1.2;
    return obj;
  }
  function cluster(x,y,z,h,purple){
    for(let j=-2;j<=2;j++){
      const v=j===0?h:h*(.26+random()*.5);
      shard(decor,x+j*h*.095,y,z+random()*.45,h*(.075+random()*.066),v,purple,-j*.24);
    }
    halo(decor,x,y+.24,z,h*1.9,purple?mist:aura);
  }
  // Keep the upper cliff faces on the far side of the active camera.
  const cliffs=[];
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,x=Math.sin(a+.16)*20,z=Math.cos(a+.16)*24-2;
    const cliff=new THREE.Group();group.add(cliff);
    for(let j=0;j<7;j++){
      const b=a+j*.055,dx=Math.sin(b),dz=Math.cos(b);
      const h=11+random()*17;
      const rock=put(cliff,new THREE.CylinderGeometry(1.6,2.9,h,6),j%2?basalt:bedrock,dx*20,h/2-9,dz*24-2);
      rock.rotation.z=random()*.17-.085;
      const height=dx>.65&&dz<0?3+random():6+random()*7;
      shard(cliff,dx*18,-4,dz*22-2,.95,height,i%3===0,dx*.18);
    }
    mergeByMaterial(cliff,false,false);
    cliffs.push({cliff,x,z});
  }
  room.cliffs=cliffs;
  const pool=own(new THREE.ShaderMaterial({
    uniforms:{t:{value:0}},vertexShader:`
      varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,fragmentShader:`
      varying vec2 p; uniform float t;
      void main(){
        vec2 q=p*.65;
        float a=sin(q.x*1.3+sin(q.y+t*.3))+cos(q.y*1.6+sin(q.x-t*.2));
        float b=sin(q.x*4.+a*2.+t*.45)*cos(q.y*3.-a*1.8);
        float line=pow(max(0.,1.-abs(a+.26*b)),7.);
        vec3 col=mix(vec3(.006,.012,.055),vec3(.008,.063,.16),.5+.45*sin(q.x*.64+q.y*.44));
        float ribbon=sin(.45*q.x+.72*sin(q.y*.6+t*.35)+t*.46);
        float vein=pow(max(0.,1.-abs(ribbon+.4*sin(q.y*.6))),3.);
        vec3 aurora=mix(vec3(.018,.22,.23),vec3(.17,.04,.27),.5+.5*sin(.32*q.y+t*.36));
        gl_FragColor=vec4(col+aurora*vein+vec3(.01,.076,.14)*line,1.);
        #include <colorspace_fragment>
      }`}));
  room.pool=pool;
  room.lakeMesh=put(group,new THREE.PlaneGeometry(80,90),pool,0,-5.7,0);
  room.lakeMesh.rotation.x=-Math.PI/2;
  radiance?.water(room);
  radiance?.polish(gold);
  for(let i=0;i<62;i++){
    const a=i*2.4,r=6+random()*12,x=Math.cos(a)*r,z=Math.sin(a)*r*1.26-2;
    const height=1.5+random()*(r>14?6:3.3);
    cluster(x,-5.6,z,height,i%3===0);
  }
  const particles=new THREE.BufferGeometry(),motes=[];
  for(let i=0;i<560;i++)motes.push(random()*32-16,random()*12-4,random()*38-20);
  particles.setAttribute('position',new THREE.Float32BufferAttribute(motes,3));
  room.dust=new THREE.Points(particles,own(new THREE.PointsMaterial({map:glow,size:.18,color:0xa5faff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));
  group.add(room.dust);
  room.surfaces=[];room.crystals=[];room.links=[];room.elapsed=0;
  room.checkpoint={x:0,z:13,y:0};
  function island(x,z,w,d,y,accent){
    const rock=put(decor,new THREE.CylinderGeometry(1,.32,1,8),basalt,x,y-2.95,z);
    rock.scale.set(w*.47,4.65,d*.47);
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5;
      const ledge=put(decor,new THREE.DodecahedronGeometry(1),bedrock,x+Math.cos(a)*w*.38,y-1.48,z+Math.sin(a)*d*.38);
      ledge.scale.set(.42+random()*.38,.83+random()*.51,.55);
    }
    depthBox(decor,w,.55,d,x,y-.32,z,bedrock);
    depthBox(decor,w+.04,.075,d+.04,x,y-.44,z,gold);
    put(decor,new THREE.PlaneGeometry(w,d),paving,x,y,z).rotation.x=-Math.PI/2;
    for(const sign of [-1,1]){
      depthBox(decor,w,.044,.046,x,y-.04,z+sign*d*.5,accent);
      depthBox(decor,.046,.044,d,x+sign*w*.5,y-.04,z,accent);
      for(const side of [-1,1]){
        depthBox(decor,.32,.21,.32,x+side*(w/2-.16),y-.08,z+sign*(d/2-.16),gold);
      }
    }
  }
  for(const [i,[x,z,w,d,y]] of crystalPlatforms.entries()){
    room.surfaces.push({x,z,w,d,y});
    island(x,z,w,d,y,i>10?amber:light);
    cluster(x+w*.43,y-2.15,z+d*.39,1.74,i%2===1);
  }
  for(const [x,z,h] of [[-5,13,3.9],[5.3,14,4.5],[.1,6.2,4.8],[-9,7.4,5.1],[11,1,6],[.4,-4.1,6.1],[-4,-10,7],[12,-14,8]]){
    cluster(x,-2.8,z,h,x<0);
  }
  const waypoint=standard({color:0x743eb5,emissive:0x7632a1,flatShading:true,roughness:.12});
  for(const [x,z,,,y] of crystalPlatforms.slice(11)){
    for(const side of [-1,1]){
      const inlay=depthBox(decor,.09,.05,.56,x+side*.19,y+.04,z,amber);
      inlay.rotation.y=side*.8;
    }
  }
  room.paths=[[1,2,3,4],[3,5,6,7],[8,9]].map(route=>{
    const path=new THREE.Group();group.add(path);
    for(const id of route){
      if(id===8)continue;
      const [x,z,,,y]=crystalPlatforms[id];
      ring(path,x,y+.035,z,.65,.044,jade);
      halo(path,x,y+.04,z,3);
      depthBox(path,.47,.025,.47,x,y+.042,z,jade).rotation.y=.785;
    }
    mergeByMaterial(path,false,false);
    return path;
  });
  function link(x,z,w,d,y){
    const surface={x,z,w,d,y,enabled:false};
    const mesh=new THREE.Group();
    group.add(mesh);
    const alongX=w>d;
    for(let j=-2;j<=2;j++){
      const u=x+(alongX?j*w/5:0),v=z+(alongX?0:j*d/5);
      const ww=alongX?w/5-.05:w,dd=alongX?d:d/5-.05;
      depthBox(mesh,ww,.24,dd,u,y-.13,v,room.trim);
      for(const sign of [-1,1])depthBox(mesh,alongX?ww:.08,.05,alongX ? .08:dd,
        u+(alongX?0:sign*(w/2-.06)),y-.035,v+(alongX?sign*(d/2-.06):0),jade);
      depthBox(mesh,.23,.02,.23,u,y,v,white).rotation.y=.785;
    }
    mergeByMaterial(mesh,false,false);mesh.visible=false;
    room.surfaces.push(surface);
    room.links.push({mesh,surface,progress:0});
  }
  link(-1.8,1.7,3.65,2.15,2);
  link(3.25,-9,3.15,2,4.45);
  link(-.8,-12.9,2.45,4.1,5.1);
  // The shrinking ring meets the fixed gold rim at the scoring instant.
  const tide=new THREE.Group();group.add(tide);tide.visible=false;
  const ringClock=ring(tide,0,.09,0,1,.034,jade);
  ring(tide,0,.075,0,1.56,.049,gold);
  const glowClock=halo(tide,0,.065,0,4.1);
  const prism=put(tide,new THREE.OctahedronGeometry(.35),jade,0,4.25,0);
  const notes=Array.from({length:5},()=>put(tide,new THREE.OctahedronGeometry(.116),light,0,3.84,0));
  const chart=[['jump'],['jump','land','jump'],['land','jump','jump','land','jump']];
  const wave=room.tide={chart,index:-1,beat:0,remaining:0,grace:false};
  function playTower(index,x,y,z){
    if(wave.index>=0||!grounded||Math.hypot(hero.position.x-x,hero.position.z-room.z-z)>1.55||
      Math.abs(hero.position.y-y)>.24)return;
    tide.visible=true;tide.position.set(x,y,z);
    Object.assign(wave,{index,beat:0,remaining:1.95});
    depthAction.hidden=true;cue('warn-pulse');
    room.shownProgress=null;
  }
  wave.update=(dt,falling)=>{
    if(wave.index<0)return;
    const p=hero.position,anchor=tide.position,pattern=chart[wave.index];
    const jump=pattern[wave.beat]==='jump';
    function stop(){
      tide.visible=false;wave.index=-1;room.shownProgress=null;
    }
    if(falling||Math.hypot(p.x-anchor.x,p.z-room.z-anchor.z)>1.85||p.y<anchor.y-.1){
      stop();if(!falling)toast('回到塔前重新奏响');return;
    }
    const before=wave.remaining;
    wave.remaining=Math.max(0,before-dt);
    if(before>.52&&wave.remaining<=.52)cue(jump?'sky-spring':'counter');
    const f=wave.remaining/1.95;
    prism.material=ringClock.material=jump?jade:lilac;
    prism.rotation.y=room.elapsed*2.15;
    prism.scale.set(jump?.78:1.55,jump?1.53:.41,1);
    ringClock.scale.setScalar(1.56+f*2.55);
    glowClock.scale.setScalar(3.7+.45*Math.cos(f*Math.PI*2));
    notes.forEach((note,j)=>{
      note.visible=j<pattern.length;
      note.position.x=(j-(pattern.length-1)/2)*.45;
      note.material=j<wave.beat?gold:pattern[j]==='jump'?jade:lilac;
      note.scale.setScalar(j===wave.beat?1.52:1);
    });
    const prompt=jump?(wave.remaining<=.56?'现在跳！':'青潮 · 等提示起跳'):'紫潮 · 双脚站稳';
    tip.textContent=prompt+'  '+(wave.beat+1)+' / '+pattern.length;
    progress.textContent='晶塔 '+(wave.index+1)+'  '+pattern.map((key,j)=>j<wave.beat?'✓':key==='jump'?'↑':'▬').join('  ')+
      (wave.grace?'   ✦ 守护':'');
    if(wave.remaining>0)return;
    const correct=jump?!grounded&&p.y-anchor.y>.36:grounded&&Math.abs(p.y-anchor.y)<.06;
    if(!correct&&!wave.grace){
      stop();cue('depth-fall');toast(jump?'合环前半拍起跳，再试这座塔':'紫潮要站稳，再试这座塔');return;
    }
    if(!correct){wave.grace=false;toast('星核抵消了一次失误！');}
    if(++wave.beat<pattern.length){
      wave.remaining=[1.6,1.46,1.28][wave.index];cue('plate');return;
    }
    room.crystals[wave.index].complete();stop();
  };
  // Crystal sentinels stand at the back edge so the hero can occupy a seal.
  for(const [index,pad] of [4,7,9].entries()){
    const [x,z,,,y]=crystalPlatforms[pad];
    const pedestal=put(group,new THREE.CylinderGeometry(.53,.72,.41,8),gold,x,y+.22,z-1.03);
    const gem=put(group,new THREE.OctahedronGeometry(.64),waypoint,x,y+1.55,z-1.03);
    gem.scale.y=1.62;
    ring(decor,x,y+.43,z-1.03,.55,.05,light);
    for(const sign of [-1,1]){
      shard(decor,x+sign*.52,y+.25,z-1.03,.18,1,true,-sign*.35);
    }
    const beacon=new THREE.Group();group.add(beacon);
    ring(beacon,x,y+1.58,z-1.08,1.18,.038,amber).rotation.x=0;
    halo(beacon,x,y+1.58,z-1.26,4.2).rotation.x=0;
    for(let i=0;i<=index;i++)depthBox(decor,.1,.025,.45,x+(i-index/2)*.29,y+.024,z+.99,amber);
    const state={gem,beacon,lit:false};
    room.crystals.push(state);
    state.complete=()=>{
      state.lit=true;gem.material=pedestal.material=light;
      room.checkpoint={x,z,y};cue('depth-chime');
      toast(['晶桥升起，原路跳回岔口。','镜像苏醒！连续踏亮三对双印。','潮汐退去，出口晶桥正在升起。'][index]);
    };
    room.controls.push({x,z,y,label:'奏响第 '+(index+1)+' 座晶塔',used:()=>state.lit||wave.index>=0,activate:()=>{
      if(room.crystals.slice(0,index).some(c=>!c.lit)||(index===2&&!room.paired)){
        toast('循青色印记返回，先解开前面的封印。');return;
      }
      playTower(index,x,y,z);
    }});
  }
  room.sealColors={jade,white,amber,lilac};
  room.paired=false;room.hold=0;room.focus=0;
  room.sealRoute=[[5.78,-8.34],[8.2,-9.77],[5.96,-9.94]];
  room.sealIndex=0;room.sealTime=0;
  room.seal={x:5.78,z:-8.34,y:4.45};
  const axis=9.45;
  room.axis=axis;
  // The reflection stands on light rather than a solid landing platform.
  const reflection=own(new THREE.MeshBasicMaterial({color:0x402375,opacity:.86,transparent:true,depthWrite:false}));
  depthBox(decor,4.5,.08,3.6,2*axis-7,4.4,-9,reflection);
  ring(decor,2*axis-7,4.46,-9,1.63,.034,lilac);
  const twin=new THREE.Group();room.twin=twin;group.add(twin);
  // Keep the reflected silhouette legible against purple quartz at any yaw.
  const spirit=own(new THREE.ShaderMaterial({
    vertexShader:`
      varying vec3 n,eye;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        n=normalMatrix*normal; eye=-mv.xyz;
        gl_Position=projectionMatrix*mv;
      }`,fragmentShader:`
      varying vec3 n,eye;
      void main(){
        vec3 facet=normalize(n);
        float rim=pow(1.-clamp(dot(facet,normalize(eye)),0.,1.),2.);
        float key=max(0.,dot(facet,normalize(vec3(-.5,.8,.35))));
        vec3 glow=mix(vec3(.085,.012,.23),vec3(.68,.26,.98),key);
        gl_FragColor=vec4(mix(glow,vec3(.62,.96,1.),rim),1.);
        #include <colorspace_fragment>
      }`}));

  for(const [x,y,w,h] of [[0,1.66,.74,.86],[0,2.72,.49,.5],[-1,1.46,.41,.93],[1,1.46,.41,.93],[-.42,.6,.36,.67],[.42,.6,.36,.67]]){
    const part=put(twin,new THREE.IcosahedronGeometry(1,1),spirit,x,y,0);
    part.scale.set(w,h,w);
  }
  for(const sign of [-1,1]){
    put(twin,new THREE.ConeGeometry(.18,.74,6),spirit,sign*.47,3,0).rotation.z=-sign*.47;
    depthBox(twin,.16,.09,.14,sign*.21,2.76,-.42,white);
  }
  depthBox(twin,.33,.33,1.55,0,1.75,0,white).rotation.z=Math.PI/4;
  for(const sign of [-1,1]){
    ring(twin,sign,1.08,0,.39,.042,lilac);
    ring(twin,sign,1.22,0,.42,.026,white);
    put(twin,new THREE.OctahedronGeometry(.55),spirit,sign,2.18,0).scale.y=.78;
  }
  mergeByMaterial(twin,false,false);
  room.sealBases=[];
  room.seals=[room.seal.x,axis*2-room.seal.x].map((x,i)=>{
    const base=new THREE.Group();group.add(base);room.sealBases.push(base);
    const seal=ring(group,x,4.52,room.seal.z,.82,.102,i?lilac:amber);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      depthBox(base,.14,.07,.14,Math.cos(a),4.52,Math.sin(a),i?lilac:amber).rotation.y=.785;
    }
    halo(base,0,4.51,0,3,i?mist:aura);
    mergeByMaterial(base,false,false);base.visible=false;
    return seal;
  });
  room.secret=false;
  const [sx,sz,,,sy]=crystalPlatforms[13];
  const relic=put(group,new THREE.OctahedronGeometry(.64),amber,sx,sy+1.35,sz);
  room.relic=relic;
  ring(decor,sx,sy+1.35,sz,1,.045,gold).rotation.x=0;
  room.controls.push({x:sx,z:sz,y:sy,label:'拾取星核 · 返回入口',used:()=>room.secret,activate:()=>{
    room.secret=true;room.tide.grace=true;relic.visible=false;resetInput();
    hero.position.set(0,0,room.z+13);
    cue('crystal');toast('星核可替你抵消一次晶塔失误。');
  }});
  room.crown=ring(group,0,0,0,.55,.04,amber);
  room.gateBase=5.1;
  room.gate=depthGate(room,crystalGateZ,-.8);
  for(const r of [2.63,3.04])ring(decor,-.8,7.3,crystalGateZ-.3,r,.07,gold).rotation.x=0;
  for(const sign of [-1,1])cluster(-.8+sign*3.3,3,crystalGateZ,6,false);
  mergeByMaterial(decor,false,false);
  hero.position.set(0,0,room.z+13);
  toast('第六关 · 幻晶潮汐');
  updateCrystalRoom(0);
}

function moveCrystal(dx,dz){
  const room=deepRoom,p=hero.position;
  if(room.fall)return 0;
  const step=(x,z)=>{
    const local=z-room.z;
    if(Math.abs(x)>15||local>16.8||local<-19)return 0;
    if(local<crystalGateZ+1&&(!room.open||room.gate.position.y-room.gateBase<=4.2||Math.abs(x+.8)>1.15))return 0;
    const top=depthSupport(room,x,local);
    if(top!==null&&top>p.y+.025)return 0;
    if(x===p.x&&z===p.z)return 0;
    p.set(x,p.y,z);
    return 1;
  };
  return step(p.x+dx,p.z+dz)||step(p.x+dx,p.z)||step(p.x,p.z+dz);
}
function updateCrystalRoom(dt){
  const room=deepRoom,p=hero.position;
  room.elapsed+=dt;
  const t=room.elapsed;
  room.pool.uniforms.t.value=reduceHeroEffects.matches?0:t;
  room.dust.position.y=.47*Math.sin(t*.7);
  room.dust.position.x=.6*Math.sin(t*.32);
  room.relic.rotation.y=t*1.4;
  room.crown.visible=room.secret;room.crown.position.set(p.x,p.y+3.85+.08*Math.sin(t*3),p.z-room.z);
  for(const item of room.crystals){
    item.gem.rotation.y+=dt*(item.lit?1.12:.52);
    item.beacon.position.y=.08*Math.sin(t*2.5);
  }
  const falling=updateDepthFall(dt);
  room.tide.update(dt,falling);
  const lit=room.crystals.filter(item=>item.lit).length;
  const mirror=lit===2&&!room.paired;
  const nearby=Math.hypot(p.x-7,p.z-room.z+9)<6;
  room.focus+=((mirror&&nearby?1:0)-room.focus)*(1-Math.exp(-dt*5));
  room.twin.visible=mirror&&nearby&&!falling;
  room.twin.position.set(2*room.axis-p.x,p.y,p.z-room.z);
  room.twin.rotation.y=-hero.rotation.y;
  room.seals.forEach((seal,i)=>{
    seal.visible=mirror||room.paired;
    room.sealBases[i].visible=mirror;
  });
  if(mirror){
    const {jade,white,amber,lilac}=room.sealColors;
    const s=room.seal;
    function shift(index){
      room.sealIndex=index;room.hold=0;room.sealTime=index?5:0;
      [s.x,s.z]=room.sealRoute[index];
    }
    if(room.sealIndex&&(falling||(room.sealTime-=dt)<=0)){
      shift(0);if(!falling)toast('双印已复位，再试一次');
    }
    const aligned=!falling&&grounded&&Math.abs(p.y-s.y)<.06&&Math.hypot(p.x-s.x,p.z-room.z-s.z)<.87;
    room.hold=aligned?room.hold+dt:0;
    if(room.hold>=.52){
      if(room.sealIndex<room.sealRoute.length-1){
        shift(room.sealIndex+1);cue('plate');
      }else{
        room.paired=true;room.checkpoint={x:7,y:s.y,z:-9};
        cue('depth-chime');toast('双印共鸣 · 左侧晶桥正在升起');
      }
    }
    for(const [i,seal] of room.seals.entries()){
      const x=i?room.axis*2-s.x:s.x;
      seal.position.set(x,4.52,s.z);
      room.sealBases[i].position.set(x,0,s.z);
      seal.material=room.paired?jade:aligned?white:seal===room.seals[0]?amber:lilac;
      seal.scale.setScalar(1-Math.min(.45,room.hold*.8));
    }
  }
  const unlocked=lit===3?3:room.paired?2:lit?1:0;
  for(let i=0;i<unlocked;i++){
    const link=room.links[i];
    link.mesh.visible=true;
    link.progress=Math.min(1,link.progress+dt*1.35);
    link.mesh.position.y=-3*(1-link.progress)**3;
    link.surface.enabled=link.progress===1;
  }
  const statusKey=lit+':'+room.paired+':'+room.secret;
  if(room.tide.index<0&&room.shownProgress!==statusKey){
    room.shownProgress=statusKey;
    room.paths.forEach((path,index)=>{path.visible=index===lit;});
    room.crystals.forEach((item,index)=>{item.beacon.visible=index===lit;});
    tip.textContent=['循青环奏响晶塔 · 青潮跳，紫潮站稳。金边支路藏有星核。','回到岔口，穿过升起的晶桥，跳向第二塔。',
      room.paired?'跨过晶桥，跳上第三座晶塔。':'跳到双印台，在金环内站稳，让分身踩中紫环。','沿最后一道晶桥走进金环石门。'][lit];
    progress.textContent='第 6 / 10 关 · 晶塔 '+lit+' / 3'+(room.secret?' · 星核 ✦':'');
  }
  if(mirror&&nearby&&!falling){
    tip.textContent='跟随金环站稳，让镜像踩紫环 · 双印 '+(room.sealIndex+1)+'/3'+
      (room.sealIndex?' · 剩 '+Math.ceil(room.sealTime)+' 秒':'');
  }
  if(lit===3&&room.links[2].surface.enabled&&!room.open){room.open=true;cue('door');}
  if(!falling&&room.open&&liftDepthGate(room,dt)&&p.z-room.z<crystalGateZ&&grounded)completeLevel(6);
  if(!falling)refreshDepthAction();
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
  // Raised spine, fluted shoulder guards and luminous inlays distinguish the
  // two silhouettes even when viewed from directly overhead.
  const ivory=depthMaterial(room,new THREE.MeshStandardMaterial({
    color:ram?0xf6cd94:0xc2f6ff,metalness:.28,roughness:.29,flatShading:true
  }));
  for(let i=0;i<5;i++){
    const z=.43-i*.43,y=1.94-.09*Math.abs(2-i);
    const scale=part(new THREE.OctahedronGeometry(.53),plate,0,y,z,1.32,.58,.9);
    scale.rotation.x=-.36;
    part(new THREE.OctahedronGeometry(.21),glow,0,y+.26,z,.65,.5,1.1);
  }
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const guard=part(new THREE.OctahedronGeometry(.61),i===0?ivory:plate,
        side*(.91-i*.08),1.58,.32-i*.51,.74,.74,1.17);
      guard.rotation.z=side*.48;
    }
    part(new THREE.ConeGeometry(.11,.43,7),ivory,side*.39,.73,1.75).rotation.x=2.65;
    if(ram){
      for(let i=0;i<4;i++)part(new THREE.TorusGeometry(.18,.038,5,10),ivory,
        side*(1.12+.014*i),2.08+i*.022,1.48+i*.115);
    }else{
      for(let i=0;i<3;i++){
        const spike=part(new THREE.OctahedronGeometry(.32),i===0?ivory:glow,
          side*1.03,1.87,.24-i*.55,.66,2.6,.85);
        spike.rotation.set(-.52,0,-side*.93);
      }
    }
  }
  body.forelegs=edition>=98?armor.children.filter(o=>o.position.z>.4&&o.position.y<.6):[];
  for(const part of body.forelegs)armor.remove(part);
  mergeByMaterial(armor,false,false);
  for(const part of body.forelegs)armor.add(part);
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
// Paint the fractured stone and the horn crest once. The arena outline still
// supplies both the walking boundary and the top face of the mesh.
function nestFloorMap(room,random){
  const canvas=document.createElement('canvas'),n=1024;
  canvas.width=canvas.height=n;
  const c=canvas.getContext('2d');
  c.fillStyle='#191828';c.fillRect(0,0,n,n);
  function stroke(points,color,width){
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  const rows=Array.from({length:23},(_,i)=>Array.from({length:24},(_,j)=>
    [(j-1+(i%2)*.48+random()*.42)*48,(i-1+random()*.64)*50]));
  for(let y=0;y<22;y++)for(let x=0;x<23;x++){
    const a=rows[y][x],b=rows[y][x+1],d=rows[y+1][x],e=rows[y+1][x+1];
    const t=random()*12;
    stroke([a,b,e,d,a],'#1c192a',3);
    c.fillStyle='hsl('+(227+t)+',16%,'+(28+t)+'%)';c.fill();
    stroke([d,a,b],'#bba69561',1.6);
    if(random()<.38)stroke([a,[a[0]+18,a[1]+6],[a[0]+21,a[1]+16],e],'#231d305f',1.4);
  }
  for(let i=0;i<4000;i++){
    const x=random()*n,y=random()*n;
    c.fillStyle=i%2?'#d5c5af24':'#0b0a2026';
    c.fillRect(x,y,random()*7,random()*3);
  }
  c.translate(512,512);
  if(room.phase){
    c.shadowBlur=10;c.shadowColor='#28e2ff';
    for(let i=0;i<12;i++){
      c.rotate(Math.PI/6);
      stroke([[0,18],[-25,61],[0,167],[25,61],[0,18]],'#73edffa1',3);
      stroke([[0,194],[-24,235],[0,303],[24,235],[0,194]],'#56c4eda6',2);
      stroke([[-59,278],[0,307],[59,278]],'#a5face94',3);
      stroke([[0,335],[-18,344],[12,362],[5,379],[14,423]],'#51d5eadd',4);
    }
    c.shadowBlur=0;
  }
  if(!room.phase&&!room.pass){
    for(const r of [143,151,191,198,338,342]){
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);
      c.strokeStyle='#211827ad';c.lineWidth=6;c.stroke();
      c.strokeStyle='#dea769b5';c.lineWidth=2;c.stroke();
    }
    for(let i=0;i<48;i++){
      c.rotate(Math.PI/24);
      stroke([[-6,162],[0,i%3?174:185],[6,162]],'#e2b579ac',3);
      if(i%6===0)stroke([[-14,339],[0,315],[14,339],[0,363],[-14,339]],'#ce935a',4);
    }
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);
      stroke([[0,110],[40,49],[49,4],[93,-23],[104,-91],[70,-42],[15,-18],[0,6]],'#342734',13);
      c.strokeStyle='#dfad76b8';c.lineWidth=5;c.stroke();
      stroke([[12,20],[32,13],[19,41]],'#eaaf70',5);
      c.restore();
    }
  }
  const pixels=c.getImageData(0,0,n,n);
  for(let i=0;i<pixels.data.length;i+=4){
    const v=(random()-.5)*29;
    for(let j=0;j<3;j++)pixels.data[i+j]+=v;
  }
  c.putImageData(pixels,0,0);
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;room.maps=[map];return map;
}

function nestCaldera(room,random){
  const {group,dark,trim}=room;
  const own=m=>depthMaterial(room,m);
  const basalt=own(new THREE.MeshStandardMaterial({color:0x51455c,flatShading:true,roughness:.91}));
  room.ice=new THREE.Color(0x90cbff);
  const vein=room.vein=own(new THREE.MeshBasicMaterial({color:0xffb34d}));
  const molten=room.molten=own(new THREE.ShaderMaterial({
    uniforms:{time:{value:0},phase:{value:0}},
    vertexShader:`varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float time,phase;
      // Warp the crust before calculating seams to avoid a regular grid.
      float bed(vec2 v){
        vec2 u=fract(v);u=u*u*(3.-2.*u);
        vec2 i=floor(v);
        vec4 a=fract(sin(dot(i,vec2(27.1,79.7))+vec4(0.,27.1,79.7,106.8))*371.81);
        return mix(mix(a.x,a.y,u.x),mix(a.z,a.w,u.x),u.y);
      }
      void main(){
        float f=sin(p.x*.93+sin(p.y*1.33+time))+cos(p.y*1.8+sin(p.x*.77-time));
        float heat=.5+.5*sin(f*2.+sin(p.x*3.1+p.y)+cos(p.y*3.-time));
        vec3 bright=mix(vec3(1.,.24,.022),vec3(.29,.35,1.),phase);
        vec3 col=vec3(.067,.018,.04)+bright*(.24*heat+.72*pow(heat,6.));
        ${edition>=97?`
        ${modern?`
        vec2 warp=vec2(bed(p*.74+time*.08),bed(p*.62-time*.095));
        vec2 drift=p*.58+warp+vec2(.28*bed(p*2.9),.07*time);
        f=bed(p*.32+warp)*4.;
        heat=smoothstep(.16,1.,bed(drift*.94)+.26*bed(p*2.));
        bright=mix(vec3(.97,.13,.018),vec3(.18,.31,1.),phase);
        col=vec3(.019,.011,.036)+bright*.69*heat*heat;
        `:'vec2 drift=p+vec2(time*.36,.33*sin(.46*p.y+time*.45));'}
        float ridges=sin(drift.x*3.7+f)+cos(drift.y*4.2-.81*f);
        ${modern?'ridges+=.61*(bed(p*2.7)-.5);':''}
        float seams=pow(max(0.,1.-abs(ridges)),5.);
        float crust=smoothstep(.16,.56,abs(ridges));
        col*=1.-.61*crust;
        col+=seams*bright*(.53+.67*heat)+vec3(1.,.78,.25)*pow(heat,11.)*seams;
        `:''}
        gl_FragColor=vec4(col*clamp((33.-length(p))/14.,0.,1.),1.);
        #include <colorspace_fragment>
      }`}));
  const lake=new THREE.Mesh(new THREE.CircleGeometry(34,72),molten);
  lake.rotation.x=-Math.PI/2;lake.position.y=-2.3;group.add(lake);
  function spire(x,z,y,h,r,mat,parent){
    const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r*.72,r,h,6),mat);
    mesh.position.set(x,y+h/2,z);parent.add(mesh);
  }
  // The near rim is cut away at low camera angles. The playable edge stays visible.
  room.rim=Array.from({length:12},(_,i)=>{
    const sector=new THREE.Group();group.add(sector);
    const a=(i+.5)*Math.PI/6;
    return {sector,x:Math.sin(a)*22,z:Math.cos(a)*25};
  });
  for(let i=0;i<128;i++){
    const {sector}=room.rim[Math.floor(i*12/128)];
    const a=i*Math.PI/64,r=21+random()*6;
    const x=r*Math.sin(a),z=(r+3)*Math.cos(a);
    const h=1.2+random()*4.3;
    spire(x,z,-2.5,h,1.35,i%3?dark:basalt,sector);
    if(i%3===0)spire(x,z,h-2.5,.09,.94,vein,sector);
  }
  const archway=new THREE.Group();group.add(archway);
  room.rim.push({sector:archway,x:0,z:-20});
  for(const sign of [-1,1]){
    for(let i=0;i<3;i++){
      const x=sign*(2.9+i*1.35),z=-20.5+i*.96,h=5.6-i;
      spire(x,z,-1,h+1,1.1,basalt,archway);
      spire(x,z,h,.19,.86,vein,archway);
      spire(x,z,h+.19,.41,.95,trim,archway);
      const tooth=new THREE.Mesh(new THREE.ConeGeometry(.63,2.4,6),vein);
      tooth.position.set(x,h+1.77,z);tooth.rotation.z=sign*.28;archway.add(tooth);
    }
  }
  for(const r of [2.85,3.14]){
    const arch=new THREE.Mesh(new THREE.TorusGeometry(r,.07,6,48,Math.PI),vein);
    arch.position.set(0,2,-19.5);archway.add(arch);
  }
  for(const {sector} of room.rim)mergeByMaterial(sector,false,false);
  const coords=[];
  for(let i=0;i<320;i++){
    const a=random()*Math.PI*2,r=11+random()*9;
    coords.push(Math.cos(a)*r,random()*5,Math.sin(a)*r);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
  const motes=room.embers=new THREE.Points(geo,own(new THREE.PointsMaterial({
    size:.085,transparent:true,opacity:.78,depthWrite:false,blending:THREE.AdditiveBlending
  })));
  group.add(motes);
}

function buildNestTerrain(room){
  let seed=752;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  nestCaldera(room,random);
  const map=nestFloorMap(room,random);
  const rockFace=depthMaterial(room,new THREE.MeshStandardMaterial({
    color:room.phase?0x9fd5ff:0xffefdf,map,bumpMap:map,bumpScale:.065,roughness:.78,metalness:.08
  }));
  const {decor,trim,dark}=room;
  const shape=new THREE.Shape(nestOutline.map(([x,z])=>new THREE.Vector2(x,-z)));
  const floor=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:2.8,bevelEnabled:false,curveSegments:1}),rockFace);
  const {position,uv}=floor.geometry.attributes;
  for(let i=0;i<position.count;i++)uv.setXY(i,.5+position.getX(i)/41,.5+position.getY(i)/41);
  floor.rotation.x=-Math.PI/2;
  floor.position.y=-2.8;
  decor.add(floor);
  for(let i=0;i<nestOutline.length;i++){
    const [ax,az]=nestOutline[i],[bx,bz]=nestOutline[(i+1)%nestOutline.length];
    const dx=bx-ax,dz=bz-az,span=Math.hypot(dx,dz);
    if(i===0)continue;
    const edge=depthBox(decor,span,.08,.115,(ax+bx)*.5-dz/span*.53,.076,(az+bz)*.5+dx/span*.53,room.vein);
    edge.rotation.y=-Math.atan2(dz,dx);
    const ridge=depthBox(decor,span+.12,.34,.9,(ax+bx)*.5,-.12,(az+bz)*.5,dark);
    ridge.rotation.y=-Math.atan2(dz,dx);
    for(let j=0;j<Math.ceil(span/1.9);j++){
      const t=(j+.5)/Math.ceil(span/1.9),height=.42+random()*.7;
      const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(1,(i+j)%3===0?1:0),j%4===0?trim:dark);
      rock.position.set(ax+dx*t+dz/span*.65,height*.35,az+dz*t-dx/span*.65);
      rock.scale.set(.71+((i+j)%3)*.23,height,.61+(i%4)*.16);
      rock.rotation.set(j*.31,i*.44,j*.27);
      decor.add(rock);
    }
  }
  for(let i=0;i<96;i++){
    const x=Math.sin(i*2.399)*15.4,z=Math.cos(i*1.859)*17.3;
    if(!nestInside(x,z,.65))continue;
    const rock=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),i%7===0?trim:dark);
    rock.position.set(x,.024,z);
    rock.scale.set(.08+i%5*.037,.015,.11+i%6*.028);
    rock.rotation.y=i*1.1;
    decor.add(rock);
  }
}

const attackColors={magma:0xff402b,charge:0xffa05c,sweep:0xff705c,pulse:0xffd65f,shards:0xc9a7ff,echo:0xffa4de};
function paintDepthWarning(room,attack,now){
  const material=room.warningMaterial;
  material.color.setHex(attackColors[attack]);
  material.opacity=impact&&attack==='charge' ? .14 : reduceHeroEffects.matches ? .65 : .62+.15*Math.sin(now*.018);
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
const nestRadius={pillar:.82,pulse:8.1,shards:4.98,magma:10};
function nearNestPillar(room,x,z,r){
  return room.pillars.some(p=>!p.spent&&Math.hypot(x-p.x,z-p.z)<nestRadius.pillar+r);
}
function buildNestHazards(room){
  const {group,trim}=room;
  const own=m=>depthMaterial(room,m);
  const crystal=own(new THREE.MeshStandardMaterial({
    color:0x5de2ff,emissive:0x09588c,metalness:.34,roughness:.19,flatShading:true
  }));
  const shine=own(new THREE.MeshBasicMaterial({color:0xc2ffff}));
  // One per sector, leaving both the spawn and the centre-to-gate path clear.
  const offset=Math.random()<.5?0:Math.PI;
  room.pillars=[];
  if(!room.phase)for(let i=0;i<3;i++){
    const a=offset+i*Math.PI*2/3+(Math.random()-.5)*.44,r=4.8+Math.random()*1.6;
    const x=r*Math.cos(a),z=r*Math.sin(a);
    const column=new THREE.Group();group.add(column);
    room.pillars.push({x,z,column});
    const place=(geometry,material,y)=>{
      const mesh=new THREE.Mesh(geometry,material);
      mesh.position.set(x,y,z);column.add(mesh);return mesh;
    };
    place(new THREE.CylinderGeometry(.81,.89,.36,8),trim,.18);
    place(new THREE.CylinderGeometry(.57,.74,2.65,7),crystal,1.67);
    place(new THREE.ConeGeometry(.57,.94,7),crystal,3.46);
    for(const y of [.38,2.85,3]){
      place(new THREE.TorusGeometry(y<1?.78:.6,.045,5,28),shine,y).rotation.x=Math.PI/2;
    }
    for(let j=0;j<6;j++){
      const angle=j*Math.PI/3;
      const shard=place(new THREE.OctahedronGeometry(.22),j%2?crystal:shine,.77);
      shard.position.x+=.64*Math.cos(angle);shard.position.z+=.64*Math.sin(angle);
      shard.scale.y=2.7;shard.rotation.z=.21*Math.cos(angle);
    }
    mergeByMaterial(column,false,false);
  }
  // Draw the dizzy face once, independent of system emoji fonts.
  const canvas=document.createElement('canvas');canvas.width=canvas.height=192;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#ffce40';ctx.strokeStyle='#452141';ctx.lineWidth=8;ctx.lineCap='round';
  ctx.beginPath();ctx.arc(96,106,68,0,Math.PI*2);ctx.fill();ctx.stroke();
  for(const x of [68,124]){
    ctx.beginPath();
    for(let i=0;i<=64;i++){
      const a=i*.19;ctx.lineTo(x+Math.cos(a)*i*.32,93+Math.sin(a)*i*.32);
    }
    ctx.lineWidth=5;ctx.stroke();
  }
  ctx.beginPath();ctx.moveTo(70,140);ctx.bezierCurveTo(83,110,103,161,123,132);ctx.stroke();
  for(const [x,y] of [[30,49],[95,22],[161,49]]){
    ctx.beginPath();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5-Math.PI/2,r=i%2?9:21;
      ctx.lineTo(x+r*Math.cos(a),y+r*Math.sin(a));
    }
    ctx.closePath();ctx.fillStyle='#fff29b';ctx.fill();ctx.stroke();
  }
  const face=new THREE.CanvasTexture(canvas);face.colorSpace=THREE.SRGBColorSpace;
  room.maps.push(face);
  const dizzy=room.dizzy=new THREE.Sprite(own(new THREE.SpriteMaterial({
    map:face,depthTest:false,depthWrite:false,transparent:true
  })));
  // Sprite normally shares its quad with markers in the other rooms.
  dizzy.geometry=dizzy.geometry.clone();
  dizzy.scale.set(2.1,2.1,1);dizzy.renderOrder=8;dizzy.visible=false;group.add(dizzy);

  const pool=room.lava=new THREE.Mesh(new THREE.CircleGeometry(nestRadius.magma,80),own(new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{time:{value:0},erupted:{value:0}},
    vertexShader:`varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;uniform float time,erupted;
      void main(){
        float r=length(p)/${nestRadius.magma.toFixed(1)};
        float f=sin(2.4*p.x+sin(p.y*2.+time))+cos(2.8*p.y+sin(p.x-time));
        float veins=pow(max(0.,1.-abs(f)),3.);
        float rim=smoothstep(.972,.99,r);
        float eddy=sin(9.*p.x+3.*f+time*1.4)*cos(8.*p.y-time);
        float heat=max((veins+.38*smoothstep(.48,1.,eddy))*erupted,rim);
        vec3 color=mix(vec3(.67,.008,.008),vec3(1.,.45,.035),heat);
        gl_FragColor=vec4(color,max(rim,.26+.5*erupted));
        #include <colorspace_fragment>
      }`
  })));
  pool.rotation.x=-Math.PI/2;pool.visible=false;group.add(pool);
  room.lavaTick=0;
}

function updateNestLava(room,now){
  if(!room.lavaTick)return;
  // Ticks fall at 1, 2, 3, 4 and 5 seconds, independent of rendering speed.
  while(room.lavaTick<=5&&now>=room.lavaStart+room.lavaTick*1000&&!finished){
    const p=room.lava.position;
    room.lavaTick++;
    room.special?.spread();
    if(Math.hypot(hero.position.x-p.x,hero.position.z-room.z-p.z)<nestRadius.magma*room.lava.scale.x)
      nestAttack(now,false,true);
  }
  if(room.lavaTick>5||finished){
    room.lava.visible=false;room.lavaTick=0;
  }
}

function buildNestSignals(room){
  const own=m=>depthMaterial(room,m);
  const shade=own(new THREE.MeshBasicMaterial({color:0x0a0615,transparent:true,opacity:.45,depthWrite:false}));
  const shadow=()=>{
    const mesh=new THREE.Mesh(new THREE.CircleGeometry(1.39,32),shade);
    mesh.rotation.x=-Math.PI/2;room.group.add(mesh);return mesh;
  };
  room.heroShade=shadow();room.beastShade=shadow();
  const flash=own(new THREE.MeshBasicMaterial({color:0xfff1c5,transparent:true,opacity:.95,depthWrite:false}));
  // Telegraph the locked trajectory and show how long is left before impact.
  const arrows=room.arrows=new THREE.Group();room.group.add(arrows);
  for(let i=0;i<4;i++)for(const sign of [-1,1]){
    depthBox(arrows,.63,.018,.11,sign*1.15,.11,1.85+i*1.32,flash).rotation.y=-sign*.68;
    depthBox(arrows,.075,.018,1.17,sign*1.36,.11,1.52+i*1.32,flash);
  }
  mergeByMaterial(arrows,false,false);
  const clock=room.attackClock=new THREE.Mesh(new THREE.RingGeometry(.94,1,48),flash);
  clock.rotation.x=-Math.PI/2;room.group.add(clock);
  clock.visible=arrows.visible=false;
  const spawn=room.beacon=new THREE.Group();room.group.add(spawn);
  spawn.position.set(0,.11,room.bounds.gate+1.3);
  for(const r of [1.74,2.02]){
    const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.045,6,36),room.vein);
    ring.rotation.x=-Math.PI/2;spawn.add(ring);
  }
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    const shard=new THREE.Mesh(new THREE.OctahedronGeometry(.15),room.vein);
    shard.position.set(Math.sin(a)*1.9,.62,Math.cos(a)*1.9);
    shard.scale.y=3;spawn.add(shard);
  }
  mergeByMaterial(spawn,false,false);spawn.visible=false;
}
function updateNestSignals(room,dt,now){
  const {enemy,heroShade,beastShade,molten,embers,vein}=room;
  const p=enemy.body.position;
  const target=room.special?.focus??p;
  const x=target.x-hero.position.x,z=target.z+room.z-hero.position.z;
  const weight=room.open?0:Math.min(.42,3.15/Math.max(1,Math.hypot(x,z)));
  const blend=room.focus?1-Math.exp(-dt*7):1;
  room.focus??=new THREE.Vector2();
  room.focus.x+=(weight*x-room.focus.x)*blend;
  room.focus.y+=(weight*z-room.focus.y)*blend;
  const shift=molten.uniforms.phase;
  shift.value=THREE.MathUtils.lerp(shift.value,room.phase?1:0,Math.min(1,dt*4));
  vein.color.setHex(room.open?0x85ffcf:0xffb34d);
  if(!room.open)vein.color.lerp(room.ice,shift.value);
  embers.material.color.copy(vein.color);
  if(!reduceHeroEffects.matches){
    molten.uniforms.time.value+=dt*.42;
    embers.rotation.y+=dt*.032;
    embers.position.y=.38*Math.sin(now*.001);
    room.beacon.rotation.y+=dt*1.5;
  }
  heroShade.position.set(hero.position.x,.018,hero.position.z-room.z);
  heroShade.scale.setScalar(1-.14*hero.position.y);
  beastShade.visible=enemy.hp>0;
  beastShade.position.set(p.x,.02,p.z);
  room.dizzy.visible=enemy.hp>0&&enemy.kind==='ram'&&enemy.mode==='stun'&&now<enemy.until;
  if(room.dizzy.visible){
    room.dizzy.position.set(p.x,4.35,p.z);
    room.dizzy.material.rotation=reduceHeroEffects.matches?0:.18*Math.sin(now*.012);
  }
  if(room.lava.visible&&!reduceHeroEffects.matches)room.lava.material.uniforms.time.value+=dt*1.8;
  const warning=enemy.hp>0&&enemy.mode==='warn';
  room.arrows.visible=warning&&enemy.attack==='charge';
  room.attackClock.visible=warning&&['pulse','shards','magma'].includes(enemy.attack);
  if(!warning)return;
  const remaining=THREE.MathUtils.clamp((enemy.until-now)/enemy.windup,0,1);
  if(room.arrows.visible){
    room.arrows.position.copy(p);room.arrows.rotation.y=enemy.body.rotation.y;
    room.arrows.scale.z=.55+.45*(1-remaining);
  }
  if(room.attackClock.visible){
    const area=enemy.attack==='pulse'?room.ring:enemy.attack==='magma'?room.lava:room.zone;
    room.attackClock.position.set(area.position.x,.108,area.position.z);
    room.attackClock.scale.setScalar(nestRadius[enemy.attack]*remaining);
  }
}
// A second clock keeps the marked ground dangerous while the enemy moves.
// Each strike samples the feet once, then its location is fixed until impact.
function crystalHunt(room){
  const temple=room.slice;
  const marker=new THREE.Group();room.group.add(marker);marker.visible=false;
  const ink=color=>depthMaterial(room,new THREE.MeshBasicMaterial({color,toneMapped:false}));
  const red=ink(0xff325c),ivory=ink(0xffe6b5);
  function circle(mat,r,y){
    const m=new THREE.Mesh(new THREE.RingGeometry(r-.095,r,48),mat);
    m.rotation.x=-Math.PI/2;m.position.y=y;marker.add(m);return m;
  }
  const radius=temple?2.25:1.85;
  circle(red,radius,.115);
  const tick=circle(ivory,radius,.13);
  const teeth=new THREE.Group();marker.add(teeth);
  for(let j=0;j<6;j++){
    const a=j*Math.PI/3;
    const shard=new THREE.Mesh(new THREE.OctahedronGeometry(.25),j%2?red:ivory);
    shard.position.set(Math.cos(a)*1.31,.12,Math.sin(a)*1.31);
    shard.scale.y=3.6;shard.rotation.z=-.31*Math.cos(a);teeth.add(shard);
  }
  let lead=0,expiry=0,next=0,left=0;
  function reset(){
    marker.visible=false;lead=expiry=next=left=0;
  }
  function update(dt,now){
    const e=room.enemy;
    if(!e.hp||room.open||finished||e.mode==='phase'||e.mode==='loading'||room.show?.intro){
      reset();return;
    }
    if(temple?room.phase!==2:e.hp>2)return;
    const p=hero.position;
    if(expiry>0){
      expiry-=dt;teeth.scale.y=Math.max(.01,expiry/.38)*2.7;
      if(expiry<=0)marker.visible=false;
      return;
    }
    if(lead>0){
      lead=Math.max(0,lead-dt);
      tick.scale.setScalar(lead/1.26);
      if(!lead){
        expiry=.38;teeth.scale.y=2.7;cue('impact');
        if(Math.hypot(p.x-marker.position.x,p.z-room.z-marker.position.z)<radius)nestAttack(now,false);
      }
      return;
    }
    next-=dt;
    if(next>0||e.mode==='stun'||e.mode==='weak'||e.mode==='stagger')return;
    if(!left){
      left=temple?3:e.kind==='ram'?1:2;
      toast('晶刺追猎 · 红圈锁定后横移或闪避！');
    }
    marker.position.set(p.x,0,p.z-room.z);marker.visible=true;
    lead=1.26;tick.scale.setScalar(1);teeth.scale.y=.26;cue('warn-shards');
    left--;next=left ? .16 : temple?3.9:4.75;
  }
  return {update,reset,marker};
}

function buildHuntArena(room,queen){
  if(edition>=99)impact.entrance(battleClock.now());
  room.phase=queen?1:0;
  const {decor,group}=room;
  room.bounds={halfWidth:16.3,gate:-19.05,near:17.8};
  buildNestTerrain(room);
  buildNestSignals(room);
  room.hunt=crystalHunt(room);
  buildNestHazards(room);
  scene.fog=new THREE.Fog(0x281b38,20,50);
  room.gate=depthGate(room,room.bounds.gate);
  const warningMaterial=depthMaterial(room,new THREE.MeshBasicMaterial({
    color:0xff794e,transparent:true,opacity:.48,depthWrite:false,toneMapped:false
  }));
  room.line=depthBox(group,2.76,.025,6.5,0,.066,0,warningMaterial);
  room.ring=new THREE.Mesh(new THREE.RingGeometry(nestRadius.pulse-.21,nestRadius.pulse,64),warningMaterial);
  room.ring.rotation.x=-Math.PI/2;
  room.ring.position.y=.045;
  group.add(room.ring);
  // The outer rim never moves. The inner ring reaches it on the impact frame.
  const radius=expedition.moon?5.25:4.35;
  const rim=depthMaterial(room,new THREE.MeshBasicMaterial({
    color:0xff655b,transparent:true,opacity:.83,depthWrite:false,toneMapped:false
  }));
  const echo=new THREE.Group();
  const edge=new THREE.Mesh(new THREE.RingGeometry(radius-.15,radius,48),rim);
  edge.rotation.x=-Math.PI/2;
  const inner=depthMaterial(room,new THREE.MeshBasicMaterial({
    color:0xffce74,transparent:true,opacity:.94,depthWrite:false,toneMapped:false
  }));
  const timer=new THREE.Mesh(new THREE.RingGeometry(radius-.1,radius,48),inner);
  timer.rotation.x=-Math.PI/2;timer.position.y=.02;
  echo.add(edge,timer);group.add(echo);echo.visible=false;
  room.reprisal={echo,timer,radius,elapsed:0};
  room.line.visible=room.ring.visible=false;
  room.warningMaterial=warningMaterial;
  addCounterMarker(room);
  room.zone=new THREE.Mesh(new THREE.RingGeometry(nestRadius.shards-.22,nestRadius.shards,56),warningMaterial);
  room.zone.rotation.x=-Math.PI/2;
  room.zone.visible=false;
  group.add(room.zone);
  room.sweep=new THREE.Group();
  const arc=new THREE.Mesh(new THREE.RingGeometry(.32,2.65,34,1,-Math.PI/2-Math.acos(.16),2*Math.acos(.16)),warningMaterial);
  arc.rotation.x=-Math.PI/2;
  room.sweep.add(arc);
  room.sweep.visible=false;
  group.add(room.sweep);
  const kind=queen?'pulse':'ram';
  room.enemy={kind,body:nestEnemy(room,kind),hp:queen?8:3};
  hero.position.set(0,0,room.z+9.8);
  room.enemy.body.position.set(queen?1.8:0,0,queen?-6:-2);
  Object.assign(room.enemy,{windup:queen?1070:800,mode:'pursue',until:battleClock.now()+1100,slide:0,turn:0});
  tip.textContent=queen?'等青环反击 · 震地破甲，跳过黄环':'引它撞蓝晶柱 · 晕脸出现用暗焰';
  showNestStatus();
  room.special=huntArenaEffects(room);
  updateNestSignals(room,0,performance.now());
  mergeByMaterial(decor,true,false);
  toast(queen?'熔心兽巢 · 青环反击，震地破甲':'岩角兽 · 让它撞上三根不同的蓝晶柱');
}
function showNestStatus(){
  if(deepRoom.slice)return crystalStatus(deepRoom);
  if(deepRoom.pass)return;
  const room=deepRoom;
  progress.textContent=room.open?(room.phase?'两重守卫已击退':'岩角兽已击退 · 穿过北门'):
    (room.phase?'棱晶猎兽  ':'岩角兽  ')+'◆'.repeat(room.enemy.hp)+(room.rescue?'  ✦ 余烬':'');
}
function moveNest(dx,dz){
  const room=deepRoom,p=hero.position,enemy=room.enemy;
  if(room.pass)return room.walk(dx,dz);
  const {halfWidth,gate,near}=room.bounds;
  const x=THREE.MathUtils.clamp(p.x+dx,-halfWidth,halfWidth);
  const z=THREE.MathUtils.clamp(p.z-room.z+dz,gate-.25,near);
  if(z<gate+1.45&&(!room.open||room.gate.position.y<=4.2||Math.abs(x)>1.16)) return 0;
  const allowed=(a,b)=>!room.special?.blocks(a,b)&&(room.slice?!atSliceAltar(a,b,.4):nestInside(a,b,.43)&&!nearNestPillar(room,a,b,.43))&&(!enemy.hp||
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
  const clear=(a,b)=>nestInside(a,b,.88)&&!nearNestPillar(deepRoom,a,b,.88);
  if(deepRoom.slice||clear(x,z))p.set(x,0,z);
  else if(clear(x,p.z))p.x=x;
  else if(clear(p.x,z))p.z=z;
  else if(enemy.mode==='pursue'){
    // Slide tangentially when pursuit points directly into a pillar.
    if(clear(p.x-dz,p.z+dx))p.set(p.x-dz,0,p.z+dx);
    else if(clear(p.x+dz,p.z-dx))p.set(p.x+dz,0,p.z-dx);
  }
}
function hitNestEnemy(damage,now,stun,shove=false,feedback=shove?'slam':'flame'){
  if(deepRoom.slice)return strikeCrystalback(damage,now,stun,shove,feedback);
  const room=deepRoom,enemy=room.enemy;
  if(!enemy.hp) return;
  const ram=enemy.kind==='ram';
  if(room.special.core){toast('金环内震地才能切断供能');return;}
  if(!ram&&shove&&duel?.resistSlam(enemy,now))return;
  if(ram&&(!enemy.crashed||feedback!=='flame'||enemy.mode!=='stun'||now>=enemy.until)){
    if(feedback)toast('引它撞蓝晶柱，晕脸出现时用暗焰！');
    return;
  }
  if(ram){
    const pillar=enemy.crashed;
    pillar.column.visible=false;pillar.spent=true;enemy.crashed=null;
    shatter(pillar.x,room.z+pillar.z,now,0x76eaff);
    cue('shatter');
  }else{
    if(!shove&&damage&&enemy.mode!=='recover'&&enemy.mode!=='stun'&&now>room.counterUntil){
      combatContact('ward',enemy.body.position.x,room.z+enemy.body.position.z,now);
      toast('晶甲抵挡 · 震地打断或等青环！');return;
    }
    if(shove||damage){room.special.cancel();room.echoAt=null;}
    if(damage){room.counterUntil=0;battleClock.slow(105,.24);}
  }
  duel?.cancel(enemy);
  if(shove)duel?.control(enemy,now,1900);
  if(feedback)combatContact(feedback,enemy.body.position.x,room.z+enemy.body.position.z,now);
  if(damage)awakening.hit(now,26);
  enemy.hp=Math.max(0,enemy.hp-damage);
  if(!enemy.hp)impact?.down(enemy,now);else if(damage)enemy.flinch=now;
  if(soundscape&&damage)cue(ram?(enemy.hp?'growlHit':'growlEnd'):(enemy.hp?'hiss':'hissEnd'));
  const reply=room.reprisal;
  if(!enemy.hp||(!ram&&enemy.hp%2===0))reply.echo.visible=false;
  else if(damage){
    reply.elapsed=0;
    reply.echo.position.copy(enemy.body.position);
    reply.echo.position.y=.09;
    reply.echo.visible=true;reply.timer.scale.setScalar(.1);
    cue('warn-pulse');
    toast('碎晶反震 · 退出红圈，或金环追上红圈前跳起！');
  }
  // A flame hit never shortens or renews the pillar's two-second window.
  const casting=enemy.mode==='warn'&&enemy.attack==='magma';
  if(casting){
    room.lava.visible=false;
    if(enemy.hp)toast('地核岩浆已打断！');
  }
  if(!ram){enemy.mode=shove?'stun':'hit';enemy.until=now+stun;}
  room.arrows.visible=room.attackClock.visible=false;
  room.line.visible=room.ring.visible=room.zone.visible=room.sweep.visible=false;
  if(!ram&&!shove){
    room.wasCounter=false;
    showCounterWindow(room,false);
  }
  if(!enemy.hp){
    battleClock.slow(370,.38);
    room.hunt.reset();
    room.dizzy.visible=room.lava.visible=false;room.lavaTick=0;
    shatter(enemy.body.position.x,room.z+enemy.body.position.z,now,0xa0edff);
    cue('shatter');
    enemy.body.visible=room.beastShade.visible=false;
    showCounterWindow(room,false);
    enemy.slide=0;
    cue('crystal');
    room.special.cancel();
    room.beacon.visible=room.open=true;
    if(gauntlet?.active)room.victoryAt=now;
    cue('door');
    tip.textContent=ram?'矿道已开 · 走进北侧石门':'猎兽已退 · 穿过北门去救驿风';
    toast(ram?'岩层正在塌陷，快进北门！':'兽巢石门已开。');
  }else if(!ram&&damage&&enemy.hp%2===0){
    room.special.lock();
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
  if(deepRoom.pass){
    if(type==='shield'){wardEffect(now);return;}
    if(type==='slam')slamEffect(now);else flameEffect(now);
    deepRoom.strike(type,now);return;
  }
  const room=deepRoom,enemy=room.enemy,p=enemy.body.position;
  const x=p.x-hero.position.x,z=p.z-hero.position.z+room.z;
  if(type==='shield'){wardEffect(now);return;}
  if(room.mirrors?.active){
    if(type==='flame')room.mirrors.release(now);
    else{slamEffect(now);toast('镜光封印 · 青环里石甲接光，再用暗焰反射');}
    return;
  }
  if(type==='slam'){
    slamEffect(now);
    if(room.special?.core){room.special.breakCore(now);return;}
    if(room.special?.mode==='cage'&&Math.hypot(x,z)>=awakening.range(now)){
      room.special.cancel();enemy.mode='recover';enemy.until=now+1550;cue('shatter');
    }else if(Math.hypot(x,z)<awakening.range(now))hitNestEnemy(0,now,nestCombat.slamStun,true);
    return;
  }
  flameEffect(now);
  const fx=-Math.sin(hero.rotation.y),fz=-Math.cos(hero.rotation.y),ahead=x*fx+z*fz;
  if(ahead>.23&&ahead<(awakening.active(now)?9.3:nestCombat.flameRange)&&Math.abs(x*fz-z*fx)<(awakening.active(now)?1.9:1.1)){
    hitNestEnemy(nestCombat.damage,now,nestCombat.flameStun);
  }
}
function nestAttack(now,contact,lava=false,pierce=false){
  if(finished||brawl.evade(now))return;
  const room=deepRoom;
  if(!pierce&&now<shieldUntil&&wardCharges>0){
    const timely=shieldUntil-now>=4640;
    if(--wardCharges===0)shieldUntil=0;
    if(timely)brawl.block(now);
    if(stage===7&&timely){
      room.counterUntil=now+1800;
      battleClock.slow(510,.4);cue('perfect');toast('完美防御 · 立即反击！');
    }
    if(contact&&!room.pass)hitNestEnemy(1,now,1450,false,null);
    combatContact('ward',hero.position.x,hero.position.z,now);
    haptic([20,30,35]);
    cue('impact');
    return true;
  }
  if((!lava||room.savedUntil>now)&&now<room.grace) return;
  if(room.rescue&&heroHp===1){
    room.rescue=false;room.savedUntil=room.grace=now+1600;
    cue('crystal');toast('余烬护符救了你！');showNestStatus();return;
  }
  damageHero(now);
  showNestStatus();
  cue('impact');
  if(!lava)room.grace=now+1000;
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
  group.scale.set(2,1,2);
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
  if(room.pass)return room.travel(dt,now);
  if(edition>=99)impact.lordTick(room,now);
  impact?.tick(now);
  if(finished)return;
  updateNestLava(room,now);
  const {echo,timer,radius}=room.reprisal;
  if(!finished&&echo.visible){
    room.reprisal.elapsed+=dt;
    const progress=Math.min(1,room.reprisal.elapsed/1.35);
    timer.scale.setScalar(.1+.9*progress);
    if(progress===1){
      echo.visible=false;
      const x=echo.position.x,z=room.z+echo.position.z;
      combatContact('slam',x,z,now);cue('beast-wave');
      if(Math.hypot(hero.position.x-x,hero.position.z-z)<radius&&hero.position.y<shockwaveHeight)
        nestAttack(now,false);
    }
  }
  const special=!finished&&room.special.update(dt,now);
  if(!finished&&!special)room.hunt.update(dt,now);
  if(!finished&&!special){
    const e=room.enemy;
    const melee=duel&&e.mode==='pursue'&&!e.slide&&!room.special.core&&!room.echoAt&&
      duel.engage(e,now,e.kind==='ram'?'ram':'hunter',e.kind==='ram'?0:2);
    if(!melee)advanceNestCombat(dt,now);
  }
  if(deepRoom===room)updateNestSignals(room,dt,now);
}
function advanceNestCombat(dt,now){
  const room=deepRoom;
  if(room.open){
    if(liftDepthGate(room,dt)&&!gauntlet?.active&&hero.position.z-room.z<room.bounds.gate+.5){
      if(room.phase)completeLevel(7);else room.run.enter(2);
    }
    return;
  }
  const enemy=room.enemy;
  if(!enemy.hp)return;
  const p=enemy.body.position;
  const x=hero.position.x-p.x,z=hero.position.z-room.z-p.z,range=Math.hypot(x,z);
  if(enemy.slide>0){
    const next=Math.max(0,enemy.slide-dt),travel=2.25*(enemy.slide**3-next**3)/.30**3;
    moveNestEnemy(enemy,enemy.kx*travel,enemy.kz*travel);
    enemy.slide=next;
  }
  const counter=enemy.mode==='stun'||(enemy.kind!=='ram'&&enemy.mode==='recover');
  showCounterWindow(room,counter);
  if(counter&&!room.wasCounter){
    tip.textContent=enemy.kind==='ram'?'眩晕 2 秒 · 对准岩角兽释放暗焰冲击！':'青绿圈 · 守卫收招，趁机反击';
    cue('counter');
  }
  room.wasCounter=counter;
  const armor=enemy.body.children[0];
  armor.position.y=enemy.mode==='charge'?.11*Math.sin(now*.038):.035*Math.sin(now*.013);
  const warning=enemy.mode==='warn';
  const tension=warning?THREE.MathUtils.clamp(1-(enemy.until-now)/enemy.windup,0,1):0;
  armor.rotation.x=warning?(.08+.18*tension)*(enemy.attack==='pulse'||enemy.attack==='shards'?-1:1):enemy.mode==='charge'?-.12:0;
  armor.rotation.z=warning&&enemy.attack==='sweep'?-.28*tension:0;
  if(warning&&enemy.attack==='pulse')armor.position.y+=.24*tension;
  if(warning&&enemy.attack==='shards')armor.position.y+=.12*tension;
  if(enemy.mode==='stun'||enemy.mode==='recover'||enemy.mode==='hit'){
    if(now>=enemy.until){
      enemy.crashed=null;
      enemy.mode='pursue';enemy.until=now+(enemy.hp<=2?380:775);
      showCounterWindow(room,false);
      room.wasCounter=false;
      tip.textContent=enemy.kind==='ram'?'引它撞蓝晶柱，晕脸出现时用暗焰！':'跳黄环、逃紫圈，震地打断岩浆。';
    }
  }else if(enemy.mode==='warn'){
    paintDepthWarning(room,enemy.attack??(enemy.kind==='ram'?'charge':'pulse'),now);
    if(now>=enemy.until){
      if(enemy.feint&&range>.001){
        enemy.feint=false;enemy.vx=x/range;enemy.vz=z/range;
        enemy.body.rotation.y=Math.atan2(x,z);room.line.rotation.y=enemy.body.rotation.y;
        room.line.position.set(p.x+enemy.vx*3.25,.066,p.z+enemy.vz*3.25);
        enemy.windup=730;enemy.until=now+730;toast('佯攻！锁定方向已改变');return;
      }
      room.line.visible=room.ring.visible=false;
      room.zone.visible=room.sweep.visible=false;
      if(enemy.attack==='magma'){
        enemy.mode='recover';enemy.until=now+1120;
        impact?.crash(room.lava.position.x,room.z+room.lava.position.z,now,0xff511e,6);
        room.lavaStart=now;room.lavaTick=1;room.special.spread();
        if(soundscape)cue('eruption');
        room.lava.material.uniforms.erupted.value=1;
        cue('impact');toast('地核岩浆 · 快离开红区！');
      }else if(enemy.attack==='shards'){
        enemy.mode='recover';enemy.until=now+1120;
        impact?.crash(room.zone.position.x,room.z+room.zone.position.z,now,0x57eaff,4.98);
        nestShardEffect(room.zone.position.x,room.z+room.zone.position.z,now);
        if(soundscape)cue('hail');
        if(Math.hypot(hero.position.x-room.zone.position.x,hero.position.z-room.z-room.zone.position.z)<nestRadius.shards)nestAttack(now,false);
      }else if(enemy.attack==='sweep'){
        enemy.mode='recover';enemy.until=now+1250;
        nestSweepEffect(p.x,room.z+p.z,enemy.body.rotation.y,now);
        if(soundscape)cue('sweep');
        if(range<2.65&&(range<.6||(x*enemy.vx+z*enemy.vz)/range>.16))nestAttack(now,true);
      }else if(enemy.kind==='ram'){
        enemy.mode='charge';enemy.until=now+530;
        monsterRelease(false,p.x,room.z+p.z,Math.atan2(enemy.vx,enemy.vz),now);
      }else{
        enemy.mode='recover';enemy.until=now+1150;
        monsterRelease(true,p.x,room.z+p.z,0,now,nestRadius.pulse);
        if(edition>=99&&enemy.hp<=6){
          room.echoAt={at:now+990,x:p.x,z:room.z+p.z};
          toast('二重震波 · 落地后再跳或震地打断！');
        }
        if(!impact&&range<nestRadius.pulse&&hero.position.y<shockwaveHeight)nestAttack(now,false);
        if(!finished&&enemy.hp<=4&&!room.special.core){
          enemy.mode='cast';room.hunt.reset();room.special.cast('twins');
          toast('震波后还有夹击 · 落地就离开红线！');
        }
      }
    }
  }else if(enemy.mode==='charge'){
    const speed=edition>=99?(enemy.hp===1?14:11.7):enemy.hp===1?12:9.8;
    const dx=enemy.vx*speed*dt,dz=enemy.vz*speed*dt;
    const pillar=room.pillars.find(c=>!c.spent&&Math.hypot(p.x+dx-c.x,p.z+dz-c.z)<nestRadius.pillar+.88);
    if(pillar){
      impact?.crash(pillar.x,room.z+pillar.z,now,0x57eaff,3.65);enemy.flinch=now;
      enemy.crashed=pillar;enemy.chain=false;room.special.cancel();
      enemy.mode='stun';enemy.until=now+2000;
      showCounterWindow(room,true);
      combatContact('slam',p.x,room.z+p.z,now);cue('impact');
      toast('撞柱眩晕！快用暗焰！');
      return;
    }
    const wall=!nestInside(p.x+dx,p.z+dz,.88);
    if(!wall)moveNestEnemy(enemy,dx,dz);
    const reached=Math.hypot(hero.position.x-p.x,hero.position.z-room.z-p.z)<1.38;
    if(wall||reached||now>=enemy.until){
      enemy.mode='recover';enemy.until=now+1200;
      if(edition>=99)impact.fractureFloor(room,now,p.x,room.z+p.z);
      if(reached)nestAttack(now,true);
      if(wall){impact?.crash(p.x,room.z+p.z,now);enemy.flinch=now;room.special.cast('rockfall');}
      if(!enemy.chain&&range>.01&&(enemy.hp<3||!reached&&!wall)){
        enemy.chain=true;enemy.mode='pursue';enemy.until=now+180;
        toast('它要回头了！留意第二次冲撞');
      }else enemy.chain=false;
    }
  }else if(range>.001){
    const cycle=enemy.hp<=4?['cage','magma','twins','nova','shards','pulse']:['pulse','shards','magma','twins','cage','nova'];
    const spell=cycle[enemy.turn%cycle.length];
    const trigger=enemy.kind==='ram'?5.55:spell==='pulse'?7.8:spell==='shards'?6.8:3.6;
    enemy.body.rotation.y=Math.atan2(x,z);
    const pace=enemy.hp<=2?2.88:2.22;
    if(range>trigger&&!enemy.chain)moveNestEnemy(enemy,x/range*pace*dt,z/range*pace*dt);
    else if(now>=enemy.until){
      enemy.vx=x/range;enemy.vz=z/range;
      if(enemy.kind!=='ram'&&['twins','cage','nova'].includes(spell)){
        enemy.turn++;enemy.mode='cast';enemy.attack=spell;room.hunt.reset();room.special.cast(spell);return;
      }
      enemy.attack=enemy.kind==='ram'?(!enemy.chain&&range<2.65&&enemy.turn%2?'sweep':'charge'):spell;
      enemy.turn++;
      enemy.feint=enemy.kind==='ram'&&enemy.hp<3&&!enemy.chain&&enemy.turn%3===0&&enemy.attack==='charge';
      enemy.windup=enemy.kind==='ram'?(enemy.chain?680:800):spell==='magma'?1500:1070;
      enemy.mode='warn';enemy.until=now+enemy.windup;
      if(enemy.attack==='magma'){
        room.lava.scale.setScalar(1);
        room.lava.position.set(hero.position.x,.054,hero.position.z-room.z);
        room.lava.material.uniforms.erupted.value=0;
        room.lava.visible=true;
      }
      room.line.rotation.y=enemy.body.rotation.y;
      room.line.position.set(p.x+enemy.vx*3.25,.066,p.z+enemy.vz*3.25);
      room.ring.position.set(p.x,.045,p.z);
      room.line.visible=enemy.attack==='charge';
      room.ring.visible=enemy.attack==='pulse';
      room.zone.visible=enemy.attack==='shards';
      room.sweep.visible=enemy.attack==='sweep';
      if(enemy.attack==='shards')room.zone.position.set(hero.position.x,.056,hero.position.z-room.z);
      if(enemy.attack==='sweep'){room.sweep.position.set(p.x,.061,p.z);room.sweep.rotation.y=enemy.body.rotation.y;}
      tip.textContent={
        charge:'对准蓝晶柱引它冲撞，横移闪避。',
        magma:'地核岩浆 · 1.5 秒内靠近猎兽用震地打断！',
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
// Remember only the last draw in this tab, including full level restarts.
const lastForgeDrops=new Map();
let lastForgeForm=0;
function runForgePrototype(practice=false){
  const previousTitle=document.title;
  document.title="第五关 · 天空机械王国 | 夜巨人 "+editionLabel;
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
  const sideCamera=new THREE.OrthographicCamera(-12,12,7,-7,.1,90);
  const key=new THREE.DirectionalLight(0xffd8a2,2);
  key.position.set(-3,8,6);
  world.add(key,new THREE.HemisphereLight(0xc9e7ff,0x62404f,1.65));
  const avatars=[0,1,2,3].map(n=>bridgeGiant(world,pixelMap,n));
  const giant=avatars[0];
  const powers=['','烈焰贯穿','冰封壁垒','星羽腾跃'];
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
  const pace=4.5,platforms=[],foes=[],mushrooms=[],vents=[];
  const checkpoints=[3,79,157,235,313,403,493];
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
    foes.push({x,start:x,lo,hi,kind,dir:1,group,shell,feet,state:'patrol',rush:0});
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
  // Deal without replacement, with a different result at each reopened box.
  // Backtracking makes the last slot safe even when random() repeats.
  function deal(from=0){
    const eligible=caches.filter(c=>c.x>=from);
    if(!eligible.length)return;
    const keys=Object.keys(pickups);
    const pool=[...keys];
    if(eligible.length>keys.length)pool.push(keys[Math.floor(Math.random()*keys.length)]);
    const draw=i=>{
      if(i===eligible.length)return true;
      const box=eligible[i],old=box.kind??lastForgeDrops.get(box.x);
      const start=Math.floor(Math.random()*pool.length);
      for(let n=0;n<pool.length;n++){
        const j=(start+n)%pool.length;
        if(pool[j]===old)continue;
        const [kind]=pool.splice(j,1);
        if(draw(i+1)){
          box.kind=kind;lastForgeDrops.set(box.x,kind);return true;
        }
        pool.splice(j,0,kind);
      }
      return false;
    };
    draw(0);
  }
  if(!practice)deal();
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
  const spinners=[],armLength=3.5;
  for(const x of [28,69,128,285]){
    const pivot=new THREE.Group();
    pivot.position.set(x,4.16,-.38);world.add(pivot);
    orb(pivot,brass,0,0,0,.2,.2,.2);
    for(let j=0;j<9;j++)depthBox(pivot,.28,.11,.16,(j+.5)*armLength/9,0,0,j%2?brass:iron);
    mergeByMaterial(pivot,false,false);
    const ball=new THREE.Group();pivot.add(ball);ball.position.x=armLength;
    orb(ball,dark,0,0,0,.4,.4,.39);
    orb(ball,hpMaterial,0,0,.38,.16,.16,.09);
    const spike=new THREE.ConeGeometry(.14,.34,5);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,tip=new THREE.Mesh(spike,trim);
      tip.position.set(.45*Math.cos(a),.45*Math.sin(a),0);
      tip.rotation.z=a-Math.PI/2;ball.add(tip);
    }
    const signal=depthBox(world,2.95,.075,.22,x,.07,1.4,green);
    spinners.push({x,pivot,signal,phase:0,active:false,warning:false});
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
    .forge-summary strong{display:block;font-size:17px;color:#ffdc88}
    .forge-summary span{font-size:13px}
    .forge-ui button{border:1px solid #c9a476;background:#25263ae8;color:#fff4e5;border-radius:12px;font:inherit}
    .forge-hint{position:absolute;top:max(65px,calc(env(safe-area-inset-top) + 53px));left:14px;right:14px;color:white;font-size:13px;text-shadow:0 1px 3px #102043;background:#14234dbd;padding:7px 10px;border-radius:6px}
    .forge-ui .forge-drive{position:absolute;bottom:max(24px,env(safe-area-inset-bottom));left:12px;width:min(39vw,156px);height:62px;border-radius:34px;padding:0;display:flex;align-items:center;justify-content:space-between;color:#ffce90;box-shadow:inset 0 3px 12px #07091d}
    .forge-drive span{padding:0 9px}
    .forge-drive i{position:absolute;left:calc(50% - 26px);width:52px;height:52px;background:radial-gradient(circle at 40% 32%,#ffe5a9,#b76d3c 74%);border-radius:50%;box-shadow:0 3px 7px #080a18;pointer-events:none}
    .forge-ui .forge-action{position:absolute;bottom:max(24px,env(safe-area-inset-bottom));right:12px;width:min(20vw,78px);height:64px;font-weight:bold;border-radius:28px}
    .forge-ui #forge-fire{right:calc(22px + min(20vw,78px));color:#9affdf;border-color:#72e9be;background:#143c44;font-size:clamp(12px,3.35vw,15px);padding:0 3px}
    #forge-fire:disabled{opacity:.52}
    .forge-result{position:absolute;left:50%;top:48%;transform:translate(-50%,-50%);width:min(88%,330px);padding:22px;background:#21253a;color:#fff0ce;border:1px solid #e5bd84;border-radius:13px;text-align:center}
    .forge-result strong{display:block;font-size:20px;margin-bottom:8px}
    #forge-score{font-size:14px;line-height:1.85;white-space:pre-line}
    #forge-result strong{color:#ffd068}
    .forge-summary span{font-variant-numeric:tabular-nums}
    .forge-ui #forge-fire.ready{background:#ffd981;color:#271a39;border-color:#fff5ce}
    @media(max-height:480px){.forge-hint{margin:0;left:28%;right:23%;top:10px;font-size:12px;padding:5px}}
    @media(max-width:355px){.forge-summary strong{font-size:13px!important}}
    .forge-result button{padding:10px 12px;margin-top:14px}
    #forge-next{background:#ffd291;color:#26213a;margin-left:6px}
  `;
  document.head.append(style);
  const ui=document.createElement('section');
  ui.className='forge-ui';
  ui.innerHTML=`
    <header class="forge-summary"><div><strong>第五关 · 天空机械王国</strong><span id="forge-status"></span></div></header>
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
  const kingdom=createSkyKingdom({world,pixelMap,platform,platforms,state,fall,hurt,resetEffects});
  const area=ui.querySelector('.forge-summary strong');
  let jumpHeld=false,firePressed=false;
  function jumpMultiplier(){return state.wings?2:state.feast?Math.SQRT1_2:1;}
  function syncJump(){
    const next=[...input.values()].includes('jump');
    if(next&&!jumpHeld)state.jumpBuffer=.15;
    // A short tap can start and end between two frames on a phone.
    if(kingdom.buffer([...input.values()].includes('fire')))firePressed=true;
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
  function clearForgeInput(){release(owner);input.clear();syncJump();state.jumpBuffer=0;firePressed=false;kingdom.cancel();}
  addEventListener('blur',clearForgeInput,{signal:listeners.signal});
  document.addEventListener('visibilitychange',clearForgeInput,{signal:listeners.signal});

  function resetEffects(){
    Object.assign(state,{weapon:'flame',swing:0,card:0,form:0,skillWait:0,frost:0,airLift:false,wings:0,feast:0,noticeTime:0});
  }
  resetEffects();
  function placeCheckpoint(){
    if(edition>=104)for(const foe of foes){foe.snap=foe.rest=foe.rush=0;}
    resetEffects();
    clearForgeInput();
    state.powered=false;state.cooldown=0;state.facing=1;
    for(const trap of spinners)trap.phase=0;
    deal(checkpoints[state.checkpoint]);
    for(const shot of shots){shot.life=0;shot.group.visible=false;}
    for(const cache of caches){
      cache.drop.visible=false;
      if(cache.x<checkpoints[state.checkpoint])continue;
      cache.age=-1;cache.rune.visible=true;cache.drop.visible=false;
    }
    state.x=checkpoints[state.checkpoint];state.y=0;state.vy=0;state.large=false;
    state.on=platforms.find(item=>item.y===0&&Math.abs(state.x-item.x)<item.w/2);
    state.shield=1.35;state.land=0;state.grace=0;
    kingdom.reset(state.checkpoint===checkpoints.length-1);
  }
  function retry(){
    Object.assign(state,{checkpoint:practice?checkpoints.length-1:0,elapsed:0,falls:0,stomps:0,done:false});
    for(const foe of foes){foe.x=foe.start;foe.dir=1;foe.rush=0;foe.state='patrol';foe.group.visible=true;}
    for(const item of mushrooms){item.used=false;item.group.visible=true;}
    for(const beacon of beacons)beacon.material=lamp;
    barrier.visible=floorBarrier.visible=true;result.hidden=true;
    kingdom.clear();
    placeCheckpoint();state.shield=0;
  }
  if(practice){
    retry();
    ui.querySelector('#forge-retry').textContent='再战暴君';
    ui.querySelector('#forge-next').textContent='从头闯关';
  }
  ui.querySelector('#forge-retry').addEventListener('click',restartCurrentLevel);
  ui.querySelector('#forge-next').addEventListener('click',()=>{
    if(!state.done||afterStory)return;
    if(practice)enterLevel(5);else completeLevel(5);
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
    kingdom.burst(state.x,state.y+1.5);
    state.notice=pickups[kind][0];state.noticeTime=1.5;
    switch(kind){
      case 'flame': case 'ladle':
        state.powered=true;state.weapon=kind;state.cooldown=0;break;
      case 'poison':
        if(!state.large){fall();state.notice='毒蘑菇 · 返回站台';state.noticeTime=2;return;}
        state.large=false;state.shield=1.5;heroHurtAt=performance.now();cue('impact');return;
      case 'wings':state.wings=14;state.feast=0;break;
      case 'feast':state.feast=7;state.wings=0;break;
      case 'card':{
        const forms=[1,2,3].filter(n=>n!==lastForgeForm);
        state.form=lastForgeForm=forms[Math.floor(Math.random()*forms.length)];
        state.card=20;state.skillWait=0;state.swing=0;state.airLift=false;state.frost=0;
        state.notice=avatars[state.form].sprite.name+' · '+powers[state.form];break;
      }
    }
    cue('crystal');
  }
  function castCard(){
    if(state.skillWait>0)return;
    if(state.form===1){
      const shot=shots.find(s=>!s.life);
      if(!shot)return;
      Object.assign(shot,{life:.84,dir:state.facing,vy:0,pierce:true});
      shot.group.position.set(state.x,state.y+1.02,.6);shot.group.visible=true;
      shot.group.scale.set(2.2,1.2,1.2);shot.group.rotation.y=state.facing<0?Math.PI:0;
      state.skillWait=.8;cue('skill-flame');
    }else if(state.form===2){
      state.frost=2.8;state.shield=Math.max(state.shield,state.frost);
      state.skillWait=5;cue('counter');
    }else if(state.form===3){
      if(state.airLift||state.y< -1.2)return;
      state.on=null;state.grace=state.jumpBuffer=0;
      state.airLift=true;state.vy=10.2;state.skillWait=1.35;
      cue('sky-spring');
    }
    kingdom.burst(state.x,state.y+1);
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
    if(firing&&state.card)castCard();
    attacks(dt,firing&&!state.card);
    if(!state.card&&state.powered&&state.weapon==='flame'&&firing&&!state.cooldown){
      const shot=shots.find(s=>!s.life);
      if(shot){
        shot.pierce=false;shot.group.scale.setScalar(.66);
        shot.life=1.28;shot.dir=state.facing;shot.vy=-2;
        shot.group.position.set(state.x+.45*shot.dir,state.y+1.15,.65);
        shot.group.visible=true;shot.group.rotation.y=shot.dir>0?0:Math.PI;
        state.cooldown=.36;cue('depth-gear');
      }
    }
    for(const shot of shots){
      if(!shot.life)continue;
      const p=shot.group.position,oldY=p.y;
      p.x+=shot.dir*(shot.pierce?16:11)*dt;
      if(!shot.pierce){shot.vy-=21*dt;p.y+=shot.vy*dt;}
      shot.life=Math.max(0,shot.life-dt);
      if(!shot.pierce)for(const floor of platforms){
        if(!floor.broken&&Math.abs(floor.x-p.x)<=floor.w/2&&oldY>=floor.y+.26&&p.y<=floor.y+.26){
          p.y=floor.y+.26;shot.vy=4;
        }
      }
      const target=Math.abs(p.x-109)<.64&&p.y<1.45?floorBarrier:
        Math.abs(p.x-56)<.65&&Math.abs(p.y-2.83)<1?barrier:null;
      if(target?.visible){
        if(shot.pierce)breakBarrier(target);
        else shot.life=0;
      }
      for(const foe of foes){
        if(!shot.life||foe.state==='gone'||Math.abs(foe.x-p.x)>.85||p.y<0||p.y>1.45)continue;
        foe.state='gone';if(!shot.pierce)shot.life=0;cue('impact');
      }
      shot.group.visible=shot.life>0;
    }
  }
  function viewWidth(){return 2*Math.max(11,Math.min(17,innerWidth/innerHeight*9.2));}
  function tick(dt){
    if(state.done)return;
    state.elapsed+=dt;
    for(const key of ['card','skillWait','frost','wings','feast','noticeTime'])state[key]=Math.max(0,state[key]-dt);
    if(!state.card)state.form=0;
    if(state.on)state.airLift=false;
    // Park overhead, flash an amber lane, sweep once, then wait in green.
    for(const trap of spinners){
      const near=Math.abs(state.x-trap.x)<5.3;
      if(!near)trap.phase=0;
      else if(!state.frost)trap.phase=(trap.phase+dt)%4.6;
      const t=trap.phase;
      trap.warning=near&&t<1.05;
      trap.active=near&&t>=1.05&&t<2.05&&!state.frost;
      const angle=-Math.PI/2+1.46*(1-2*THREE.MathUtils.clamp((t-1.05),0,1));
      trap.pivot.rotation.z=angle;
      trap.signal.material=trap.active?hpMaterial:trap.warning&&!state.frost?lamp:green;
      const dx=state.x-trap.x-armLength*Math.cos(angle);
      const dy=trap.pivot.position.y+armLength*Math.sin(angle)-state.y;
      if(trap.active&&!state.shield&&Math.abs(dx)<.59&&dy>-.27&&dy<1.8){
        // A graze cannot kill or push the player into a gap.
        if(state.powered)state.powered=false;
        else state.large=false;
        state.shield=1.65;state.notice='擦伤 · 短暂无敌，趁现在通过';state.noticeTime=1.3;
        heroHurtAt=performance.now();cue('impact');kingdom.burst(state.x,state.y+.7);
      }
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
    kingdom.updateDecks(dt);
    const step=[...input.values()];
    const direction=Number(step.includes(1))-Number(step.includes(-1));
    if(direction)state.facing=direction;
    const beforeX=state.x;
    kingdom.move(dt,direction*pace*(state.feast ? .5:1));
    if(barrier.visible&&state.y>1.66&&state.y<3.64&&Math.abs(state.x-56)<.69&&Math.abs(state.x-56)<Math.abs(beforeX-56)){
      if(state.large)breakBarrier(barrier);
      else state.x=beforeX;
    }
    if(floorBarrier.visible&&state.y<1.25&&Math.abs(state.x-floorBarrier.position.x)<.70&&
       Math.abs(state.x-floorBarrier.position.x)<Math.abs(beforeX-floorBarrier.position.x)){
      if(state.large)breakBarrier(floorBarrier);
      else state.x=beforeX;
    }
    if(state.on&&Math.abs(state.x-state.on.x)>state.on.w/2+.22){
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

    const firing=firePressed||step.includes('fire');
    firePressed=false;
    if(updateSparks(dt,!kingdom.canParry()&&firing,direction))return;
    const pixel=viewWidth()/innerWidth;
    for(const foe of foes){
      if(foe.state==='gone')continue;
      if(foe.state==='patrol'&&!state.frost){
        // At close range face either approach, plant both feet, then lunge
        // on the same collision path. Stomps still take priority over contact.
        if(edition>=104){
          foe.rest=Math.max(0,foe.rest-dt);
          if(!foe.rest&&!foe.rush&&Math.abs(state.x-foe.x)<2.1&&state.y<1.26){
            foe.dir=Math.sign(state.x-foe.x)||foe.dir;foe.snap=.52;foe.rest=2;
            cue('sky-alarm');kingdom.burst(foe.x,1.28);
          }
          if(foe.snap>0){
            foe.snap=Math.max(0,foe.snap-dt);
            if(!foe.snap)foe.rush=.33;
          }
        }
        // Telegraph a short sprint by crouching. Never chase beyond the patrol ledge.
        const ahead=(state.x-foe.x)*foe.dir;
        if(!foe.snap&&foe.rush===0&&ahead>2.1&&ahead<5.4&&state.y<1.45){
          foe.rush=1.06;kingdom.burst(foe.x,1.32);
        }
        foe.rush=Math.max(0,foe.rush-dt);
        const speed=foe.snap||foe.rush>.48?0:foe.rush>0?3.35:.74;
        foe.x+=foe.dir*speed*dt;
        if(foe.x<foe.lo||foe.x>foe.hi){
          foe.x=THREE.MathUtils.clamp(foe.x,foe.lo,foe.hi);foe.dir*=-1;foe.rush=0;
        }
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
      const landing=platforms.filter(item=>!item.broken&&Math.abs(state.x-item.x)<=item.w/2+.22&&
        beforeY>=item.y-.045&&state.y<=item.y).sort((a,b)=>b.y-a.y)[0];
      if(landing){state.y=landing.y;state.on=landing;state.vy=0;state.land=.24;}
    }
    for(const item of mushrooms){
      if(!item.used&&Math.abs(state.x-item.x)<.92&&Math.abs(state.y-item.y)<.80){
        item.used=true;item.group.visible=false;state.large=true;
        kingdom.burst(state.x,state.y+1.6);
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
    kingdom.step(dt,beforeY,firing);
    if(kingdom.boss.mode==='won'){
      state.done=true;
      if(!practice){journey.complete(5);expedition.finish();}
      clearForgeInput();
      const count=kingdom.count();
      const stars=1+Number(count===3)+Number(state.elapsed<=300);
      result.querySelector('strong').textContent='★'.repeat(stars)+'☆'.repeat(3-stars)+'  王座已解放';
      score.textContent=`金星币 ${count}/3 · 收集 ${Math.round(count*100/3)}%\n${Math.floor(state.elapsed)} 秒 · 踩踏 ${state.stomps} 次 · 重试 ${state.falls} 次\n集齐星币、五分钟内通过各加一星`;
      if(practice){
        result.querySelector('strong').textContent='蒸汽暴君 · 练习获胜';
        score.textContent=Math.floor(state.elapsed)+' 秒 · 重试 '+state.falls+' 次\n练习不计入主线进度';
      }
      const quality=(practice?53:240)-state.elapsed-12*state.falls-8*(3-kingdom.boss.hp);
      score.textContent+='\n战评 '+(quality>=8?'S+':quality>=0?'S':quality>=-25?'A':quality>=-65?'B':'C');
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
    for(const avatar of avatars)avatar.draw(state,direction);
    for(const item of mushrooms)if(!item.used)item.group.rotation.y=state.elapsed*1.7;
    for(const foe of foes){
      if(foe.group.visible&&foe.state==='gone')kingdom.burst(foe.x,.8);
      foe.group.visible=foe.state!=='gone';
      const walking=foe.state==='patrol';
      foe.group.position.set(foe.x,0,0);
      foe.feet.visible=walking;
      foe.shell.position.y=walking ? .89+.055*Math.sin(foe.x*8):.43;
      foe.shell.scale.setScalar(walking?1:.62);
      foe.shell.rotation.z=walking ? .09*Math.sin(foe.x*5):foe.state==='rolling'?-foe.dir*foe.x*2:0;
      if(walking&&(foe.snap||foe.rush>.48)){
        foe.shell.scale.set(1.12,.78,1);
        foe.shell.rotation.z=foe.dir*.28;
      }
      foe.feet.rotation.z=.18*Math.sin(foe.x*8);
    }
    const target=kingdom.cameraTarget();
    cameraX=Math.abs(target-cameraX)>18?target:THREE.MathUtils.lerp(cameraX,target,1-Math.exp(-dt*5.5));
    const reveal=edition>=99&&!reduceHeroEffects.matches?Math.sin(Math.PI*kingdom.boss.intro/1.6):0;
    const halfWidth=viewWidth()/2*(1+.13*reveal);
    const halfHeight=halfWidth*innerHeight/innerWidth;
    kingdom.draw(dt,cameraX,halfWidth,halfHeight);
    sideCamera.left=-halfWidth;sideCamera.right=halfWidth;
    sideCamera.top=halfHeight;sideCamera.bottom=-halfHeight;sideCamera.updateProjectionMatrix();
    sideCamera.position.set(cameraX,7.2,21);
    sideCamera.lookAt(cameraX,3.1,0);
    const heading=kingdom.title();
    if(area.textContent!==heading)area.textContent=heading;
    const display=`${Math.floor(state.elapsed)} 秒 · ${practice?'练习':'★ '+kingdom.count()+'/3'} · ${kingdom.boss.active?'♥'.repeat(kingdom.boss.hp):'站台 '+(state.checkpoint+1)+'/'+checkpoints.length}`;
    if(label.textContent!==display)label.textContent=display;
    const parry=kingdom.canParry();
    const form=state.card&&state.form;
    const action=parry?'反弹':form?(state.skillWait>0?Math.ceil(state.skillWait)+' 秒':powers[form]):state.powered?pickups[state.weapon][0]:'未充能';
    const enabled=Boolean(parry||form||state.powered);
    if(fire.disabled===enabled)fire.disabled=!enabled;
    fire.classList.toggle('ready',kingdom.ready());
    if(fire.textContent!==action)fire.textContent=action;
    const message=kingdom.hint()||(state.noticeTime?state.notice:
      state.feast?'大鸡腿 · 移速和跳高减半 '+Math.ceil(state.feast)+' 秒':
      state.wings?'翅膀 · 跳高四倍 '+Math.ceil(state.wings)+' 秒':
      form?avatars[form].sprite.name+' · '+powers[form]+' · '+Math.ceil(state.card)+' 秒':
      caches.some(c=>c.age<0&&Math.abs(state.x-c.x)<5)?'顶箱抽道具 · 留意红色危险道具':
      spinners.some(t=>t.x>state.x&&t.x-state.x<7)?'黄灯预警 · 红灯单次扫过，绿灯安全通过':
      (state.x>=156&&state.x<172)||(state.x>=234&&state.x<250)?'峡谷连跳 · 看准青色台面，落稳再跳':
      state.powered?'按住'+action+'或 F 攻击 · 受击会失去武器':
      state.x<26?'左右拖动摇杆 · 长按跳跃或空格，从上方踩机械兽':
      state.x<77?'长按跳得更高 · 巨型能撞碎高架裂纹门，也能沿地面前进':
      '踩停甲轮兽，靠近踢出齿轮可破门 · 蒸汽冒起前看黄色预警');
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
    // The original rig stays in the 3D scene throughout the bridge.
    hero.visible=true;
    hero.scale.setScalar(1);
    const resources=new Set([...Object.values(icons),...kingdom.resources]);
    world.traverse(object=>{
      if(object.isMesh)resources.add(object.geometry);
      if(object.material)resources.add(object.material);
    });
    for(const asset of resources)if(asset.map)resources.add(asset.map);
    for(const asset of resources)asset.dispose();
  }
  return {practice,state,kingdom,giant,avatars,platforms,foes,mushrooms,caches,spinners,shots,floorBarrier,input,syncJump,tick,retry,frame,dispose,clearForgeInput};
}

// Star clock hall. All distances are local to the room, including the sweep.
const clockTrials=[
  {z:0,limit:4,pads:[[-4.6,1.6],[4.6,-1.6]],hint:'踩青环启动星钟，再赶到金环。'},
  {z:-17,limit:3.5,pads:[[4.6,1],[-4.6,-1]],hint:'踩青环后，跳过断口去金环。'},
  {z:-34,limit:5,pads:[[-4.6,2],[0,-3],[4.6,2]],hint:'青 → 紫 → 金，跳过红色扫光！'}
];
const clockExit=-91;
function enterClockHall(){
  const r=deepRoom=buildDepthRoom(9);
  const {decor,group,light,trim}=r;
  r.surfaces=[];r.clocks=[];r.done=0;r.time=0;r.elapsed=0;r.step=0;
  r.checkpoint={x:0,y:0,z:4};
  hero.position.set(0,0,r.z+4);
  let seed=91;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const {slate,tile,glow}=cavernMaps(r,random);
  const ink=color=>depthMaterial(r,new THREE.MeshBasicMaterial({color}));
  const brass=depthMaterial(r,new THREE.MeshStandardMaterial({color:0xffcc75,metalness:.34,roughness:.38,emissive:0x43240a}));
  const blue=ink(0x54fff8),purple=ink(0xe290ff),red=ink(0xff335a),mint=ink(0x80ffb4);
  const stone=depthMaterial(r,new THREE.MeshStandardMaterial({map:slate,color:0x859ed6,roughness:.71}));
  const face=depthMaterial(r,new THREE.MeshStandardMaterial({map:tile,color:0xb1c9ff}));
  const mesh=(parent,geometry,mat,x,y,z)=>{
    const m=new THREE.Mesh(geometry,mat);parent.add(m);m.position.set(x,y,z);return m;
  };
  const ring=(parent,x,y,z,rad,mat,width=.045)=>{
    const m=mesh(parent,new THREE.TorusGeometry(rad,width,5,56),mat,x,y,z);
    m.rotation.x=Math.PI/2;return m;
  };
  const ornament=mesh.bind(null,decor);
  const dust=[];
  for(let i=0;i<1100;i++)dust.push(random()*48-24,random()*17-12,9-random()*63);
  group.add(new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(dust,3)),
    depthMaterial(r,new THREE.PointsMaterial({color:0xa4dfff,size:.056}))));
  group.add(new THREE.HemisphereLight(0xdbeaff,0x9965bd,.89));
  for(let i=0;i<clockTrials.length;i++){
    const {z,pads}=clockTrials[i];
    const stageLight=new THREE.PointLight(0x7cdfff,35,14,2);
    stageLight.position.set(0,5,z);group.add(stageLight);
    const clock={pads:[],gears:[]};r.clocks.push(clock);
    if(i===1){
      for(const side of [-1,1])addDepthSurface(r,side*4.15,z,5.7,11,0,stone);
    }else addDepthSurface(r,0,z,14,11,0,stone);
    // Inlaid dial and suspended toothed wheels.
    for(const side of [-1,1]){
      const x=side*9.6;
      const wheel=new THREE.Group();group.add(wheel);clock.gears.push(wheel);
      wheel.position.set(x,-1.1,z);wheel.rotation.z=side*.34;
      ring(wheel,0,0,0,2.6,brass,.19);ring(wheel,0,0,0,1.95,blue);
      for(let j=0;j<24;j++){
        const a=j*Math.PI/12;
        depthBox(wheel,.36,.38,.58,Math.sin(a)*2.85,0,Math.cos(a)*2.85,trim).rotation.y=a;
        if(j%4===0)depthBox(wheel,.19,.22,2.6,Math.sin(a)*1.3,0,Math.cos(a)*1.3,brass).rotation.y=a;
      }
      mergeByMaterial(wheel,false,false);
      for(const dz of [-5,5]){
        const x=side*7.7;
        ornament(new THREE.CylinderGeometry(.48,.82,12,8),stone,x,-4,z+dz);
        for(const y of [1.9,1.5,-.6])ornament(new THREE.CylinderGeometry(.66,.66,.16,8),brass,x,y,z+dz);
        ornament(new THREE.OctahedronGeometry(.56),blue,x,2.76,z+dz).scale.y=1.6;
      }
    }
    if(i!==1){
      for(const radius of [4.6,4.9])ring(decor,0,.015,z,radius,brass,.03);
      for(let j=0;j<60;j++){
        const a=j*Math.PI/30;
        depthBox(decor,.068,.032,j%5?.23:.68,4.35*Math.sin(a),.02,z+4.35*Math.cos(a),j%5?trim:light).rotation.y=a;
      }
    }
    for(const [n,[x,dz]] of pads.entries()){
      const mat=n===0?blue:n===pads.length-1?light:purple;
      const padZ=z+dz;
      depthBox(decor,2.5,.055,2.5,x,.028,padZ,face).rotation.y=Math.PI/4;
      const circle=ring(group,x,.12,padZ,1.16,mat,.083);
      const gem=mesh(group,new THREE.OctahedronGeometry(.35),mat,x,1,padZ);
      const halo=new THREE.Sprite(depthMaterial(r,new THREE.SpriteMaterial({map:glow,color:mat.color,depthWrite:false,blending:THREE.AdditiveBlending})));
      halo.scale.setScalar(2.6);gem.add(halo);
      clock.pads.push({x,z:padZ,circle,gem,mat});
    }
    const x=i===0?4.6:i===1?-4.6:0;
    const deck=new THREE.Group();group.add(deck);
    const d=i===2?7:6,mid=z-5.5-d/2;
    platformSurface(deck,3.8,d,x,mid,0,stone,light);
    for(let j=0;j<3;j++)for(const side of [-1,1])
      depthBox(deck,.68,.025,.12,x+side*.25,.03,mid+2-j*2,light).rotation.y=-side*.62;
    mergeByMaterial(deck,false,false);deck.visible=false;
    const surface={x,z:mid,w:3.8,d,y:0,enabled:false};
    r.surfaces.push(surface);
    Object.assign(clock,{deck,surface,rise:0});
  }
  r.hand=new THREE.Group();
  group.add(r.hand);
  depthBox(r.hand,.13,.05,3.8,0,.09,-1.9,light);
  mesh(r.hand,new THREE.OctahedronGeometry(.23),light,0,.13,-3.8);
  r.mint=mint;
  r.beam=depthBox(group,.33,.27,11,0,.28,-34,red);
  r.beam.visible=false;
  depthBox(r.beam,.08,.065,11,0,.15,0,light);
  r.astrolabe=buildAstrolabe(r,stone,face);
  r.gate=depthGate(r,clockExit);
  for(const rad of [2.65,3.1])ring(decor,0,2.1,clockExit-.35,rad,light).rotation.x=0;
  mergeByMaterial(decor,false,false);
  toast('第九关 · 星钟回廊');
  updateClockHall(0);
}
function moveClockHall(dx,dz){
  const r=deepRoom,p=hero.position;
  if(r.fall)return 0;
  if(grounded&&r.astrolabe.lifting(p.x+dx,p.z-r.z,p.z+dz-r.z))return 0;
  if(p.z+dz-r.z<clockExit+.85&&(!r.open||Math.abs(p.x+dx)>1.18))return 0;
  p.x+=dx;p.z+=dz;return 1;
}
function updateClockHall(dt){
  const r=deepRoom,p=hero.position;
  r.elapsed+=dt;
  const falling=updateDepthFall(dt);
  const z=p.z-r.z;
  const trial=clockTrials[r.done],clock=r.clocks[r.done];
  if(trial){
    if(!falling&&grounded&&Math.abs(z-trial.z)<5.45&&r.checkpoint.z>trial.z+5)
      r.checkpoint={x:trial.pads[0][0],y:0,z:trial.z+4};
    const target=clock.pads[r.step];
    const contact=!falling&&grounded&&Math.hypot(p.x-target.x,z-target.z)<1.16;
    if(r.step)r.time-=dt;
    const sweep=r.done===2&&r.step>0;
    const x=7-(trial.limit-r.time)*5;
    const caught=sweep&&Math.abs(p.x-x)<.46&&Math.abs(z-trial.z)<=5.5&&p.y<shockwaveHeight;
    if(r.step&&(falling||caught||r.time<=0)){
      r.step=r.time=0;
      if(!falling){cue('depth-fall');toast(caught?'扫光打断了共鸣，回青环再试':'钟声消散，回青环重试');}
    }else if(contact){
      if(!r.step)r.time=trial.limit;
      r.step++;
      cue('depth-chime');
      if(r.step===clock.pads.length){
        r.done++;r.step=r.time=0;
        clock.deck.visible=true;
        r.checkpoint={x:target.x,y:0,z:target.z};
        toast(r.done===3?'三钟齐鸣 · 穿过星门':'星桥升起 · 沿箭头前进');
        if(r.done===3)cue('door');
      }
    }
    r.beam.visible=Boolean(sweep&&r.step&&x>=-7);
    r.beam.position.x=x;
  }
  for(const [i,c] of r.clocks.entries()){
    for(const [j,wheel] of c.gears.entries())wheel.rotation.y+=(j?1:-1)*dt*(i===r.done&&r.step ? .62 : .12);
    for(const [j,pad] of c.pads.entries()){
      pad.circle.material=i<r.done||i===r.done&&j<r.step?r.mint:pad.mat;
      pad.gem.visible=i===r.done&&j===r.step;
      if(pad.gem.visible){
        pad.gem.rotation.y=r.elapsed*2;
        pad.gem.position.y=1.25+.22*Math.sin(r.elapsed*4);
      }
    }
    if(i<r.done&&!c.surface.enabled){
      c.rise=Math.min(1,c.rise+dt*1.65);
      c.deck.position.y=-4*(1-c.rise)**3;
      c.surface.enabled=c.rise===1;
    }
  }
  r.hand.visible=r.step>0&&r.done!==1;
  if(r.hand.visible){
    r.hand.position.z=trial.z;
    r.hand.rotation.y=-2*Math.PI*(1-r.time/trial.limit);
  }
  if(r.done===3){r.astrolabe.update(dt,falling);return;}
  const status='第 9 / 10 关 · 星钟 '+r.done+' / 3'+(r.step?' · '+r.time.toFixed(1)+' 秒':'');
  if(progress.textContent!==status)progress.textContent=status;
  const hint=r.checkpoint.z>trial.z+5?'沿星桥前进，寻找下一座青环。':
    !r.step?trial.hint:r.done===2&&r.step===1?'先去紫环，起跳越过红光！':'赶到金环，让星钟鸣响！';
  if(tip.textContent!==hint)tip.textContent=hint;
}

// The final chamber reuses the three combat skills and the original rescue chapter.
const sanctumLamps=[[0,6.5],[-7,-2],[7,-2]];
const homeRoute=[[-5,5],[6,3],[0,-10.8]];
function enterSanctum(){
  const r=deepRoom=buildDepthRoom(10);
  const {decor,group,light}=r;
  Object.assign(r,{lit:0,time:0,cycle:0,passed:false,window:0,escort:false,way:0,drop:0});
  let seed=103;
  const random=()=>(seed=seed*16807%2147483647)/2147483647;
  const {tile,slate,glow}=cavernMaps(r,random);
  const ink=color=>depthMaterial(r,new THREE.MeshBasicMaterial({color}));
  const solid=(color,map=null)=>depthMaterial(r,new THREE.MeshStandardMaterial({color,map,roughness:.64}));
  const stone=solid(0x91addc,slate),brass=solid(0xffb860),paving=solid(0x919cca,tile);
  const violet=ink(0xc68bff),cyan=ink(0x5df8ff),red=ink(0xff4567),amber=ink(0xffdf76);
  r.amber=amber;
  function piece(parent,geo,material,x,y,z){
    const obj=new THREE.Mesh(geo,material);parent.add(obj);obj.position.set(x,y,z);return obj;
  }
  function ring(parent,x,y,z,radius,material,width=.05){
    const obj=piece(parent,new THREE.TorusGeometry(radius,width,6,72),material,x,y,z);
    obj.rotation.x=Math.PI/2;
    return obj;
  }
  function halo(parent,color,size){
    const sprite=new THREE.Sprite(depthMaterial(r,new THREE.SpriteMaterial({
      map:glow,color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
    })));
    sprite.scale.setScalar(size);parent.add(sprite);
  }
  group.add(new THREE.HemisphereLight(0xfff4d5,0x9283de,1.15));
  const sun=new THREE.DirectionalLight(0xffeddb,1.35);
  sun.position.set(-5,10,6);group.add(sun);
  piece(decor,new THREE.CylinderGeometry(13,12,1.6,80),stone,0,-.8,0);
  for(const radius of [2.1,4.3,10.4,12.3,12.85])ring(decor,0,.02,0,radius,brass);
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16,s=Math.sin(a),c=Math.cos(a);
    depthBox(decor,.14,.056,i%4?.7:1.45,s*11.4,.015,c*11.4,i%4?brass:light).rotation.y=a;
    if(i%2||i===16)continue;
    const x=s*13.6,z=c*13.6,h=c>0?1.3:4+(i%4?0:2);
    piece(decor,new THREE.CylinderGeometry(.46,.85,h+4,8),stone,x,(h-4)/2,z);
    for(const dy of [0,-.36])piece(decor,new THREE.CylinderGeometry(.64,.64,.16,8),brass,x,h+dy,z);
    piece(decor,new THREE.OctahedronGeometry(.4),light,x,h+.65,z).scale.y=1.6;
  }
  for(const size of [2.35,2.7,3.35])ring(decor,0,2.3,-12.5,size,brass,.11).rotation.x=0;
  r.portal=ring(group,0,2.3,-12.35,2.2,amber,.14);
  r.portal.rotation.x=0;
  r.portal.visible=false;
  r.lamps=sanctumLamps.map(([x,z],i)=>{
    const mat=[violet,cyan,amber][i];
    depthBox(decor,2.35,.055,2.35,x,.03,z,paving).rotation.y=Math.PI/4;
    const band=ring(group,x,.12,z,2,mat,.085);
    const gem=piece(group,new THREE.OctahedronGeometry(.53),mat,x,1.4,z);
    gem.scale.y=1.5;halo(gem,mat.color,3);
    const ray=depthBox(group,.12,.08,Math.hypot(x,z),x/2,.11,z/2,amber);
    ray.rotation.y=Math.atan2(x,z);ray.visible=false;
    return {x,z,mat,gem,band,ray};
  });
  r.cage=new THREE.Group();group.add(r.cage);
  for(const y of [.18,2.8])ring(r.cage,0,y,0,1.65,violet,.09);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    depthBox(r.cage,.075,2.6,.075,1.65*Math.sin(a),1.5,1.65*Math.cos(a),violet);
  }
  mergeByMaterial(r.cage,false,false);
  createYifeng(r);
  r.wave=ring(group,0,.23,0,1,red,.04);
  r.wave.visible=false;
  r.warning=ring(group,0,.09,0,2.35,red,.1);
  r.shard=piece(group,new THREE.OctahedronGeometry(.62),red,0,0,0);
  r.warning.visible=r.shard.visible=false;
  r.beacon=ring(group,0,.14,0,1.65,amber,.08);
  r.guide=new THREE.Group();group.add(r.guide);
  for(const side of [-1,1])depthBox(r.guide,.21,.09,.85,side*.25,0,0,amber).rotation.y=side*.76;
  const dust=[];
  for(let i=0;i<780;i++)dust.push(random()*42-21,random()*15-3,random()*42-21);
  r.dust=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(dust,3)),
    depthMaterial(r,new THREE.PointsMaterial({color:0xffebbd,size:.054})));
  group.add(r.dust);
  r.duet=buildHomeward(r);
  mergeByMaterial(decor,false,false);
  hero.position.set(0,0,r.z+11);
  skills.style.display='';aimMarker.visible=true;
  toast('最终关 · 归途圣殿');
  updateSanctum(0,performance.now());
}
function moveSanctum(dx,dz){
  const p=hero.position,r=deepRoom;
  const x=p.x+dx,z=p.z-r.z+dz,d=Math.hypot(x,z);
  if(!d&&r.lit<3)return 0;
  const scale=THREE.MathUtils.clamp(d,r.lit<3?2.38:0,12.4)/(d||1);
  p.x=x*scale;p.z=r.z+z*scale;return 1;
}
function lightSanctumLamp(r,now){
  const lamp=r.lamps[r.lit++];
  lamp.band.material=lamp.gem.material=r.amber;
  lamp.ray.visible=true;
  combatContact(['flame','ward','slam'][r.lit-1],lamp.x,r.z+lamp.z,now);
  r.wave.visible=false;
  r.cycle=r.window=0;r.passed=false;
  cue('depth-chime');
  if(r.lit===3){r.cage.visible=false;cue('door');toast('封印解开了！去接驿风');}
}
function useSanctumSkill(type,now){
  const r=deepRoom,p=hero.position;
  if(type==='shield'){wardEffect(now);return;}
  if(type==='flame'){
    flameEffect(now);
    if(r.lit!==0)return;
    const dx=-p.x,dz=sanctumLamps[0][1]-(p.z-r.z);
    const x=-Math.sin(hero.rotation.y),z=-Math.cos(hero.rotation.y);
    if(Math.hypot(dx,dz)<1.4||dx*x+dz*z>0&&Math.hypot(dx,dz)<=nestCombat.flameRange&&Math.abs(dx*z-dz*x)<1.35)
      lightSanctumLamp(r,now);
    else toast('对准紫灯再施放暗焰');
    return;
  }
  slamEffect(now);
  if(r.duet.phase){r.duet.slam(now);return;}
  if(r.lit===2){
    const lamp=r.lamps[2];
    if(r.window>0&&Math.hypot(p.x-lamp.x,p.z-r.z-lamp.z)<nestCombat.slamRange)lightSanctumLamp(r,now);
    else toast('到金灯旁，等光波经过再震地');
  }
}
function sanctumImpact(r,now){
  if(now<shieldUntil&&wardCharges>0){
    if(--wardCharges===0)shieldUntil=0;
    combatContact('ward',hero.position.x,hero.position.z,now);
    return true;
  }
  damageHero(now);cue('impact');
  if(!heroHp)failLevel(10);
  return false;
}
function updateSanctum(dt,now){
  const r=deepRoom,p=hero.position,x=p.x,z=p.z-r.z,d=Math.hypot(x,z);
  r.time+=dt;
  r.dust.rotation.y=r.time*.022;
  r.cage.rotation.y=r.time*.22;
  for(const [i,lamp] of r.lamps.entries()){
    lamp.gem.rotation.y=r.time*1.5;
    lamp.gem.position.y=1.48+.2*Math.sin(r.time*3+i);
    lamp.gem.visible=!r.escort&&i<=r.lit;
    if(i===2)lamp.gem.scale.y=r.window>0?2.4:1.5;
    lamp.band.scale.setScalar(r.escort ? .48 : i===r.lit?1+.05*Math.sin(r.time*5):1);
  }
  if(r.lit===1||r.lit===2){
    r.cycle+=dt;r.window=Math.max(0,r.window-dt);
    const radius=(r.cycle-1.85)*4.3;
    r.wave.visible=radius>=1.65&&radius<13;
    r.wave.scale.setScalar(Math.max(.01,radius));
    if(r.wave.visible&&!r.passed&&radius>=d-.3){
      r.passed=true;
      const blocked=p.y<shockwaveHeight&&sanctumImpact(r,now);
      if(finished)return;
      const lamp=r.lamps[r.lit],distance=Math.hypot(x-lamp.x,z-lamp.z);
      if(r.lit===1&&blocked&&distance<=2)lightSanctumLamp(r,now);
      else if(r.lit===2&&distance<nestCombat.slamRange&&(blocked||p.y>=shockwaveHeight)){
        r.window=2.45;cue('counter');
      }
    }
    if(r.cycle>=5.8){r.cycle=0;r.passed=false;}
  }
  if(r.lit===3&&!r.escort&&d<2.3&&grounded){
    r.escort=true;r.duet.sync();cue('crystal');toast('和驿风一起走进金环，避开落晶！');
  }
  if(!r.escort){
    r.kid.rotation.y=Math.atan2(x,z);
    r.poseKid(0,r.lit===3);
  }
  if(r.duet.phase){r.duet.update(dt,now);return;}
  if(r.escort){
    const k=r.kid.position,dx=x-k.x,dz=z-k.z,dist=Math.hypot(dx,dz);
    r.poseKid(dist>1.25?1:0);
    if(dist>1.25){
      const step=Math.min(dist-1.25,dt*5.6)/dist;
      k.x+=dx*step;k.z+=dz*step;k.y=.12*Math.abs(Math.sin(r.time*9));
      r.kid.rotation.y=Math.atan2(dx,dz);
    }else k.y=0;
    if(r.drop<=0){
      r.warning.position.set(x,.11,z);r.drop=1.7;cue('warn-shards');
    }
    r.drop-=dt;
    r.warning.visible=r.shard.visible=true;
    r.shard.position.set(r.warning.position.x,.4+7*Math.min(1,r.drop/.65),r.warning.position.z);
    r.shard.scale.y=2;
    if(r.drop<=0){
      r.warning.visible=r.shard.visible=false;
      if(Math.hypot(x-r.warning.position.x,z-r.warning.position.z)<=2.35)sanctumImpact(r,now);
      if(finished)return;
    }
    const [tx,tz]=homeRoute[r.way];
    if(grounded&&Math.hypot(x-tx,z-tz)<1.65&&Math.hypot(k.x-tx,k.z-tz)<2.95){
      if(r.way<2){r.duet.begin();return;}
      r.way++;cue('depth-chime');
      tip.textContent='驿风和夜巨人一起回家了。';
      progress.textContent='第 10 / 10 关 · 归途 '+r.way+' / '+homeRoute.length;
      completeLevel(10);return;
    }
  }
  const [tx,tz]=r.escort?homeRoute[r.way]:sanctumLamps[r.lit]??[0,0];
  r.beacon.visible=r.lit===3;
  r.beacon.position.set(tx,.14,tz);
  const a=Math.atan2(tx-x,tz-z);
  r.guide.visible=Math.hypot(tx-x,tz-z)>2.4;
  r.guide.position.set(x+Math.sin(a)*2.35,.2,z+Math.cos(a)*2.35);
  r.guide.rotation.y=a+Math.PI;
  const hint=r.escort?'沿金环护送驿风，离开红色落晶圈！':[
    '面向紫灯，施放暗焰冲击。',
    '站进青环，开启石甲挡住红波。',
    r.window?'金灯已松动，靠近震地！':'到金灯旁跳过红波，落地后震地。',
    '三灯齐明！回到中央接驿风。'
  ][r.lit];
  const label='第 10 / 10 关 · '+(r.escort?'归途 '+r.way+' / 3':'星灯 '+r.lit+' / 3')+
    (r.window?' · '+r.window.toFixed(1)+' 秒':'');
  if(tip.textContent!==hint)tip.textContent=hint;
  if(progress.textContent!==label)progress.textContent=label;
}
