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
        if(radiance){
          const air=Math.max(0,target.position.y);
          shadow.scale.set(1+.07*air,.81+.12*air,1);
          shadow.material.opacity=.92/(1+.78*air);
          shadow.position.x+=.13+.14*air;
        }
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

;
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

;
// Stage 5 uses the bridge's fixed substeps and existing controls. Coordinates
// are local to the railway. The vault has its own isolated stretch to the left.
function createSkyKingdom({world,pixelMap,platform,platforms,state,fall,hurt,resetEffects}){
  const clamp=THREE.MathUtils.clamp;
  const entrance=493,center=502;
  const arena=platform(center,edition>=99?15:20,0);
  const flanks=edition>=99?[platform(493.25,2.5,0),platform(510.75,2.5,0)]:[];
  const vault=platform(-36,22,0);
  platform(-41,3,1);
  platform(-37.8,2.1,2.05);
  platform(-34.6,2,3.06);
  // The far side of the forest overpass stays accessible after losing growth.
  platform(65.1,1.8,.99);
  const train=Array.from({length:10},(_,i)=>platform(319.8+i*18,15.6,0));
  const belts=[{x:84,dir:1},{x:121,dir:-1}];
  const presses=[{x:91,offset:0},{x:149,offset:1.6}];
  const cracks=platforms.filter(p=>p.base>0&&p.x>156&&p.x<250);
  // Two optional high routes. They depend only on the standard long jump.
  for(const x of [198,408]){
    platform(x,2.6,.95);
    platform(x+3.35,1.95,1.9,.29);
    platform(x+6.7,1.82,2.9);
    platform(x+10.1,2,3.8);
  }
  const coins=[{x:-34.6,y:4.5},{x:208.1,y:5.1},{x:418.1,y:5.1}];
  const boss={},shot={},spring=44;
  const coils=[344,380,452].map(x=>({x,off:0}));
  const spikes=[132.5,296].map(x=>({x,height:0,warning:false}));
  const drafts=[74.2,190.2];
  let secret=false,revealed=false,fireBuffer=0,fireHeld=false,nextRocket=0,springTime=0;
  const art=kingdomArt({world,pixelMap,state,coins,train,belts,presses,cracks,spring,boss,shot,coils,spikes,drafts});
  const burst=art.burst;
  const count=()=>coins.filter(c=>c.taken).length;
  const canParry=()=>state.x>309&&(!boss.active||boss.phase===1);
  const ready=()=>shot.mode==='aim'&&Math.hypot(shot.x-state.x,shot.y-state.y-1.15)<3.65;
  function clear(){
    revealed=false;
    for(const coin of coins)coin.taken=false;
  }
  function reset(atThrone){
    secret=false;fireBuffer=0;fireHeld=false;nextRocket=1.85;springTime=0;
    shot.mode='off';
    for(const coil of coils)coil.off=0;
    state.draft=false;
    for(const p of cracks){
      p.clock=-1;p.broken=false;p.group.visible=true;
      p.group.position.set(p.x,p.base,0);
    }
    for(const tile of flanks){tile.broken=false;tile.group.position.x=tile.x;tile.group.visible=true;tile.group.position.y=0;}
    boss.siege=null;boss.intro=atThrone?1.6:0;
    art.clear();
    Object.assign(boss,{active:atThrone,phase:1,hp:3,hits:0,mode:'wake',timer:1.8,
      x:center,combo:0,plates:[Infinity,Infinity],wave:-1,waveX:center,flash:0});
    if(atThrone){
      state.powered=false;state.large=false;resetEffects();
      state.shield=1.4;
      cue('depth-roar');
    }
  }
  reset(false);
  function updateDecks(dt){
    for(const p of cracks){
      if(p.clock<0||p.broken)continue;
      p.clock+=dt;
      if(p.clock>1.2){
        if(state.on===p){state.on=null;state.grace=.12;}
        p.broken=true;p.group.visible=false;
        burst(p.x,p.y);cue('depth-gear');
      }else p.group.position.x=p.x+.045*Math.sin(p.clock*48);
    }
    for(const press of presses){
      const t=(state.elapsed+press.offset)%4.6;
      press.warning=t>2.35&&t<3.25;
      press.bottom=6.6*(1-clamp(Math.min((t-3.25)/.28,(4.55-t)/.54),0,1));
    }
    for(const row of spikes){
      const t=(state.elapsed+row.x)%3.75;
      row.warning=t>1.8&&t<2.7;
      row.height=state.frost?0:clamp(Math.min((t-2.7)*6,(3.75-t)*4),0,1);
    }
    for(const c of coils)c.off=Math.max(0,c.off-dt);
    springTime=Math.max(0,springTime-dt);
  }
  function move(dt,speed){
    if(state.on&&state.y===0){
      for(const belt of belts)if(Math.abs(state.x-belt.x)<3.45)speed+=belt.dir*1.6;
    }
    if(boss.mode==='defeat')speed=0;
    const min=secret?-46:boss.active?entrance:1;
    state.x=clamp(state.x+speed*dt,min,secret?-25:511);
  }
  function portal(inside){
    secret=inside;
    Object.assign(state,{x:inside?-45:62,y:0,vy:0,grace:0,jumpBuffer:0,land:.2,
      on:inside?vault:platforms.find(p=>p.x===57&&p.base===0),shield:1.3});
    burst(state.x,1.2);cue('depth-chime');
  }
  function collectStars(){
    for(const coin of coins){
      if(coin.taken||Math.abs(state.x-coin.x)>.91||Math.abs(state.y+1.28-coin.y)>1.02)continue;
      coin.taken=true;
      burst(coin.x,coin.y);cue('crystal');
      state.notice='金星币 '+count()+' / 3 · 已收藏';state.noticeTime=1.6;
    }
  }
  function setMode(mode,seconds){
    boss.mode=mode;boss.timer=seconds;
  }
  function wound(){
    if(state.shield>0)return;
    if(!boss.active){hurt();return;}
    burst(state.x,state.y+1);
    if(--boss.hp===0){fall();return;}
    state.shield=1.6;heroHurtAt=performance.now();cue('impact');
  }
  function launch(){
    // The second volley crosses from the far side: waiting by the launcher
    // can no longer force a point-blank hit with no parry window.
    const far=state.x<502?510:494;
    Object.assign(shot,{mode:'warn',locked:false,x:boss.active?far:state.x+10,y:boss.active?(boss.hits?3.6:6):.75,t:.96});
    cue('sky-alarm');
  }
  // The boss missile pursues, then locks its heading. A returned missile
  // has to reach the boiler before any armour can break.
  function rocket(dt,fire){
    if(shot.mode==='off')return;
    if(shot.mode==='warn'){
      if(!boss.active)shot.x=state.x+10;
      shot.t-=dt;
      if(shot.t<=0){
        shot.mode='aim';shot.t=0;
        shot.dx=-1;shot.dy=0;
      }
      return;
    }
    const returning=shot.mode==='return';
    const dx=(returning?center:state.x)-shot.x,dy=(returning?4.8:state.y+1.15)-shot.y;
    const range=Math.hypot(dx,dy);
    if(returning||boss.active&&!shot.locked){
      shot.dx=dx/Math.max(.01,range);shot.dy=dy/Math.max(.01,range);
      if(range<3.8)shot.locked=true;
    }
    const speed=returning?15:boss.active?(boss.hits?9.7:7.45):8;
    shot.x+=shot.dx*dt*speed;shot.y+=shot.dy*dt*speed;shot.t+=dt;
    if(returning){
      if(range<.7){
        shot.mode='off';hitBoss();
      }
    }else if(fire&&ready()){
      cue('sky-parry');burst(shot.x,shot.y);fireBuffer=0;
      if(boss.active)shot.mode='return';
      else {shot.mode='off';nextRocket=3.2;}
    }else if(Math.abs(dx)<.88&&Math.abs(dy)<1.04){
      shot.mode='off';nextRocket=2.8;wound();
    }else if(shot.t>4.3||shot.y<-.5||(!boss.active&&shot.x<state.x-13)||shot.x<1||shot.x>515){
      shot.mode='off';nextRocket=1.3;
    }
  }
  const hitsNeeded=()=>boss.phase===3?3:2;
  function hitBoss(){
    if(boss.phase===1)boss.plates[boss.hits]=state.elapsed;
    boss.hits++;boss.flash=.46;boss.wave=-1;boss.combo=0;
    burst(boss.phase===1?center:boss.x,boss.phase===1?5:1.3);
    cue('depth-roar');
    if(boss.hits<hitsNeeded()){setMode('recoil',1.3);return;}
    boss.siege=null;
    if(boss.phase===3){
      setMode('defeat',2.4);cue('temple-death');
    }else{
      boss.phase++;boss.hits=0;setMode('break',2.2);
      cue('temple-break');
    }
  }
  function fight(dt,oldY,fire){
    boss.timer-=dt;
    if(edition>=99){
      boss.intro=Math.max(0,boss.intro-dt);
      for(const [i,tile] of flanks.entries()){
        if(boss.phase<i+2)continue;
        const t=boss.mode==='break'&&boss.phase===i+2?2.2-boss.timer:2.2;
        tile.group.position.x=tile.x+(t<1.65&&!reduceHeroEffects.matches ? .07*Math.sin(45*t) : 0);
        if(t>=1.65&&!tile.broken){
          tile.broken=true;
          if(state.on===tile){state.on=null;state.grace=.16;}
          burst(tile.x,.18);cue('fault');
        }
        if(tile.broken){
          tile.group.position.y=-27*(t-1.65)**2;
          tile.group.visible=t<2.17;
        }
      }
      if(boss.siege){
        const s=boss.siege;s.t-=dt;
        if(s.t<=0){
          boss.siege=null;burst(s.x,.24);cue('fault');
          if(Math.abs(state.x-s.x)<1.15&&state.y<.75){wound();return;}
        }
      }
    }
    boss.flash=Math.max(0,boss.flash-dt);
    if(boss.mode==='defeat'){
      if(boss.timer<=0)setMode('won',0);
      return;
    }
    if(boss.mode==='missile'){
      rocket(dt,fire);
      if(shot.mode==='off'&&boss.mode==='missile')setMode('wake',.9);
      return;
    }
    if(boss.mode==='strike'&&boss.timer<=0){
      // In the final phase the first feint and the real slam both send out a wave.
      if(boss.phase===3&&boss.combo===0){boss.wave=0;boss.waveX=boss.x;}
      const decoy=boss.combo<(boss.phase===2?1:1+boss.hits);
      if(decoy){
        boss.combo++;setMode('retract',.4);
      }else{
        setMode('open',boss.phase===2?2.04:2.11);boss.combo=0;
        boss.wave=boss.phase===3?0:-1;boss.waveX=boss.x;
      }
      cue('beast-wave');burst(boss.x,.5);
      if(Math.abs(state.x-boss.x)<1.4){wound();return;}
    }
    if(boss.mode==='open'){
      const dx=Math.abs(state.x-boss.x);
      if(state.vy<0&&oldY>=1.02&&state.y<=1.08&&dx<1.16){
        state.stomps++;state.y=1.08;state.on=null;state.vy=5.4;state.grace=0;
        hitBoss();return;
      }
    }
    if(boss.wave>=0){
      boss.wave+=dt*(boss.hits?5.3:4.5);
      const dx=Math.abs(state.x-boss.waveX);
      if(Math.abs(dx-boss.wave)<.36&&state.y<.58&&state.shield===0){wound();return;}
      if(boss.mode!=='open'&&boss.wave>=6)boss.wave=-1;
    }
    if(boss.timer>0)return;
    if(boss.phase===1){
      launch();setMode('missile',0);
    }else if(boss.mode==='mark'){
      setMode('strike',.32);
    }else{
      // Aim ahead on the last feint. Stay locked during the visible marker.
      const lead=boss.combo&&boss.hits?Math.sign(state.x-boss.x)*1.12:0;
      if(boss.mode==='open')boss.wave=-1;
      boss.x=clamp(state.x+lead,edition>=99?496.5:495,edition>=99?507.5:509);
      if(edition>=99&&boss.phase===3&&boss.combo===0){
        // Fire one secondary rocket at the farther escape lane. Both targets
        // lock now, leaving at least one clear path across the remaining deck.
        boss.siege={x:boss.x+(boss.x>center?-3.9:3.9),t:1.46};
      }
      const delay=edition>=96&&boss.phase===3&&boss.hits>0&&boss.combo===1;
      setMode('mark',delay?1.24:boss.combo?.74:1.14);cue('sky-alarm');
    }
  }
  function step(dt,oldY,firing){
    fireBuffer=Math.max(0,fireBuffer-dt);
    const fire=fireBuffer>0||(!boss.active&&firing);
    if(boss.active){fight(dt,oldY,fire);return;}
    collectStars();
    if(secret){
      if(state.x>=-26)portal(false);
      return;
    }
    if(state.on&&Math.abs(state.x-spring)<.76&&state.y===0&&!springTime){
      state.on=null;state.vy=11.8;state.jumpBuffer=0;state.grace=0;
      springTime=.44;cue('sky-spring');burst(state.x,.3);
    }
    if(state.x>59&&state.x<60.9&&state.vy>0&&state.y>2.66&&state.y<3.7&&!coins[0].taken){
      revealed=true;portal(true);return;
    }
    if(state.on?.clock===-1)state.on.clock=0;
    if(state.on)state.draft=false;
    if(!state.draft&&state.vy>1&&state.y<1.5&&drafts.some(x=>Math.abs(state.x-x)<1.03)){
      state.draft=true;state.vy=Math.max(10.7,state.vy);
      burst(state.x,state.y);cue('sky-spring');
    }
    for(const row of spikes){
      if(row.height>.32&&Math.abs(state.x-row.x)<.77&&state.y<row.height*.86&&!state.shield){hurt();return;}
    }
    for(const c of coils){
      if(c.off||Math.abs(state.x-c.x)>2.95)continue;
      if(fire){c.off=3.5;burst(c.x,.65);cue('sky-parry');}
      else if(Math.abs(state.x-c.x)<.62&&state.y<.86&&!state.shield){hurt();return;}
    }
    for(const press of presses){
      if(Math.abs(state.x-press.x)<1.22&&press.bottom<state.y+2.55&&!state.shield){hurt();return;}
    }
    if(state.x>=entrance&&(state.on===arena||flanks.includes(state.on))){reset(true);return;}
    if(state.x>314&&state.x<486){
      nextRocket-=dt;
      if(shot.mode==='off'&&nextRocket<=0)launch();
      rocket(dt,fire);
    }else{shot.mode='off';nextRocket=1.85;}
  }
  function title(){
    const x=state.x;
    if(boss.mode==='won')return '05 · 王座已解放';
    return '05 · '+(secret?'地下宝库':boss.active?'蒸汽暴君 '+['','Ⅰ','Ⅱ','Ⅲ'][boss.phase]+'  '+(hitsNeeded()-boss.hits)+'/'+hitsNeeded():
      x<78?'云端森林':x<156?'齿轮工厂':x<309?'断裂峡谷':'天空列车');
  }
  function hint(){
    const x=state.x;
    if(boss.active){
      if(edition>=99&&boss.mode==='break')return boss.phase===2?'左舷断裂！快到中间，准备躲避机械臂！':'右舷断裂！靠中，留意橙色导弹！';
      if(boss.siege)return '红柱落拳 · 橙线落弹，找空隙或跳过炮火';
      if(boss.mode==='defeat')return '锅炉熄灭了！晶窟的入口正在打开…';
      if(boss.phase===1)return ready()?'现在按反弹！':'追踪炮弹 · 靠近时按反弹或 F，击碎两层胸甲';
      if(boss.mode==='break')return boss.phase===2?'胸甲碎裂 · 接下来躲开铁拳！':'最后的装甲脱落了 · 跳过冲击波，踩碎炉心！';
      if(boss.mode==='retract')return boss.wave>=0?'佯攻震波 · 跳起，留意下一次锁定！':'佯攻！马上换位，留意下一次锁定';
      if(boss.mode==='open')return boss.phase===2?'铁拳卡住了！跳起来踩发光的铆钉':'迎着金色震波起跳，踩下炉心！';
      if(boss.mode==='recoil')return '命中！再来一次';
      if(edition>=96&&boss.phase===3&&boss.hits&&boss.combo===1&&boss.mode==='mark'&&boss.timer>.74)
        return '金色蓄力 · 先横移，等变红再起跳！';
      const strikes=boss.phase===3?2+boss.hits:2;
      return '追击 '+(boss.combo+1)+'/'+strikes+' · 离开红线，最后一击落地再踩';
    }
    if(state.noticeTime)return state.notice;
    if(secret)return '沿台阶向上收集星币 · 走到右侧光门返回云桥';
    if(x>39&&x<46)return '蓝菇会把你弹上高台 · 追寻金色闪光';
    if(x>52&&x<64&&!coins[0].taken)return '在高架上跳起，顶开星光下的暗砖进入宝库';
    if(presses.some(p=>Math.abs(x-p.x)<6))return '红灯亮时停步 · 压锤抬起后再通过';
    if(belts.some(b=>Math.abs(x-b.x)<4))return '传送带会改变速度 · 逆行时可以跳过';
    if(x>155&&x<172||x>233&&x<250)return '裂纹台阶只能停留一秒 · 连跳越过峡谷';
    if(x>193&&x<209||x>404&&x<419)return '挑战上层浮台 · 连续长跳寻找金星币';
    if(spikes.some(s=>s.x-x>0&&s.x-x<5))return '伸缩棘刺 · 黄灯预警，长跳越过红刺';
    if(drafts.some(d=>d-x>-.6&&d-x<5))return '青色风井 · 在箭头上起跳，乘风跨越断口';
    if(coils.some(c=>!c.off&&c.x-x>0&&c.x-x<6))return '列车电栅 · 按住反弹短路电栅，或长跳越过';
    if(x>303)return ready()?'按反弹挡下火箭！':'从车厢边缘长跳 · 跳过火箭或按住反弹键';
    return '';
  }
  function draw(dt,cameraX,hw,hh){
    art.draw(dt,cameraX,hw,hh,secret,revealed,springTime,ready());
  }
  return {draw,burst,resources:art.resources,clear,reset,step,updateDecks,move,hint,title,canParry,ready,count,
    boss,shot,flanks,coins,presses,cracks,train,belts,coils,spikes,drafts,
    cameraTarget:()=>boss.active?center:secret?clamp(state.x+2,-41,-32):Math.min(center,state.x+2.45),
    buffer(pressed){
      const tapped=pressed&&!fireHeld;
      if(tapped)fireBuffer=.42;
      fireHeld=pressed;
      return tapped;
    },
    cancel(){fireHeld=false;fireBuffer=0;}};
}

