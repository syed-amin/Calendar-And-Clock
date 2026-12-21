'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const BN_DIGITS='০১২৩৪৫৬৭৮৯';
const bn=n=>String(n).replace(/\d/g,d=>BN_DIGITS[d]);

/* ---------- theme ---------- */
const themeBtn=$('#themeToggle');
function syncThemeIcon(){themeBtn.innerHTML=document.documentElement.dataset.theme==='light'?'<i class="fa-solid fa-moon"></i>':'<i class="fa-solid fa-sun"></i>';}
themeBtn.addEventListener('click',()=>{
  const next=document.documentElement.dataset.theme==='light'?'dark':'light';
  document.documentElement.dataset.theme=next;
  try{localStorage.setItem('calTheme',next);}catch(e){}
  syncThemeIcon();
});
syncThemeIcon();

/* ---------- tabs ---------- */
let activeTab='calendar';
$$('.tab').forEach(tab=>tab.addEventListener('click',()=>{
  activeTab=tab.dataset.tab;
  $$('.tab').forEach(t=>t.classList.toggle('active',t===tab));
  $$('.panel').forEach(p=>p.classList.toggle('active',p.id==='panel-'+tab.dataset.tab));
  document.body.classList.toggle('note-active',['note','holiday','holidays','suti'].includes(tab.dataset.tab));
  document.body.classList.toggle('bangla-active',tab.dataset.tab==='bangla');
  tickClock();
  window.scrollTo({top:0,behavior:'smooth'});
}));

/* ---------- live BD clock ---------- */
function bdNow(){
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Dhaka',hour12:false,
    year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',weekday:'long'})
    .formatToParts(new Date());
  const o={};parts.forEach(p=>o[p.type]=p.value);
  return{y:+o.year,m:+o.month,d:+o.day,H:+o.hour%24,M:+o.minute,S:+o.second,wd:o.weekday};
}
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const BN_MONTHS_GREG=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
const BN_WEEKDAYS={Sunday:'রবিবার',Monday:'সোমবার',Tuesday:'মঙ্গলবার',Wednesday:'বুধবার',Thursday:'বৃহস্পতিবার',Friday:'শুক্রবার',Saturday:'শনিবার'};
/* Revised BD Bangla calendar: fixed Gregorian start date of each Bangla month.
   1 Boishakh = 14 Apr, 1 Poush = 16 Dec, 1 Falgun = 14 Feb, 1 Choitro = 15 Mar, etc. */
const BN_MONTH_STARTS=[ /* in Gregorian calendar order */
  {name:'মাঘ',m:1,d:15},{name:'ফাল্গুন',m:2,d:14},{name:'চৈত্র',m:3,d:15},
  {name:'বৈশাখ',m:4,d:14},{name:'জ্যৈষ্ঠ',m:5,d:15},{name:'আষাঢ়',m:6,d:15},
  {name:'শ্রাবণ',m:7,d:16},{name:'ভাদ্র',m:8,d:16},{name:'আশ্বিন',m:9,d:16},
  {name:'কার্তিক',m:10,d:17},{name:'অগ্রহায়ণ',m:11,d:16},{name:'পৌষ',m:12,d:16}
];
function banglaDate(y,m,d){
  const date=Date.UTC(y,m-1,d);
  let name='পৌষ',start=Date.UTC(y-1,11,16); /* before 15 Jan: Poush of previous Dec */
  for(const s of BN_MONTH_STARTS){
    const st=Date.UTC(y,s.m-1,s.d);
    if(date>=st){name=s.name;start=st;}
  }
  const day=Math.round((date-start)/86400000)+1;
  const year=(m>4||(m===4&&d>=14))?y-593:y-594; /* new Bangla year starts 14 Apr */
  return{day,month:name,year};
}
function banglaTodayLine(t){ /* e.g. ৭ পৌষ ১৪৩৩ · 22 December 2026 */
  const b=banglaDate(t.y,t.m,t.d);
  return `${bn(b.day)} ${b.month} ${bn(b.year)} · ${t.d} ${MONTHS[t.m-1]} ${t.y}`;
}
let lastBdDateKey=null;
function tickClock(){
  const t=bdNow();
  const h12=t.H%12||12, ampm=t.H>=12?'PM':'AM';
  $('#bdClock').textContent=`${String(h12).padStart(2,'0')}:${String(t.M).padStart(2,'0')}:${String(t.S).padStart(2,'0')} ${ampm}`;
  /* Bangla tab: no English time/date line — direct Bangla date + English date.
     Other tabs keep the usual English weekday/date line. */
  $('#bdDate').textContent=activeTab==='bangla'
    ?banglaTodayLine(t)
    :`${t.wd}, ${t.d} ${MONTHS[t.m-1]} ${t.y}`;
  /* Auto-update the today mark when the BD date rolls over at midnight */
  const dateKey=`${t.y}-${t.m}-${t.d}`;
  if(lastBdDateKey===null){lastBdDateKey=dateKey;}
  else if(dateKey!==lastBdDateKey){
    lastBdDateKey=dateKey;
    renderBanglaCalendar();
    renderYear(currentYear);
  }
  $('#handS').style.transform=`rotate(${t.S*6}deg)`;
  $('#handM').style.transform=`rotate(${t.M*6+t.S*.1}deg)`;
  $('#handH').style.transform=`rotate(${(t.H%12)*30+t.M*.5}deg)`;
}
tickClock();setInterval(tickClock,1000);

