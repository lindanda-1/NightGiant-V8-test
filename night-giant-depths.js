// Yifeng's rig is part of the sanctum. Only the head, limbs and scarf move.
// Colours are baked into each rigid section to keep it to one draw call per joint.
function createYifeng(room){
  const kid=new THREE.Group();
  kid.name='驿风';
  room.group.add(kid);
  const paint=depthMaterial(room,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.76}));
  const parts=[];
  function joint(x,y,z){
    const o=new THREE.Group();
    kid.add(o);parts.push(o);
    o.position.set(x,y,z);
    return o;
  }
  function shape(parent,geo,color,x,y,z){
    const tint=new THREE.Color(color);
    const colors=new Float32Array(geo.attributes.position.count*3);
    for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i);
    geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
    const m=new THREE.Mesh(geo,paint);
    m.position.set(x,y,z);parent.add(m);
    return m;
  }
  function oval(o,c,x,y,z,w,h,d){
    const m=shape(o,new THREE.SphereGeometry(1,16,12),c,x,y,z);
    m.scale.set(w,h,d);return m;
  }
  function trim(o,c,r,pts,loop=false){
    const path=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),loop);
    shape(o,new THREE.TubeGeometry(path,loop?40:Math.max(6,pts.length*3),r,6,loop),c,0,0,0);
  }
  const face=joint(0,1.67,0),body=joint(0,.82,0),tail=joint(0,1.12,.315);
  const warm=0xffb083,skin=0xffc190,ink=0x111326,hair=0x191929,navy=0x172549;
  const red=0xe81c37,gold=0xffc649,lace=0xffecd2;
  oval(face,skin,0,0,0,.555,.569,.498);
  oval(face,hair,0,.103,-.113,.594,.583,.524);
  oval(face,hair,0,.354,-.023,.571,.344,.49);
  // Short brushed-up locks around the hairline and crown.
  for(let i=0;i<34;i++){
    const a=i*2.4,r=.13+.3*Math.sqrt(i/34),x=r*Math.sin(a),z=r*Math.cos(a);
    const lock=oval(face,[0x232338,0x191d31,0x242439][i%3],x,.58-.23*r, z-.061,.074,.178+.056*Math.sin(i*4),.085);
    lock.rotation.set(-.26,0,.66-x);
  }
  const arms=[],legs=[];
  for(const side of [-1,1]){
    const s=side;
    oval(face,warm,s*.537,-.073,-.01,.1,.152,.095);
    oval(face,0xe2886e,s*.573,-.084,.063,.041,.075,.024);
    oval(face,hair,s*.51,.14,-.009,.064,.207,.187);
    oval(face,0xf58f77,s*.305,-.158,.385,.083,.032,.017).rotation.y=s*.59;
    oval(face,lace,s*.217,.026,.446,.104,.065,.029).rotation.y=s*.38;
    oval(face,0x402534,s*.202,.031,.476,.058,.066,.025);
    oval(face,ink,s*.201,.038,.492,.041,.051,.014);
    oval(face,0xffffff,s*.201-.015,.067,.506,.016,.016,.008);
    trim(face,hair,.017,[[s*.105,.156,.455],[s*.216,.181,.425],[s*.32,.165,.366]]);
    // Rounded rectangular acetate rims wrap around the cheeks.
    const lens=[[.055,.05],[.086,.163],[.276,.186],[.446,.149],[.47,.065],[.423,-.075],[.269,-.124],[.117,-.10]];
    trim(face,0x101222,.024,lens.map(([u,v])=>[u*s,v,.544-.47*u*u]),true);
    trim(face,0x141426,.024,[[s*.448,.108,.45],[s*.547,.082,.26],[s*.561,.044,-.045]]);
    trim(face,0x627292,.006,[[s*.109,.18,.54],[s*.223,.19,.524],[s*.351,.181,.49]]);
    oval(face,lace,s*.446,.11,.463,.018,.008,.008);
    const arm=joint(s*.277,1.016,0);
    arms.push(arm);
    oval(arm,navy,0,-.18,0,.118,.257,.14);
    oval(arm,0x314678,0,-.345,.008,.11,.064,.134);
    oval(arm,gold,0,-.355,.009,.113,.014,.138);
    oval(arm,skin,0,-.47,.018,.099,.114,.109);
    oval(arm,warm,-s*.066,-.445,.089,.051,.06,.048);
    const leg=joint(s*.147,.58,0);
    legs.push(leg);
    oval(leg,0x263559,0,-.191,0,.126,.27,.139);
    oval(leg,0xc93139,0,-.446,.037,.139,.114,.192);
    oval(leg,lace,0,-.502,.042,.143,.065,.203);
    for(const y of [-.39,-.36])trim(leg,lace,.012,[[-.08,y,.156],[0,y+.01,.185],[.08,y,.156]]);
    trim(body,gold,.024,[[s*.187,.279,.106],[s*.203,.186,.185],[s*.208,-.051,.222],[s*.21,-.217,.159]]);
    trim(body,0x9d0d25,.076,[[s*.24,.341,.059],[s*.179,.292,.205],[0,.23,.292]]);
  }
  trim(face,0x131423,.025,[[-.061,.09,.545],[0,.113,.551],[.061,.09,.545]]);
  oval(face,warm,0,-.094,.49,.059,.046,.05);
  oval(face,0x6e2336,0,-.245,.451,.119,.058,.013).rotation.x=.42;
  trim(face,lace,.017,[[-.093,-.208,.456],[0,-.234,.474],[.093,-.208,.456]]);
  oval(face,0xff7474,0,-.273,.45,.056,.012,.009);
  oval(body,navy,0,0,0,.319,.373,.257);
  oval(body,0x324570,0,-.224,0,.29,.064,.217);
  trim(body,0x7185a8,.009,[[0,-.22,.21],[0,0,.259],[0,.24,.205]]);
  oval(body,red,0,.32,0,.35,.103,.318);
  oval(body,0xff2934,0,.245,.286,.085,.084,.067);
  for(const s of [-1,1]){
    const fold=shape(tail,new THREE.ConeGeometry(.08,.376,5),s>0?red:0xb61532,s*.069,-.225,0);
    fold.rotation.z=Math.PI+s*.29;
  }
  for(const part of parts)mergeByMaterial(part,false,false);
  room.kid=kid;
  room.poseKid=(stride,wave=false)=>{
    const t=reduceHeroEffects.matches?0:room.time;
    face.rotation.set(-.11+.024*Math.cos(t*2),stride?0:.1*Math.sin(t*2),wave?-.09:.03*Math.cos(t));
    tail.rotation.x=-.22-.18*Math.cos(t*6);
    arms[0].rotation.z=wave?-2.34+.26*Math.sin(t*8):-.17;
    arms[1].rotation.z=.17;
    arms.forEach((arm,i)=>{
      const swing=stride*(i?1:-1)*Math.sin(t*12);
      arm.rotation.x=wave&&!i?-.35:swing*.61;
      legs[i].rotation.x=-swing*.76;
    });
  };
  room.poseKid(0);
}

// Use the actual two characters at the gate for the final chapter illustration.
// Render synchronously before the browser discards its WebGL drawing buffer.
function homecomingPortrait(r){
  // A last-second hit, jump or cast must not be frozen into the keepsake.
  heroHurtAt=-Infinity;
  heroHurtTint.value=landingPoseTime=0;
  updateEffects(Infinity);
  mixer?.stopAllAction();
  activeAction=oneShot=null;
  playMotion('Idle');
  mixer?.update(.16);
  const portrait=new THREE.PerspectiveCamera(2*Math.atan(.51/Math.min(1,camera.aspect/1.16))*180/Math.PI,camera.aspect,.1,45);
  const z=r.z-10;
  r.kid.position.set(.7,0,-9.2);r.kid.rotation.y=-.14;r.poseKid(0,true);
  hero.position.set(-.67,0,z-.6);hero.rotation.y=Math.PI-.31;
  aimMarker.visible=r.guide.visible=r.warning.visible=r.shard.visible=r.beacon.visible=false;
  portrait.position.set(.04,1.63,z+3.55);
  portrait.lookAt(.02,1.55,z);
  renderer.render(scene,portrait);
  return renderer.domElement.toDataURL('image/jpeg',.94);
}

// One nearest-filtered atlas. Each pose is inked on a 36 px grid at load time.
function bridgeGiant(world,pixelMap){
  const frames=8,cell=36;
  const palette={
    '#':'#100f2a',b:'#202049',s:'#3d386a',n:'#615881',l:'#8c8cc3',h:'#c7dbff',
    m:'#764d54',t:'#db9066',g:'#ffe0a3',c:'#2486ff',a:'#72fcff',r:'#aa1838',f:'#ff452b',w:'#fff59b'
  };
  const head=[
    '    ##               ##',
    '   #h#               #g#',
    '  #hl#    #######    #lt#',
    ' #hlb#  ##lhhhlll##  #sm#',
    ' #llsb##hlccnnnnsl###bnm#',
    ' #lnnn#llnnssnnnnns#sntl#',
    ' #tnnsbnsbbbsnnssbbbsltm#',
    '  #mtsbbsbbrrbbbbrrbsnm#',
    '   ##bsbsrrffrrrffrbsb#',
    '     ##bbbbrffwffrbb##',
    '       #bbssrffrsbb#',
    '       ##bbbsrrbbb##',
    '         #########'
  ];
  const torso=[
    '    ##nlnnnnnnnnnn##',
    '  ##lhlttgllggllgtlh#',
    ' #hnnsnttmtgtmtgtmmsb#',
    '#lnssbsmtbmtmbmtmbsnn#',
    '#ncbbbsbmbbmbbmbbsbnc#',
    '#scsnnnsbbbsbbbssnsac#',
    ' #bacsnnnsssnnsmmscbb#',
    '  #bcbsnnbbsbsssbcbb#',
    '   #baabbbbsbbbcca##',
    '    #bcbbbsnbbbcs#',
    '     #ssnnnnnsss#',
    '     ##bbssssbb##',
    '       ########'
  ];
  const fist=['  #####',' #hnnsl#','#hlcbsn#','#nacbss#','#bscbcb#','#lnabnb#',' #sbbm#','  ####'];
  const shoulder=['    ##','  ##h#',' #lhl#','#hlnsn##','#nlcssns#','#snacnbb#',' #bbbbb#','  #####'];
  const boot=['  #####',' #lnnns#',' #ncbsb#',' #sacbb#','#hlllnnm#','#ssnsssb#',' #######'];
  const map=pixelMap(frames*cell,cell,rect=>{
    for(let i=0;i<frames;i++){
      function stamp(rows,x,y,flip=false){
        rows.forEach((row,j)=>{
          for(let k=0;k<row.length;k++){
            const xx=x+(flip?row.length-1-k:k);
            if(palette[row[k]]&&xx>=0&&xx<cell&&j+y<cell)rect(palette[row[k]],cell*i+xx,y+j,1,1);
          }
        });
      }
      const rise=i===5,air=rise||i===6,step=[0,-3,0,3,0,-4,3,0][i];
      const y=[1,0,1,0,1,0,0,3][i];
      const shin=[' ######','#snnsbb#','#nscbsb#','#bsacsb#','#bbscbb#',' ######'];
      stamp(shin,18-Math.round(step*.6),24);
      stamp(shin,9+Math.round(step*.6),24);
      stamp(boot,18-step,29-(air?1:i===1?2:0));
      stamp(boot,8+step,29-(air?5:i===3?2:0));
      // Keep the forearms attached at the extremes of the running stride.
      stamp(shin,25,17+y);
      if(!air)stamp(shin,3,17+y);
      stamp(fist,26,18+y+step);
      stamp(torso,7,12+y);
      stamp(shoulder,24,11+y,true);
      stamp(head,7,1+y);
      stamp(shoulder,2,11+y);
      stamp(fist,2,air?5:18+y-step);
      if(i===4)stamp(['aa','cc'],18,22);
    }
  });
  map.repeat.x=1/frames;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:false,alphaTest:.5,toneMapped:false}));
  sprite.name='夜巨人 · 云桥';
  sprite.center.set(.5,0);
  world.add(sprite);
  const tint=new THREE.Color(0xff3530);
  function draw(state,direction){
    const frame=!state.on?(state.vy>0?5:6):state.land>0?7:direction?1+Math.floor(state.elapsed*11)%4:0;
    sprite.visible=hero.visible;
    sprite.position.copy(hero.position);
    sprite.scale.set(3.16*hero.scale.x,3.16*hero.scale.y,1);
    map.repeat.x=state.facing/frames;
    map.offset.x=(frame+(state.facing<0?1:0))/frames;
    sprite.material.color.set(0xffffff).lerp(tint,heroHurtTint.value);
  }
  return {draw,sprite};
}

