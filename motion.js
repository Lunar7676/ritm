'use strict';
// Animations operate on the rendered view. The diary is saved before any animation begins.
const motion=(()=>{
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const available=()=>!reduce.matches&&typeof Element.prototype.animate==='function';
  const ease='cubic-bezier(.2,.78,.25,1)';
  const spring='cubic-bezier(.22,1.4,.36,1)';
  const all=selector=>Array.from(document.querySelectorAll(selector));
  const one=selector=>document.querySelector(selector);
  function play(node,frames,duration=360,delay=0,easing=ease){
    if(node&&available())return node.animate(frames,{duration,delay,easing,fill:'backwards'});
  }
  function rise(node,delay=0,y=14){
    play(node,[{opacity:0,transform:'translateY('+y+'px)'},{opacity:1,transform:'none'}],410,delay);
  }
  function grow(node,delay=0){
    play(node,[{opacity:.1,transform:'scale(.82)'},{opacity:1,transform:'scale(1)'}],370,delay,spring);
  }
  function snapshot(){
    resetEffects();
    if(!available())return {};
    return {
      page:one('nav [aria-current]')?.dataset.do,
      day:one('.day.chosen')?.dataset.do,
      monday:one('.day')?.dataset.do,
      dayX:one('.day.chosen b')?.getBoundingClientRect().left,
      month:one('.calendar h2')?.textContent,
      values:all('.activity .track').map(track=>parseFloat(track.style.getPropertyValue('--turn')))
    };
  }
  function ring(track,from,to,index){
    if(from===to)return;
    const tip=track.parentElement.querySelectorAll('.tip')[index];
    const label=all('.legend strong')[index];
    const start=performance.now();
    const duration=360+330*Math.abs(to-from);
    function draw(time){
      if(!track.isConnected)return;
      const t=reduce.matches?1:Math.min(1,Math.max(0,(time-start)/duration));
      const value=to+(from-to)*(1-t)**3;
      track.style.setProperty('--turn',value+'turn');
      tip.style.transform='rotate('+value+'turn)';
      tip.style.visibility=value>0?'visible':'hidden';
      label.textContent=Math.round(value*100)+'%';
      if(t<1)requestAnimationFrame(draw);
      else if(to===1)grow(label);
    }
    draw(start);
  }
  function change(old){
    if(!available())return;
    const active=one('nav [aria-current]');
    const tabChanged=old.page!==active.dataset.do;
    if(tabChanged){
      grow(active.querySelector('svg'));
      rise(one('.head'),0,8);
      ['.activity','.goals','.calendar','.summary','.stats','.period'].forEach((sel,i)=>rise(one(sel),Math.min(i*36,124)));
      all('.goal,.summary .panel,.stats .details').forEach((node,i)=>rise(node,60+Math.min(i,7)*36,12));
      all('.meter i').forEach(node=>play(node,[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],620,95));
    }
    const month=one('.calendar h2')?.textContent;
    if(month&&old.month!==month){
      all('.grid .mini').forEach((node,i)=>grow(node,30+Math.floor(i/7)*35+(i%7)*12));
    }
    const day=one('.day.chosen');
    if(day&&old.day&&old.day!==day.dataset.do){
      const circle=day.querySelector('b');
      if(old.monday===one('.day')?.dataset.do){
        const dx=old.dayX-circle.getBoundingClientRect().left;
        play(circle,[{transform:'translateX('+dx+'px) scale(.8)'},{transform:'none'}],310,0,spring);
      }else{
        const dx=old.day<day.dataset.do?18:-18;
        all('.day').forEach((node,i)=>play(node,[{opacity:.15,transform:'translateX('+dx+'px)'},{opacity:1,transform:'none'}],270,i*14));
      }
      rise(one('.head>div'),0,6);
      rise(one('.goals'),0,7);
    }
    all('.activity .track').forEach((node,i)=>{
      ring(node,old.values?.[i]||0,parseFloat(node.style.getPropertyValue('--turn')),i);
    });
    if(!old.page){
      all('.activity .start').forEach((node,i)=>grow(node,140+i*75));
      all('.activity .pointer').forEach((node,i)=>grow(node,140+i*75));
      all('.legend>div').forEach((node,i)=>rise(node,130+i*55,7));
    }
  }
  function sparks(anchor,allDone,container=document.body){
    const rect=anchor.getBoundingClientRect();
    const layer=document.createElement('div');
    layer.className='celebration';
    layer.setAttribute('aria-hidden','true');
    container.append(layer);
    const colors=['#ff4371','#b7fa39','#3ce6ff','#eaffaf'];
    const count=allDone?56:12;
    for(let i=0;i<count;i++){
      const piece=document.createElement('i');
      layer.append(piece);
      const angle=(i/count)*2*Math.PI;
      const distance=33+Math.random()*20;
      const x=allDone?innerWidth*(i%2?.14:.86):rect.left+rect.width/2;
      const y=allDone?innerHeight*.76:rect.top+rect.height/2;
      const dx=allDone?(i%2?1:-1)*Math.random()*innerWidth*.67:Math.cos(angle)*distance;
      const dy=allDone?-innerHeight*(.23+.46*Math.random()):Math.sin(angle)*distance;
      const color=allDone?colors[i%4]:getComputedStyle(anchor).backgroundColor;
      piece.style.cssText='left:'+x+'px;top:'+y+'px;background:'+color+';width:'+(allDone?6:4)+'px;height:'+(allDone?10:4)+'px';
      const frames=Array.from({length:13},(_,f)=>{
        const t=f/12;
        const u=allDone?t:1-(1-t)**3;
        const h=allDone?dy*2.65*t+innerHeight*1.22*t*t:dy*u;
        return {transform:'translate('+dx*u+'px,'+h+'px) rotate('+(i*37+t*480)+'deg) scale('+(1-.5*t)+')',opacity:Math.min(1,3*(1-t))};
      });
      play(piece,frames,allDone?950+Math.random()*350:460,allDone?Math.random()*105:0,'linear');
    }
    setTimeout(()=>layer.remove(),allDone?1450:520);
  }
  // A new render or dialog replaces any pending celebration.
  const timers=new Set();
  function later(after,fn){
    const id=setTimeout(()=>{
      timers.delete(id);
      if(available()&&!document.hidden)fn();
    },after);
    timers.add(id);
  }
  function resetEffects(){
    timers.forEach(clearTimeout);
    timers.clear();
    all('.ring-message,.celebration,.finish-show,.ring-sweep,.goal-wave').forEach(node=>node.remove());
  }
  reduce.addEventListener?.('change',resetEffects);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)resetEffects()});
  function goalFlash(row,badge){
    const wave=document.createElement('span');
    wave.className='goal-wave';
    wave.setAttribute('aria-hidden','true');
    row.append(wave);
    const tick=badge.querySelector('path');
    play(tick,[{strokeDasharray:'25',strokeDashoffset:25},{strokeDasharray:'25',strokeDashoffset:0}],320);
    play(row.querySelector('.pict'),[
      {transform:'scale(1)'},{transform:'scale(1.17) rotate(-9deg)'},{transform:'none'}
    ],520);
    play(row,[{boxShadow:'inset 0 0 0 0 transparent'},
      {boxShadow:'inset 0 0 0 1.5px '+getComputedStyle(badge).backgroundColor,offset:.35},
      {boxShadow:'inset 0 0 0 0 transparent'}],760);
    sparks(badge,false);
    later(870,()=>wave.remove());
  }
  function ringFlash(cat){
    const ring=one('.activity .rings');
    const track=ring.querySelectorAll('.track')[cat];
    const label=all('.legend strong')[cat];
    const sweep=document.createElement('div');
    sweep.className='ring-sweep';
    sweep.style.cssText=track.style.cssText;
    sweep.setAttribute('aria-hidden','true');
    ring.append(sweep);
    const color=getComputedStyle(label).color;
    play(track,[{filter:'brightness(1)'},{filter:'brightness(1.5)'},{filter:'brightness(1)'}],780);
    play(label,[{textShadow:'none'},{textShadow:'0 0 20px '+color},{textShadow:'none'}],970);
    const msg=document.createElement('div');
    msg.className='ring-message cat'+cat;
    msg.setAttribute('role','status');
    msg.innerHTML='<span>'+icon('check',21)+'</span><div><b>'+groups[cat]+'</b><small>Кольцо закрыто</small></div><strong>100%</strong>';
    document.body.append(msg);
    later(1100,()=>sweep.remove());
    later(1520,()=>msg.remove());
  }
  function finale(total){
    const panel=document.createElement('dialog');
    panel.className='finish-show';
    panel.setAttribute('aria-label','Все три кольца закрыты');
    const colors=[['#fe124f','#ff6394'],['#81ed00','#d6ff55'],['#03bbef','#66f9ff']];
    const circles=colors.map(([a,b],i)=>{
      const r=129-30*i;
      return `<linearGradient id="win${i}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
        <circle cx="150" cy="150" r="${r}" stroke="${a}" opacity=".14"/>
        <circle class="winning-ring" cx="150" cy="150" r="${r}" stroke="url(#win${i})" transform="rotate(-90 150 150)" style="--delay:${i*110}ms" pathLength="100" stroke-dasharray="100 100"/>`;
    }).join('');
    panel.innerHTML=`<div class="finish-card">
      <svg viewBox="0 0 300 300" aria-hidden="true" stroke-width="24" fill="none" stroke-linecap="round">${circles}
        <path class="winning-check" d="M123 151l18 18 37-40" stroke="white" stroke-width="11" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1"/>
      </svg>
      <h2>Все кольца закрыты!</h2>
      <p>Цели дня · ${total} из ${total}</p>
      <button class="primary" type="button">Готово</button>
    </div>`;
    document.body.append(panel);
    panel.addEventListener('cancel',event=>{event.preventDefault();resetEffects()});
    panel.addEventListener('click',resetEffects);
    panel.showModal();
    later(710,()=>sparks(panel,true,panel));
    later(2640,()=>panel.classList.add('leaving'));
    later(2940,resetEffects);
  }
  function mark(row,from,to,{cat,closed,allDone,full,total}){
    if(!available()||!row)return;
    const badge=row.querySelector('.mark span');
    const meter=row.querySelector('.meter i');
    if(meter)play(meter,[{width:from*100+'%'},{width:to*100+'%'}],480);
    play(badge,[{transform:'scale(.75)'},{transform:'scale(1.2)'},{transform:'scale(1)'}],360);
    if(from>=1||to<1)return;
    goalFlash(row,badge);
    if(!closed)return;
    later(560,()=>ringFlash(cat));
    if(full)later(1920,()=>finale(total));
    else if(allDone)later(960,()=>sparks(badge,true));
  }
  function rewardSound(cue){
    const delay=cue==='full'?1920:cue==='ring'?560:0;
    if(!delay||!available())audioFX.play(cue);
    else if(audioFX.prepare())later(delay,()=>audioFX.play(cue));
  }
  function dialog(node,replace){
    resetEffects();
    play(node,[{transform:replace?'scale(.975)':'translateY(25px) scale(.965)',opacity:0},{transform:'none',opacity:1}],replace?185:300);
  }
  return {snapshot,change,mark,dialog,rise,rewardSound};
})();