/* ---------- English calendar 2020–2030, default 2027 ---------- */
const WEEK=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function englishTodayLabel(t){
  return `${t.wd}, ${t.d} ${MONTHS[t.m-1]} ${t.y}`;
}
function updateEnglishTodayBanner(selectedYear){
  const banner=$('#englishToday');
  if(!banner)return;
  const t=bdNow();
  const inSelectedYear=selectedYear===t.y;
  const inRange=t.y>=2020&&t.y<=2030;
  const note=inSelectedYear
    ?' <span class="english-today-mark">(marked below)</span>'
    :(inRange
      ?` <span class="english-today-mark">(today is in ${t.y} — click to view)</span>`
      :` <span class="english-today-mark">(today is in ${t.y})</span>`);
  banner.innerHTML=`<span class="english-today-dot" aria-hidden="true"></span>`
    +`<span>Today: <strong>${englishTodayLabel(t)}</strong>${note}</span>`;
  banner.disabled=!inRange;
  banner.title=inSelectedYear
    ?'Go to today in the calendar below'
    :(inRange?`Show ${t.y} calendar with today marked`:'');
  banner.setAttribute('aria-label',`Today: ${englishTodayLabel(t)}${inSelectedYear?', marked below':(inRange?`. Click to show ${t.y} calendar`:'')}`);
}
function monthCardHTML(year,month,i){
  const first=new Date(year,month,1), startDay=first.getDay();
  const days=new Date(year,month+1,0).getDate();
  const now=bdNow();
  const hasToday=now.y===year&&now.m===month+1;
  let cells='';
  for(let e=0;e<startDay;e++)cells+='<span class="empty"></span>';
  for(let d=1;d<=days;d++){
    const wd=(startDay+d-1)%7;
    const isToday=hasToday&&now.d===d;
    const cls=['day',wd===5||wd===6?'wknd':'',isToday?'today en-today':''].join(' ').trim();
    const label=isToday?` title="Today — ${englishTodayLabel(now)}" aria-label="Today, ${englishTodayLabel(now)}"`:'';
    cells+=`<span class="${cls}"${label}>${d}</span>`;
  }
  return `<article class="month-card${hasToday?' has-today':''}" style="--i:${i}" data-year="${year}" data-month="${month}">
    <div class="month-title"><h3>${MONTHS[month]}</h3><small>${year}</small></div>
    <div class="week-row">${WEEK.map((w,j)=>`<span class="${j===5||j===6?'wknd':''}">${w}</span>`).join('')}</div>
    <div class="days-grid">${cells}</div>
    <div class="month-foot"><span>${days} days</span><span>Starts ${WEEK[startDay]}</span></div>
  </article>`;
}
/* Custom animated year dropdown 2020-2030 */
const yearDropdown=$('#yearDropdown'),yearToggle=$('#yearToggle'),yearPanel=$('#yearPanel'),yearLabel=$('#yearLabel');
let currentYear=2027;
const yearOptions=[];
for(let y=2020;y<=2030;y++){
  const b=document.createElement('button');
  b.type='button';b.className='year-option';b.textContent=y;b.dataset.year=y;
  b.setAttribute('role','option');b.style.setProperty('--i',y-2020);
  b.addEventListener('click',()=>{renderYear(y);closeYearPanel();yearToggle.focus();});
  yearPanel.appendChild(b);yearOptions.push(b);
}
function openYearPanel(){
  yearDropdown.classList.add('open');yearToggle.setAttribute('aria-expanded','true');
  const sel=yearOptions.find(b=>+b.dataset.year===currentYear);
  if(sel)setTimeout(()=>sel.focus(),60);
}
function closeYearPanel(){
  yearDropdown.classList.remove('open');yearToggle.setAttribute('aria-expanded','false');
}
yearToggle.addEventListener('click',e=>{
  e.stopPropagation();
  yearDropdown.classList.contains('open')?closeYearPanel():openYearPanel();
});
document.addEventListener('click',e=>{if(!yearDropdown.contains(e.target))closeYearPanel();});
yearDropdown.addEventListener('keydown',e=>{
  const open=yearDropdown.classList.contains('open');
  if(e.key==='Escape'&&open){closeYearPanel();yearToggle.focus();return;}
  if(!open&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();openYearPanel();return;}
  if(!open)return;
  const idx=yearOptions.indexOf(document.activeElement);
  if(e.key==='ArrowDown'){e.preventDefault();(yearOptions[Math.min(10,idx+1)]||yearOptions[0]).focus();}
  else if(e.key==='ArrowUp'){e.preventDefault();(yearOptions[Math.max(0,idx-1)]||yearOptions[10]).focus();}
  else if(e.key==='Home'){e.preventDefault();yearOptions[0].focus();}
  else if(e.key==='End'){e.preventDefault();yearOptions[10].focus();}
  else if(e.key==='Tab'){closeYearPanel();}
});
function renderYear(year){
  year=Math.min(2030,Math.max(2020,year));
  currentYear=year;
  yearLabel.textContent=year;
  yearOptions.forEach(b=>{
    const sel=+b.dataset.year===year;
    b.classList.toggle('selected',sel);
    b.setAttribute('aria-selected',sel?'true':'false');
  });
  $('#yearPrev').disabled=year<=2020;
  $('#yearNext').disabled=year>=2030;
  $('#calYearTitle').textContent=year;
  $('#monthsGrid').innerHTML=MONTHS.map((_,m)=>monthCardHTML(year,m,m)).join('');
  updateEnglishTodayBanner(year);
}
$('#yearPrev').addEventListener('click',()=>renderYear(currentYear-1));
$('#yearNext').addEventListener('click',()=>renderYear(currentYear+1));
$('#englishToday').addEventListener('click',()=>{
  const t=bdNow();
  if(t.y<2020||t.y>2030)return;
  if(currentYear!==t.y)renderYear(t.y);
  const todayCard=$('#monthsGrid .month-card.has-today');
  if(todayCard)todayCard.scrollIntoView({behavior:'smooth',block:'center'});
});
renderYear(2027);

