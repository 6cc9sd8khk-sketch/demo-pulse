/* PULSE — экран зала: пульс каждого из десяти. Скролл проигрывает 50 минут тренировки. */
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rub=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₽';
const plur=(n,f)=>{const a=Math.abs(n)%100,b=a%10;return f[a>10&&a<20?2:b>1&&b<5?1:b===1?0:2]};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const HEART='<svg viewBox="0 0 32 30" aria-hidden="true"><path d="M16 29 3.2 16.2A8 8 0 0 1 16 5.3a8 8 0 0 1 12.8 10.9z"/></svg>';
const ZC=['var(--z1)','var(--z2)','var(--z3)','var(--z4)','var(--z5)'];
const ZN=['разминка','лёгкая','аэробная','интенсивная','максимум'];
const zoneOf=pc=>pc<.6?0:pc<.7?1:pc<.8?2:pc<.9?3:4;

/* ---------- группа: 9 человек ---------- */
// [имя, возраст, пульс в покое, отклик на нагрузку, сдвиг]
const P=[['Оля',24,66,.95,.3],['Дима',31,62,1.13,1.1],['Катя',28,70,1.04,2.2],['Артём',35,58,.84,.7],['Лена',42,64,.97,3.1],
         ['Саша',19,60,.86,1.9],['Марина',38,68,1.0,2.7],['Игорь',45,63,.93,.2],['Вика',26,72,1.02,1.5]]
 .map(([n,age,rest,k,o])=>({n,age,rest,k,o,max:Math.round(208-.7*age)}));
/* общая нагрузка группы по минутам (доля резерва пульса) */
function load(t){
  if(t<8)return .2+.34*(t/8)+.02*Math.sin(t*2.3);
  if(t<22)return .6+.07*Math.sin((t-8)*2*Math.PI/3.5);
  if(t<40){const w=(t-22)%1;return .7+.04*(t-22)/18+(w<.667?.14*Math.sin(w/.667*Math.PI):-.06*Math.sin((w-.667)/.333*Math.PI));}
  if(t<44)return .9+.03*Math.sin(t*3);
  return .18+.72*Math.exp(-(t-44)/1.9);
}
const bpmOf=(p,t)=>Math.round(p.rest+(p.max-p.rest)*clamp(load(t)*p.k+.03*Math.sin(t*1.7+p.o*2),.04,1));
const PH=[{a:0,b:8,s:'Разминка',h:'Разминка',p:'Суставы, лёгкое кардио, техника. Пульс поднимается до 110–120: тело просыпается, никто не геройствует.'},
  {a:8,b:22,s:'Сила',h:'Силовой блок',p:'Гири, TRX, собственный вес. Зелёная зона: работаем всерьёз, но говорить ещё можно.'},
  {a:22,b:40,s:'Интервалы',h:'Интервалы 40/20',p:'40 секунд работы, 20 отдыха. У каждого своя оранжевая и красная зона — тренер смотрит на экран и подсказывает по имени.'},
  {a:40,b:44,s:'Финишер',h:'Финишер',p:'Четыре минуты на максимум. Кто-то в красной, кто-то держится в оранжевой — и это нормально.'},
  {a:44,b:50,s:'Заминка',h:'Заминка',p:'Растяжка и дыхание. Пульс опускается, а настроение — нет.'}];
const MSG=[[-1,-1,'Через две минуты начинаем. Десятое место ещё свободно.'],[1,-1,'Привет! Пять минут разогреваемся, никто не геройствует.'],
  [9.5,3,'Артём, ты в синей — бери гирю потяжелее.'],[15,4,'Лена, отличная техника. Держи этот темп.'],
  [24.5,1,'Дима, ты в красной уже две минуты. Пропусти раунд, выдохни.'],[30.5,2,'Катя, ещё двадцать секунд — и отдых!'],
  [36.5,5,'Саша, вижу, что легко. Плюс пять приседаний.'],[41,-1,'Последняя минута. Все, кто в оранжевой, — молодцы.'],
  [46,-1,'Дышим. Пульс вниз, плечи вниз.'],[49.5,-1,'Спасибо! В четверг в 19:30 снова тут.']];

