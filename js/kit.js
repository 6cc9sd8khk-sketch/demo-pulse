/* noise kit — общий движок анимаций для демо-сайтов студии noise.
   Подключение: gsap, ScrollTrigger, SplitText, lenis → kit.js → app.js сайта.
   Атрибуты:
   data-split            заголовок выезжает по словам (маска по строкам)
   data-split="chars"    по буквам
   data-scrub-words      слова проявляются по мере прокрутки
   data-up               плавно поднимается при появлении
   data-stagger          дети появляются по очереди
   data-img              фото раскрывается шторкой (обёртка с <img> внутри)
   data-parallax="0.15"  параллакс по Y (доля высоты)
   data-count="72"       счётчик (data-dec="1" — знаки после запятой)
   data-mag              магнитная кнопка
   data-cur="Текст"      курсор-кружок с подписью при наведении
   data-marquee          бегущая строка (внутри .mq-t, контент продублирован)
   data-line             линия рисуется слева направо (scaleX)
   Kit.ready(fn) — fn вызывается после шрифтов и (если есть) прелоадера. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
gsap.registerPlugin(ScrollTrigger,SplitText);
const K=window.Kit={$,$$,reduce,fine,lenis:null,_q:[],ready(fn){this._done?fn():this._q.push(fn)}};

/* плавный скролл */
if(!reduce&&window.Lenis){
  const l=K.lenis=new Lenis({duration:1.1,easing:t=>Math.min(1,1.001-Math.pow(2,-10*t))});
  l.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>l.raf(t*1000));gsap.ticker.lagSmoothing(0);
}
K.scrollTo=(t,o={})=>K.lenis?K.lenis.scrollTo(t,{duration:1.4,offset:o.offset||0}):(typeof t==='number'?scrollTo({top:t}):t.scrollIntoView());
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href');
  if(id==='#')return;const t=id==='#top'?0:$(id);if(t==null)return;e.preventDefault();K.scrollTo(t,{offset:+(a.dataset.offset||0)})});

/* курсор — быстрый: точка без задержки, кольцо почти без задержки */
function cursor(){
  if(!fine||reduce)return;
  const c=document.createElement('div');c.className='k-cur';c.innerHTML='<span></span>';
  const d=document.createElement('div');d.className='k-dot';
  document.body.append(c,d);document.documentElement.classList.add('k-has-cur');
  const lab=c.firstChild;
  const cx=gsap.quickTo(c,'x',{duration:.12,ease:'power2'}),cy=gsap.quickTo(c,'y',{duration:.12,ease:'power2'});
  addEventListener('mousemove',e=>{cx(e.clientX);cy(e.clientY);gsap.set(d,{x:e.clientX,y:e.clientY})},{passive:true});
  document.addEventListener('mouseover',e=>{const t=e.target.closest('[data-cur]');
    if(t){lab.textContent=t.dataset.cur;c.classList.add('big')}else c.classList.remove('big');
    c.classList.toggle('hov',!t&&!!e.target.closest('a,button,[role=button],label,select,input'))});
  document.addEventListener('mouseleave',()=>gsap.to([c,d],{opacity:0,duration:.2}));
  document.addEventListener('mouseenter',()=>gsap.to([c,d],{opacity:1,duration:.2}));
}
function magnets(){
  if(!fine||reduce)return;
  $$('[data-mag]').forEach(el=>{const k=+(el.dataset.mag||.3)||.3;const xt=gsap.quickTo(el,'x',{duration:.5,ease:'power3'}),yt=gsap.quickTo(el,'y',{duration:.5,ease:'power3'});
    el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect();xt((e.clientX-r.left-r.width/2)*k);yt((e.clientY-r.top-r.height/2)*k*1.2)});
    el.addEventListener('mouseleave',()=>gsap.to(el,{x:0,y:0,duration:.9,ease:'elastic.out(1,.4)'}))});
}

/* прогресс прокрутки */
function bar(){const b=$('.k-bar');if(b)gsap.to(b,{scaleX:1,ease:'none',scrollTrigger:{start:0,end:'max',scrub:.3}})}

