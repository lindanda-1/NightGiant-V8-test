// V10.0 · 世界重构. The set never contributes a walkable surface or a hit target.
// Per-hall decoration bakes into the existing stone atlas, before its puzzle markings.
function inlayCourt(c,level,w,h,metal,fire){
  const tau=Math.PI*2;
  c.save();
  for(let side=0;side<2;side++){
    c.rotate(Math.PI);
    c.save();c.translate(w/2,0);
    const edge=c.createLinearGradient(-4,0,0,0);
    edge.addColorStop(0,'#08091b00');edge.addColorStop(.64,'#06082263');edge.addColorStop(1,'#03030de0');
    c.fillStyle=edge;c.fillRect(-4,-h/2,4,h);
    const n=Math.round(h/2.5),d=h/n;
    for(let i=0;i<n;i++){
      c.save();c.translate(-.87,(i+.5)*d-h/2);
      c.fillStyle='#060a17';c.fillRect(-.61,-d/2,1.22,d-.04);
      c.strokeStyle=metal+'b8';c.lineWidth=.036;
      c.strokeRect(-.56,-d/2+.06,1.12,d-.15);
      if(level===1){
        const hot=c.createLinearGradient(-.45,0,.45,0);
        for(const [pos,tint] of [[0,'#d3300c'],[.5,'#fff49d'],[1,'#ed4716']])hot.addColorStop(pos,tint);
        c.fillStyle=hot;c.fillRect(-.43,-d*.43,.86,d*.86);
        for(let j=-3;j<=3;j++){
          c.fillStyle='#1a1120';c.fillRect(-.52,j*d*.115-.08,1.04,.17);
          c.fillStyle='#aa5036';c.fillRect(-.51,j*d*.115-.08,1.02,.035);
        }
      }else{
        for(const sign of [-1,1]){
          c.save();c.scale(sign,1);
          c.beginPath();c.moveTo(0,-d*.44);c.lineTo(.48,0);c.lineTo(0,d*.44);c.lineTo(.13,0);
          c.fillStyle=(sign===1?fire:metal)+(level===4?'88':'97');c.fill();c.stroke();c.restore();
        }
      }
      for(const x of [-.69,.69]){
        c.fillStyle=metal;c.beginPath();c.arc(x,0,.053,0,tau);c.fill();
      }
      c.restore();
    }
    c.restore();
  }
  if(level===3){
    // A band of cool starlight, leaving the gold guide trail dominant.
    let seed=480;
    const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    c.rotate(-.54);
    for(let i=0;i<2500;i++){
      const x=(rand()+rand()+rand()-1.5)*5,y=(rand()-.5)*36;
      c.fillStyle=i%4?'#b8faff85':'#c4aaff60';
      const r=.013+rand()*.044;c.fillRect(x,y,r,r);
      if(i%60===0){c.fillRect(x-.09,y,.19,.019);c.fillRect(x,y-.12,.02,.25);}
    }
  }
  c.restore();
}