// Coordinates are in world units. Inlays, wear, contact shadows and reflected
// light share a single atlas per visit instead of dozens of extra point lights.
function courtMosaic(level,width,depth,center,fire,metal,random,hall){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d'),tau=2*Math.PI;
  c.scale(1024/width,1024/depth);c.translate(width/2,depth/2);
  function path(points,color,w,fill){
    c.beginPath();
    for(const [x,y] of points)c.lineTo(x,y);
    if(fill){c.fillStyle=fill;c.fill();}
    c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function halo(x,y,radius,color){
    const grad=c.createRadialGradient(x,y,0,x,y,radius);
    grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=grad;c.fillRect(x-radius,y-radius,2*radius,2*radius);
  }
  function arc(radius,color,w=.035,start=0,end=tau){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.arc(0,0,radius,start,end);c.stroke();
  }
  function seal(x,z,n,r){
    c.save();c.translate(x,z-center);
    halo(0,0,r*1.6,'#050817c9');
    for(const m of [.42,.68,.82,1,1.04])arc(r*m,metal+'aa',m===1?.065:.027);
    for(let i=0;i<n;i++){
      c.rotate(tau/n);
      const w=r*1.5/n;
      path([[0,-r],[w,-r*.58],[0,-r*.19],[-w,-r*.58],[0,-r]],metal+'ca',.035,i%2?fire+'12':'#060b2260');
      path([[0,-r*.92],[0,-r*.7]],fire+'99',.042);
      arc(r*.89,fire+'b0',.047,.12,tau/n-.12);
      for(let j=1;j<6;j++)arc(r*.96,metal+'ac',.09,tau*j/(n*6),tau*j/(n*6)+.016);
    }
    halo(0,0,r*.54,fire+'6e');c.restore();
  }
  const base=['','#29324a','#153e51','#29234e','#3d2538'][level];
  c.fillStyle='#0b0e20';c.fillRect(-16,-18,32,36);
  const step=level===1?2:2.35;
  for(let j=-8;j<8;j++)for(let i=-7;i<8;i++){
    c.save();
    c.translate((i+(j%2)*.5)*step,j*step);
    const d=step-.025,k=.025+random()*.22;
    c.fillStyle=base;c.fillRect(.015,.015,d,d);
    const grad=c.createLinearGradient(0,0,d,d);
    grad.addColorStop(0,'rgba(175,204,255,'+(.08+random()*.16)+')');
    grad.addColorStop(.6,'#1516331f');grad.addColorStop(1,'#03081a75');
    c.fillStyle=grad;c.fillRect(.01,.01,d,d);
    path([[.04,d],[.04,k],[k,.04],[d,.04]],'#ccdbff53',.036);
    path([[d,.04],[d,d-k],[d-k,d],[0,d]],'#060e235d',.066);
    if(random()>.6){
      const x=random()*.9+.2;
      path([[x,0],[x+.19,.21],[x+.1,.28],[x+.38,.6],[x+.31,.86]],'#0a0b2466',.032);
    }
    c.restore();
  }
  // Damp joints pick up moss, while the dry forge and arena catch flecks of ash.
  for(let cluster=0;cluster<310;cluster++){
    const x=(random()-.5)*width,z=Math.round((random()-.5)*depth/step)*step;
    if(Math.abs(x)<width*.31&&random()<.7)continue;
    const damp=level===2||level===3;
    halo(x,z,.28+random()*.45,damp?'#0622268a':'#170e2180');
    for(let i=0;i<32;i++){
      const s=random()*.067+.018;
      c.fillStyle=damp?(random()>.46?'#5175529d':'#97ae6592'):'#d19c633e';
      c.fillRect(x+random()*.73-.35,z+(random()-.5)*.31,s,s*.59);
    }
  }
  const grain=c.getImageData(0,0,1024,1024),data=grain.data;
  for(let y=0,p=0;y<1024;y++)for(let x=0;x<1024;x++,p+=4){
    const dust=(random()-.5)*18+3*Math.sin(x*.07+Math.sin(y*.09))+2*Math.sin((x+y)*.16);
    data[p]+=dust;data[p+1]+=dust;data[p+2]+=dust;
  }
  c.putImageData(grain,0,0);
  for(const sign of [-1,1]){
    const edge=sign*width/2;
    for(let i=0;i<8;i++){
      const z=(i-3.5)*depth/8;
      halo(edge,z,4,'#030316ee');
      halo(edge,z,3.4,fire+'83');
    }
    for(const x of [edge-sign*.69,edge-sign*1.06])path([[x,-16],[x,16]],metal+'9a',.055);
    for(let j=-8;j<8;j++){
      const y=j*1.86,x=edge-sign*.87;
      path([[x-.39,y],[x,y-.45],[x+.39,y],[x,y+.45],[x-.39,y]],metal,.035,'#13162f');
      halo(x,y,.28,fire);
    }
  }
  if(level===1){
    seal(0,2,10,3.3);
    for(const [i,{x,z}] of forgeSeals.entries()){
      const p=pads[i],color='#'+crateMarks[i].toString(16);
      halo(x,z-center,2.5,color+'99');halo(p.x,p.z-center,2.8,color+'85');
      path([[x,z-center],[x,p.z-center],[p.x,p.z-center]],color+'ae',.065);
    }
  }else if(level===2){
    if(hall===1)for(const m of mirrors)seal(m.point.x,m.point.y,8,2.45);
    if(hall===1)for(const {point} of opticalFixtures)halo(point.x,point.y-center,2.7,fire+'88');
    for(let j=0;j<35;j++){
      const x=random()*width-width/2,y=random()*depth-depth/2;
      c.save();c.translate(x,y);c.scale(1,.49);
      arc(.25+random()*1.2,'#9ffeff50',.027,1,5);c.restore();
    }
    if(hall===1)seal(4.9,-27,6,3.35);
    else if(hall===2){
      seal(-6.5,center-5,10,2.4);seal(0,center+5,8,3);
    }else{
      seal(0,center,12,4.5);
      for(const side of [-1,0,1]){
        seal(side*7,center+(side?5:8),8,2.16);
        seal(side*6,center-5,6,1.69);
      }
    }
  }else if(level===3){
    seal(0,starDaisZ,12,4.13);
    for(const {x,z} of chamberPillars)halo(x,z-center,2.4,'#080422fc');
    for(const [i,[x,z]] of plateLayout.entries()){
      halo(x,z-center,2.8,'#'+runeHues[i].toString(16)+'74');
      seal(x,z,6,1.73);
    }
    for(const route of starRoutes){
      let [x,z]=[0,starDaisZ];
      for(const [tx,tz] of route){
        for(let j=0;j<40;j++){
          const t=j/40;
          halo(x+(tx-x)*t+random()*.45,z+(tz-z)*t-center+random()*.45,.23,'#ffe599ca');
        }
        x=tx;z=tz;
      }
      halo(x,z-center,1.96,'#ffba5df5');
    }
  }else{
    seal(0,center,16,7.82);
    for(let i=0;i<8;i++){
      c.rotate(tau/8);
      path([[0,-7.8],[.46,-8.36],[0,-10.25],[-.46,-8.36],[0,-7.8]],metal,.05,'#1b1024');
      path([[0,-8.25],[0,-9.48]],fire,.076);
      arc(8.3,metal+'ac',.036,.12,.67);
      halo(0,-9,.97,fire+'74');
    }
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;
  map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
  return map;
}

// Two layers of distant ruins in a painted sky. Only visible beyond the room.
function courtSky(level,fire,random){
  const sky=document.createElement('canvas');
  sky.width=sky.height=512;
  const pen=sky.getContext('2d');
  const horizon=[null,'#ad4d48','#236884','#523c8a','#8e3340'][level];
  const backdrop=pen.createLinearGradient(0,0,0,512);
  for(const [k,color] of [[0,'#080c22'],[.235,horizon],[.64,'#0c1024'],[.91,horizon],[1,'#080916']])backdrop.addColorStop(k,color);
  pen.fillStyle=backdrop;pen.fillRect(0,0,512,512);
  for(let layer=0;layer<2;layer++){
    pen.fillStyle=layer?'#060a20a1':'#1818327e';
    for(let x=-10;x<512;){
      const w=6+random()*34,top=72+random()*76+layer*32;
      pen.beginPath();pen.moveTo(x,285);
      pen.lineTo(x,top);pen.lineTo(x+w*.78,top-12);
      pen.lineTo(x+w,285);pen.fill();
      x+=w+random()*10;
    }
  }
  for(let i=0;i<650;i++){
    const x=random()*512,y=random()*512;
    pen.fillStyle=i%3===0?'#ffffff99':fire+'99';
    pen.fillRect(x,y,.8,1);
    if(i%29===0){
      pen.fillRect(x-2,y,5,.6);pen.fillRect(x,y-1.3,.7,3.4);
    }
  }
  const texture=new THREE.CanvasTexture(sky);
  texture.colorSpace=THREE.SRGBColorSpace;
  return texture;
}

// Each room owns a short-lived set of scenery. Reuse the game's glow sprite.
function dressCourt(level,hall=1){
  const lift=hall===2?2.85:0;
  const [width,depth,center,gateX,gateZ,fire,metal]=[
    null,[23.8,28,-1.5,0,-15.79,'#ff7034','#ffc16c'],
    hall===1?[20,20.9,-31.5,4.8,-42,'#21dbea','#9be9ff']:
      [21,24,-31.5,0,-43.5,hall===2?'#10eacc':'#ac7dff',hall===2?'#fcd497':'#ffe0a2'],
    [25.6,30.8,roomZ,0,starGateZ,'#a774ff','#ffd68d'],
    [21.95,26.1,arena.centerZ,0,arena.gateZ,'#ff482a','#ffb854']
  ][level];
  let seed=level*173;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const group=new THREE.Group(),decor=new THREE.Group();
  scene.add(group);group.add(decor);
  const map=courtMosaic(level,width,depth,center,fire,metal,random,hall);
  const relief=weatherStone(new THREE.MeshStandardMaterial({
    map,roughness:level===2?.42:.75,metalness:.09,emissiveMap:map,emissive:0x51566c
  }),.072);
  const paving=new THREE.Mesh(new THREE.PlaneGeometry(width,depth),relief);
  paving.receiveShadow=true;
  paving.rotation.x=-Math.PI/2;paving.position.set(0,.016,center);group.add(paving);
  const basic=color=>new THREE.MeshBasicMaterial({color});
  const brass=basic(metal),lit=basic(fire),stone=mat(level===2?0x245370:0x343253,.15);
  weatherStone(stone);
  const black=mat(0x171931),gold=mat(0xd98e47,.31);
  const halo=new THREE.SpriteMaterial({map:beamGlow,color:fire,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  function lamp(x,y,z,size){
    const spark=new THREE.Sprite(halo);spark.position.set(x,y,z);spark.scale.setScalar(size);
    group.add(spark);
  }
  function prop(g,m,x,y,z){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);decor.add(o);return o;
  }
  function block(w,h,d,m,x,y,z){return prop(new THREE.BoxGeometry(w,h,d),m,x,y,z);}
  function gem(x,y,z,size){
    prop(new THREE.OctahedronGeometry(size),lit,x,y,z).scale.y=1.8;
    prop(new THREE.OctahedronGeometry(size*.58),brass,x,y,z+.14).scale.y=1.76;
    lamp(x,y,z,size*9);
  }
  // Stepped buttresses and lanterns outside the collision boundary.
  for(const side of [-1,1]){
    for(let i=-2;i<=2;i++){
      const z=center+i*depth*.187,x=(width/2+.64)*side,h=2.3+(i%2===0?1.5:0);
      prop(new THREE.CylinderGeometry(.48,.81,h,8),stone,x,h/2,z);
      for(const [dy,r,m] of [[.37,.85,black],[.53,.83,gold],[h-.33,.57,gold],[h,.78,black],[h+.13,.7,brass]]){
        prop(new THREE.CylinderGeometry(r,r,.134,8),m,x,dy,z);
      }
      gem(x,h+.94,z,.4);
      for(const s of [-1,1])block(.066,h-.97,.066,lit,x+.44*s,h*.5+.1,z+.33);
    }
    for(let i=0;i<11;i++){
      const x=(width/2+1.8+random()*4.4)*side,z=center+(i-5)*depth*.12;
      const h=2+random()*8;
      prop(new THREE.CylinderGeometry(.52,1.64,h+7,5),black,x,h/2-3.5,z).rotation.z=side*.17;
      prop(new THREE.OctahedronGeometry(.33),lit,x,h-.54,z).scale.y=5;
    }
    for(const offset of [2.35,3.03]){
      const x=gateX+offset*side,h=(offset===2.35?5.5:4.4)+lift;
      block(.61,h,.93,stone,x,h/2,gateZ-.25);
      block(.12,h-.2,.06,lit,x,h/2,gateZ+.25);
      for(const y of [.36,h-.78,h])block(.86,.17,1.06,gold,x,y,gateZ-.24);
      gem(x,h+.5,gateZ,.29);
    }
    block(.15,3.6+lift,.21,brass,gateX+1.63*side,1.8+lift/2,gateZ+.39);
  }
  // Silhouettes communicate the function of the room from the entrance.
  if(level===1){
    for(const side of [-1,1]){
      for(const offset of [4.8,7.8,10]){
        const x=side*offset,z=gateZ-.92;
        const h=offset===7.8?7:4.7;
        prop(new THREE.CylinderGeometry(.89,1.18,h,8),black,x,h/2,z);
        for(const y of [h*.45,h-.6,h])prop(new THREE.CylinderGeometry(1.09,.95,.18,8),gold,x,y,z);
        for(let i=-2;i<=2;i++)block(.085,h*.61,.1,lit,x+i*.26,h*.44,z+.99-.04*i*i);
        for(let i=0;i<6;i++){
          const a=2*Math.PI*i/6;
          prop(new THREE.OctahedronGeometry(.36),i%2?brass:lit,x+.5*Math.cos(a),h+.24,z+.5*Math.sin(a)).scale.y=2.8+random();
        }
        lamp(x,h+.18,z+.9,6.4);lamp(x,1.3,z+1.42,4.5);
      }
    }
  }else if(level===2){
    for(let i=0;i<5;i++){
      const x=hall===1?-8+i*2.23:(i<2?-8+i*2.4:4+(i-2)*2.4);
      const h=3.3+2.2*Math.sin(i*.79);
      prop(new THREE.CylinderGeometry(.36,.63,h,6),stone,x,h/2,gateZ-.95);
      for(const y of [.35,h-.47,h])prop(new THREE.CylinderGeometry(.55,.54,.12,6),brass,x,y,gateZ-.95);
      gem(x,h+.82,gateZ-.95,.36);
      if(i<4&&(hall===1||i!==1))prop(new THREE.TorusGeometry(1.12,.076,5,20,Math.PI),lit,x+1.115,3,gateZ-1.1);
    }
    if(hall===1)for(const {point} of opticalFixtures){
      prop(new THREE.CylinderGeometry(.66,.78,.16,8),brass,point.x,.28,point.y);
      lamp(point.x,1.8,point.y,2.3);
    }
  }else if(level===3){
    for(const {x,z} of chamberPillars.slice(0,6)){
      gem(x,3.47,z,.24);
      for(const side of [-1,1]){
        const orbit=prop(new THREE.TorusGeometry(.59,.023,5,32),brass,x,3.47,z);
        orbit.rotation.set(1.1,side*.59,.29);
      }
    }
    for(let i=0;i<4;i++){
      const r=4.5+i*.92;
      const segment=prop(new THREE.TorusGeometry(r,.057,6,72,Math.PI),i%2?lit:brass,0,1.55,gateZ-1.42);
      segment.rotation.z=.06*i;
    }
  }else{
    const velvet=mat(0x9e102a);
    for(const side of [-1,1]){
      for(let i=0;i<3;i++){
        const x=(4.1+i*2.66)*side,z=gateZ+.28;
        const h=5.3-i*.61;
        block(2.62,h,.76,black,x,h*.5,gateZ-.68);
        block(2.4,.12,.23,gold,x,h,z);
        block(1.65,h-1.2,.08,velvet,x,h*.5+.4,z);
        for(const s of [-1,1]){
          block(.055,h-1.2,.1,brass,x+s*.75,h*.5+.4,z+.08);
          block(.11,1.45,.09,brass,x+s*.29,h*.5+.56,z+.15).rotation.z=-s*.46;
        }
        gem(x,h+.57,z,.28);
        block(1.1,1.1,.045,velvet,x,1.2,z-.03).rotation.z=.785;
      }
    }
  }
  for(const radius of [2.18,2.36,2.72]){
    prop(new THREE.TorusGeometry(radius,.049,6,56,Math.PI),radius===2.36?lit:brass,gateX,3.21+lift,gateZ+.38);
  }
  for(let i=0;i<=16;i++){
    const a=i*Math.PI/16;
    const key=block(.104,i%4?.28:.82,.12,brass,gateX+2.59*Math.cos(a),3.21+lift+2.59*Math.sin(a),gateZ+.42);
    key.rotation.z=a-Math.PI/2;
  }
  gem(gateX,3.68+lift,gateZ+.48,.62);
  lamp(gateX,2.3+lift,gateZ+.62,6.8);
  mergeByMaterial(decor,false,false);
  const dust=[];
  for(let i=0;i<540;i++)dust.push((random()-.5)*(width+8),random()*7,center+(random()-.5)*(depth+8));
  const motes=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(dust,3)),
    new THREE.PointsMaterial({color:metal,size:.074,transparent:true,opacity:.75,depthWrite:false}));
  group.add(motes);
  const shadows=[hero,...(level===1?crates:level===4?guards.map(g=>g.body):[])].map(target=>{
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(3.5,3.5),new THREE.MeshBasicMaterial({
      map:beamGlow,color:0x030319,transparent:true,depthWrite:false,opacity:.93
    }));
    group.add(shadow);shadow.rotation.x=-Math.PI/2;return {shadow,target};
  });
  const oldFog=scene.fog,oldColor=scene.background;
  scene.fog=new THREE.Fog(0x151933,32,57);
  const sky=courtSky(level,fire,random);
  scene.background=sky;
  return {
    update(now){
      scene.fog.near=orbitDistance+3;scene.fog.far=orbitDistance+28;
      const t=reduceHeroEffects.matches?0:now*.001;
      motes.position.y=.42*Math.sin(t);
      motes.position.x=.53*Math.cos(t*.45);
      halo.opacity=.83+.16*Math.sin(t*3.9);
      for(const {shadow,target} of shadows){
        shadow.visible=target.visible;
        shadow.position.set(target.position.x,.029,target.position.z+.1);
      }
    },
    dispose(){
      scene.remove(group);scene.fog=oldFog;scene.background=oldColor;
      const resources=new Set([map,sky]);
      group.traverse(o=>{
        if(o.isMesh||o.isPoints)resources.add(o.geometry);
        if(o.material)resources.add(o.material);
      });
      for(const item of resources)item.dispose();
    }
  };
}

