/* PULSE — «Зоны пульса» */
(()=>{
const {$,$$,reduce,fine}=Kit;
Kit.hold=!reduce;
const fmt=n=>Math.round(n).toLocaleString('ru-RU');

/* кардиограмма: path с ударами через каждые period px */
function ecgPath(W,H,period,amp=1){const y=H/2;let d=`M0 ${y}`;
  for(let x=0;x<W;x+=period){const s=Math.min(1,period/120);
    d+=` L${x+period*.42} ${y} L${x+period*.46} ${y-H*.12*amp} L${x+period*.5} ${y} L${x+period*.53} ${y} L${x+period*.56} ${y-H*.42*amp} L${x+period*.6} ${y+H*.36*amp} L${x+period*.64} ${y} L${x+period*.72} ${y} L${x+period*.78} ${y-H*.1*amp} L${x+period*.84} ${y} L${x+period} ${y}`}
  return d}

/* ---------- шапка ---------- */
const hd=$('#hd');let y0=0;
addEventListener('scroll',()=>{const y=scrollY;hd.classList.toggle('sc',y>40);hd.classList.toggle('off',y>y0&&y>500);y0=y},{passive:true});

/* ---------- расписание ---------- */
const D=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const C=[['Никита','Функционал','Бокс','p3'],['Ирина','Йога','Пилатес','p2'],['Максим','Бокс','Функционал','p9'],['Даша','Пилатес','Йога','p11']];
const T=['07:30','09:00','12:00','18:00','19:30','21:00'];
let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
const SL=D.map(()=>T.filter(()=>rnd()>.3).map(t=>{const c=C[Math.floor(rnd()*4)];const ty=c[1+Math.floor(rnd()*2)];const b=Math.floor(rnd()*11);return {t,ty,c:c[0],b,cap:10,dur:ty==='Йога'?'75 мин':'55 мин'}}));
let day=0,flt='all';
const days=$('#days'),slots=$('#slots');
days.innerHTML=D.map((d,i)=>`<button type="button" role="tab" aria-selected="${!i}" class="${i?'':'on'}" data-d="${i}">${d}</button>`).join('');
function render(anim){const L=SL[day];
  slots.innerHTML=L.map((s,i)=>`<div class="sl${flt!=='all'&&s.ty!==flt?' hide':''}"><span class="t">${s.t}</span><div><div class="nm">${s.ty}</div><div class="tr">${s.dur} · тренер ${s.c}</div></div><div class="sp">Мест: <b>${s.cap-s.b}</b> из ${s.cap}<div class="bar"><i style="transform:scaleX(${s.b/s.cap})"></i></div></div><span class="tr">Зал ${i%2+1}</span><button type="button" data-i="${i}" ${s.b>=s.cap?'disabled':''}>${s.b>=s.cap?'Мест нет':'Записаться'}</button></div>`).join('');
  const vis=$$('.sl:not(.hide)',slots);$('#empty').hidden=!!vis.length;
  if(anim&&!reduce){gsap.from(vis,{x:-40,opacity:0,duration:.6,stagger:.05,ease:'expo.out'});gsap.from($$('.bar i',slots),{scaleX:0,duration:1,ease:'expo.out',stagger:.05})}}
days.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;day=+b.dataset.d;days.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});render(true)});
$('#flt').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;flt=b.dataset.f;$$('#flt button').forEach(x=>x.classList.toggle('on',x===b));render(true)});
let picked=null;
slots.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const s=SL[day][+b.dataset.i];picked=`${s.ty}, ${D[day]} ${s.t}, тренер ${s.c}`;
  $('#cls').textContent=picked;$('#ctx').textContent='Вы выбрали: '+picked+'. Оставьте контакты — и место ваше.';
  b.textContent='✓ Выбрано';Kit.scrollTo($('#cta'));setTimeout(()=>$('#nm').focus({preventScroll:true}),1300)});
render(false);

/* ---------- тренеры ---------- */
$('#coaches').innerHTML=C.map(([n,a,b,img])=>`<article class="co" data-cur="${a}"><div class="ph"><img src="img/${img}.webp" alt="Тренер ${n}" loading="lazy"><span class="tag">${a}</span></div><h3>${n}</h3><p>${a} · ${b}</p><svg viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path d="${ecgPath(400,24,100,.9)}"/></svg></article>`).join('');

