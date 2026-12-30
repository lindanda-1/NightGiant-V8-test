// One star each for the exit, exploration and mastery. Remember the best
// single run, and preserve discovered pages independently of the score.
function createExpedition(){
  const key='nightGiant.expedition.1';
  const book=Array.from({length:10},()=>({best:0,found:false}));
  const pages=[
    ['炉火','从南侧金星出发，限时接力','60 秒内开门离开','纸上第一团蓝火，点亮了石门。'],
    ['第四束光','收齐三星屑，在第三殿追光','全程未受伤','第四面镜子里，驿风正在画我。'],
    ['星海回声','收齐三枚星铃','星桥零失足','我走了一步，听见两双脚步。'],
    ['日蚀','完成血月双卫','全战未受伤','影子退去，太阳还挂在角尖。'],
    ['云上金库','找齐三枚金星币','五分钟内通过','云海上的汽笛，像放学的铃声。'],
    ['水晶秘径','取得隐藏星核','全程零坠落','水下的星星，藏着回家的地图。'],
    ['变异兽巢','血月中找到余烬护符并通关','四段未受伤、零失足','我收起爪子，把火光护在手心。'],
    ['绯晶之怒','完成血月神殿','整场未受伤','晶甲碎成了满天星星。'],
    ['逆行时刻','第一座星盘东侧开启逆行，正中两次金心','零坠落','时间倒流，铅笔回到第一根线。'],
    ['未完的画','解开两道门锁后拾齐三张画页','护送全程未受伤','驿风画了一扇门，给我们一起回家。']
  ];
  const shelf=document.getElementById('star-book');
  const total=document.getElementById('star-total'),hint=document.getElementById('star-hint');
  const rows=pages.map(([name,find,master],i)=>{
    const row=document.createElement('li');
    const title=document.createElement('b'),line=document.createElement('span');
    row.append(title,line);shelf.append(row);
    return {row,title,line,name,find,master,i};
  });
  const marks=Array.from(levelOptions.children).slice(0,10).map(button=>{
    const mark=document.createElement('span');mark.className='chapter-stars';
    button.append(mark);return mark;
  });
  const relics=createRelics(),hazard=createMoonTrial();
  let moon=false,hurt=false,fell=false,elapsed=0,reversed=false,awarded='',lasting=true;
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  const pagesFound=()=>book.filter(row=>row.found).length;
  function read(){
    try{
      const saved=JSON.parse(localStorage.getItem(key));
      if(!Array.isArray(saved))return;
      book.forEach((record,i)=>{
        const best=saved[i]?.best;
        if(!Number.isInteger(best)||best<1||best>3)return;
        record.best=Math.max(record.best,best);
        record.found||=best>=2&&saved[i].found===true;
      });
    }catch(error){if(!(error instanceof SyntaxError))lasting=false;}
  }
  function paint(){
    total.textContent='远征手记　'+book.reduce((n,r)=>n+r.best,0)+'/30 ★　'+pagesFound()+'/10 页'+(lasting?'':' · 临时');
    for(const {row,title,line,name,find,master,i} of rows){
      const {best,found}=book[i];
      title.textContent=(i+1)+'　'+name+'　'+stars(best);
      row.classList.toggle('found',found);
      line.textContent=find+'　·　'+master+(found?'\n「'+pages[i][3]+'」':'');
      marks[i].textContent=stars(best)+(found?'　◆':'');
      marks[i].classList.toggle('lit',best>0);
    }
    if(stage){
      const [,find,master]=pages[stage-1];
      hint.textContent=practicing()||stage===5&&!forgePrototype?'本模式不计星':(moon?'血月挑战　':'')+'本关加星　'+find+'　·　'+master;
    }
  }
  function begin(enabled){
    moon=enabled&&[4,7,8].includes(stage);
    document.body.classList.toggle('blood-moon',moon);
    hurt=fell=reversed=false;elapsed=0;awarded='';
    hazard.reset();relics.hide();
  }
  function ready(){
    relics.begin();paint();
    if(moon)toast(['血月 · 双卫追斩','血月 · 兽巢裂地','血月 · 神殿交叉斩'][[4,7,8].indexOf(stage)]);
  }
  function tick(dt,now){
    if(finished||afterStory||practicing()||levelMenu.open||forgePrototype)return;
    elapsed+=dt;
    if(stage===4||stage===7||stage===8){
      if(moon)hazard.step(dt,now);
      return;
    }
    if(stage===9&&deepRoom.astrolabe.crossed)relics.hide();
    if(stage===9&&!deepRoom.astrolabe.crossed&&!reversed&&relics.tick(dt,now)){
      reversed=true;toast('逆行开启 · 星盘会回摆，命中两次金心！');
    }
    if(stage===1||stage===2&&mirrorTemple.picture||stage===10&&deepRoom.way>=2)relics.tick(dt,now);
  }
  function goals(){
    switch(stage){
      case 1:return [relics.done,elapsed<=60];
      case 2:return [relics.done,!hurt];
      case 3:return [starEcho.stars===3,!starEcho.falls];
      case 4:case 8:return [moon,!hurt];
      case 5:return [forgePrototype.kingdom.count()===3,forgePrototype.state.elapsed<=300];
      case 6:return [deepRoom.secret,!fell];
      case 7:return [moon&&deepRoom.run.treasure,!hurt&&!fell];
      case 9:return [reversed&&deepRoom.astrolabe.perfect>=2,!fell];
      case 10:return [relics.done,!hurt];
    }
  }
  function finish(){
    if(awarded||practicing()||stage===5&&!forgePrototype)return awarded;
    const [found,mastered]=goals();
    const score=1+Number(found)+Number(mastered);
    read();
    const record=book[stage-1];
    record.best=Math.max(record.best,score);record.found||=found;
    try{localStorage.setItem(key,JSON.stringify(book));}catch{lasting=false;}
    paint();hazard.reset();relics.hide();
    awarded='　'+stars(score)+(found?' · 收录「'+pages[stage-1][0]+'」':'');
    return awarded;
  }
  read();paint();
  return {begin,ready,tick,finish,paint,hit(){hurt=true;},fall(){fell=true;},
    cancel:hazard.reset,interrupt:hazard.interrupt,get moon(){return moon;},
    get reversed(){return reversed;},get afterword(){return stage===10&&pagesFound()===10;},
    get relics(){return relics;},get hazard(){return hazard;}};
}