/* ---------- Bangla calendar 2027 (Boishakh 1434 – Choitro 1434) ---------- */
/* Revised BD calendar fixed Gregorian start dates */
const BANGLA_MONTHS=[
  {name:'বৈশাখ',days:31,start:[2027,3,14],range:'১৪ এপ্রিল – ১৪ মে ২০২৭'},
  {name:'জ্যৈষ্ঠ',days:31,start:[2027,4,15],range:'১৫ মে – ১৪ জুন ২০২৭'},
  {name:'আষাঢ়',days:31,start:[2027,5,15],range:'১৫ জুন – ১৫ জুলাই ২০২৭'},
  {name:'শ্রাবণ',days:31,start:[2027,6,16],range:'১৬ জুলাই – ১৫ আগস্ট ২০২৭'},
  {name:'ভাদ্র',days:31,start:[2027,7,16],range:'১৬ আগস্ট – ১৫ সেপ্টেম্বর ২০২৭'},
  {name:'আশ্বিন',days:31,start:[2027,8,16],range:'১৬ সেপ্টেম্বর – ১৬ অক্টোবর ২০২৭'},
  {name:'কার্তিক',days:30,start:[2027,9,17],range:'১৭ অক্টোবর – ১৫ নভেম্বর ২০২৭'},
  {name:'অগ্রহায়ণ',days:30,start:[2027,10,16],range:'১৬ নভেম্বর – ১৫ ডিসেম্বর ২০২৭'},
  {name:'পৌষ',days:30,start:[2027,11,16],range:'১৬ ডিসেম্বর ২০২৭ – ১৪ জানুয়ারি ২০২৮'},
  {name:'মাঘ',days:30,start:[2028,0,15],range:'১৫ জানুয়ারি – ১৩ ফেব্রুয়ারি ২০২৮'},
  {name:'ফাল্গুন',days:30,start:[2028,1,14],range:'১৪ ফেব্রুয়ারি – ১৪ মার্চ ২০২৮'},
  {name:'চৈত্র',days:30,start:[2028,2,15],range:'১৫ মার্চ – ১৩ এপ্রিল ২০২৮'}
];
const BN_WEEK_SHORT=['রবি','সোম','মঙ্গল','বুধ','বৃহঃ','শুক্র','শনি'];
function banglaCardHTML(m,i){
  const startDay=new Date(m.start[0],m.start[1],m.start[2]).getDay();
  const now=bdNow();
  let cells='',hasToday=false;
  for(let e=0;e<startDay;e++)cells+='<span class="empty"></span>';
  for(let d=1;d<=m.days;d++){
    const wd=(startDay+d-1)%7;
    const cell=new Date(m.start[0],m.start[1],m.start[2]+d-1);
    const isToday=cell.getFullYear()===now.y&&cell.getMonth()+1===now.m&&cell.getDate()===now.d;
    if(isToday)hasToday=true;
    const label=isToday?` title="আজ — ${bn(d)} ${m.name} ১৪৩৪" aria-label="আজ, ${bn(d)} ${m.name} ১৪৩৪"`:'';
    cells+=`<span class="day${wd===5||wd===6?' wknd':''}${isToday?' today bn-today':''}"${label}>${bn(d)}</span>`;
  }
  return `<article class="month-card${hasToday?' has-today':''}" style="--i:${i}">
    <div class="month-title"><h3>${m.name}</h3><small>১৪৩৪ বঙ্গাব্দ</small></div>
    <div class="week-row">${BN_WEEK_SHORT.map((w,j)=>`<span class="${j===5||j===6?'wknd':''}">${w}</span>`).join('')}</div>
    <div class="days-grid">${cells}</div>
    <div class="month-foot"><span>${bn(m.days)} দিন</span><span>${m.range}</span></div>
  </article>`;
}
function renderBanglaCalendar(){
  $('#banglaGrid').innerHTML=BANGLA_MONTHS.map(banglaCardHTML).join('');
  const t=bdNow(), b=banglaDate(t.y,t.m,t.d);
  /* Displayed months run 14 Apr 2027 (1 Boishakh 1434) – 13 Apr 2028 (30 Choitro 1434).
     Today may fall outside them (e.g. Dec 2026 is Poush 1433) — then no cell is
     marked, but today's Bangla + English date is always shown here. */
  const first=BANGLA_MONTHS[0].start, lastM=BANGLA_MONTHS[BANGLA_MONTHS.length-1];
  const lastDate=new Date(lastM.start[0],lastM.start[1],lastM.start[2]+lastM.days-1);
  const todayMs=Date.UTC(t.y,t.m-1,t.d);
  const inRange=todayMs>=Date.UTC(first[0],first[1],first[2])
    &&todayMs<=Date.UTC(lastDate.getFullYear(),lastDate.getMonth(),lastDate.getDate());
  $('#banglaToday').innerHTML=`<span class="bangla-today-dot" aria-hidden="true"></span>`
    +`<span>আজ: <strong>${BN_WEEKDAYS[t.wd]}, ${bn(b.day)} ${b.month} ${bn(b.year)} বঙ্গাব্দ</strong>`
    +` · ${t.d} ${MONTHS[t.m-1]} ${t.y}`
    +(inRange?' <span class="bangla-today-mark">(নিচের ক্যালেন্ডারে mark করা আছে)</span>':'')
    +`</span>`;
}
renderBanglaCalendar();