// Paint the horizon once. Independent orthographic strips let a portrait phone
// see the whole cloud sea without stretching the castle when it rotates.
function kingdomArt({world,pixelMap,state,coins,train,belts,presses,cracks,spring,boss,shot,coils,spikes,drafts}){
  const ink='#1b1938',iron='#434569',brass='#cf7437',gold='#ffbf54',lit='#fff1b2',
    ice='#89fffa',red='#ff513c',navy='#202e50';
  const clamp=THREE.MathUtils.clamp;
  let seed=861;
  function rand(n){seed=seed*16807%2147483647;return seed%n;}
  function disc(r,c,x,y,size){
    for(let j=-size;j<=size;j++){
      const radius=Math.round(Math.sqrt(size*size-j*j));
      r(c,x-radius,y+j,radius*2+1,1);
    }
  }
  function sprite(map,x,y,z,w,h,blend=false){
    const material=new THREE.SpriteMaterial({map,alphaTest:blend?0:.45,toneMapped:false,transparent:blend,depthWrite:!blend});
    const s=new THREE.Sprite(material);
    s.position.set(x,y+z*.195,z);s.scale.set(w,h,1);world.add(s);
    return s;
  }
  function tint(s,color){s.material.color.set(color);return s;}
  const paper=pixelMap(1,1,r=>r('#ffffff',0,0,1,1));
  const stripe=(c,x,y,z,w,h)=>tint(sprite(paper,x,y,z,w,h),c);
  function sky(colors){
    return pixelMap(8,256,r=>{
      for(let y=0;y<256;y++){
        const f=y/256*(colors.length-1),a=Math.floor(f);
        const color=new THREE.Color(colors[a]).lerp(new THREE.Color(colors[a+1]),f-a);
        r('#'+color.getHexString(),0,y,8,1);
      }
    });
  }
  const day=sprite(sky(['#172359','#295a9a','#3ba4db','#9de2ec','#ffe5b2','#a5b8da','#5269a0','#263364','#10162f']),0,0,-27,1,1);
  const evening=sprite(sky(['#140e32','#372353','#90416c','#f87f5f','#ffcf91','#bc7799','#633e78','#2a2254','#100f26']),0,0,-26,1,1,true);
  const sun=sprite(pixelMap(140,140,r=>{
    for(let i=0;i<9;i++)disc(r,'#ffe59312',70,70,68-i*5);
    disc(r,'#ffe8a4',70,70,29);disc(r,'#fff8d1',70,68,27);
    for(let i=0;i<4;i++)r('#ffd791',42+i*3,81+4*i,56-6*i,1);
  }),0,0,-25,13,13,true);
  const strips=[];
  function layer(w,h,z,y,scale,rate,wind,paint,blend=false){
    // Wrap the painted silhouettes too, so clouds never acquire a vertical
    // cut at the scrolling texture seam.
    const map=pixelMap(w,h,r=>paint((c,x,y,a,b)=>{
      r(c,x,y,a,b);
      if(x<0)r(c,x+w,y,a,b);
      if(x+a>w)r(c,x-w,y,a,b);
    }));
    map.wrapS=THREE.RepeatWrapping;
    const s=sprite(map,0,y,z,w/scale,h/scale,blend);
    strips.push({s,map,width:w/scale,rate,wind});
    return s;
  }
  function cloud(r,x,y,n,shade,middle,light){
    for(let i=0;i<10;i++){
      const a=x+rand(n),b=3+rand(Math.floor(n/5));
      disc(r,shade,a,y,b);disc(r,middle,a-1,y-3,b);disc(r,light,a-2,y-6,Math.max(1,b-2));
    }
    r(middle,x,y,n,5);r(light,x-4,y-1,n,2);
    for(let i=0;i<6;i++)r(light,x+rand(n)-8,y+rand(11),rand(19)+3,1);
  }
  // Keep the skyline periodic without advancing the island/cloud layout seed.
  const aurora=edition>=97?layer(512,128,-24.5,8,8,.045,0,r=>{
    const ribbon=['#ddffffcc','#8ff6ece0','#73eedb99','#67e8e672','#6acbf651','#9ba5ff39','#bb8bf625','#dc74f614'];
    for(let x=0;x<512;x++){
      const a=x*Math.PI/256,y=Math.round(62+11*Math.sin(3*a)+6*Math.sin(7*a));
      const step=2+Math.round(1+Math.sin(a*6+.8*Math.cos(a*18)));
      for(let j=0;j<ribbon.length;j++)r(ribbon[j],x,y-j*step,1,step);
      if(x%23===7){
        const k=y-6-(x*7)%31;
        r('#ffefbdd0',x-1,k,3,1);r('#ffffff',x,k-1,1,3);
      }
    }
  },true):null;
  const clouds=layer(768,240,-24,12,8,.072,.28,r=>{
    for(let i=0;i<17;i++)cloud(r,rand(768),rand(178)+26,27+rand(45),'#ebbcbb','#ffeed6','#fff9e7');
    for(let i=0;i<140;i++)r('#fffdcf',rand(768),rand(155),1,1);
  });
  // A copper survey ship drifts between the cloud banks and the distant spires.
  const airship=sprite(pixelMap(66,32,r=>{
    for(let i=0;i<52;i++){
      const h=Math.round(Math.sqrt(1-((i-25.5)/26)**2)*9);
      r('#312a52',i+8,12-h,1,h*2+1);
      if(h<2)continue;
      r(i%9===0?'#693754':'#bc5951',i+8,13-h,1,2*h-2);
      r(i%9===0?'#be6756':'#ffba62',i+8,13-h,1,h);
      if(h>6)r('#ffe096',i+8,14-h,1,2);
    }
    r('#602e4d',2,7,8,11);r('#e39856',3,8,3,8);
    r('#342544',6,12,55,2);r('#ffde89',8,12,48,1);
    for(const x of [21,43])r('#4d3253',x,18,2,7);
    r('#412b46',18,24,30,4);r('#d88453',20,24,26,1);
    for(let x=22;x<46;x+=5)r('#ffe48b',x,26,2,1);
    r('#513653',22,28,20,2);
  }),0,0,-22,5.3,2.57);
  const peaks=layer(768,136,-21,1,8,.14,0,r=>{
    for(let i=0;i<3;i++)for(let x=0;x<768;x++){
      const a=x*Math.PI/384;
      const y=32+13*i+Math.floor(15*Math.sin(a*(6+i)+i)+6*Math.cos(a*11)+2*Math.cos(a*39))+rand(3);
      r(['#b0c4dc','#869fc9','#6778ae'][i],x,y,1,136-y);
      if(i===0)r('#ffe4d2',x,y,1,2+rand(4));
    }
  });
  function tower(r,x,y,w,h){
    const left=x-Math.floor(w/2),top=y-h;
    r('#435080',left,top,w,h);r('#cf9e8d',left,top,Math.ceil(w*.55),h);
    r('#fff1c2',left,top,2,h);
    for(let i=0;i<3;i++){
      r('#303563',left-2,top+2+i*11,w+4,2);
      r('#f7b777',left-2,top+i*11,w+4,1);
      r('#ffe492',left+2,top+5+i*11,2,4);
      if(w>9)r('#ffe492',x+2,top+5+i*11,2,4);
    }
    for(let i=0;i<w+5;i++){
      const half=Math.ceil(i*.48);
      r('#672f60',x-half,top-w-5+i,half*2+1,1);
      r('#ca5363',x-half,top-w-5+i,half,1);
      r('#ffc073',x-half,top-w-5+i,1,1);
    }
    r('#503358',x,top-w-12,1,10);r('#fc6e46',x+1,top-w-12,9,3);
    r('#feac5b',x+3,top-w-10,10,2);r('#fff99c',x,top-w-13,1,1);
  }
  const islands=layer(960,208,-19,7.1,9,.235,0,r=>{
    for(let i=0;i<10;i++){
      const x=45+i*96,y=97+rand(28);
      if(i%2===0){
        tower(r,x-17,y,9,34);tower(r,x+16,y,10,41);
        tower(r,x,y,15,53);tower(r,x-8,y,9,39);
        r('#393963',x-24,y-14,48,15);
        for(let j=-22;j<=22;j+=5)r('#ffe8a0',x+j,y-11,2,6);
      }
      for(let a=-36;a<=36;a++){
        const height=Math.ceil((36-Math.abs(a))*.6)+rand(8);
        r('#394574',x+a,y,1,height);
        if(a%7<3)r('#58609a',x+a,y,1,height*.71);
        r('#278289',x+a,y-1,1,4);r('#ffd483',x+a,y-2,1,2);
      }
      for(let j=0;j<18;j++){
        const a=x+(j%2?1:-1)*(19+rand(18));
        disc(r,'#317088',a,y-5,3+rand(4));disc(r,'#60bda2',a-2,y-8,3);
      }
      for(let j=0;j<3;j++){
        r(['#99eef6','#54b3db','#ddfaff'][j],x-17+2*j,y,2,42+rand(25));
        r('#cbefff',x+20+2*j,y,1,26+rand(21));
      }
    }
  });
  const sea=layer(768,220,-16,-10,7,.33,.45,r=>{
    for(let i=0;i<4;i++){
      const y=80+32*i;
      r(['#a4c3e0','#6c86ba','#435e99','#263665'][i],0,y,768,220-y);
      for(let x=0;x<768;x+=38)cloud(r,x,y+rand(14),60,
        ['#84adcf','#536fa7','#314c86','#1b294e'][i],
        ['#b7dafa','#8aa9dc','#5778ad','#324e80'][i],
        ['#fff3d7','#c5e0f9','#829ed1','#495b94'][i]);
    }
  });
  const beams=layer(512,288,-14,5,7,.11,.12,r=>{
    for(const x of [18,26,108,292,347,420]){
      const w=rand(21)+4;
      for(let j=0;j<240;j++)r('#fff2c3',x+110-j*.45,j,w+Math.floor(j/11),1);
    }
  },true);
  const forest=layer(512,264,-9,-2,10,.65,0,r=>{
    for(let x=0;x<512;x+=64){
      const y=51+rand(38);
      r('#30355a',x+23,y,11,146);r('#655169',x+24,y,4,146);
      for(let j=0;j<28;j++){
        const a=x+rand(64),b=205+rand(23);
        disc(r,'#144659',a,b,15);disc(r,'#26726e',a-3,b-7,11);disc(r,'#54ad87',a-4,b-11,7);
      }
      for(let i=0;i<28;i++){
        const a=x+rand(56),b=y+rand(32)-18;
        disc(r,'#155268',a,b,11);
        disc(r,'#178379',a-2,b-4,10);disc(r,'#4ab98a',a-4,b-8,7);
        r('#bde688',a-6,b-13,5,2);
        if(i%3===0)r('#20736f',a,b,1,17+rand(19));
      }
      for(let i=0;i<25;i++)r('#ffe695',x+rand(60),y+rand(63),2,2);
    }
  });
  const machinery=layer(512,245,-10,0,10,.7,0,r=>{
    for(let x=0;x<512;x+=32){
      const y=58+rand(50);
      r(navy,x,y,24,245);r(iron,x+3,y,15,245);r(brass,x,y,2,245);
      for(let j=0;j<6;j++){
        r(ink,x-2,y+j*20,28,4);r(brass,x-2,y+j*20,28,1);
        for(let k=0;k<3;k++)r(rand(4)?gold:navy,x+4+k*5,y+6+j*20,2,8);
      }
      if(x%64===0)r(ink,x+8,y-42,6,43);
    }
    for(let x=0;x<512;x+=26){
      const y=204+rand(23);
      disc(r,'#414772',x,y,17);disc(r,'#333560',x+4,y+4,16);
      disc(r,'#232947',x+6,y+17,22);
    }
    for(let i=0;i<168;i++)r(gold,rand(512),rand(216),1,1);
  });
  const gearMap=pixelMap(88,88,r=>{
    for(const [o,c] of [[3,ink],[0,brass]]){
      for(let i=0;i<16;i++){
        const a=Math.PI*i/8;
        r(c,39+36*Math.sin(a),39+36*Math.cos(a)+o,10,10);
        if(!o)r(gold,39+36*Math.sin(a),39+36*Math.cos(a),8,2);
      }
      for(let y=-35;y<=35;y++)for(let x=-35;x<=35;x++){
        const d=Math.hypot(x,y);
        if(d<=35&&(d>26||Math.abs(Math.sin(Math.atan2(y,x)*4))<.21||d<10))
          r(!o&&(d>33||d<8)?gold:c,44+x,44+y+o,1,1);
      }
    }
    disc(r,ink,44,44,5);disc(r,iron,44,43,3);
  });
  const gears=[-15,-6,4,13].map((x,i)=>sprite(gearMap,x,i%2?4:-1,-6,9,9));
  // A layer of blue haze separates hot machinery from the playable plane.
  const haze=sprite(paper,0,0,-5.5,1,1,true);
  tint(haze,'#191736');
  const shadow=sprite(pixelMap(32,8,r=>{
    for(let y=0;y<8;y++){
      const a=(y-4)**2*.73;
      r(ink,a,y,32-2*a,1);
    }
  }),0,0,1,2,.33,true);
  shadow.material.opacity=.64;
  const cave=layer(512,376,-5,2,8,1,0,r=>{
    r('#15172f',0,0,512,376);
    for(let x=0;x<512;x+=32)for(let y=0;y<376;y+=16){
      r(rand(2)?'#34285a':'#282554',x+(y%32?16:0),y,31,15);
    }
    for(let x=0;x<512;x+=64){
      r(ink,x,98,14,200);r(brass,x,105,2,180);
      disc(r,'#714273',x+7,158,10);disc(r,gold,x+7,158,5);disc(r,lit,x+7,158,3);
      for(let j=0;j<30;j++)disc(r,rand(2)?gold:brass,x+rand(64),202+rand(17),3);
    }
  });
  const starMap=pixelMap(25,25,r=>{
    for(const [size,c] of [[12,ink],[11,gold],[9,lit],[8,brass]])disc(r,c,12,12,size);
    for(let i=-7;i<=7;i++){
      const a=Math.floor(7/(Math.abs(i)+1));
      r(lit,12-a,12+i,2*a+1,1);
    }
    r('#fff',4,3,5,1);r('#fff',6,1,1,5);
  });
  const stars=coins.map(c=>sprite(starMap,c.x,c.y,1,1.58,1.58));
  const gateMap=pixelMap(30,42,r=>{
    for(const [d,c] of [[0,ink],[2,brass],[4,gold],[6,navy],[8,ice],[10,'#377dac']]){
      disc(r,c,15,15,14-d);r(c,1+d,15,29-d*2,27);
    }
    for(let j=-5;j<=5;j++)r(lit,17-Math.abs(j),26+j,3,1);
  });
  sprite(gateMap,-26,2,-2,3,4);
  const portal=sprite(gateMap,60,4,-2,2.1,2.94);
  const spark=sprite(starMap,60,6,0,.56,.56);
  const brick=sprite(pixelMap(20,20,r=>{
    r(ink,0,0,20,20);r(gold,1,1,18,18);r(brass,3,3,14,14);
    for(const i of [4,14])for(const j of [4,14])r(lit,i,j,2,2);
  }),60,5.85,-1,1.22,1.22,true);
  const cap=sprite(pixelMap(32,22,r=>{
    r(ink,8,10,16,12);r('#86beef',10,12,12,9);
    for(let i=0;i<3;i++)r(navy,8,12+i*4,16,2);
    for(let y=0;y<11;y++){
      const a=Math.round(Math.sqrt(100-(y-10)**2)*1.5);
      r(ink,16-a,y,2*a+1,1);r(y<6?'#3383ff':'#224582',17-a,y+1,2*a-1,1);
    }
    for(let i=0;i<3;i++)r(ice,13+i*2,6-i,7-i*2,2);
    r(ice,1,10,30,2);
  }),spring,.62,.7,1.92,1.32);
  const treadMap=pixelMap(32,10,r=>{
    r(ink,0,0,32,10);r(gold,0,0,32,1);
    for(let x=0;x<32;x+=8)for(let y=-3;y<=3;y++)r(gold,x+4-Math.abs(y),5+y,3,1);
  });
  const treads=belts.map(b=>{
    const map=treadMap.clone();map.wrapS=THREE.RepeatWrapping;map.repeat.x=b.dir*3;map.needsUpdate=true;
    return sprite(map,b.x,-.08,1.85,7,.62);
  });
  const pressMap=pixelMap(32,122,r=>{
    r(ink,9,0,14,112);r(iron,11,0,10,112);r('#95b5cb',12,0,3,112);
    for(let i=0;i<12;i++)r(ink,7,i*9,18,3);
    r(ink,0,103,32,19);r(brass,2,105,28,10);r(gold,2,105,28,2);
    for(let i=0;i<4;i++)for(let j=0;j<6;j++)r(ink,2+6*i+j,114-j,4,1);
    r('#d9e7ff',1,117,30,3);
  });
  const hammers=presses.map(p=>({
    body:sprite(pressMap,p.x,0,.3,2.36,9),lamp:stripe(ice,p.x,0,.5,.5,.33),
    mark:stripe(red,p.x,.04,1.3,2.54,.16)
  }));
  const fracture=pixelMap(36,13,r=>{
    for(let i=0;i<36;i+=6)r(gold,i,0,4,2);
    for(let i=0;i<10;i++)r('#fff',16+Math.floor(Math.sin(i*.88)*3),2+i,4,1);
  });
  const marks=cracks.map(p=>sprite(fracture,p.x,p.y-.52,1.9,p.w,.58));
  const coach=pixelMap(192,52,r=>{
    r(ink,1,0,190,39);r('#622d4a',4,1,184,32);r('#b44247',5,1,182,4);
    for(let i=4;i<=184;i+=18){
      r(ink,i,7,17,21);r('#287591',i+2,9,13,16);
      r('#ff914a',i+3,10,11,13);r(lit,i+4,10,9,8);r(ink,i+8,9,2,15);
      r(gold,i,27,16,1);
    }
    for(let i=0;i<3;i++)r([gold,brass,ink][i],0,29+i*2,192,2);
    for(let i=0;i<3;i++){
      const x=7+i*80;
      for(const a of [x,x+14]){disc(r,ink,a,42,8);disc(r,iron,a,42,6);disc(r,brass,a,42,3);}
      r(gold,x,41,16,2);
    }
  });
  for(const p of train)sprite(coach,p.x,-2.42,1.93,15.65,4.21);
  const teethMap=pixelMap(32,18,r=>{
    for(let i=0;i<4;i++)for(let j=0;j<16;j++){
      const w=1+Math.floor(j/5);
      r(red,i*8+4-w,j,2*w,1);r(lit,i*8+4-w,j,1,1);
    }
    r(ink,0,16,32,2);
  });
  const teeth=spikes.map(s=>({body:sprite(teethMap,s.x,.42,.72,1.56,.92),base:stripe(gold,s.x,.04,1.6,1.7,.12)}));
  const fieldMap=pixelMap(28,19,r=>{
    r(ink,0,15,28,4);r(ice,0,15,28,1);
    for(let j=0;j<22;j++)r(j%2?ice:lit,3+j,8+4*Math.sin(j*.71),2,4);
    for(const x of [1,23]){r(ink,x,1,4,16);r(gold,x,1,4,4);}
  });
  const fields=coils.map(c=>sprite(fieldMap,c.x,.5,.35,1.65,1.05));
  const flowMap=pixelMap(20,28,r=>{
    for(let j=0;j<3;j++)for(let i=0;i<18;i++)r(ice,i+1,Math.abs(i-9)*.55+j*9,1,3);
  });
  const winds=drafts.map(x=>sprite(flowMap,x,1,-.72,1.8,2.5,true));
  const rocketMap=pixelMap(36,17,r=>{
    for(let j=-7;j<=7;j++){
      r(ink,2+Math.abs(j),8+j,26-Math.abs(j),1);
      r(j<0?'#e8f5ff':'#8294b4',4+Math.abs(j),8+j,18-Math.abs(j),1);
      r(red,4+Math.abs(j),8+j,5,1);
      if(Math.abs(j)<5)r(gold,27,8+j,9-Math.abs(j)*2,1);
    }
    disc(r,ink,15,8,4);disc(r,gold,15,8,2);
    r(red,20,0,7,5);r(red,20,12,7,5);
  });
  const missile=sprite(rocketMap,0,0,1.6,2.4,1.12);
  const warning=sprite(pixelMap(16,18,r=>{
    for(let i=0;i<16;i++)r(red,8-i/2,i,1+i,1);
    r(lit,7,5,3,6);r(lit,7,12,3,2);
  }),0,0,2,1.46,1.6);
  const rail=stripe(red,0,.7,1.6,10,.08);
  const halo=sprite(pixelMap(52,52,r=>{
    for(let y=-25;y<=25;y++)for(let x=-25;x<=25;x++){
      const d=Math.hypot(x,y);
      if(d>22&&d<25)r(ice,x+26,y+26,1,1);
    }
  }),0,0,2,4.2,4.2);

  // Separate shell, fists and furnace sprites let the armour peel away
  // without exchanging the entire boss or allocating textures mid-fight.
  const kingMap=pixelMap(112,100,r=>{
    const plate=(x,y,w,h,c)=>{
      r(ink,x,y,w,h);r(c,x+2,y+2,w-4,h-4);r(gold,x+3,y+2,w-6,2);
      r('#572745',x+2,y+h-5,w-4,3);
    };
    for(const x of [12,88]){
      plate(x,14,13,51,iron);plate(x-2,9,17,9,brass);
      for(let i=0;i<4;i++)r(ink,x+3,23+6*i,7,2);
    }
    for(let i=0;i<8;i++)plate(24+i,52+i*5,64-i*2,13,iron);
    for(const x of [19,93]){
      disc(r,ink,x,55,18);disc(r,brass,x,54,15);disc(r,gold,x-1,51,12);
      disc(r,iron,x,54,10);disc(r,ink,x,54,7);disc(r,red,x,54,4);
    }
    plate(26,20,60,41,brass);plate(32,31,48,26,ink);
    for(const x of [33,49,65])plate(x,15,15,16,brass);
    for(let i=0;i<3;i++)for(let j=0;j<17;j++){
      const n=Math.floor(j/2);
      r(gold,40+i*16-n,j+2,2*n+1,1);
    }
    disc(r,red,56,19,6);disc(r,lit,55,17,2);
    for(let i=0;i<16;i++)for(const x of [36+i,75-i]){
      r(red,x,36+Math.floor(i*.35),1,8);r(lit,x,36+Math.floor(i*.35),1,4);
    }
    for(let i=0;i<6;i++)r('#a4b4bc',40+6*i,50,3,5);
    disc(r,ink,56,75,22);disc(r,brass,56,75,19);disc(r,navy,56,75,16);
    for(let i=0;i<10;i++)disc(r,lit,56+18*Math.cos(i*.628),75+18*Math.sin(i*.628),1);
  });
  const dais=pixelMap(256,46,r=>{
    r(ink,0,0,256,46);
    for(let i=0;i<256;i+=16){
      r(brass,i,0,15,37);r(navy,i+1,3,13,32);
      r(iron,i+1,3,2,32);r(ink,i+6,5,5,25);
      r(gold,i+7,10,2,13);r(lit,i+7,9,2,4);
      for(let j=0;j<7;j++)r(brass,i+1+j,38+j,13-2*j,1);
    }
    r(gold,0,0,256,2);r(gold,0,35,256,2);
  });
  sprite(dais,502,-1.71,1.95,20,2.98);
  const king=sprite(kingMap,502,5.95,-2,10.4,9.28);
  const shieldMap=pixelMap(36,30,r=>{
    r(ink,0,0,36,30);r(iron,2,2,32,24);r('#8894b0',2,2,32,3);
    for(let i=0;i<4;i++)r(ink,7+i*6,8,4,14);
    for(let i=0;i<3;i++)r(red,8+i*6,9,2,11);
    r(brass,2,24,32,3);
  });
  const plates=[-1,1].map(d=>sprite(shieldMap,502+d*1.44,4,-1,2.84,2.38));
  const fistMap=pixelMap(40,34,r=>{
    r(ink,5,0,30,31);r(iron,7,1,26,24);r(gold,7,5,26,5);
    for(let i=0;i<4;i++){
      const x=i*10;
      r(ink,x,12,10,22);r(brass,x+1,14,8,16);r(gold,x+1,14,8,3);
      r(lit,x+3,18,2,5);r('#742e46',x+1,26,8,4);
    }
    r(ice,15,0,10,6);
  });
  // Pixel-art hydraulics, rocket exhaust and illuminated fracture seams.
  const siege=edition>=99?{
    arm:Array.from({length:7},(_,i)=>stripe(i%2?iron:gold,0,0,.18,.64,.84)),
    hazard:stripe(red,0,.05,1.4,2.45,.16),
    rocket:sprite(rocketMap,0,0,1.2,1.8,1),
    reticle:stripe(gold,0,.08,1.35,2.3,.23),
    jets:Array.from({length:10},(_,i)=>stripe(i%2?gold:red,0,0,1.12,.2,.2))
  }:null;
  const fist=sprite(fistMap,0,0,.35,2.55,2.18);
  const coreMap=pixelMap(36,36,r=>{
    for(const [s,c] of [[17,ink],[15,brass],[13,gold],[10,red],[7,gold],[4,lit]])disc(r,c,18,18,s);
  });
  const core=sprite(coreMap,502,3.7,-1.5,2.6,2.6);
  const mark=stripe(red,0,.1,1.8,2.85,.22);
  const waves=[-1,1].map(()=>sprite(coreMap,0,.28,1,.86,.72));
  const exit=sprite(gateMap,502,3,-2,4.3,6);
  const smokeMap=pixelMap(26,25,r=>{
    for(let i=0;i<11;i++)disc(r,'#fff6e0',6+rand(14),6+rand(13),4+rand(3));
  });
  const puffs=Array.from({length:8},()=>sprite(smokeMap,0,0,-3,1,1,true));
  const sparks=Array.from({length:18},()=>({s:stripe(lit,0,0,2,.17,.17),life:0}));
  let next=0,distance=0;
  function burst(x,y){
    for(let i=0;i<(reduceHeroEffects.matches?3:graphics.tier?9:5);i++){
      const p=sparks[next++%sparks.length];
      p.life=.56;p.vx=Math.cos(i*2.4)*3.6;p.vy=2+rand(5);
      p.s.position.set(x,y,2);
      tint(p.s,[gold,ice,lit][i%3]);
    }
  }
  function clear(){for(const p of sparks)p.life=0;}
  function draw(dt,cameraX,hw,hh,secret,revealed,springTime,parryReady){
    const t=state.elapsed,x=state.x;
    const reduced=reduceHeroEffects.matches;
    const dusk=clamp((x-154)/310,0,1);
    const rolling=x>309&&x<492;
    if(rolling&&!reduced)distance+=dt*13;
    if(state.elapsed<dt*1.5)distance=0;
    for(const s of [day,evening]){
      s.position.set(cameraX,3.1+s.position.z*.195,s.position.z);s.scale.set(2*hw+.1,2*hh+.1,1);
    }
    evening.material.opacity=dusk;
    if(aurora){
      aurora.visible=!secret&&graphics.tier>0;
      aurora.material.opacity=.29+.54*dusk;
      aurora.position.y=3.1+hh*.58+aurora.position.z*.195+(reduced?0:.22*Math.sin(t*.48));
    }
    airship.visible=!secret&&graphics.tier>0;
    airship.position.x=cameraX+((cameraX*.23+(reduced?0:t*.48)+hw*.6)%(2*hw+6))-hw-3;
    airship.position.y=3.1+hh*.52+airship.position.z*.195+(reduced?0:.26*Math.sin(t));
    airship.material.color.setRGB(1,1-.36*dusk,1-.29*dusk);
    sun.position.x=cameraX+hw*(.24-dusk*.75);
    sun.position.y=3.1+hh*(.39-.21*dusk)+sun.position.z*.195;
    for(const {s,map,width,rate,wind} of strips){
      s.position.x=cameraX;s.scale.x=hw*2+.05;
      map.repeat.x=s.scale.x/width;
      map.offset.x=(.5*width-hw+(cameraX+distance)*rate+wind*t)/width;
    }
    for(const s of [clouds,peaks,islands,sea]){
      s.material.color.setRGB(1,1-.47*dusk,1-.39*dusk);
      s.visible=!secret;
    }
    beams.visible=!secret&&graphics.tier>0;
    beams.material.opacity=.09+.034*Math.sin(t*.8);
    forest.visible=!secret&&x<77;
    machinery.visible=x>=77&&x<156||boss.active;
    cave.visible=secret;
    haze.position.x=cameraX;haze.scale.set(hw*2+.1,hh*2+.1,1);
    haze.material.opacity=machinery.visible?(boss.active?.5:.38):.06;
    shadow.visible=!!state.on;shadow.position.set(x,state.y+.03,.8);
    shadow.scale.x=state.large?2.7:1.94;
    for(let i=0;i<gears.length;i++){
      const g=gears[i];
      g.visible=machinery.visible;
      g.position.x=cameraX+9.5*i-14.25;
      g.material.rotation=t*(reduced?.09:.34)*(i%2?1:-1);
    }
    stars.forEach((s,i)=>{
      s.visible=!coins[i].taken;
      s.scale.x=1.55*(.5+.5*Math.abs(Math.cos(3*t)));
      s.position.y=coins[i].y+.2+.14*Math.sin(4*t);
    });
    cap.scale.y=springTime>.28?.62:1.32;
    brick.visible=!revealed;brick.material.opacity=.32+.17*Math.cos(t*3);
    spark.visible=!revealed;spark.scale.setScalar(.5+.18*Math.cos(t*5));
    portal.visible=revealed&&!coins[0].taken;
    for(const s of treads)s.material.map.offset.x=-t*.7;
    hammers.forEach(({body,lamp,mark},i)=>{
      const p=presses[i];
      body.position.y=p.bottom+4.56;lamp.position.y=p.bottom+1.03;
      mark.visible=p.warning;
      tint(lamp,p.warning||p.bottom<4?red:ice);
    });
    marks.forEach((s,i)=>{
      s.visible=!cracks[i].broken;
      tint(s,cracks[i].clock<0?'#ffffff':red);
    });
    teeth.forEach(({body,base},i)=>{
      const s=spikes[i];body.visible=s.height>.06;
      body.scale.y=.95*s.height;body.position.y=.12+.47*s.height;
      tint(base,s.warning?gold:s.height>0?red:ice);
    });
    fields.forEach((s,i)=>s.visible=!coils[i].off);
    for(const s of winds){s.position.y=1.12+(reduced?.4:t*1.8%1);s.material.opacity=.66;}
    missile.visible=shot.mode==='aim'||shot.mode==='return';
    if(missile.visible){
      missile.position.set(shot.x,shot.y+.31,1.6);
      missile.material.rotation=Math.atan2(-shot.dy,-shot.dx);
      tint(missile,shot.mode==='return'?ice:'#ffffff');
    }
    warning.visible=shot.mode==='warn';
    rail.visible=warning.visible&&!boss.active;
    if(warning.visible){
      warning.position.set(shot.x,shot.y+1.55,2);
      rail.position.x=shot.x-5;
    }
    halo.visible=parryReady||state.frost>0;
    tint(halo,state.frost?'#86d6ff':'#ffffff');
    halo.position.set(x,state.y+1.7,2);
    const dying=boss.mode==='defeat'||boss.mode==='won';
    const falling=dying?clamp(1-boss.timer/2.4,0,1):0;
    king.visible=boss.active&&falling<.83;exit.visible=dying;
    king.position.y=5.4+.18*Math.cos(t*3)-falling*13;
    king.material.rotation=falling*.98;
    tint(king,boss.flash>0?'#ff8361':'#ffffff');
    const open=boss.mode==='open',strike=boss.mode==='strike',aim=boss.mode==='mark';
    mark.visible=aim||strike;mark.position.x=boss.x;
    if(edition>=96){
      const delay=aim&&boss.phase===3&&boss.hits&&boss.combo===1&&boss.timer>.74;
      tint(mark,delay?'#ffda49':red);
      if(delay)mark.material.rotation=.065*Math.sin(t*34);
      else mark.material.rotation=0;
    }
    const retract=boss.mode==='retract';
    const raised=retract?1-boss.timer/.4:strike?boss.timer/.32:open?0:1;
    const weapon=boss.phase===2?fist:core;
    fist.visible=boss.active&&boss.phase===2&&(open||aim||strike||retract);
    tint(fist,open?'#aaffff':'#ff9977');
    core.visible=boss.active&&!dying;
    core.position.set(502,king.position.y-1.83,-1.5);core.scale.setScalar(2.64);
    if(aim||strike||open||retract){
      weapon.position.set(boss.x,.62+raised*5,.4);
      weapon.scale.set(2.46,1.14+raised,1);
    }
    if(siege){
      const {arm,hazard,rocket,reticle,jets}=siege;
      if(boss.active&&boss.phase===3)tint(king,dying?'#ff6433':boss.hits===2?'#ff895e':'#ffb675');
      hazard.visible=boss.mode==='break'&&boss.timer>.55;
      hazard.position.x=boss.phase===2?493.25:510.75;
      const s=boss.siege;
      rocket.visible=reticle.visible=!!s;
      if(s){
        reticle.position.x=s.x;
        rocket.position.set(s.x,.49+7*s.t*s.t,1.2);
        rocket.material.rotation=Math.PI/2;
      }
      arm.forEach((part,i)=>{
        part.visible=fist.visible;
        const f=i/7;
        part.position.set(502+(boss.x-502)*f,5.3+(fist.position.y-5.3)*f,.18);
        part.material.rotation=Math.atan2(boss.x-502,5.3-fist.position.y);
        part.scale.y=.39+Math.hypot(boss.x-502,5.3-fist.position.y)/7;
      });
      jets.forEach((jet,i)=>{
        jet.visible=!!s||missile.visible;
        const f=(i+1)/10;
        jet.position.set(s?s.x:missile.position.x-shot.dx*f*1.8,(s?rocket:missile).position.y+(s?1.9:-shot.dy*1.8)*f,1.12);
        jet.scale.setScalar((1-f)*.46);
      });
      if(dying&&falling<.72&&!reduced&&Math.floor((t-dt)*12)!==Math.floor(t*12))burst(502+Math.sin(t*19)*2,king.position.y);
    }
    waves.forEach((s,i)=>{
      s.visible=boss.active&&boss.wave>=0;s.position.x=boss.waveX+(i?1:-1)*boss.wave;
    });
    plates.forEach((s,i)=>{
      const drop=clamp((t-boss.plates[i])/.46,0,1);
      s.visible=boss.active&&drop<1;
      s.position.set(502+(i?1:-1)*(1.44+drop*3),king.position.y-1.76-drop*drop*7,-1);
      s.material.rotation=drop*(i?2:-2);
    });
    if(dying&&falling<.65&&!reduced&&Math.floor((t-dt)*5)!==Math.floor(t*5)){
      burst(499+rand(7),king.position.y+rand(4));
    }
    puffs.forEach((s,i)=>{
      s.visible=!reduced&&(graphics.tier>0||i%2===0)&&(rolling||king.visible||machinery.visible);
      const f=(t*.57+i*.25)%1;
      const base=boss.active?502+(i<4?-3.5:3.5):cameraX+(i<4?-7:6);
      s.position.set(base-f*f*(rolling?11:2),(boss.active?8.4:rolling?-2:4)+f*5,-3);
      s.scale.setScalar(.45+2.1*f);s.material.opacity=.63*(1-f);
    });
    for(const p of sparks){
      p.life=Math.max(0,p.life-dt);p.s.visible=p.life>0;
      if(!p.s.visible)continue;
      p.s.position.x+=p.vx*dt;p.s.position.y+=p.vy*dt;
      p.vy-=dt*17;p.s.scale.setScalar(p.life*.52);
      p.s.material.rotation=t*5;
    }
  }
  return {draw,burst,clear,resources:[treadMap]};
}