/* итоги тренировки — считаем по той же модели */
const SUM=(()=>{let s=0,n=0,red=0;for(let t=0;t<50;t+=.25)P.forEach(p=>{const b=bpmOf(p,t);s+=b;n++;if(b/p.max>=.9)red+=.25;});
  const avg=Math.round(s/n);return {avg,red:Math.round(red/P.length),kcal:Math.round(50*(.1*avg-4)/10)*10};})();

/* ---------- экран ---------- */
const tiles=$('#tiles'),scrT=$('#scrT'),scrMsg=$('#scrMsg'),scrEnd=$('#scrEnd'),bar=$('#scrBar');
tiles.innerHTML=P.map((p,i)=>`<div class="tile" data-i="${i}"><div class="n">${p.n}<small>${p.age}</small></div><div class="b">${HEART}<span>${p.rest}</span></div><div class="z"><span>${ZN[0]}</span><span class="pc"></span></div><i class="bar"></i></div>`).join('')+
  `<div class="tile free" id="free"><div class="n">Место 10</div><div class="b">Свободно</div><div class="z"><span>первая — бесплатно</span></div></div>`;
$('#free').addEventListener('click',()=>{location.hash='#cta';});
bar.innerHTML=PH.map(ph=>`<div style="flex:${ph.b-ph.a}"><b></b><span>${ph.s}</span></div>`).join('');
const TL=$$('.tile[data-i]',tiles),BS=$$('div',bar);
const shown=P.map(p=>p.rest);
function paintTile(i,b){
  const p=P[i],el=TL[i],pc=b/p.max,z=zoneOf(pc);
  if(shown[i]!==b){shown[i]=b;el.querySelector('.b span').textContent=b;el.style.setProperty('--beat',(60/b).toFixed(3)+'s');}
  el.style.setProperty('--zc',ZC[z]);el.style.setProperty('--w',Math.round(pc*100)+'%');
  el.querySelector('.z span').textContent=ZN[z];el.querySelector('.pc').textContent=Math.round(pc*100)+'%';
}
const mm=t=>{const s=Math.round(t*60);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
let msgI=-2;
function setMsg(i){
  if(i===msgI)return;msgI=i;const m=MSG[i];
  scrMsg.innerHTML=`<b>Никита:</b>${esc(m[2])}`;
  TL.forEach((el,k)=>el.classList.toggle('hl',k===m[1]));
  if(!RM){scrMsg.classList.remove('sw');void scrMsg.offsetWidth;scrMsg.classList.add('sw');}
}

/* ---------- сцена ---------- */
const cls=$('#top'),heroC=$('#heroC'),ph=$('#ph'),phM=$('#phM'),phH=$('#phH'),phP=$('#phP'),phB=$('#phB');
$('#clsList').innerHTML=PH.map(p=>`<li>${p.a}–${p.b} минута. ${p.h}. ${p.p}</li>`).join('')+`<li>Итог: средний пульс группы ${SUM.avg}, около ${SUM.kcal} килокалорий.</li>`;
const P0=.05,P1=.93;let tNow=-1,stage='',phI=-1;
function setStage(s){
  if(s===stage)return;stage=s;
  const hero=s==='pre';
  heroC.classList.toggle('off',!hero);ph.classList.toggle('on',!hero);
  heroC.inert=!hero;ph.inert=hero;ph.setAttribute('aria-hidden',String(hero));
  phB.hidden=s!=='end';phB.tabIndex=s==='end'?0:-1;
  scrEnd.hidden=s!=='end';
  if(s==='end'){scrEnd.innerHTML=`<h3>Тренировка окончена</h3><p>Девять человек, девять разных пульсов. Тренер видел каждого.</p><dl><div><dt>Средний пульс</dt><dd>${SUM.avg}</dd></div><div><dt>В красной зоне</dt><dd>${SUM.red} мин</dd></div><div><dt>Сожгли</dt><dd>≈${SUM.kcal} ккал</dd></div></dl>`;
    phM.textContent='50 минут из 50';phH.textContent='Готово. Все живы.';phP.textContent='Каждый работал в своей зоне: новичок и человек с пятилетним стажем — в одной группе, но не на одной нагрузке. Десятое место всё ещё свободно.';phI=-1;}
}
function clsUpdate(){
  const r=cls.getBoundingClientRect(),tot=cls.offsetHeight-innerHeight,p=clamp(-r.top/tot,0,1);
  if(p<P0){setStage('pre');if(tNow!==-1){tNow=-1;scrT.textContent='19:28';BS.forEach(d=>{d.style.setProperty('--f','0%');d.classList.remove('on');});P.forEach((x,i)=>paintTile(i,x.rest+4));setMsg(0);}return;}
  if(p>P1){setStage('end');tNow=50;return;}
  setStage('class');
  const t=Math.min(50,(p-P0)/(P1-P0)*50);
  if(Math.abs(t-tNow)<.02)return;tNow=t;
  scrT.textContent=mm(t);
  P.forEach((x,i)=>paintTile(i,bpmOf(x,t)));
  PH.forEach((q,k)=>{const f=clamp((t-q.a)/(q.b-q.a),0,1);BS[k].style.setProperty('--f',(f*100).toFixed(1)+'%');BS[k].classList.toggle('on',t>=q.a&&t<q.b);});
  let mi=1;MSG.forEach((m,k)=>{if(k&&t>=m[0])mi=k;});setMsg(mi);
  const k=PH.findIndex(q=>t<q.b);const pk=k<0?4:k;
  phM.textContent=`Минута ${Math.min(50,Math.floor(t)+1)} из 50`;
  if(pk!==phI){phI=pk;phH.textContent=PH[pk].h;phP.textContent=PH[pk].p;}
}
/* пока тренировка не началась — пульс в покое чуть гуляет */
P.forEach((x,i)=>paintTile(i,x.rest+4));setMsg(0);scrT.textContent='19:28';
if(!RM)setInterval(()=>{if(stage!=='pre')return;const r=cls.getBoundingClientRect();if(r.bottom<0)return;P.forEach((x,i)=>paintTile(i,x.rest+2+Math.round(Math.random()*5)));},1400);

/* ---------- направления ---------- */
const DIR=[{n:'Йога',bpm:95,min:75,tr:'Ирина',t:'Мобильность, дыхание и баланс. 75 минут, после которых спина говорит спасибо.'},
  {n:'Пилатес',bpm:115,min:55,tr:'Ирина',t:'Глубокие мышцы и здоровая спина. Медленно, но завтра вы почувствуете каждую мышцу.'},
  {n:'Функционал',bpm:150,min:50,tr:'Никита',t:'Сила и выносливость. Интервалы, гири, канаты и собственный вес — та самая тренировка с экрана выше.'},
  {n:'Бокс',bpm:170,min:60,tr:'Алёна',t:'Техника, лапы, кардио и снятие стресса. Перчатки дадим — свои не нужны.'}];
const DZ=b=>b<90?0:b<110?1:b<130?2:b<160?3:4,DZN=['восстановление','лёгкая зона','аэробная зона','зона выносливости','максимум'];
const znR=$('#znR'),znMk=$('#znMk'),znCard=$('#znCard'),znHeart=$('#znHeart');
znMk.innerHTML=DIR.map((d,i)=>`<button type="button" data-i="${i}" style="left:${((d.bpm-70)/120*100).toFixed(2)}%" aria-pressed="false">${d.n}</button>`).join('');
let dirI=-1;
function znUpdate(){
  const b=+znR.value,z=DZ(b);
  $('#znV').textContent=b;$('#znZ').textContent=DZN[z];
  znHeart.style.setProperty('--zc',ZC[z]);znHeart.style.setProperty('--beat',(60/b).toFixed(3)+'s');
  znR.setAttribute('aria-valuetext',`${b} ударов в минуту, ${DZN[z]}`);
  let best=0;DIR.forEach((d,i)=>{if(Math.abs(d.bpm-b)<Math.abs(DIR[best].bpm-b))best=i;});
  if(best!==dirI){dirI=best;const d=DIR[best];
    $$('button',znMk).forEach((x,i)=>x.setAttribute('aria-pressed',String(i===best)));
    const nx=nextOf(d.n);
    znCard.innerHTML=`<h3>${d.n}</h3><p class="zn-meta">Около ${d.bpm} ударов в минуту, ${d.min} минут. Ведёт ${d.tr}.</p><p>${d.t}</p><p>${nx}</p><button type="button" class="btn" data-go="${d.n}">Смотреть в расписании</button>`;}
}
znR.addEventListener('input',znUpdate);
znMk.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;znR.value=DIR[+b.dataset.i].bpm;znUpdate();});
znCard.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(!b)return;fc=b.dataset.go;drawFl();drawSlots();$('#sch').scrollIntoView({behavior:RM?'auto':'smooth'});});

