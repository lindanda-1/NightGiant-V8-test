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