;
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
  run.enter(0);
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
    body.rotation.y=Math.atan2(dx,dz);
    if(!active)return;
    if(mode==='watch'||mode==='rest'){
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
    get focus(){return cycle?core.position:mode==='nova'?refuge.position:null;}
  };
}

;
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

;
// V9.5. Power follows the combat clock. Closing a room always restores the rig.
function createAwakening(){
  const button=document.getElementById('awaken');
  const title=button.querySelector('span'),color=nightInk.awaken;
  let fury=0,until=0,focus=0,stats,lastHit=0,streak=0,display='';
  const active=now=>until>now;
  function fighting(){
    if(finished||afterStory||levelMenu.open||deepRoom?.fall)return false;
    if(stage===4)return !eclipse&&!eclipseDelay&&guards.some(g=>g.hp);
    if(stage===7)return deepRoom.pass?deepRoom.run.section===0:deepRoom.enemy.hp>0;
    return stage===8&&deepRoom.enemy.hp>0&&!deepRoom.show?.intro&&!deepRoom.show?.finale&&
      !deepRoom.mirrors?.active&&deepRoom.enemy.mode!=='loading';
  }
  function restore(){
    color.value=0;
    if(mixer)mixer.getRoot().scale.setScalar(1.13);
    camera.zoom=1;camera.updateProjectionMatrix();
    focus=until=0;button.hidden=true;
  }
  function reset(){
    restore();
    stats={seconds:0,hurt:0,hits:0,combo:0,dodges:0,blocks:0};
    fury=streak=lastHit=0;display='';
  }
  function earn(points,now){
    if(active(now)||fury===100)return;
    fury=Math.min(100,fury+points);
    if(fury===100){cue('crystal');toast('怒气已满 · 点觉醒，或按 L');}
  }
  function hit(now,points=14){
    stats.hits++;
    streak=lastHit&&now-lastHit<2300?streak+1:1;
    stats.combo=Math.max(stats.combo,streak);
    lastHit=now;
    earn(points,now);
  }
  function defend(now,roll=false){
    if(![4,7,8].includes(stage))return;
    if(roll)stats.dodges++;
    else stats.blocks++;
    earn(30,now);
  }
  function activate(){
    const now=battleClock.now();
    if(!fighting()||active(now))return;
    if(fury<100){toast('命中、精准闪避和完美防御可积攒怒气');return;}
    fury=0;until=now+12000;focus=now+640;
    cue('awaken');nightLight.cast();haptic([35,48,95]);
    shock(now,0xa871ff);
    toast('暗夜巨神 · 范围拳、穿甲焰、四重盾、广域震地');
    render(0,now);
  }
  function shock(now,tint=0xffba61){
    const ring=visual(new THREE.RingGeometry(.92,1,48),tint);
    ring.rotation.x=-Math.PI/2;
    ring.position.copy(hero.position);ring.position.y+=.12;
    animateEffect(ring,now,390,t=>{
      ring.scale.setScalar(.5+3.45*Math.sqrt(t));ring.material.opacity=.94*(1-t);
    });
    nightLight.burst(hero.position.x,hero.position.y+.1,hero.position.z,tint);
  }
  function render(dt,now){
    const live=fighting();
    if(live||stage===4&&eclipse&&!finished&&!levelMenu.open)stats.seconds+=dt;
    if(until&&(!active(now)||finished||deepRoom?.show?.finale))restore();
    if(focus){
      const zoom=now<focus&&!reduceHeroEffects.matches?.092*Math.sin((focus-now)*Math.PI/640):0;
      camera.zoom=1+zoom;camera.updateProjectionMatrix();
      if(now>=focus)focus=0;
    }
    if(active(now)){
      color.value=reduceHeroEffects.matches?1:Math.min(1,(until-now)/400,(now+12000-until)/250);
      if(mixer)mixer.getRoot().scale.setScalar(1.13*(1+.17*color.value));
      if(!reduceHeroEffects.matches&&Math.floor(now/135)!==Math.floor((now-dt*1000)/135)){
        const p=hero.position,d=Math.sin(hero.rotation.y),c=Math.cos(hero.rotation.y);
        for(const sign of [-1,1])nightLight.burst(p.x+sign*c,2.13+p.y,p.z-sign*d,sign>0?0x995fff:0x468aff);
      }
    }
    button.hidden=!live;
    if(!live)return;
    const left=Math.ceil((until-now)/1000);
    const next=left>0?'巨神 '+left+'s':fury===100?'觉 醒':'怒气 '+fury;
    if(next!==display){
      title.textContent=display=next;
      button.dataset.lit=String(left>0||fury===100);
      button.style.setProperty('--power',(left>0?left/12*100:fury)+'%');
    }
  }
  function result(){
    if(![4,7,8].includes(stage))return '';
    restore();
    const {seconds,hurt,combo,dodges,blocks}=stats;
    const limit=stage===7?215:stage===4?110:130;
    const points=55+Math.min(18,combo*3)+Math.min(22,(dodges+blocks)*6)+
      (seconds<=limit?12:seconds<=limit*1.5?6:0)-Math.min(40,hurt*8);
    const grade=points>=96&&!hurt?'S+':points>=84?'S':points>=70?'A':points>=52?'B':'C';
    return '\n战评 '+grade+' · '+Math.ceil(seconds)+' 秒 · 受伤 '+hurt+' · 连击 '+combo+' · 闪避 '+dodges+' · 格挡 '+blocks;
  }
  button.addEventListener('click',activate);
  window.addEventListener('keydown',e=>{
    if(e.code==='KeyL'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey)activate();
  });
  return {reset,hit,defend,activate,render,active,shock,result,restore,
    hurt(){stats.hurt++;streak=0;},get fury(){return fury;},
    range(now){return active(now)?5.1:3.75;}};
}

