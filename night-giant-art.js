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
  nightLight.reset();
  nightInk.nightDanger.value=0;
  renderer.render(scene,portrait);
  if(expedition.afterword){
    // Frame the live portrait with the ten lights the player carried home.
    const page=document.createElement('canvas');
    page.width=renderer.domElement.width;page.height=renderer.domElement.height;
    const c=page.getContext('2d'),w=page.width,h=page.height,s=Math.min(w,h);
    c.drawImage(renderer.domElement,0,0);
    c.strokeStyle='#ffe6ab';c.lineWidth=s*.003;
    c.strokeRect(.036*s,.036*s,w-.072*s,h-.072*s);
    c.shadowBlur=s*.022;c.shadowColor='#ffac3e';c.fillStyle='#fff6c9';
    for(let i=0;i<10;i++){
      const a=i*Math.PI*2/10;
      const x=w*(.5+.421*Math.cos(a)),y=h*(.5+.423*Math.sin(a));
      c.beginPath();
      for(let j=0;j<8;j++){
        const d=j%2?s*.006:s*.025;
        c.lineTo(x+d*Math.sin(j*Math.PI/4),y+d*Math.cos(j*Math.PI/4));
      }
      c.fill();
    }
    return page.toDataURL('image/jpeg',.94);
  }
  return renderer.domElement.toDataURL('image/jpeg',.94);
}

