'use strict';
const $ = selector => document.querySelector(selector);
const main = $('#main'), modal = $('#modal');
const paths = {
  scan:'<path d="M3 8V5a2 2 0 0 1 2-2h3m8 0h3a2 2 0 0 1 2 2v3m0 8v3a2 2 0 0 1-2 2h-3m-8 0H5a2 2 0 0 1-2-2v-3M2 12h20M8 8h8m-8 8h5"/>',
  route:'<circle cx="5" cy="6" r="3"/><circle cx="19" cy="18" r="3"/><path d="M8 6h9a3 3 0 0 1 0 6H7a3 3 0 0 0 0 6h9"/>',
  person:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a8 6 0 0 1 16 0v1"/>',
  dawn:'<path d="M2 17h20M5 21h14M6 17a6 6 0 0 1 12 0M12 3v5m-3-3 3-3 3 3M4 9l1.5 1.5M20 9l-1.5 1.5"/>',
  anytime:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2"/>',
  arrange:'<path d="M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  bolt:'<path fill="currentColor" stroke-width="1.4" d="M14 2 4 14h7l-1 8 10-13h-7Z"/>',
  play:'<path fill="currentColor" d="M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1Z"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  home:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M7.5 3v4M16.5 3v4M3 10h18M8 14h.1M12 14h.1M16 14h.1M8 17.5h.1M12 17.5h.1"/>',
  chart:'<path stroke-width="3.3" d="M5 20v-7M12 20V4M19 20V9"/>',
  gear:'<path d="M10 2h4l.7 2.4 2 .98 2.5-.56 2 3.45-1.65 1.89v3.65l1.65 1.92-2 3.45-2.5-.56-2 .98L14 22h-4l-.7-2.4-2-.98-2.5.56-2-3.45 1.65-1.92v-3.65L2.8 8.27l2-3.45 2.5.56 2-.98Z"/><circle cx="12" cy="12" r="3.3"/>',
  plus:'<path d="M12 5v14M5 12h14" stroke-width="2.5"/>',
  x:'<path d="m6 6 12 12M18 6 6 18"/>',
  left:'<path d="m14.5 5-7 7 7 7"/>', right:'<path d="m9.5 5 7 7-7 7"/>',
  info:'<circle cx="12" cy="12" r="9.25"/><path d="M12 11v5m0-9v.25" stroke-width="2.3"/>',
  check:'<path d="m5 12 4.5 4.5L19 7" stroke-width="2.8"/>',
  more:'<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></g>',
  edit:'<path d="m4 16 12-12c2.5-2.5 6.5 1.5 4 4L8 20l-5 1zM14 6l4 4"/>',
  steps:'<g stroke="none" fill="currentColor" transform="rotate(24 12 12)"><path d="M5 15C1 7 5 2 8 5c2 2 1.5 6 1.2 9.5ZM5 16.5l4.4-.5c1 6-4.2 6-4.4.5Z"/><path d="M15 11C14 7 14 1 18 1c4 0 4.3 7 1.5 11ZM14.8 12.6l4.4 1c-.7 5.5-6.1 4.7-4.4-1Z"/></g>',
  water:'<path d="M12 2C10 6 4.8 10 4.8 14a7.2 7.2 0 0 0 14.4 0c0-4-5.2-8-7.2-12Z" fill="currentColor" stroke-width="1.3"/><path d="M8.5 14q0 2.4 2.5 3.3" stroke="#141d1e"/>',
  book:'<path d="M12 6q-4-3-10-1v14q5-2 10 1 5-3 10-1V5q-6-2-10 1v14"/>',
  dumbbell:'<g transform="rotate(-40 12 12)" stroke-width="2.7"><path d="M2 10v4m3-7v10m14-10v10m3-7v4M5 12h14"/></g>',
  moon:'<path fill="currentColor" stroke-width="1" d="M20.8 15.3A9.3 9.3 0 0 1 9 3.3a9.3 9.3 0 1 0 11.8 12Z"/><path d="M16 3v5m-2.5-2.5h5M21 9v2m-1-1h2"/>',
  leaf:'<path d="M4 17C1 4 13 8 21 3c0 10-2 20-15 15m-3 3 12-11"/>',
  heart:'<path d="M12 21 4 13C-3 6 7 0 12 7c5-7 15-1 8 6Z"/>',
  star:'<path d="m12 2 3 6.4 7 1-5 5 1 7-6-3.5-6 3.5 1-7-5-5 7-1Z"/>',
  sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  apple:'<path d="M12 8C1 2 1 16 7 21c2 1 3-1 5-1s3 2 5 1C23 16 23 2 12 8Zm0-2q1-4 5-4-1 4-5 4Z"/>',
  music:'<path d="M9 17V5l12-2v12M9 9l12-2"/><ellipse cx="6" cy="17.5" rx="3" ry="2.5"/><ellipse cx="18" cy="15.5" rx="3" ry="2.5"/>',
  flag:'<path d="M5 22V4c6-4 9 4 15 0v10c-6 4-9-4-15 0"/>',
};
const icons = {steps:'Шаги',water:'Вода',book:'Книга',dumbbell:'Спорт',moon:'Сон',leaf:'Лист',heart:'Сердце',star:'Звезда',sun:'Солнце',apple:'Яблоко',music:'Музыка',flag:'Флаг'};
function icon(key,size=22){
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`;
}
const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn = (act,key,label,cls='round',size=21) => `<button type="button" class="${cls}" data-do="${act}" title="${esc(label)}" aria-label="${esc(label)}">${icon(key,size)}</button>`;
const groups=['Движение','Здоровье','Для себя'];

const pad = n => String(n).padStart(2,'0');
const iso = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const date = s => new Date(s+'T12:00:00');
const add = (s,n) => {const d=date(s); d.setDate(d.getDate()+n); return iso(d)};
const between = (s,t) => Math.round((date(t)-date(s))/86400000);
const monday = s => add(s,-((date(s).getDay()+6)%7));
const format = (s,opts) => date(s).toLocaleDateString('ru-RU',opts);
const cap = s => s[0].toUpperCase()+s.slice(1);
const dayName = s => cap(format(s,{weekday:'long'}));
const pretty = s => format(s,{day:'numeric',month:'long'});
const num = n => n.toLocaleString('ru-RU',{maximumFractionDigits:3}).replace(/^(\d)(\d{3})(?=,|$)/,'$1 $2');
const pct = p => Math.round(100*p)+'%';
const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const key='ritm.diary.v1:'+new URL('./',location.href).pathname;
let today=iso(new Date()), selected=today, month=today.slice(0,7)+'-01', page='home';
let toastTimer, db, storageError=false;
function cleanDiary(){
  return {start:today,end:add(today,29),configured:false,goals:[],log:{}};
}
function readDiary(){
  try{
    const stored=JSON.parse(localStorage.getItem(key));
    if(stored?.demo===true)localStorage.removeItem(key);
    else if(stored){
      if(stored.configured===false&&!stored.goals.length)return {...stored,...cleanDiary()};
      return stored;
    }
  }catch{storageError=true}
  return cleanDiary();
}
db=readDiary();
function resetDiary(){
  try{localStorage.removeItem(key)}
  catch{show('Не удалось сбросить данные','<p>Нет доступа к хранилищу браузера.</p>');return}
  db=cleanDiary();
  storageError=false;
  selected=today;
  modal.close();
  navigate('home');
  toast('Дневник очищен');
}
function save(){
  try{localStorage.setItem(key,JSON.stringify(db));storageError=false}catch{storageError=true}
  render();
}
function toast(msg){
  clearTimeout(toastTimer);
  $('#toast').textContent=msg;
  $('#toast').classList.add('show');
  toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2700);
}
const inPeriod=s=>s>=db.start&&s<=db.end;
const enabled=s=>s<=today&&inPeriod(s);
const value=(g,s=selected)=>db.log[s]?.[g.id]??0;
const ratio=(g,s)=>Math.min(1,value(g,s)/(g.target||1));
const mean=values=>values.length?values.reduce((a,b)=>a+b,0)/values.length:0;
const progress=s=>groups.map((_,i)=>mean(agenda(s).filter(g=>g.cat===i).map(g=>ratio(g,s))));
const completed=s=>agenda(s).filter(g=>ratio(g,s)===1).length;
function record(g,n){
  if(!enabled(selected)||!planned(g,selected))return;
  if(g.weekly&&!value(g,selected)&&weekStatus(g,selected).met){toast('План недели уже выполнен');return}
  const previous=score;
  const from=ratio(g,selected);
  db.log[selected]??={};
  db.log[selected][g.id]=n;
  save();
  const to=ratio(g,selected);
  const list=agenda(selected);
  const finished=from<1&&to===1;
  const closed=finished&&list.every(item=>item.cat!==g.cat||ratio(item,selected)===1);
  const allDone=closed&&completed(selected)===list.length;
  const full=allDone&&groups.every((_,i)=>list.some(item=>item.cat===i));
  motion.mark(document.querySelector('.goal[data-goal="'+g.id+'"]'),from,to,{cat:g.cat,closed,allDone,full,total:list.length});
  if(finished)rewardNotice(previous,allDone,closed,full);
  else if(g.target)toast('Запись сохранена');
}
function rings(s,mini=false){
  const p=progress(s);
  const tracks=['#531329','#304516','#0b4150'];
  const starts=['#fc1449','#81e800','#00c2ec'];
  const ends=['#ff4989','#c6ff35','#50f4f9'];
  // Use a masked conic gradient and circular caps, so even a full turn has a visible tip.
  return `<div class="rings ${mini?'mini':''}" role="img" aria-label="${groups.map((g,i)=>g+' '+pct(p[i])).join(', ')}">${p.map((x,i)=>{
    const inset=i*13, r=44-inset;
    const arrow=['M-5 0H5M0 -5l5 5-5 5','M-5 -5l5 5-5 5M1 -5l5 5-5 5','M0 5V-5M-5 0l5-5 5 5'][i];
    return `<div class="track" style="--inset:${inset}%;--thick:${1200/(50-inset)}%;--bg:${tracks[i]};--a:${starts[i]};--b:${ends[i]};--turn:${x}turn"></div>
      ${x||!mini?`<i class="cap start" style="top:${inset}%;background:${starts[i]}"></i>`:''}
      ${x||!mini?`<i class="cap tip" style="visibility:${x?'visible':'hidden'};top:${inset}%;transform-origin:50% ${(r+6)*100/12}%;transform:rotate(${x}turn);background:${ends[i]}"></i>`:''}
      ${mini?'':`<svg class="pointer" style="top:${inset}%" viewBox="-10 -10 20 20"><path d="${arrow}" fill="none" stroke="black" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`}`
  }).join('')}</div>`;
}
function render(){
  const old=motion.snapshot();
  applyScore();
  $('#bar').innerHTML=`<div class="brand"><button data-do="today" class="logo" aria-label="Ритм, сегодня"><svg width="38" height="36" viewBox="0 0 40 36" aria-hidden="true"><path d="M5 26 12 10M15 30 26 6M29 26l6-14" stroke="currentColor" stroke-width="7.2" stroke-linecap="round"/></svg>Ритм</button>${levelButton()}</div>
  <nav aria-label="Разделы">${[['home','Обзор'],['calendar','Календарь'],['chart','Статистика']].map(([id,title])=>`<button data-do="tab:${id}" ${page===id?'aria-current="page"':''}>${icon(id,19)}${title}</button>`).join('')}</nav>
  <div class="actions"><button class="round profile-link" data-do="profile" aria-label="Мой профиль">${avatar()}</button>${btn('settings','gear','Настройки','round',23)}<button class="primary add" data-do="new" aria-label="Новая цель">${icon('plus',20)}<span>Новая цель</span></button></div>`;
  main.innerHTML=(storageError?'<p class="warning">Хранилище недоступно. Изменения могут пропасть после закрытия приложения.</p>':'')+
    (page==='home'?overview():page==='calendar'?calendar():stats());
  motion.change(old);
}
function overview(){
  const week=monday(selected),due=agenda(selected);
  const title=selected===today?'Сегодня':selected===add(today,-1)?'Вчера':selected===add(today,1)?'Завтра':dayName(selected);
  const active=enabled(selected);
  const p=progress(selected);
  return `<section class="head">
    <div><h1>${title}</h1><div class="sub">${title===dayName(selected)?'':dayName(selected)+', '}${pretty(selected)}${today.slice(0,4)!==selected.slice(0,4)?' '+selected.slice(0,4):''}${selected===today?'':'<button class="link" data-do="today">Сегодня</button>'}</div></div>
    <div class="week">${btn('week:-7','left','Предыдущая неделя','plain',18)}
    ${days.map((d,i)=>{const s=add(week,i);return `<button class="day ${s===selected?'chosen':''} ${s===today?'now':''}" data-do="day:${s}" aria-label="${pretty(s)}" aria-pressed="${s===selected}"><span>${d}</span><b>${date(s).getDate()}</b></button>`}).join('')}
    ${btn('week:7','right','Следующая неделя','plain',18)}</div>
  </section>
  <div class="dashboard">
    <div class="day-summary">
    <section class="panel activity">
      <div class="sectionTitle"><h2>Прогресс дня</h2>${btn('info','info','Как работают кольца','plain',23)}</div>
      <div class="visual">${rings(selected)}<div class="legend">${groups.map((g,i)=>`<div class="cat${i}"><span>${g}</span><strong>${pct(p[i])}</strong></div>`).join('')}</div></div>
    </section>
    ${movementCards(selected)}
    </div>
    <section class="goals ${db.goals.length?'':'vacant'}">
      <div class="sectionTitle"><h2>Мои цели${due.length?` <small>${completed(selected)} из ${due.length}</small>`:''}</h2>${db.goals.length?`<div class="actions">${btn('routine','arrange','Распорядок дня','round dots',18)}${btn('manage','more','Управление целями','round dots')}</div>`:''}</div>
      ${!db.goals.length?'':!inPeriod(selected)?'<button class="notice" data-do="period">Дата вне периода. Изменить даты →</button>':!active?'<div class="notice">Отметки откроются в этот день</div>':''}
      ${db.goals.length?agendaView(active):empty()}
    </section>
  </div>${periodBar()}`;
}
function movementCards(day){
  const values=db.movement?.[day]||{};
  const future=day>today;
  function card(field,label,symbol){
    const n=values[field],empty=n===undefined;
    const text=empty?'—':num(n);
    const unit=field==='km'?'<small>км</small>':'';
    return `<button class="panel movement-card ${field}" data-do="movement:${field}" ${future?'disabled':''}>
      <span class="movement-label">${icon(symbol,19)}${label}${future?'':icon(empty?'plus':'edit',15)}</span>
      <strong class="${text.length>8?'compact':''}">${text}${unit}</strong>
    </button>`;
  }
  return `<div class="movement-cards">${card('steps','Шаги','steps')}${card('km','Дистанция','route')}</div>`;
}
function editMovement(field){
  const day=selected;
  if(day>today)return;
  const old=db.movement?.[day]||{};
  show('Активность за день',`<form id="movement-form">
    <p>${format(day,{day:'numeric',month:'long',year:'numeric'})}</p>
    <button class="secondary wide scan-button" type="button">${icon('scan',21)}<span>Считать со скриншота</span></button>
    <input type="file" id="scan-file" accept="image/*" hidden>
    <div class="scan-status" role="status" aria-live="polite"></div>
    <label>${icon('steps',19)} Шаги<input name="steps" inputmode="numeric" autocomplete="off" placeholder="0" value="${old.steps??''}"></label>
    <label>${icon('route',19)} Дистанция, км<input name="km" inputmode="decimal" autocomplete="off" placeholder="0,0" value="${String(old.km??'').replace('.',',')}"></label>
    ${Object.keys(old).length?'<p class="hint">Чтобы удалить значение, оставь поле пустым.</p>':''}
    <div role="alert" class="movement-error"></div>
    ${submit('Сохранить')}
  </form>`);
  const form=$('#movement-form'),inputs=form.elements;
  const error=form.querySelector('[role=alert]');
  if(typeof setupMovementScan==='function')setupMovementScan(form);
  else form.querySelector('.scan-button').hidden=true;
  form.oninput=()=>{error.textContent=''};
  form.onsubmit=e=>{
    e.preventDefault();
    if(form.getAttribute('aria-busy')==='true')return;
    const row={};
    for(const key of ['steps','km']){
      const raw=inputs[key].value.trim();
      if(!raw)continue;
      const grouped=/^\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:[.,]\d{1,3})?$/;
      const text=grouped.test(raw)?raw.replace(/\s/g,''):raw;
      const n=Number(text.replace(',','.'));
      if(!validNumber(n)||!(key==='steps'?/^\d+$/:/^\d+(?:[.,]\d{1,3})?$/).test(text)){
        error.textContent=key==='steps'?'Укажи целое число шагов от 0 до 999 999 999.':'Введи километры от 0 до 999 999 999, до трёх знаков после запятой.';
        inputs[key].focus();
        return;
      }
      row[key]=n;
    }
    const movement={...db.movement};
    if(Object.keys(row).length)movement[day]=row;
    else delete movement[day];
    db.movement=movement;
    modal.close();
    save();
    if(!storageError)toast('Данные сохранены');
  };
  inputs[field].focus();
  inputs[field].select();
}
function goalIcon(g){return `<span class="pict cat${g.cat}">${icon(g.icon,26)}</span>`}
function goalRow(g,i,active){
  const v=value(g), r=ratio(g,selected), done=r===1;
  const w=g.weekly&&inPeriod(selected)?weekStatus(g,selected):null;
  const met=w?.met&&!v;
  if(met)active=false;
  const click=g.target?'count:':'toggle:';
  const action=done?'Снять отметку':g.target?'Записать результат':'Отметить';
  return `<div class="goal cat${g.cat} ${done?'done':''}" data-goal="${g.id}">
    <button class="details" data-do="${active?click:'edit:'}${i}">${goalIcon(g)}
      <span class="goaltext"><b>${esc(g.name)}</b>
      ${met?'':g.target?`<span class="value"><em>${num(v)}</em> / ${num(g.target)} ${esc(g.unit)}</span><span class="meter"><i style="width:${r*100}%"></i></span>`:w?'':`<span class="value">${done?'Выполнено':groups[g.cat]}</span>`}${w?flexibleInfo(g,w):''}</span>
    </button>
    <button class="mark" aria-label="${esc((g.target?'Записать результат':action)+' · '+g.name)}" data-do="${click}${i}" ${active?'':'disabled'}><span class="${g.target?'numeric':''}">${met?icon('star',17):done?icon('check',21):g.target?icon('plus',20):''}</span></button>
  </div>`;
}
function empty(){
  return `<div class="empty">
    <div class="art" aria-hidden="true">
      <i class="cat0">${icon('dumbbell',36)}</i><i class="cat2">${icon('book',34)}</i><i class="cat1">${icon('flag',42)}</i>
      <span></span><span></span><span></span>
    </div>
    <h3>Добавьте первую цель</h3>
    <p>Ставьте галочку за выполнение или вводите результат в цифрах.</p>
    <button class="primary" data-do="new">${icon('plus',20)}Создать цель</button>
  </div>`;
}
function range(){
  if(db.configured===false)return 'Период не выбран';
  const year=db.start.slice(0,4)!==db.end.slice(0,4)||db.end.slice(0,4)!==today.slice(0,4);
  return [db.start,db.end].map(s=>pretty(s)+(year?' '+s.slice(0,4):'')).join(' — ');
}
function periodBar(){
  if(db.configured===false)return `<button class="period panel setup" data-do="period"><span class="calIcon">${icon('calendar',24)}</span><span class="range"><b>Мой период</b><span>Выберите даты начала и окончания</span></span><b>Выбрать даты</b>${icon('right',18)}</button>`;
  const len=between(db.start,db.end)+1, n=clamp(between(db.start,today)+1,0,len);
  const status=today<db.start?'Ещё не начался':today>db.end?'Завершён':`День ${n} из ${len}`;
  return `<button class="period panel" data-do="period"><span class="calIcon">${icon('calendar',24)}</span><span class="range"><b>Мой период</b><span>${range()}</span></span>
    <span class="meter" style="--n:${len<=60?len:1}"><i style="width:${n/len*100}%"></i></span><b>${status}</b>${icon('right',18)}</button>`;
}
function calendar(){
  const start=monday(month), next=add(month,32).slice(0,7)+'-01';
  const count=Math.ceil(between(start,next)/7)*7;
  return `<section class="head"><h1>Календарь</h1><button class="link" data-do="monthToday">К текущему месяцу</button></section>
    <section class="panel calendar"><div class="sectionTitle"><h2>${cap(format(month,{month:'long',year:'numeric'}).replace(' г.',''))}</h2><div class="actions">${btn('month:-1','left','Предыдущий месяц')}${btn('month:1','right','Следующий месяц')}</div></div>
    <div class="grid">${days.map(d=>`<span>${d}</span>`).join('')}${Array.from({length:count},(_,i)=>{
      const s=add(start,i);
      return s<month||s>=next?'<div></div>':`<button data-do="day:${s}" aria-label="${pretty(s)}" class="${s===today?'now':''} ${inPeriod(s)||db.configured===false?'':'outside'}"><b>${date(s).getDate()}</b>${rings(s,true)}</button>`
    }).join('')}</div></section>${periodBar()}`;
}
function show(title,body){
  modal.classList.toggle('story-modal',title==='Итоги недели');
  modal.innerHTML=`<div class="sectionTitle"><h2 id="dialogTitle">${title}</h2>${btn('close','x','Закрыть','round dots')}</div>${body}`;
  const replace=modal.open;
  if(!replace)modal.showModal();
  motion.dialog(modal,replace);
  modal.scrollTop=0;
  document.body.classList.add('locked');
}
modal.addEventListener('close',()=>document.body.classList.remove('locked'));
modal.addEventListener('click',e=>{
  const rect=modal.getBoundingClientRect();
  if(e.target===modal&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))modal.close();
});
function settings(){
  show('Настройки',`<div class="menu">
    <button data-do="profile">${avatar()}<span>Мой профиль${db.profile?.name?`<small>${esc(db.profile.name)}</small>`:''}</span>${icon('right',17)}</button>
    <button data-do="routine">${icon('arrange')}<span>Распорядок дня</span>${icon('right',17)}</button>
    <button data-do="experience">${icon('sound')}<span>Звуки и заставка</span>${icon('right',17)}</button>
    <button data-do="period">${icon('calendar')}<span>Период<small>${range()}</small></span>${icon('right',17)}</button>
    <button data-do="rewards">${icon('star')}<span>Достижения и уровни</span>${icon('right',17)}</button>
    <button data-do="manage">${icon('flag')}<span>Управление целями</span>${icon('right',17)}</button>
    <button data-do="install">${icon('home')}<span>Добавить на iPhone</span>${icon('right',17)}</button>
    </div><h3>Мои данные</h3><p>Дневник хранится только в этом браузере на устройстве. Перед очисткой данных или переносом на другой телефон сохраните копию.</p>
    <div class="menu"><button data-do="export">Скачать копию</button><button data-do="import">Загрузить копию</button><button class="reset" data-do="reset">Сбросить дневник</button></div>
    <input type="file" id="file" hidden accept=".json,application/json">`);
  $('#file').onchange=loadBackup;
}
function exportData(){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));
  a.download='ritm-'+today+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
const validDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&s>='1900-01-01'&&s<='2200-12-31'&&iso(date(s))===s;
const validNumber=n=>Number.isFinite(n)&&n>=0&&n<=999999999;
function validate(data){
  if(!data||!validDate(data.start)||!validDate(data.end)||data.start>data.end||!Array.isArray(data.goals)||!data.log||typeof data.log!=='object'||Array.isArray(data.log))return false;
  if('accent' in data&&(!Number.isInteger(data.accent)||!accents[data.accent]))return false;
  if('profile' in data&&!validProfile(data.profile))return false;
  if('movement' in data){
    const rows=data.movement;
    if(!rows||typeof rows!=='object'||Array.isArray(rows))return false;
    for(const [day,row] of Object.entries(rows)){
      if(!validDate(day)||!row||typeof row!=='object'||Array.isArray(row))return false;
      for(const [key,n] of Object.entries(row)){
        if(!validNumber(n)||!(key==='steps'?Number.isInteger(n):key==='km'&&Number(n.toFixed(3))===n))return false;
      }
    }
  }
  if('prefs'in data&&(!data.prefs||typeof data.prefs.sounds!=='boolean'||typeof data.prefs.splash!=='boolean'||!Number.isFinite(data.prefs.volume)||data.prefs.volume<0||data.prefs.volume>100))return false;
  const ids=new Set();
  for(const g of data.goals){
    if(!g||!Object.hasOwn(icons,g.icon)||typeof g.icon!=='string'||typeof g.name!=='string'||!g.name.trim()||g.name.length>60||![0,1,2].includes(g.cat)||!Number.isSafeInteger(g.id)||g.id<0||ids.has(g.id))return false;
    if('target'in g&&(!validNumber(g.target)||!g.target||typeof g.unit!=='string'||g.unit.length>20))return false;
    if('weekdays' in g&&(!Array.isArray(g.weekdays)||!g.weekdays.length||new Set(g.weekdays).size!==g.weekdays.length||!g.weekdays.every(n=>everyDay.includes(n))))return false;
    if('portions' in g&&(!Array.isArray(g.portions)||g.portions.length!==3||!g.portions.every(n=>validNumber(n)&&n>0)))return false;
    if('weekly'in g&&(!Number.isInteger(g.weekly)||g.weekly<1||g.weekly>7))return false;
    if('slot'in g&&(!Number.isInteger(g.slot)||g.slot<0||g.slot>3))return false;
    ids.add(g.id);
  }
  return Object.entries(data.log).every(([s,row])=>validDate(s)&&row&&typeof row==='object'&&Object.entries(row).every(([id,n])=>/^\d+$/.test(id)&&(n===null||validNumber(n))));
}
async function loadBackup(e){
  const file=e.target.files[0];
  if(!file)return;
  try{
    const data=JSON.parse(await file.text());
    if(!validate(data))throw Error();
    delete data.demo;
    if(data.goals.length)data.configured=true;
    show('Заменить дневник?',`<p>Цели и отметки заменятся данными из файла. Количество целей в копии — ${data.goals.length}.${data.movement?' Шаги и дистанция тоже заменятся.':''}${data.profile?' Профиль тоже заменится.':' Ваш профиль сохранится.'}</p><button id="restore" class="primary wide">Загрузить</button><button class="secondary wide" data-do="settings">Отмена</button>`);
    if(!data.movement&&db.movement)data.movement=db.movement;
    if(!data.profile&&db.profile)data.profile=db.profile;
    $('#restore').onclick=()=>{db=data;selected=today;page='home';modal.close();save();toast('Копия загружена')};
  }catch{show('Не удалось загрузить',`<p>Выберите файл JSON, сохранённый в настройках «Ритма».</p><button class="secondary wide" data-do="settings">В настройки</button>`)}
}
function manage(){
  show('Мои цели',`<div class="menu">${db.goals.map((g,i)=>`<button data-do="edit:${i}">${goalIcon(g)}<span>${esc(g.name)}<small>${groups[g.cat]}${g.target?' · '+num(g.target)+' '+esc(g.unit):''} · ${planLabel(g)} · ${slots[slotOf(g)].label}</small></span>${icon('edit',18)}</button>`).join('')}</div>
    <button class="primary wide" data-do="new">${icon('plus',19)}Новая цель</button>`);
}
const submit=title=>`<button type="submit" class="primary wide">${title}</button>`;
function dateText(s){return s.split('-').reverse().join('.')}
function dates(start,end){
  return `<div class="date-fields">${['start','end'].map((name,i)=>{
    const value=i?end:start;
    return `<input hidden type="hidden" name="${name}" value="${value}">
      <button type="button" class="date-field" aria-haspopup="dialog" data-field="${name}">
        <small>${i?'Конец':'Начало'}</small><span>${dateText(value)}</span>${icon('calendar',19)}
      </button>`;
  }).join('')}</div>`;
}
function checkDates(f){
  const {start,end}=f.elements;
  if(validDate(start.value)&&validDate(end.value)&&start.value<=end.value)return true;
  f.querySelector('[data-field="start"]').click();
  return false;
}
function setPeriod(form){
  db.start=form.elements.start.value;
  db.end=form.elements.end.value;
  db.configured=true;
  if(!inPeriod(selected))selected=today<db.start?db.start:today>db.end?db.end:today;
  month=selected.slice(0,7)+'-01';
}
function period(){
  show('Мой период',`<form id="periodForm">
    <p>Период действует для всех целей, включая первый и последний день. Записи за пределами периода сохранятся.</p>
    ${dates(db.start,db.end)}
    ${submit('Сохранить')}</form>`);
  $('#periodForm').onsubmit=e=>{
    e.preventDefault();
    if(!checkDates(e.target))return;
    setPeriod(e.target);
    save();
    modal.close();
    toast('Период сохранён');
  };
}
function decimal(input,positive=false){
  const n=Number(input.value.trim().replace(',','.'));
  input.setCustomValidity(!validNumber(n)||(positive&&n<=0)||!/^\d+([.,]\d{1,3})?$/.test(input.value.trim())?'Введите число '+(positive?'больше нуля ':'от нуля ')+'до 999 999 999, до трёх знаков после запятой':'');
  input.oninput=()=>input.setCustomValidity('');
  return input.reportValidity()?n:null;
}
function editor(i){
  const edit=i>=0, g=edit?db.goals[i]:{name:'',cat:0,icon:'steps'};
  const first=!edit&&!db.goals.length;
  show(edit?'Изменить цель':'Новая цель',`<form id="goalForm">
    ${first?dates(db.start,db.end):''}
    <label>Название<input name="title" maxlength="60" required pattern=".*\\S.*" placeholder="Например, прогулка" value="${esc(g.name)}" autocomplete="off"></label>
    <fieldset><legend>Кольцо</legend><div class="choices groups">${groups.map((x,j)=>`<label class="cat${j}"><input type="radio" name="category" value="${j}" ${j===g.cat?'checked':''}><span>${x}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>Значок</legend><div class="choices symbols cat${g.cat}">${Object.entries(icons).map(([id,title])=>`<label title="${title}"><input type="radio" name="symbol" aria-label="${title}" value="${id}" ${id===g.icon?'checked':''}><span>${icon(id)}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>Как отмечать</legend><div class="choices"><label><input type="radio" name="kind" value="check" ${!g.target?'checked':''}><span>Галочка</span></label><label><input type="radio" name="kind" value="count" ${g.target?'checked':''}><span>Количество</span></label></div></fieldset>
    <fieldset id="metrics" ${g.target?'':'hidden disabled'}><div class="pair"><label>Цель за день<input required name="amount" inputmode="decimal" placeholder="30" value="${g.target??''}"></label><label>Единица<input name="unit" maxlength="20" placeholder="мин, шагов, км" value="${esc(g.unit??'')}"></label></div>${quickEditor()}</fieldset>
    ${scheduleEditor(g)}
    ${edit?'<p>Изменения действуют на весь период. При смене типа цели останутся только отметки о выполнении.</p>':''}
    ${submit(edit?'Сохранить':'Создать цель')}
    ${edit?'<button type="button" class="danger wide" data-do="delete:'+i+'">Удалить цель</button>':''}
  </form>`);
  const form=$('#goalForm'), f=form.elements;
  const storeFields=setupGoalFields(form,g);
  form.onchange=()=>{
    $('#metrics').hidden=$('#metrics').disabled=f.kind.value==='check';
    $('.symbols').className='choices symbols cat'+f.category.value;
  };
  form.onsubmit=e=>{
    e.preventDefault();
    if(first&&!checkDates(form))return;
    const goal={name:f.title.value.trim(),icon:f.symbol.value,cat:Number(f.category.value)};
    if(f.kind.value==='count'){
      goal.target=decimal(f.amount,true);
      if(!goal.target)return;
      goal.unit=f.unit.value.trim();
    }
    if(!storeFields(goal))return;
    if(first)setPeriod(form);
    if(edit){
      goal.id=g.id;
      if(!!goal.target!==!!g.target){
        for(const s of Object.keys(db.log))db.log[s][g.id]=ratio(g,s)===1?(goal.target||1):0;
      }
      db.goals[i]=goal;
    }else{
      goal.id=db.goals.reduce((id,item)=>Math.max(id,item.id+1),0);
      db.goals.push(goal);page='home';
    }
    modal.close();save();toast(edit?'Цель обновлена':'Цель добавлена');
    if(!edit){
      const row=document.querySelector('.goal[data-goal="'+goal.id+'"]');
      if(!row)toast('Цель добавлена · '+planLabel(goal));
      row?.scrollIntoView({block:'nearest'});
      motion.rise(row);
    }
  };
}
function navigate(next){
  if(next==='chart'&&page!=='chart')reportWeek=null;
  page=next;
  if(page==='calendar')month=selected.slice(0,7)+'-01';
  render();window.scrollTo(0,0);
}
document.addEventListener('click',event=>{
  const el=event.target.closest('button[data-do]');
  if(!el||el.disabled)return;
  const [action,arg]=el.dataset.do.split(':'), i=Number(arg),g=db.goals[i];
  switch(action){
    case 'close':modal.close();break;
    case 'tab':navigate(arg);break;
    case 'today':selected=today;navigate('home');break;
    case 'day':selected=arg;navigate('home');break;
    case 'week':selected=add(selected,i);render();break;
    case 'month':month=add(month,i<0?-1:32).slice(0,7)+'-01';render();break;
    case 'monthToday':month=today.slice(0,7)+'-01';render();break;
    case 'routine':routine();break;
    case 'experience':experience();break;
    case 'settings':settings();break;
    case 'movement':editMovement(arg);break;
    case 'profile':showProfile();break;
    case 'profileEdit':editProfile();break;
    case 'rewards':rewards();break;
    case 'medal':viewMedal(i);break;
    case 'accent':{
      if(accents[i].level<=score.level){
        const top=modal.scrollTop;
        db.accent=i;save();rewards();modal.scrollTop=top;
      }
      break;
    }
    case 'report':
      reportWeek=add(reportWeek,i);render();break;
    case 'recap':recap(arg===undefined?0:i);break;
    case 'reset':
      show('Сбросить дневник?',`<p>Профиль, цели, отметки, шаги и дистанция в этом браузере будут удалены. Вернуть их можно только из заранее сохранённой копии.</p><button class="danger wide" data-do="erase">Удалить все данные</button><button class="secondary wide" data-do="settings">Отмена</button>`);break;
    case 'erase':resetDiary();break;
    case 'period':period();break;
    case 'export':exportData();break;
    case 'import':$('#file').click();break;
    case 'new':editor(-1);break;
    case 'edit':editor(i);break;
    case 'manage':manage();break;
    case 'count':count(i);break;
    case 'toggle':{
      const done=value(g)>0;
      record(g,done?0:1);
      break;
    }
    case 'delete':
      show('Удалить цель?',`<p>Цель «${esc(g.name)}» и все её отметки будут удалены из дневника.</p><button class="danger wide" data-do="remove:${i}">Удалить</button><button class="secondary wide" data-do="edit:${i}">Отмена</button>`);break;
    case 'remove':
      for(const row of Object.values(db.log))delete row[g.id];
      db.goals.splice(i,1);modal.close();save();toast('Цель удалена');break;
    case 'info':
      show('Кольца прогресса',`<p>В кольцах учитываются цели по расписанию. Гибкая цель попадает в кольцо только в дни, когда вы вносите результат.</p>
      ${groups.map((name,j)=>`<div class="explain cat${j}"><b>${name}</b><p>${agenda(selected).filter(goal=>goal.cat===j).map(goal=>esc(goal.name)).join(' · ')||'Нет целей'}</p></div>`).join('')}
      <p>Кольцо показывает средний процент выполнения целей в группе. Галочка даёт 100% для одной цели. Для количества учитывается доля от плана, максимум 100%.</p>
      <button class="secondary wide" data-do="manage">Управление целями</button>`);break;
    case 'install':
      show('Добавить на iPhone','<ol><li>Откройте опубликованный сайт в Safari.</li><li>Нажмите «Поделиться» в меню страницы.</li><li>Выберите «На экран Домой» и при наличии включите «Открыть как веб-приложение».</li><li>Нажмите «Добавить» и запустите «Ритм» с экрана «Домой».</li></ol><p>Данные приложения и браузера могут храниться отдельно. Для переноса используйте копию из настроек.</p>');break;
  }
});
let swipe;
main.addEventListener('touchstart',e=>{
  swipe=e.touches.length===1&&e.target.closest('.week')?e.touches[0]:null;
},{passive:true});
main.addEventListener('touchend',e=>{
  if(!swipe)return;
  const dx=e.changedTouches[0].clientX-swipe.clientX, dy=e.changedTouches[0].clientY-swipe.clientY;
  swipe=null;
  if(Math.abs(dx)>50&&Math.abs(dx)>2*Math.abs(dy)){
    selected=add(selected,dx<0?7:-7);
    render();
  }
},{passive:true});
function rollover(){
  const now=iso(new Date());
  if(now!==today&&!modal.open){
    if(selected===today)selected=now;
    today=now;
    if(db.configured===false)db={...db,...cleanDiary()};
    render();
  }
}
window.addEventListener('focus',rollover);
setInterval(rollover,60000);
window.addEventListener('storage',e=>{
  if(e.key===key){
    db=readDiary();
    if(!e.newValue){selected=today;page='home'}
    modal.close();render();
  }
});
render();
launch();
if('serviceWorker'in navigator&&location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js').catch(()=>console.warn('Офлайн-режим недоступен'));
}
