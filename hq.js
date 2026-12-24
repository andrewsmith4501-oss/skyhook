'use strict';
let selected=min(finalMission,profile.cleared),viewSuit=profile.suit;
const bosses=['Rivet','Sideband','Crown','Echo','Conductor','Conductor'],faces=[0,1,2,3,4,4],actNames=['Blackout','Blackout','Blackout','Aftermath','Overture','Finale'];
const mission2=i=>String(i+1).padStart(2,'0');
const lockIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10V7a6 6 0 0 1 12 0v3h2v12H4V10zm3 0h6V7a3 3 0 0 0-6 0z" fill-rule="evenodd"/></svg>';
const colorHex=n=>'#'+n.toString(16).padStart(6,'0');
function outfit(kit){
 return `<svg class="outfit" viewBox="0 0 340 300" aria-label="${kit.name} suit preview">
 <g stroke="#100f23" stroke-width="6" stroke-linejoin="round" fill="${colorHex(kit.coat)}">
 <path d="M61 299L73 194 147 159H198L268 195 277 302Z"/>
 <path d="M25 305L42 216 73 194 100 219 90 307M315 305L298 216 267 194 240 219 250 307"/>
 <path fill="#30284e" d="M31 277L91 259 87 308H22M309 277L249 259 253 308H318M95 188L119 177 140 300H118ZM245 188L221 177 200 300H222Z"/>
 <path d="M100 146L104 81Q107 39 170 21Q230 38 236 81L241 146 211 183H127Z"/>
 <path d="M110 84L162 31 132 81 105 115" stroke="none" fill="#fff" opacity=".28"/>
 <path d="M170 53L116 98 124 147 153 174H191L217 147 224 98Z" fill="#1c1a33"/>
 <path d="M120 103L170 112 219 103 214 123 166 132 125 124Z" fill="${colorHex(kit.trim)}" stroke-width="3"/>
 <path d="M112 105H95V142H114ZM227 105H245V142H226Z" fill="#40325c"/>
 <g fill="${colorHex(kit.scarf)}"><path d="M121 159L53 141 9 176 57 167 28 189 105 181Z"/>
 <path d="M105 146L172 163 237 144 231 185 155 217 101 182Z"/></g>
 <path d="M112 174L178 184 222 159 179 198Z" stroke="none" fill="#0c0e2f" opacity=".36"/>
 <path d="M187 218L145 257H165L155 288 196 242H176Z" stroke-width="4" fill="${colorHex(kit.trim)}"/>
 </g></svg>`;
}
// The Evening Ledger: a front page, for cutscenes and mission results.
function frontPage(head,sub,photo){
 return `<div class="ledger"><header>The Evening Ledger</header><h3>${head}</h3><em>${sub.replace(' By Vera Pike','<br>By Vera Pike')}</em>${photo?`<div class="shot"><i style="background-image:url(art/${photo}.jpg)"></i><u></u></div>`:''}</div>`;
}
// Side stories that are open and not finished yet.
const waiting=()=>tales.filter(t=>profile.open(t)&&!profile.tales.includes(t.id));
const stepsIn=c=>c.steps.filter(s=>suits2(s.when,profile.choices)).length;
function hub(page='Story'){
 modal='hub';reset();el('home').hidden=true;el('display').hidden=true;el('dialog3').hidden=true;el('comic').hidden=true;heatGoal=.22;
 const h=el('hq');h.hidden=false;
 const c=chapterAt(selected),tale=selected>99,who=tale&&people[c.who],act=min(5,floor(selected/2)),complete=page==='Result',final=selected===finalMission;
 let content='';
 if(page==='Story'||complete){
  const reward=tale?(profile.tales.includes(c.id)&&!(complete&&award)?'Done':c.part===2?'+150 rep &nbsp;/&nbsp; '+who.perk[0]:'+150 rep'):(!complete&&selected<profile.cleared)||complete&&!award?'Mission cleared':'+1 skill point'+(selected%2?'  /  '+suits[act+1].name+' suit':'');
  const steps=episodes.map((v,i)=>`<button aria-label="Mission ${i+1} ${i>profile.cleared?'locked':v.title}" data-mission="${i}" ${i>profile.cleared?'disabled':''} class="${selected===i?'current':''}">${i>profile.cleared?lockIcon:(i<profile.cleared?'✓ ':'')+mission2(i)}</button>`).join('');
  content=`<div class="feature"><div class="poster" style="${tale?`background:#151327 url(art/face-${c.who}.jpg) center 58%/cover`:`--face:${faces[act]*25}%`}"><div class="stamp"><small>${tale?'Part '+c.part+' of 2':actNames[act]+' &nbsp; / &nbsp; ACT 0'+(act+1)}</small>${tale?who.name:bosses[act]}</div></div>
  <div class="copy">
  <div class="kicker">${complete?(tale?who.name+' won’t forget it':final?'Campaign complete':'Mission clear'):(tale?'Side story':'Mission '+mission2(selected))+' &nbsp; / &nbsp; '+c.district}</div>
  <h2>${complete&&c.finale||(complete&&selected===5?'Lights on':c.title)}</h2>
  ${complete&&c.paper?frontPage(c.paper[0],c.paper[1]):''}
  <p>${complete?c.end:c.brief}</p>
  ${complete?'':'<p class="hint">'+c.hint+'</p>'}
  ${complete&&tale&&c.part===2&&award?`<p class="hint"><b>${who.perk[0]}</b> unlocked: ${who.perk[1]}.</p>`:''}
  ${complete&&award&&waiting().length?`<p class="hint">${[...new Set(waiting().map(t=>people[t.who].name))].slice(0,2).join(' and ')} could use a hand. Look under People.</p>`:''}
  <div class="reward">★ &nbsp;${reward}${complete?'':'&nbsp; • &nbsp;'+stepsIn(c)+' steps'}</div>
  ${complete||tale?'':'<div id="steps">'+steps+'</div>'}
  ${!complete&&profile.mark?.m===selected?'<button class="minor" id="fresh">Start this mission over</button>':''}
  <button class="primary launch" id="launch">${!complete&&profile.mark?.m===selected?'Continue • step '+(profile.mark.s+1):complete?(tale?'Back to people':final?'Free roam':'Next mission'):(tale?profile.tales.includes(c.id):selected<profile.cleared)?'Replay':tale?'Start':'Start mission'} &nbsp; ▸</button>
  </div></div>`;
 }else if(page==='Suits'){
  const k=suits[viewSuit],ready=viewSuit*2<=profile.cleared;
  content=`<div class="feature"><div class="doll">${outfit(k)}</div><div class="copy">
   <div class="kicker">Suit locker &nbsp; / &nbsp; ${1+floor(profile.cleared/2)} of ${suits.length}</div><h2>${k.name}</h2>
   <p>${ready?'Wear this suit everywhere: story, free roam and Sky Race.':(viewSuit===5?'Clear':'Defeat '+['',...bosses][viewSuit]+' in')+' mission '+viewSuit*2+' to unlock this suit.'}</p>
   <div id="swatches">${suits.map((s,i)=>`<button aria-label="${s.name}" data-kit="${i}" style="background:linear-gradient(120deg,${colorHex(s.coat)} 65%,${colorHex(s.scarf)} 66%)" class="${i===viewSuit?'pick':''}">${i*2>profile.cleared?lockIcon:i===profile.suit?'✓':''}</button>`).join('')}</div>
   <button id="equip" class="primary launch" ${!ready||viewSuit===profile.suit?'disabled':''}>${!ready?'Locked':viewSuit===profile.suit?'Equipped':'Equip suit'}</button>
  </div></div>`;
 }else if(page==='People'){
  content=`<div id="skillsBody"><h2>People</h2><p>Everyone who knocks, and everyone who came. Their stories change yours.</p><div id="folk">${Object.entries(people).map(([k,q])=>{
   const list=tales.map((t,i)=>({t,i})).filter(o=>o.t.who===k),done=list.filter(o=>profile.tales.includes(o.t.id)).length,met=list.some(o=>profile.cleared>=o.t.need);
   return `<article class="${met?'':'lost'}"><i style="background-image:url(art/face-${k}.jpg)"></i><div><strong>${q.name}</strong><small>${q.role}</small><p>${met?q.mood[done]:'You’ll hear from them after mission '+list[0].t.need+'.'}</p>
   ${met?list.map(({t,i})=>{const ok=profile.open(t),did=profile.tales.includes(t.id);return `<button class="minor ${ok&&!did?'go':''}" data-tale="${i}" ${ok?'':'disabled'}>${did||ok?'':lockIcon}<span>${did?'✓ ':''}${t.title}</span>${ok?'':'<em>'+(profile.cleared<t.need?'After mission '+t.need:'Finish part 1')+'</em>'}</button>`}).join(''):''}
   <em class="perk ${done===2?'on':''}">★ ${q.perk[0]}: ${q.perk[1]}</em></div></article>`}).join('')}</div>
  <h2 class="second">Casebook</h2><p>What Sam knows so far.</p><div id="cases">${casebook.filter(q=>profile.cleared>=q[0]).map(([n,ask,known,m,answer])=>`<article class="${profile.cleared>=m?'solved':''}"><strong>${ask}</strong><p>${known}</p>${profile.cleared>=m?`<b>${answer}</b>`:'<em>Still open</em>'}</article>`).join('')||'<p>Nothing yet. Somebody’s bound to knock.</p>'}</div></div>`;
 }else if(page==='City'){
  const next=4-profile.pages.length%4;
  content=`<div id="skillsBody"><h2>Contracts</h2><p>Finish these in free roam. A new one opens each time.</p>
  <div id="jobs">${profile.jobs.map(j=>{const c=contracts[j.id];return `<div><strong>${c[1]}</strong><span>${c[2]}</span><i><u style="width:${min(100,j.n/c[3]*100)}%"></u></i><em>${min(j.n,c[3])} / ${c[3]} &nbsp; +${c[4]} rep</em></div>`}).join('')}</div>
  <h2 class="second">Comic pages</h2><p>${profile.pages.length===pages.length?'You found every page. Read them in order, like a book.':profile.pages.length+' of '+pages.length+' found. They glow on rooftops across the city. Every fourth page is worth a skill point, '+next+' to go.'}</p>
  <div id="pages">${pages.map(q=>profile.pages.includes(q.id)?`<article><strong>${q.title}</strong><p>${q.text}</p></article>`:`<article class="lost"><strong>${lockIcon} Page ${q.id+1}</strong><p>${zones[zone(q)].toLowerCase().replace(/\b./g,m=>m.toUpperCase())}</p></article>`).join('')}</div>
  <h2 class="second">Cutscenes</h2><div id="reels">${Object.keys(comics).filter(k=>profile.seen.includes(k)||profile.cleared>=(reelNames[k]?.[1]||+k.slice(6)||99)).map(k=>{const t=tales.find(t=>k.startsWith(t.id));return `<button class="minor" data-reel="${k}">${t?t.title+(k===t.id?'':' • '+(k.endsWith('b')?'end':'middle')):reelNames[k]?.[0]||'Mission '+k.slice(6)}</button>`}).join('')||'<p>None watched yet.</p>'}</div></div>`;
 }else{
  const r=profile.rank,up=ranks[r+1],from=ranks[r][1],pct=up?(profile.rep-from)/(up[1]-from)*100:100;
  content=`<div id="skillsBody"><div class="skillHead"><h2>Skills</h2><button class="minor" id="refund" ${!profile.skills.length?'disabled':''}>Refund all</button></div>
  <div id="rank"><div><span>${ranks[r][0]}</span><b>${profile.rep}${up?' / '+up[1]:''} rep</b></div><i><u style="width:${pct}%"></u></i></div>
  <p>Earn a point from each new mission, each rank and every fourth comic page.</p>
  <div id="tree">${['Combat','Evasion','Traversal'].map((title,i)=>`<div><div class="kicker">${title}</div>${[2*i,2*i+1,6+i].map(j=>{
   const owned=profile.skills.includes(j),blocked=needs(j)>=0&&!profile.skills.includes(needs(j));
   return `<button data-learn="${j}" class="${owned?'learned':''}" ${owned||blocked||profile.points<1?'disabled':''}>
    <strong>${talents[j][0]}</strong><span>${talents[j][1]}</span>
    <em>${owned?'✓ Learned':blocked?'Requires '+talents[needs(j)][0]:'Learn • 1 pt'}</em></button>`
  }).join('')}</div>`).join('')}</div></div>`;
 }
 h.innerHTML=`<div id="hqWrap"><nav><button aria-label="Main menu" id="homeBtn"><svg viewBox="0 0 24 24"><path d="M11 3L2 12l9 9 3-3-4-4h12v-4H10l4-4z"/></svg></button>
 ${['Story','People','Suits','Skills','City'].map(s=>`<button class="${s===page&&!(tale&&s==='Story')||complete&&!tale&&s==='Story'||tale&&s==='People'&&(complete||page==='Story')?'lit':''}" data-tab="${s}">${s}${s==='People'&&waiting().length?`<sup>${waiting().length}</sup>`:''}</button>`).join('')}
 <span aria-label="${profile.points} skill points">★ ${profile.points}</span></nav>${content}
 ${storageOK?'':'<p>Storage unavailable. Progress lasts until you leave this page.</p>'}</div>`;
 h.scrollTop=0;el('homeBtn').onclick=goHome;
 for(const b of h.querySelectorAll('[data-tab]'))b.onclick=()=>{if(complete||selected>99)selected=min(profile.cleared,finalMission);viewSuit=profile.suit;hub(b.dataset.tab)};
 for(const b of h.querySelectorAll('[data-mission]'))b.onclick=()=>{selected=+b.dataset.mission;hub()};
 for(const b of h.querySelectorAll('[data-tale]'))b.onclick=()=>{selected=100+ +b.dataset.tale;hub()};
 for(const b of h.querySelectorAll('[data-kit]'))b.onclick=()=>{viewSuit=+b.dataset.kit;hub('Suits')};
 for(const b of h.querySelectorAll('[data-learn]'))b.onclick=()=>{
  const scroll=h.scrollTop;if(profile.buy(+b.dataset.learn)){note(520,1040,.2);saveStory();hub('Skills');h.scrollTop=scroll}
 };
 for(const b of h.querySelectorAll('[data-reel]'))b.onclick=()=>play(b.dataset.reel,()=>hub('City'));
 if(el('refund'))el('refund').onclick=()=>{profile.skills=[];saveStory();hub('Skills')};
 if(el('equip'))el('equip').onclick=()=>{if(viewSuit*2<=profile.cleared){profile.suit=viewSuit;saveStory();hub('Suits')}};
 if(el('fresh'))el('fresh').onclick=()=>{profile.mark=null;saveStory();audio();begin('story')};
 if(el('launch'))el('launch').onclick=()=>{
  audio();
  if(complete&&tale){selected=min(profile.cleared,finalMission);hub('People');return}
  if(complete){if(final)begin('roam');else{selected++;hub()}}
  else begin('story');
 };
}
