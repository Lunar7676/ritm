'use strict';

// Use word positions, since Fitness often places the two values side by side.
function readMovementWords(tsv){
  const words=[];
  for(const row of tsv.split('\n')){
    const col=row.split('\t');
    if(col[0]!=='5'||!col[11]?.trim())continue;
    const [x,y,w,h,confidence]=col.slice(6,11).map(Number);
    const text=col[11].trim().toLowerCase().replace(/[кk][мm]/g,'km');
    words.push({x,y,w,h,confidence,text});
  }
  const result={},joined=new Set();
  words.sort((a,b)=>a.x-b.x);
  const sameLine=(a,b)=>Math.abs((a.y+a.h/2)-(b.y+b.h/2))<Math.max(a.h,b.h)*.55;
  const anchors=words.filter(w=>/^(шаг(и|ов)?|steps?|дистанци[яи]|расстояни[ея]|distance)[.:]?$/.test(w.text));
  const candidates={steps:[],km:[]};
  for(const word of words){
    if(joined.has(word)||word.confidence<25||!/\d/.test(word.text))continue;
    let value=word.text.replace(/[оo]/g,'0');
    if(!/^\d+(?:[.,]\d+)?(?:km|[мm]|шаг(?:а|ов)?|steps?)?$/.test(value))continue;
    const right=words.filter(w=>w.x>word.x&&sameLine(word,w)).sort((a,b)=>a.x-b.x);
    let last=word;
    for(const next of right){
      if(next.x-last.x-last.w>word.h*.72)break;
      if(/^\d{1,3}$/.test(value)&&/^\d{3}$/.test(next.text)&&next.h>word.h*.7){
        value+=next.text;
        joined.add(next);
        last=next;
      }else{
        if(/^(km|м|m|шаг|шага|шагов|steps?)\.?$/.test(next.text))value+=next.text.replace('.','');
        else if(/^(ккал|кал|kcal|cal|мин|mi|miles?|этаж|%)|^[/:]/.test(next.text))value='';
        break;
      }
    }
    if(!value)continue;
    const match=value.match(/^(\d+(?:[.,]\d+)?)(.*)$/);
    const units=match[2];
    const unitKey=units?(/^(km|м|m)$/.test(units)?'km':'steps'):null;
    const labels=anchors.filter(a=>{
      const nearX=word.x>=a.x-a.h*1.6&&word.x<=a.x+a.w+a.h*.8;
      const below=word.y>=a.y+a.h*.6&&word.y-a.y<=a.h*6;
      return (nearX&&below)||(sameLine(word,a)&&word.x>a.x+a.w*.85&&word.x-a.x-a.w<a.h*4);
    }).sort((a,b)=>Math.hypot(a.x-word.x,a.y-word.y)-Math.hypot(b.x-word.x,b.y-word.y));
    const label=labels[0];
    const labelKey=label?(/^(шаг|step)/.test(label.text)?'steps':'km'):null;
    if(unitKey&&labelKey&&unitKey!==labelKey)continue;
    const key=unitKey||labelKey;
    if(!key||(!units&&word.h<label.h*.76))continue;
    let raw=match[1];
    if(key==='steps')raw=raw.replace(/^(\d{1,3})[.,](\d{3})$/,'$1$2');
    if(key==='steps'?!/^\d+$/.test(raw):!/^\d+(?:[.,]\d{1,3})?$/.test(raw))continue;
    let n=Number(raw.replace(',','.'));
    if(units==='м'||units==='m')n=Number((n/1000).toFixed(3));
    if(n>999999999)continue;
    // Strongest evidence is a unit and its own label. Prefer large totals over chart ticks.
    const rank=(label?2:0)+(units?2:0)+(label?Math.min(word.h/label.h,2):0)+word.confidence/200;
    candidates[key].push({n,rank});
  }
  for(const [key,options] of Object.entries(candidates)){
    const [first,other]=options.sort((a,b)=>b.rank-a.rank);
    if(first&&(!other||other.n===first.n||first.rank-other.rank>.2))result[key]=first.n;
  }
  return result;
}

