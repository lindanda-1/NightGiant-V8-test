'use strict';
// Share the approved shader, foot contacts and six armour attachments between both scenes.
function createGiantSkin(){
  // Reproduce V9.7's paint in the neutral, unhurt state, using the same lights.
  const inkClock={value:0};
  const uniforms={form:{value:0},wounds:{value:0},hurt:{value:0},extinct:{value:0},surge:{value:0}};
  function finish(material,legacy,plain){
    const finishCode=legacy?`
          const float heroPulse=1.,nightDanger=0.,nightSurge=0.;
          vec3 paint = max(diffuseColor.rgb, vec3(0.0));
          float blue = smoothstep(0.075, 0.27, paint.b - paint.r) *
                       smoothstep(0.12, 0.33, paint.b) *
                       smoothstep(0.025, 0.16, paint.g - paint.r);
          float red = smoothstep(0.19, 0.54, paint.r - max(paint.g, paint.b));
          float ivory = smoothstep(0.03, 0.23, paint.r - paint.b) *
                        smoothstep(0.13, 0.40, paint.g) * (1.0 - red);
          vec3 luma = vec3(dot(paint, vec3(0.2126, 0.7152, 0.0722)));
          vec3 grade = max(mix(luma, paint, 1.20), vec3(0.002));
          grade = pow(grade, vec3(1.22)) * vec3(0.89, 0.94, 1.13);
          grade = mix(grade, paint * vec3(1.09, 0.89, 0.70), ivory * 0.74);
          float grain = sin(dot(restStone,vec3(89.,53.,113.))) * sin(dot(restStone,vec3(47.,83.,37.)));
          float vein = smoothstep(.91,.99,cos(36.*restStone.y+7.*sin(9.*restStone.x)+5.*sin(12.*restStone.z)));
          grade *= (1.+.08*grain-.12*vein);
          float falloff = 0.83 + 0.24 * max(normal.y, 0.0);
          outgoingLight = grade * falloff + outgoingLight * 0.13;
          outgoingLight = mix(outgoingLight, vec3(.014,.34,1.18)*heroPulse,blue*.87);
          float edge=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);
          float arc=pow(.5+.5*cos(restStone.y*12.-nightTime*5.),5.);
          float eye=.5+.5*sin(nightTime*(3.+4.*nightDanger));
          outgoingLight+=vec3(.065,.31,.85)*(blue*(arc*.49+nightSurge*1.3)+edge*(.26+nightSurge*.7));
          outgoingLight=mix(outgoingLight,vec3(1.+eye,.018+.07*eye,.009),red*.94);
          outgoingLight+=edge*nightDanger*vec3(.42,.032,.011)*eye;

          vec3 steel=reflect(-normalize(vViewPosition),normal);
          float sheen=pow(max(0.,dot(steel,normalize(vec3(-.5,.64,.9)))),18.);
          outgoingLight+=vec3(.34,.46,.64)*sheen*(.48+.52*grain)+
            edge*(.21+.26*ivory)*vec3(.44,.56,.86)+vec3(.4,.013,.0)*red*eye;

`:`
      vec3 p=restStone;
      float d=length(p-vec3(0.,1.50,.72));
      float e=length(p-vec3(0.,2.33,.608));
      float beat=.78+.22*cos(nightTime*3.14);
      float current=pow(.5+.5*cos(d*15.-nightTime*4.),4.);
      float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      outgoingLight+=rim*vec3(.052,.102,.165);
      outgoingLight+=vec3(.005,.52,1.)*exp(-8.8*d)*beat;
      outgoingLight+=vec3(1.,.07,.01)*exp(-12.*e)*1.3;
      if(totalEmissiveRadiance.b>.4){
        outgoingLight*=.46+current*.64;
        outgoingLight+=vec3(.84,.87,1.)*exp(-12.*d);
      }
      if(e<.145){
        float iris=length(vec2(p.x*2.1,p.y-2.33));
        outgoingLight+=vec3(1.,.81,.31)*exp(-21.*iris)*3.;
      }
      float crack=1.-smoothstep(.018,.055,abs(sin(9.*p.x+6.*p.y+3.*sin(p.y*14.+2.*sin(19.*p.z)))));
      float fault=crack*smoothstep(.08,.55,abs(p.x))*smoothstep(.3,1.4,p.y);
      outgoingLight=mix(outgoingLight,vec3(.035,.008,.02),fault*wounds*.84);
      outgoingLight+=fault*max(wounds-.5,0.)*vec3(1.7,.21,.014)*beat;
      if(totalEmissiveRadiance.b>.4){
        vec3 rune=mix(vec3(1.,.42,.025),vec3(.63,.09,1.6),smoothstep(.22,.41,d)*(.5+.5*cos(p.y*8.)));
        outgoingLight=mix(outgoingLight,rune*(1.14+current+.72*beat)+vec3(1.8,.92,.1)*exp(-d*14.),form);
        outgoingLight+=surge*vec3(.76,.18,1.25);
      }
      outgoingLight+=form*rim*vec3(.45,.17,.45);
      outgoingLight+=surge*vec3(.54,.06,.81)*exp(-5.*d);
      outgoingLight=mix(outgoingLight,vec3(1.,.065,.02),hurt);
      outgoingLight*=1.-extinct*.89;
    `;
    material.customProgramCacheKey=()=>legacy?'v97':'rebirth';
    material.onBeforeCompile=shader=>{
      shader.uniforms.nightTime=inkClock;Object.assign(shader.uniforms,uniforms);
      if(plain)shader.uniforms.form={value:0};
      shader.vertexShader='varying vec3 restStone;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nrestStone=position;');
      const patch='#include <opaque_fragment>';
      shader.fragmentShader='uniform float nightTime,form,wounds,hurt,extinct,surge; varying vec3 restStone;\n'+
        shader.fragmentShader.replace(patch,finishCode+patch);
    };
  }
  // Build a small rigid sole support set once. The legacy clips were authored for
  // rounder feet. Correct only the display root of the new model, never the actor.
  function soleSupport(root){
    const feet=new Map(),v=new THREE.Vector3();
    root.traverse(o=>{
      if(!o.isSkinnedMesh)return;
      const {position,skinIndex}=o.geometry.attributes;
      for(let i=0;i<position.count;i++){
        const id=skinIndex.getX(i),bone=o.skeleton.bones[id];
        if(!bone.name.startsWith('foot'))continue;
        if(!feet.has(bone))feet.set(bone,[]);
        v.fromBufferAttribute(position,i).applyMatrix4(o.bindMatrix).applyMatrix4(o.skeleton.boneInverses[id]);
        feet.get(bone).push(v.x,v.y,v.z);
      }
    });
    return base=>{
      let low=base+.014;
      for(const [bone,points] of feet){
        bone.updateWorldMatrix(true,false);
        const m=bone.matrixWorld.elements;
        for(let i=0;i<points.length;i+=3)
          low=Math.min(low,m[13]+m[1]*points[i]+m[5]*points[i+1]+m[9]*points[i+2]);
      }
      root.position.y+=base+.014-low;
    };
  }
  return {finish,soleSupport,uniforms,inkClock,assemble};
  function assemble(modern,armour){
    const plates=armour.scene.children.slice();
    let armourTris=0;
    for(const part of plates){
      const isCrest=part.name.startsWith('crest');
      const target=modern.scene.getObjectByName(isCrest?'body':part.name);
      part.userData.slot=part.name;
      part.name='solar_'+part.name; // do not shadow the original AnimationMixer bindings
      part.position.set(0,0,0);
      part.frustumCulled=false;
      part.material.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
          float gold=smoothstep(.62,.96,diffuseColor.r);
          float amethyst=smoothstep(.49,.85,diffuseColor.b);
          outgoingLight+=gold*vec3(.95,.38,.026)+amethyst*vec3(.38,.061,.92);
          #include <opaque_fragment>`);
      };
      target.add(part);part.visible=false;
      armourTris+=part.geometry.index.count/3;
    }
    function transform(amount){
      uniforms.form.value=amount;
      for(const part of plates){
        const slot=part.userData.slot,side=slot.endsWith('L')?-1:1;
        const back=slot.startsWith('crest'),arm=slot.startsWith('hand');
        const k=THREE.MathUtils.smoothstep(amount,back ? .12 : arm ? .28 : .18,.92);
        part.visible=k>.001;part.scale.setScalar(Math.max(.001,k));
        part.rotation.z=side*(1-k)*(back?1.12:.65);
        part.position.y=(k-1)*(back?1.3:.67);
      }
    }
    return {plates,transform,armourTris};
  }
}