;
// The three halls reuse the same patch of world space. Only the current one is resident.
// All horizontal coordinates below are relative to the centre of the water court.
function createMirrorTemple(){
  const action=document.getElementById('mirror-action');
  const centre=-31.5,pi=Math.PI,TIDE=1.7;
  const colors=[0xff454e,0x3cffa2,0x5790ff],names=['红 ▲','绿 ●','蓝 ◆'];
  const seals=['日','月','星'],mixtures=[3,5,6],tints=[0xffd552,0xff72fd,0x60ffff];
  const recipes=['红＋绿 → 日','红＋蓝 → 月','绿＋蓝 → 星'];
  const crownAngle=120;
  const pos=()=>hero.position;
  const distance=(x,z)=>Math.hypot(pos().x-x,pos().z-centre-z);
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const up=V(0,1,0);
  const stars=new Set();
  let hall=0,art,state;
  const axisZ=()=>pos().z-centre;
  const wall={x:-8.19,z:-5.7,half:1.56};
  const docked=()=>railMirror.point.y===-35.5;
  const full=()=>state.locks===7;
  const pads=[
    {x:0,z:5,w:4.2,d:4.2,lift:0},{x:4.7,z:4.2,w:3.5,d:3.6,lift:.24},
    {x:5.7,z:-.7,w:3.6,d:3.6,lift:.45},{x:2.4,z:-4.5,w:3.5,d:3.6,lift:.7},
    {x:0,z:-9.6,w:5.4,d:5,lift:.95}
  ];
  const emitters=[[-7,5],[0,8],[7,5]];
  const passed=()=>stars.size===3;
  function advance(){state.idle=0;}
  function collect(){
    if(stars.has(hall))return;
    stars.add(hall);
    art.star.visible=false;
    cue('crystal');
    toast(passed()?'星屑集齐 · 归途壁画苏醒了':'拾得星屑 · '+stars.size+' / 3');
  }
  function clearHall(){
    action.hidden=turnMirror.hidden=true;
    nearbyMirror=null;
    if(art){
      scene.remove(art.root);
      // Static batches and several animated pieces share materials. The court, sprite
      // quad, stone relief and glow atlas are owned by the main game.
      const resources=new Set([...art.textures,...art.colors.values()]);
      art.root.traverse(o=>{
        if(o.isMesh||o.isLine)resources.add(o.geometry);
        if(o.material)resources.add(o.material);
      });
      for(const resource of resources)resource.dispose();
      art=null;
    }
  }
  function dispose(){
    clearHall();
    hall=0;state=null;stars.clear();
    railMirror.point.y=-26.8;
  }
  function build(n){
    hall=n;
    state={time:0,idle:0,safe:0,open:0,ice:1,thawed:false,broken:false,linked:false,
      tide:0,raised:false,primed:false,crown:{label:'· 天镜',degrees:0},aligned:false,hold:0,
      routes:[0,0,0],locks:0,solved:false,anchor:0,walls:[]};
    art=makeArt();
    if(hall===1)buildRail();
    else{
      makePortal();
      if(hall===2)buildTide();
      else buildSpectrum();
    }
    mergeByMaterial(art.fixed,true,false);
    skills.style.display='';
  }
  function begin(){build(1);}
  function cross(){
    if(stage!==2||finished||(hall===1?!lightSolved:state.open<=.88))return;
    if(hall===3){action.hidden=turnMirror.hidden=true;completeLevel(2);return;}
    clearHall();court.dispose();chamber.visible=false;
    court=dressCourt(2,hall+1);
    build(hall+1);
    respawn();
    toast(hall===2?'二 · 潮汐迷宫　已记录进度':'三 · 光谱封印　已记录进度');
  }
  function respawn(){
    brawl.reset();battleClock.reset();resetInput();clearLevelActions();
    grounded=true;jumpSpeed=coyoteTime=0;
    finished=false;encounter.hidden=true;
    pos().set(0,0,centre+9.6);
    if(hall===2&&state.tide>0)rescue();
    hero.rotation.y=0;
    heroHp=hpMax;refreshHealth();state.safe=2;
    resetOrbit();refreshJump();playMotion('Idle');
    updateMirrorButton();hud();
  }
  function retry(){respawn();toast('回到本殿 · 机关与星屑已保留');}

  // Small drawing vocabulary, with no additional assets or network requests.
  function makeArt(){
    const root=new THREE.Group(),fixed=new THREE.Group();
    root.position.z=centre;root.add(fixed);scene.add(root);
    return {root,fixed,textures:[],colors:new Map(),gold:mat(0xd69c52,.45),
      basalt:weatherStone(mat(0x172343,.2)),jade:weatherStone(mat(0x236877,.26))};
  }
  function ink(color){
    if(!art.colors.has(color))art.colors.set(color,new THREE.MeshBasicMaterial({color,toneMapped:false}));
    return art.colors.get(color);
  }
  function place(parent,obj,x,y,z){
    obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  const group=(x=0,y=0,z=0)=>place(art.root,new THREE.Group(),x,y,z);
  function shape(parent,geometry,m,x,y,z){
    return place(parent,new THREE.Mesh(geometry,m),x,y,z);
  }
  function block(parent,m,x,y,z,w,h,d){
    return shape(parent,new THREE.BoxGeometry(w,h,d),m,x,y,z);
  }
  function ring(parent,m,x,y,z,r,rim,flat=true){
    const o=shape(parent,new THREE.TorusGeometry(r,rim,5,40),m,x,y,z);
    if(flat)o.rotation.x=pi/2;
    return o;
  }
  function gem(parent,m,x,y,z,r){
    const o=shape(parent,new THREE.OctahedronGeometry(r),m,x,y,z);
    o.scale.y=1.56;return o;
  }
  function glow(parent,color,x,y,z,size){
    const m=new THREE.SpriteMaterial({map:beamGlow,color,transparent:true,opacity:.86,
      depthWrite:false,blending:THREE.AdditiveBlending});
    const sprite=place(parent,new THREE.Sprite(m),x,y,z);
    sprite.scale.setScalar(size);return sprite;
  }
  function plaque(parent,text,x,y,z,color='#ffe6ab',width=2.36){
    const c=document.createElement('canvas');
    c.width=384;c.height=132;
    const pen=c.getContext('2d');
    pen.fillStyle='#091634ef';pen.strokeStyle=color;pen.lineWidth=6;
    pen.beginPath();pen.moveTo(5,66);pen.lineTo(39,6);pen.lineTo(345,6);
    pen.lineTo(379,66);pen.lineTo(345,126);pen.lineTo(39,126);pen.closePath();
    pen.fill();pen.stroke();pen.fillStyle=color;
    pen.font='bold 84px sans-serif';pen.textAlign='center';pen.textBaseline='middle';
    pen.fillText(text,192,72,293);
    const map=new THREE.CanvasTexture(c);
    map.colorSpace=THREE.SRGBColorSpace;art.textures.push(map);
    const o=place(parent,new THREE.Sprite(new THREE.SpriteMaterial({map,depthWrite:false,toneMapped:false})),x,y,z);
    o.scale.set(width,width*132/384,1);
    return o;
  }
  function ray(color,r=.047){
    const o=group();
    shape(o,new THREE.CylinderGeometry(r,r,1,8),ink(color),0,0,0);
    shape(o,new THREE.CylinderGeometry(r*3.8,r*3.8,1,8),new THREE.MeshBasicMaterial({
      color,transparent:true,opacity:.23,depthWrite:false,blending:THREE.AdditiveBlending}),0,0,0);
    o.visible=false;return o;
  }
  function connect(o,a,b){
    const v=b.clone().sub(a);o.visible=true;
    o.position.copy(a).lerp(b,.5);o.scale.y=v.length();
    o.quaternion.setFromUnitVectors(up,v.normalize());
  }
  function star(x,z){
    art.star=group(x,1.28,z);
    for(let i=0;i<2;i++){
      const spike=gem(art.star,ink(0xffdf81),0,0,0,.38);
      spike.scale.set(.45,1.85,.45);spike.rotation.z=i*pi/2;
    }
    glow(art.star,0xffbc3c,0,0,0,3.7);
    ring(art.star,art.gold,0,0,0,.77,.034,false);
  }
  // The live water plane is both a visual surface and the optical bounce height.
  function water(){
    const uniforms={time:{value:0},depth:{value:0}};
    const material=new THREE.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,
      vertexShader:`varying vec2 p;
        void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 p;uniform float time,depth;
        void main(){
          vec2 q=p+vec2(.46*sin(p.y*1.9+time),.31*sin(p.x*2.2-time));
          float a=sin(q.x*2.7+time*.65)+sin(q.y*3.1-time)+sin((q.x-q.y)*2.3+time*.74);
          float caustic=pow(max(0.,1.-abs(a)*.77),9.);
          float crest=pow(.5+.5*cos(length(p-vec2(0.,-5.))*7.-time*2.3),18.);
          float edge=smoothstep(8.,11.,abs(p.x));
          vec3 base=mix(vec3(.013,.16,.23),vec3(.006,.032,.16),.48+.26*sin(a)+edge*.26);
          gl_FragColor=vec4(base+vec3(.18,.78,1.)*(caustic*.56+crest*.115+edge*.16),
            .16+depth*.42+caustic*.24);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const o=shape(art.root,new THREE.PlaneGeometry(hall===1?19.55:21,hall===1?20.3:24),material,0,.038,0);
    o.rotation.x=-pi/2;
    art.water=o;
  }
  function handMirror(parent,x,y,z,angle,scale=1){
    const o=place(parent,new THREE.Group(),x,y,z);
    o.rotation.y=angle;o.scale.setScalar(scale);
    const silver=new THREE.MeshStandardMaterial({map:silveredGlass,emissiveMap:silveredGlass,
      emissive:0x92ffff,metalness:.18,roughness:.23,side:THREE.DoubleSide});
    shape(o,new THREE.CircleGeometry(1.08,40),silver,0,0,0);
    ring(o,art.gold,0,0,0,1.12,.13,false);
    ring(o,ink(0xffdd99),0,0,0,1.31,.036,false);
    for(const s of [-1,1]){
      gem(o,art.gold,s*1.23,0,0,.19);
      gem(o,ink(0xb4ffff),0,s*1.29,0,.16);
    }
    mergeByMaterial(o,false,false);return o;
  }
  function makePortal(){
    const lift=hall===2?2.85:0;
    art.door=group(0,lift,-11.55);
    for(const side of [-1,1]){
      block(art.door,art.basalt,side*.78,1.62,0,1.55,3.35,.4);
      for(const x of [.12,1.4])block(art.door,art.gold,side*x,1.6,.22,.09,3.1,.12);
      block(art.door,art.jade,side*.76,1.6,.24,.88,2.85,.08);
    }
    ring(art.door,ink(0xffdb8b),0,1.65,.37,.84,.064,false);
    gem(art.door,ink(0xbdfaff),0,1.65,.4,.48);
    mergeByMaterial(art.door,false,false);
    art.light=glow(art.root,0xfff4cc,0,lift+1.68,-11.5,10);
    art.light.visible=false;
    art.hint=glow(art.root,0xffcf50,0,.3,0,2.4);
    art.sweep=ray(0xff4754,.074);
    art.warning=ray(0xffac5e,.021);
    for(const side of [-1,1]){
      block(art.fixed,art.basalt,side*10.59,.13,0,.44,.82,24);
      block(art.fixed,art.gold,side*10.58,.56,0,.41,.074,24);
      block(art.fixed,art.basalt,side*6.2,.22,-11.86,8.32,1.22,.46);
      block(art.fixed,art.jade,side*6,.1,11.86,9,.51,.42);
    }
  }

  // I. Melt the second reflector and slide the third one into the empty brass socket.
  function buildRail(){
    water();
    art.hint=glow(art.root,0xffc658,0,.3,0,2.4);
    art.ice=group(-2.7,0,-4);
    const frost=new THREE.MeshPhysicalMaterial({color:0x70dbff,roughness:.22,metalness:.25,
      transparent:true,opacity:.76,flatShading:true,emissive:0x135098});
    for(let i=0;i<9;i++){
      const a=i*2*pi/9;
      const shard=gem(art.ice,frost,Math.sin(a)*1.22,1.64,Math.cos(a)*1.22,.64);
      shard.scale.y=3.8+i%3*.58;shard.rotation.z=-.21*Math.sin(a);
    }
    mergeByMaterial(art.ice,false,false);
    plaque(art.ice,'冰封',-1.9,5.68,0,'#87faff');
    const rail=art.rail=group(4.8,0,railMirror.point.y-centre);
    block(rail,art.jade,0,.32,0,2.3,.51,1.54);
    block(rail,art.gold,0,.75,0,.49,1,.49);
    handMirror(rail,0,lightRoom.height,0,mirrorYaw(railMirror));
    art.railTag=plaque(rail,'3 ↑',0,4.12,0);
    for(const s of [-1,1])block(art.fixed,art.gold,4.8+s*.87,.092,.35,.11,.1,10.8);
    for(let i=0;i<6;i++)for(const s of [-1,1]){
      block(art.fixed,ink(0xffdc83),4.8+s*.25,.095,3-i,.62,.035,.093).rotation.y=-s*.55;
    }
    ring(art.fixed,ink(0xffd765),4.8,.12,-4,1.13,.074);
    art.wall=group(wall.x,0,wall.z);
    for(let i=0;i<3;i++)for(let j=-1;j<=1;j++){
      block(art.wall,art.jade,j*1.04,.58+i*1.17,0,1,1.12,.73);
    }
    let x=0;
    for(let i=0;i<7;i++){
      const dx=i%2?.33:-.23;
      block(art.wall,ink(0xffbc63),x+dx/2,3.38-i*.48,.39,.093,.6,.08).rotation.z=dx*1.8;
      x+=dx;
    }
    mergeByMaterial(art.wall,false,false);
    star(-7.55,-7.87);
    art.star.visible=false;
  }
  function push(x,z){
    if(!state.broken&&Math.abs(x-wall.x)<wall.half+heroRadius&&Math.abs(z-centre-wall.z)<.37+heroRadius)return 0;
    const rail=railMirror.point;
    if(Math.abs(x-rail.x)>1.77||Math.abs(z-rail.y)>1.54)return 1;
    if(docked()||pos().z<rail.y+1.45||pos().z<=z||Math.abs(x-rail.x)>1.22||!grounded)return 0;
    rail.y=z-1.54;
    if(rail.y<=-35.26)rail.y=-35.5;
    art.rail.position.z=rail.y-centre;
    if(docked()){art.railTag.visible=false;cue('plate');toast('轨道镜入槽 · 转动镜 2 接光');advance();}
    updateLightPath();
    return 2;
  }
  function cast(type,now){
    if(type==='shield'){
      wardEffect(now);toast('石甲 · 五秒内挡下三次光击');return;
    }
    if(type==='slam'){
      slamEffect(now);
      if(hall===1&&!state.broken&&distance(wall.x,wall.z)<3.85){
        state.broken=true;art.wall.visible=false;art.star.visible=true;
        cue('shatter');toast('裂墙后有一枚星屑！');
      }else toast('震地重击能震碎金色裂墙');
      return;
    }
    const dx=-2.7-pos().x,dz=-35.5-pos().z;
    const melt=hall===1&&!state.thawed&&Math.hypot(dx,dz)<5.7&&axisZ()>=-5.9&&pos().x<.5;
    if(melt)hero.rotation.y=Math.atan2(-dx,-dz);
    flameEffect(now);
    if(melt){
      state.thawed=true;advance();updateLightPath();
      cue('shatter');toast('寒冰消融 · 可转动镜 2');
    }else toast(hall===1&&!state.thawed?'靠近冰镜，从正面施放暗焰':'暗焰冲击');
  }

  // II. The intake can only be armed at low tide. The water itself reflects the ray.
  function buildTide(){
    water();
    star(7.9,8.6);
    art.platforms=pads.map(({x,z,w,d},i)=>{
      const o=group(x,0,z);
      block(o,art.basalt,0,-.41,0,w,.76,d);
      block(o,art.jade,0,-.08,0,w-.26,.17,d-.26);
      for(const s of [-1,1]){
        block(o,art.gold,s*(w/2-.11),0,0,.17,.086,d);
        block(o,art.gold,0,0,s*(d/2-.11),w,.086,.17);
      }
      ring(o,ink(0x86ffed),0,.065,0,1.27,.044);
      ring(o,art.gold,0,.053,0,.98,.081);
      for(let k=0;k<8;k++){
        const a=k*pi/4;
        block(o,ink(0xffdb88),1.23*Math.sin(a),.074,1.23*Math.cos(a),.17,.04,.17).rotation.y=pi/4+a;
      }
      mergeByMaterial(o,true,false);
      plaque(o,['潮闸','1','2','3','天镜'][i],0,.73,i===4?-1.04:0,'#bcffff',i===0||i===4?2.65:2.04);
      return o;
    });
    for(const [x,z,w,d] of [[-2.91,-6,1,11.8],[-8.62,2.36,3.72,1.03],[2.74,8.21,.98,4.7],[7.5,6.31,3.42,.84]]){
      state.walls.push({x,z,w,d});
      block(art.fixed,art.jade,x,.77,z,w,1.54,d);
      block(art.fixed,art.gold,x,1.58,z,w,.083,d);
      block(art.fixed,art.basalt,x,1.73,z,w*.95,.19,d*.95);
    }
    art.intake=handMirror(art.root,-6.5,.22,-5,0);
    art.intake.rotation.x=-pi/2;
    ring(art.fixed,ink(0x92faff),-6.5,.09,-5,1.86,.068);
    plaque(art.root,'潜镜',-6.5,2.74,-5,'#9bfeff');
    art.barrier=group(0,0,-1.4);
    for(const y of [.52,1.6,2.7])block(art.barrier,ink(0xff4864),-6.89,y,0,7,.091,.095);
    mergeByMaterial(art.barrier,false,false);
    plaque(art.barrier,'石甲',-6.75,3.62,0,'#ffbfa3');
    for(const x of [-10,-3.42]){
      block(art.fixed,art.basalt,x,1.62,-1.4,.65,3.3,.9);
      gem(art.fixed,ink(0xff6281),x,3.68,-1.4,.46);
    }
    art.source=gem(art.root,ink(0xc5fff8),-6.5,4.75,4,.63);
    art.crown=handMirror(art.root,0,4.75,-8,0,.91);
    art.receiver=gem(art.root,art.gold,7,4.75,-8,.87);
    block(art.fixed,art.jade,7,1.72,-8,1.58,3.44,1.58);
    ring(art.fixed,ink(0xffd282),7,4.75,-8,1.61,.061,false);
    art.bounce=glow(art.root,0x77ffff,0,0,0,4.2);
    art.rays=Array.from({length:5},()=>ray(0x97fcff));
    turnCrown();
  }
  function padAt(x,z,margin=0){
    return pads.findIndex(p=>surfaceContains(p,x,z,margin));
  }
  function height(i){return state.tide*(TIDE+.2+pads[i].lift);}
  function support(){
    if(hall!==2)return 0;
    const i=padAt(pos().x,axisZ(),footSupportRadius);
    return i<0?0:height(i);
  }
  function rescue(){
    const i=state.anchor,p=pads[i];
    pos().set(p.x,height(i),centre+p.z);
    grounded=true;jumpSpeed=coyoteTime=jumpBuffer=0;
    brawl.reset();
  }
  function turnCrown(){
    const deg=state.crown.degrees;
    mirrorAngle.textContent=deg+'°';
    // Bisect the incoming and outgoing directions to derive the normal for the east receiver.
    const normal=.5*(Math.atan2(6.5,-12)+pi/2-pi);
    art.crown.rotation.y=normal+(deg-crownAngle)*pi/180;
    if(!state.solved)traceTide();
  }
  function traceTide(){
    const rays=art.rays;
    art.bounce.visible=state.primed;
    if(!state.primed)return;
    const start=art.source.position,mirror=art.crown.position;
    connect(rays[0],art.intake.position,V(-6.5,1.35,4));
    connect(rays[1],V(-6.5,1.35,4),start);
    const waterY=art.water.position.y;
    const t=(start.y-waterY)/(2*(start.y-TIDE));
    const bounce=art.bounce.position.copy(start).lerp(mirror,t);
    bounce.y=waterY;
    connect(rays[2],start,bounce);
    const end=mirror.clone();end.y=2*waterY-start.y+2*(start.y-TIDE);
    connect(rays[3],bounce,end);
    rays[4].visible=state.tide===1;
    state.aligned=false;
    if(!rays[4].visible)return;
    const yaw=art.crown.rotation.y;
    const outgoing=V(6.5,0,-12).normalize().reflect(V(Math.sin(yaw),0,Math.cos(yaw)));
    const target=art.receiver.position.clone().sub(mirror),proj=target.dot(outgoing);
    state.aligned=proj>0&&target.addScaledVector(outgoing,-proj).length()<.8;
    const length=Math.min(18,...[[outgoing.x,10.3,-10.3],[outgoing.z,19.6,-3.6]]
      .map(([d,hi,lo])=>Math.abs(d)<1e-6?Infinity:(d>0?hi:lo)/d));
    connect(rays[4],mirror,state.aligned?art.receiver.position:mirror.clone().addScaledVector(outgoing,length));
    if(!state.aligned)state.hold=0;
  }
  function nearCrown(){
    return hall===2&&!state.solved&&state.tide===1&&grounded&&state.anchor===4&&distance(0,-8)<3.6?state.crown:null;
  }
  function tideStep(dt){
    const i=padAt(pos().x,axisZ(),footSupportRadius);
    const before=state.tide;
    state.tide=THREE.MathUtils.clamp(before+(state.raised?dt:-dt)*.52,0,1);
    if(before!==state.tide){
      for(let j=0;j<pads.length;j++)art.platforms[j].position.y=height(j);
      if(i>=0&&grounded)pos().y=height(i);
      art.water.position.y=.038+state.tide*(TIDE-.038);
      art.water.material.uniforms.depth.value=state.tide;
      traceTide();
    }
    if(!state.primed&&grounded&&distance(-6.5,-5)<1.48){
      state.primed=true;advance();
      art.barrier.visible=false;art.intake.rotation.x=-.65;art.intake.position.y=1.34;
      traceTide();cue('crystal');toast('潜镜归位 · 回到潮闸升水');
    }
    if(!state.tide&&distance(7.9,8.6)<1.26)collect();
    if(state.tide>0&&grounded&&i>=0){
      if(i>state.anchor)advance();
      state.anchor=i;
    }
    if(state.tide>0&&pos().y<art.water.position.y-.05){
      rescue();toast('潮水把你送回了上一块浮台');
    }
    if(state.aligned&&!state.solved&&(state.hold+=dt)>.65){
      state.solved=true;advance();art.receiver.material=ink(0xfff2a1);
      cue('door');toast('天镜聚光 · 光谱殿已开');
    }
  }

  // III. Each light can point at one rune. Sample all three inputs together,
  // including extra colours, before latching a seal. Never award a transient match.
  function buildSpectrum(){
    art.lenses=[];art.targets=[];art.inscriptions=[];
    for(let i=0;i<3;i++){
      const x=(i-1)*6,[sx,sz]=emitters[i],tint=ink(colors[i]);
      const lens=group(sx,0,sz);
      for(const [y,r,m] of [[.17,1.25,art.basalt],[.33,1.05,art.gold],[.52,.94,art.jade],[.67,.84,tint]]){
        shape(lens,new THREE.CylinderGeometry(r,r+.12,.16,10),m,0,y,0);
      }
      ring(lens,art.gold,0,1.92,0,1.15,.095,false);
      ring(lens,tint,0,1.92,0,1.36,.042,false);
      gem(lens,tint,0,1.94,0,.63);
      mergeByMaterial(lens,true,false);
      glow(lens,colors[i],0,2,0,5.4);
      plaque(art.root,names[i],sx,4,sz,'#'+colors[i].toString(16).padStart(6,'0'));
      art.lenses.push({lens,beam:ray(colors[i],.092)});
      const tower=group(x,0,-5);
      block(tower,art.basalt,0,.48,0,1.3,.94,1.3);
      block(tower,art.gold,0,1.04,0,1.52,.14,1.52);
      const crystal=gem(tower,art.jade,0,2.1,0,.61);
      const halo=glow(tower,tints[i],0,2,0,5.6);
      const seal=ring(tower,ink(tints[i]),0,2,0,1.41,.088,false);
      const ribbon=ray(tints[i]);
      const tag=plaque(tower,seals[i],0,4,0,'#'+tints[i].toString(16).padStart(6,'0'),1.7);
      art.targets.push({crystal,halo,seal,ribbon,tag});
      // Two coloured stones and their shapes are a permanent, language-independent key.
      const symbols=['▲','●','◆'].filter((_,j)=>mixtures[i]&(1<<j));
      const tx=i===1?0:x*1.15,tz=i===1?-8.4:-9.3;
      const key=plaque(art.root,symbols.join(' + '),tx,1.62,tz,'#'+tints[i].toString(16).padStart(6,'0'),3.26);
      let side=-1;
      for(let j=0;j<3;j++)if(mixtures[i]&(1<<j)){
        gem(art.fixed,ink(colors[j]),tx+side*.72,.51,tz,.29);side=1;
      }
      art.inscriptions.push(key);
    }
    star(0,0);art.star.visible=false;
    art.zenith=group(0,3.38,0);
    art.sun=gem(art.zenith,ink(0xfff4d3),0,0,0,.86);
    for(const r of [1.25,1.51,1.82]){
      const o=ring(art.zenith,ink(0xffda8c),0,0,0,r,.039,false);
      o.rotation.x=r*1.8;
    }
    glow(art.zenith,0xfff3cc,0,0,0,6.3);
    art.zenith.visible=false;
    art.white=ray(0xfffce9,.19);
    state.charge=[0,0,0];
    refreshSpectrum();
  }
  function refreshSpectrum(){
    state.masks=[0,0,0,0];
    state.routes.forEach((route,i)=>{
      const {lens,beam}=art.lenses[i];
      if(!route){beam.visible=false;return;}
      const target=route===4?art.zenith.position:V((route-2)*6,2.1,-5);
      const [x,z]=emitters[i];
      connect(beam,V(x,2,z),target);
      lens.rotation.y=Math.atan2(target.x-x,target.z-z);
      state.masks[route-1]|=1<<i;
    });
    for(let i=0;i<3;i++){
      const {crystal,halo}=art.targets[i],mask=state.masks[i];
      if(mask!==mixtures[i]){state.charge[i]=0;art.targets[i].seal.scale.setScalar(1);}
      const tint=[0,colors[0],colors[1],tints[0],colors[2],tints[1],tints[2],0xffffff][mask];
      crystal.material=state.locks&(1<<i)?ink(tints[i]):mask?ink(tint):art.jade;
      halo.visible=!!(mask||state.locks&(1<<i));
      halo.material.color.copy(crystal.material.color);
    }
  }
  function spectrumStep(dt){
    if(!reduceHeroEffects.matches)art.zenith.rotation.y+=dt*.72;
    const focus=state.masks.slice(0,3).includes(7);
    if(focus&&!state.secret&&(state.hold+=dt)>.75){
      state.secret=true;art.star.visible=true;
      toast('三光同照 · 星屑落在中央花纹上');cue('crystal');
    }else if(!focus)state.hold=0;
    if(state.secret&&distance(0,0)<1.48&&!stars.has(3)){
      collect();
      if(passed()){
        const memory=mirrorMemory();
        art.picture=memory.toDataURL();
        const map=new THREE.CanvasTexture(memory);
        map.colorSpace=THREE.SRGBColorSpace;art.textures.push(map);
        const mural=new THREE.SpriteMaterial({map,depthWrite:false,toneMapped:false});
        const panel=place(art.root,new THREE.Sprite(mural),-6.55,3.96,-10.56);
        panel.scale.set(6.36,5.48,1);
        art.inscriptions[0].visible=false;
      }
    }
    for(let i=0;i<3;i++){
      const {seal,crystal,ribbon,tag}=art.targets[i],bit=1<<i;
      crystal.rotation.y+=dt;
      if(state.locks&bit||state.masks[i]!==mixtures[i])continue;
      state.charge[i]+=dt;
      seal.scale.setScalar(1+.23*Math.sin(pi*state.charge[i]/.72));
      if(state.charge[i]<.72)continue;
      seal.scale.setScalar(1);seal.material=ink(0xfff4bd);tag.material.color.setHex(0xffea9b);
      state.locks|=bit;
      connect(ribbon,V((i-1)*6,2.1,-5),V(0,3.68,-11.5));
      cue('crystal');advance();
      art.zenith.visible=full();
      toast(full()?'三印已亮 · 将三束光转向中央':'「'+seals[i]+'」印亮起 · 可以移走光束了');
    }
    if(full()&&!state.solved&&state.masks[3]===7&&grounded&&distance(0,0)<1.71){
      state.solved=true;advance();cue('temple-death');
      connect(art.white,art.zenith.position,V(0,3.68,-11.55));
      toast('白光归一 · 通往星轨祭坛的门开了');
    }
  }
  function nearestLens(){
    return emitters.findIndex(([x,z])=>distance(x,z)<2.8);
  }
  function interact(){
    if(stage!==2||finished||afterStory||levelMenu.open||!grounded||brawl.rolling||state.solved)return;
    if(hall===2&&distance(0,5)<2.06){
      if(!state.primed){toast('先穿过红色光幕，踩亮潜镜');return;}
      if(state.tide!==0&&state.tide!==1)return;
      state.raised=!state.raised;state.anchor=0;advance();cue('tide');
      toast(state.raised?'浮台上升 · 向 1 跳跃':'落潮 · 可以再次探索水底');
    }
    if(hall===3){
      const i=nearestLens();
      if(i<0)return;
      state.routes[i]=(state.routes[i]+1)%(full()?5:4);
      refreshSpectrum();cue('mirror');
    }
    hud();
  }
  action.addEventListener('click',interact);

  // A slow moving beam crosses a narrow lane. One contact, one charge, even at low FPS.
  function contact(now){
    if(state.safe>0)return;
    state.safe=1.35;
    if(brawl.evade(now))return;
    if(wardCharges>0&&now<shieldUntil){
      if(!--wardCharges)shieldUntil=0;
      cue('impact');return;
    }
    damageHero(now);cue('impact');
    if(!heroHp){action.hidden=turnMirror.hidden=true;failLevel(2);}
    else toast('红光扫过时，跳跃、闪避或开石甲');
  }
  function sweep(now){
    const cycle=state.time%7;
    const active=!state.solved&&!(hall===2&&state.tide>0);
    art.sweep.visible=art.warning.visible=false;
    if(!active||cycle<2.5)return;
    const z=1.9-(Math.max(cycle-3.5,0)/3.5)*3.35;
    const x=hall===2?-2.1:-10.3;
    connect(cycle<3.5?art.warning:art.sweep,V(x,.54,z),V(10.3,.54,z));
    if(cycle>=3.5&&pos().x>=x&&pos().y<.71&&Math.abs(axisZ()-z)<.48)contact(now);
  }
  function sight(pillar){
    if(hall===1){
      if(!state.broken)pillar(wall.x,centre+wall.z,wall.half,3.51);
    }else if(hall===2){
      pillar(0,centre-8,1.15,5.95);
      pillar(7,centre-8,1.25,5.6);
    }else{
      for(const [x,z] of emitters)pillar(x,centre+z,1,3);
      for(const x of [-6,0,6])pillar(x,centre-5,1.04,3.21);
    }
  }
  function move(dx,dz){
    const p=pos();
    function step(x,z){
      x=THREE.MathUtils.clamp(x,-9.65,9.65);
      z=THREE.MathUtils.clamp(z,-11.56,11.15);
      if(z<-10.78&&(state.open<.88||Math.abs(x)>1.36))z=-10.78;
      if(Math.hypot(p.x-x,axisZ()-z)<1e-6)return 0;
      if(hall===2){
        if(!state.tide&&state.walls.some(w=>surfaceContains(w,x,z,.54)))return 0;
        if(!state.primed&&x<-2.9&&z<-1.14&&axisZ()>=-1.14){
          const now=battleClock.now();
          if(!(wardCharges&&now<shieldUntil)){
            if(state.safe<=0){toast('三层光幕 · 先开石甲');state.safe=.8;}
            return 0;
          }
          if(!--wardCharges)shieldUntil=0;
          cue('impact');
        }
        if(state.tide){
          const i=padAt(x,z,footSupportRadius);
          if(i>=0&&height(i)>p.y+.035)return 0;
        }
        if(Math.hypot(x-7,z+8)<1.37)return 0;
      }else{
        if(emitters.some(([sx,sz])=>Math.hypot(x-sx,z-sz)<1.22))return 0;
        if([-6,0,6].some(sx=>Math.hypot(x-sx,z+5)<1.18))return 0;
      }
      p.set(x,p.y,centre+z);return 1;
    }
    if(step(p.x+dx,axisZ()+dz))return 1;
    const side=step(p.x+dx,axisZ());
    return step(p.x,axisZ()+dz)||side;
  }

  function setText(el,value){
    if(el.textContent!==value)el.textContent=value;
  }
  function hud(){
    const hint=state.idle>16,guide=state.idle>32;
    let text='',button='',goal='',point=null;
    if(hall===1){
      goal='唤醒 · 双晶 '+prismTargets.filter(t=>t.lit).length+'/2';
      if(lightSolved){text='潮水退去，穿过金色石门。';point=[4.8,-10];}
      else if(lightAligned)text='保持光路稳定，等水晶变成金色。';
      else if(!state.linked&&(state.thawed||Math.abs(mirrors[0].degrees-90)>=5)){
        point=[-2.7,3];text=guide?'把镜 1 转到 90°，让光向上走。':'靠近镜 1，转动滑杆将光送到冰镜。';
      }else if(!state.thawed){point=[-2.7,-4];text='靠近冰镜，用暗焰冲击融化寒冰。';}
      else if(!docked()){
        point=[4.8,art.rail.position.z+1.9];text='走到镜 3 下方，沿金轨推向圆环。';
      }else{
        point=[-2.7,-4];text=guide?'镜 2 试试 '+(prismTargets[0].lit?'105°':'90°')+'，让光停一会儿。':
          prismTargets[1].lit?'转动镜 2，让镜 3 把光送向右侧。':'转动镜 2，照亮上方水晶。';
      }
      if(!state.broken&&distance(wall.x,wall.z)<3.85&&distance(-2.7,-4)>3.12)text='金色裂墙有回声，试试震地重击。';
    }else if(hall===2){
      goal='潮汐 · '+(state.solved?'已开门':state.tide?'浮台 '+(state.anchor+1)+'/5':'低水位');
      if(distance(0,5)<2.06&&grounded&&!state.solved&&(state.tide===0||state.tide===1)){
        button=state.raised?'↓  降低水位':'↑  升起浮台';
      }
      if(state.solved){point=[0,-11];text='天镜已亮，走进高台上的石门。';}
      else if(!state.primed){point=[-6.5,-5];text='从左边绕行，开石甲穿过红光，踩亮潜镜。';}
      else if(!state.raised){point=[0,5];text='站上潮闸升水。留意水底的星屑。';}
      else if(state.tide<1)text='水面正把蓝光反射到天镜。';
      else if(state.anchor<4){
        const next=pads[state.anchor+1];point=[next.x,next.z];
        text='从浮台边缘起跳，按编号跳向天镜。';
      }else{point=[0,-8];text=guide?'把天镜转到 120°，将光送向右边。':'转动天镜，照亮右侧金环中的水晶。';}
    }else{
      goal='光谱 · '+seals.map((s,i)=>state.locks&(1<<i)?s:'◇').join(' ');
      const i=nearestLens(),targets=['熄灭','日','月','星','中央'];
      if(i>=0&&grounded&&!state.solved){
        const n=state.routes[i];
        button=names[i]+'　'+targets[n]+' → '+targets[(n+1)%(full()?5:4)];
      }
      if(state.solved){point=[0,-11];text=passed()?'壁画里藏着驿风的眼镜。穿过白光吧。':'穿过白光，前往星轨祭坛。';}
      else if(state.secret&&!stars.has(3)){point=[0,0];text='到中央拾取星屑。';}
      else if(full()){
        if(state.masks[3]===7){point=[0,0];text='站到正中央，让三束光合成白光。';}
        else{
          point=emitters[state.routes.findIndex(n=>n!==4)];
          text=stars.has(3)?'把三座镜台都转向中央。':'三光同照一印有惊喜。转向中央可开门。';
        }
      }else{
        const j=mixtures.findIndex((_,k)=>!(state.locks&(1<<k)));
        const missing=mixtures[j]^state.masks[j];
        point=emitters[[0,1,2].find(k=>missing&(1<<k))];
        text=hint?'只留两色光，试试 '+recipes[j]+'。':i<0?'观察墙上的配方。靠近彩镜，让两色光相遇。':'点按钮切换光路。亮起的印记会保留。';
      }
    }
    setText(progress,goal+'　✦ '+stars.size+'/3');
    setText(tip,text);
    action.hidden=!button;
    if(button)setText(action,button);
    art.hint.visible=hint&&!!point;
    if(art.hint.visible){
      art.hint.position.set(point[0],2.35+state.tide*2.9+Math.sin(state.time*3)*.4,point[1]);
      art.hint.scale.setScalar(4+Math.sin(state.time*4));
    }
  }
  function aim(linked){
    if(!state.linked&&linked)advance();
    state.linked=linked;hud();
  }
  function update(dt,now){
    state.time+=dt;state.idle+=dt;state.safe=Math.max(0,state.safe-dt);
    if(art.water)art.water.material.uniforms.time.value=reduceHeroEffects.matches?0:state.time*.64;
    art.star.rotation.y=.54*Math.sin(state.time*1.83);art.star.position.y=1.21+.23*Math.sin(state.time*2.7);
    if(hall===1){
      if(state.thawed&&state.ice>0){
        state.ice=Math.max(0,state.ice-1.7*dt);
        art.ice.scale.y=state.ice;art.ice.visible=state.ice>0;
      }
      if(state.broken&&distance(-7.55,-7.87)<1.35)collect();
      if(lightSolved)art.water.position.y=Math.max(-.4,art.water.position.y-dt*.41);
    }else{
      if(hall===2)tideStep(dt);else spectrumStep(dt);
      updateMirrorButton();sweep(now);
      if(finished)return;
      if(state.solved){
        state.open=Math.min(1,state.open+dt*.72);
        art.door.position.y=(hall===2?2.85:0)-3.75*state.open;
        art.door.visible=state.open<1;
        if(hall===3){
          art.white.scale.x=art.white.scale.z=1-state.open*.87;
          art.zenith.scale.setScalar(1-state.open*.56);
          if(state.open===1)art.white.visible=false;
        }
        art.light.visible=true;art.light.material.opacity=state.open*(1.12-state.open*.64);
        if(state.open>.88&&axisZ()<-10.97&&Math.abs(pos().x)<1.36&&grounded){
          cross();return;
        }
      }
    }
    hud();
  }
  function note(){
    return passed()?' 三枚星屑映出了那一页画。戴眼镜的男孩给巨人画上了双角，也给他画了一条回家的路。':
      ' 这一程找到了 '+stars.size+' / 3 枚星屑。';
  }
  return {begin,dispose,update,aim,advance,cast,push,move,support,nearCrown,turnCrown,crownAngle,
    interact,cross,retry,note,sight,get picture(){return art?.picture;},get hall(){return hall;},get docked(){return docked();},
    get waterHeight(){return (state?.tide??0)*TIDE;},get frozen(){return !state?.thawed;}};
}

// Optional memory on the west wall. Draw it once on discovery, then reuse the
// very same tapestry for the chapter card, where the small details can be read.
function mirrorMemory(){
  const canvas=document.createElement('canvas');
  canvas.width=928;canvas.height=800;
  const c=canvas.getContext('2d');
  c.scale(2,2);
  const sky=c.createRadialGradient(213,184,12,232,184,278);
  sky.addColorStop(0,'#287e92');sky.addColorStop(.54,'#1c3867');sky.addColorStop(1,'#090e26');
  c.fillStyle=sky;c.fillRect(0,0,464,400);
  c.lineCap=c.lineJoin='round';
  const gold='#ffe0a0',light='#9ffbff',dark='#0b1630';
  function draw(path,fill,stroke,width=1){
    const p=new Path2D(path);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
  }
  function circle(x,y,r,fill,stroke,width){
    c.beginPath();c.arc(x,y,r,0,2*Math.PI);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function star(x,y,r,tint){
    c.save();c.translate(x,y);c.scale(r,r);
    draw('M0 -1 Q0 0 1 0 Q0 0 0 1 Q0 0 -1 0 Q0 0 0 -1',tint);
    c.restore();
  }
  for(let i=0;i<390;i++)circle(i*127.9%464,i*i*1.61%365,.3+i%5*.115,'#fcf6e699');
  for(const r of [137,142,173,176])circle(232,199,r,null,'#ffdc9066',.66);
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24;
    star(232+Math.sin(a)*158,199+Math.cos(a)*158,i%4?2.5:7,gold);
  }
  draw('M27 304 L27 197 Q29 81 232 16 Q435 81 437 197 L437 304 M38 304 V204 Q38 92 232 26 Q426 92 426 204 V304',null,gold,1.3);
  for(let i=0;i<2;i++){
    c.save();if(i){c.translate(464,0);c.scale(-1,1);}
    for(let j=0;j<5;j++){
      const x=j*21,h=215+35*Math.sin(j*8)+j*16;
      c.fillStyle=j%2?'#132446':'#102039';c.fillRect(x,h,21,355-h);
      draw('M'+x+' '+h+' l10 -19 l10 19',dark,'#487487');
    }
    c.restore();
  }
  draw('M0 345 Q63 312 127 327 Q230 296 290 320 Q396 309 464 339 V400 H0Z',dark,'#75bcbd',1.5);
  for(let i=0;i<27;i++)star(25+i*16,341+Math.sin(i*6)*14,1+i%4,light);
  // Horns, empty armour and the red stone in the child's drawing.
  draw('M91 322 L76 272 L88 213 L77 181 L116 163 Q115 124 135 103 Q174 74 211 101 Q241 121 235 170 L268 193 L257 222 L246 246 L263 283 L230 295 L215 266 L219 322 L164 329 L163 299 L149 327Z',dark,light,2);
  draw('M123 153 L110 120 L132 119 L139 104 L191 98 L216 111 L232 142 L220 155 L160 166Z','#254168');
  draw('M159 137 Q97 125 118 69 Q75 115 115 147 L164 158 M197 133 Q256 122 238 80 Q277 124 237 148 L192 157',dark,gold,2.6);
  draw('M125 146 L179 152 L226 141 L204 172 L146 173Z','#060c24',light);
  c.shadowColor='#ff2952';c.shadowBlur=35;
  circle(181,144,13,'#ff3454',gold,2);circle(178,141,4,'#ffdecb');
  c.shadowBlur=0;
  draw('M81 207 Q65 187 94 153 L98 170 L119 140 L124 170 L145 188 L128 220Z M215 182 L239 153 L245 170 L258 165 L272 199 L232 214Z','#162943',gold,2);
  draw('M134 184 L147 212 L154 185 L170 223 L181 189 L198 218 L209 184 M86 243 L126 247 L117 277 L129 309 M216 234 L243 221 M162 289 Q135 260 171 228 Q163 253 192 240 Q210 266 179 285 L183 261 L171 279 L171 253Z',null,light,2);
  // The small artist with glasses, a red scarf and an outstretched hand.
  draw('M283 323 L286 300 L281 270 L265 270 L251 250 L258 243 L275 255 L295 245 L316 246 L334 281 L325 287 L318 274 L319 299 L329 319 L309 322 L300 298 L298 324Z','#122342',gold,2);
  draw('M280 228 Q279 199 310 204 Q338 208 326 236 Q319 253 291 245Z','#52334b',gold,1.7);
  draw('M276 217 L282 200 L293 202 L293 195 L302 199 L316 194 L315 200 Q341 200 329 232 L320 216 L290 220 L282 231Z',dark,gold,1.6);
  for(const x of [290,313])circle(x,231,10,dark,light,2.1);
  draw('M300 231 H303 M285 247 L314 244 L320 253 Q344 270 373 246 Q365 283 313 262 L289 256Z','#c8344b','#ffae82',1.5);
  c.shadowColor='#ffd668';c.shadowBlur=27;
  for(const [x,y,r] of [[254,242,22],[346,138,10],[320,112,8],[304,152,6]])star(x,y,r,'#fff2b0');
  draw('M254 242 L304 152 L320 112 L346 138 L304 152',null,'#fff0c599',.85);
  c.shadowBlur=0;
  c.fillStyle=gold;c.textAlign='center';c.font='bold 15px serif';
  c.fillText('✦    驿 风 的 画    ✦',232,375);
  return canvas;
}

;
// The deeper rooms share an on-demand scene. Its geometry and materials
// are owned by the room and released whenever the lifecycle leaves it.
const deepCenters={5:-130,6:-164,7:-198,8:-232,9:-290,10:-385};
let deepRoom=null;
const nestCombat={damage:1,slamRange:3.75,slamStun:1800,flameStun:530,flameRange:7.15};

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
  const palette=level===9?[0x354469,0xc7823a,0xffdb87]:level===5?[0x313951,0xc48242,0xffcc71]:
    level===6?[0x232a52,0x7552b9,0x81fff3]:[0x3d354e,0x85556d,0xff9764];
  room.stone=depthMaterial(room,new THREE.MeshStandardMaterial({color:palette[0],roughness:.86}));
  weatherStone(room.stone,.038);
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
  deepRoom.maps?.forEach(map=>map.dispose());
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
        gl_FragColor=vec4(col+vec3(.004,.049,.10)*line,1.);
        #include <colorspace_fragment>
      }`}));
  room.pool=pool;
  put(group,new THREE.PlaneGeometry(80,90),pool,0,-5.7,0).rotation.x=-Math.PI/2;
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
    room.controls.push({x,z,y,label:'点亮 '+(index+1)+' 道刻纹的晶塔',used:()=>state.lit,activate:()=>{
      if(room.crystals.slice(0,index).some(c=>!c.lit)||(index===2&&!room.paired)){
        toast('循青色印记返回，先解开前面的封印。');return;
      }
      state.lit=true;gem.material=pedestal.material=light;
      room.checkpoint={x,z,y};
      cue('depth-chime');
      toast(['第一道桥正在升起，原路跳回岔口。','镜像苏醒了！跳上前方的双印台。','出口晶桥正在升起。'][index]);
    }});
  }
  room.sealColors={jade,white,amber,lilac};
  room.paired=false;room.hold=0;room.focus=0;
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
  room.seals=[room.seal.x,axis*2-room.seal.x].map((x,i)=>{
    const seal=ring(group,x,4.52,room.seal.z,.82,.102,i?lilac:amber);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3;
      depthBox(decor,.14,.07,.14,x+Math.cos(a),4.52,room.seal.z+Math.sin(a),i?lilac:amber).rotation.y=.785;
    }
    halo(decor,x,4.51,room.seal.z,3,i?mist:aura);
    return seal;
  });
  room.secret=false;
  const [sx,sz,,,sy]=crystalPlatforms[13];
  const relic=put(group,new THREE.OctahedronGeometry(.64),amber,sx,sy+1.35,sz);
  room.relic=relic;
  ring(decor,sx,sy+1.35,sz,1,.045,gold).rotation.x=0;
  room.controls.push({x:sx,z:sz,y:sy,label:'拾取星核 · 返回入口',used:()=>room.secret,activate:()=>{
    room.secret=true;relic.visible=false;resetInput();
    hero.position.set(0,0,room.z+13);
    cue('crystal');toast('发现隐藏星核！星光会陪你走到出口。');
  }});
  room.crown=ring(group,0,0,0,.55,.04,amber);
  room.gateBase=5.1;
  room.gate=depthGate(room,crystalGateZ,-.8);
  for(const r of [2.63,3.04])ring(decor,-.8,7.3,crystalGateZ-.3,r,.07,gold).rotation.x=0;
  for(const sign of [-1,1])cluster(-.8+sign*3.3,3,crystalGateZ,6,false);
  mergeByMaterial(decor,false,false);
  hero.position.set(0,0,room.z+13);
  toast('第六关 · 幻影晶窟');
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
  room.pool.uniforms.t.value=t;
  room.dust.position.y=.47*Math.sin(t*.7);
  room.dust.position.x=.6*Math.sin(t*.32);
  room.relic.rotation.y=t*1.4;
  room.crown.visible=room.secret;room.crown.position.set(p.x,p.y+3.85+.08*Math.sin(t*3),p.z-room.z);
  for(const item of room.crystals){
    item.gem.rotation.y+=dt*(item.lit?1.12:.52);
    item.beacon.position.y=.08*Math.sin(t*2.5);
  }
  const lit=room.crystals.filter(item=>item.lit).length;
  const falling=updateDepthFall(dt);
  const mirror=lit===2&&!room.paired;
  const nearby=Math.hypot(p.x-7,p.z-room.z+9)<6;
  room.focus+=((mirror&&nearby?1:0)-room.focus)*(1-Math.exp(-dt*5));
  room.twin.visible=mirror&&nearby&&!falling;
  room.twin.position.set(2*room.axis-p.x,p.y,p.z-room.z);
  room.twin.rotation.y=-hero.rotation.y;
  if(!room.paired)room.seals.forEach(seal=>{seal.visible=mirror;});
  if(mirror){
    const {jade,white,amber,lilac}=room.sealColors;
    const s=room.seal;
    const aligned=!falling&&grounded&&Math.abs(p.y-s.y)<.06&&Math.hypot(p.x-s.x,p.z-room.z-s.z)<.87;
    room.hold=aligned?room.hold+dt:0;
    if(room.hold>=.52){
      room.paired=true;room.checkpoint={x:7,y:s.y,z:-9};
      cue('depth-chime');toast('双印共鸣 · 左侧晶桥正在升起');
    }
    for(const seal of room.seals){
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
  if(room.shownProgress!==statusKey){
    room.shownProgress=statusKey;
    room.paths.forEach((path,index)=>{path.visible=index===lit;});
    room.crystals.forEach((item,index)=>{item.beacon.visible=index===lit;});
    tip.textContent=['沿青色光环跳跃，靠近晶塔点亮。金边小径藏有星核。','回到岔口，穿过升起的晶桥，跳向第二塔。',
      room.paired?'跨过晶桥，跳上第三座晶塔。':'跳到双印台，在金环内站稳，让分身踩中紫环。','沿最后一道晶桥走进金环石门。'][lit];
    progress.textContent='第 6 / 10 关 · 晶塔 '+lit+' / 3'+(room.secret?' · 星核 ✦':'');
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
      void main(){
        float f=sin(p.x*.93+sin(p.y*1.33+time))+cos(p.y*1.8+sin(p.x*.77-time));
        float heat=.5+.5*sin(f*2.+sin(p.x*3.1+p.y)+cos(p.y*3.-time));
        vec3 bright=mix(vec3(1.,.24,.022),vec3(.29,.35,1.),phase);
        vec3 col=vec3(.067,.018,.04)+bright*(.24*heat+.72*pow(heat,6.));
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
    map,bumpMap:map,bumpScale:.065,roughness:.78,metalness:.08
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
const nestRadius={pillar:.82,pulse:8.1,shards:4.98,magma:10};
function nearNestPillar(room,x,z,r){
  return room.pillars.some(p=>Math.hypot(x-p.x,z-p.z)<nestRadius.pillar+r);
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
  for(let i=0;i<3;i++){
    const a=offset+i*Math.PI*2/3+(Math.random()-.5)*.44,r=4.8+Math.random()*1.6;
    const x=r*Math.cos(a),z=r*Math.sin(a);
    room.pillars.push({x,z});
    const place=(geometry,material,y)=>{
      const mesh=new THREE.Mesh(geometry,material);
      mesh.position.set(x,y,z);room.decor.add(mesh);return mesh;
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
        float heat=max(veins*erupted,rim);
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
    if(Math.hypot(hero.position.x-p.x,hero.position.z-room.z-p.z)<nestRadius.magma)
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
  const spawn=room.spawn=new THREE.Group();room.group.add(spawn);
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
  const target=room.spawn.visible?room.spawn.position:p;
  const x=target.x-hero.position.x,z=target.z+room.z-hero.position.z;
  const weight=room.open?0:Math.min(.42,3.15/Math.max(1,Math.hypot(x,z)));
  const blend=room.focus?1-Math.exp(-dt*7):1;
  room.focus??=new THREE.Vector2();
  room.focus.x+=(weight*x-room.focus.x)*blend;
  room.focus.y+=(weight*z-room.focus.y)*blend;
  const shift=molten.uniforms.phase;
  shift.value=THREE.MathUtils.lerp(shift.value,(room.phase||room.spawn.visible)?1:0,Math.min(1,dt*4));
  vein.color.setHex(room.open?0x85ffcf:0xffb34d);
  if(!room.open)vein.color.lerp(room.ice,shift.value);
  embers.material.color.copy(vein.color);
  if(!reduceHeroEffects.matches){
    molten.uniforms.time.value+=dt*.42;
    embers.rotation.y+=dt*.032;
    embers.position.y=.38*Math.sin(now*.001);
    room.spawn.rotation.y+=dt*1.5;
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
function enterNestRoom(){
  const room=deepRoom=buildDepthRoom(7);
  const {decor,group}=room;
  room.bounds={halfWidth:16.3,gate:-19.05,near:17.8};
  buildNestTerrain(room);
  buildNestSignals(room);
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
  room.phase=0;
  room.enemies=[{kind:'ram',body:nestEnemy(room,'ram'),hp:3},
    {kind:'pulse',body:nestEnemy(room,'pulse'),hp:4}];
  room.enemies[1].body.visible=false;
  room.grace=performance.now()+1300;
  heroHp=hpMax;
  refreshHealth();
  hero.position.set(0,0,room.z+9.8);
  skills.style.display='';
  aimMarker.visible=true;
  beginNestPhase(0,performance.now());
  updateNestSignals(room,0,performance.now());
  mergeByMaterial(decor,true,false);
  toast('第七关 · 深渊兽巢');
}
function beginNestPhase(phase,now){
  const room=deepRoom;
  room.phase=phase;
  room.wasCounter=false;
  showCounterWindow(room,false);
  const beast=room.enemy=room.enemies[phase];
  if(phase&&room.spawn.visible)beast.body.position.set(room.spawn.position.x,0,room.spawn.position.z);
  else beast.body.position.set(phase?1.8:0,0,phase?-6:-2);
  room.spawn.visible=false;
  beast.body.visible=true;
  beast.windup=phase?1070:800;beast.mode='pursue';beast.until=now+1100;beast.slide=0;beast.turn=0;
  tip.textContent=phase?'跳黄环、逃紫圈。红色岩浆蓄力时靠近猎兽用震地打断。':
    '岩角兽免疫攻击！引它撞蓝晶柱，出现晕脸时用暗焰。';
  showNestStatus();
}
function showNestStatus(){
  if(deepRoom.slice)return crystalStatus(deepRoom);
  const room=deepRoom;
  progress.textContent=room.open?'第 7 / 10 关 · 两重守卫已击退 · 穿过石门':
    '第 7 / 10 关 · 守关 '+(room.phase+1)+' / 2 · 守卫 '+room.enemy.hp+' · 生命 '+heroHp+' / '+hpMax;
}
function moveNest(dx,dz){
  const room=deepRoom,p=hero.position,enemy=room.enemy;
  const {halfWidth,gate,near}=room.bounds;
  const x=THREE.MathUtils.clamp(p.x+dx,-halfWidth,halfWidth);
  const z=THREE.MathUtils.clamp(p.z-room.z+dz,gate-.25,near);
  if(z<gate+1.45&&(!room.open||room.gate.position.y<=4.2||Math.abs(x)>1.16)) return 0;
  const allowed=(a,b)=>(room.slice?!atSliceAltar(a,b,.4):nestInside(a,b,.43)&&!nearNestPillar(room,a,b,.43))&&(!enemy.hp||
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
  if(ram&&(feedback!=='flame'||enemy.mode!=='stun'||now>=enemy.until)){
    if(feedback)toast('引它撞蓝晶柱，晕脸出现时用暗焰！');
    return;
  }
  if(feedback)combatContact(feedback,enemy.body.position.x,room.z+enemy.body.position.z,now);
  enemy.hp=Math.max(0,enemy.hp-damage);
  // A flame hit never shortens or renews the pillar's two-second window.
  const casting=enemy.mode==='warn'&&enemy.attack==='magma';
  if(casting&&enemy.hp&&!shove){showNestStatus();return;}
  if(casting){
    room.lava.visible=false;
    if(enemy.hp)toast('地核岩浆已打断！');
  }
  if(!ram){enemy.mode='stun';enemy.until=now+stun;}
  room.arrows.visible=room.attackClock.visible=false;
  room.line.visible=room.ring.visible=room.zone.visible=room.sweep.visible=false;
  if(!enemy.hp){
    room.dizzy.visible=room.lava.visible=false;room.lavaTick=0;
    shatter(enemy.body.position.x,room.z+enemy.body.position.z,now,0xa0edff);
    cue('shatter');
    enemy.body.visible=room.beastShade.visible=false;
    showCounterWindow(room,false);
    enemy.slide=0;
    cue('crystal');
    if(room.phase===0){
      room.nextPhase=now+1250;
      // Aim back through the centre, keeping the arrival within sight from the rim.
      const x=hero.position.x,z=hero.position.z-room.z;
      const inward=Math.atan2(-z,-x);
      for(let i=0;i<16;i++){
        const a=inward+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/8;
        const sx=x+8.1*Math.cos(a),sz=z+8.1*Math.sin(a);
        if(nestInside(sx,sz,1.6)&&!nearNestPillar(room,sx,sz,1.5)){
          room.spawn.position.set(sx,.09,sz);break;
        }
      }
      room.spawn.visible=true;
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
    if(Math.hypot(x,z)<nestCombat.slamRange)hitNestEnemy(0,now,nestCombat.slamStun,true);
    return;
  }
  flameEffect(now);
  const fx=-Math.sin(hero.rotation.y),fz=-Math.cos(hero.rotation.y),ahead=x*fx+z*fz;
  if(ahead>.23&&ahead<nestCombat.flameRange&&Math.abs(x*fz-z*fx)<1.1){
    hitNestEnemy(nestCombat.damage,now,nestCombat.flameStun);
  }
}
function nestAttack(now,contact,lava=false){
  if(brawl.evade(now))return;
  const room=deepRoom;
  if(now<shieldUntil&&wardCharges>0){
    if(--wardCharges===0)shieldUntil=0;
    if(contact)hitNestEnemy(1,now,1450,false,null);
    combatContact('ward',hero.position.x,hero.position.z,now);
    haptic([20,30,35]);
    cue('impact');
    return true;
  }
  if(!lava&&now<room.grace) return;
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
  updateNestLava(deepRoom,now);
  if(!finished)advanceNestCombat(dt,now);
  if(stage===7)updateNestSignals(deepRoom,dt,now);
}
function advanceNestCombat(dt,now){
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
  if(enemy.mode==='stun'||enemy.mode==='recover'){
    if(now>=enemy.until){
      enemy.mode='pursue';enemy.until=now+775;
      showCounterWindow(room,false);
      room.wasCounter=false;
      tip.textContent=enemy.kind==='ram'?'引它撞蓝晶柱，晕脸出现时用暗焰！':'跳黄环、逃紫圈，震地打断岩浆。';
    }
  }else if(enemy.mode==='warn'){
    paintDepthWarning(room,enemy.attack??(enemy.kind==='ram'?'charge':'pulse'),now);
    if(now>=enemy.until){
      room.line.visible=room.ring.visible=false;
      room.zone.visible=room.sweep.visible=false;
      if(enemy.attack==='magma'){
        enemy.mode='recover';enemy.until=now+1120;
        room.lavaStart=now;room.lavaTick=1;
        room.lava.material.uniforms.erupted.value=1;
        cue('impact');toast('地核岩浆 · 快离开红区！');
      }else if(enemy.attack==='shards'){
        enemy.mode='recover';enemy.until=now+1120;
        nestShardEffect(room.zone.position.x,room.z+room.zone.position.z,now);
        if(Math.hypot(hero.position.x-room.zone.position.x,hero.position.z-room.z-room.zone.position.z)<nestRadius.shards)nestAttack(now,false);
      }else if(enemy.attack==='sweep'){
        enemy.mode='recover';enemy.until=now+1250;
        nestSweepEffect(p.x,room.z+p.z,enemy.body.rotation.y,now);
        if(range<2.65&&(range<.6||(x*enemy.vx+z*enemy.vz)/range>.16))nestAttack(now,true);
      }else if(enemy.kind==='ram'){
        enemy.mode='charge';enemy.until=now+530;
        monsterRelease(false,p.x,room.z+p.z,Math.atan2(enemy.vx,enemy.vz),now);
      }else{
        enemy.mode='recover';enemy.until=now+1150;
        monsterRelease(true,p.x,room.z+p.z,0,now,nestRadius.pulse);
        if(range<nestRadius.pulse&&hero.position.y<shockwaveHeight)nestAttack(now,false);
      }
    }
  }else if(enemy.mode==='charge'){
    const dx=enemy.vx*9.8*dt,dz=enemy.vz*9.8*dt;
    if(nearNestPillar(room,p.x+dx,p.z+dz,.88)){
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
      if(reached)nestAttack(now,true);
    }
  }else if(range>.001){
    const spell=['pulse','shards','magma'][enemy.turn%3];
    const trigger=enemy.kind==='ram'?5.55:spell==='pulse'?7.8:spell==='shards'?6.8:3.6;
    enemy.body.rotation.y=Math.atan2(x,z);
    if(range>trigger)moveNestEnemy(enemy,x/range*1.92*dt,z/range*1.92*dt);
    else if(now>=enemy.until){
      enemy.vx=x/range;enemy.vz=z/range;
      enemy.attack=enemy.kind==='ram'?(range<2.65&&enemy.turn%2?'sweep':'charge'):spell;
      enemy.turn++;
      enemy.windup=enemy.kind==='ram'?800:spell==='magma'?1500:1070;
      enemy.mode='warn';enemy.until=now+enemy.windup;
      if(enemy.attack==='magma'){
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
  world.add(key,new THREE.HemisphereLight(0xc9e7ff,0x62404f,1.65));
  const giant=bridgeGiant(world,pixelMap);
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
      journey.complete(5);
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
    giant.draw(state,direction);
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
    // The original rig stays in the 3D scene throughout the bridge.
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
  return {state,giant,platforms,foes,mushrooms,caches,spinners,shots,floorBarrier,input,syncJump,tick,retry,frame,dispose,clearForgeInput};
}

// Star clock hall. All distances are local to the room, including the sweep.
const clockTrials=[
  {z:0,limit:4,pads:[[-4.6,1.6],[4.6,-1.6]],hint:'踩青环启动星钟，再赶到金环。'},
  {z:-17,limit:3.5,pads:[[4.6,1],[-4.6,-1]],hint:'踩青环后，跳过断口去金环。'},
  {z:-34,limit:5,pads:[[-4.6,2],[0,-3],[4.6,2]],hint:'青 → 紫 → 金，跳过红色扫光！'}
];
const clockExit=-46;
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
    const d=i===2?8:6,mid=z-5.5-d/2;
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
  r.gate=depthGate(r,clockExit);
  for(const rad of [2.65,3.1])ring(decor,0,2.1,clockExit-.35,rad,light).rotation.x=0;
  mergeByMaterial(decor,false,false);
  toast('第九关 · 星钟回廊');
  updateClockHall(0);
}
function moveClockHall(dx,dz){
  const r=deepRoom,p=hero.position;
  if(r.fall)return 0;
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
  const status='第 9 / 10 关 · 星钟 '+r.done+' / 3'+(r.step?' · '+r.time.toFixed(1)+' 秒':'');
  if(progress.textContent!==status)progress.textContent=status;
  const hint=r.done===3?'沿金色箭头穿过星门。':r.checkpoint.z>trial.z+5?'沿星桥前进，寻找下一座青环。':
    !r.step?trial.hint:r.done===2&&r.step===1?'先去紫环，起跳越过红光！':'赶到金环，让星钟鸣响！';
  if(tip.textContent!==hint)tip.textContent=hint;
  if(r.done===3){
    r.open=liftDepthGate(r,dt);
    if(!falling&&grounded&&r.open&&z<clockExit)completeLevel(9);
  }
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
    lamp.gem.visible=i<=r.lit;
    if(i===2)lamp.gem.scale.y=r.window>0?2.4:1.5;
    lamp.band.scale.setScalar(i===r.lit?1+.05*Math.sin(r.time*5):1);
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
    r.escort=true;cue('crystal');toast('带驿风沿金环回家，避开红圈！');
  }
  if(!r.escort){
    r.kid.rotation.y=Math.atan2(x,z);
    r.poseKid(0,r.lit===3);
  }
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
      r.way++;cue('depth-chime');
      r.portal.visible=r.way>=2;
      if(r.way===homeRoute.length){completeLevel(10);return;}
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
