'use strict';
// Authored Y-up local rotations (degrees). Nothing here moves a gameplay collider.
function buildMoves(actor){
  const labels={
    Idle:'待机', Walk:'行走', Run:'奔跑', Turn:'转身', JumpStart:'起跳', JumpLoop:'腾空', Land:'落地',
    LightAttack1:'左直拳', LightAttack2:'右勾拳', HeavyAttack:'重拳', ChargedAttack:'蓄力破甲',
    ShoulderCharge:'肩撞', AerialAttack:'俯冲', Dodge:'翻滚', DodgeCounter:'瞬身反击',
    DarkFlame:'暗焰冲击', GroundSlam:'震地重击', StoneArmor:'岩甲环绕', ArmorCounter:'岩甲反震',
    Hit:'受击', Stagger:'硬直', Awakening:'巨神觉醒', Death:'倒地', Victory:'胜利',
    Push:'推箱', Flame:'旧版暗焰', Shield:'旧版护盾', Slam:'旧版震地'
  };
  const rad=Math.PI/180;
  const bones=['body','head','armL','armR','handL','handR','legL','legR','root'];
  const rest={},ready={};
  for(const b of bones)rest[b]=actor.root.getObjectByName(b);
  function clip(name,frames){
    const times=frames.map(f=>f[0]/1000),tracks=[];
    for(const b of bones){
      const rotations=frames.flatMap(([,p])=>{
        const [x=0,y=0,z=0]=p[b]||[];
        const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(x*rad,y*rad,z*rad,'YXZ'));
        return rest[b].quaternion.clone().multiply(q).toArray();
      });
      tracks.push(new THREE.QuaternionKeyframeTrack(b+'.quaternion',times,rotations));
    }
    for(const b of ['body','root']){
      const xyz=frames.flatMap(([,p])=>{
        const v=rest[b].position;
        return b==='body'?[v.x+(p.shift||0),v.y+(p.dip||0),v.z+(p.lean||0)]:
          [v.x,v.y+(p.up||0),v.z+(p.forward||0)];
      });
      tracks.push(new THREE.VectorKeyframeTrack(b+'.position',times,xyz));
    }
    actor.clips.set(name,new THREE.AnimationClip(name,-1,tracks));
  }
  const brace={body:[15],head:[-10],armL:[-30,0,-24],armR:[-30,0,24],handL:[-32],handR:[-32],dip:-.13};
  const lower={...brace,body:[26],armL:[30,0,-14],armR:[30,0,14],dip:-.22};
  const fly={body:[13,13],head:[-9,-13],armL:[-126,0,-16],armR:[39,0,16],legL:[36],legR:[-67]};
  const run=s=>({body:[18,s*13],head:[-11,-s*10],armL:[-18+48*s,0,-9],armR:[-18-48*s,0,9],
    handL:[-27],handR:[-27],legL:[-42*s],legR:[42*s],up:.245});
  const plant={body:[22],head:[-11],armL:[-15,0,-14],armR:[-15,0,14],dip:-.085,up:.064};
  clip('Run',[[0,run(1)],[132,plant],[286,run(-1)],[418,plant],[572,run(1)]]);
  clip('Turn',[[0,ready],[126,{head:[0,41],body:[9,24],legR:[-24],shift:-.09,up:.02}],
    [315,{root:[0,64],body:[9,28],armL:[-19],armR:[21],legL:[-16],up:.02}],[490,{root:[0,90]}]]);
  clip('JumpStart',[[0,ready],[68,{...lower,up:.02}],[185,{...fly,up:.28}],[330,{...fly,up:.78}]]);
  clip('JumpLoop',[[0,{...fly,up:.78}],[182,{...fly,armL:[-137],legR:[-82],up:.93}],[364,{...fly,up:.78}]]);
  clip('Land',[[0,{...brace,up:.43}],[94,lower],[200,brace],[337,ready]]);
  const wind={body:[-9,-32,7],head:[9,29],armR:[46,0,37],armL:[-63,0,-6],handL:[-25],shift:.09,dip:-.13};
  const drive={body:[20,37,-6],head:[-12,-29],armL:[29,0,-15],armR:[-107,0,4],handR:[-8],lean:.19};
  const jab={body:[10,-30,4],head:[-6,28],armL:[-101,0,-8],armR:[-12,0,19],lean:.14};
  clip('LightAttack1',[[0,ready],[58,{...brace,body:[8,22]}],[135,jab],[169,jab],[265,ready]]);
  clip('LightAttack2',[[0,ready],[59,{...wind,armR:[-12,0,74]}],[150,{...drive,handR:[-25,-39]}],[194,drive],[290,ready]]);
  clip('HeavyAttack',[[0,ready],[108,wind],[172,{...wind,body:[24,-9]}],[222,drive],
    [293,{...drive,armR:[-142],body:[-13,33]}],[433,brace],[550,ready]]);
  clip('ChargedAttack',[[0,ready],[268,wind],[540,{...wind,dip:-.23,armR:[64,0,33]}],
    [725,drive],[830,{...drive,armR:[-121]}],[1160,ready]]);
  clip('ShoulderCharge',[[0,ready],[78,wind],[185,{...drive,body:[31,59,-9],armR:[19,0,24],lean:.47}],[318,brace],[620,ready]]);
  clip('AerialAttack',[[0,{...fly,up:1.1}],[182,{...wind,up:.78}],[342,{...drive,body:[54,21],armR:[-62]}],[449,lower],[720,ready]]);
  const tuck={...brace,armL:[-67,0,-12],armR:[-67,0,12],legL:[-56],legR:[-56]};
  // Rotate around the torso, compensating the root in the visual track only.
  clip('Dodge',[[0,ready],[65,lower],...[41,77,112,148,170,195,224,254,287,327].map((a,i)=>
    [98+30*i,{...tuck,root:[a],up:1.34*(1-Math.cos(a*rad))+
      [.04,.12,.24,.28,.29,.12,-.11,-.19,-.19,-.05][i],forward:-1.34*Math.sin(a*rad)}]),
    [416,brace],[530,ready]]);
  clip('DodgeCounter',[[0,lower],[90,{...jab,lean:.34}],[208,drive],[478,ready]]);
  const invoke={body:[-8,-22],head:[2,25],armL:[-35,0,-33],armR:[-93,0,40],handR:[-34]};
  const cast={...drive,body:[12,19],armR:[-96,-18,0],handR:[-9],head:[-8,-18]};
  clip('DarkFlame',[[0,invoke],[74,{...invoke,armR:[-111,0,26]}],[108,cast],[213,{...cast,body:[-6,13]}],[370,brace],[632,ready]]);
  const high={body:[-18],head:[9],armL:[-136,0,-22],armR:[-136,0,22],handR:[-18],handL:[-18]};
  const strike={body:[51],head:[-21],dip:-.226,armL:[-57,0,-8],armR:[-57,0,8],lean:.18};
  clip('GroundSlam',[[0,high],[65,strike],[134,{...strike,dip:-.247}],[290,brace],[674,ready]]);
  const wall={...brace,armL:[-71,25,-9],armR:[-71,-25,9],handL:[-49],handR:[-49]};
  const spread={body:[-10],head:[-12],armL:[-12,0,-72],armR:[-12,0,72],handL:[-26],handR:[-26]};
  clip('StoneArmor',[[0,ready],[100,wall],[288,{...wall,dip:-.18}],[438,spread],[737,ready]]);
  clip('ArmorCounter',[[0,wall],[116,lower],[185,spread],[260,{...spread,body:[-21]}],[540,ready]]);
  const recoil={body:[-21,-17,-9],head:[-19,28],armL:[-41],armR:[-31],lean:-.16};
  clip('Hit',[[0,ready],[68,recoil],[137,{...recoil,body:[-13,-9]}],[318,ready]]);
  clip('Stagger',[[0,ready],[103,recoil],[336,{...lower,body:[32,0,17],head:[21],shift:-.15}],[620,brace],[923,ready]]);
  clip('Awakening',[[0,ready],[138,wall],[360,lower],[537,high],[687,spread],[913,{...spread,body:[-4],head:[-5]}],[1200,ready]]);
  clip('Death',[[0,ready],[122,recoil],[438,{...lower,up:.021}],[537,{...lower,body:[39],armL:[-18,0,-20],armR:[-18,0,20],legL:[31],legR:[31],up:.24}],[713,{...lower,body:[52],legL:[87],legR:[87],armL:[-67,0,-39],armR:[-67,0,39],up:.204}],
    [1084,{body:[88],head:[8],legL:[116],legR:[116],armL:[-166,0,-22],armR:[-166,0,22],up:-.193}],[1550,
      {body:[91],legL:[116],legR:[116],armL:[-165,0,-24],armR:[-165,0,24],up:-.217}]]);
  clip('Victory',[[0,ready],[310,brace],[586,{...high,armL:[-172],armR:[-37,0,22]}],
    [1240,{...high,armL:[-164],armR:[-21]}],[1760,ready]]);
  return labels;
}
// The Blender source builder consumes the same local pose definitions.
if(typeof module!=='undefined'&&module.exports)module.exports=buildMoves;