;
// V9.8. World-space effects, shared between arenas. No per-particle scene nodes.
// Only the advancing solid front tests for damage. Trails and embers are cosmetic.
function createImpact(){
  const {sin,cos,PI}=Math, tau=PI*2, clamp=x=>Math.max(0,Math.min(1,x));
  const root=new THREE.Group(),pose=new THREE.Object3D(),color=new THREE.Color();
  scene.add(root);
  const batches=[],events=[],waves=[],undo=[];
  const hot=0xff511e,ice=0x57eaff,gold=0xffbd41,white=0xffffd8,violet=0xb044ff;
  const basic=opts=>new THREE.MeshBasicMaterial({depthWrite:false,transparent:true,...opts});
  function batch(geo,mat,max){
    const b=new THREE.InstancedMesh(geo,mat,max);
    b.count=0;b.frustumCulled=false;b.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    b.setColorAt(0,color);b.instanceColor.setUsage(THREE.DynamicDrawUsage);
    batches.push(b);root.add(b);return b;
  }
  const rock=batch(new THREE.DodecahedronGeometry(1),new THREE.MeshLambertMaterial({flatShading:true}),240);
  const gem=batch(new THREE.OctahedronGeometry(1),new THREE.MeshStandardMaterial({metalness:.27,roughness:.25,flatShading:true}),128);
  const flare=batch(new THREE.OctahedronGeometry(1),basic({blending:THREE.AdditiveBlending}),480);
  const soot=batch(new THREE.BoxGeometry(),basic({opacity:.71}),230);
  const lattice=batch(new THREE.IcosahedronGeometry(1,1),basic({wireframe:true,opacity:.48,blending:THREE.AdditiveBlending}),5);
  // Soft dust is a camera-facing quad with a radial falloff.
  const smokeMat=basic({opacity:.33});
  smokeMat.onBeforeCompile=s=>{
    s.vertexShader='varying vec2 dustUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n dustUV=uv;');
    s.fragmentShader='varying vec2 dustUV;\n'+s.fragmentShader.replace('#include <opaque_fragment>',
      'diffuseColor.a*=1.-smoothstep(.08,.49,length(dustUV-.5));\n#include <opaque_fragment>');
  };
  const cloud=batch(new THREE.PlaneGeometry(),smokeMat,156);
  function put(b,c,x,y,z,w,h=w,d=w,yaw=0,roll=0,pitch=0){
    if(w<=0||b.count>=b.instanceMatrix.count)return;
    pose.position.set(x,y,z);pose.scale.set(w,h,d);
    if(b===cloud)pose.quaternion.copy(camera.quaternion);
    else pose.rotation.set(pitch,yaw,roll,'YXZ');
    pose.updateMatrix();b.setMatrixAt(b.count,pose.matrix);b.setColorAt(b.count++,color.setHex(c));
  }
  // One translucent indexed strip batch for both sides of all crests and arcs.
  const geo=new THREE.BufferGeometry(),cap=7000;
  const pos=new THREE.BufferAttribute(new Float32Array(cap*3),3).setUsage(THREE.DynamicDrawUsage);
  const rgba=new THREE.BufferAttribute(new Float32Array(cap*4),4).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position',pos);geo.setAttribute('color',rgba);
  const indices=[];
  for(let i=0;i<cap;i+=4)indices.push(i,i+1,i+2,i+2,i+1,i+3);
  geo.setIndex(indices);
  const silk=new THREE.Mesh(geo,basic({vertexColors:true,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));
  silk.material.forceSinglePass=true;silk.frustumCulled=false;silk.renderOrder=4;root.add(silk);
  let count=0;
  function edge(x,y,z,x2,y2,z2,c,a,b){
    color.setHex(c);
    pos.setXYZ(count,x,y,z);rgba.setXYZW(count++,color.r,color.g,color.b,a);
    pos.setXYZ(count,x2,y2,z2);rgba.setXYZW(count++,color.r,color.g,color.b,b);
  }
  function strip(n,fn){
    if(count+n*4>cap)return;
    for(let j=0;j<n;j++){fn(j/n,j);fn((j+1)/n,j+1);}
  }
  function line(x,y,z,X,Y,Z,c,w,a=1){
    if(count+4>cap)return;
    const dx=X-x,dz=Z-z,r=Math.hypot(dx,dz)||1;
    const u=dz*w/r||(!dx?w:0),v=-dx*w/r;
    edge(x-u,y,z-v,x+u,y,z+v,c,a,a);
    edge(X-u,Y,Z-v,X+u,Y,Z+v,c,a,a);
  }
  let kick=0,zoom=0,level=0,quiet=false,time=0;
  const light=new THREE.PointLight(0xff6427,0,7,2);
  root.add(light);
  function flash(x,y,z,c,power){
    if(quiet||!level||light.intensity>=power)return;
    light.color.setHex(c);light.position.set(x,y,z);light.intensity=power;
  }
  function emit(type,x,z,now,life,c=hot,size=1,yaw=0){
    if(events.length>=44)events.shift();
    events.push({type,x,z,start:now,life,c,size,yaw});
  }
  function fracture(x,z,r,c,alpha,arms=10,yaw=null){
    for(let i=0;i<arms;i++){
      const a=yaw===null?i*tau/arms:yaw+(i-(arms-1)*.5)*.12;
      let u=x,v=z;
      for(let j=1;j<=5;j++){
        const s=a+.11*sin(i*41+j*5.1),d=r*j*.2*(.9+.1*cos(i*9));
        const X=x+sin(s)*d,Z=z+cos(s)*d;
        const w=(.10-j*.012)*alpha;
        put(soot,0x170f1d,(X+u)*.5,.046,(Z+v)*.5,w*2.7,.016,Math.hypot(X-u,Z-v)+.05,Math.atan2(X-u,Z-v));
        line(u,.063,v,X,.063,Z,c,w*.54,alpha);
        if(j===3)line(u,.062,v,u+sin(s+.7)*r*.19,.062,v+cos(s+.7)*r*.19,c,w*.43,alpha);
        u=X;v=Z;
      }
    }
  }
  function crest(x,z,r,c,power=1){
    if(power<=0||r<.01)return;
    const n=72,t=quiet?0:time*.011;
    for(let band=0;band<3;band++)strip(n,(f,i)=>{
      const a=f*tau,dx=sin(a),dz=cos(a);
      const h=(.84+.25*sin(a*13+t)+.26*cos(a*21-t)+.32*sin(a*6-t))*power;
      const inner=Math.max(0,r-1.04),lip=r-.08+.07*cos(a*19+t);
      if(!band)edge(x+dx*inner,.06,z+dz*inner,x+dx*r,.13,z+dz*r,c,.01,.94*power);
      if(band===1)edge(x+dx*r,.09,z+dz*r,x+dx*lip,h,z+dz*lip,c,.95*power,.14*power);
      if(band===2)edge(x+dx*lip,h,z+dz*lip,x+dx*(lip-.18),h*.75,z+dz*(lip-.18),white,.92*power,.03);
    });
    // A hot folding wake inside the collision edge. Keep the outer lip unobscured.
    strip(n,(f,i)=>{
      const a=tau*f,u=sin(a),v=cos(a),height=.66+.36*sin(14*a+t);
      const d=Math.max(.01,r-.38-.28*cos(a*18+t));
      edge(x+d*u,.26,z+d*v,x+d*u,height*power,z+d*v,hot,.95*power,.08);
    });
    const bits=18+level*12;
    for(let i=0;i<bits;i++){
      const a=tau*i/bits,dx=sin(a),dz=cos(a),d=Math.max(.01,r-.28-.18*cos(i*7));
      const h=power*(.38+.34*sin(i*5+t));
      put(rock,i%2?0x65475a:0x413147,x+d*dx,h*.36,z+d*dz,.26,h+.09,.32,a,.5,1.05);
      if(!quiet&&i%2===0){
        put(cloud,0xf6bc9b,x+d*dx,h+.3,z+d*dz,power*(level?1.68:1));
        put(flare,c,x+r*dx,h*2.6,z+r*dz,.036,h*.51,.036,a,0,.75);
      }
    }
    flash(x,.85,z,c,power*8);
  }
  function launch(x,z,r,now,speed=13){
    deepRoom.enemy.smashed=now;
    waves.push({x,z,r,start:now,speed,front:0,spent:false});
    crash(x,z,now,gold,r*.58);
  }
  function tick(now){
    for(let i=waves.length-1;i>=0;i--){
      const w=waves[i],d=(now-w.start)*.001*w.speed;
      if(!deepRoom?.enemy?.hp||finished){waves.splice(i,1);continue;}
      w.front=Math.min(w.r,d);
      const p=hero.position,dist=Math.hypot(p.x-w.x,p.z-w.z);
      if(!w.spent&&dist<=w.front&&dist<=w.r){
        w.spent=true;
        if(p.y<shockwaveHeight)nestAttack(now,false);
      }
      if(d>=w.r)w.spent=true;
      if(d>w.r+w.speed*.18)waves.splice(i,1);
    }
  }
  function crash(x,z,now,c=hot,r=3){
    emit('crater',x,z,now,1800,c,r);
    emit('debris',x,z,now,820,c,r);
    kick=1;cue('fault');haptic([22,24,38]);
  }
  function contact(kind,x,z,now){
    if(kind==='flame'){
      emit('burn',x,z,now,780,violet);
      battleClock.stop(48);
    }else if(kind==='ward')emit('shield',x,z,now,395,ice);
    else emit('crater',x,z,now,900,gold,1.65);
  }
  function hit(actor,now,heavy=false){
    actor.flinch=now;
    const p=actor.body.position,dx=hero.position.x-p.x,dz=hero.position.z-(p.z+(deepRoom?.z||0));
    const d=Math.hypot(dx,dz)||1;
    emit('hit',p.x+dx*.74/d,hero.position.z-dz+dz*.74/d,now,310,heavy?gold:white);
    battleClock.stop(heavy?64:32);
  }
  function down(actor,now){
    if(stage!==8)imprint(actor,now,true);
    const p=actor.body.position,z=p.z+(deepRoom?.z||0);
    battleClock.stop(80);zoom=1;
    crash(p.x,z,now,actor.kind==='ram'?hot:ice,4);
    emit('crown',p.x,z,now,1240,gold);
    if(edition>=99&&stage===7){
      if(actor.kind==='ram'){
        emit('horns',p.x,z,now,1620,hot,1,actor.body.rotation.y);
        cue('depth-roar');
      }else{
        emit('shards',p.x,z,now,1750,ice);
        cue('temple-break');
      }
    }
  }
  function deflect(now){
    const p=hero.position;
    emit('return',p.x,p.z,now,570,gold,3.2);
    battleClock.slow(320,.38);
  }
  function drawEvent(o){
    const {x,z,c,type,size:r,yaw}=o;
    const f=clamp((time-o.start)/o.life),a=1-f,s=1-a*a;
    if(type==='crater'){
      fracture(x,z,r*clamp(f*9),c,a);
      put(soot,0x24172a,x,.025,z,r*.44*a,.016,r*.46*a,.6);
      flash(x,1,z,c,14*a**9);
    }else if(type==='debris'){
      const n=quiet?5:12+level*11;
      for(let i=0;i<n;i++){
        const b=i*2.399,d=.3+r*s*(.32+.58*(i%7)/6),u=x+d*sin(b),v=z+d*cos(b);
        const h=quiet?.08:4*f*a*(.58+.48*(i%6)),w=a*(.09+.042*(i%5));
        put(c===ice?gem:rock,c===ice?0x66ccff:i%2?0x805257:0x4e445b,u,h,v,w,w*(c===ice?2.8:1.2),w,b,f*11,b);
        if(i%3===0)put(cloud,0xf0b08f,u,.23+f*.7,v,2.2*a);
        put(flare,c,u,h+.26,v,w*.23,w*1.1,w*.23,b,0,f*3);
      }
    }else if(type==='horns'){
      // A pair of broken tusks plough opposite furrows after the ram falls.
      for(const side of [-1,1]){
        const b=yaw+side*.98,d=quiet?1.2:1+2.8*s;
        const h=quiet ? .26 : .26+1.48*Math.max(0,1-5*f*f);
        put(gem,0xffd69f,x+sin(b)*d,h,z+cos(b)*d,.23*a,.96*a,.26*a,b,0,s*1.53);
        line(x,.088,z,x+sin(b)*d,.08,z+cos(b)*d,c,.17*a);
      }
    }else if(type==='shards'){
      // A collapsing constellation over the hunter, separate from hostile drops.
      for(let i=0;i<12;i++){
        const b=tau*i/12+(quiet?0:f*3),d=2.4*a;
        const u=x+sin(b)*d,w=z+cos(b)*d,y=quiet?1:1+sin(PI*f)*3;
        put(gem,i%2?ice:0xab63ff,u,y,w,.23*a,.79*a,.23*a,b,0,f*PI);
        line(u,.13,w,u,y,w,c,.036*a);
      }
    }else if(type==='shield'){
      put(lattice,c,x,1.17,z,1.46*a+.4);
      for(let i=0;i<6;i++){
        const u=x+sin(i*7)*.51,v=z+cos(i*7)*.51;
        line(x,1,z,u,1.2+.55*cos(i*5),v,white,.045*a);
      }
    }else if(type==='burn'||type==='crown'){
      const final=type==='crown';
      for(let i=0;i<(final?14:5);i++){
        strip(12,k=>{
          const b=i*2.4+(quiet?0:f*5)+k*(final?.6:3),h=k*(final?5:2.1)*s;
          const d=final?(1+k*2)*s:1.1-.69*k;
          const u=x+d*sin(b),v=z+d*cos(b);
          edge(u,h+.15,v,u+.24*a*cos(b),h+.55,v-.24*a*sin(b),i%2?c:0xffeaff,(1-k)*a,.02);
        });
      }
      flash(x,1,z,c,9*a);
    }else if(type==='hit'){
      put(flare,white,x,1.3,z,.47*a);
      for(let i=0;i<11;i++){
        const b=i*2.4;
        put(flare,c,x+sin(b)*s,1.26+cos(b)*s,z+.2*sin(i),.05*a,.62*a,.05*a,0,-b);
        put(rock,0x825566,x+sin(b)*s,.95+a*sin(i*7),z+cos(b)*s,.1*a);
      }
      flash(x,1,z,c,12*a);
    }else if(type==='return'){
      crest(x,z,r*s,c,a);flash(x,1,z,c,20*a);
    }else if(type==='track'){
      put(soot,0x261829,x,.04,z,.66*a,.012,.95,yaw);
      for(const sign of [-1,1]){
        put(cloud,0xd38d6c,x+sign*cos(yaw)*(.67+f),.38+.5*f,z-sign*sin(yaw)*(.67+f),1.74*a);
        put(rock,0x8d6551,x+sign*cos(yaw),f*a*2,z-sign*sin(yaw),.14*a);
      }
    }else if(type==='laser'){
      const X=x+sin(yaw)*r,Z=z+cos(yaw)*r;
      for(const w of [.085,.25,.56])line(x,2,z,X,.2,Z,w<.1?white:c,w*a,clamp(3*a)*.095/w);
      line(x,.078,z,X,.078,Z,hot,.12*a);
      put(soot,0x210f29,(x+X)*.5,.041,(z+Z)*.5,.46*a,.02,r,yaw);
    }else if(type==='storm'){
      for(let i=0;i<6;i++){
        const b=tau*i/6;
        arc(x,.11,z,x+sin(b)*r,.11,z+cos(b)*r,c,a);
      }
      if(f<.24)arc(x,.1,z,x+.3,7,z,c,1);
      flash(x,1,z,c,12*a**6);
    }
  }
  function arc(x,y,z,X,Y,Z,c,a){
    let u=x,v=y,w=z;
    const shift=quiet?0:Math.floor(time/70);
    for(let i=1;i<=9;i++){
      const f=i/9,b=i===9?0:.27*sin(i*431+shift),l=x+(X-x)*f+b,m=y+(Y-y)*f,n=z+(Z-z)*f+.17*b;
      line(u,v,w,l,m,n,c,.053*a);
      if(i%3===2)line(l,m,n,l+.65,m+.36,n+b*2,white,.023*a);
      u=l;v=m;w=n;
    }
  }
  function vortex(x,z,r,f){
    for(let i=0;i<4;i++)strip(38,k=>{
      const b=i*1.57+k*9+(quiet?0:time*.008),d=r*(.23+.75*k);
      const u=x+d*sin(b),v=z+d*cos(b),y=.07+k*3.3*f;
      edge(u,y,v,u-.15*sin(b),y+.11+.32*k,v-.15*cos(b),i%2?ice:violet,.76,.015);
    });
    for(let i=0;i<10+level*6;i++){
      const b=i*7+(quiet?0:time*.005),h=i%9/9,d=r*(.28+.7*h);
      put(i%3?rock:cloud,0xbd96c3,x+d*sin(b),h*2.8*f,z+d*cos(b),i%3?.14:.94);
    }
  }
  function drop(x,z,f,fire){
    const h=.32+6.6*(1-f**5),c=fire?hot:ice;
    if(fire)put(rock,0x923f22,x,h,z,.88*f,.88*f,.88*f,0,f*6);
    else put(gem,0x926fff,x,h,z,.8*f,1.72*f,.8*f,f*6);
    for(let i=0;i<8;i++){
      const b=i*2.4,d=(fire?.7:1.02)*(1-.52*f);
      put(flare,i%3?c:white,x+sin(b)*d,h+.6*f,z+cos(b)*d,.12*f,(.36+f*f*2)*f,.12*f,b,0,.1);
    }
    flash(x,h,z,c,6*f);
  }
  function lava(room){
    const {x,z}=room.lava.position,Z=z+room.z;
    const f=room.lavaTick?1:clamp(1-(room.enemy.until-time)/1500);
    const r=nestRadius.magma*room.lava.scale.x;
    fracture(x,Z,r*f,hot,.88,9);
    if(!room.lavaTick)return;
    for(let i=0;i<14+level*10;i++){
      const u=x+r*sin(i*2.4)*.85,v=Z+r*cos(i*7)*.48;
      const t=(i*.271+(quiet?0:time*.0013))%1;
      put(flare,i%2?gold:hot,u,.1,v,.38*(1-t),t*(1-t)*2,.38*(1-t));
      put(flare,gold,u+t*.33,.1+t*(1-t)*6,v,.052,.14,.052);
      if(i%3===0)put(cloud,0xff7733,u,.34+t,v,1.6*(1-t));
    }
    flash(x,1,Z,hot,7);
  }
  // Restore procedural offsets after the draw. Never move a hitbox or retain a dead skeleton.
  function tilt(object,angle,y,roll=0){
    const old=object.rotation.x,base=object.position.y,z=object.rotation.z;
    object.rotation.x+=angle;object.position.y+=y;object.rotation.z+=roll;
    undo.push(()=>{object.rotation.x=old;object.position.y=base;object.rotation.z=z;});
  }
  function actor(e){
    if(!e?.hp||!e.body.visible)return;
    const p=e.body.position,x=p.x,z=p.z+(deepRoom?.z||0),yaw=Math.atan2(e.vx,e.vz);
    const warn=e.mode==='warn'||e.mode==='windup'||e.mode==='echo';
    const pulse=stage===8?deepRoom.pulse:e.attack==='pulse';
    const winding=warn&&(stage!==7||e.attack==='charge');
    const rush=e.mode==='charge'||stage===8&&e.mode==='attack'&&!pulse;
    const model=e.orb||(stage===8?deepRoom.model:e.body.children[0]);
    if(!model)return;
    const f=clamp(1-(e.until-time)/(e.windup||970));
    const recoil=clamp(1-(time-(e.flinch??-Infinity))/300);
    if(!quiet&&recoil)tilt(model,-.28*recoil,.09*recoil);
    if(!quiet&&e.smashed&&time-e.smashed<245)tilt(model,.29,-.19);
    if(warn&&pulse||stage===4&&sentinelCast?.wave&&sentinelCast.caster===e&&sentinelCast.time<1.15){
      const t=stage===4?clamp(sentinelCast.time/1.15):f;
      tilt(model,-.26*t,.27*t);
      if(stage===7)for(const limb of e.body.forelegs)tilt(limb,-1.23*t,.66*t);
      put(flare,gold,x,1.82+t,z,.49*t);
      for(let i=0;i<10;i++)put(rock,0x925967,x+sin(i*5)*1.7,.2*t,z+cos(i*5)*1.7,.12*t);
    }else if(winding||rush){
      const dx=sin(yaw),dz=cos(yaw);
      const c=e.feintAt||e.feint?violet:hot;
      const step=quiet?0:sin(time*.026);
      if(winding){
        if(e.roar!==e.until){e.roar=e.until;cue('growl');}
        tilt(model,.18*f,-.22*f);
        const reach=stage===4?(e.cross?6.5:5.4):stage===7&&edition>=99&&e.hp===1?7.42:stage===7?6.5:7;
        fracture(x,z,reach,c,.55+.45*f,4,yaw);
        // Tapering side rails and moving teeth show which way the beast commits.
        for(const sign of [-1,1]){
          const w=sign*(stage===4?1.3:stage===7?1.38:1.62);
          strip(16,k=>{
            const u=x+dx*k*reach+dz*w,v=z+dz*k*reach-dx*w;
            edge(u,.117,v,u,.14+.58*f*(1-k),v,c,.82,.02);
          });
          for(let j=0;j<4;j++){
            const distance=1.05+(j+(quiet?.65:f))*1.14;
            line(x+dx*distance+dz*w*.7,.13,z+dz*distance-dx*w*.7,
              x+dx*(distance+.61),.13,z+dz*(distance+.61),j===Math.floor(4*f)?white:c,.069,.84);
          }
        }
        for(const side of [-1,1]){
          const u=x+dx*1.5+side*dz*.46,v=z+dz*1.5-side*dx*.46;
          put(flare,hot,u,1.38-.42*f,v,.09+.14*f,.085+.06*f,.16,yaw);
          put(flare,white,u,1.38-.42*f,v,.07*f);
          for(let i=0;i<6;i++)put(rock,0x926656,u+sin(i*2)*.63,.05+.22*f*Math.abs(step),v+cos(i*2)*.6,.077);
          put(cloud,0xcb9662,u,.26,v,.45+.56*f);
        }
        flash(x+dx*1.5,1,z+dz*1.5,c,5*f);
      }else{
        if(!quiet&&(!e.trailAt||time-e.trailAt>68)){
          imprint(e,time,false);
          emit('track',x,z,time,540,c,1,yaw);e.trailAt=time;
          nightLight.burst(x,.18,z,c,true);
        }
        for(const side of [-1,1])strip(22,k=>{
          const d=2*k*k+.37,b=1.54-4*k;
          const u=x+dx*b+side*dz*d,v=z+dz*b-side*dx*d;
          edge(u,.18,v,u,.44+sin(k*PI)*1.4,v,k<.2?white:c,.83*(1-k),.03);
        });
        if(!quiet&&Math.hypot(hero.position.x-x,hero.position.z-z)<4)kick=Math.max(.19,kick);
      }
      if(stage===7)for(const leg of e.body.forelegs){
        const swing=leg.position.x>0?step:-step;
        tilt(leg,swing*.44,Math.max(0,swing)*.26);
      }
    }
    if(stage===7&&warn&&e.attack==='shards')drop(deepRoom.zone.position.x,deepRoom.zone.position.z+deepRoom.z,f,false);
    if(stage===8&&deepRoom.spell&&e.mode==='cast'){
      const s=deepRoom.spell,P=s.group.position;
      if(s.kind==='prison')vortex(P.x,P.z+deepRoom.z,3,clamp(1-(e.until-time)/s.duration));
      else arc(x,2,z,P.x,.4,P.z+deepRoom.z,0xae88ff,.9);
    }
  }
  // Sample the displayed pose for a short wake or a falling silhouette.
  const echoes=Array.from({length:4},()=>{
    const data=new THREE.BufferAttribute(new Float32Array(3*1450),3).setUsage(THREE.DynamicDrawUsage);
    const geom=new THREE.BufferGeometry();geom.setAttribute('position',data);
    const mesh=new THREE.Points(geom,new THREE.PointsMaterial({size:.085,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
    mesh.visible=false;mesh.frustumCulled=false;root.add(mesh);
    return {mesh,data,end:0};
  });
  const samplePoint=new THREE.Vector3();
  function imprint(actor,now,fall){
    if(reduceHeroEffects.matches)return;
    const slot=echoes.find(s=>s.end<=now);
    if(!slot)return;
    const obj=actor.orb||actor.body;
    obj.updateWorldMatrix(true,true);
    const {data,mesh}=slot;
    let n=0,total=0;
    obj.traverse(m=>{if(m.isMesh&&m.visible)total+=m.geometry.attributes.position.count;});
    const step=Math.max(1,Math.ceil(total/data.count));
    actor.body.getWorldPosition(mesh.position);
    obj.traverse(m=>{
      if(!m.isMesh||!m.visible)return;
      for(let i=0;i<m.geometry.attributes.position.count&&n<data.count;i+=step){
        m.getVertexPosition(i,samplePoint).applyMatrix4(m.matrixWorld).sub(mesh.position);
        data.setXYZ(n++,samplePoint.x,samplePoint.y,samplePoint.z);
      }
    });
    slot.fall=fall;slot.life=fall?880:233;slot.end=now+slot.life;
    mesh.material.color.setHex(fall?gold:hot);
    mesh.geometry.setDrawRange(0,n);data.needsUpdate=true;
  }
  // A single small colour copy on high only, never a second scene render.
  const patch=256,origin=new THREE.Vector2(),screen=new THREE.Vector2(),focus=new THREE.Vector3();
  const heat=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    uniforms:{origin:{value:origin},screen:{value:screen},frame:{value:null},power:{value:0}},
    depthTest:false,depthWrite:false,transparent:true,
    vertexShader:'uniform vec2 origin,screen;void main(){gl_Position=vec4((origin+uv*256.)/screen*2.-1.,0.,1.);}',
    fragmentShader:`uniform sampler2D frame; uniform float power; uniform vec2 origin;
      void main(){
        vec2 p=(gl_FragCoord.xy-origin)/256.,d=p-.5;
        float a=(1.-smoothstep(.26,.48,length(d)))*power;
        vec2 uv=p+d*.064*sin(length(d)*54.-10.*power)*a;
        gl_FragColor=vec4(texture2D(frame,uv).rgb,a);
      }`
  }));
  heat.frustumCulled=false;heat.renderOrder=12;heat.visible=false;root.add(heat);
  const tex=heat.material.uniforms.frame;
  heat.onBeforeRender=()=>renderer.copyFramebufferToTexture(origin,tex.value);
  function refraction(){
    heat.visible=false;
    if(level!==2||quiet){tex.value?.dispose();tex.value=null;return;}
    if(!kick||light.intensity<=0)return;
    renderer.getDrawingBufferSize(screen);
    if(Math.min(screen.x,screen.y)<patch)return;
    camera.updateMatrixWorld();
    focus.copy(light.position).project(camera);
    if(Math.abs(focus.x)>1||Math.abs(focus.y)>1||Math.abs(focus.z)>1)return;
    origin.set((focus.x+1)*screen.x*.5-128,(focus.y+1)*screen.y*.5-128);
    origin.clampScalar(0,Infinity);
    origin.set(Math.min(screen.x-patch,origin.x),Math.min(screen.y-patch,origin.y)).floor();
    tex.value??=new THREE.FramebufferTexture(patch,patch);
    heat.material.uniforms.power.value=kick;
    heat.visible=true;
  }
  // V9.9. Paired sentinels commit to one point. The second arrives later,
  // cannot retarget mid-rush and remains interruptible by the normal stun.
  let pairReady=0,intro=null;
  function pincer(now){
    if(now<pairReady||sentinelCast||!guards.every(g=>g.hp&&g.mode==='idle'&&g.until<=now))return;
    const p=hero.position;
    const lines=guards.map(g=>{
      const q=g.body.position,dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);
      return {g,d,x:dx/(d||1),z:dz/(d||1)};
    });
    if(lines.some(o=>o.d<1.55||o.d>6.4))return;
    const [a,b]=lines;
    if(a.x*b.x+a.z*b.z>.84)return;
    lines.forEach(({g,x,z},i)=>{
      Object.assign(g,{mode:'windup',vx:x,vz:z,until:now+1100+340*i,feintAt:0,cross:true});
      g.warning.visible=true;g.warning.position.copy(g.body.position);
      g.body.rotation.y=g.warning.rotation.y=Math.atan2(x,z);
      g.warnMaterial.color.setHex(i?gold:hot);
    });
    pairReady=now+8800;castDelay=Math.max(castDelay,3);
    cue('warn-charge');toast('双卫合围 · 沿两道红线的夹角闪出！');
  }
  function fractureFloor(room,now,x,z){
    room.fissure={x,z,start:now};
    emit('crater',x,z,now,3100,hot,3.6);
    toast('余震 · 离开裂口或起跳！');
  }
  function lordTick(r,now){
    if(!r.enemy.hp||finished){r.fissure=r.seal=r.echoAt=null;return;}
    const p=hero.position,s=r.fissure;
    if(s&&now-s.start>=1270){
      r.fissure=null;crash(s.x,s.z,now,hot,3.6);
      if(Math.hypot(p.x-s.x,p.z-s.z)<3.6&&p.y<shockwaveHeight)nestAttack(now,false);
    }
    if(r.echoAt&&now>=r.echoAt.at){
      const {x,z}=r.echoAt;r.echoAt=null;
      launch(x,z,6.5,now,11);cue('beast-wave');
    }
    if(r.slice&&r.phase===2&&r.enemy.hp<=4&&!r.seal){
      r.seal={start:now,next:now+2400};
      cue('temple-phase');toast('两翼塌陷 · 退回紫墙之间！');
    }
    if(r.seal&&now>=r.seal.next&&Math.abs(p.x)>6.15){
      r.seal.next=now+1150;nestAttack(now,false);
    }
  }
  function entrance(now){
    intro={start:now,x:hero.position.x,z:hero.position.z};
  }
  function lordDraw(r,now){
    const p=hero.position;
    if(intro){
      const f=clamp((now-intro.start)/1050);
      if(f>=1||quiet||Math.hypot(intro.x-p.x,intro.z-p.z)>.2||!grounded||stage===4&&eclipse||
        r?.enemy&&r.enemy.mode!=='pursue')intro=null;
      else{
        const t=sin(f*PI);
        camera.translateX(t*1.28);camera.translateZ(-1.75*t);
        camera.rotateY(.12*t);
      }
    }
    if(stage===4&&eclipse||r?.pass)return;
    const list=stage===4?guards:[r?.enemy];
    const fierce=stage===4?guards.some(g=>g.hp===0):r?.slice?r.phase===2:r?.enemy?.hp<=3;
    if(fierce){
      const base=sun.color.clone();
      sun.color.lerp(color.setHex(r?.slice?0xff4e75:0xff7139),.49);
      undo.push(()=>sun.color.copy(base));
    }
    for(const a of list){
      if(!a?.hp||!a.body.visible)continue;
      const rage=a.hp<=(stage===8?4:stage===7&&r.phase?3:1);
      if(!rage&&!(r?.slice&&r.phase===2))continue;
      const x=a.body.position.x,z=a.body.position.z+(r?.z||0);
      const c=rage?hot:violet;
      flash(x,2.2,z,c,rage?12:6);
      if(!rage)continue;
      // Tint only during this draw. Some armour materials are shared between visits.
      const shell=a.orb||r.model||a.body.children[0];
      const seen=new Set();
      shell.traverse(m=>{
        const mat=m.material;
        if(!mat?.emissive||seen.has(mat))return;
        seen.add(mat);
        const red=mat.emissive.r;
        mat.emissive.r+=.22;
        undo.push(()=>{mat.emissive.r=red;});
      });
      for(let j=0;j<5;j++)strip(11,k=>{
        const b=j*tau/5+k*1.1+(quiet?0:now*.002);
        const d=1.16+.15*sin(k*12);
        const u=x+sin(b)*d,v=z+cos(b)*d;
        edge(u,.3+k*2,v,u+.08,.32+k*2,v+.08,c,.95,.48);
      });
    }
    if(!r?.enemy?.hp)return;
    if(r.fissure||r.echoAt){
      const s=r.fissure||r.echoAt;
      const t=r.fissure?clamp((now-s.start)/1270):clamp(1-(s.at-now)/990);
      const d=r.fissure?3.6:6.5;
      strip(60,k=>{
        const x=sin(k*tau),z=cos(k*tau);
        edge(s.x+d*x,.12,s.z+d*z,s.x+(d-.38)*x,.1+.4*t,s.z+(d-.38)*z,r.fissure?hot:gold,.97,.07);
      });
      fracture(s.x,s.z,d*t,hot,.85,6);
    }
    if(r.seal){
      const t=clamp((now-r.seal.start)/2400);
      for(const sign of [-1,1]){
        const x=sign*6.15;
        line(x,.18,r.z-13,x,.18,r.z+14,violet,.13);
        for(let i=-12;i<=13;i++){
          const y=t*(1+.6*cos(i*8));
          put(gem,i%2?0x925cf3:0x4e254e,x+sign*.57,y*.45,r.z+i,.58,y,.8,i,sign*.34);
          if(i%3===0)put(rock,0x4f3d68,x+sign*(1.6+.2*cos(i)),(1-t)*6,r.z+i,1.13,.72,1.24,i);
        }
      }
    }
  }

  let solar=null,falling=[];
  function frame(dt,now){
    root.visible=stage===4||stage===7||stage===8;
    if(!root.visible)return;
    time=now;level=graphics.tier;quiet=reduceHeroEffects.matches;
    count=0;light.intensity=0;
    for(const b of batches)b.count=0;
    const p=hero.position;
    if(stage===4){
      for(const g of guards)actor(g);
      if(sentinelCast){
        const {x,z}=sentinelMark.position,t=sentinelCast.time;
        if(!sentinelCast.wave)drop(x,z,clamp(t/1.35),false);
        else if(t>=1.15)crest(x,z,markRim.scale.x,gold);
      }
      if(eclipse&&solar){
        const {state,z,r,f}=solar;
        if(state==='wave')crest(0,z,r,gold);
        if(state==='lock'||state==='track')put(flare,hot,0,2,z,.32+.64*f);
      }
    }else if(!deepRoom?.pass&&deepRoom?.enemy){
      actor(deepRoom.enemy);
      if(deepRoom.lava?.visible)lava(deepRoom);
      if(deepRoom.special?.mode==='cage'&&deepRoom.cageFX){
        const {x,z,f}=deepRoom.cageFX;vortex(x,z,3.14,f);
      }
      if(deepRoom.special?.mode==='rockfall')for(const m of falling)drop(m.x,m.z,m.f,true);
    }
    if(edition>=99)lordDraw(deepRoom,now);
    if(now<shieldUntil&&wardCharges)put(lattice,ice,p.x,p.y+1.25,p.z,1.32,1.5,1.32,quiet?0:now*.001);
    for(const w of waves)crest(w.x,w.z,w.front,gold,1-clamp((now-w.start-w.r/w.speed*1000)/180));
    for(let i=events.length-1;i>=0;i--){
      const o=events[i];
      if(now>=o.start+o.life)events.splice(i,1);
      else if(now>=o.start)drawEvent(o);
    }
    for(const {mesh,end,life,fall} of echoes){
      const a=clamp((end-now)/life);
      mesh.visible=a>0&&!quiet;mesh.material.opacity=a*.88;
      mesh.rotation.z=fall?1.52*(1-a*a):0;
    }
    for(const b of batches){
      b.visible=b.count>0;
      if(b.visible)b.instanceMatrix.needsUpdate=b.instanceColor.needsUpdate=true;
    }
    geo.setDrawRange(0,count/4*6);silk.visible=count>0;
    if(count)pos.needsUpdate=rgba.needsUpdate=true;
    if(!quiet){
      camera.position.y-=.15*kick*kick;
      if(zoom)camera.position.lerp(p,.125*zoom);
    }
    refraction();
    kick=Math.max(0,kick-4.6*dt);zoom=Math.max(0,zoom-1.56*dt);
  }
  function restore(){while(undo.length)undo.pop()();}
  function reset(){
    restore();events.length=waves.length=falling.length=0;light.intensity=kick=zoom=0;
    intro=null;pairReady=0;solar=null;root.visible=false;heat.visible=false;tex.value?.dispose();tex.value=null;
    for(const s of echoes)s.end=0;
    for(const g of guards)g.smashed=g.roar=g.trailAt=g.flinch=undefined;
  }
  reset();
  return {pincer,fractureFloor,lordTick,entrance,frame,restore,reset,hit,contact,deflect,launch,tick,crash,emit,down,waves,
    sun(state,z,r,f){solar={state,z,r,f};},
    rain(rubble,z,f){falling=rubble.map(({g})=>({x:g.position.x,z:z+g.position.z,f}));},
    stats:()=>({count,events:events.length,heat:heat.visible,particles:rock.count,dust:cloud.count})};
}

