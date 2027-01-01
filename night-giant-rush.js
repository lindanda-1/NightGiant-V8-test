// V10.3 · A run owns only the bout list and score. Arenas still own their
// original AI, timers, damage, death animations and GPU resource lifetimes.
function createGauntlet(){
  const bouts=[
    {level:4,name:'日蚀双卫',hint:'沿夹角横移，等紫线转红。'},
    {level:7,name:'岩角兽',section:1,hint:'引它撞蓝柱，晕眩时用暗焰破角。'},
    {level:7,name:'棱晶猎兽',section:3,hint:'震地破甲，冲进金环切断晶核。'},
    {level:8,name:'晶背兽',hint:'打断蓄力，金色晶核亮起时用暗焰。'}
  ];
  const menu=document.getElementById('rush-menu'),exit=document.getElementById('rush-exit');
  const restart=document.getElementById('restart'),title=document.querySelector('#hud h1');
  const results=document.getElementById('rush-results');
  const names={rush:'深渊',bloodrush:'血月'};
  const digits=['Ⅰ','Ⅱ','Ⅲ','Ⅳ'];
  const records={};
  let run=null,mark=0,since=null,lastSecond=-1,outcome='';
  function time(ms){
    const s=Math.floor(ms/1000);
    return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  }
  function key(kind){return 'nightGiant.fourKings.1.'+kind;}
  function best(kind){
    try{
      const value=Number(localStorage.getItem(key(kind)));
      if(Number.isSafeInteger(value)&&value>0)records[kind]=Math.min(records[kind]||Infinity,value);
    }catch{}
    return records[kind];
  }
  function paint(){
    for(const btn of menu.querySelectorAll('[data-rush]')){
      const kind=btn.dataset.rush,record=best(kind);
      btn.querySelector('small').textContent=record?'最佳 '+time(record):'等待首胜';
      btn.setAttribute('aria-current',String(run?.kind===kind));
    }
    exit.hidden=!run;
    if(run)document.getElementById('star-hint').textContent='连战独立计时，不计主线星级。';
  }
  function leave(){
    if(!run)return;
    pairPicker.value=run.pair;
    run=null;outcome='';since=null;
    restart.textContent='重新开始';
    document.body.classList.remove('in-rush');
    results.hidden=true;
    exit.hidden=true;
  }
  function begin(kind){
    if(!Object.hasOwn(names,kind))return;
    leave();
    run={kind,index:0,rows:[],pair:pairPicker.value,retries:0,elapsed:0};
    document.body.classList.add('in-rush');
    pairPicker.value=kind==='bloodrush'?'2':'0';
    launch();
  }
  function launch(){
    outcome='';mark=0;since=null;lastSecond=-1;
    results.hidden=true;
    enterLevel(bouts[run.index].level,false,false,run.kind==='bloodrush',true);
    restart.textContent='重试本战';
    pairPicker.hidden=true;
    clockLabel();
    toast(names[run.kind]+'连战 · '+(run.index+1)+'/4　'+bouts[run.index].name);
  }
  function clockLabel(){
    const second=Math.floor((run.elapsed+mark)/1000);
    if(lastSecond===second)return;
    lastSecond=second;
    title.textContent=names[run.kind]+' '+(run.index+1)+'/4 · '+time(second*1000);
  }
  function tick(now){
    if(!run||finished)return;
    if(stage===8&&(deepRoom.enemy.mode==='loading'||deepRoom.show.intro))return;
    const defeated=stage===4?guards.every(g=>!g.hp):!deepRoom.enemy.hp;
    // Count elapsed simulation time, not frames. Do not charge for intros,
    // menu pauses, waiting for GLBs or the victory camera.
    if(since===null)since=now;
    if(!defeated){mark=Math.max(mark,now-since);clockLabel();return;}
    if(stage===4){
      if(eclipseDelay>0)return;
    }else if(stage===7){
      if(!deepRoom.open||now-deepRoom.victoryAt<1100)return;
    }else if(!deepRoom.open||deepRoom.show.finale)return;
    conclude(true);
  }
  function finishRecord(){
    if(run.retries)return '重试 '+run.retries+' 次 · 本轮为练习成绩';
    const prev=best(run.kind);
    if(prev&&prev<=run.elapsed)return '本机最佳 '+time(prev);
    records[run.kind]=run.elapsed;
    try{localStorage.setItem(key(run.kind),String(run.elapsed));}
    catch{return '本次最佳 · 浏览器未保存';}
    return prev?'刷新最佳纪录':'首次零重试通关';
  }
  function conclude(won){
    if(!run||finished)return;
    finished=true;resetInput();brawl.reset();sight?.clear();
    expedition.cancel();awakening.restore();
    clearTimeout(toastTimer);notice.style.display='none';
    const current=bouts[run.index];
    const last=won&&run.index===bouts.length-1;
    const {hurt,dodges,blocks}=awakening.summary();
    outcome=!won?'failed':last?'complete':'next';
    if(won){
      const ms=Math.max(1,Math.round(mark));
      run.rows.push({ms,hurt,perfect:dodges+blocks});
      run.elapsed+=ms;mark=0;
    }
    const flawless=last&&run.rows.every(row=>!row.hurt)&&!run.retries;
    const heading=last?(flawless?'无伤征服 · 四王皆破':'四王皆破'):current.name+(won?' · 击破':' · 受挫');
    const note=last?finishRecord():won?'下一战 · '+bouts[run.index+1].hint:current.hint+' 重试后仅记练习成绩。';
    guardPanel(heading,note,last?'再战四王':won?'下一战':'重试本战','退出连战');
    results.replaceChildren();results.hidden=false;
    const total=document.createElement('strong');
    total.textContent=names[run.kind]+'连战　'+time(run.elapsed+mark)+'　'+(run.retries?'练习':'挑战');
    results.append(total);
    bouts.forEach((item,i)=>{
      const row=document.createElement('div'),record=run.rows[i];
      row.className=record?'cleared':run.index===i?'lost':'waiting';
      const tag=document.createElement('span'),name=document.createElement('span');
      tag.textContent=digits[i];name.textContent=item.name;
      const score=document.createElement('span');
      score.textContent=record?(record.hurt?'受击 '+record.hurt:'无伤')+' · 完美 '+record.perfect+'　'+time(record.ms):run.index===i?'未通过':'—';
      row.append(tag,name,score);results.append(row);
    });
    paint();
  }
  function retry(){
    if(outcome==='next'||outcome==='complete'){begin(run.kind);return;}
    run.retries++;
    launch();
  }
  function proceed(){
    if(outcome==='next'){run.index++;launch();}
    else if(outcome==='complete')begin(run.kind);
    else if(outcome==='failed')retry();
  }
  function quit(){
    if(levelMenu.open)levelMenu.close();
    enterLevel(4);
  }
  menu.hidden=false;paint();
  menu.addEventListener('click',event=>{
    const button=event.target.closest('button[data-rush]');
    if(!button)return;
    levelMenu.close();begin(button.dataset.rush);
  });
  exit.onclick=quit;
  return {begin,leave,tick,paint,quit,retry,proceed,fail(){conclude(false);},
    get active(){return Boolean(run);},get route(){return run?.kind;},
    get section(){return run?bouts[run.index].section:undefined;}};
}