/* ---------- Ramadan 2027: 9 Feb – 10 Mar, 30 roza, Sylhet timetable ---------- */
function fmtBnTime(totalMin){
  let h=Math.floor(totalMin/60),m=totalMin%60;
  return `${bn(h)}:${bn(String(m).padStart(2,'0'))}`;
}
function renderRamadan(){
  const start=new Date(2027,1,9); /* 9 Feb 2027 */
  const sehriStart=5*60+13, sehriEnd=4*60+51;   /* Sylhet: 5:13 AM -> 4:51 AM */
  const iftarStart=17*60+44, iftarEnd=18*60+1; /* Sylhet: 5:44 PM -> 6:01 PM */
  let html='';
  for(let i=0;i<30;i++){
    const date=new Date(start.getFullYear(),start.getMonth(),start.getDate()+i);
    const sehri=Math.round(sehriStart+(sehriEnd-sehriStart)*i/29);
    const iftar=Math.round(iftarStart+(iftarEnd-iftarStart)*i/29);
    const wd=['রবিবার','সোমবার','মঙ্গলবার','বুধবার','বৃহস্পতিবার','শুক্রবার','শনিবার'][date.getDay()];
    let tag='';
    if(i===24)tag='<span class="roza-tag">🕌 জুমাতুল বিদা</span>';       /* 5 Mar */
    if(i===26)tag='<span class="roza-tag">✨ শব-ই-কদরের রাত (৬/৭ মার্চ)</span>'; /* 7 Mar roza, night of 6/7 */
    html+=`<article class="roza-card${tag?' special':''}" style="--i:${i}">
      <div class="roza-top"><span class="roza-num">${bn(i+1)} রোজা</span>
      <span class="roza-date">${bn(date.getDate())} ${BN_MONTHS_GREG[date.getMonth()]}</span></div>
      <div class="roza-date" style="margin-bottom:.3rem">${wd}</div>
      <div class="roza-row"><span>🌅 সেহরির শেষ সময়</span><b>ভোর ${fmtBnTime(sehri)}</b></div>
      <div class="roza-row"><span>🌇 ইফতার</span><b>সন্ধ্যা ${fmtBnTime(iftar-12*60)}</b></div>
      ${tag}
    </article>`;
  }
  $('#ramadanGrid').innerHTML=html;
}
renderRamadan();