;
// V9.7. Keep world-space highlights anchored to the room when the camera orbits.
function createRadiance(){
  const accent={value:new THREE.Color()},detail={value:0},time=nightInk.nightTime;
  const palette=[0,0xff9745,0x66f8ff,0xb281ff,0xff5731,0xffce79,0x49e7ff,0xff853a,0x798aff,0xffc66d,0xffb376];
  const skies=[0,0xe1dfef,0xa7efff,0xe0c5ff,0xfed7c2,0xffeed9,0xb0dfff,0xd8c7ff,0xc2d0ff,0xffedcd,0xffedd4];
  const hemi=scene.children.find(o=>o.isHemisphereLight);
  const shade=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:false,uniforms:{accent,detail},
    vertexShader:`varying vec2 st;
      void main(){st=position.xy;gl_Position=vec4(st,0.,1.);}`,
    fragmentShader:`varying vec2 st; uniform vec3 accent;uniform float detail;
      void main(){
        float edge=smoothstep(.22,2.,dot(st,st));
        float veil=smoothstep(.22,1.,st.y)*(.5+.5*st.x);
        gl_FragColor=vec4(vec3(.013,.018,.06)+accent*veil*.22,edge*(.21+.075*detail));
        #include <colorspace_fragment>
      }`
  }));
  shade.renderOrder=90;shade.frustumCulled=false;scene.add(shade);
  const inks={accent,detail,duskTime:time};
  let last=0,crystalPass=null;
  function enter(){
    const blood=expedition.moon;
    accent.value.setHex(blood?0xff325e:palette[stage]);
    sun.color.setHex(blood?0xffab9e:skies[stage]);
    hemi.color.setHex(stage===6||stage===8?0x9ec5ff:0xc0cbff);
    hemi.groundColor.setHex(blood?0x713349:stage===1||stage===7||stage===10?0x714034:0x473366);
    hemi.intensity=stage===8?1.04:1.38;
    shade.visible=!forgePrototype;
    detail.value=graphics.tier*.5;
    last=0;
  }
  // Mirror the viewing ray below the cavern lake. Project each fragment into
  // the last reflected camera, so cached frames stay still during motion.
  const reflection=new THREE.PerspectiveCamera();
  const ray=new THREE.Vector3();
  function release(){
    if(!crystalPass)return;
    crystalPass.target.dispose();
    crystalPass.uniforms.mirror.value=null;
    crystalPass.uniforms.reflectivity.value=0;
    crystalPass=null;
  }
  function frame(now){
    detail.value=graphics.tier*.5;
    if(stage!==6||graphics.tier!==2||!deepRoom?.lakeMesh){
      release();return;
    }
    if(crystalPass&&now>=last&&now-last<115)return;
    last=now;
    const surface=deepRoom.lakeMesh,uniforms=surface.material.uniforms;
    if(!crystalPass){
      const target=new THREE.WebGLRenderTarget(256,256,{generateMipmaps:false,depthBuffer:true});
      crystalPass={target,uniforms};uniforms.mirror.value=target.texture;
    }
    const y=surface.position.y;
    reflection.position.copy(camera.position);reflection.position.y=2*y-camera.position.y;
    camera.getWorldDirection(ray);ray.y*=-1;
    reflection.up.set(0,-1,0);
    reflection.lookAt(ray.add(reflection.position));
    reflection.projectionMatrix.copy(camera.projectionMatrix);
    reflection.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    reflection.updateMatrixWorld();
    uniforms.reflectedView.value.multiplyMatrices(reflection.projectionMatrix,reflection.matrixWorldInverse);
    const prev=renderer.getRenderTarget(),shadows=renderer.shadowMap.autoUpdate;
    try{
      renderer.shadowMap.autoUpdate=false;
      surface.visible=shade.visible=false;
      renderer.setRenderTarget(crystalPass.target);
      renderer.render(scene,reflection);
      uniforms.reflectivity.value=.48;
    }finally{
      renderer.setRenderTarget(prev);surface.visible=shade.visible=true;
      renderer.shadowMap.autoUpdate=shadows;
    }
  }
  function water(room){
    const pool=room.pool;
    Object.assign(pool.uniforms,{mirror:{value:null},reflectivity:{value:0},reflectedView:{value:new THREE.Matrix4()}});
    pool.vertexShader='varying vec4 reflected;uniform mat4 reflectedView;\n'+pool.vertexShader.replace(
      'p=position.xy;','p=position.xy;reflected=reflectedView*modelMatrix*vec4(position,1.);');
    pool.fragmentShader='uniform sampler2D mirror;uniform float reflectivity;varying vec4 reflected;\n'+pool.fragmentShader.replace(
      '#include <colorspace_fragment>',`
        vec2 uv=.5+.5*reflected.xy/max(.001,reflected.w);
        vec2 ripple=vec2(b,sin(15.*q.y+t+2.*a));
        if(reflectivity>0.&&reflected.w>0.){
          vec2 safe=smoothstep(vec2(0.),vec2(.065),min(uv,1.-uv));
          vec3 lake=texture2D(mirror,clamp(uv+ripple*.006,.001,.999)).rgb;
          gl_FragColor.rgb=mix(gl_FragColor.rgb,lake*vec3(.65,.94,1.22),reflectivity*safe.x*safe.y);
        }
        gl_FragColor.rgb+=vec3(.095,.41,.58)*pow(abs(b),12.)*(.2+.8*line);
        #include <colorspace_fragment>`);
  }
  function stone(shader){
    Object.assign(shader.uniforms,inks);
    shader.fragmentShader='uniform vec3 accent;uniform float detail,duskTime;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        vec3 sight=normalize(vViewPosition);
        float edge=pow(1.-clamp(dot(sight,normal),0.,1.),3.);
        vec3 r=reflect(-sight,normal);
        float sky=pow(max(0.,dot(r,normalize(vec3(-.44,.73,.38)))),9.);
        float lineNoise=sin(ruin.y*21.+ruin.z*.55+ruin.x*1.6);
        float strata=.53+.47*cos(4.*lineNoise+ruin.z*1.1);
        outgoingLight*=.96+.09*strata;
        outgoingLight+=accent*(sky*.095+edge*(.052+.14*strata))*(.55+.45*detail);
        #include <opaque_fragment>`);
  }
  function floor(material,width,depth,center){
    material.customProgramCacheKey=()=> 'lantern-mosaic';
    material.onBeforeCompile=shader=>{
      patina(shader);
      shader.uniforms.courtSize={value:new THREE.Vector3(width*.5+.64,depth*.187,center)};
      shader.fragmentShader='uniform vec3 courtSize;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`
          vec3 viewRay=normalize(ruin-cameraPosition);
          float reach=max(.12,-viewRay.y);
          vec2 streak=ruin.xz+viewRay.xz*(3.95/reach);
          vec2 dist=vec2(abs(streak.x)-courtSize.x,streak.y-courtSize.z);
          dist.y-=courtSize.y*clamp(floor(dist.y/courtSize.y+.5),-2.,2.);
          float flare=1./(1.+dot(dist,dist)*.27);
          float fleck=.74+.26*sin(ruin.x*18.+ruin.z*52.+sin(ruin.z*26.));
          float halo=exp(-.17*abs(abs(ruin.x)-courtSize.x));
          outgoingLight+=accent*(.23*flare*fleck+.038*halo)*(.89+.11*sin(duskTime*2.3));
          #include <opaque_fragment>`);
    };
  }
  function polish(mat,gem=false){
    if(!mat?.isMeshStandardMaterial||mat.userData.lacquer)return;
    mat.userData.lacquer=true;
    mat.customProgramCacheKey=()=>gem?'garnet':'cast-metal';
    mat.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,inks);
      shader.fragmentShader='uniform vec3 accent;uniform float detail,duskTime;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`
          vec3 V=normalize(vViewPosition);
          vec3 R=reflect(-V,normal);
          float glint=pow(max(0.,dot(R,normalize(vec3(.6,.8,.32)))),36.);
          float edge=pow(1.-clamp(dot(normal,V),0.,1.),3.);
          float strip=pow(.5+.5*sin(R.y*6.+R.x*2.),12.);
          outgoingLight+=vec3(1.,.91,.74)*glint*.5+diffuseColor.rgb*(strip*.42+edge*.32);
          outgoingLight+=accent*edge*.12;
          ${gem?'outgoingLight+=vec3(.17,.47,.93)*(.08+.58*edge+.25*strip)*(.92+.08*sin(duskTime*2.8));':''}
          #include <opaque_fragment>`);
    };
  }
  return {enter,frame,water,stone,floor,polish,release,shade,get reflecting(){return !!crystalPass;}};
}