/* ---------- расписание ---------- */
const DN=['Вс','Пн','Вт','Ср','Чт','Пт','Сб'],DNF=['воскресенье','понедельник','вторник','среду','четверг','пятницу','субботу'];
const TR={'Функционал':'Никита','Бокс':'Алёна','Йога':'Ирина','Пилатес':'Ирина'},DUR={'Функционал':50,'Бокс':60,'Йога':75,'Пилатес':55};
const ZD={'Йога':'var(--z2)','Пилатес':'var(--z3)','Функционал':'var(--z4)','Бокс':'var(--z5)'};
const WK=[['07:30','Функционал'],['09:00','Йога'],['12:00','Пилатес'],['18:00','Бокс'],['19:30','Функционал'],['21:00','Йога']];
const WE=[['10:00','Йога'],['12:00','Функционал'],['17:00','Бокс']];
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967295};
const today=new Date();today.setHours(0,0,0,0);
const DAYS=[...Array(7)].map((_,i)=>{const d=new Date(today);d.setDate(d.getDate()+i);return d});
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function daySlots(d){
  const we=d.getDay()===0||d.getDay()===6,list=we?WE:WK.map(([t,n],i)=>[t,i===1||i===2?(d.getDay()%2?n:(n==='Йога'?'Пилатес':'Йога')):i===3&&d.getDay()===3?'Функционал':n]);
  return list.map(([t,n])=>{const key=iso(d)+'|'+t,taken=hash(key+'f')>.86?10:2+Math.floor(hash(key)*7.99);return {key,d,t,n,taken}});
}
const BK=new Set();let dayI=0,fc='Все';
const isPast=s=>{if(s.d.getTime()!==today.getTime())return false;const [h,m]=s.t.split(':').map(Number),n=new Date();return n.getHours()*60+n.getMinutes()>h*60+m-15};
function nextOf(n){
  for(const d of DAYS)for(const s of daySlots(d)){if(s.n!==n||isPast(s))continue;const free=10-s.taken-(BK.has(s.key)?1:0);if(free<=0)continue;
    const dl=d.getTime()===today.getTime()?'сегодня':d.getTime()-today.getTime()===864e5?'завтра':'в '+DNF[d.getDay()];
    return `Ближайшая — ${dl} в ${s.t}, ${free===1?'осталось одно место':'свободно '+free+' '+plur(free,['место','места','мест'])}.`;}
  return 'На этой неделе мест нет — запишем в лист ожидания.';
}
$('#days').innerHTML=DAYS.map((d,i)=>`<button type="button" role="tab" aria-selected="${!i}" data-i="${i}"><b>${i===0?'Сегодня':i===1?'Завтра':DN[d.getDay()]}</b><small>${DN[d.getDay()]}, ${d.getDate()}</small></button>`).join('');
$('#days').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;dayI=+b.dataset.i;$$('#days button').forEach(x=>x.setAttribute('aria-selected',String(x===b)));drawSlots();});
function drawFl(){$('#fl').innerHTML=['Все',...DIR.map(d=>d.n)].map(n=>`<button type="button" aria-pressed="${n===fc}"${n!=='Все'?` style="--zc:${ZD[n]}"`:''}>${n!=='Все'?'<i></i>':''}${n}</button>`).join('');}
$('#fl').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fc=b.textContent;drawFl();drawSlots();});
function drawSlots(){
  const L=daySlots(DAYS[dayI]).filter(s=>fc==='Все'||s.n===fc);
  $('#slots').innerHTML=L.length?L.map(s=>{
    const me=BK.has(s.key),taken=s.taken+(me?1:0),free=10-taken,past=isPast(s);
    const dots=[...Array(10)].map((_,k)=>k<s.taken?'<i></i>':me&&k===s.taken?'<i class="y"></i>':'<i class="f"></i>').join('');
    const st=past?'уже идёт или прошла':me?(free===0?'вы — десятый, группа собрана':`место ваше, свободно ещё ${free}`):free===0?'мест нет':free===1?'осталось одно место':`свободно ${free} из 10`;
    const bt=past?'<button type="button" class="bk" disabled>Прошла</button>':me?`<button type="button" class="bk on" data-k="${s.key}" aria-label="Отменить запись: ${s.n}, ${s.t}">Место ваше ✓</button>`:free===0?'<button type="button" class="bk" disabled>Мест нет</button>':`<button type="button" class="bk" data-k="${s.key}" aria-label="Записаться: ${s.n}, ${s.t}">Записаться</button>`;
    return `<li class="slot" style="--zc:${ZD[s.n]}"><span class="t">${s.t}</span><h3><i></i>${s.n}</h3><span class="m">${TR[s.n]}, ${DUR[s.n]} минут</span><div class="s"><span class="seats" aria-hidden="true">${dots}</span><small>${st}</small></div>${bt}</li>`;}).join('')
    :'<li class="empty">В этот день таких тренировок нет. Выберите другой день или направление.</li>';
}
$('#slots').addEventListener('click',e=>{const b=e.target.closest('.bk[data-k]');if(!b)return;const k=b.dataset.k;
  if(BK.has(k))BK.delete(k);else BK.add(k);drawSlots();fillSel(BK.has(k)?k:null);dirI=-1;znUpdate();
  const nb=$(`.bk[data-k="${CSS.escape(k)}"]`);if(nb)nb.focus();});
