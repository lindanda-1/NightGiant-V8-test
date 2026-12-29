// All stonework is instanced. The inlaid floor and torch gradients are local canvas textures.
function buildTemple(scene){
  const pi=Math.PI,tau=2*pi,{sin,cos}=Math;
  const blocks=new Map(),pose=new THREE.Object3D();
  const cube=new THREE.BoxGeometry(),drum=new THREE.CylinderGeometry(.5,.5,1,48);
  const faceted=new THREE.CylinderGeometry(.5,.5,1,8),crystal=new THREE.OctahedronGeometry(.5);
  const stone=new THREE.MeshStandardMaterial({roughness:.82});
  const brass=new THREE.MeshStandardMaterial({metalness:.45,roughness:.43});
  const glow=new THREE.MeshBasicMaterial(),fire=[];
  function add(geo,m,c,x,y,z,w,h,d,a=0,roll=0){
    pose.position.set(x,y,z);pose.rotation.set(0,a,roll,'YXZ');pose.scale.set(w,h,d);pose.updateMatrix();
    const id=m.id+'-'+geo.id;
    if(!blocks.has(id))blocks.set(id,{m,geo,items:[]});
    blocks.get(id).items.push([pose.matrix.clone(),new THREE.Color(c)]);
  }
  function map(size,draw){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d');ctx.translate(size/2,size/2);draw(ctx);
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;return tex;
  }
  const floor=map(1024,c=>{
    c.fillStyle='#333749';c.fillRect(-512,-512,1024,1024);
    let seed=3481;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let j=0;j<65000;j++){
      c.fillStyle=rnd()<.5?'#f0ccaa12':'#01071242';c.fillRect(rnd()*1024-512,rnd()*1024-512,rnd()*7,rnd()*4);
    }
    function ring(r,col,w){c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
    for(const r of [148,154,302,325,332,393,403,485,499]){
      ring(r+2,'#141622',6);ring(r,'#af8652',r===403?5:2);
    }
    for(let j=0;j<64;j++){
      c.rotate(tau/64);c.strokeStyle='#efbb71';c.lineWidth=2;
      c.beginPath();c.moveTo(0,340);c.lineTo(0,383);c.moveTo(-10,351);
      c.lineTo(0,345+j%4*6);c.lineTo(11,365+j%3*5);c.lineTo(5,376);c.stroke();
      c.fillStyle='#ddba80';c.fillRect(0,310,3,9);
      if(j%4===0){
        c.fillStyle='#161727';c.fillRect(0,405,4,78);c.fillRect(0,156,3,143);
        c.beginPath();c.moveTo(0,413);c.lineTo(-17,446);c.lineTo(0,478);c.lineTo(17,446);c.closePath();c.stroke();
      }
    }
  });
  const disk=new THREE.Mesh(new THREE.CircleGeometry(3.58,96),new THREE.MeshStandardMaterial({map:floor,roughness:.68}));
  disk.rotation.x=-pi/2;disk.position.y=.006;scene.add(disk);
  add(drum,stone,0x212537,0,-.36,0,7.26,.71,7.26);
  add(drum,brass,0xbf8842,0,-.056,0,7.28,.06,7.28);
  add(drum,stone,0x272936,0,-.75,0,37,.9,37);
  const embers=map(128,c=>{
    const g=c.createRadialGradient(0,0,1,0,0,64);
    for(const [n,s] of [[0,'#fff4cd'],[.12,'#ffb250dd'],[.36,'#ff5f1255'],[1,'#ff4b0000']])g.addColorStop(n,s);
    c.fillStyle=g;c.fillRect(-64,-64,128,128);
  });
  const torch=new THREE.SpriteMaterial({map:embers,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  for(let i=0;i<18;i++){
    const a=tau*(i+.5)/18,x=sin(a),z=cos(a);
    for(let j=0;j<5;j++){
      add(cube,stone,j%2?0x242942:0x2b2e45,x*12,j*2,12*z,4.1,1.98,1,a);
      add(faceted,stone,0x3d4054,x*8.6,j*1.9+.53,8.6*z,1.19,1.87,1.19,a+.39);
      add(faceted,brass,0x806243,x*8.6,j*1.9-.3,8.6*z,1.31,.086,1.31,a+.39);
    }
    for(let j=0;j<4;j++)add(crystal,glow,0x94734e,7.94*x,2+j*.46,7.94*z,.087,.37,.09,a,j%2?.4:-.4);
    const r=6.83;
    add(faceted,stone,0x524240,x*r,.35,z*r,.45,1.23,.45);
    add(faceted,brass,0xc89149,x*r,1.02,z*r,.87,.21,.87);
    for(let j=-1;j<=1;j++)add(crystal,glow,j?0xff7615:0xffeda0,x*r+z*.13*j,1.39,z*r-x*.13*j,.18,j?.57:.96,.21,a,j*.25);
    const s=new THREE.Sprite(torch);s.position.set(x*r,1.43,z*r);s.scale.set(2.7,3.5,1);scene.add(s);fire.push(s);
  }
  // Armillary gate on the far wall.
  for(const r of [2.92,3.03,3.38]){
    const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.028,6,96),new THREE.MeshBasicMaterial({color:0xc99b61}));
    ring.position.set(0,2.18,-8.15);scene.add(ring);
  }
  for(let j=0;j<48;j++){
    const a=tau*j/48;
    add(crystal,glow,0xe1b579,3.2*sin(a),2.18+3.2*cos(a),-8.15,.076,j%4?.25:.52,.073,0,-a);
  }
  const training=new THREE.Group();scene.add(training);
  const steps=[[-3.9,.32,-2],[-4,.67,0],[-4,1,2]];
  for(const [x,y,z] of steps){
    const step=new THREE.Mesh(cube,new THREE.MeshStandardMaterial({color:0x425270}));
    step.position.set(x,(y-.32)/2,z);step.scale.set(1.72,y+.32,1.68);training.add(step);
    const edge=new THREE.Mesh(cube,new THREE.MeshBasicMaterial({color:0xe0b477}));
    edge.scale.set(1.65,.026,1.66);edge.position.set(x,y,z);training.add(edge);
  }
  const dummy=new THREE.Group();training.add(dummy);dummy.position.set(3.74,0,-1.7);
  for(const [g,y,w,h,c] of [[faceted,.82,.42,2,0x89593a],[cube,1.4,1.68,.3,0xaa784a],[crystal,2.03,.63,.67,0xdda45a]]){
    const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c}));o.position.y=y;o.scale.set(w,h,.44);dummy.add(o);
  }
  // A gilded training construct. Its mask carries the attack telegraph.
  const obsidian=new THREE.MeshStandardMaterial({color:0x28314a,metalness:.46,roughness:.42});
  const gilding=new THREE.MeshStandardMaterial({color:0xe99d55,metalness:.58,roughness:.41});
  for(const [g,m,x,y,z,w,h,d] of [
    [faceted,obsidian,0,.13,0,1.25,.28,1.25],[faceted,gilding,0,.26,0,1.06,.08,1.06],
    [faceted,obsidian,0,1.15,0,.82,.88,.76],[faceted,gilding,0,1.53,0,1,.12,.88],
    [faceted,gilding,0,1,0,.86,.09,.8],[crystal,gilding,0,1.25,.41,.31,.46,.18],
    ...[-1,1].flatMap(s=>[[faceted,obsidian,s*.69,1.45,0,.54,.48,.54],[faceted,gilding,s*.69,1.33,0,.59,.1,.59]])
  ]){
    const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);dummy.add(o);
  }
  training.visible=false;
  for(const {geo,m,items} of blocks.values()){
    const mesh=new THREE.InstancedMesh(geo,m,items.length);
    items.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)});scene.add(mesh);
  }
  const pts=new THREE.BufferGeometry();
  pts.setAttribute('position',new THREE.Float32BufferAttribute(Array.from({length:1080},(_,i)=>i%3===1?3.7+3.6*sin(i*853):7.5*sin(i*34.149)),3));
  const dust=new THREE.Points(pts,new THREE.PointsMaterial({size:.023,color:0xffc583,transparent:true,opacity:.68,depthWrite:false}));
  scene.add(dust);
  const shadow=map(128,c=>{
    const g=c.createRadialGradient(0,0,4,0,0,64);g.addColorStop(0,'#01020af9');g.addColorStop(.55,'#010309a2');g.addColorStop(1,'#01030900');
    c.fillStyle=g;c.fillRect(-64,-64,128,128);
  });
  function shade(){
    const o=new THREE.Mesh(new THREE.PlaneGeometry(3,1.92),new THREE.MeshBasicMaterial({map:shadow,depthWrite:false,transparent:true}));
    o.rotation.x=-pi/2;o.position.y=.026;scene.add(o);return o;
  }
  return {steps,dummy,training,shade,update(t,q){
    dust.visible=q>0;dust.rotation.y=t*.018;dust.position.y=.14*sin(t);
    fire.forEach((o,i)=>{o.visible=q>0||i%2===0;o.scale.y=3.4+.38*sin(8*t+i)+.19*cos(17*t+i);});
  }};
}