// Shared geometry stays attached to the scene. Only the active beacon
// accepts a landing. The ground pointer always faces the next one.
function createRelics(){
  const root=new THREE.Group();
  scene.add(root);
  const crystal=new THREE.OctahedronGeometry(.47),band=new THREE.RingGeometry(.81,.91,48);
  const pale=new THREE.MeshBasicMaterial({color:0x80eaff});
  const gold=new THREE.MeshBasicMaterial({color:0xffdb6c});
  const halo=new THREE.MeshBasicMaterial({map:beamGlow,transparent:true,blending:THREE.AdditiveBlending,
    color:0xffb535,depthWrite:false,side:THREE.DoubleSide});
  const nodes=Array.from({length:3},()=>{
    const group=new THREE.Group(),gem=new THREE.Mesh(crystal,gold),rim=new THREE.Mesh(band,gold);
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(4,4),halo);
    glow.rotation.x=rim.rotation.x=-Math.PI/2;
    group.add(gem,rim,glow);root.add(group);
    return {group,gem,rim,glow};
  });
  const arrow=new THREE.Mesh(new THREE.ConeGeometry(.24,.64,4),gold);
  arrow.rotation.x=Math.PI/2;root.add(arrow);
  let route=[],next=0,time=0,left=0;
  function hide(){
    root.visible=false;
    delete progress.dataset.relay;
  }
  function begin(){
    hide();next=time=left=0;
    switch(stage){
      case 1:route=[[-5,9],[8,5],[-8,-2]];break;
      case 2:route=[[-7,-8],[7,-7],[0,5]];break;
      case 9:route=[[4,-50]];break;
      case 10:route=[[8,0],[-7,-4],[0,-8]];break;
      default:route=[];return;
    }
    const flip=stage!==9&&Math.random()<.5?-1:1;
    const z=stage===1?0:stage===2?-31.5:deepRoom.z;
    nodes.forEach(({group},i)=>{
      group.visible=i<route.length;
      if(group.visible)group.position.set(flip*route[i][0],.126,z+route[i][1]);
    });
  }
  function tick(dt,now){
    if(next===route.length)return true;
    root.visible=true;
    if(!reduceHeroEffects.matches)time+=dt;
    if(next&&left>0&&(left-=dt)<=0){
      next=0;toast('星火熄灭 · 回到第一颗金星重试');
    }
    if(next){
      const relay='✦ '+next+'/3'+(left>0?'　'+left.toFixed(1)+' 秒':'　收集画页');
      if(progress.dataset.relay!==relay)progress.dataset.relay=relay;
    }else if(progress.dataset.relay)delete progress.dataset.relay;
    const p=hero.position;
    for(const [i,{group,gem,rim,glow}] of nodes.entries()){
      group.visible=i>=next&&i<route.length;
      if(!group.visible)continue;
      const active=i===next;
      const a=time*1.8+i;
      gem.position.y=1.15+.16*Math.sin(a);
      gem.rotation.set(.23,a,.16);
      gem.material=rim.material=active?gold:pale;
      gem.scale.set(.72,active?1.43:.68,.72);glow.visible=active;
    }
    const goal=nodes[next].group.position;
    const dx=goal.x-p.x,dz=goal.z-p.z,d=Math.hypot(dx,dz);
    arrow.visible=d>2&&stage!==9;
    if(arrow.visible){
      arrow.position.set(p.x+dx*1.51/d,.24,p.z+dz*1.51/d);
      arrow.rotation.order='YXZ';arrow.rotation.y=Math.atan2(dx,dz);
    }
    if(!grounded||Math.abs(p.y)>.32||d>1.1)return false;
    nightLight.burst(goal.x,.81,goal.z,0xffb72e);cue('crystal');
    nodes[next++].group.visible=false;
    if(next===route.length){
      hide();
      if(stage!==9)toast('远征画页 · 通关后收入手记');
      return true;
    }
    left=stage===1?7:stage===2?6:0;
    toast(left?'追上下一颗金星 · '+left+' 秒':'画页 '+next+' / 3');
    return false;
  }
  return {begin,tick,hide,get done(){return next>0&&next===route.length;},
    get target(){return nodes[next]?.group.position;},get active(){return root.visible;}};
}

