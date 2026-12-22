'use strict';
(()=>{
  const picker=$('#picker');
  const names=['start','end'];
  const months=Array.from({length:12},(_,i)=>cap(format('2024-'+pad(i+1)+'-01',{month:'long'})));
  const monthOf=s=>s.slice(0,7)+'-01';
  const plural=new Intl.PluralRules('ru');
  let form,range,field,view,mode,focusDate;
  const viewButton=(action,label,iconName)=>`<button type="button" class="round" data-pick="${action}" aria-label="${label}">${icon(iconName,18)}</button>`;
  const within=s=>validDate(s)&&(field==='start'||s>=range.start);
  function open(button){
    form=button.form;
    range={start:form.elements.start.value,end:form.elements.end.value};
    field=button.dataset.field;
    view=monthOf(range[field]);
    focusDate=range[field];
    mode='days';
    picker.innerHTML=`<div class="sectionTitle"><h2 id="picker-title">Выберите период</h2>${viewButton('cancel','Закрыть без изменений','x')}</div>
      <div class="date-fields" id="picker-fields"></div>
      <div class="picker-head">
        <button type="button" data-pick="zoom"><span aria-live="polite"></span>${icon('right',17)}</button>
        <div class="actions">${viewButton('prev','Назад','left')}${viewButton('next','Вперёд','right')}</div>
      </div>
      <div id="picker-body"></div>
      <div class="picker-foot"><button type="button" data-pick="today" class="link">Сегодня</button>
        <span aria-live="polite" id="duration"></span>
        <button type="button" class="primary" data-pick="ok">Готово</button>
      </div>`;
    draw();
    picker.showModal();
    picker.querySelector('[tabindex="0"]')?.focus({preventScroll:true});
    motion.dialog(picker,false);
  }
  function draw(direction=0,focus=false){
    const year=Number(view.slice(0,4)), m=date(view).getMonth();
    const block=1900+Math.floor((year-1900)/12)*12;
    const label=mode==='days'?months[m]+' '+year:mode==='months'?String(year):block+' – '+Math.min(2200,block+11);
    const title=picker.querySelector('[data-pick=zoom]');
    title.querySelector('span').textContent=label;
    title.dataset.mode=mode;
    title.setAttribute('aria-label',label+', '+({days:'выбрать месяц',months:'выбрать год',years:'вернуться к датам'})[mode]);
    const min=field==='end'?range.start:'1900-01-01';
    const minYear=Number(min.slice(0,4));
    picker.querySelector('[data-pick=prev]').disabled=mode==='days'?view<=monthOf(min):mode==='months'?year<=minYear:block<=minYear;
    picker.querySelector('[data-pick=next]').disabled=mode==='days'?view>='2200-12-01':mode==='months'?year>=2200:block+12>2200;
    picker.querySelector('[data-pick=today]').disabled=!within(today);
    $('#picker-fields').innerHTML=names.map((name,i)=>`<button type="button" class="date-field" data-pick="${name}" aria-pressed="${name===field}"><small>${i?'Конец':'Начало'}</small><span>${dateText(range[name])}</span>${icon('calendar',18)}</button>`).join('');
    const count=between(range.start,range.end)+1;
    $('#duration').textContent=num(count)+' '+({one:'день',few:'дня',many:'дней',other:'дня'})[plural.select(count)];
    const body=$('#picker-body');
    if(mode==='days'){
      const start=monday(view);
      if(monthOf(focusDate)!==view||!within(focusDate))focusDate=view<min?min:view;
      const cells=Array.from({length:42},(_,i)=>{
        const s=add(start,i);
        const first=s===range.start,last=s===range.end,current=s===today;
        const inside=s>=range.start&&s<=range.end;
        const classes=[inside?'inside':'',first?'first':'',last?'last':'',monthOf(s)!==view?'faded':'',current?'current':''].join(' ');
        return `<button type="button" data-date="${s}" class="${classes}" tabindex="${s===focusDate?0:-1}" ${within(s)?'':'disabled'}
          aria-label="${format(s,{day:'numeric',month:'long',year:'numeric'})}${first?', начало':''}${last?', конец':''}" aria-pressed="${first||last}" ${current?'aria-current="date"':''}><span>${date(s).getDate()}</span></button>`;
      });
      body.innerHTML=`<div class="picker-week">${days.map(d=>'<span>'+d+'</span>').join('')}</div><div class="picker-days">${cells.join('')}</div>`;
    }else{
      body.innerHTML='<div class="picker-options">'+Array.from({length:12},(_,i)=>{
        const years=mode==='years',n=years?block+i:i;
        const disabled=years?n<minYear||n>2200:year===minYear&&i<date(min).getMonth();
        const chosen=years?n===year:i===m;
        return `<button type="button" data-option="${n}" ${disabled?'disabled':''} aria-pressed="${chosen}">${years?n:months[n]}</button>`;
      }).join('')+'</div>';
    }
    if(direction&&body.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      body.animate([{transform:'translateX('+direction*13+'px)',opacity:.35},{transform:'none',opacity:1}],{duration:220,easing:'ease-out'});
    }
    if(focus)body.querySelector('[tabindex="0"], [aria-pressed="true"]:not(:disabled)')?.focus({preventScroll:true});
  }
  function changeView(s){
    const min=field==='end'?monthOf(range.start):'1900-01-01';
    view=s<min?min:s>'2200-12-01'?'2200-12-01':s;
  }
  function pickDay(s){
    if(!within(s))return;
    const active=document.activeElement?.matches('[data-date]');
    range[field]=s;
    if(range.start>range.end)range.end=s;
    if(field==='start')field='end';
    focusDate=s;
    mode='days';
    view=monthOf(s);
    draw(0,active);
  }
  modal.addEventListener('click',event=>{
    const trigger=event.target.closest('[data-field]');
    if(trigger)open(trigger);
  });
  modal.addEventListener('close',()=>{if(picker.open)picker.close()});
  picker.addEventListener('click',event=>{
    if(event.target===picker){
      const box=picker.getBoundingClientRect();
      if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)picker.close();
      return;
    }
    const button=event.target.closest('button');
    if(!button||button.disabled)return;
    const {pick,date:s,option}=button.dataset;
    if(s){pickDay(s);return}
    if(option!==undefined){
      if(mode==='years'){changeView(option+view.slice(4));mode='months'}
      else {changeView(view.slice(0,5)+pad(Number(option)+1)+'-01');mode='days'}
      draw(1,true);return;
    }
    if(pick==='cancel'){picker.close();return}
    if(pick==='ok'){
      for(const name of names){
        form.elements[name].value=range[name];
        form.querySelector('[data-field="'+name+'"] span').textContent=dateText(range[name]);
      }
      picker.close();
      return;
    }
    if(names.includes(pick)){
      field=pick;
      mode='days';
      focusDate=range[field];
      view=monthOf(focusDate);
      draw(0,true);
    }else if(pick==='today'){
      pickDay(today);
    }else if(pick==='zoom'){
      mode={days:'months',months:'years',years:'days'}[mode];
      draw(1);
    }else if(pick==='prev'||pick==='next'){
      const direction=pick==='prev'?-1:1;
      const offset={days:1,months:12,years:144}[mode]*direction;
      const d=date(view);
      d.setMonth(d.getMonth()+offset);
      changeView(iso(d));
      draw(direction);
    }
  });
  picker.addEventListener('keydown',event=>{
    const s=event.target.dataset.date;
    if(!s)return;
    const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7,Home:-between(monday(s),s),End:6-between(monday(s),s)}[event.key];
    if(step===undefined)return;
    event.preventDefault();
    const next=add(s,step);
    if(!within(next))return;
    const old=view;
    view=monthOf(next);
    focusDate=next;
    draw(old===view?0:Math.sign(step),true);
  });
})();