/* ---------- абонементы ---------- */
const PL=[['Старт',['8 тренировок в месяц','Любые направления','Заморозка 7 дней']],['Безлимит',['Без ограничений','Персональный план','Заморозка 14 дней','Гостевой визит ×2'],1],['Утро',['Тренировки до 12:00','Любые направления','Заморозка 7 дней']]];
const PR={1:[6900,9900,5900],0:[66200,95000,56600]};let prev=PR[1].slice();
function plans(m,anim){$('#plans').innerHTML=PL.map(([n,l,h],i)=>`<article class="pln${h?' hot':''}"><h3>${n}</h3><div class="p"><span class="pv">${fmt(PR[m][i])}</span></div><small>₽ / ${m==1?'месяц':'год'}</small><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul><a class="btn${h?'':' d'}" href="#cta" data-mag><span>Купить</span><i>→</i></a></article>`).join('');
  if(anim&&!reduce){$$('.pv').forEach((el,i)=>{const o={v:prev[i]};gsap.to(o,{v:PR[m][i],duration:.9,ease:'power3.out',onUpdate:()=>el.textContent=fmt(o.v)})});
    gsap.from('.pln',{y:30,duration:.6,stagger:.06,ease:'back.out(2)'})}
  prev=PR[m].slice()}
plans(1,false);
const tg=$('#tg'),tgp=$('#tgp');const pill=(b,a)=>gsap.to(tgp,{x:b.offsetLeft-4,width:b.offsetWidth,duration:a?.5:0,ease:'expo.out'});
Kit.ready(()=>pill(tg.querySelector('.on')));addEventListener('resize',()=>pill(tg.querySelector('.on')));
tg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.classList.contains('on'))return;tg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));pill(b,true);plans(b.dataset.m,true)});

/* ---------- форма ---------- */
$('#f').addEventListener('submit',e=>{e.preventDefault();let ok=true;
  e.target.querySelectorAll('[required]').forEach(i=>{const b=!i.value.trim();i.classList.toggle('err',b);if(b)ok=false});
  if(!ok)return;e.target.hidden=true;const o=$('#ok');o.hidden=false;if(picked)$('#okt').textContent='Записали: '+picked+'. Приходи за 10 минут до начала.';ScrollTrigger.refresh();
  if(!reduce)gsap.from(o.querySelector('h3'),{scale:1.6,opacity:0,duration:.6,ease:'back.out(3)'})});

/* ---------- кардиограмма героя ---------- */
const ep=$('#ecgp');ep.setAttribute('d',ecgPath(1600,200,400));
const ze=$('#zecg');ze.setAttribute('d',ecgPath(1600,120,9000/90));
gsap.set('#hbig',{xPercent:-50,yPercent:-50});
/* бесконечные анимации работают только пока видны */
function vis(el,tw){new IntersectionObserver(e=>e[0].isIntersecting?tw.play():tw.pause()).observe(el);return tw}

if(reduce){$('#pl').remove();return}

const EL=ep.getTotalLength();
gsap.set(ep,{strokeDasharray:`${EL*.32} ${EL}`,strokeDashoffset:EL*.32});

/* ---------- прелоадер: пульс появляется ---------- */
const hs=new SplitText('#hh',{type:'chars'});
gsap.set(hs.chars,{yPercent:100,opacity:0});
gsap.set(['.hd','.hu'],{opacity:0,y:24});
gsap.set('.hero-ph',{clipPath:'inset(0 0 100% 0)'});
gsap.set('#hbig',{scale:.6,opacity:0});
Kit.stop();
const plp=$('#plp'),PLL=plp.getTotalLength(),n={v:0},pln=$('#pln');
gsap.set(plp,{strokeDasharray:PLL,strokeDashoffset:PLL});
gsap.timeline()
 .to(plp,{strokeDashoffset:0,duration:1.3,ease:'power2.inOut'})
 .to(n,{v:72,duration:1.3,ease:'power2.inOut',onUpdate:()=>pln.textContent=Math.round(n.v)},0)
 .to('#pl',{backgroundColor:'#FF2E2E',duration:.12},'+=.1').to('#pl',{backgroundColor:'#0A0A0A',duration:.3})
 .to('#pl',{clipPath:'inset(0 0 100% 0)',duration:.9,ease:'expo.inOut'})
 .add(()=>{$('#pl').remove();Kit.start();Kit.release();intro()},'-=.5');

