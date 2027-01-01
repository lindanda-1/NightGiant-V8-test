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
    boss.swat=0;boss.swung=false;boss.siege=null;boss.intro=atThrone?1.6:0;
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
    boss.swat=0;boss.swung=false;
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
    // Between volleys, or while the exposed piston is down, camping next
    // to the machine invites one low backhand. Never erase a valid stomp.
    if(edition>=104&&(boss.mode==='wake'||boss.mode==='open')&&!boss.swung){
      const close=Math.abs(state.x-boss.x)<2;
      if(!boss.swat&&boss.timer>.78&&close&&state.y<.7){
        boss.swat=.72;cue('sky-alarm');
      }
      if(boss.swat>0){
        boss.swat=Math.max(0,boss.swat-dt);
        if(!boss.swat){
          boss.swung=true;burst(boss.x,.37);cue('depth-gear');
          if(close&&state.y<.64){wound();return;}
        }
      }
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
      if(boss.swat)return '黄灯横扫 · 跳起或撤出两侧黄线';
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
  // Clockwork skyway. This is a strip behind the collision layer, never a platform.
  const skyway=modern?layer(616,184,-7,1.4,12,.47,0,r=>{
    for(let i=0;i<7;i++){
      const x=i*88;
      // Cable and stepped masonry pylons with a hanging lamp.
      for(let u=0;u<88;u++){
        const y=24+Math.floor(Math.sin(u/88*Math.PI)*8);
        r('#36274e',x+u,y,1,2);r('#e7aa55',x+u,y,1,1);
      }
      r('#33274d',x-2,16,5,40);r('#edb75c',x,16,1,34);
      r('#63334a',x-6,21,13,4);r('#fee0a0',x-5,21,11,1);
      for(let k=0;k<4;k++)r('#433355',x-4-k,47+k*3,9+k*2,4);
      r('#322747',x-7,56,15,105);r('#86636c',x-6,56,7,105);
      for(let j=0;j<7;j++){
        const y=59+j*15;
        r('#483653',x-9,y,19,4);r('#ca8351',x-8,y,17,1);
        r('#302441',x-3,y+5,6,8);r('#ffb356',x-2,y+6,2,5);
      }
      for(const d of [-1,1])for(let j=0;j<24;j++)
        r('#685165',x+d*j,79-j,3,5);
      r('#efbb69',x-2,15,5,4);r('#fff5b7',x-1,14,3,3);
    }
  }):null;
  const gondola=modern?sprite(pixelMap(34,27,r=>{
    r('#342444',4,0,26,2);
    for(const x of [8,23]){r('#392641',x,1,2,9);disc(r,'#ffcc64',x,2,2);}
    r('#2e2142',3,9,28,14);r('#a03e40',4,9,26,13);
    r('#502643',1,8,32,3);r('#f19c42',2,8,30,1);
    for(let i=0;i<4;i++){
      r('#fbc976',6+i*6,12,4,6);r('#fff8c9',6+i*6,12,3,4);
    }
    r('#3c2d46',6,22,22,2);r('#ffc062',4,20,26,1);
    r('#322347',15,24,4,3);r('#fff9bc',16,24,2,2);
  }),0,0,-6.9,2.83,2.25):null;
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
  const outriggers=edition>=104?[-1,1].map(sign=>({
    sign,line:stripe(gold,0,.18,1.8,2,.13),piston:sprite(fistMap,0,.46,1.9,.8,.74)
  })):[];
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
    if(skyway){
      skyway.visible=gondola.visible=!secret&&!boss.active;
      const section=(cameraX+distance)*.47;
      const track=88/12;
      const shift=(reduced?0:t*.68)+section;
      const ride=(shift+3*track)%(6*track)-3*track;
      const u=((ride-section+616/24)/track%1+1)%1;
      gondola.position.set(cameraX+ride,1.4-6.9*.195+(92-24-13.5-8*Math.sin(u*Math.PI))/12,-6.9);
      for(const s of [skyway,gondola])s.material.color.setRGB(1,1-.32*dusk,1-.37*dusk);
      forest.material.color.setRGB(.85,.87,.95);
    }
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
    for(const {sign,line,piston} of outriggers){
      line.visible=piston.visible=boss.active&&boss.swat>0;
      line.position.x=boss.x+sign;
      piston.position.x=boss.x+sign*(.38+1.27*(1-boss.swat/.72)**3);
    }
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
