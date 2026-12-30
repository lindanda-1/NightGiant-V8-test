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
