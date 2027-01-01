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
    const claw=duel?.current;
    if(!quiet&&claw?.actor===e){
      const pull=claw.released?clamp(1-(time-claw.at)/235):clamp(1-(claw.at-time)/claw.lead);
      tilt(model,(claw.released?.39:-.23)*pull,-.11*pull,(claw.released?.18:-.24)*pull);
    }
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
    if(now<pairReady||sentinelCast||!guards.every(g=>g.hp&&g.mode==='idle'&&!duel?.held(g)&&g.until<=now))return;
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