;
// Shared across rooms. Particle storage is bounded even when many targets are hit together.
const nightInk={awaken:{value:0},nightTime:{value:0},nightSurge:{value:0},nightDanger:{value:0}};

function patina(shader){
  shader.vertexShader='varying vec3 ruin;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',`
    #include <worldpos_vertex>
    vec4 localRuin=vec4(transformed,1.);
    #ifdef USE_INSTANCING
      localRuin=instanceMatrix*localRuin;
    #endif
    ruin=(modelMatrix*localRuin).xyz;`);
  shader.fragmentShader='varying vec3 ruin;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    #ifdef USE_BUMPMAP
      vec2 stone=ruin.xz+ruin.y*vec2(.56,.84);
      float weather=texture2D(bumpMap,stone*.065).r;
      float chips=texture2D(bumpMap,stone*.34).r;
      float fissure=abs(fract(stone.y*.71+stone.x*.26+weather*.84+chips*.22)-.5);
      float seam=1.-smoothstep(.003,.018+fwidth(fissure),fissure);
      float moss=smoothstep(.54,.72,weather*.68+chips*.32)*(1.-smoothstep(.24,2.4,abs(ruin.y)));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.054,.161,.121),moss*.53);
      diffuseColor.rgb*=.92+.28*chips-.42*seam;
    #endif`);
  radiance?.stone(shader);
}

