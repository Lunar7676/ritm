'use strict';
// Weekdays use the same Monday-first order as the calendar.
const everyDay=[0,1,2,3,4,5,6];
const weekdays=g=>g.weekdays||everyDay;
const dayIndex=s=>(date(s).getDay()+6)%7;
const planned=(g,s)=>!!g.weekly||weekdays(g).includes(dayIndex(s));
const agenda=s=>db.goals.filter(g=>g.weekly?value(g,s)>0:planned(g,s));
function scheduleLabel(list){
  if(list.length===7)return 'Каждый день';
  if(list.join('')==='01234')return 'По будням';
  if(list.join('')==='56')return 'По выходным';
  return list.map(i=>days[i]).join(', ');
}
function scheduleEditor(g){
  return `<fieldset class="schedule">
    <legend>Расписание</legend>
    <div class="choices schedule-mode">
      <label><input type="radio" name="mode" value="fixed" ${g.weekly?'':'checked'}><span>По дням</span></label>
      <label><input type="radio" name="mode" value="flex" ${g.weekly?'checked':''}><span>Гибкая цель</span></label>
    </div>
    <div id="fixed-days" ${g.weekly?'hidden':''}>
    <div class="dow">${days.map((d,i)=>`<label><input type="checkbox" name="dow" value="${i}" ${weekdays(g).includes(i)?'checked':''}><span>${d}</span></label>`).join('')}</div>
    <div class="presets">${[['0123456','Все дни'],['01234','Будни'],['56','Выходные']].map(([ids,text])=>`<button type="button" data-days="${ids}">${text}</button>`).join('')}</div>
    <p class="week-error" hidden role="alert">Выберите хотя бы один день.</p>
    </div>
    <div id="flex-days" ${g.weekly?'':'hidden'}>
      <div class="weekly-options">${days.map((_,i)=>`<label><input type="radio" name="weekly" aria-label="${i+1} в неделю" value="${i+1}" ${(g.weekly||3)===i+1?'checked':''}><span>${i+1}</span></label>`).join('')}</div>
      <p class="hint" id="frequency" aria-live="polite"></p>
    </div>
  </fieldset>
  <fieldset><legend>Время дня</legend>${slotChoices(slotOf(g))}</fieldset>`;
}
function daysOff(){
  return `<div class="empty rest"><span>${icon('moon',32)}</span><h3>Свободный день</h3><p>На этот день целей нет. Изменить расписание можно в списке целей.</p><button class="secondary" data-do="manage">Все цели</button></div>`;
}
function inferredUnit(name,symbol,target){
  const text=name.trim().toLowerCase();
  if(symbol==='water'||/вод[ауые]/.test(text))return target>=100?'мл':'л';
  if(/шаг/.test(text))return 'шагов';
  if(symbol==='book'||/чтени|читать/.test(text))return 'мин';
  return '';
}
function portionDefaults(g){
  const u=g.unit.toLowerCase().replace(/[.\s]/g,'');
  if(/^(л|l|литр[аы]?|литров)$/.test(u))return [.1,.25,.5];
  if(/^(мл|ml|миллилитр.*)$/.test(u))return [100,250,500];
  if(/^(мин.*|min)$/.test(u))return [5,10,15];
  if(/^(ч|час.*|h)$/.test(u))return [.25,.5,1];
  if(/^(шаг.*|steps)$/.test(u))return [100,500,1000];
  if(/^(км|km)$/.test(u))return [.5,1,2];
  if(g.target>=1000)return [100,500,1000];
  if(g.target>=100)return [10,25,50];
  return g.target<=5?[.5,1,2]:[1,5,10];
}
function portionText(g,k){
  if(/^(л\.?|l|литр[аы]?|литров)$/i.test(g.unit)&&k<1)return '+'+num(Math.round(k*1000000)/1000)+' мл';
  return '+'+num(k)+(g.unit?' '+esc(g.unit):'');
}
function quickEditor(){
  return `<details class="steps-editor">
    <summary>Быстрые кнопки <span id="portions-label"></span></summary>
    <div class="portions">${[1,2,3].map(i=>`<input name="portion" aria-label="Прибавка ${i}" inputmode="decimal" autocomplete="off">`).join('')}</div>
    <button type="button" class="link" id="auto-portion">Подобрать автоматически</button>
  </details>`;
}
const parseAmount=s=>Number(s.trim().replace(',','.'));
function setupGoalFields(form,g){
  const f=form.elements;
  const boxes=[...form.querySelectorAll('[name=dow]')];
  const chosen=()=>boxes.filter(b=>b.checked).map(b=>Number(b.value));
  const refresh=()=>{
    $('.week-error').hidden=chosen().length!==0;
    for(const b of form.querySelectorAll('[data-days]'))b.setAttribute('aria-pressed',b.dataset.days===chosen().join(''));
  };
  for(const b of form.querySelectorAll('[data-days]'))b.onclick=()=>{
    boxes.forEach(box=>box.checked=b.dataset.days.includes(box.value));refresh();
  };
  boxes.forEach(b=>b.onchange=refresh);
  refresh();
  function renderMode(){
    const flexible=f.mode.value==='flex';
    $('#fixed-days').hidden=flexible;
    $('#flex-days').hidden=!flexible;
    $('#frequency').textContent=planLabel({weekly:Number(f.weekly.value)})+' в любые дни. Один зачёт в день, с понедельника по воскресенье.';
  }
  form.addEventListener('change',renderMode);
  renderMode();
  let custom=!!g.portions;
  let autoUnit=!g.unit;
  const fields=Array.from(f.portion);
  fields.forEach((el,i)=>{
    if(custom)el.value=g.portions[i];
    el.addEventListener('input',()=>{custom=true});
  });
  function update(){
    const target=parseAmount(f.amount.value);
    if(autoUnit)f.unit.value=inferredUnit(f.title.value,f.symbol.value,target);
    const unit=f.unit.value.trim();
    const values=portionDefaults({target,unit});
    if(!custom)fields.forEach((el,i)=>{el.value=values[i];el.setCustomValidity('')});
    $('#portions-label').textContent=unit?'в '+unit:'';
  }
  form.addEventListener('input',e=>{
    if(e.target===f.unit)autoUnit=false;
    if([f.title,f.amount,f.unit].includes(e.target)||e.target.name==='symbol')update();
  });
  $('#auto-portion').onclick=()=>{custom=false;update()};
  update();
  return goal=>{
    goal.slot=Number(f.slot.value);
    if(f.mode.value==='flex')goal.weekly=Number(f.weekly.value);
    else{
      goal.weekdays=chosen();
      if(!goal.weekdays.length){$('.week-error').hidden=false;boxes[0].focus();return false}
    }
    if(goal.target&&custom){
      goal.portions=[];
      for(const el of fields){
        if(!/^\d+([.,]\d{1,3})?$/.test(el.value.trim())||!(parseAmount(el.value)>0&&parseAmount(el.value)<=999999999))$('.steps-editor').open=true;
        const amount=decimal(el,true);
        if(!amount)return false;
        goal.portions.push(amount);
      }
    }
    return true;
  };
}
function count(i){
  const g=db.goals[i];
  if(!g||!enabled(selected)||!planned(g,selected))return;
  const n=value(g);
  const steps=g.portions||portionDefaults(g);
  show(esc(g.name),`<form id="countForm" class="cat${g.cat}">
    <div class="counter-head">${goalIcon(g)}<div><b>${pretty(selected)}</b><small>Цель за день · ${num(g.target)} ${esc(g.unit)}</small></div><strong id="counter-percent"></strong></div>
    <span class="meter"><i></i></span>
    <label>Всего за день<input name="amount" inputmode="decimal" required autocomplete="off" value="${n}"></label>
    <div class="quick">${steps.map(k=>`<button type="button" data-n="${k}">${portionText(g,k)}</button>`).join('')}</div>
    <div class="count-actions"><button type="button" id="undo">Отменить прибавку</button><button type="button" id="zero">Сбросить</button></div>
    ${submit('Сохранить')}<button type="button" class="secondary wide" data-do="edit:${i}">Изменить цель</button>
  </form>`);
  const input=$('#countForm input'),history=[];
  function update(){
    const v=parseAmount(input.value),p=validNumber(v)?Math.min(1,v/g.target):0;
    $('#counter-percent').textContent=pct(p);
    $('#countForm .meter i').style.width=p*100+'%';
    $('#undo').disabled=!history.length;
    input.setCustomValidity('');
  }
  input.onfocus=()=>input.select();
  input.addEventListener('input',()=>{history.length=0;update()});
  modal.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{
    const v=input.value.trim()?decimal(input):0;
    if(v===null)return;
    history.push(input.value||'0');
    input.value=Math.round((v+Number(b.dataset.n))*1000)/1000;
    update();
  });
  $('#undo').onclick=()=>{if(history.length)input.value=history.pop();update()};
  $('#zero').onclick=()=>{history.push(input.value);input.value='0';update()};
  update();
  $('#countForm').onsubmit=e=>{
    e.preventDefault();
    const v=decimal(input);
    if(v===null)return;
    modal.close();record(g,v);
  };
}