// World-space lighting on the floor. Use the normal stone samples already in
// patina(), no screen-sized buffers. Each room compiles only its own effect.
function courtLight(level){
  const pattern=[
    '',
    `float slot=abs(abs(q.x)-halfSpan+.87);
     float flicker=.8+.2*sin(duskTime*2.7+q.y*1.6+chips*6.);
     outgoingLight*=.78+.27*smoothstep(-.6,.3,sin(q.x*.72+q.y*.42));
     outgoingLight+=vec3(1.,.17,.014)*flicker*(.52*exp(-slot*.89)+.13*exp(-abs(q.y+11.)*.65));
     outgoingLight+=vec3(.95,.55,.07)*max(0.,.47-slot)*(.4+chips);`,
    `vec2 pane=mat2(.79,.61,-.61,.79)*q;
     float ray=abs(fract(pane.x*.22+sin(pane.y*.5)*.017+chips*.06)-.5);
     float band=smoothstep(.03,.16,ray)*(1.-smoothstep(.29,.45,ray));
     vec3 glass=mix(vec3(.07,.59,1.),vec3(.64,.2,1.),.5+.5*cos(pane.x*3.+duskTime*.26));
     outgoingLight=outgoingLight*(.74+.25*band)+glass*(.018+.093*band)*(.8+weather*.4);
     outgoingLight+=.08*vec3(.1,1.,.86)*pow(.5+.5*cos(q.y*1.3+q.x+chips*9.+duskTime*.6),6.);`,
    `float arm=q.x*.86+q.y*.51+weather*3.-1.5;
     float galaxy=exp(-.18*arm*arm)*(.30+.89*chips);
     outgoingLight*=vec3(.71,.78,.95);
     outgoingLight+=mix(vec3(.16,.04,.48),vec3(.07,.28,.52),.5+.5*sin(arm*1.7+weather*7.+duskTime*.19))*galaxy;`,
    `float rad=length(q);
     float angle=atan(q.y,q.x+.00001);
     float rays=pow(.5+.5*sin(24.*angle+sin(8.*angle+duskTime*.23)*.46),5.);
     float corona=exp(-abs(rad-7.82)*1.42);
     outgoingLight*=.73+.25*smoothstep(3.,7.,rad);
     outgoingLight+=vec3(1.,.25,.035)*(.26*corona+.18*rays*smoothstep(6.,10.,rad))*(.66+weather);`
  ];
  return 'vec2 q=ruin.xz-vec2(0.,courtSize.z);float halfSpan=courtSize.x-.64;\n'+pattern[level];
}