/* ---------- Govt holidays 2027 (Bangla) ---------- */
const HOLIDAYS=[
  {d:'২৪ জানুয়ারি',wd:'রবিবার',name:'শব-ই-বরাত *',days:'১ দিন'},
  {d:'২১ ফেব্রুয়ারি',wd:'রবিবার',name:'শহিদ দিবস ও আন্তর্জাতিক মাতৃভাষা দিবস',days:'১ দিন'},
  {d:'৫ মার্চ',wd:'শুক্রবার',name:'জুমাতুল বিদা',days:'১ দিন'},
  {d:'৭ মার্চ',wd:'রবিবার',name:'শব-ই-কদর *',days:'১ দিন'},
  {d:'৮–১২ মার্চ',wd:'সোমবার – শুক্রবার',name:'ঈদুল ফিতর * (ঈদ ১০ মার্চ)',days:'৫ দিন'},
  {d:'২৬ মার্চ',wd:'শুক্রবার',name:'স্বাধীনতা ও জাতীয় দিবস',days:'১ দিন'},
  {d:'১৩ এপ্রিল',wd:'মঙ্গলবার',name:'চৈত্র সংক্রান্তি',days:'১ দিন'},
  {d:'১৪ এপ্রিল',wd:'বুধবার',name:'পহেলা বৈশাখ (বাংলা নববর্ষ)',days:'১ দিন'},
  {d:'১ মে',wd:'শনিবার',name:'মে দিবস',days:'১ দিন'},
  {d:'১৫–২০ মে',wd:'শনিবার – বৃহস্পতিবার',name:'ঈদুল আজহা * (ঈদ ১৭ মে)',days:'৬ দিন'},
  {d:'২০ মে',wd:'বৃহস্পতিবার',name:'বুদ্ধ পূর্ণিমা (বৈশাখী পূর্ণিমা)',days:'১ দিন'},
  {d:'১৬ জুন',wd:'বুধবার',name:'আশুরা *',days:'১ দিন'},
  {d:'১৫ আগস্ট',wd:'রবিবার',name:'ঈদ-ই-মিলাদুন্নবী (সা.) *',days:'১ দিন'},
  {d:'২৫ আগস্ট',wd:'বুধবার',name:'জন্মাষ্টমী',days:'১ দিন'},
  {d:'৯ অক্টোবর',wd:'শনিবার',name:'মহা নবমী',days:'১ দিন'},
  {d:'১০ অক্টোবর',wd:'রবিবার',name:'বিজয়া দশমী',days:'১ দিন'},
  {d:'১৬ ডিসেম্বর',wd:'বৃহস্পতিবার',name:'বিজয় দিবস',days:'১ দিন'},
  {d:'২৫ ডিসেম্বর',wd:'শনিবার',name:'বড়দিন (যিশু খ্রিষ্টের জন্মদিন)',days:'১ দিন'}
];
$('#holidayList').innerHTML=HOLIDAYS.map((h,i)=>{
  const parts=h.d.split(' ');
  return `<article class="holiday-card" style="--i:${i}">
    <div class="holiday-date">${parts[0]}<small>${parts.slice(1).join(' ')} ২০২৭</small></div>
    <div><h3>${h.name}</h3><p>${h.wd} · ছুটি ${h.days}</p></div>
  </article>`;
}).join('');
$('#holidayCount').textContent=`মোট ${bn(HOLIDAYS.length)}টি ছুটি`;

