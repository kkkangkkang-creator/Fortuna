'use strict';
const $ = id => document.getElementById(id);
const paths = {
  history:'M3 4v6h6 M3 10a9 9 0 1 1 1.6 7 M12 7v5l3 2',
  book:'M5 5q0-2 2-2h10q2 0 2 2v16l-7-4.5L5 21Z',
  copy:'M9 9q0-1 1-1h10q1 0 1 1v11q0 1-1 1H10q-1 0-1-1Z M5 16H4q-1 0-1-1V4q0-1 1-1h10q1 0 1 1v1',
  dice:'M10 4l2-2q1-1 2 0l8 8q1 1 0 2l-4 4 M4 9h9q2 0 2 2v9q0 2-2 2H4q-2 0-2-2v-9q0-2 2-2 M5.5 12.5h.2m2.7 3h.2m2.7 3h.2M16 9h.2',
  lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2 M7 10V7a5 5 0 0 1 10 0v3 M12 14v3',
  unlock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2 M7 10V7a5 5 0 0 1 10-1 M12 14v3',
  spin:'M20 10a8 8 0 1 0-.8 6 M20 4v6h-6',
  filter:'M3 7h3m5 0h10M3 17h10m5 0h3M6 7a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M13 17a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  x:'M5 5l14 14M5 19L19 5',
  info:'M3 12a9 9 0 1 1 18 0a9 9 0 1 1-18 0 M12 11v5m0-9v.3',
  check:'M4 12l5 5 11-11',
  관계:'M12 21C-9 8 7-2 12 7C17-2 33 8 12 21Z',
  사건:'M13 2 4 14h7l-1 8 10-13h-8Z',
  세계:'M4 12a8 8 0 1 1 16 0a8 8 0 1 1-16 0M5 11C-9 23 20 14 22 7Q22 5 18 6',
  비밀:'M11 11a5 5 0 1 1 7 1q-2 1-4 0l-9 9H2v-3l2-2h3v-3h2Z M16 7h.3',
  금기:'M12 2l8 3v6q0 6-8 11-8-5-8-11V5ZM12 7v4m0 4v.1',
  단서:'M2 6h20v14H2ZM2 7l10 7L22 7M2 19l7-7m6 0 7 7'
};
function icon(name) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
const kinds=[...new Set(materials.map(m=>m.kind))];
const db=new Map(materials.map(m=>[m.title,m]));
const key='fortuna.draw.v1';
const empty={now:[],pinned:[false,false,false],kinds,history:[],saved:[]};
function valid(a){return Array.isArray(a)&&a.length===3&&new Set(a).size===3&&a.every(t=>db.has(t))}
function load(){
  try{
    const s=JSON.parse(localStorage.getItem(key));
    if(!s)return empty;
    const selected=s.kinds.filter(k=>kinds.includes(k));
    const ok=valid(s.now);
    return {now:ok?s.now:[],pinned:ok&&s.pinned?.length===3?s.pinned.map(Boolean):empty.pinned,
      history:s.history.filter(valid),saved:s.saved.filter(valid),kinds:selected.length?selected:kinds};
  }catch{return empty}
}
const state=load();
let timer,temporary=false;
function notify(message){
  $('toast').textContent=message;
  $('toast').hidden=false;
  clearTimeout(timer);
  timer=setTimeout(()=>$('toast').hidden=true,2300);
}
function persist(){
  try{localStorage.setItem(key,JSON.stringify(state));temporary=false}
  catch{temporary=true;notify('브라우저 저장이 차단되어 이번 화면에서만 유지돼요')}
}
function pick(list){return list[Math.floor(Math.random()*list.length)]}
function same(a,b){return a.every(t=>b.includes(t))}
function draw(slot=-1){
  const change=[0,1,2].filter(i=>!state.pinned[i]&&(slot===-1||slot===i));
  if(!change.length)return;
  const used=new Set(state.now.filter((_,i)=>!change.includes(i)).map(t=>db.get(t).kind));
  const avoid=new Set([...state.now,...state.history.slice(0,5).flat()]);
  const selected=state.kinds.filter(k=>!used.has(k));
  for(const i of change){
    const kind=pick(selected.length?selected:state.kinds);
    if(selected.length)selected.splice(selected.indexOf(kind),1);
    const pool=materials.filter(m=>m.kind===kind&&!avoid.has(m.title));
    const item=pick(pool.length?pool:materials.filter(m=>m.kind===kind&&!state.now.includes(m.title)));
    state.now[i]=item.title;
    avoid.add(item.title);
  }
  state.history.unshift([...state.now]);
  state.history.length=Math.min(50,state.history.length);
  persist();render(change);
}
function savedIndex(){return state.saved.findIndex(a=>same(a,state.now))}
function controls(){
  const saved=savedIndex()!==-1, n=state.pinned.filter(Boolean).length;
  $('save').setAttribute('aria-pressed',saved);
  $('save').title=saved?'보관 해제':'조합 보관';
  $('save').ariaLabel=$('save').title;
  $('roll').disabled=n===3;
  $('roll').innerHTML=icon('dice')+(!n?'다시 뽑기':n===3?'모두 고정됨':'나머지 뽑기');
  $('help').textContent=n===3?'자물쇠를 눌러 고정을 해제하세요':n?n+'개 고정 중':'마음에 드는 소재를 고정해 보세요';
  $('filter').innerHTML=icon('filter')+'뽑기 설정'+(state.kinds.length===kinds.length?'':' · '+state.kinds.length);
}
function render(changed=[]){
  const focus=document.activeElement?.id;
  $('cards').innerHTML=state.now.map((t,i)=>{
    const m=db.get(t),pin=state.pinned[i];
    return `<article class="k${kinds.indexOf(m.kind)} ${pin?'pinned':''} ${changed.includes(i)?'enter':''}">
      <span class="tag">${icon(m.kind)}${m.kind}</span>
      <button class="pin" id="pin${i}" aria-label="${t} 고정" title="${pin?'고정 해제':'고정'}" aria-pressed="${pin}">${icon(pin?'lock':'unlock')}</button>
      <button class="material" id="item${i}" title="소재 정보"><strong>${t}${icon('info')}</strong><span>${m.desc}</span></button>
      <div class="row"><button class="info" id="info${i}" aria-label="${t} 정보">${icon('info')}소재 정보</button>
      <button class="spin" id="spin${i}" title="이 소재만 다시 뽑기" aria-label="${t} 다시 뽑기" ${pin?'disabled':''}>${icon('spin')}<span>다시 뽑기</span></button></div>
    </article>`;
  }).join('');
  controls();
  if(focus&&$('cards').contains($(focus)))$(focus).focus({preventScroll:true});
}
$('cards').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const i=+b.id.slice(-1);
  if(b.id.startsWith('pin')){
    state.pinned[i]=!state.pinned[i];persist();render();
  }else if(b.id.startsWith('spin'))draw(i);
  else detail(db.get(state.now[i]));
};
const modal=document.querySelector('dialog'),panel=$('panel');
function openPanel(title,html){
  $('dialogTitle').textContent=title;panel.innerHTML=html;panel.scrollTop=0;
  if(!modal.open)modal.showModal();
}
$('close').onclick=()=>modal.close();
modal.onclick=e=>{
  const r=modal.getBoundingClientRect();
  if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close();
};
function detail(m){
  const credit=m.source?`한국학중앙연구원, <a href="https://encykorea.aks.ac.kr/Article/${m.article}" target="_blank" rel="noopener noreferrer">「${m.source}」</a>, 『한국민족문화대백과사전』<br>원전의 모티프를 짧게 재서술했어요.`:'포츄나에서 직접 쓴 테스트 소재예요.';
  openPanel(m.title,`<span class="tag k${kinds.indexOf(m.kind)}">${icon(m.kind)}${m.kind}</span><p>${m.desc}</p><p class="muted">${credit}</p><button class="primary" id="one">이 소재 복사</button>`);
  $('one').onclick=()=>copy([m.title]);
}
$('filter').onclick=()=>{
  openPanel('뽑기 설정',`<p>뽑을 분류를 골라 주세요. 고정한 소재는 유지돼요.</p><div class="options">${kinds.map((k,i)=>`<button class="k${i}" aria-pressed="${state.kinds.includes(k)}">${icon(k)}${k}</button>`).join('')}</div><div class="summary"><span id="count"></span><button id="all">전체 선택</button></div><button class="primary" id="apply">적용하고 뽑기</button>`);
  const buttons=[...panel.querySelectorAll('.options button')];
  function selection(){return kinds.filter((k,i)=>buttons[i].ariaPressed==='true')}
  function update(){
    $('count').textContent=materials.filter(m=>selection().includes(m.kind)).length+'개 소재';
    $('apply').disabled=!selection().length;
    $('apply').textContent=state.pinned.every(Boolean)?'설정 저장':'적용하고 뽑기';
  }
  buttons.forEach(b=>b.onclick=()=>{b.ariaPressed=String(b.ariaPressed!=='true');update()});
  $('all').onclick=()=>{buttons.forEach(b=>b.ariaPressed='true');update()};
  $('apply').onclick=()=>{state.kinds=selection();modal.close();if(state.pinned.every(Boolean)){persist();controls()}else draw()};
  update();
};
function list(saved){
  const rows=saved?state.saved:state.history;
  openPanel(saved?'보관함':'뽑기 기록',`<p class="muted">${saved?'이 브라우저에 보관한 조합이에요.':'최근 50개까지 남아요.'} 조합을 누르면 고정이 풀리고 해당 조합을 불러와요.</p>`+
    (rows.length?rows.map((a,i)=>`<div class="entry"><button data-index="${i}">${a.join(' · ')}</button>${saved?`<button aria-label="${i+1}번 보관 해제" data-remove="${i}">${icon('x')}</button>`:''}</div>`).join(''):'<p class="empty">아직 보관한 조합이 없어요.</p>'));
  panel.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{
    state.now=[...rows[b.dataset.index]];state.pinned=[false,false,false];persist();modal.close();render();
  });
  panel.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{
    state.saved.splice(+b.dataset.remove,1);persist();controls();list(true);
  });
}
$('history').onclick=()=>list(false);
$('shelf').onclick=()=>list(true);
$('save').onclick=()=>{
  const i=savedIndex();
  if(i<0)state.saved.unshift([...state.now]);else state.saved.splice(i,1);
  persist();controls();
  if(!temporary)notify(i<0?'보관함에 저장했어요':'보관함에서 뺐어요');
};
async function copy(titles){
  const str=titles.map(t=>t+' — '+db.get(t).desc).join('\n');
  try{await navigator.clipboard.writeText(str);if(modal.open)modal.close();notify('복사했어요')}
  catch{
    openPanel('직접 복사하기','<p>아래 내용을 길게 눌러 복사해 주세요.</p><textarea readonly rows="7"></textarea>');
    const area=panel.querySelector('textarea');area.value=str;area.focus();area.select();
  }
}
$('roll').onclick=()=>draw();
$('copy').onclick=()=>copy([...state.now]);
if(state.now.length)render();else draw();
