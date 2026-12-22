'use strict';

const preferences=()=>db.prefs??{sounds:true,volume:35,splash:true};
const audioFX=(()=>{
  const buffers=new Map();
  let context,bus,current,request=0;
  function load(key){
    if(!buffers.has(key)){
      const bytes=Uint8Array.from(atob(rewardSamples[key]),ch=>ch.charCodeAt(0));
      const decoded=context.decodeAudioData(bytes.buffer).catch(error=>{
        buffers.delete(key);
        throw error;
      });
      buffers.set(key,decoded);
    }
    return buffers.get(key);
  }
  function fade(){
    request++;
    if(!current)return;
    const {source,volume}=current;
    current=null;
    volume.gain.setTargetAtTime(0,context.currentTime,.005);
    source.stop(context.currentTime+.035);
  }
  function setLevel(){
    if(!bus)return;
    const p=preferences();
    if(!p.sounds||!p.volume)fade();
    bus.gain.setTargetAtTime(p.sounds?p.volume/100:0,context.currentTime,.01);
  }
  // Unlock audio during the completion gesture, before delayed ring animations.
  function prepare(){
    const pref=preferences();
    if(!pref.sounds||!pref.volume||document.hidden)return false;
    try{
      const Context=window.AudioContext||window.webkitAudioContext;
      if(!Context)return false;
      if(!context||context.state==='closed'){
        context=new Context();
        bus=context.createGain();
        bus.gain.value=pref.volume/100;
        bus.connect(context.destination);
      }
      if(context.state!=='running')context.resume().catch(()=>{});
      setLevel();
      return true;
    }catch{return false}
  }
  async function play(key){
    if(typeof rewardSamples==='undefined'||!Object.hasOwn(rewardSamples,key)||!prepare())return;
    fade();
    const id=request;
    try{
      const buffer=await load(key);
      if(id!==request||document.hidden||!preferences().sounds||!preferences().volume)return;
      const source=context.createBufferSource(),volume=context.createGain();
      source.buffer=buffer;
      source.connect(volume);
      volume.connect(bus);
      source.onended=()=>{
        source.disconnect();
        volume.disconnect();
        if(current?.source===source)current=null;
      };
      source.start();
      current={source,volume};
    }catch{ /* The diary remains usable without audio. */ }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)fade()});
  return {play,prepare,setLevel};
})();

function launch(preview=false){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if((!preview&&!preferences().splash)||reduced||document.hidden)return;
  const splash=document.createElement('dialog');
  splash.className='startup';
  splash.setAttribute('aria-label','Ритм');
  splash.innerHTML=`<button type="button" aria-label="Пропустить заставку">
    <span class="intro-art">
      <svg viewBox="0 0 260 260" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="intro-pink" x2=".85" y2="1"><stop stop-color="#ff154f"/><stop offset="1" stop-color="#ff6193"/></linearGradient>
          <linearGradient id="intro-green" x2=".4" y2="1"><stop stop-color="#c8ff41"/><stop offset="1" stop-color="#78e900"/></linearGradient>
          <linearGradient id="intro-blue" x2=".65" y2="1"><stop stop-color="#00bcf5"/><stop offset="1" stop-color="#53f4ff"/></linearGradient>
        </defs>
        <g stroke-linecap="round" stroke-width="16" transform="rotate(-90 130 130)">
          ${['pink','green','blue'].map((color,i)=>`<circle class="intro-ring" pathLength="100" cx="130" cy="130" r="${115-i*21}" stroke="url(#intro-${color})" style="--delay:${i*75}ms"/>`).join('')}
        </g>
        <g transform="translate(84 88) scale(2.3)" stroke="currentColor" stroke-width="7.2" stroke-linecap="round">
          ${['M5 26 12 10','M15 30 26 6','M29 26l6-14'].map((d,i)=>`<path class="intro-stroke" d="${d}" pathLength="1" style="--delay:${320+i*72}ms"/>`).join('')}
        </g>
      </svg>
    </span>
    <span class="intro-name">Ритм</span>
  </button>`;
  document.body.append(splash);
  let timeout;
  function skip(event){
    if(event){
      event.preventDefault();
      event.stopPropagation();
    }
    clearTimeout(timeout);
    document.removeEventListener('keydown',skip,true);
    if(splash.open)splash.close();
    splash.remove();
  }
  splash.addEventListener('click',skip);
  splash.addEventListener('cancel',skip);
  document.addEventListener('keydown',skip,true);
  splash.showModal();
  timeout=setTimeout(skip,1690);
}
function experience(){
  const settings=preferences();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  show('Звуки и заставка',`<div class="fx-block">
    <label class="fx-switch">${icon('sound')} Звуки достижений<input type="checkbox" role="switch" id="fx-sounds" ${settings.sounds?'checked':''}></label>
    <div class="fx-volume"><label for="fx-volume">Громкость</label><output id="fx-level">${settings.volume}%</output></div>
    <input type="range" id="fx-volume" min="0" max="100" step="1" value="${settings.volume}">
    <p class="hint">Послушать звуки</p>
    <div class="fx-try">${[['goal','Цель'],['ring','Кольцо'],['medal','Медаль'],['full','Финал']].map(([key,text])=>`<button data-cue="${key}">${icon('play',13)}${text}</button>`).join('')}</div>
    </div><div class="fx-block">
    <label class="fx-switch">${icon('bolt')} Заставка при запуске<input type="checkbox" role="switch" id="fx-splash" ${settings.splash?'checked':''}></label>
    <p class="hint">${reduce?'Системная настройка уменьшения движения отключает заставку.':'Нажмите в любом месте экрана, чтобы пропустить анимацию.'}</p>
    <button class="secondary wide" id="fx-replay" ${reduce?'disabled':''}>Посмотреть заставку</button>
    </div><button class="primary wide" data-do="close">Готово</button>`);
  const sounds=$('#fx-sounds'),volume=$('#fx-volume'),intro=$('#fx-splash');
  function update(){
    volume.disabled=!sounds.checked;
    $('#fx-level').textContent=volume.value+'%';
    for(const b of modal.querySelectorAll('[data-cue]'))b.disabled=!sounds.checked||!Number(volume.value);
  }
  function keep(){
    db.prefs={sounds:sounds.checked,volume:Number(volume.value),splash:intro.checked};
    save();update();audioFX.setLevel();
  }
  volume.oninput=update;
  sounds.onchange=volume.onchange=intro.onchange=keep;
  for(const b of modal.querySelectorAll('[data-cue]'))b.onclick=()=>audioFX.play(b.dataset.cue);
  $('#fx-replay').onclick=()=>launch(true);
  update();
}
