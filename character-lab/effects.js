'use strict';
// Transient effects are evaluated analytically into a fixed set of instance buffers.
// Geometry, shaders and draw calls do not multiply with consecutive casts.
function createLabEffects(scene,camera){
  const {sin,cos,PI,sqrt}=Math,tau=2*PI;
  const temp=new THREE.Object3D(),color=new THREE.Color(),batches=[];
  function batch(geometry,material,limit){
    const o=new THREE.InstancedMesh(geometry,material,limit);
    o.frustumCulled=false;o.count=0;
    o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    o.setColorAt(0,color);o.instanceColor.setUsage(THREE.DynamicDrawUsage);
    scene.add(o);batches.push(o);return o;
  }
  const lit=new THREE.MeshStandardMaterial({roughness:.58,metalness:.28,flatShading:true});
  const energy=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  const rock=batch(new THREE.DodecahedronGeometry(1,0),lit,220);
  const spark=batch(new THREE.OctahedronGeometry(1),energy,620);
  const line=batch(new THREE.BoxGeometry(),energy,450);
  // The dark core refracts its own swirling ridges, without a full-screen pass.
  const plasma=new THREE.ShaderMaterial({
    uniforms:{spin:{value:0}},
    vertexShader:`
      varying vec3 facet,viewNormal;
      void main(){
        facet=position;
        viewNormal=normalize(normalMatrix*mat3(instanceMatrix)*normal);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform float spin;
      varying vec3 facet,viewNormal;
      void main(){
        float edge=pow(1.-clamp(viewNormal.z,0.,1.),1.55);
        float swirl=sin(7.*facet.y+spin+2.*sin(facet.x*4.-spin));
        float seam=pow(.5+.5*sin(12.*facet.z+swirl*3.+spin),10.);
        vec3 col=vec3(.009,.002,.027)+vec3(.39,.025,.78)*seam*(edge+.14);
        col+=vec3(.95,.21,1.35)*edge+vec3(.42,.72,.88)*pow(edge,3.);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  });
  const core=batch(new THREE.SphereGeometry(1,18,12),plasma,5);
  const ring=batch(new THREE.TorusGeometry(1,.018,5,64),energy,16);
  const img=document.createElement('canvas');img.width=img.height=96;
  const ctx=img.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48);
  for(const [t,a] of [[0,1],[.16,.64],[.38,.29],[.69,.075],[1,0]])grad.addColorStop(t,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=grad;ctx.fillRect(0,0,96,96);
  const glow=batch(new THREE.PlaneGeometry(),new THREE.MeshBasicMaterial({
    map:new THREE.CanvasTexture(img),depthWrite:false,transparent:true,blending:THREE.AdditiveBlending
  }),190);
  const lamp=new THREE.PointLight(0xffffff,0,5);
  scene.add(lamp);
  const events=[];
  let q=1,reduced=false;
  function put(b,c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,intensity=1){
    if(b.count>=b.instanceMatrix.count||w<=.0001||intensity<=.001)return;
    temp.position.set(x,y,z);
    if(b===glow)temp.quaternion.copy(camera.quaternion);
    else temp.rotation.set(rx,ry,rz,'YXZ');
    temp.scale.set(w,h,d);temp.updateMatrix();
    b.setMatrixAt(b.count,temp.matrix);
    b.setColorAt(b.count++,color.setHex(c).multiplyScalar(intensity));
  }
  function halo(c,x,y,z,w,a){put(glow,c,x,y,z,w,w,1,0,0,0,a);}
  function circle(c,x,y,z,r,a){put(ring,c,x,y,z,r,r,r,PI/2,0,0,a);}
  function light(c,x,y,z,k){
    if(!q||reduced||k<lamp.intensity)return;
    lamp.position.set(x,y,z);lamp.intensity=k;lamp.color.setHex(c);
  }
  function scatter(x,y,z,c,t,n,r){
    if(t<0||t>=1)return;
    for(let i=0;i<n;i++){
      const a=i*2.39996,d=r*t*(.6+.38*sin(i*7)),s=(1-t)*(.042+.018*cos(i));
      const h=(1.4+.72*sin(i*3))*t*(1-t);
      put(spark,c,x+sin(a)*d,y+h*3,z+cos(a)*d,s,s*2.8,s,t*6,a,t*8);
    }
  }
  function rupture(e,t){
    const {x,z,r,c}=e;
    const wave=Math.min(1,Math.pow(t*2.1,.63)),cool=1-t;
    const front=r*wave;
    halo(c,x,.29,z,3.5*cool,1.25*cool);
    light(c,x,.54,z,17*cool**3);
    for(let j=0;j<(e.power?3:2);j++){
      const radius=front*(1-j*.13);
      circle(j===1?0xffe1a5:c,x,.12+j*.11,z,radius,cool*1.35);
    }
    for(let i=0;i<14;i++){
      const a=i*tau/14;
      let px=x,pz=z;
      for(let j=1;j<=7;j++){
        const d=r*j/7*(.78+.19*sin(13*i));
        if(d>front)break;
        const b=a+.083*sin(j*9+i*7);
        const nx=x+cos(b)*d,nz=z+sin(b)*d;
        const dx=nx-px,dz=nz-pz;
        put(line,j<3?0xffecad:c,(px+nx)/2,.046,(pz+nz)/2,
          Math.hypot(dx,dz)+.02,.015,(8-j)*.009*cool,0,-Math.atan2(dz,dx),0,cool);
        px=nx;pz=nz;
      }
    }
    // Vary the height along the crest. Its outer edge stops at the actual reach.
    const ridge=[36,68,98][q];
    for(let j=0;j<ridge;j++){
      const a=j*tau/ridge,h=(.26+.11*sin(7*a+t*14)+.09*cos(11*a))*cool;
      const px=x+sin(a)*front,pz=z+cos(a)*front;
      put(spark,j%3?c:0xffce85,px,h*.63,pz,front*3.28/ridge,h,.035,.32,a,0,cool*.67);
      if(j%4===0)halo(c,px,h,pz,.92,cool*.28);
    }
    const count=[16,40,72][q];
    for(let j=0;j<count;j++){
      const a=j*2.39996,d=r*(.2+.67*(.5+.5*sin(j*43)));
      const age=(wave-d/r)*2.1+t*.68;
      if(d>front||age>1)continue;
      const h=Math.max(0,sin(age*PI)),s=h*(.067+.094*Math.abs(sin(j)));
      const px=x+d*sin(a),pz=z+d*cos(a);
      put(rock,0x98756b,px,h*.46,pz,s,s*1.54,s,t*7,a,j);
      if(j%3===0)halo(0xb38269,px,.2,pz,h*1.52,.22*cool);
    }
    scatter(x,.1,z,c,t,count,r);
  }
  function flame(e,t){
    const {x,y,z,dx,dz,r,power}=e;
    const a=Math.atan2(dx,dz),u=Math.min(1,Math.max(0,(t-.108)/.972)*8.2/Math.max(.01,r-1.1));
    const c=power?0xffb445:0xb650ff;
    const px=x+dx*(r-1.1)*u,pz=z+dz*(r-1.1)*u;
    const f=Math.min(1,t/.1),s=.19+f*.16;
    if(u<1){
      plasma.uniforms.spin.value=reduced?0:t*10;
      put(core,0x100323,px,y,pz,s,s,s);
      put(ring,0xfb98ff,px,y,pz,s*1.07,s*1.07,s,0,a,0,1.65);
      halo(c,px,y,pz,2.18,1.2);
      light(c,px,y,pz,7);
      const n=[13,24,42][q];
      for(let j=0;j<n;j++){
        const k=j/n,b=k*16-t*22,tail=Math.min(2.52,(r-1.1)*u)*k;
        const h=(.39-k*.21)+(1-f)*.41,w=(1-k)*.067;
        for(const sign of [-1,1]){
          const off=h*cos(b)*sign;
          if(j%3===0)halo(sign===1?c:0x852fff,px-tail*dx+dz*off,y+h*sin(b)*sign,pz-tail*dz-dx*off,.48*(1-k),.54);
          put(spark,sign===1?c:0x8c60ff,px-tail*dx+dz*off,y+h*sin(b)*sign,pz-tail*dz-dx*off,
            w,w,.235*(1-k),.68*sin(b),a+.48*cos(b),b);
        }
      }
    }else{
      const k=(t-.108-.972*(r-1.1)/8.2)/.46;
      if(k>1)return;
      halo(c,px,y,pz,3.5*(1-k),1.8*(1-k));
      scatter(px,y,pz,c,k,[14,36,68][q],1.46);
      put(ring,c,px,y,pz,.22+k,.22+k,.22+k,0,a,0,1-k);
      light(c,px,y,pz,10*(1-k));
    }
  }
  function ward(e,t){
    const {x,y=0,z,power,charges,max}=e;
    const k=Math.min(1,t/.38),fade=Math.min(1,(e.life-t)/.38);
    const radius=1.56+.44*(1-k);
    for(let j=0;j<max*3;j++){
      if(j%max>=charges)continue;
      const a=j*tau/(max*3)+k*3.2+t*.82;
      const h=y+k*(.71+.57*(j%3)+.1*sin(t*4+j))*fade;
      const w=fade*(power ? .215 : .168);
      const px=x+sin(a)*radius,pz=z+cos(a)*radius;
      put(rock,power?0x96652c:0x50798f,px,h,pz,w,w*1.88,w*.64,.28,a,.29);
      put(spark,power?0xffcc65:0x52f5ff,px,h+w*1.87,pz,.06*fade,.125*fade,.056,0,a);
      halo(e.c,px,h,pz,.79,fade*.36);
    }
    circle(e.c,x,y+.15,z,radius,.6*fade);
  }
  function render(clock,quality,quiet){
    reduced=quiet;q=quiet?0:quality;
    batches.forEach(b=>b.count=0);lamp.intensity=0;
    for(let i=events.length-1;i>=0;i--){
      const e=events[i],age=clock-e.at;
      if(age>=e.life){events.splice(i,1);continue;}
      if(age<0)continue;
      const t=age/e.life,{x,y,z,c,r}=e;
      if(e.kind==='trail'){
        for(const side of [-1,1]){
          const px=x+side*cos(e.angle),pz=z-side*sin(e.angle);
          halo(0x8536ff,px,y+1.9,pz,1.35,.41*(1-t));
          put(spark,0xffcd58,px,y+1.2,pz,.076,.41,.08,0,e.angle,0,.6*(1-t));
        }
      }
      else if(e.kind==='flame')flame(e,age);
      else if(e.kind==='ward')ward(e,age);
      else if(e.kind==='slam')rupture(e,t);
      else if(e.kind==='wake'){
        const n=[16,36,65][q];
        for(let j=0;j<n;j++){
          const a=j*2.399+t*2,d=(1-t)*1.8+.64,h=3.85*t*(.66+.34*sin(j*12)),w=(1-t)*.09;
          put(j%3? spark:rock,j%2?0xffd97c:0xb35bff,x+d*cos(a),h,z+d*sin(a),w,w*2,w,a,t*8);
        }
        halo(c,x,1.52,z,3.1*(1-t),.68*(1-t));light(c,x,2,z,9*(1-t));
        if(t>.53)circle(c,x,.12,z,3.7*sqrt((t-.53)/.47),(1-t)*2);
      }else{
        halo(c,x,y,z,r*1.66*(1-t),1-t);
        scatter(x,y,z,c,t,[10,24,48][q],r);
        if(e.kind==='counter')circle(c,x,.12,z,r*sqrt(t),1-t);
        if(e.kind==='punch')for(let j=0;j<18;j++){
          const a=(j/17-.5)*2.3+t*1.68;
          put(spark,j%2?c:0xf6ceff,x+.8*sin(a),y+.58*cos(a),z,.028,.036,.185,-a,1.2,a,1-t);
        }
      }
    }
    for(const b of batches){
      b.visible=b.count>0;
      if(!b.visible)continue;
      b.instanceMatrix.needsUpdate=b.instanceColor.needsUpdate=true;
    }
  }
  return {render,emit(e){if(events.length>=32)events.shift();events.push(e);return e;},
    clear(){events.length=0;render(0,0,true);},get count(){return events.length;}};
}