// Draw four small, nearest-filtered sprite sheets. The boots, limbs and
// armour share joint coordinates, including the raised fist on ascent.
function bridgeGiant(world,pixelMap,form=0){
  const cell=52,frames=8;
  const palette=[
    ['#151331','#292449','#414674','#747eb3','#c9e3ff','#138cff','#75fcff','#ff3e42'],
    ['#31122e','#641b40','#a83036','#f36431','#ffdc8e','#fba921','#fff5ab','#7aebff'],
    ['#101936','#193c65','#326490','#72abc7','#ddfaff','#36dcdf','#e8ffff','#72ffff'],
    ['#1c123c','#42235a','#754ca2','#ab7ad0','#e8c5fa','#f89868','#ffe59a','#ff90fe']
  ][form];
  const [shadow,deep,low,mid,high,light,soul,eye]=palette;
  const ink='#0c0b22',brass='#b67542',gold='#ffd477';
  const map=pixelMap(cell*frames,cell,rect=>{
    for(let i=0;i<frames;i++){
      const pixels=Array.from({length:cell},()=>[]);
      const rise=i===5,air=rise||i===6;
      const bob=[0,-1,0,-1,0,-1,0,3][i],step=[0,-4,-1,4,1,-5,4,0][i];
      function fill(c,x,y,w,h){
        for(let j=Math.round(y);j<Math.round(y+h);j++)if(pixels[j]){
          for(let k=Math.round(x);k<Math.round(x+w);k++)if(k>0&&k<cell-1)pixels[j][k]=c;
        }
      }
      function line(c,x,y,u,v,w=1){
        const d=Math.max(1,Math.abs(u-x),Math.abs(v-y));
        for(let t=0;t<=d;t++)fill(c,x+(u-x)*t/d-(w>>1),y+(v-y)*t/d-(w>>1),w,w);
      }
      function plate(c,x,y,w,h,b=2){
        for(let j=0;j<h;j++){
          const cut=Math.max(0,b-Math.min(j,h-1-j));
          fill(c,x+cut,y+j,w-2*cut,1);
        }
      }
      // Trailing scarf, fox tails, or swept feathers.
      if(form===1||form===3){
        for(let j=0;j<3;j++){
          const y=17+j*6+bob,x=3+j*2;
          line(low,21,28+bob,x,y+(form===1?10:-9),5);
          line(light,20,27+bob,x,y+(form===1?9:-10),2);
          line(soul,x,y+(form===1?10:-9),x-2,y+(form===1?7:-12),2);
        }
      }
      for(const d of [1,-1]){
        const stride=air?4:Math.round(Math.abs(step)*.75);
        const x=25+d*(7+stride),y=50-(air?(d<0?10:1):d*step>0?4:0);
        line(shadow,25+d*5,30+bob,x,y-6,10);
        line(low,24+d*5,32+bob,x-2,y-6,6);
        plate(ink,x-5,y-12,10,12);
        plate(low,x-4,y-11,8,9);
        fill(mid,x-3,y-10,3,6);fill(light,x-4,y-9,7,2);
        plate(deep,x-5,y-6,13,6,1);
        fill(mid,x-3,y-6,8,2);fill(high,x+3,y-5,3,1);
        fill(shadow,x-4,y-2,11,2);
      }
      function arm(d){
        const up=rise&&d<0;
        const x=25+d*15+(air?d:0),y=up?8:30+bob+Math.round(d*step*.91);
        line(shadow,25+d*11,21+bob,x,y,9);
        plate(deep,x-5,15+bob,11,11);
        plate(mid,x-4,15+bob,9,6);fill(high,x-3,15+bob,5,2);
        line(high,x-2,16+bob,x+d*3,12+bob,2);
        line(light,x-3,19+bob,x+3,21+bob,2);
        plate(ink,x-5,y-5,11,13);
        plate(low,x-4,y-4,9,10);
        fill(mid,x-3,y-3,5,5);fill(light,x-4,y-2,9,2);fill(soul,x-2,y-2,4,1);
        for(let j=-3;j<=3;j+=3)fill(j===0?mid:deep,x+j,y+2,2,4);
        if(form===2)plate(soul,x-5,y,11,3,1);
      }
      if(form===3){
        for(const k of [0,1,2])line(gold,36,19+bob,49-k,8+bob+k*5,3);
      }
      if(form===1){
        for(const k of [0,1])line(gold,13,36+bob,1+k*2,22+bob+k*9,3);
      }
      arm(1);
      plate(shadow,14,16+bob,24,14,3);
      plate(low,17,23+bob,18,12,3);
      plate(mid,15,17+bob,22,8,3);
      for(const d of [-1,1]){
        line(high,26+d*9,18+bob,26+d*3,21+bob,2);
        line(deep,26+d*9,22+bob,26+d*3,26+bob,3);
        line(light,26+d*8,24+bob,26+d*4,28+bob,2);
        line(gold,26+d*7,18+bob,26+d*6,22+bob,2);
      }
      plate(ink,23,22+bob,7,9);
      line(light,26,23+bob,26,28+bob,3);fill(soul,25,25+bob,3,3);
      fill(deep,18,32+bob,16,3);fill(brass,19,32+bob,14,1);
      plate(gold,24,31+bob,5,4,1);
      const h=7+bob;
      plate(ink,17,h,20,14,4);
      plate(low,18,h,18,12,4);
      plate(mid,19,h,15,6);fill(high,22,h,9,1);
      for(const d of [-1,1]){
        const x=27+d*7;
        if(form===1){
          for(let j=0;j<9;j++)fill(j<3?gold:mid,x+d*2-j/2,h-4+j,1+j,1);
        }else if(form===2){
          line(high,x,h+6,x+d*5,h-2,4);line(light,x,h+4,x+d*4,h-2,2);
          line(high,x-d*3,h+2,x-d*3,h-4,2);
        }else if(form===3){
          line(gold,x,h+5,x+d*4,h-2,3);line(soul,x,h+7,x+d*7,h+3,2);
        }else{
          line(shadow,x,h+7,x+d*5,h+3,5);
          line(mid,x,h+6,x+d*5,h+2,4);
          line(mid,x+d*5,h+2,x+d*4,h-4,3);
          line(high,x+d*3,h+3,x+d*4,h-4);
          fill(high,x+d*4,h-5,1,2);
        }
      }
      // One central eye and a heavy, lit brow, turned slightly to the right.
      plate(ink,19,h+5,17,6,1);
      if(!form){
        plate('#8c1737',24,h+4,9,9);
        plate(eye,25,h+5,7,7);
        fill('#fff79e',27,h+6,3,4);fill('#fff',27,h+6,2,2);
      }else{
        line(eye,21,h+6,25,h+8,2);line(eye,34,h+6,30,h+8,2);
        line(gold,27,h+3,27,h+7,2);
      }
      arm(-1);
      for(let y=0;y<cell;y++)for(let x=0;x<cell;x++){
        const c=pixels[y][x];
        if(c||pixels[y][x-1]||pixels[y][x+1]||pixels[y-1]?.[x]||pixels[y+1]?.[x])
          rect(c||ink,cell*i+x,y,1,1);
      }
    }
  });
  map.repeat.x=1/frames;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:false,alphaTest:.5,toneMapped:false}));
  sprite.name=['夜巨人','赤焰狐','霜铠骑士','星羽游侠'][form];
  sprite.center.set(.5,0);sprite.visible=false;
  world.add(sprite);
  const tint=new THREE.Color(0xff3530);
  function draw(state,direction){
    sprite.visible=(state.card?(state.form||1):0)===form;
    if(!sprite.visible)return;
    const pose=!state.on?(state.vy>0?5:6):state.land>0?7:direction?1+Math.floor(state.elapsed*11)%4:0;
    sprite.position.copy(hero.position);
    const stretch=reduceHeroEffects.matches?0:state.on?
      (state.land>0?-.12*Math.sin(Math.PI*state.land/.24):.016*Math.sin(state.elapsed*(direction?22:3))):
      THREE.MathUtils.clamp(state.vy*.009,-.055,.08);
    sprite.scale.set(3.28*hero.scale.x*(1-stretch*.6),3.28*hero.scale.y*(1+stretch),1);
    sprite.material.rotation=state.on?0:-stretch*state.facing;
    map.repeat.x=state.facing/frames;
    map.offset.x=(pose+(state.facing<0?1:0))/frames;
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
  if(modern)inlayCourt(c,level,width,depth,metal,fire);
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
  radiance?.floor(relief,width,depth,center);
  const paving=new THREE.Mesh(new THREE.PlaneGeometry(width,depth),relief);
  paving.receiveShadow=true;
  paving.rotation.x=-Math.PI/2;paving.position.set(0,.016,center);group.add(paving);
  const basic=color=>new THREE.MeshBasicMaterial({color});
  const brass=basic(metal),lit=basic(fire),stone=mat(level===2?0x245370:0x343253,.15);
  weatherStone(stone);
  const black=mat(0x171931),gold=mat(0xd98e47,.31);
  radiance?.polish(gold);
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
  const vista=modern?buildVista(level,center,{width,depth,hall,gateX,gateZ:gateZ-center,lift}):null;
  return {
    update(now){
      vista?.frame(now);
      scene.fog.near=orbitDistance+3;scene.fog.far=orbitDistance+28;
      const t=reduceHeroEffects.matches?0:now*.001;
      motes.position.y=.42*Math.sin(t);
      motes.position.x=.53*Math.cos(t*.45);
      halo.opacity=.83+.16*Math.sin(t*3.9);
      for(const {shadow,target} of shadows){
        shadow.visible=target.visible;
        shadow.position.set(target.position.x,.029,target.position.z+.1);
        if(radiance){
          const air=Math.max(0,target.position.y);
          shadow.scale.set(1+.07*air,.81+.12*air,1);
          shadow.material.opacity=.92/(1+.78*air);
          shadow.position.x+=.13+.14*air;
        }
      }
    },
    dispose(){
      vista?.dispose();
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
