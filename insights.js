'use strict';
let reportWeek=null,storyIndex=0;
// Count complete weeks arithmetically so even a very long period stays cheap.
function plannedCount(g,start,end){
  if(start>end)return 0;
  if(g.weekly)return quotaBetween(g,start,end);
  const length=between(start,end)+1;
  const offset=dayIndex(start);
  const list=weekdays(g);
  return Math.floor(length/7)*list.length+list.filter(i=>(i-offset+7)%7<length%7).length;
}
function summarize(start,end){
  const logs=Object.keys(db.log).filter(s=>s>=start&&s<=end);
  const marked=new Set();
  const rows=db.goals.map((g,i)=>{
    let amount=0,done=0;
    const weeks=new Map();
    for(const s of logs){
      if(!planned(g,s))continue;
      const v=value(g,s);
      if(v>0)marked.add(s);
      if(ratio(g,s)===1){
        if(g.weekly){
          const k=monday(s);
          weeks.set(k,(weeks.get(k)||0)+1);
        }else done++;
      }
      amount+=v;
    }
    for(const [week,n] of weeks)done+=Math.min(n,weekLimit(g,week));
    const plan=plannedCount(g,start,end);
    return {g,i,done,plan,amount,rate:plan?done/plan:0};
  });
  const done=rows.reduce((a,r)=>a+r.done,0),plan=rows.reduce((a,r)=>a+r.plan,0);
  return {rows,done,plan,rate:plan?done/plan:0,active:marked.size};
}
function weekBounds(){
  const first=monday(db.start);
  const last=monday(today<db.start?db.start:today>db.end?db.end:today);
  if(!reportWeek||reportWeek<first||reportWeek>last)reportWeek=last;
  return {first,last};
}
function weekly(){
  const {first,last}=weekBounds();
  const dates=days.map((d,i)=>{
    const s=add(reportWeek,i),plan=agenda(s).length;
    const due=enabled(s)&&plan>0;
    const done=due?completed(s):0;
    return {s,d,plan,done,due,rate:due?done/plan:0};
  });
  const start=reportWeek<db.start?db.start:reportWeek;
  const end=[dates[6].s,today,db.end].sort()[0];
  const result=summarize(start,end);
  const prior=summarize(add(start,-7),add(end,-7));
  const compare=add(start,-7)>=db.start&&result.plan>0&&prior.plan>0;
  const delta=Math.round((result.rate-prior.rate)*100);
  const trend=compare?(delta===0?'На уровне прошлой недели':(delta>0?'+':'−')+Math.abs(delta)+' п. п. к тем же дням прошлой недели'):result.plan?'Сравнение появится после второй недели.':'За эти дни пока нет запланированных целей.';
  const topDay=dates.filter(d=>d.done).sort((a,b)=>b.rate-a.rate||b.done-a.done)[0];
  const topGoal=result.rows.filter(r=>r.done).sort((a,b)=>b.done-a.done||b.rate-a.rate)[0];
  const short=s=>format(s,{day:'numeric',month:'short'}).replace('.','');
  const label=short(reportWeek)+' — '+short(dates[6].s)+(dates[6].s.slice(0,4)!==today.slice(0,4)?' '+dates[6].s.slice(0,4):'');
  return {...result,dates,label,trend,topDay,topGoal,first,last};
}
function bars(w,interactive=true){
  return `<div class="bars">${w.dates.map(d=>{
    const tag=interactive?'button':'div';
    return `<${tag} class="bar-day ${d.due?'':'off'} ${d.s===today?'is-today':''}" ${interactive?'data-do="day:'+d.s+'"':''} aria-label="${pretty(d.s)} · ${d.due?d.done+' из '+d.plan:'нет результата'}">
      <small>${d.due?pct(d.rate):'—'}</small><span><i style="height:${100*d.rate}%"></i></span><b>${d.d}</b>
    </${tag}>`;
  }).join('')}</div>`;
}
function weekPanel(){
  const w=weekly();
  return `<section class="panel weekly">
    <div class="sectionTitle"><h2>По дням</h2><div class="week-switch">
      <button data-do="report:-7" class="round" aria-label="Неделей раньше" ${reportWeek<=w.first?'disabled':''}>${icon('left',17)}</button>
      <b>${w.label}</b>
      <button data-do="report:7" class="round" aria-label="Неделей позже" ${reportWeek>=w.last?'disabled':''}>${icon('right',17)}</button>
    </div></div>
    ${bars(w)}
    <div class="comparison"><strong>${w.plan?pct(w.rate):'—'}</strong><span>${w.trend}</span></div>
    <button class="primary wide" data-do="recap">${icon('play',17)}Итоги недели</button>
  </section>`;
}
function stats(){
  const info=summarize(db.start,today<db.end?today:db.end);
  return `<section class="head"><h1>Статистика</h1><span class="sub">${range()}</span></section>
  <div class="summary">${[['Дней с записями',num(info.active)],['Целей выполнено',num(info.done)],['Выполнено за период',pct(info.rate)]].map(([k,v],i)=>`<div class="panel cat${i}"><strong>${v}</strong><span>${k}</span></div>`).join('')}</div>
  <div class="report-grid">${weekPanel()}${miniAwards()}</div>
  <section class="panel stats"><h2>По целям</h2>
  ${info.rows.length?`<p>Выполненные дни из запланированных за период. ${db.goals.some(g=>g.weekly)?'У гибких целей учитывается план текущей недели целиком.':'Свободные дни не учитываются.'}</p>
  ${info.rows.map(({g,i,done,plan,rate,amount})=>`<button class="details cat${g.cat}" data-do="edit:${i}">${goalIcon(g)}
    <span class="goaltext"><b>${esc(g.name)}</b><span class="value">${planLabel(g)}${g.target?' · Всего '+num(amount)+' '+esc(g.unit):''}</span>
    <span class="meter"><i style="width:${rate*100}%"></i></span></span><span>${plan?num(done)+' из '+num(plan):'—'}</span></button>`).join('')}`:empty()}</section>${periodBar()}`;
}
function storySlide(w,i){
  if(i===0)return `<div class="story-value">${w.plan?pct(w.rate):'—'}</div><h2>${w.plan?'Выполнено за неделю':'Пока нет плана'}</h2>
    <p>${w.plan?'Целей выполнено · '+w.done+' из '+w.plan:'Здесь появятся результаты запланированных целей.'}</p>${bars(w,false)}<p>${w.trend}</p>`;
  if(i===1){
    const day=w.topDay;
    return `<div class="story-visual">${rings(day?.s||w.dates[0].s)}</div>
      <h2>${day?'Лучший день':'Ваши кольца'}</h2>
      <p>${day?dayName(day.s)+', '+pretty(day.s)+'<br>Выполнено '+day.done+' из '+day.plan+' · '+pct(day.rate):'Когда вы выполните цель, здесь появится день с самым высоким процентом выполнения.'}</p>`;
  }
  const leader=w.topGoal;
  return `<div class="story-visual">${medal({symbol:leader?.g.icon||'star',earned:!!leader,color:3},56)}</div>
    <div class="story-value">+${num(w.done*10)} XP</div>
    <h2>${leader?'Чаще всего · '+esc(leader.g.name):'Опыт за неделю'}</h2>
    <p>${leader?'Выполнено '+leader.done+' из '+leader.plan+(leader.g.target?'<br>Всего '+num(leader.amount)+' '+esc(leader.g.unit):''):'Каждая выполненная цель даёт 10 XP.'}</p>`;
}
function recap(i=0){
  storyIndex=clamp(i,0,2);
  const w=weekly();
  show('Итоги недели',`<div class="story cat${[1,2,0][storyIndex]}">
    <div class="story-pages">${[0,1,2].map(n=>`<button data-do="recap:${n}" aria-label="Страница ${n+1}" ${storyIndex===n?'aria-current="step"':''}><i></i></button>`).join('')}</div>
    <small>${w.label}</small>
    <div class="story-content">${storySlide(w,storyIndex)}</div>
    <div class="story-controls"><button class="secondary" data-do="recap:${i-1}" ${!i?'disabled':''}>${icon('left',16)}Назад</button>
    <button class="primary" data-do="${i===2?'close':'recap:'+(i+1)}">${i===2?'Готово':'Далее'+icon('right',16)}</button></div>
  </div>`);
  let start;
  const box=$('.story');
  box.ontouchstart=e=>{start=e.touches[0]};
  box.ontouchend=e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*2)recap(clamp(i+(dx<0?1:-1),0,2));
  };
}
document.addEventListener('keydown',e=>{
  if(!$('#modal[open] .story'))return;
  if(['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();recap(clamp(storyIndex+(e.key==='ArrowLeft'?-1:1),0,2));
  }
});
