'use strict';
const slots=[
  {label:'Утро',icon:'dawn'},
  {label:'День',icon:'sun'},
  {label:'Вечер',icon:'moon'},
  {label:'В любое время',icon:'anytime'}
];
const slotOf=g=>g.slot??3;
const planLabel=g=>g.weekly?g.weekly+' '+(g.weekly===1||g.weekly>4?'раз':'раза')+' в неделю':scheduleLabel(weekdays(g));

// Flexible targets count completed days, not button taps. Only the period edges
// can shorten a weekly target. The current week still has its full quota.
function weekLimit(g,week){
  const first=week<db.start?db.start:week;
  const sunday=add(week,6),last=sunday>db.end?db.end:sunday;
  return clamp(between(first,last)+1,0,g.weekly);
}
function weekStatus(g,s){
  const week=monday(s),limit=weekLimit(g,week);
  const checks=everyDay.map(i=>{
    const day=add(week,i);
    return enabled(day)&&ratio(g,day)===1;
  });
  const done=checks.filter(Boolean).length;
  return {limit,done,checks,met:limit>0&&done>=limit};
}
function quotaBetween(g,start,end){
  if(start>end)return 0;
  const a=monday(start),b=monday(end);
  if(a===b)return weekLimit(g,a);
  return weekLimit(g,a)+weekLimit(g,b)+(between(a,b)/7-1)*g.weekly;
}
function flexibleInfo(g,w){
  const marks=days.map((d,i)=>`<i title="${d}" class="${w.checks[i]?'filled':''} ${i===dayIndex(selected)?'here':''}"></i>`).join('');
  return `<span class="weekly-progress"><span class="week-marks" aria-hidden="true">${marks}</span>
    <span>${w.met?'План выполнен':w.done+' из '+w.limit+' за неделю'}</span></span>`;
}
function slotChoices(active,name='slot'){
  return `<div class="slot-choices">${slots.map(({label,icon:key},i)=>`<label class="slot-${i}">
    <input type="radio" name="${name}" value="${i}" aria-label="${label}" ${i===active?'checked':''}>
    <span>${icon(key,19)}${i===3?'Любое':label}</span>
  </label>`).join('')}</div>`;
}
function agendaView(active){
  const list=db.goals.filter(g=>planned(g,selected));
  if(!list.length)return daysOff();
  const grouped=list.some(g=>slotOf(g)!==3);
  return slots.map(({label,icon:key},i)=>{
    const items=list.filter(g=>slotOf(g)===i);
    if(!items.length)return '';
    const logged=items.filter(g=>!g.weekly||value(g,selected)>0);
    const counter=logged.length?logged.filter(g=>ratio(g,selected)===1).length+' из '+logged.length:'';
    const heading=grouped?`<div class="block-title slot-${i}">${icon(key,19)}<h3>${label}</h3><small>${counter}</small></div>`:'';
    return heading+items.map(g=>goalRow(g,db.goals.indexOf(g),active)).join('');
  }).join('');
}

// Keep a draft so closing the dialog always leaves the original layout intact.
function routine(){
  const draft=db.goals.map(g=>({...g,slot:slotOf(g)}));
  show('Распорядок дня',draft.length?`<p class="hint">Выберите время для каждой цели. Стрелки меняют порядок внутри раздела.</p>
    <form id="routine-form"><div id="routine-list"></div><div class="save-draft">${submit('Сохранить распорядок')}</div></form>`:
    `<p>Добавьте первую цель и выберите для неё время дня.</p><button class="primary wide" data-do="new">Создать цель</button>`);
  if(!draft.length)return;
  const list=$('#routine-list');
  function paint(moved){
    list.innerHTML=slots.map(({label,icon:key},i)=>{
      const section=draft.filter(g=>g.slot===i);
      if(!section.length)return '';
      return `<div class="block-title slot-${i}">${icon(key,19)}<h3>${label}</h3></div>`+section.map((g,index)=>`<section class="routine-item" data-goal="${g.id}">
        <div class="routine-top">${goalIcon(g)}<span><b>${esc(g.name)}</b><small>${planLabel(g)}</small></span>
          ${[-1,1].map((n,j)=>`<button type="button" class="arrange" data-step="${n}" aria-label="${j?'Ниже':'Выше'} · ${esc(g.name)}" ${section[index+n]?'':'disabled'}>${icon(j?'right':'left',18)}</button>`).join('')}
        </div>${slotChoices(i,'slot-'+g.id)}</section>`).join('');
    }).join('');
    if(moved){
      const card=list.querySelector('[data-goal="'+moved.id+'"]');
      card.querySelector('input:checked').focus({preventScroll:true});
      card.scrollIntoView({block:'nearest'});
      motion.rise(card,0,7);
    }
  }
  paint();
  list.onchange=e=>{
    const g=draft.find(g=>g.id===Number(e.target.closest('[data-goal]').dataset.goal));
    g.slot=Number(e.target.value);
    paint(g);
  };
  list.onclick=e=>{
    const button=e.target.closest('[data-step]');
    if(!button)return;
    const g=draft.find(g=>g.id===Number(button.closest('[data-goal]').dataset.goal));
    const section=draft.filter(item=>item.slot===g.slot);
    const neighbor=section[section.indexOf(g)+Number(button.dataset.step)];
    if(!neighbor)return;
    const a=draft.indexOf(g),b=draft.indexOf(neighbor);
    [draft[a],draft[b]]=[draft[b],draft[a]];
    paint(g);
  };
  $('#routine-form').onsubmit=e=>{
    e.preventDefault();
    db.goals=draft;
    modal.close();save();toast('Распорядок сохранён');
  };
}