/* ---------- 3D tilt (desktop hover only) ---------- */
(function(){
  if(!window.matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const SEL='.month-card,.roza-card,.holiday-card,.note-card';
  let current=null;
  const reset=card=>{if(card){card.style.removeProperty('--rx');card.style.removeProperty('--ry');}};
  document.addEventListener('pointermove',e=>{
    const card=e.target.closest?e.target.closest(SEL):null;
    if(current&&current!==card)reset(current);
    current=card;
    if(!card)return;
    const r=card.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    card.style.setProperty('--ry',(x*10).toFixed(2)+'deg');
    card.style.setProperty('--rx',(-y*10).toFixed(2)+'deg');
  },{passive:true});
  const clear=()=>{reset(current);current=null;};
  document.addEventListener('pointerleave',clear);
  document.addEventListener('pointercancel',clear);
  document.addEventListener('mouseleave',clear);
  window.addEventListener('blur',clear);
})();

/* ---------- v6: sticky notes + to-do ---------- */
(function(){
  const COLORS=['#fef9c3','#fce7f3','#dbeafe','#dcfce7','#ffedd5','#ede9fe','#ccfbf1','#fee2e2'];
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const load=(k,seed)=>{try{const v=JSON.parse(localStorage.getItem(k));return Array.isArray(v)?v:seed;}catch(e){return seed;}};
  const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  let notes=load('calNotesV1',[
    {id:1,title:'Welcome! 👋',body:'This is your sticky note board. Add, edit, pin and colour your notes — they stay saved in this browser.',color:COLORS[0],pinned:true,ts:Date.now()},
    {id:2,title:'Ramadan 2027 🌙',body:'১ম রোজা সম্ভাব্য ৯ ফেব্রুয়ারি। সিলেটের সেহরি-ইফতারের সময় রমজান tab-এ আছে।',color:COLORS[3],pinned:false,ts:Date.now()},
    {id:3,title:'Idea 💡',body:'Write your next big idea here…',color:COLORS[1],pinned:false,ts:Date.now()}
  ]);
  let todos=load('calTodosV1',[
    {id:1,text:'Check 2027 calendar 📅',priority:'medium',due:'',done:false},
    {id:2,text:'Plan Ramadan shopping 🌙',priority:'high',due:'',done:false},
    {id:3,text:'Try dark / light mode 🌗',priority:'low',due:'',done:true}
  ]);
  let selColor=COLORS[0], editingId=null, filter='all';
  const expandedNotes=new Set();

  const picker=$('#colorPicker');
  picker.innerHTML=COLORS.map(c=>`<button type="button" class="color-dot${c===selColor?' sel':''}" data-color="${c}" style="background:${c}" aria-label="Colour ${c}"></button>`).join('');
  picker.addEventListener('click',e=>{
    const d=e.target.closest('.color-dot');if(!d)return;
    selColor=d.dataset.color;
    $$('.color-dot').forEach(x=>x.classList.toggle('sel',x===d));
  });

  function renderNotes(){
    const q=($('#noteSearch').value||'').toLowerCase();
    const list=notes.filter(n=>(n.title+' '+n.body).toLowerCase().includes(q))
      .sort((a,b)=>(b.pinned-a.pinned)||(b.ts-a.ts));
    $('#stickyGrid').innerHTML=list.map((n,i)=>{
      const body=String(n.body||'');
      const isLong=body.length>100||body.split('\n').length>4;
      const expanded=isLong&&expandedNotes.has(n.id);
      return `<article class="sticky${isLong?' is-long':''}${expanded?' expanded':''}" data-note-id="${n.id}" style="background:${n.color};--i:${i};--rot:${(i%3-1)*1.6}deg"${isLong?` tabindex="0" role="button" aria-expanded="${expanded}" title="${expanded?'Click to collapse':'Click to expand'}"`:''}>
      <h4>${esc(n.title)||'Untitled'}</h4>
      <div class="sticky-body"><p>${esc(body)}</p></div>
      ${isLong?`<div class="sticky-more"><span>${expanded?'Show less':'Read more'}</span><i class="fa-solid fa-chevron-down"></i></div>`:''}
      <div class="sticky-foot"><time>${new Date(n.ts).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}</time>
      <button class="sticky-btn${n.pinned?' pinned':''}" data-act="pin" data-id="${n.id}" title="Pin"><i class="fa-solid fa-thumbtack"></i></button>
      <button class="sticky-btn" data-act="edit" data-id="${n.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
      <button class="sticky-btn" data-act="del" data-id="${n.id}" title="Delete"><i class="fa-solid fa-trash"></i></button></div>
    </article>`;}).join('');
    $('#noteEmpty').hidden=list.length>0;
    updateStats();
  }
  function resetNoteForm(){
    editingId=null;$('#noteTitle').value='';$('#noteBody').value='';
    $('#noteSubmit').innerHTML='<i class="fa-solid fa-plus"></i> Add Note';
    $('#noteCancel').hidden=true;
  }
  $('#noteForm').addEventListener('submit',e=>{
    e.preventDefault();
    const title=$('#noteTitle').value.trim(), body=$('#noteBody').value.trim();
    if(!title&&!body)return;
    if(editingId){
      const n=notes.find(x=>x.id===editingId);
      if(n){n.title=title;n.body=body;n.color=selColor;n.ts=Date.now();}
    }else{
      notes.unshift({id:Date.now(),title,body,color:selColor,pinned:false,ts:Date.now()});
    }
    save('calNotesV1',notes);resetNoteForm();renderNotes();
  });
  $('#noteCancel').addEventListener('click',resetNoteForm);
  $('#noteSearch').addEventListener('input',renderNotes);
  function toggleSticky(card){
    if(!card||!card.classList.contains('is-long'))return;
    const id=+card.dataset.noteId;
    const wrap=card.querySelector('.sticky-body');
    const willExpand=!card.classList.contains('expanded');
    const previewH=parseFloat(getComputedStyle(document.documentElement).fontSize)*6; /* 6rem preview cap */
    const startH=wrap.getBoundingClientRect().height;
    if(willExpand)expandedNotes.add(id);else expandedNotes.delete(id);
    card.classList.toggle('expanded',willExpand);
    card.setAttribute('aria-expanded',String(willExpand));
    card.title=willExpand?'Click to collapse':'Click to expand';
    const more=card.querySelector('.sticky-more span');
    if(more)more.textContent=willExpand?'Show less':'Read more';
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){wrap.style.maxHeight='';return;}
    const targetH=willExpand?wrap.scrollHeight:previewH;
    wrap.style.maxHeight=startH+'px';
    void wrap.offsetHeight; /* reflow so transition runs */
    requestAnimationFrame(()=>{wrap.style.maxHeight=targetH+'px';});
    const done=ev=>{
      if(ev&&ev.propertyName!=='max-height')return;
      wrap.style.maxHeight='';
      wrap.removeEventListener('transitionend',done);
    };
    wrap.addEventListener('transitionend',done);
    setTimeout(done,700);
  }
  $('#stickyGrid').addEventListener('click',e=>{
    const btn=e.target.closest('[data-act]');
    if(!btn){toggleSticky(e.target.closest('.sticky'));return;}
    const id=+btn.dataset.id, n=notes.find(x=>x.id===id);if(!n)return;
    if(btn.dataset.act==='del'){notes=notes.filter(x=>x.id!==id);expandedNotes.delete(id);if(editingId===id)resetNoteForm();}
    if(btn.dataset.act==='pin'){n.pinned=!n.pinned;}
    if(btn.dataset.act==='edit'){
      editingId=id;$('#noteTitle').value=n.title;$('#noteBody').value=n.body;selColor=n.color;
      $$('.color-dot').forEach(x=>x.classList.toggle('sel',x.dataset.color===selColor));
      $('#noteSubmit').innerHTML='<i class="fa-solid fa-check"></i> Save Note';
      $('#noteCancel').hidden=false;
      $('#noteForm').scrollIntoView({behavior:'smooth',block:'center'});
      $('#noteTitle').focus();return;
    }
    save('calNotesV1',notes);renderNotes();
  });

  $('#stickyGrid').addEventListener('keydown',e=>{
    if(e.key!=='Enter'&&e.key!==' ')return;
    if(e.target.closest('[data-act]'))return;
    const card=e.target.closest('.sticky.is-long');
    if(card){e.preventDefault();toggleSticky(card);}
  });
  function confetti(x,y){
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const cols=['#14b8a6','#0f766e','#fbbf24','#94a3b8'];
    for(let i=0;i<22;i++){
      const s=document.createElement('span');s.className='confetti-bit';
      s.style.left=x+'px';s.style.top=y+'px';
      s.style.background=cols[i%cols.length];
      s.style.setProperty('--dx',(Math.random()*220-110)+'px');
      document.body.appendChild(s);setTimeout(()=>s.remove(),1250);
    }
  }
  function renderTodos(){
    const list=todos.filter(t=>filter==='all'||(filter==='done'?t.done:!t.done));
    const today=new Date();today.setHours(0,0,0,0);
    $('#todoList').innerHTML=list.map((t,i)=>{
      let meta={high:'🔴 High',medium:'🟡 Medium',low:'🟢 Low'}[t.priority]||'';
      if(t.due){
        const due=new Date(t.due+'T00:00:00');
        const overdue=!t.done&&due<today;
        meta+=` · 📅 <span class="${overdue?'overdue':''}">${due.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}${overdue?' (overdue)':''}</span>`;
      }
      return `<li class="todo-item p-${t.priority}${t.done?' done':''}" style="--i:${i}">
        <button class="todo-check" data-todo="toggle" data-id="${t.id}" aria-label="Mark done">${t.done?'<i class="fa-solid fa-check"></i>':''}</button>
        <div class="todo-body"><div class="todo-text">${esc(t.text)}</div><div class="todo-meta">${meta}</div></div>
        <button class="todo-del" data-todo="del" data-id="${t.id}" aria-label="Delete task"><i class="fa-solid fa-trash"></i></button>
      </li>`;
    }).join('');
    $('#todoEmpty').hidden=list.length>0;
    const done=todos.filter(t=>t.done).length;
    const pct=todos.length?Math.round(done/todos.length*100):0;
    $('#todoBar').style.width=pct+'%';$('#todoPct').textContent=pct+'%';
    updateStats();
  }
  function updateStats(){
    $('#statNotes').textContent=notes.length;
    $('#statDone').textContent=todos.filter(t=>t.done).length;
    $('#statLeft').textContent=todos.filter(t=>!t.done).length;
  }
  const dueInput=$('#todoDue'),dueBtn=$('#todoDueBtn'),dueLabel=$('#todoDueLabel'),dueClear=$('#todoDueClear');
  function syncDue(){
    if(dueInput.value){
      const d=new Date(dueInput.value+'T00:00:00');
      dueLabel.textContent=d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
      dueClear.hidden=false;dueBtn.classList.add('has-date');
    }else{dueLabel.textContent='';dueClear.hidden=true;dueBtn.classList.remove('has-date');}
  }
  dueBtn.addEventListener('click',()=>{
    try{if(dueInput.showPicker){dueInput.showPicker();return;}}catch(err){}
    dueInput.focus();dueInput.click();
  });
  dueInput.addEventListener('change',syncDue);
  dueInput.addEventListener('input',syncDue);
  dueClear.addEventListener('click',e=>{e.stopPropagation();dueInput.value='';syncDue();});
  syncDue();
  $('#todoForm').addEventListener('submit',e=>{
    e.preventDefault();
    const text=$('#todoText').value.trim();if(!text)return;
    todos.unshift({id:Date.now(),text,priority:$('#todoPriority').value,due:$('#todoDue').value,done:false});
    save('calTodosV1',todos);
    $('#todoText').value='';$('#todoDue').value='';syncDue();
    renderTodos();
  });
  $('#todoList').addEventListener('click',e=>{
    const btn=e.target.closest('[data-todo]');if(!btn)return;
    const id=+btn.dataset.id, t=todos.find(x=>x.id===id);if(!t)return;
    if(btn.dataset.todo==='del')todos=todos.filter(x=>x.id!==id);
    if(btn.dataset.todo==='toggle'){
      t.done=!t.done;
      if(t.done){const r=btn.getBoundingClientRect();confetti(r.left+r.width/2,r.top);}
    }
    save('calTodosV1',todos);renderTodos();
  });
  $('#todoFilters').addEventListener('click',e=>{
    const b=e.target.closest('[data-filter]');if(!b)return;
    filter=b.dataset.filter;
    $$('#todoFilters button').forEach(x=>x.classList.toggle('active',x===b));
    renderTodos();
  });
  $('#todoClear').addEventListener('click',()=>{
    todos=todos.filter(t=>!t.done);save('calTodosV1',todos);renderTodos();
  });
  renderNotes();renderTodos();
})();