function createNightLight(){
  const group=new THREE.Group(),pose=new THREE.Object3D(),v=new THREE.Vector3();
  const count=96,grain=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),
    new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),count);
  grain.frustumCulled=false;
  grain.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const grains=Array.from({length:count},()=>({life:0,color:new THREE.Color()}));
  let cursor=0,surge=0;
  const ghost=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({
    color:0x54baff,transparent:true,size:.064,blending:THREE.AdditiveBlending,depthWrite:false
  }));
  const data=new THREE.BufferAttribute(new Float32Array(3*1024),3).setUsage(THREE.DynamicDrawUsage);
  ghost.geometry.setAttribute('position',data);
  ghost.frustumCulled=false;
  group.add(ghost,grain);scene.add(group);
  function reset(){
    for(const g of grains)g.life=0;
    grain.visible=ghost.visible=false;
    surge=nightInk.nightSurge.value=0;
  }
  reset();
  function burst(x,y,z,color,dust=false){
    if(reduceHeroEffects.matches||forgePrototype)return;
    const n=(graphics.tier+1)*(dust?5:9);
    for(let i=0;i<n;i++){
      const g=grains[cursor++%count],a=i*2.4+cursor*.035;
      const speed=(1+(i*7%13)/6)*(dust?.9:1.8);
      g.x=x;g.y=y;g.z=z;g.dx=Math.cos(a)*speed;g.dz=Math.sin(a)*speed;
      g.dy=(.5+(i*3%11)/10)*(dust?1.75:3.7);
      g.life=.24+.021*(i%11);g.dust=dust;
      g.color.setHex(i%4?color:0xffebbc);
    }
  }
  // Freeze a sparse sample of the current skinned pose, never clone the skeleton.
  function dodge(){
    if(!mixer||reduceHeroEffects.matches||!graphics.tier)return;
    let n=0;
    mixer.getRoot().traverse(o=>{
      if(!o.isSkinnedMesh||!o.getVertexPosition)return;
      const length=o.geometry.attributes.position.count;
      for(let i=0;i<length&&n<data.count;i+=Math.max(1,Math.floor(length/768))){
        o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld);
        data.setXYZ(n++,v.x,v.y,v.z);
      }
    });
    data.needsUpdate=true;
    ghost.geometry.setDrawRange(0,n);
    ghost.material.opacity=.76;ghost.visible=n>0;
  }
  function update(dt,now){
    const reduce=reduceHeroEffects.matches;
    nightInk.nightTime.value=reduce?0:now*.001;
    surge=Math.max(0,surge-dt*1.85);
    nightInk.nightSurge.value=reduce?0:surge;
    nightInk.nightDanger.value=heroHp===1?1:0;
    if(reduce){reset();return;}
    if(ghost.visible){
      ghost.material.opacity=Math.max(0,ghost.material.opacity-dt*2.55);
      ghost.visible=ghost.material.opacity>0;
    }
    let n=0;
    for(const g of grains){
      if(g.life<=0)continue;
      g.life-=dt;
      if(g.life<=0)continue;
      g.dy-=dt*10;
      g.x+=dt*g.dx;g.y+=dt*g.dy;g.z+=dt*g.dz;
      pose.position.set(g.x,g.y,g.z);
      pose.quaternion.setFromUnitVectors(pose.up,v.set(g.dx,g.dy,g.dz).normalize());
      const w=Math.min(1,g.life*7)*(g.dust?.045:.027);
      pose.scale.set(w,w*(g.dust?1.45:6),w);pose.updateMatrix();
      grain.setMatrixAt(n,pose.matrix);grain.setColorAt(n++,g.color);
    }
    grain.count=n;grain.visible=n>0;
    if(n)grain.instanceMatrix.needsUpdate=grain.instanceColor.needsUpdate=true;
  }
  return {reset,update,burst,dodge,cast(){surge=1;}};
}

