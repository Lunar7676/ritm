'use strict';
// Scores come from the journal, never from clicks. Replaying an entry cannot multiply XP.
const accents=[
  {level:1,color:'#b7fa39',name:'Лайм'},
  {level:2,color:'#53e1ff',name:'Лёд'},
  {level:3,color:'#ff91bc',name:'Сакура'},
  {level:5,color:'#c6a2ff',name:'Сирень'}
];
let score;
function scoreDiary(){
  let total=0,active=0,complete=0,balanced=0,numeric=0;
  const categories=new Set(),weeks=new Set();
  for(const s of Object.keys(db.log)){
    if(s>today)continue;
    const list=agenda(s), done=list.filter(g=>ratio(g,s)===1);
    if(!done.length)continue;
    total+=done.length;
    active++;
    weeks.add(monday(s));
    if(done.length===list.length)complete++;
    if(new Set(done.map(g=>g.cat)).size===3)balanced++;
    done.forEach(g=>{categories.add(g.cat);if(g.target)numeric++});
  }
  const xp=total*10, level=Math.floor(xp/100)+1;
  const awards=[
    ['Первый шаг','flag',0,total,1,'Выполните первую запланированную цель.'],
    ['Точно в цель','check',1,complete,1,'Выполните все цели одного дня.'],
    ['Счёт открыт','chart',2,numeric,1,'Достигните цели со счётчиком.'],
    ['Три цвета','sun',3,categories.size,3,'Выполните хотя бы одну цель в каждой из трёх категорий.'],
    ['Своя неделя','calendar',2,active,7,'Выполните цели в семь разных дней. Дни не обязательно должны идти подряд.'],
    ['Баланс','heart',0,balanced,1,'Выполните по одной цели из каждой категории за один день.'],
    ['В движении','steps',1,total,25,'Соберите 25 выполненных целей.'],
    ['В ритме','music',4,weeks.size,4,'Отмечайте выполненные цели в четырёх разных неделях.'],
    ['Сотня','star',3,total,100,'Выполните 100 запланированных целей.']
  ].map(([name,symbol,color,n,target,hint])=>({name,symbol,color,n,target,hint,earned:n>=target}));
  return {xp,level,awards,earned:awards.filter(a=>a.earned).length};
}
function applyScore(){
  score=scoreDiary();
  const theme=accents[db.accent];
  document.documentElement.style.setProperty('--lime',theme&&theme.level<=score.level?theme.color:accents[0].color);
}
function medal(a,size=32){
  return `<span aria-hidden="true" class="medal metal${a.color} ${a.earned?'won':'locked-medal'}"><i>${icon(a.symbol,size)}</i></span>`;
}
function levelButton(){
  return `<button class="rank-chip" data-do="rewards" aria-label="Достижения. Уровень ${score.level}, ${score.xp} XP">
    ${icon('bolt',17)}<span>Ур. ${score.level}<i style="--fill:${score.xp%100}%"></i></span></button>`;
}
function levelProgress(){
  return `<div class="xp-heading"><b>Уровень ${num(score.level)}</b><strong>${num(score.xp)} XP</strong></div>
    <span class="meter xp"><i style="width:${score.xp%100}%"></i></span>
    <small class="xp-caption">Ещё ${100-score.xp%100} XP до уровня ${score.level+1}</small>`;
}
function miniAwards(){
  const list=[...score.awards].sort((a,b)=>Number(b.earned)-Number(a.earned)).slice(0,3);
  return `<section class="panel awards-card">
    <div class="sectionTitle"><button data-do="rewards"><h2>Достижения</h2>${icon('right',18)}</button><small>${score.earned} из ${score.awards.length}</small></div>
    <button class="badges" data-do="rewards" aria-label="Коллекция медалей">${list.map(a=>medal(a)).join('')}</button>
    <div>${levelProgress()}</div>
    <button class="secondary wide" data-do="rewards">Все медали и оформление</button>
  </section>`;
}
function rewardNotice(previous,allDone,closed,full){
  const newAwards=score.awards.filter((a,i)=>a.earned&&!previous.awards[i].earned);
  const level=previous.level!==score.level;
  motion.rewardSound(newAwards.length?'medal':full?'full':closed?'ring':'goal');
  const message=level?'Уровень '+score.level+' открыт':newAwards.length?'Медаль «'+newAwards[0].name+'»':allDone?'Все цели дня выполнены!':'Цель выполнена';
  toast(message+'  ·  +10 XP');
  const chip=$('.rank-chip');
  if(chip.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    chip.animate([{transform:'scale(1)'},{transform:'scale(1.14)',boxShadow:'0 0 26px #b7fa3955'},{transform:'scale(1)'}],520);
  }
}
function rewards(){
  show('Достижения',`<section class="rank-panel">${levelProgress()}</section>
    <p class="xp-rule">Каждая выполненная цель приносит 10 XP один раз за день. Каждые 100 XP открывают новый уровень.</p>
    <div class="sectionTitle"><h3>Коллекция</h3><small>${score.earned} из ${score.awards.length}</small></div>
    <div class="collection">${score.awards.map((a,i)=>`<button data-do="medal:${i}">${medal(a)}<b>${a.name}</b><small>${a.earned?'Получено':num(a.n)+' / '+a.target}</small></button>`).join('')}</div>
    <h3>Цвет интерфейса</h3>
    <div class="themes">${accents.map((a,i)=>`<button aria-pressed="${(accents[db.accent]?.level<=score.level?db.accent:0)===i}" data-do="accent:${i}" ${a.level>score.level?'disabled':''}><i style="background:${a.color}">${icon(a.level>score.level?'lock':'check',16)}</i>${a.level>score.level?'Ур. '+a.level:a.name}</button>`).join('')}</div>
    <p class="xp-rule">Опыт и медали учитывают записи за всё время по текущему расписанию. Если исправить отметку, изменить цель или удалить её, результат пересчитается.</p>`);
}
function viewMedal(i){
  const a=score.awards[i];
  show('Медаль',`<div class="medal-detail">${medal(a,56)}<h2>${a.name}</h2>
    <p>${a.hint}</p><strong>${a.earned?'Получено':num(a.n)+' из '+a.target}</strong>
    <span class="meter"><i style="width:${100*Math.min(1,a.n/a.target)}%"></i></span></div>
    <button class="secondary wide" data-do="rewards">К коллекции</button>`);
}