/* simple mouse ring */
(function(){if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;const r=document.createElement('div');r.className='mouse-ring';const d=document.createElement('div');d.className='mouse-dot2';document.body.append(r,d);let x=innerWidth/2,y=innerHeight/2,rx=x,ry=y;addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;d.style.left=x+'px';d.style.top=y+'px';r.classList.toggle('big',!!e.target.closest('a,button,.month-card,.sticky,.tab,input,select,textarea'))});(function loop(){rx+=(x-rx)*.16;ry+=(y-ry)*.16;r.style.left=rx+'px';r.style.top=ry+'px';requestAnimationFrame(loop)})()})();

/* gradient dot trail */
(function(){if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;let last=0;addEventListener('pointermove',e=>{const n=performance.now();if(n-last<26)return;last=n;const t=document.createElement('div');t.className='mouse-trail';const s=9+Math.random()*5;t.style.width=t.style.height=s+'px';t.style.left=e.clientX+'px';t.style.top=e.clientY+'px';t.style.opacity=.55;document.body.appendChild(t);setTimeout(()=>t.remove(),580)})})();

/* hide mouse dot over calendar boxes and text areas */
(function(){const sel='.month-card,input,textarea,select,.sticky,.todo-item';addEventListener('pointermove',e=>{const hide=!!e.target.closest(sel);document.querySelectorAll('.mouse-dot2,.mouse-trail').forEach(el=>el.style.opacity=hide?'0':'')},{passive:true})})();