// Blood moon casts use the same simulation clock, armour, dodge windows
// and hurt grace as normal attacks. Never chase after the warning locks.
function createMoonTrial(){
  const root=new THREE.Group(),lanes=new THREE.Group(),quake=new THREE.Group();
  root.add(lanes,quake);scene.add(root);
  const red=new THREE.MeshBasicMaterial({color:0xff1544,transparent:true,depthWrite:false,opacity:.38});
  const edge=new THREE.MeshBasicMaterial({color:0xffb975});
  const halfWidth=1.15,reach=6.4,radius=3.35;
  // The approach to the guards has an open southern edge. Clip the warning
  // to the actual floor without shortening the strike on playable ground.
  const bounds={value:new THREE.Vector4()};
  function floorMask(shader){
    shader.uniforms.floorBounds=bounds;
    shader.vertexShader='varying vec2 moonPoint;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n moonPoint=(modelMatrix*vec4(position,1.)).xz;');
    shader.fragmentShader='varying vec2 moonPoint; uniform vec4 floorBounds;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>', `
        #include <color_fragment>
        if(abs(moonPoint.x)>floorBounds.x||abs(moonPoint.y-floorBounds.y)>floorBounds.z)discard;
        if(floorBounds.w>0.&&diffuseColor.a<.96){
          float line=abs(fract((moonPoint.x+moonPoint.y)*1.32)-.5);
          diffuseColor.rgb+=vec3(.16,.055,.01)*(1.-smoothstep(.03,.085,line));
        }`);
  }
  red.onBeforeCompile=edge.onBeforeCompile=floorMask;
  function flat(parent,geo,mat,x=0){
    const m=new THREE.Mesh(geo,mat);
    m.rotation.x=-Math.PI/2;m.position.set(x,mat===edge?.027:0,0);
    parent.add(m);return m;
  }
  flat(quake,new THREE.CircleGeometry(radius,60),red);
  flat(quake,new THREE.RingGeometry(radius-.09,radius,60),edge);
  const cuts=[0,1].map(i=>{
    const g=new THREE.Group();lanes.add(g);g.rotation.y=i*Math.PI/2;
    flat(g,new THREE.PlaneGeometry(2*halfWidth,2*reach),red);
    for(const side of [-1,1])flat(g,new THREE.PlaneGeometry(.085,2*reach),edge,side*halfWidth);
    return g;
  });
  const timer=flat(root,new THREE.RingGeometry(.93,1,40),edge);
  timer.position.y=.09;
  let wait=0,age=0,duration=0,angle=0,second=false;
  function reset(){
    wait=4;second=false;root.visible=false;
  }
  function interrupt(){
    if(root.visible){reset();cue('counter');toast('血月攻势已打断');}
  }
  function canStrike(){
    if(stage===4)return !guardOpen&&!eclipse&&!eclipseDelay&&guards.some(g=>g.hp&&g.mode!=='stun');
    const r=deepRoom,e=r?.enemy;
    if(!e?.hp||r.open||r.pass)return false;
    if(stage===7)return !r.special.mode&&!r.special.core&&!r.lava.visible&&e.mode!=='stun';
    return !r.show.intro&&!r.mirrors.active&&['move','warn','attack','echo'].includes(e.mode);
  }
  function step(dt,now){
    if(!canStrike()){
      if(root.visible)reset();
      return;
    }
    const p=hero.position;
    if(!root.visible){
      if((wait-=dt)>0)return;
      const source=stage===4?guards.find(g=>g.hp):deepRoom.enemy;
      const s=source.body.position;
      angle=Math.atan2(p.x-s.x,p.z-s.z-(stage===4?0:deepRoom.z))+(second?Math.PI/2:0);
      if(stage===4)bounds.value.set(arena.wallX,arena.centerZ,arena.depth*.5,1);
      else if(stage===8)bounds.value.set(sliceHalfWidth,deepRoom.z,14,1);
      else bounds.value.set(30,deepRoom.z,30,0);
      root.position.set(p.x,.16,p.z);root.rotation.y=angle;
      root.visible=true;quake.visible=stage===7;lanes.visible=!quake.visible;
      cuts[1].visible=stage===8;
      duration=stage===4?1.13:stage===7?1.46:1.27;age=0;
      cue('warn-shards');toast(stage===7?'血月裂地 · 跳过红圈！':stage===8?'血月交叉斩 · 逃出十字！':second?'追斩 · 再闪一次！':'血月双斩 · 侧移离开红线');
    }
    age+=dt;
    const u=Math.min(1,age/duration);
    timer.scale.setScalar((1-u)*2.65+.13);red.opacity=.22+u*.35;
    if(u<1)return;
    const dx=p.x-root.position.x,dz=p.z-root.position.z;
    const x=Math.abs(dx*Math.cos(angle)-dz*Math.sin(angle));
    const z=Math.abs(dx*Math.sin(angle)+dz*Math.cos(angle));
    const hit=stage===7?Math.hypot(dx,dz)<=radius&&p.y<shockwaveHeight:
      (x<=halfWidth&&z<=reach||stage===8&&z<=halfWidth&&x<=reach);
    root.visible=false;
    second=stage===4&&!second;wait=second?.38:stage===8?3.5:4.15;
    combatContact('slam',root.position.x,root.position.z,now);cue('impact');
    if(hit){if(stage===4)sentinelStrike(now);else nestAttack(now,false);}
  }
  reset();
  return {step,interrupt,reset,get active(){return root.visible;}};
}