;
// One star each for the exit, exploration and mastery. Remember the best
// single run, and preserve discovered pages independently of the score.
function createExpedition(){
  const key='nightGiant.expedition.1';
  const book=Array.from({length:10},()=>({best:0,found:false}));
  const pages=[
    ['炉火','从南侧金星出发，限时接力','60 秒内开门离开','纸上第一团蓝火，点亮了石门。'],
    ['第四束光','收齐三星屑，在第三殿追光','全程未受伤','第四面镜子里，驿风正在画我。'],
    ['星海回声','收齐三枚星铃','星桥零失足','我走了一步，听见两双脚步。'],
    ['日蚀','完成血月双卫','全战未受伤','影子退去，太阳还挂在角尖。'],
    ['云上金库','找齐三枚金星币','五分钟内通过','云海上的汽笛，像放学的铃声。'],
    ['水晶秘径','取得隐藏星核','全程零坠落','水下的星星，藏着回家的地图。'],
    ['变异兽巢','血月中找到余烬护符并通关','四段未受伤、零失足','我收起爪子，把火光护在手心。'],
    ['绯晶之怒','完成血月神殿','整场未受伤','晶甲碎成了满天星星。'],
    ['逆行时刻','第一座星盘东侧开启逆行，正中两次金心','零坠落','时间倒流，铅笔回到第一根线。'],
    ['未完的画','解开两道门锁后拾齐三张画页','护送全程未受伤','驿风画了一扇门，给我们一起回家。']
  ];
  const shelf=document.getElementById('star-book');
  const total=document.getElementById('star-total'),hint=document.getElementById('star-hint');
  const rows=pages.map(([name,find,master],i)=>{
    const row=document.createElement('li');
    const title=document.createElement('b'),line=document.createElement('span');
    row.append(title,line);shelf.append(row);
    return {row,title,line,name,find,master,i};
  });
  const marks=Array.from(levelOptions.children).slice(0,10).map(button=>{
    const mark=document.createElement('span');mark.className='chapter-stars';
    button.append(mark);return mark;
  });
  const relics=createRelics(),hazard=createMoonTrial();
  let moon=false,hurt=false,fell=false,elapsed=0,reversed=false,awarded='',lasting=true;
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  const pagesFound=()=>book.filter(row=>row.found).length;
  function read(){
    try{
      const saved=JSON.parse(localStorage.getItem(key));
      if(!Array.isArray(saved))return;
      book.forEach((record,i)=>{
        const best=saved[i]?.best;
        if(!Number.isInteger(best)||best<1||best>3)return;
        record.best=Math.max(record.best,best);
        record.found||=best>=2&&saved[i].found===true;
      });
    }catch(error){if(!(error instanceof SyntaxError))lasting=false;}
  }
  function paint(){
    total.textContent='远征手记　'+book.reduce((n,r)=>n+r.best,0)+'/30 ★　'+pagesFound()+'/10 页'+(lasting?'':' · 临时');
    for(const {row,title,line,name,find,master,i} of rows){
      const {best,found}=book[i];
      title.textContent=(i+1)+'　'+name+'　'+stars(best);
      row.classList.toggle('found',found);
      line.textContent=find+'　·　'+master+(found?'\n「'+pages[i][3]+'」':'');
      marks[i].textContent=stars(best)+(found?'　◆':'');
      marks[i].classList.toggle('lit',best>0);
    }
    if(stage){
      const [,find,master]=pages[stage-1];
      hint.textContent=practicing()||stage===5&&!forgePrototype?'本模式不计星':(moon?'血月挑战　':'')+'本关加星　'+find+'　·　'+master;
    }
  }
  function begin(enabled){
    moon=enabled&&[4,7,8].includes(stage);
    document.body.classList.toggle('blood-moon',moon);
    hurt=fell=reversed=false;elapsed=0;awarded='';
    hazard.reset();relics.hide();
  }
  function ready(){
    relics.begin();paint();
    if(moon)toast(['血月 · 双卫追斩','血月 · 兽巢裂地','血月 · 神殿交叉斩'][[4,7,8].indexOf(stage)]);
  }
  function tick(dt,now){
    if(finished||afterStory||practicing()||levelMenu.open||forgePrototype)return;
    elapsed+=dt;
    if(stage===4||stage===7||stage===8){
      if(moon)hazard.step(dt,now);
      return;
    }
    if(stage===9&&deepRoom.astrolabe.crossed)relics.hide();
    if(stage===9&&!deepRoom.astrolabe.crossed&&!reversed&&relics.tick(dt,now)){
      reversed=true;toast('逆行开启 · 星盘会回摆，命中两次金心！');
    }
    if(stage===1||stage===2&&mirrorTemple.picture||stage===10&&deepRoom.way>=2)relics.tick(dt,now);
  }
  function goals(){
    switch(stage){
      case 1:return [relics.done,elapsed<=60];
      case 2:return [relics.done,!hurt];
      case 3:return [starEcho.stars===3,!starEcho.falls];
      case 4:case 8:return [moon,!hurt];
      case 5:return [forgePrototype.kingdom.count()===3,forgePrototype.state.elapsed<=300];
      case 6:return [deepRoom.secret,!fell];
      case 7:return [moon&&deepRoom.run.treasure,!hurt&&!fell];
      case 9:return [reversed&&deepRoom.astrolabe.perfect>=2,!fell];
      case 10:return [relics.done,!hurt];
    }
  }
  function finish(){
    if(awarded||practicing()||stage===5&&!forgePrototype)return awarded;
    const [found,mastered]=goals();
    const score=1+Number(found)+Number(mastered);
    read();
    const record=book[stage-1];
    record.best=Math.max(record.best,score);record.found||=found;
    try{localStorage.setItem(key,JSON.stringify(book));}catch{lasting=false;}
    paint();hazard.reset();relics.hide();
    awarded='　'+stars(score)+(found?' · 收录「'+pages[stage-1][0]+'」':'');
    return awarded;
  }
  read();paint();
  return {begin,ready,tick,finish,paint,hit(){hurt=true;},fall(){fell=true;},
    cancel:hazard.reset,interrupt:hazard.interrupt,get moon(){return moon;},
    get reversed(){return reversed;},get afterword(){return stage===10&&pagesFound()===10;},
    get relics(){return relics;},get hazard(){return hazard;}};
}

// Shared geometry stays attached to the scene. Only the active beacon
// accepts a landing. The ground pointer always faces the next one.
function createRelics(){
  const root=new THREE.Group();
  scene.add(root);
  const crystal=new THREE.OctahedronGeometry(.47),band=new THREE.RingGeometry(.81,.91,48);
  const pale=new THREE.MeshBasicMaterial({color:0x80eaff});
  const gold=new THREE.MeshBasicMaterial({color:0xffdb6c});
  const halo=new THREE.MeshBasicMaterial({map:beamGlow,transparent:true,blending:THREE.AdditiveBlending,
    color:0xffb535,depthWrite:false,side:THREE.DoubleSide});
  const nodes=Array.from({length:3},()=>{
    const group=new THREE.Group(),gem=new THREE.Mesh(crystal,gold),rim=new THREE.Mesh(band,gold);
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(4,4),halo);
    glow.rotation.x=rim.rotation.x=-Math.PI/2;
    group.add(gem,rim,glow);root.add(group);
    return {group,gem,rim,glow};
  });
  const arrow=new THREE.Mesh(new THREE.ConeGeometry(.24,.64,4),gold);
  arrow.rotation.x=Math.PI/2;root.add(arrow);
  let route=[],next=0,time=0,left=0;
  function hide(){
    root.visible=false;
    delete progress.dataset.relay;
  }
  function begin(){
    hide();next=time=left=0;
    switch(stage){
      case 1:route=[[-5,9],[8,5],[-8,-2]];break;
      case 2:route=[[-7,-8],[7,-7],[0,5]];break;
      case 9:route=[[4,-50]];break;
      case 10:route=[[8,0],[-7,-4],[0,-8]];break;
      default:route=[];return;
    }
    const flip=stage!==9&&Math.random()<.5?-1:1;
    const z=stage===1?0:stage===2?-31.5:deepRoom.z;
    nodes.forEach(({group},i)=>{
      group.visible=i<route.length;
      if(group.visible)group.position.set(flip*route[i][0],.126,z+route[i][1]);
    });
  }
  function tick(dt,now){
    if(next===route.length)return true;
    root.visible=true;
    if(!reduceHeroEffects.matches)time+=dt;
    if(next&&left>0&&(left-=dt)<=0){
      next=0;toast('星火熄灭 · 回到第一颗金星重试');
    }
    if(next){
      const relay='✦ '+next+'/3'+(left>0?'　'+left.toFixed(1)+' 秒':'　收集画页');
      if(progress.dataset.relay!==relay)progress.dataset.relay=relay;
    }else if(progress.dataset.relay)delete progress.dataset.relay;
    const p=hero.position;
    for(const [i,{group,gem,rim,glow}] of nodes.entries()){
      group.visible=i>=next&&i<route.length;
      if(!group.visible)continue;
      const active=i===next;
      const a=time*1.8+i;
      gem.position.y=1.15+.16*Math.sin(a);
      gem.rotation.set(.23,a,.16);
      gem.material=rim.material=active?gold:pale;
      gem.scale.set(.72,active?1.43:.68,.72);glow.visible=active;
    }
    const goal=nodes[next].group.position;
    const dx=goal.x-p.x,dz=goal.z-p.z,d=Math.hypot(dx,dz);
    arrow.visible=d>2&&stage!==9;
    if(arrow.visible){
      arrow.position.set(p.x+dx*1.51/d,.24,p.z+dz*1.51/d);
      arrow.rotation.order='YXZ';arrow.rotation.y=Math.atan2(dx,dz);
    }
    if(!grounded||Math.abs(p.y)>.32||d>1.1)return false;
    nightLight.burst(goal.x,.81,goal.z,0xffb72e);cue('crystal');
    nodes[next++].group.visible=false;
    if(next===route.length){
      hide();
      if(stage!==9)toast('远征画页 · 通关后收入手记');
      return true;
    }
    left=stage===1?7:stage===2?6:0;
    toast(left?'追上下一颗金星 · '+left+' 秒':'画页 '+next+' / 3');
    return false;
  }
  return {begin,tick,hide,get done(){return next>0&&next===route.length;},
    get target(){return nodes[next]?.group.position;},get active(){return root.visible;}};
}

// Blood moon casts use the same simulation clock, armour, dodge windows
// and hurt grace as normal attacks. Never chase after the warning locks.
function createMoonTrial(){
  const root=new THREE.Group(),lanes=new THREE.Group(),quake=new THREE.Group();
  root.add(lanes,quake);scene.add(root);
  const red=new THREE.MeshBasicMaterial({color:0xff1544,transparent:true,depthWrite:false,opacity:.38});
  const edge=new THREE.MeshBasicMaterial({color:0xffb975});
  const halfWidth=1.15,reach=6.4,radius=3.35;
  // The approach to the guards has an open southern edge. Clip the warning
  // to the actual floor without shortening the strike on playable ground.
  const bounds={value:new THREE.Vector4()};
  function floorMask(shader){
    shader.uniforms.floorBounds=bounds;
    shader.vertexShader='varying vec2 moonPoint;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n moonPoint=(modelMatrix*vec4(position,1.)).xz;');
    shader.fragmentShader='varying vec2 moonPoint; uniform vec4 floorBounds;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>', `
        #include <color_fragment>
        if(abs(moonPoint.x)>floorBounds.x||abs(moonPoint.y-floorBounds.y)>floorBounds.z)discard;
        if(floorBounds.w>0.&&diffuseColor.a<.96){
          float line=abs(fract((moonPoint.x+moonPoint.y)*1.32)-.5);
          diffuseColor.rgb+=vec3(.16,.055,.01)*(1.-smoothstep(.03,.085,line));
        }`);
  }
  red.onBeforeCompile=edge.onBeforeCompile=floorMask;
  function flat(parent,geo,mat,x=0){
    const m=new THREE.Mesh(geo,mat);
    m.rotation.x=-Math.PI/2;m.position.set(x,mat===edge?.027:0,0);
    parent.add(m);return m;
  }
  flat(quake,new THREE.CircleGeometry(radius,60),red);
  flat(quake,new THREE.RingGeometry(radius-.09,radius,60),edge);
  const cuts=[0,1].map(i=>{
    const g=new THREE.Group();lanes.add(g);g.rotation.y=i*Math.PI/2;
    flat(g,new THREE.PlaneGeometry(2*halfWidth,2*reach),red);
    for(const side of [-1,1])flat(g,new THREE.PlaneGeometry(.085,2*reach),edge,side*halfWidth);
    return g;
  });
  const timer=flat(root,new THREE.RingGeometry(.93,1,40),edge);
  timer.position.y=.09;
  let wait=0,age=0,duration=0,angle=0,second=false;
  function reset(){
    wait=4;second=false;root.visible=false;
  }
  function interrupt(){
    if(root.visible){reset();cue('counter');toast('血月攻势已打断');}
  }
  function canStrike(){
    if(stage===4)return !guardOpen&&!eclipse&&!eclipseDelay&&guards.some(g=>g.hp&&g.mode!=='stun');
    const r=deepRoom,e=r?.enemy;
    if(!e?.hp||r.open||r.pass)return false;
    if(stage===7)return !r.special.mode&&!r.special.core&&!r.lava.visible&&e.mode!=='stun';
    return !r.show.intro&&!r.mirrors.active&&['move','warn','attack','echo'].includes(e.mode);
  }
  function step(dt,now){
    if(!canStrike()){
      if(root.visible)reset();
      return;
    }
    const p=hero.position;
    if(!root.visible){
      if((wait-=dt)>0)return;
      const source=stage===4?guards.find(g=>g.hp):deepRoom.enemy;
      const s=source.body.position;
      angle=Math.atan2(p.x-s.x,p.z-s.z-(stage===4?0:deepRoom.z))+(second?Math.PI/2:0);
      if(stage===4)bounds.value.set(arena.wallX,arena.centerZ,arena.depth*.5,1);
      else if(stage===8)bounds.value.set(sliceHalfWidth,deepRoom.z,14,1);
      else bounds.value.set(30,deepRoom.z,30,0);
      root.position.set(p.x,.16,p.z);root.rotation.y=angle;
      root.visible=true;quake.visible=stage===7;lanes.visible=!quake.visible;
      cuts[1].visible=stage===8;
      duration=stage===4?1.13:stage===7?1.46:1.27;age=0;
      cue('warn-shards');toast(stage===7?'血月裂地 · 跳过红圈！':stage===8?'血月交叉斩 · 逃出十字！':second?'追斩 · 再闪一次！':'血月双斩 · 侧移离开红线');
    }
    age+=dt;
    const u=Math.min(1,age/duration);
    timer.scale.setScalar((1-u)*2.65+.13);red.opacity=.22+u*.35;
    if(u<1)return;
    const dx=p.x-root.position.x,dz=p.z-root.position.z;
    const x=Math.abs(dx*Math.cos(angle)-dz*Math.sin(angle));
    const z=Math.abs(dx*Math.sin(angle)+dz*Math.cos(angle));
    const hit=stage===7?Math.hypot(dx,dz)<=radius&&p.y<shockwaveHeight:
      (x<=halfWidth&&z<=reach||stage===8&&z<=halfWidth&&x<=reach);
    root.visible=false;
    second=stage===4&&!second;wait=second?.38:stage===8?3.5:4.15;
    combatContact('slam',root.position.x,root.position.z,now);cue('impact');
    if(hit){if(stage===4)sentinelStrike(now);else nestAttack(now,false);}
  }
  reset();
  return {step,interrupt,reset,get active(){return root.visible;}};
}

;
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
      void main(){
        float f=sin(p.x*.93+sin(p.y*1.33+time))+cos(p.y*1.8+sin(p.x*.77-time));
        float heat=.5+.5*sin(f*2.+sin(p.x*3.1+p.y)+cos(p.y*3.-time));
        vec3 bright=mix(vec3(1.,.24,.022),vec3(.29,.35,1.),phase);
        vec3 col=vec3(.067,.018,.04)+bright*(.24*heat+.72*pow(heat,6.));
        ${edition>=97?`
        vec2 drift=p+vec2(time*.36,.33*sin(.46*p.y+time*.45));
        float ridges=sin(drift.x*3.7+f)+cos(drift.y*4.2-.81*f);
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
  if(feedback)combatContact(feedback,enemy.body.position.x,room.z+enemy.body.position.z,now);
  if(damage)awakening.hit(now,26);
  enemy.hp=Math.max(0,enemy.hp-damage);
  if(soundscape&&damage)cue(ram?(enemy.hp?'growlHit':'growlEnd'):(enemy.hp?'hiss':'hissEnd'));
  if(!enemy.hp)impact?.down(enemy,now);else if(damage)enemy.flinch=now;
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
function nestAttack(now,contact,lava=false){
  if(finished||brawl.evade(now))return;
  const room=deepRoom;
  if(now<shieldUntil&&wardCharges>0){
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
  if(!finished&&!special)advanceNestCombat(dt,now);
  if(deepRoom===room)updateNestSignals(room,dt,now);
}
function advanceNestCombat(dt,now){
  const room=deepRoom;
  if(room.open){
    if(liftDepthGate(room,dt)&&hero.position.z-room.z<room.bounds.gate+.5){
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
  document.title="第五关 · 天空机械王国 | 夜巨人";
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
        // Telegraph a short sprint by crouching. Never chase beyond the patrol ledge.
        const ahead=(state.x-foe.x)*foe.dir;
        if(foe.rush===0&&ahead>2.1&&ahead<5.4&&state.y<1.45){
          foe.rush=1.06;kingdom.burst(foe.x,1.32);
        }
        foe.rush=Math.max(0,foe.rush-dt);
        const speed=foe.rush>.48?0:foe.rush>0?3.35:.74;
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
      if(walking&&foe.rush>.48){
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
