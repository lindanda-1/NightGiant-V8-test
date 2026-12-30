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
    const inlay=modern?courtLight(stage):'';
    material.customProgramCacheKey=()=> 'lantern-mosaic'+inlay;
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
          ${inlay}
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