/* ---------- v25: clock design picker ---------- */
(function(){
  const DESIGNS=[
    {id:'classic',name:'Classic Teal'},
    {id:'gold',name:'Royal Gold'},
    {id:'midnight',name:'Midnight Blue'},
    {id:'rose',name:'Rose Pink'},
    {id:'emerald',name:'Emerald Green'},
    {id:'minimal',name:'Minimal White'}
  ];
  const face=$('#clockFace'),backdrop=$('#clockPickerBackdrop'),grid=$('#clockDesignGrid'),closeBtn=$('#clockPickerClose');
  if(!face||!backdrop||!grid)return;
  let current='classic';
  try{const saved=localStorage.getItem('calClockDesign');if(DESIGNS.some(d=>d.id===saved))current=saved;}catch(e){}
  function apply(id,save){
    current=id;
    document.documentElement.dataset.clockDesign=id;
    $$('.clock-design-option').forEach(o=>{
      const sel=o.dataset.design===id;
      o.classList.toggle('selected',sel);
      o.setAttribute('aria-pressed',sel?'true':'false');
    });
    if(save){try{localStorage.setItem('calClockDesign',id);}catch(e){}}
  }
  DESIGNS.forEach((d,i)=>{
    const btn=document.createElement('button');
    btn.type='button';btn.className='clock-design-option';btn.dataset.design=d.id;
    btn.style.setProperty('--i',i);
    btn.setAttribute('aria-label','Use '+d.name+' clock design');
    btn.innerHTML=`<span class="mini-clock" data-design="${d.id}" aria-hidden="true"><span class="mh"></span><span class="mm"></span><span class="ms"></span><span class="md"></span></span><span>${d.name}</span>`;
    btn.addEventListener('click',()=>{apply(d.id,true);closePicker();});
    grid.appendChild(btn);
  });
  apply(current,false);
  let lastFocus=null;
  function openPicker(){
    lastFocus=document.activeElement;
    backdrop.hidden=false;
    requestAnimationFrame(()=>backdrop.classList.add('open'));
    document.body.style.overflow='hidden';
    const sel=grid.querySelector('.clock-design-option.selected')||grid.querySelector('.clock-design-option');
    if(sel)setTimeout(()=>sel.focus(),60);
  }
  function closePicker(){
    backdrop.classList.remove('open');
    document.body.style.overflow='';
    setTimeout(()=>{backdrop.hidden=true;},300);
    if(lastFocus&&lastFocus.focus)lastFocus.focus();
  }
  face.addEventListener('click',openPicker);
  face.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();openPicker();}
  });
  closeBtn.addEventListener('click',closePicker);
  backdrop.addEventListener('click',e=>{if(e.target===backdrop)closePicker();});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!backdrop.hidden)closePicker();
  });
})();
