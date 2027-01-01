// V10.2. Read-only observer. The enemy owns every deadline, including feints,
// interrupts and slow motion. An edge arrow points to the caster, not its target.
function createBattleSight(){
  const toggle=document.getElementById('sight-toggle');
  const preference='nightGiant.sight.1';
  let enabled=true;
  try{enabled=localStorage.getItem(preference)!=='off';}catch{}
  function paint(){
    toggle.setAttribute('aria-pressed',String(enabled));
    toggle.textContent='破绽之眼　'+(enabled?'开启':'关闭');
  }
  toggle.hidden=false;paint();
  toggle.onclick=()=>{
    enabled=!enabled;paint();clear();
    try{localStorage.setItem(preference,enabled?'on':'off');}catch{}
  };

  // The two reusable tags also work when the pair crosses in screen space.
  const tags=[0,1].map(()=>{
    const el=document.createElement('div');
    el.className='sight';el.hidden=true;el.setAttribute('aria-hidden','true');
    el.innerHTML='<i></i><b></b><span></span><em></em>';
    document.body.append(el);
    const [needle,glyph,label,bar]=el.children;
    return {el,needle,glyph,label,bar,x:0,y:0};
  });
  const clamp=THREE.MathUtils.clamp;
  const p=new THREE.Vector3();
  function clear(){for(const tag of tags)if(!tag.el.hidden)tag.el.hidden=true;}
  function show(index,actor,kind,title,remaining,duration=1000){
    if(!(remaining>0)||!title)return;
    const tag=tags[index],w=innerWidth,h=innerHeight;
    p.copy(actor.body.position);
    p.z+=stage===4?0:deepRoom.z;
    p.y+=stage===4?2.95:stage===7?3.85:4.45;
    p.applyMatrix4(camera.matrixWorldInverse);
    const behind=p.z>-.05;
    const side=p.x;
    if(!behind)p.applyMatrix4(camera.projectionMatrix);
    const boundX=Math.max(1,w*.5-63),boundY=h*.5-(h<500?78:Math.min(185,h*.25));
    const x=behind?side*w:p.x*w*.5,y=behind?h:-p.y*h*.5;
    const scale=Math.max(1,Math.abs(x)/boundX,Math.abs(y)/boundY);
    tag.x=Math.round(w*.5+x/scale);
    tag.y=Math.round(h*.5+y/scale);
    const other=tags[0];
    if(index&&other.active&&Math.abs(tag.x-other.x)<113&&Math.abs(tag.y-other.y)<38)
      tag.y=other.y+(other.y-40<h*.5-boundY?40:-40);
    const fraction=clamp(remaining/duration,0,1);
    tag.needle.hidden=scale<=1;
    if(scale>1){
      const angle=Math.atan2(y,x);
      tag.needle.style.transform='rotate('+angle+'rad)';
      tag.needle.style.setProperty('--reach',Math.min(53/Math.abs(Math.cos(angle)),16/Math.abs(Math.sin(angle)))+'px');
    }
    if(tag.el.dataset.kind!==kind){
      tag.el.dataset.kind=kind;
      tag.glyph.textContent=({weak:'✦',fake:'↻',evade:'»',leap:'↑',spell:'◆'})[kind];
    }
    if(tag.label.textContent!==title)tag.label.textContent=title;
    tag.el.style.transform='translate3d('+tag.x+'px,'+tag.y+'px,0) translate(-50%,-50%)';
    tag.bar.style.transform='scaleX('+fraction.toFixed(3)+')';
    tag.active=true;
  }

  function guard(g,i,t){
    if(!g.hp)return;
    const left=g.until-t;
    if(g.mode==='windup'){
      if(g.feintAt)show(i,g,'fake','佯攻 · 等锁定',g.feintAt-t,440);
      else show(i,g,'evade',g.cross?'夹击 · 侧闪':'冲撞 · 侧闪',left,g.cross?1100+340*i:780);
    }else if(g.mode==='charge'&&!g.spent)show(i,g,'evade','冲锋中',left,550);
    else if(g.mode==='invoke'&&sentinelCast?.caster===g){
      const wave=sentinelCast.wave,total=wave?1.15:1.35;
      show(i,g,wave?'leap':'spell',wave?'震波 · 跳':'落晶 · 离圈',total-sentinelCast.time,total);
    }else if(g.counterUntil>t)show(i,g,'weak','破势 ×2',g.counterUntil-t,1650);
  }
  let weakEnd=0,weakSpan=0;
  function boss(room,t){
    const e=room.enemy;
    if(!e?.hp||room.open||room.show?.intro||room.mirrors?.active)return;
    const left=e.until-t;
    const warn=(kind,title,duration)=>show(0,e,kind,title,left,duration);
    if(room.slice){
      if(e.mode==='weak'){
        // The mirror puzzle and ordinary counter have unequal exposure spans.
        if(weakEnd!==e.until){weakEnd=e.until;weakSpan=Math.max(1,left);}
        warn('weak','晶核 ×3',weakSpan);
      }
      else if(e.mode==='echo')warn('leap','余波 · 再跳',760);
      else if(e.mode==='warn'){
        if(room.pulse)warn('leap','震波 · 跳',1250);
        else warn('evade','冲撞 · 侧闪',970);
      }else if(e.mode==='cast'&&room.spell){
        warn('spell',room.spell.kind==='cross'?'十字 · 离线':'冰棘 · 避环',room.spell.duration);
      }else if(e.mode==='attack'&&!room.pulse&&!e.contact)warn('evade','冲锋中',650);
      return;
    }
    const s=room.special;
    if(s.mode){
      show(0,e,'spell',spell[s.mode],s.remaining,s.duration);
    }else if(e.mode==='warn'){
      if(e.feint)warn('fake','佯攻 · 等锁定',e.windup);
      else if(e.attack==='pulse')warn('leap','震波 · 跳',e.windup);
      else if(e.attack==='charge')warn('evade','冲撞 · 侧闪',e.windup);
      else warn('spell',spell[e.attack],e.windup);
    }else if(e.kind==='ram'){
      if(e.mode==='stun'&&e.crashed)warn('weak','暗焰破角',2000);
      else if(e.mode==='charge')warn('evade','冲锋中',530);
    }else if(room.echoAt)show(0,e,'leap','余波 · 再跳',room.echoAt.at-t,990);
    else if(!s.core){
      const exposed=Math.max(room.counterUntil-t,['stun','recover'].includes(e.mode)?left:0);
      if(exposed>0)show(0,e,'weak','晶甲已破',exposed,1650);
    }
  }
  const spell={sweep:'横扫 · 后撤',shards:'落晶 · 离圈',magma:'岩浆 · 震断',
    rockfall:'落岩 · 离圈',twins:'夹击 · 离线',cage:'晶牢 · 出圈',nova:'熔爆 · 入青环'};
  function frame(t){
    if(!enabled||finished||afterStory||eclipse||deepRoom?.pass||!(stage===4||stage===7||stage===8)){
      clear();return;
    }
    for(const tag of tags)tag.active=false;
    camera.updateMatrixWorld();
    if(stage===4){
      guard(guards[0],0,t);guard(guards[1],1,t);
    }else if(deepRoom)boss(deepRoom,t);
    for(const tag of tags)if(tag.el.hidden===tag.active)tag.el.hidden=!tag.active;
  }
  return {clear,frame};
}
