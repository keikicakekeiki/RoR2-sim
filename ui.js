// 画面の描画と操作（UI担当）
{
const $=id=>document.getElementById(id);
const F=['bd','lv','co','pc','hps','pel','hp'];
const fromSkill=(c,k)=>{const s=CH[c].sk[k];return{ch:c,sk:k,bd:CH[c].bd,co:s[1],pc:s[2],hps:s[3],pel:s[4],ac:!!s[5]}};
let S;
try{S=JSON.parse(localStorage.getItem('ror2dmg-v2'))}catch(e){}
if(!S||!S.st||!CH[S.ch]){
  let old;try{old=JSON.parse(localStorage.getItem('ror2dmg-v1'))}catch(e){}
  S={...fromSkill(0,0),lv:10,hp:5000,boss:true,near:true,st:{atg:1,syr:2,lens:2,crow:1,tri:1}};
  if(old&&old.st)Object.assign(S,{st:old.st,hp:old.hp||5000,lv:old.lv||10,boss:!!old.boss,near:!!old.near});
}
const save=()=>{try{localStorage.setItem('ror2dmg-v2',JSON.stringify(S))}catch(e){}};

$('chars').innerHTML=CH.map((c,i)=>`<button type="button" data-c="${i}">${c.n}</button>`).join('');
$('builds').innerHTML=BUILDS.map((b,i)=>`<button type="button" data-b="${i}">${b.n}</button>`).join('');
$('items').innerHTML=Object.keys(RAR).map(r=>`<div class="rar"><i style="background:${COL[r]}"></i>${RAR[r]}</div><div class="items">`+IT.filter(t=>t.r==r).map(t=>`<div class="it" id="t-${t.id}" style="--c:${COL[t.r]}"><div><strong>${t.n}</strong><small>${t.d}</small></div><div class="st"><button type="button" data-m="${t.id}" aria-label="${t.n}を減らす">−</button><output id="c-${t.id}">0</output><button type="button" data-p="${t.id}" aria-label="${t.n}を増やす">＋</button></div></div>`).join('')+'</div>').join('');

function paint(){
  document.querySelectorAll('#chars button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c===S.ch));
  const c=CH[S.ch];
  $('skills').innerHTML=c.sk.map((s,i)=>`<button type="button" data-k="${i}" aria-pressed="${i===S.sk}">${s[0]}</button>`).join('');
  $('skinfo').textContent=`倍率${S.co}% × ${S.pel}ヒット、プロック係数${S.pc}、毎秒${S.hps}回${S.ac?'、必ずクリティカル':''}(目安)`;
  F.forEach(f=>{if(document.activeElement!==$(f))$(f).value=S[f]});
  $('ac').checked=S.ac;$('boss').checked=S.boss;$('near').checked=S.near;
  IT.forEach(t=>{const n=S.st[t.id]||0;$('c-'+t.id).textContent=n;$('t-'+t.id).classList.toggle('on',n>0)});
}

const fmt=x=>x>=1e6?(x/1e6).toFixed(2)+'M':x>=1e4?(x/1e3).toFixed(1)+'k':Math.round(x).toLocaleString();
let timer;
function run(){
  const r=sim(S,S.st,400,7);
  const ttk=r.ttk>=300?'300秒+':r.ttk.toFixed(2)+'秒';
  $('kDps').textContent=$('dDps').textContent=fmt(r.dps);
  $('kTtk').textContent=$('dTtk').textContent=ttk;
  $('kHit').textContent=fmt(r.hit);
  $('kCrit').textContent=Math.round(r.crit*100)+'%'+(r.rawCrit>1&&!S.ac?'(上限)':'');
  const rows=Object.entries(r.tot).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]);
  const mx=rows[0]?rows[0][1]:1;
  $('brk').innerHTML=rows.map(([k,v])=>`<div class="bar"><span>${SRC[k]}</span><i style="width:${(v/mx*100).toFixed(1)}%"></i><span>${(v/r.all*100).toFixed(1)}%</span></div>`).join('');
  $('side').textContent=r.side>0?`Ukuleleの雷で、周りの敵に毎秒約${fmt(r.side)}ダメージ(単体DPSには含みません)`:'';
  clearTimeout(timer);timer=setTimeout(rank,120);
}
function rank(){
  const b0=sim(S,S.st,150,7).dps;
  const res=IT.map(t=>({t,v:sim(S,{...S.st,[t.id]:(S.st[t.id]||0)+1},150,7).dps/b0-1})).sort((a,b)=>b.v-a.v);
  const mx=Math.max(0.0001,res[0].v);
  $('rank').innerHTML=res.map(({t,v})=>`<div class="bar"><span style="color:${COL[t.r]}">${t.n}</span><i style="width:${Math.max(0,v/mx*100).toFixed(1)}%;background:${COL[t.r]}"></i><span>${v>=0?'+':''}${(v*100).toFixed(1)}%</span></div>`).join('');
}
function upd(){save();paint();run()}

$('chars').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;Object.assign(S,fromSkill(+b.dataset.c,0));upd()});
$('skills').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;Object.assign(S,fromSkill(S.ch,+b.dataset.k));upd()});
F.forEach(f=>$(f).addEventListener('input',e=>{const v=parseFloat(e.target.value);if(isNaN(v)||v<0)return;S[f]=v;upd()}));
['ac','boss','near'].forEach(f=>$(f).addEventListener('change',e=>{S[f]=e.target.checked;upd()}));
$('items').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.p||b.dataset.m;S.st[id]=Math.max(0,Math.min(99,(S.st[id]||0)+(b.dataset.p?1:-1)));upd()});
$('builds').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.st={...BUILDS[b.dataset.b].s};upd()});
paint();run();
}