let bpmNow=72;const bpmH=$('#bpmh');
function intro(){
  gsap.timeline()
   .to(hs.chars,{yPercent:0,opacity:1,duration:.9,stagger:.025,ease:'expo.out'})
   .to('#hbig',{scale:1,opacity:1,duration:1.4,ease:'expo.out'},0)
   .to('.hero-ph',{clipPath:'inset(0 0 0% 0)',duration:1.3,ease:'expo.inOut'},.1)
   .to(['.hd','.hu'],{opacity:1,y:0,duration:1,stagger:.08,ease:'expo.out'},.3);
  heart();
  vis(ep.ownerSVGElement,gsap.to(ep,{strokeDashoffset:-EL,duration:2.6,ease:'none',repeat:-1}));
}
/* сердцебиение: большие буквы и фото пульсируют в такт */
function heart(){const p=60/bpmNow;
  gsap.timeline({onComplete:heart})
   .to('#hbig',{scale:1.035,duration:p*.12,ease:'power2.out'}).to('#hbig',{scale:1,duration:p*.18,ease:'power2.in'})
   .to('#hbig',{scale:1.02,duration:p*.1,ease:'power2.out'}).to('#hbig',{scale:1,duration:p*.2,ease:'power2.in'})
   .to({},{duration:p*.4});}

Kit.ready(()=>{
gsap.to('.hero-in',{y:-60,opacity:.4,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}});
gsap.to('.hero-ph img',{scale:1.15,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}});

/* ---------- зоны пульса: горизонтально + bpm растёт ---------- */
const tr=$('#ztr'),bpm=$('#bpm'),zname=$('#zname'),znp=$('#znp');
const dist=()=>Math.max(0,tr.scrollWidth-innerWidth);
const ZN=[[0,'зона восстановления'],[.3,'аэробная зона'],[.6,'зона выносливости'],[.85,'максимум']];
let lastB=0;
const hz=gsap.to(tr,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:znp,start:'top top',end:()=>'+='+Math.max(dist(),innerHeight)*1.1,pin:true,scrub:.6,invalidateOnRefresh:true,
  onUpdate:s=>{const p=s.progress,b=Math.round(90+p*85);
    if(b!==lastB){lastB=b;bpm.textContent=b;bpmNow=b;bpmH.textContent=b;
      ze.setAttribute('d',ecgPath(1600,120,9000/b,.6+p*.5));
      zname.textContent=ZN.filter(z=>p>=z[0]).pop()[1];
      znp.style.background=`rgb(${10+p*60|0},${10-p*4|0},${10-p*4|0})`}},
  onLeave:()=>{bpmNow=72;bpmH.textContent=72},onLeaveBack:()=>{bpmNow=72;bpmH.textContent=72}}});
$$('.zc').forEach(c=>gsap.from(c,{y:80,rotate:4,opacity:.3,ease:'none',scrollTrigger:{trigger:c,containerAnimation:hz,start:'left right',end:'left 55%',scrub:true}}));
const ZL=ze.getTotalLength();gsap.set(ze,{strokeDasharray:`${ZL*.4} ${ZL}`});
vis(ze.ownerSVGElement,gsap.fromTo(ze,{strokeDashoffset:ZL*.4},{strokeDashoffset:-ZL,duration:3,ease:'none',repeat:-1}));

/* расписание */
gsap.from('.sl:not(.hide)',{x:-60,opacity:0,duration:.9,stagger:.06,ease:'expo.out',scrollTrigger:{trigger:'#slots',start:'top 85%'}});
gsap.from('.bar i',{scaleX:0,duration:1.4,stagger:.06,ease:'expo.out',scrollTrigger:{trigger:'#slots',start:'top 85%'}});

/* тренеры */
gsap.from('.co',{y:100,opacity:0,duration:1.2,stagger:.1,ease:'expo.out',scrollTrigger:{trigger:'#coaches',start:'top 85%'}});
/* абонементы */
gsap.from('.pln',{y:100,opacity:0,duration:1.2,stagger:.1,ease:'expo.out',scrollTrigger:{trigger:'#plans',start:'top 85%'}});
/* заявка */
gsap.fromTo('.cta-bg img',{scale:1.25},{scale:1,ease:'none',scrollTrigger:{trigger:'.cta',start:'top bottom',end:'bottom top',scrub:true}});
/* подвал: буквы бьются как пульс */
const fb=new SplitText('#ftb',{type:'chars'});
gsap.from(fb.chars,{yPercent:100,opacity:0,duration:1,stagger:.06,ease:'expo.out',scrollTrigger:{trigger:'.ft',start:'top 90%'}});
fb.chars.forEach(c=>c.addEventListener('mouseenter',()=>gsap.fromTo(c,{scaleY:1.25,color:'#FF2E2E'},{scaleY:1,color:'#F5F5F2',transformOrigin:'50% 100%',duration:.6,ease:'elastic.out(1,.3)'})));
});
})();
