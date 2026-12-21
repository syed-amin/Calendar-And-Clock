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
$$('.tab').forEach(tab=>tab.addEventListener('click',()=>{
  $$('.tab').forEach(t=>t.classList.toggle('active',t===tab));
  $$('.panel').forEach(p=>p.classList.toggle('active',p.id==='panel-'+tab.dataset.tab));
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
function tickClock(){
  const t=bdNow();
  const h12=t.H%12||12, ampm=t.H>=12?'PM':'AM';
  $('#bdClock').textContent=`${String(h12).padStart(2,'0')}:${String(t.M).padStart(2,'0')}:${String(t.S).padStart(2,'0')} ${ampm}`;
  $('#bdDate').textContent=`${t.wd}, ${t.d} ${MONTHS[t.m-1]} ${t.y} · Bangladesh Time`;
  $('#bdDateBn').textContent=`${BN_WEEKDAYS[t.wd]}, ${bn(t.d)} ${BN_MONTHS_GREG[t.m-1]} ${bn(t.y)}`;
  $('#handS').style.transform=`rotate(${t.S*6}deg)`;
  $('#handM').style.transform=`rotate(${t.M*6+t.S*.1}deg)`;
  $('#handH').style.transform=`rotate(${(t.H%12)*30+t.M*.5}deg)`;
}
tickClock();setInterval(tickClock,1000);

/* ---------- English calendar 2020–2030, default 2027 ---------- */
const WEEK=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function monthCardHTML(year,month,i){
  const first=new Date(year,month,1), startDay=first.getDay();
  const days=new Date(year,month+1,0).getDate();
  const now=bdNow();
  let cells='';
  for(let e=0;e<startDay;e++)cells+='<span class="empty"></span>';
  for(let d=1;d<=days;d++){
    const wd=(startDay+d-1)%7;
    const cls=['day',wd===5||wd===6?'wknd':'',(now.y===year&&now.m===month+1&&now.d===d)?'today':''].join(' ').trim();
    cells+=`<span class="${cls}">${d}</span>`;
  }
  return `<article class="month-card" style="--i:${i}" data-year="${year}" data-month="${month}">
    <div class="month-title"><h3>${MONTHS[month]}</h3><small>${year}</small></div>
    <div class="week-row">${WEEK.map((w,j)=>`<span class="${j===5||j===6?'wknd':''}">${w}</span>`).join('')}</div>
    <div class="days-grid">${cells}</div>
    <div class="month-foot"><span>${days} days</span><span>Starts ${WEEK[startDay]}</span></div>
  </article>`;
}
const yearSelect=$('#yearSelect');
for(let y=2020;y<=2030;y++){
  const o=document.createElement('option');o.value=y;o.textContent=y;
  if(y===2027)o.selected=true;
  yearSelect.appendChild(o);
}
function renderYear(year){
  year=Math.min(2030,Math.max(2020,year));
  yearSelect.value=year;
  $('#calYearTitle').textContent=year;
  $('#monthsGrid').innerHTML=MONTHS.map((_,m)=>monthCardHTML(year,m,m)).join('');
}
yearSelect.addEventListener('change',()=>renderYear(+yearSelect.value));
$('#yearPrev').addEventListener('click',()=>renderYear(+yearSelect.value-1));
$('#yearNext').addEventListener('click',()=>renderYear(+yearSelect.value+1));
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
  let cells='';
  for(let e=0;e<startDay;e++)cells+='<span class="empty"></span>';
  for(let d=1;d<=m.days;d++){
    const wd=(startDay+d-1)%7;
    cells+=`<span class="day${wd===5||wd===6?' wknd':''}">${bn(d)}</span>`;
  }
  return `<article class="month-card" style="--i:${i}">
    <div class="month-title"><h3>${m.name}</h3><small>১৪৩৪ বঙ্গাব্দ</small></div>
    <div class="week-row">${BN_WEEK_SHORT.map((w,j)=>`<span class="${j===5||j===6?'wknd':''}">${w}</span>`).join('')}</div>
    <div class="days-grid">${cells}</div>
    <div class="month-foot"><span>${bn(m.days)} দিন</span><span>${m.range}</span></div>
  </article>`;
}
$('#banglaGrid').innerHTML=BANGLA_MONTHS.map(banglaCardHTML).join('');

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