function buildVista(level,center,hall){
  const root=new THREE.Group(),clock={value:0},tick=[],resources=new Set();
  root.name='V10 vista '+level;root.position.z=center;scene.add(root);
  const tau=2*Math.PI;
  let seed=level*29401;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  const own=item=>(resources.add(item),item);
  const pose=new THREE.Object3D(),batches=new Map();
  // Instance the masonry, brass, crystals and inset light separately by primitive.
  const shapes={
    stone:()=>new THREE.BoxGeometry(),lit:()=>new THREE.BoxGeometry(),
    basalt:()=>new THREE.DodecahedronGeometry(.62),
    crystal:()=>new THREE.OctahedronGeometry(.65),
    drum:()=>new THREE.CylinderGeometry(.5,.5,1,10),
    needle:()=>new THREE.CylinderGeometry(.025,.56,1,6)
  };
  function part(kind,color,x,y,z,w,h,d,rz=0,ry=0,rx=0){
    if(!batches.has(kind))batches.set(kind,[]);
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz,'YXZ');
    pose.updateMatrix();batches.get(kind).push([pose.matrix.clone(),color]);
  }
  function finish(){
    for(const [kind,list] of batches){
      const material=kind==='lit'?new THREE.MeshBasicMaterial():new THREE.MeshStandardMaterial({
        roughness:kind==='crystal'?.24:.68,metalness:kind==='basalt'?.04:.29,flatShading:true
      });
      const mesh=own(new THREE.InstancedMesh(own(shapes[kind]()),own(material),list.length));
      const col=new THREE.Color();
      list.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,col.setHex(c));});
      root.add(mesh);
    }
    batches.clear();
  }
  // A card is either a solid backdrop below the stage or a masked emissive surface.
  function card(w,h,x,y,z,body,flat=false,opaque=false,uniforms={}){
    const m=own(new THREE.ShaderMaterial({
      uniforms:{t:clock,...uniforms},transparent:!opaque,depthWrite:opaque,
      blending:opaque?THREE.NormalBlending:THREE.AdditiveBlending,
      vertexShader:`varying vec2 st;
        void main(){ st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader:`varying vec2 st;uniform float t;
        float hash(vec2 v){vec3 p=fract(v.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
        float grain(vec2 p){
          vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
        }
        ${body}
      `
    }));
    const mesh=new THREE.Mesh(own(new THREE.PlaneGeometry(w,h)),m);
    if(flat)mesh.rotation.x=-Math.PI/2;
    mesh.position.set(x,y,z);root.add(mesh);return mesh;
  }
  const brass=0xc38648,slate=0x26263f;
  const sides=[-1,1];
  // Tall structures remain outside the far wall. Centre lanes are always unobstructed.
  if(hall){
    const {width,gateZ,lift}=hall;
    const fire=[0,0xffa554,0x79faff,0xffda97,0xff8153][level];
    const glow=[0,'1.,.37,.055','.1,.85,1.','.55,.3,1.','1.,.14,.025'][level];
    const z=gateZ-1.55;
    for(const side of sides){
      for(let i=0;i<7;i++){
        const x=side*(3.4+i*1.76),height=lift+4+Math.sin(i*.85)*2+(.2+rnd())*3;
        part('drum',slate,x,height/2,z-2,1.5,height,1.5);
        for(const dy of [0,.39,1.7]){
          part('drum',brass,x,height-dy,z-2,1.69,.19,1.69);
          part('lit',fire,x,height-dy-.15,z-1.235,.96,.046,.046);
        }
        part('needle',0x433a60,x,height+1.2,z-2,1.58,2.5,1.58);
      }
      if(level===1){
        // Smelting chutes and staggered bands of glowing slag behind the grate.
        for(const offset of [4.9,8.9]){
          const x=side*offset;
          for(const d of sides)part('stone',brass,x+d*.84,3,z+.76,.16,6,.36);
          for(let i=0;i<6;i++)part('stone',slate,x,i*.86+.46,z+.9,1.7,.085,.25);
          card(1.65,6,x,3,z+.75,`void main(){
            vec2 p=vec2(st.x*9.,st.y*2.+t*.81);
            float flow=grain(p)+.38*grain(p*3.3);
            vec3 col=mix(vec3(.72,.075,.008),vec3(1.,.91,.31),smoothstep(.32,1.3,flow));
            gl_FragColor=vec4(col,sin(st.x*3.14159)*(.67+.33*sin(st.y*3.14)));
          }`);
        }
      }
      if(level===2){
        // Paired fan vaults with folded glass and alternating gold ribs.
        for(let i=0;i<13;i++){
          const a=(i-6)*.145,x=side*width*.58,sz=4.7-Math.abs(i-6)*.23;
          part('crystal',i%2?0x70dafd:0x8767db,x-Math.sin(a)*sz*.56,2+Math.cos(a)*sz*.61,z+.28,.62,sz,.73,a);
          part('lit',i%2?0xa6ffe8:0xf6c188,x-Math.sin(a)*sz*.83,2+Math.cos(a)*sz*.83,z+.68,.041,sz*.47,.04,a);
        }
      }
    }
    // Backlit oculus above the gate, a solar eclipse in the guard hall.
    const size=level===4?13:9;
    card(size,size,hall.gateX,lift+7.2,z+.22,`void main(){
      vec2 p=st*2.-1.;float r=length(p),a=atan(p.y,p.x+.00001);
      float bars=pow(abs(sin(a*${level===3?'8.':'16.'}+t*.035)),16.);
      float ray=exp(-abs(r-.39)*6.)*(.34+bars*.48);
      float rim=exp(-abs(r-.39)*90.)+.4*exp(-abs(r-.48)*105.);
      float mask=1.-smoothstep(.67,.98,r);
      gl_FragColor=vec4(vec3(${glow}),mask*(ray+rim+${level===4?'0.':'max(0.,.4-r)*.85'}));
    }`);
    if(level===4)part('drum',0x100c20,0,7.2,z+.29,4.95,.12,4.95,0,0,Math.PI/2);
  }

  // Particles only over the gutters. Never draw yellow marks over the crate path.
  if(level===1||level===3||level===7||level===10){
    const count=level===7?220:148;
    const buffer=own(new THREE.BufferGeometry());
    const points=new Float32Array(count*3);
    for(let i=0;i<count;i++){
      const a=rnd()*tau,r=(level===7?20:14)+rnd()*4;
      points.set(hall?[(i%2?1:-1)*(hall.width*.5-.95+rnd()*.86),rnd(),(rnd()-.5)*hall.depth]:
        [Math.cos(a)*r,rnd(),Math.sin(a)*r],i*3);
    }
    buffer.setAttribute('position',new THREE.BufferAttribute(points,3));
    const motes=new THREE.Points(buffer,own(new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      uniforms:{t:clock,hue:{value:new THREE.Color(level===3?0x87dbff:level===10?0xffe3ac:0xff902a)}},
      vertexShader:`varying float fade;uniform float t;
        void main(){
          float a=fract(position.y+t*(.09+.08*position.y));
          vec3 p=vec3(position.x+sin(t+position.z*2.1+a*5.)*a*.67,a*a*6.,position.z+cos(a*4.+position.y)*.4);
          vec4 eye=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*eye;gl_PointSize=clamp((34.+60.*position.y)/max(1.,-eye.z),1.,9.);
          fade=(1.-a)*smoothstep(0.,.17,a);
        }`,
      fragmentShader:`varying float fade;uniform vec3 hue;
        void main(){vec2 p=gl_PointCoord-.5;
          float d=length(p*vec2(1.6,.88));gl_FragColor=vec4(hue,fade*(1.-smoothstep(.02,.51,d)));}`
    })));
    motes.frustumCulled=false;root.add(motes);
    tick.push(()=>buffer.setDrawRange(0,Math.ceil(count*[.28,.62,1][graphics.tier])));
  }
  if(level===6){
    // Two shoals of translucent, fork-tailed lantern fish, all below the bridges.
    const fish=own(new THREE.InstancedMesh(own(new THREE.PlaneGeometry(2.7,1.17)),own(new THREE.ShaderMaterial({
      depthWrite:false,transparent:true,blending:THREE.AdditiveBlending,uniforms:{t:clock},
      vertexShader:`varying vec2 p;void main(){p=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 p;uniform float t;
        void main(){
          float x=p.x,y=p.y+.13*sin(6.*x+3.1*t)*(.8-x);
          float body=length(vec2((x-.13)*1.34,y*2.8));
          float fin=abs(abs(y)-.46*max(0.,-x-.32));
          float fork=(1.-smoothstep(.02,.18,fin))*smoothstep(.38,.73,-x)*(1.-smoothstep(.78,1.,-x));
          float wing=max(0.,1.-length(vec2(x*2.9+.21,(abs(y)-.35+x*.73)*6.)));
          float spine=max(0.,1.-body);
          vec3 color=vec3(.14,.79,1.)*(spine+wing*.51+fork*.69)+vec3(.76,1.,.87)*pow(spine,3.);
          gl_FragColor=vec4(color,.87);
        }`
    })),18));
    fish.frustumCulled=false;root.add(fish);
    tick.push(t=>{
      fish.count=[6,12,18][graphics.tier];
      for(let i=0;i<fish.count;i++){
        const a=t*.18+i*.37,z=10-i*1.38;
        pose.position.set(Math.sin(a)*8.8,-3.45+.3*Math.sin(a*3),z+Math.cos(a)*4.4);
        pose.rotation.set(-tau/4,Math.atan2(4.4*Math.sin(a),8.8*Math.cos(a)),0,'YXZ');
        pose.scale.setScalar(.65+i%3*.19);pose.updateMatrix();fish.setMatrixAt(i,pose.matrix);
      }
      fish.instanceMatrix.needsUpdate=true;
    });
    for(const side of sides)for(let i=0;i<7;i++){
      const x=side*(14+rnd()*5),z=i*5-15,h=4+rnd()*9;
      part('crystal',i%2?0x2585b5:0x7758a4,x,h*.5-6,z,2.8,h,2.8,-side*.24);
      part('lit',0x70e9ff,x+.4*side,h*.5-6,z+1,.042,h*.67,.043,-side*.24);
    }
  }
  if(level===7){
    // A broken spine arcs over the outer caldera. No bones on the playable island.
    for(const side of sides)for(let i=-6;i<=6;i++){
      const z=i*2.65,r=22-.025*z*z,h=2+5*(1-Math.abs(i)/7);
      part('basalt',0x442435,side*r,-2.71,z,3.5,h*.61,2.2,.13,i);
      part('drum',0x744041,side*r,-.48,z,1,h*.48,1,side*.22);
      part('needle',0xa67c68,side*(r-1.3),h*.45,z,.91,h*.66,.86,side*.68);
    }
  }
  if(level===8){
    // The wall reliefs and frost veins frame the existing GLB, without touching its materials.
    const rage={value:0};
    tick.push(()=>{rage.value=deepRoom.phase===2?1:0;});
    for(const side of sides)for(const z of [-9,-4,1,6]){
      const x=side*8.55;
      part('stone',slate,x,2.9,z,.4,5.8,2.35);
      part('stone',0x73688d,x-.26*side,5.48,z,.22,.27,2.46);
      for(const d of sides){
        part('lit',0x56b2d0,x-side*.31,3.3,z+d*.87,.06,4.1,.052);
        part('crystal',0x5983b1,x-side*.36,3.2,z+d*.34,.57,1.83,.59,0,0,d*.35);
      }
    }
    card(16.4,24,0,.024,-1,`uniform float rage;
      void main(){
        vec2 p=(st-.5)*vec2(16.4,24.);
        float edge=smoothstep(3.,8.,abs(p.x));
        float mist=grain(p*.82+t*.09)+.3*grain(p*3.6);
        float cut=abs(fract(p.y*.33+abs(p.x)*.36+mist*.31)-.5);
        float crack=1.-smoothstep(.001,.017+fwidth(cut),cut);
        float pool=pow(max(0.,.5+.5*cos((p.y+3.)*1.256)),4.);
        vec3 ink=mix(vec3(.08,.62,1.),vec3(.83,.12,1.),rage);
        gl_FragColor=vec4(ink,edge*(.29*crack+.28*pool*mist+.15*mist)*smoothstep(0.,.1,min(st.y,1.-st.y)));
      }`,true,false,{rage});
  }
  if(level===9||level===10){
    const home=level===10;
    const dawn={value:0};
    // A finite depth plane far beneath the collision mesh. Warm up the clouds
    // with each lit beacon. Use the far fade to avoid a cut at low camera angles.
    card(110,home?110:210,0,-12,home?0:-43,`uniform float dawn;
      void main(){
        vec2 p=(st-.5)*vec2(110.,${home?'110.':'210.'});
        vec2 q=p*.083+vec2(.021*t,.013*t);
        float n=grain(q)+.52*grain(q*2.45)+.24*grain(q*5.25)+.12*grain(q*13.);
        vec3 col;
        ${home?`
          float warm=clamp(.42-p.y*.019+dawn*.22,0.,1.);
          vec3 clouds=mix(vec3(.09,.08,.21),vec3(.51,.24,.21),warm);
          vec3 rim=mix(vec3(.32,.34,.63),vec3(1.,.78,.38),warm);
          col=mix(clouds,rim,smoothstep(.68,1.38,n));
          col+=vec3(1.,.46,.1)*.22*exp(-abs(n-1.18)*13.);
        `:`
          float drift=sin(q.y*1.3+q.x*.85+n*3.5);
          col=mix(vec3(.006,.012,.054),vec3(.11,.038,.31),smoothstep(.26,1.53,n));
          col+=vec3(.02,.095,.16)*pow(abs(drift),5.)*n;
          vec2 star=p*1.3;
          col+=vec3(.55,.83,1.)*step(.76,hash(floor(star)))*(1.-smoothstep(.018,.11,length(fract(star)-.5)));
        `}
        float edge=min(1.-abs(st.x*2.-1.),1.-abs(st.y*2.-1.));
        gl_FragColor=vec4(mix(vec3(.004,.007,.021),col,smoothstep(.01,.34,edge)),1.);
        #include <colorspace_fragment>
      }`,true,true,{dawn});
    if(home){
      tick.push(()=>{dawn.value=deepRoom.escort?1:deepRoom.lit/3;});
      // Two great gilded wings behind the exit frame the child and the return path.
      for(const side of sides){
        for(let i=0;i<14;i++){
          const x=side*(3.14+i*.57),z=-13.56+i*.26,h=1.5+Math.sin(i*.19)*2.8+i*.39;
          part('crystal',i%2?0xffdcad:0xbaa9cc,x,h*.38,z,1.15,h,1.17,-side*.38);
          part('lit',0xffcd84,x+.17*side,h*.42,z+.58,.054,h*.79,.055,-side*.38);
        }
        for(let i=0;i<9;i++){
          const a=.38+i*.301,x=side*19*Math.sin(a),z=-19*Math.cos(a),h=13+4*Math.cos(a*5);
          part('drum',0x756185,x,h*.5-13,z,1.74,h,1.74);
          part('drum',brass,x,h-13,z,2.25,.49,2.25);
          part('needle',0xfac88d,x,h-11.13,z,1.83,3.5,1.83);
          part('lit',0xffdf9a,x,h-9.26,z,.18,.42,.18);
        }
      }
      card(26,26,0,.013,0,`uniform float dawn;
        void main(){
          vec2 p=st*2.-1.;float a=atan(p.x,p.y+.00001),r=length(p);
          float wing=abs(r-.69-.107*cos(a*16.));
          float inlay=(1.-smoothstep(.001,.004+fwidth(wing),wing))*.47;
          float rays=pow(abs(cos(a*16.)),12.)*smoothstep(.34,.78,r)*.29;
          vec3 c=mix(vec3(.64,.36,1.),vec3(1.,.63,.21),.35+.65*dawn);
          gl_FragColor=vec4(c,(inlay+rays+.22*exp(-abs(r-.85)*12.))*(1.-smoothstep(.94,1.,r)));
        }`,true,false,{dawn});
    }else{
      // Receding brass escapements and concentric observatory dials under the gaps.
      for(const side of sides)for(let i=0;i<19;i++){
        const z=9-i*5,x=side*(11.6+(i%3)*1.9),y=-5.4+1.3*Math.cos(i*2);
        part('drum',slate,x,y-5,z,1.5,10,1.5);
        part('drum',brass,x,y,z,2.4,.6,2.4);
        part('needle',0x735340,x,y+1.63,z,1.64,2.9,1.64);
        part('lit',0x8ceaff,x,y+3,z,.19,.63,.19);
      }
      for(let i=0;i<5;i++){
        const side=i%2?1:-1;
        const dial=card(31,31,side*4,-7.6-i*.08,-i*20,`void main(){
          vec2 p=st*2.-1.;float a=atan(p.x,p.y+.00001),r=length(p);
          float gear=.71+.039*smoothstep(-.15,.12,cos(a*48.));
          float rim=1.-smoothstep(.004,.014,abs(r-gear));
          float bars=step(.91,cos(a*12.))*smoothstep(.24,.32,r)*(1.-smoothstep(.60,.65,r));
          float ticks=step(.95,cos(a*60.))*smoothstep(.76,.8,r)*(1.-smoothstep(.86,.88,r));
          float etch=exp(-abs(r-.61)*94.)+exp(-abs(r-.28)*74.)+exp(-abs(r-.91)*120.);
          gl_FragColor=vec4(vec3(.95,.6,.29),.54*rim+.19*bars+.61*ticks+.48*etch);
        }`,true);
        tick.push(t=>{dial.rotation.z=t*.047*side+i;});
      }
    }
  }
  finish();
  return {
    frame(now){
      const t=clock.value=reduceHeroEffects.matches?0:now*.001;
      for(const update of tick)update(t);
    },
    dispose(){
      root.removeFromParent();
      for(const item of resources)item.dispose();
      resources.clear();tick.length=0;
    }
  };
}