const setupMovementScan=(()=>{
  const root=new URL('./ocr/',document.baseURI).href;
  function engine(){
    if(window.Tesseract)return Promise.resolve(window.Tesseract);
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=root+'tesseract.min.js';
      script.onload=()=>resolve(window.Tesseract);
      script.onerror=()=>{script.remove();reject(new Error('load'))};
      document.head.append(script);
    });
  }
  async function prepareImage(file){
    const url=URL.createObjectURL(file);
    const img=new Image();
    try{
      img.src=url;
      await img.decode();
      const w=img.naturalWidth,h=img.naturalHeight;
      if(!w||!h)throw Error('image');
      const scale=Math.min(3,1200/w,2850/h);
      const canvas=document.createElement('canvas');
      canvas.width=Math.round(w*scale);
      canvas.height=Math.round(h*scale);
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      const frame=ctx.getImageData(0,0,canvas.width,canvas.height),p=frame.data;
      let sum=0,count=0;
      for(let i=0;i<p.length;i+=128){sum+=p[i+1];count++}
      const dark=sum/count<128;
      // Preserve saturated purple and cyan digits on dark cards.
      for(let i=0;i<p.length;i+=4){
        const ink=dark?Math.max(p[i],p[i+1],p[i+2]):255-Math.min(p[i],p[i+1],p[i+2]);
        p[i]=p[i+1]=p[i+2]=255-(ink-62)*1.6;
        p[i+3]=255;
      }
      ctx.putImageData(frame,0,0);
      return canvas;
    }finally{URL.revokeObjectURL(url)}
  }
  return function setup(form){
    const dialog=form.closest('dialog'),file=form.querySelector('#scan-file');
    const button=form.querySelector('.scan-button'),caption=button.querySelector('span');
    const status=form.querySelector('.scan-status'),save=form.querySelector('[type=submit]');
    const fields=[form.elements.steps,form.elements.km];
    const busy=flag=>{
      form.setAttribute('aria-busy',String(flag));
      button.disabled=save.disabled=flag;
      fields.forEach(f=>f.readOnly=flag);
    };
    button.onclick=()=>file.click();
    fields.forEach(f=>f.addEventListener('input',()=>f.classList.remove('detected')));
    file.onchange=async()=>{
      const image=file.files[0];
      file.value='';
      if(!image||button.disabled)return;
      busy(true);
      status.textContent='Фото обрабатывается на устройстве.';
      status.dataset.state='';
      form.querySelector('[role=alert]').textContent='';
      caption.textContent='Подготовка фото…';
      let worker,timer,canvas,stopped=false;
      let rejectJob;
      const interrupted=new Promise((_,reject)=>{rejectJob=reject});
      const cancel=()=>rejectJob(new Error('closed'));
      dialog.addEventListener('close',cancel,{once:true});
      const run=async()=>{
        try{canvas=await prepareImage(image)}catch{throw new Error('image')}
        if(stopped)return;
        caption.textContent='Загрузка распознавания…';
        const T=await engine();
        if(stopped)return;
        worker=await T.createWorker(['rus','eng'],1,{
          workerPath:root+'worker.min.js',workerBlobURL:false,langPath:root,
          corePath:root+'tesseract-core-lstm.wasm.js',cacheMethod:'none',
          errorHandler:()=>rejectJob(new Error('engine')),
          logger:({status,progress})=>{
            if(!stopped&&status==='recognizing text')caption.textContent='Распознаю… '+Math.round(progress*100)+'%';
          }
        });
        if(stopped){worker.terminate();return}
        await worker.setParameters({tessedit_pageseg_mode:'11',user_defined_dpi:'200'});
        const {data}=await worker.recognize(canvas,{}, {tsv:true});
        return readMovementWords(data.tsv);
      };
      try{
        timer=setTimeout(()=>rejectJob(new Error('timeout')),60000);
        const found=await Promise.race([run(),interrupted]);
        if(!dialog.open||!form.isConnected)return;
        for(const f of fields){
          const value=found[f.name];
          f.classList.toggle('detected',value!==undefined);
          if(value!==undefined)f.value=String(value).replace('.',',');
        }
        const both=found.steps!==undefined&&found.km!==undefined;
        status.dataset.state=both?'ok':'warning';
        status.textContent=both?'Шаги и дистанция заполнены. Проверь цифры и дату.':
          found.steps!==undefined?'Шаги заполнены. Проверь дистанцию вручную.':
          found.km!==undefined?'Дистанция заполнена. Проверь шаги вручную.':
          'Не нашёл значения. Выбери снимок с подписями «Шаги» и «Дистанция» или введи данные вручную.';
      }catch(e){
        if(e.message==='closed')return;
        status.dataset.state='warning';
        status.textContent=e.message==='image'?'Не удалось открыть фото. Выбери скриншот в PNG или JPEG.':
          'Распознавание недоступно. Проверь интернет и попробуй ещё раз или введи значения вручную.';
      }finally{
        stopped=true;
        clearTimeout(timer);
        dialog.removeEventListener('close',cancel);
        worker?.terminate();
        if(canvas)canvas.width=canvas.height=0;
        busy(false);
        caption.textContent='Считать со скриншота';
      }
    };
  };
})();