const slotByKey=k=>{const [ds,t]=k.split('|');const d=DAYS.find(x=>iso(x)===ds);return daySlots(d).find(s=>s.t===t)};
const MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],DNN=['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
const slotLabel=s=>{const dt=s.d.getDate()+' '+MON[s.d.getMonth()],dl=s.d.getTime()===today.getTime()?'сегодня, '+dt:s.d.getTime()-today.getTime()===864e5?'завтра, '+dt:DNN[s.d.getDay()]+' '+dt;return `${s.n}, ${dl}, ${s.t}`};
function fillSel(sel){
  const fs=$('#fs'),cur=sel||fs.value;
  fs.innerHTML='<option value="">Любая — подберём время</option>'+[...BK].map(k=>`<option value="${k}">${slotLabel(slotByKey(k))} (${TR[slotByKey(k).n]})</option>`).join('');
  if(BK.has(cur))fs.value=cur;
}
drawFl();drawSlots();znUpdate();

/* ---------- тренеры ---------- */
const CO=[{n:'Никита',img:'c-nikita',d:'Функционал',r:54,y:9,q:'Я не считаю повторы — смотрю на пульс. Если вы в красной зоне дольше двух минут, я скажу выдохнуть. Если в синей — добавлю.'},
  {n:'Ирина',img:'c-irina',d:'Йога и пилатес',r:58,y:11,q:'Пульс на йоге около девяноста. Это не мало. Это ровно столько, чтобы потом уснуть без телефона.'},
  {n:'Алёна',img:'c-alena',d:'Бокс',r:61,y:7,q:'Первые три тренировки — стойка и удар. Потом лапы. Злость оставляете в зале, домой идёте добрыми.'}];
$('#coG').innerHTML=CO.map(c=>`<article class="co"><div class="im"><img src="img/${c.img}.webp" width="720" height="960" alt="Тренер ${c.n}" loading="lazy" decoding="async"><span class="rt" style="--beat:${(60/c.r).toFixed(3)}s">${HEART}<span>пульс в покое</span><b>${c.r}</b></span></div><h3>${c.n}</h3><p class="d">${c.d}. Тренирует ${c.y} ${plur(c.y,['год','года','лет'])}.</p><blockquote>«${c.q}»</blockquote></article>`).join('');

/* ---------- абонементы ---------- */
const PL=[{n:'Старт',l:['8 тренировок в месяц','Любые направления','Заморозка 7 дней'],v:8},
  {n:'Безлимит',l:['Сколько хотите тренировок','Персональный план по пульсу','Заморозка 14 дней','Два гостевых визита для друзей'],v:12,hot:1},
  {n:'Утро',l:['Без ограничений до 12:00','Любые направления','Заморозка 7 дней'],v:10}];
const PR={1:[6900,9900,5900],0:[66200,95000,56600]};let pm=1;
function drawPlans(){
  $('#plans').innerHTML=PL.map((p,i)=>{const v=PR[pm][i],per=pm?`${p.hot?'При 12 визитах — ':p.n==='Утро'?'При 10 визитах — ':''}${rub(v/p.v)} за тренировку`:`${rub(v/12)} в месяц`;
    return `<article class="pl${p.hot?' hot':''}">${p.hot?'<span class="tag">Берут чаще всего</span>':''}<h3>${p.n}</h3><p class="p">${rub(v).replace(' ₽','')}<small>₽ за ${pm?'месяц':'год'}</small></p><p class="per">${per}</p><ul>${p.l.map(x=>`<li>${x}</li>`).join('')}</ul><a class="btn" href="#cta" data-p="${i}">Выбрать «${p.n}»</a></article>`;}).join('');
}
$$('.pt button').forEach(b=>b.addEventListener('click',()=>{pm=+b.dataset.m;$$('.pt button').forEach(x=>x.setAttribute('aria-checked',String(x===b)));drawPlans();}));
$('#plans').addEventListener('click',e=>{const a=e.target.closest('[data-p]');if(!a)return;const p=PL[+a.dataset.p];
  const fp=$('#fmPl');fp.hidden=false;fp.textContent=`Абонемент «${p.n}» на ${pm?'месяц':'год'} — ${rub(PR[pm][+a.dataset.p])}. Первую тренировку всё равно проводим бесплатно, оплата — после неё.`;});
drawPlans();

/* ---------- запись ---------- */
const fm=$('#fm'),ok=$('#ok');
fm.addEventListener('submit',e=>{
  e.preventDefault();
  const n=fm.elements.n,p=fm.elements.p,er=$('#fe'),digits=p.value.replace(/\D/g,'');
  n.classList.toggle('bad',!n.value.trim());p.classList.toggle('bad',digits.length<10);
  if(!n.value.trim()){er.textContent='Напишите, как вас зовут — тренер будет обращаться по имени.';n.focus();return;}
  if(digits.length<10){er.textContent='Проверьте телефон: нужно 10 цифр после +7.';p.focus();return;}
  er.textContent='';
  const name=n.value.trim().split(/\s+/)[0],k=fm.elements.s.value,s=k?slotByKey(k):null;
  const tileHTML=`<div class="n">${esc(name)}<small>10/10</small></div><div class="b">${HEART}<span>—</span></div><div class="z"><span>место ваше</span></div><i class="bar" style="--w:100%"></i>`;
  $('#okTile').innerHTML=tileHTML;
  $('#okT').textContent=s?`Ждём вас: ${slotLabel(s)}, ведёт ${TR[s.n]}. Приходите за 10 минут — выдадим датчик пульса. Возьмите воду и полотенце, остальное есть у нас.`
    :`Перезвоним в течение часа и подберём группу под ваш уровень. Возьмите воду и полотенце, остальное есть у нас.`;
  const fr=$('#free');fr.className='tile me';fr.innerHTML=tileHTML;
  fm.hidden=true;ok.hidden=false;ok.focus();
});
$('#okR').addEventListener('click',()=>{fm.reset();$('#fmPl').hidden=true;ok.hidden=true;fm.hidden=false;fm.elements.n.focus();});

/* ---------- скролл ---------- */
const hd=$('#hd');let tk=false;
function onScroll(){hd.classList.toggle('sc',scrollY>8);clsUpdate();}
addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(()=>{tk=false;onScroll();});}},{passive:true});
addEventListener('resize',()=>{tNow=-2;onScroll();});
onScroll();
})();
