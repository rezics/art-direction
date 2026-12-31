// SPDX-License-Identifier: AGPL-3.0-only
(() => {
  'use strict';
  const {index,version}=globalThis.ArtLibrary;
  const {fps,scenes,styles,create}=globalThis.RezicsStage;
  const media=new Map(index.map(p=>[p.id,p]));
  const four=Object.keys(styles);
  const shots={
    kitten:{...scenes.kitten,note:'Watch the paw touch the toy. Look for the gap under the paw and the instant the toy tips back.'},
    pinball:{...scenes.pinball,note:'Follow the ball around the table. Step through an impact to see how each drawing makes a hit feel sharp.'},
    coast:{...scenes.coast,note:'Keep an eye on the horizon. Compare the speed of the foreground with the train crossing the bay.'},
    wind:{name:'Red umbrella',frames:144,hero:60,note:'A gust turns a red umbrella inside out. Each artist chose a different way to stage the recovery. Watch the hand on the handle.'}
  };
  const el=id=>document.getElementById(id);
  const stage=el('stage'),seek=el('seek'),speed=el('speed'),play=el('play');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const picks=[el('left'),el('right')];
  const pressed=(button,on)=>button.setAttribute('aria-pressed',on);
  const fmt=n=>String(n).padStart(3,'0');
  const windFile=id=>'../benchmarks/wind/'+id+'.js';
  const brushes=new Map(),transfers=new Map();
  let queue=Promise.resolve();

  function load(src){
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=src;
      script.onload=()=>resolve();
      script.onerror=()=>reject(Error('Could not load '+src));
      document.head.append(script)
    })
  }
  function brush(id){
    if(!brushes.has(id)){
      const src='../skills/'+media.get(id).folder+'/assets/'+id+'.js';
      brushes.set(id,load(src).catch(e=>{brushes.delete(id);throw e}))
    }
    return brushes.get(id)
  }
  // Every independent film exports under the same name. Capture its painter
  // before starting the next script, even if a second choice is already queued.
  function transfer(id){
    if(!transfers.has(id)){
      const task=queue.then(async()=>{
        await brush(id);
        try{
          await load(windFile(id));
          const film=globalThis.RezicsTransfer;
          if(!film?.paint||film.frames!==shots.wind.frames)throw Error('Invalid wind study for '+media.get(id).name);
          return film
        }finally{delete globalThis.RezicsTransfer}
      });
      queue=task.catch(()=>transfers.delete(id));
      transfers.set(id,task)
    }
    return transfers.get(id)
  }

  let key,pair,solo,values,small,frame,playing,request,origin,start,revision=0;
  let choices=['pixel','paper'],drawings=[];
  const group=()=>pair?choices:four;
  const visible=()=>solo?[solo]:group();
  function save(){
    const query=[];
    if(pair)query.push('pair='+choices.join(','));
    if(solo)query.push('solo='+solo);
    if(values)query.push('values=3');
    if(small)query.push('width=180');
    if(speed.value!=='1')query.push('speed='+speed.value);
    if(!playing)query.push('frame='+frame);
    const hash='#'+key+(query.length?'?'+query.join('&'):'');
    if(hash!==location.hash)history.replaceState(null,'',hash)
  }
  function restore(){
    const [shot,query]=location.hash.slice(1).split('?');
    const params=new URLSearchParams(query);
    key=Object.hasOwn(shots,shot)?shot:'kitten';
    const ids=params.get('pair')?.split(',');
    pair=key==='wind'&&ids?.length===2&&ids[0]!==ids[1]&&ids.every(id=>media.has(id));
    if(pair)choices=ids;
    solo=group().includes(params.get('solo'))?params.get('solo'):null;
    values=params.get('values')==='3';
    small=params.get('width')==='180';
    speed.value=['.25','.5','1','2'].includes(params.get('speed'))?params.get('speed'):'1';
    const cue=params.get('frame');
    const fixed=/^\d{1,3}$/.test(cue)&&Number(cue)<shots[key].frames;
    frame=fixed?Number(cue):shots[key].hero;
    playing=!fixed&&!reduced.matches;
    mount()
  }

  // Quantize the finished print, including its paper, shadows and overprints.
  function threeValues(ctx){
    const pixels=ctx.getImageData(0,0,ctx.canvas.width,ctx.canvas.height);
    const data=pixels.data;
    for(let i=0;i<data.length;i+=4){
      const y=(54*data[i]+183*data[i+1]+19*data[i+2])>>8;
      data[i]=data[i+1]=data[i+2]=y<85?24:y<170?132:240
    }
    ctx.putImageData(pixels,0,0)
  }
  function drawing(id,film){
    const medium=media.get(id);
    const canvas=document.createElement('canvas');
    canvas.width=solo?960:pair?640:480;
    canvas.height=canvas.width*9/16;
    canvas.className=id;
    canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d',{willReadFrequently:values});
    const shared=film?null:create(canvas,id);
    const button=document.createElement('button');
    button.className='drawing';
    button.dataset.id=id;
    const label=document.createElement('span'),number=document.createElement('b');
    label.className='caption';
    number.textContent=medium.number;
    label.append(number,document.createTextNode(medium.name));
    button.append(canvas,label);
    button.title=solo?el('back').textContent:'Enlarge '+medium.name;
    button.setAttribute('aria-label',solo?medium.name+', '+button.title:button.title);
    button.onclick=()=>{solo=solo?null:id;mount(id);save()};
    return {button,paint(n){
      if(film){
        const scale=canvas.width/960;
        ctx.save();
        try{
          ctx.setTransform(scale,0,0,scale,0,0);
          ctx.clearRect(0,0,960,540);
          ctx.beginPath();
          film.paint(ctx,n)
        }finally{ctx.restore()}
      }else shared.paint(key,n);
      if(values)threeValues(ctx)
    }}
  }

  function frameAt(n){
    const total=shots[key].frames;
    frame=(n%total+total)%total;
    for(const drawing of drawings)drawing.paint(frame);
    seek.value=frame;
    seek.style.setProperty('--at',100*frame/(total-1)+'%');
    el('count').textContent=fmt(frame)+' / '+fmt(total-1)
  }
  function tick(now){
    const n=origin+Math.floor(Math.max(0,now-start)*fps*Number(speed.value)/1000);
    if(n%shots[key].frames!==frame)frameAt(n);
    request=requestAnimationFrame(tick)
  }
  function run(active){
    cancelAnimationFrame(request);
    playing=active;
    play.textContent=playing?'Ⅱ':'▶';
    play.setAttribute('aria-label',playing?'Pause':'Play');
    if(active&&drawings.length&&!document.hidden){
      start=performance.now();origin=frame;
      request=requestAnimationFrame(tick)
    }
  }
  function step(n){run(false);frameAt(n);save()}
  function toggle(){run(!playing);save()}

  function source(label,path){
    const link=document.createElement('a');
    link.href=path;
    link.target='_blank';
    link.rel='noopener';
    link.textContent=label+' ↗';
    el('sources').append(link)
  }
  function controls(){
    const shot=shots[key],wind=key==='wind';
    for(const button of el('shots').children)pressed(button,button.dataset.shot===key);
    el('timing').textContent=(wind?'Independent':'Shared')+' / '+shot.frames/fps+' s / '+fps+' fps';
    el('shot').textContent=shot.name;
    el('note').textContent=shot.note;
    el('sources').replaceChildren();
    if(wind){
      for(const id of visible())source(media.get(id).name+' code',windFile(id))
    }else source('Scene source','../studio/'+key+'.js');
    if(solo)source('Brush source','../skills/'+media.get(solo).folder+'/assets/'+solo+'.js');
    el('layout').hidden=!wind;
    pressed(el('pair'),pair);
    pressed(el('four'),!pair);
    el('picks').hidden=!pair;
    picks.forEach((select,i)=>{select.value=choices[i]});
    pressed(el('values'),values);
    pressed(el('small'),small);
    el('back').hidden=!solo;
    el('back').textContent=pair?'← Show both':'← Show all four';
    el('hint').hidden=!!solo;
    seek.max=shot.frames-1;
    stage.classList.toggle('pair',pair&&!solo);
    stage.classList.toggle('single',!!solo);
    stage.classList.toggle('small',small)
  }
  async function mount(focusId){
    const current=++revision;
    cancelAnimationFrame(request);
    drawings=[];
    controls();
    const ids=visible(),wind=key==='wind';
    stage.setAttribute('aria-busy','true');
    el('notice').textContent='';
    try{
      // The shared risograph adapter also draws with the paper brush.
      const films=wind?await Promise.all(ids.map(transfer)):null;
      if(!wind)await Promise.all(four.map(brush));
      if(current!==revision)return;
      drawings=ids.map((id,i)=>drawing(id,films?.[i]));
      frameAt(frame);
      stage.replaceChildren(...drawings.map(d=>d.button));
      if(focusId)drawings.find(d=>d.button.dataset.id===focusId)?.button.focus({preventScroll:true});
      run(playing)
    }catch(e){
      if(current!==revision)return;
      drawings=[];
      stage.replaceChildren();
      run(false);
      el('notice').textContent=e.message+'. Check the local files and select a shot to retry.'
    }finally{
      if(current===revision)stage.setAttribute('aria-busy','false')
    }
  }

  el('source').href='https://github.com/rezics/art-direction/tree/v'+version;
  for(const button of el('shots').children){
    button.onclick=()=>{
      key=button.dataset.shot;
      frame=shots[key].hero;
      solo=null;pair=false;
      mount();save()
    }
  }
  picks.forEach((select,i)=>{
    for(const p of index)select.add(new Option(p.number+'  '+p.name,p.id));
    select.onchange=()=>{
      if(select.value===choices[1-i])choices[1-i]=choices[i];
      choices[i]=select.value;
      solo=null;
      mount();save()
    }
  });
  function layout(two){pair=two;solo=null;mount();save()}
  el('pair').onclick=()=>layout(true);
  el('four').onclick=()=>layout(false);
  el('back').onclick=()=>{const id=solo;solo=null;mount(id);save()};
  el('values').onclick=()=>{values=!values;mount();save()};
  el('small').onclick=()=>{small=!small;controls();save()};
  play.onclick=toggle;
  el('prev').onclick=()=>step(frame-1);
  el('next').onclick=()=>step(frame+1);
  speed.onchange=()=>{run(playing);save()};
  seek.oninput=()=>step(seek.valueAsNumber);
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'&&solo)el('back').click();
    else if(e.target.closest('select,input,a'))return;
    else if(e.key===' '&&!e.target.closest('button'))toggle();
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')step(frame+(e.key==='ArrowLeft'?-1:1));
    else return;
    e.preventDefault()
  });
  document.addEventListener('visibilitychange',()=>run(playing));
  reduced.addEventListener('change',()=>{if(reduced.matches){run(false);save()}});
  window.addEventListener('hashchange',restore);
  restore()
})();
