// V9.5. Power follows the combat clock. Closing a room always restores the rig.
function createAwakening(){
  const button=document.getElementById('awaken');
  const title=button.querySelector('span'),color=nightInk.awaken;
  let fury=0,until=0,focus=0,stats,lastHit=0,streak=0,display='';
  const active=now=>until>now;
  function fighting(){
    if(finished||afterStory||levelMenu.open||deepRoom?.fall)return false;
    if(stage===4)return !eclipse&&!eclipseDelay&&guards.some(g=>g.hp);
    if(stage===7)return deepRoom.pass?deepRoom.run.section===0:deepRoom.enemy.hp>0;
    return stage===8&&deepRoom.enemy.hp>0&&!deepRoom.show?.intro&&!deepRoom.show?.finale&&
      !deepRoom.mirrors?.active&&deepRoom.enemy.mode!=='loading';
  }
  function restore(){
    color.value=0;
    if(mixer)mixer.getRoot().scale.setScalar(1.13);
    camera.zoom=1;camera.updateProjectionMatrix();
    focus=until=0;button.hidden=true;
  }
  function reset(){
    restore();
    stats={seconds:0,hurt:0,hits:0,combo:0,dodges:0,blocks:0};
    fury=streak=lastHit=0;display='';
  }
  function earn(points,now){
    if(active(now)||fury===100)return;
    fury=Math.min(100,fury+points);
    if(fury===100){cue('crystal');toast('怒气已满 · 点觉醒，或按 L');}
  }
  function hit(now,points=14){
    stats.hits++;
    streak=lastHit&&now-lastHit<2300?streak+1:1;
    stats.combo=Math.max(stats.combo,streak);
    lastHit=now;
    earn(points,now);
  }
  function defend(now,roll=false){
    if(![4,7,8].includes(stage))return;
    if(roll)stats.dodges++;
    else stats.blocks++;
    earn(30,now);
  }
  function activate(){
    const now=battleClock.now();
    if(!fighting()||active(now))return;
    if(fury<100){toast('命中、精准闪避和完美防御可积攒怒气');return;}
    fury=0;until=now+12000;focus=now+640;
    cue('awaken');nightLight.cast();haptic([35,48,95]);
    shock(now,0xa871ff);
    toast('暗夜巨神 · 范围拳、穿甲焰、四重盾、广域震地');
    render(0,now);
  }
  function shock(now,tint=0xffba61){
    const ring=visual(new THREE.RingGeometry(.92,1,48),tint);
    ring.rotation.x=-Math.PI/2;
    ring.position.copy(hero.position);ring.position.y+=.12;
    animateEffect(ring,now,390,t=>{
      ring.scale.setScalar(.5+3.45*Math.sqrt(t));ring.material.opacity=.94*(1-t);
    });
    nightLight.burst(hero.position.x,hero.position.y+.1,hero.position.z,tint);
  }
  function render(dt,now){
    const live=fighting();
    if(live||stage===4&&eclipse&&!finished&&!levelMenu.open)stats.seconds+=dt;
    if(until&&(!active(now)||finished||deepRoom?.show?.finale))restore();
    if(focus){
      const zoom=now<focus&&!reduceHeroEffects.matches?.092*Math.sin((focus-now)*Math.PI/640):0;
      camera.zoom=1+zoom;camera.updateProjectionMatrix();
      if(now>=focus)focus=0;
    }
    if(active(now)){
      color.value=reduceHeroEffects.matches?1:Math.min(1,(until-now)/400,(now+12000-until)/250);
      if(mixer)mixer.getRoot().scale.setScalar(1.13*(1+.17*color.value));
      if(!reduceHeroEffects.matches&&Math.floor(now/135)!==Math.floor((now-dt*1000)/135)){
        const p=hero.position,d=Math.sin(hero.rotation.y),c=Math.cos(hero.rotation.y);
        for(const sign of [-1,1])nightLight.burst(p.x+sign*c,2.13+p.y,p.z-sign*d,sign>0?0x995fff:0x468aff);
      }
    }
    button.hidden=!live;
    if(!live)return;
    const left=Math.ceil((until-now)/1000);
    const next=left>0?'巨神 '+left+'s':fury===100?'觉 醒':'怒气 '+fury;
    if(next!==display){
      title.textContent=display=next;
      button.dataset.lit=String(left>0||fury===100);
      button.style.setProperty('--power',(left>0?left/12*100:fury)+'%');
    }
  }
  function result(){
    if(![4,7,8].includes(stage))return '';
    restore();
    const {seconds,hurt,combo,dodges,blocks}=stats;
    const limit=stage===7?215:stage===4?110:130;
    const points=55+Math.min(18,combo*3)+Math.min(22,(dodges+blocks)*6)+
      (seconds<=limit?12:seconds<=limit*1.5?6:0)-Math.min(40,hurt*8);
    const grade=points>=96&&!hurt?'S+':points>=84?'S':points>=70?'A':points>=52?'B':'C';
    return '\n战评 '+grade+' · '+Math.ceil(seconds)+' 秒 · 受伤 '+hurt+' · 连击 '+combo+' · 闪避 '+dodges+' · 格挡 '+blocks;
  }
  button.addEventListener('click',activate);
  window.addEventListener('keydown',e=>{
    if(e.code==='KeyL'&&!e.repeat&&!e.altKey&&!e.ctrlKey&&!e.metaKey)activate();
  });
  return {reset,hit,defend,activate,render,active,shock,result,restore,
    summary(){return {...stats};},
    hurt(){stats.hurt++;streak=0;},get fury(){return fury;},
    range(now){return active(now)?5.1:3.75;}};
}
