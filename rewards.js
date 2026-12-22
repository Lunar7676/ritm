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
  return {xp,level,total,active,awards,earned:awards.filter(a=>a.earned).length};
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

const avatarColors=['Лайм','Небо','Сирень','Роза','Мандарин','Мята'];
const emptyProfile={name:'',color:0,photo:''};
function validProfile(p){
  return !!p&&typeof p.name==='string'&&p.name.length<=36&&Number.isInteger(p.color)&&
    p.color>=0&&p.color<avatarColors.length&&typeof p.photo==='string'&&
    (!p.photo||(p.photo.length<=160000&&/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+={0,2}$/.test(p.photo)));
}
function avatar(profile=db.profile){
  const p=validProfile(profile)?profile:emptyProfile;
  const letters=p.name.trim().split(/\s+/).slice(0,2).map(w=>Array.from(w)[0]||'').join('').toUpperCase();
  const face=p.photo?`<img alt="" src="${p.photo}">`:letters?esc(letters):icon('person',24);
  return `<span aria-hidden="true" class="portrait tone-${p.color}">${face}</span>`;
}
function showProfile(){
  const p=db.profile||emptyProfile;
  const earned=score.awards.filter(a=>a.earned);
  const medals=earned.length?earned:score.awards.slice(0,3);
  show('Мой профиль',`
    <div class="identity">
      <button data-do="profileEdit" class="portrait-frame" aria-label="Изменить аватар">${avatar(p)}</button>
      <h2>${esc(p.name||'Без имени')}</h2>
      <button class="link" data-do="profileEdit">${icon('edit',16)}${db.profile?'Изменить профиль':'Настроить профиль'}</button>
    </div>
    <section class="rank-panel">${levelProgress()}
      <div class="profile-totals">
        <div><b>${num(score.active)}</b>Активных дней</div>
        <div><b>${num(score.total)}</b>Целей выполнено</div>
        <div><b>${score.earned}</b>Медалей</div>
      </div>
    </section>
    <div class="sectionTitle profile-awards"><h3>Мои медали</h3><button class="link" data-do="rewards">${score.earned} из ${score.awards.length}${icon('right',15)}</button></div>
    ${earned.length?'':'<p class="hint">Здесь появятся твои медали. Нажми на медаль, чтобы узнать, как её получить.</p>'}
    <div class="collection profile-medals">${medals.map(a=>`<button data-do="medal:${score.awards.indexOf(a)}">${medal(a,26)}<b>${a.name}</b></button>`).join('')}</div>`);
}
async function resizePortrait(file){
  const url=URL.createObjectURL(file);
  try{
    const img=new Image();
    img.src=url;
    await img.decode();
    const w=img.naturalWidth,h=img.naturalHeight,side=Math.min(w,h);
    if(!side)throw Error();
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#242429';
    ctx.fillRect(0,0,256,256);
    ctx.drawImage(img,(w-side)/2,(h-side)/2,side,side,0,0,256,256);
    return canvas.toDataURL('image/jpeg',.86);
  }finally{URL.revokeObjectURL(url)}
}
function editProfile(){
  const draft={...(db.profile||emptyProfile)};
  show('Изменить профиль',`<form id="profile-form">
    <div class="identity">
      <button class="portrait-frame" type="button" id="select-photo" aria-label="Выбрать фото">${avatar(draft)}</button>
      <input id="portrait-file" hidden type="file" accept="image/*">
      <div class="portrait-actions"><button class="link" id="photo-button" type="button">Выбрать фото</button>
      <button type="button" id="remove-photo">Убрать фото</button></div>
    </div>
    <label>Имя или псевдоним<input name="nickname" maxlength="36" placeholder="Как тебя называть?" autocomplete="nickname" value="${esc(draft.name)}"></label>
    <fieldset id="portrait-colors"><legend>Цвет аватара</legend><div class="portrait-palette">${avatarColors.map((label,i)=>`<button type="button" data-tone="${i}" class="tone-${i}" aria-label="${label}">${icon('check',20)}</button>`).join('')}</div></fieldset>
    <p class="hint">Имя и фото хранятся на устройстве и входят в резервную копию дневника.</p>
    <div class="portrait-error" role="alert"></div>
    ${submit('Сохранить')}<button class="secondary wide" type="button" data-do="profile">Отмена</button>
    </form>`);
  const form=$('#profile-form'),name=form.elements.nickname,file=$('#portrait-file');
  const preview=$('#select-photo'),remove=$('#remove-photo'),palette=$('#portrait-colors');
  const error=form.querySelector('[role=alert]'),saveButton=form.querySelector('[type=submit]');
  const colors=form.querySelectorAll('[data-tone]');
  function update(){
    draft.name=name.value.trim();
    preview.innerHTML=avatar(draft);
    remove.hidden=!draft.photo;
    palette.hidden=!!draft.photo;
    colors.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===draft.color)));
  }
  name.oninput=update;
  colors.forEach((b,i)=>b.onclick=()=>{draft.color=i;update()});
  preview.onclick=$('#photo-button').onclick=()=>file.click();
  remove.onclick=()=>{draft.photo='';error.textContent='';update()};
  file.onchange=async()=>{
    const photo=file.files[0];
    if(!photo)return;
    file.value='';
    saveButton.disabled=remove.disabled=preview.disabled=file.disabled=true;
    error.textContent='';
    try{
      draft.photo=await resizePortrait(photo);
      update();
    }catch{error.textContent='Не удалось открыть фото. Попробуй другое изображение.'}
    finally{saveButton.disabled=remove.disabled=preview.disabled=file.disabled=false}
  };
  form.onsubmit=e=>{
    e.preventDefault();
    if(saveButton.disabled)return;
    update();
    if(!validProfile(draft)){error.textContent='Не удалось сохранить профиль. Попробуй другое фото.';return}
    const next={...db,profile:draft};
    try{localStorage.setItem(key,JSON.stringify(next))}
    catch{error.textContent='Не хватило места или доступ к хранилищу закрыт. Профиль не изменён.';return}
    db=next;storageError=false;
    render();showProfile();
  };
  update();
}