/* анимации появления */
K.splits=[];
function reveals(){
  $$('[data-split]').forEach(el=>{const chars=el.dataset.split==='chars';
    const s=new SplitText(el,{type:chars?'lines,words,chars':'lines,words',mask:'lines'});K.splits.push(s);
    if(el.hasAttribute('data-manual'))return el._split=s;
    gsap.from(chars?s.chars:s.words,{yPercent:115,rotate:chars?0:3,duration:1.25,stagger:chars?.02:.055,ease:'expo.out',
      scrollTrigger:{trigger:el,start:'top 88%'}})});
  $$('[data-scrub-words]').forEach(el=>{const s=new SplitText(el,{type:'words'});
    gsap.set(s.words,{opacity:.13});
    gsap.to(s.words,{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:el,start:'top 80%',end:'bottom 45%',scrub:true}})});
  $$('[data-up]').forEach(el=>gsap.from(el,{y:+(el.dataset.up||40)||40,opacity:0,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 90%'}}));
  $$('[data-stagger]').forEach(el=>gsap.from(el.children,{y:40,opacity:0,duration:1.1,stagger:+(el.dataset.stagger||.08)||.08,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 88%'}}));
  $$('[data-img]').forEach(f=>{const img=f.querySelector('img,video,.k-img-in');const dir=f.dataset.img||'up';
    const from={up:'inset(100% 0 0 0)',down:'inset(0 0 100% 0)',left:'inset(0 100% 0 0)',right:'inset(0 0 0 100%)',center:'inset(50% 50% 50% 50%)'}[dir]||'inset(100% 0 0 0)';
    gsap.set(f,{clipPath:from});if(img)gsap.set(img,{scale:1.3});
    const tl=gsap.timeline({scrollTrigger:{trigger:f,start:'top 85%'}});
    tl.to(f,{clipPath:'inset(0% 0% 0% 0%)',duration:1.5,ease:'expo.inOut'});if(img)tl.to(img,{scale:1,duration:2,ease:'expo.out'},'<.15')});
  $$('[data-parallax]').forEach(el=>{const k=+el.dataset.parallax||.15;
    gsap.fromTo(el,{yPercent:-k*100},{yPercent:k*100,ease:'none',scrollTrigger:{trigger:el.parentElement,start:'top bottom',end:'bottom top',scrub:true}})});
  $$('[data-count]').forEach(el=>{const to=+el.dataset.count,dec=+(el.dataset.dec||0),o={v:0};el.textContent=(0).toFixed(dec);
    ScrollTrigger.create({trigger:el,start:'top 92%',once:true,onEnter:()=>gsap.to(o,{v:to,duration:2.2,ease:'power3.out',onUpdate:()=>el.textContent=o.v.toFixed(dec).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,' ')})})});
  $$('[data-line]').forEach(el=>gsap.fromTo(el,{scaleX:0},{scaleX:1,transformOrigin:'left',duration:1.6,ease:'expo.inOut',scrollTrigger:{trigger:el,start:'top 92%'}}));
  $$('[data-marquee]').forEach(m=>{const t=m.querySelector('.mq-t');if(!t)return;const dir=m.dataset.marquee==='rev'?1:-1;
    const tw=gsap.fromTo(t,{xPercent:dir<0?0:-50},{xPercent:dir<0?-50:0,duration:+(m.dataset.speed||32),ease:'none',repeat:-1});
    let calm;ScrollTrigger.create({trigger:m,start:'top bottom',end:'bottom top',onUpdate:s=>{const v=s.getVelocity();
      tw.timeScale(gsap.utils.clamp(-6,6,v/220||1));gsap.set(t,{skewX:gsap.utils.clamp(-7,7,-v/300)});
      calm&&calm.kill();calm=gsap.delayedCall(.15,()=>{gsap.to(tw,{timeScale:s.direction>0?1:-1,duration:1});gsap.to(t,{skewX:0,duration:.6})})}})});
}
function staticAll(){$$('[data-img]').forEach(f=>f.style.clipPath='none');$$('[data-count]').forEach(el=>el.textContent=el.dataset.count)}

/* запуск: шрифты → reveals → очередь */
K.boot=()=>{
  cursor();magnets();
  if(reduce){staticAll();}else{bar();reveals();}
  K._done=true;K._q.forEach(f=>f());K._q=[];
  ScrollTrigger.refresh();
};
let booted=false;const go=()=>{if(booted)return;booted=true;K.boot()};
K.hold=false; // сайт может выставить Kit.hold=true и вызвать Kit.release() после прелоадера
const auto=()=>{if(!K.hold)go()};
document.fonts.ready.then(()=>setTimeout(auto,30));setTimeout(auto,2500);
K.release=go;
K.stop=()=>K.lenis&&K.lenis.stop();K.start=()=>K.lenis&&K.lenis.start();
addEventListener('load',()=>ScrollTrigger.refresh());
})();
