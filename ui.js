// 画面の描画と操作（UI担当）
{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=['bd','lv','co','pc','hps','pel','hp','armor'];
const NEG=['armor']; // 負の値を入れてよい欄(アーマーを下げる効果を試せるように)
const r2=x=>+(+x).toFixed(2); // 表示用に小数第2位で丸める(例: 1/3 → 0.33)
// ビルドA/Bごとに保存する値。敵の設定(hp, armor, boss, near)は A/B 共通
const BK=['ch','sk','bd','co','pc','hps','pel','ac','lv','st'];
const fromSkill=(c,k)=>{const s=CH[c].sk[k];return{ch:c,sk:k,bd:CH[c].bd,co:s[1],pc:s[2],hps:s[3],pel:s[4],ac:!!s[5]}};
const pick=o=>{const b={};BK.forEach(k=>b[k]=o[k]);b.st={...(o.st||{})};return b};
const okBuild=b=>!!(b&&b.st&&typeof b.st==='object'&&CH[b.ch]&&CH[b.ch].sk[b.sk]);
const other=k=>k==='A'?'B':'A';

// レア度。data.js の RAR/COL にないレア度(v=Void など)が IT に増えても表示できるように補う
const RAR_X={v:'紫(Void)'},COL_X={v:'var(--v)'};
const rars=[...new Set([...Object.keys(RAR),...IT.map(t=>t.r)])].filter(r=>IT.some(t=>t.r===r));
const rarName=r=>RAR[r]||RAR_X[r]||r;
const rarCol=r=>COL[r]||COL_X[r]||'var(--mut)';
// アイテムのアイコン(オリジナル)。レア度ごとの色と図形に、名前の頭文字2つを入れたインラインSVG。
// 図形もレア度で変えるので、色が見分けにくくても区別できる。新しいアイテムやレア度にも自動で付く
const SHAPE={
  w:'<rect x="3" y="3" width="34" height="34" rx="8"/>',
  g:'<circle cx="20" cy="20" r="18"/>',
  r:'<path d="M20 1 39 20 20 39 1 20Z" stroke-linejoin="round"/>',
  y:'<path d="M20 2 36 11v18L20 38 4 29V11Z" stroke-linejoin="round"/>',
  l:'<path d="M20 2a18 18 0 1 0 0 36a18 18 0 1 0 0-36Z"/><circle cx="20" cy="20" r="14.5" fill="none" stroke="#14171b" stroke-width="1.5" opacity=".45"/>',
  v:'<path d="M13 2h14l11 11v14L27 38H13L2 27V13Z" stroke-linejoin="round"/>'
};
const initials=n=>{const w=String(n).split(/\s+/).filter(x=>/[A-Za-z]/.test(x)&&!/^(of|the|mk\.?)$/i.test(x));
  if(!w.length)return String(n).trim().slice(0,2).toUpperCase();
  return(w.length>1?w[0][0]+w[w.length-1][0]:w[0].slice(0,2)).toUpperCase()};
const icon=t=>{const c=rarCol(t.r),txt=initials(t.n);
  return`<svg class="ico" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><g fill="${c}" stroke="${c}">${SHAPE[t.r]||SHAPE.w}</g><text x="20" y="20" dy=".35em" text-anchor="middle" font-size="${t.r==='r'?13:15}">${esc(txt)}</text></svg>`};
const srcName=k=>(typeof SRC!=='undefined'&&SRC[k])||(IT.find(t=>t.id===k)||{}).n||k;

const KEY='ror2dmg-v3';
let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!okBuild(S)||!S.slot||!okBuild(S.slot.A)||!okBuild(S.slot.B)){
  let old;try{old=JSON.parse(localStorage.getItem('ror2dmg-v2'))}catch(e){}
  S={...fromSkill(0,0),lv:10,hp:5000,armor:0,boss:true,near:true,st:{atg:1,syr:2,lens:2,crow:1,tri:1}};
  if(okBuild(old))Object.assign(S,old,{st:{...old.st}});
  S.cur='A';S.cmp=false;S.slot={A:pick(S),B:pick(S)};
}
if(S.cur!=='A'&&S.cur!=='B')S.cur='A';
if(typeof S.armor!=='number'||!Number.isFinite(S.armor))S.armor=0;
const save=()=>{S.slot[S.cur]=pick(S);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const cfgOf=k=>k===S.cur?S:{...S,...S.slot[k]};

$('chars').innerHTML=CH.map((c,i)=>`<button type="button" data-c="${i}">${esc(c.n)}</button>`).join('');
$('builds').innerHTML=BUILDS.map((b,i)=>`<button type="button" data-b="${i}">${esc(b.n)}</button>`).join('');
$('items').innerHTML=rars.map(r=>`<div class="rar"><i style="background:${rarCol(r)}"></i>${esc(rarName(r))}</div><div class="items">`+IT.filter(t=>t.r===r).map(t=>`<div class="it" id="t-${esc(t.id)}" style="--c:${rarCol(t.r)}">${icon(t)}<div><strong>${esc(t.n)}</strong>${t.d?`<small>${esc(t.d)}</small>`:''}</div><div class="st"><button type="button" data-m="${esc(t.id)}" aria-label="${esc(t.n)}を減らす">−</button><output id="c-${esc(t.id)}">0</output><button type="button" data-p="${esc(t.id)}" aria-label="${esc(t.n)}を増やす">＋</button></div></div>`).join('')+'</div>').join('');

function paint(){
  document.querySelectorAll('#chars button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.c===S.ch));
  const c=CH[S.ch];
  $('skills').innerHTML=c.sk.map((s,i)=>`<button type="button" data-k="${i}" aria-pressed="${i===S.sk}">${esc(s[0])}</button>`).join('');
  $('skinfo').textContent=`倍率${r2(S.co)}% × ${S.pel}ヒット、プロック係数${r2(S.pc)}、毎秒${r2(S.hps)}回${S.ac?'、必ずクリティカル':''}(目安)`;
  F.forEach(f=>{if(document.activeElement!==$(f))$(f).value=r2(S[f])});
  $('ac').checked=S.ac;$('boss').checked=S.boss;$('near').checked=S.near;$('cmp').checked=S.cmp;
  IT.forEach(t=>{const n=S.st[t.id]||0;$('c-'+t.id).textContent=n;$('t-'+t.id).classList.toggle('on',n>0)});
  // 比較モード
  $('slotUI').hidden=!S.cmp;$('cmpRes').hidden=!S.cmp;$('dSlot').hidden=!S.cmp;
  document.querySelectorAll('#slots button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.s===S.cur));
  $('copy').textContent=`今のビルド${S.cur}を${other(S.cur)}にコピー`;
  $('dSlot').textContent=S.cur;
  $('dSlot').setAttribute('aria-label',`ビルド${S.cur}を編集中。押すとビルド${other(S.cur)}に切り替え`);
  document.querySelectorAll('.cur').forEach(e=>e.textContent=S.cmp?`(ビルド${S.cur})`:'');
}

const fmt=x=>x>=1e6?(x/1e6).toFixed(2)+'M':x>=1e4?(x/1e3).toFixed(1)+'k':Math.round(x).toLocaleString();
const fmtT=t=>t>=300?'300秒+':t.toFixed(2)+'秒';
const nItems=st=>Object.entries(st).filter(([k])=>IT.some(t=>t.id===k)).reduce((a,[,v])=>a+(v||0),0);
let timer;
function run(){
  const r=sim(S,S.st,400,7);
  $('kDps').textContent=$('dDps').textContent=fmt(r.dps);
  $('kTtk').textContent=$('dTtk').textContent=fmtT(r.ttk);
  $('kHit').textContent=fmt(r.hit);
  $('kCrit').textContent=Math.round(r.crit*100)+'%'+(r.rawCrit>1&&!S.ac?'(上限)':'');
  const rows=Object.entries(r.tot).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]);
  const mx=rows[0]?rows[0][1]:1;
  $('brk').innerHTML=rows.map(([k,v])=>`<div class="bar"><span>${esc(srcName(k))}</span><i style="width:${(v/mx*100).toFixed(1)}%"></i><span>${(v/r.all*100).toFixed(1)}%</span></div>`).join('');
  $('side').textContent=r.side>0?`Ukuleleの雷で、周りの敵に毎秒約${fmt(r.side)}ダメージ(単体DPSには含みません)`:'';
  if(S.cmp)compare(r);
  clearTimeout(timer);timer=setTimeout(rank,120);
}
function compare(rCur){
  const R={[S.cur]:rCur},o=other(S.cur);
  R[o]=sim(cfgOf(o),cfgOf(o).st,400,7);
  const a=R.A,b=R.B,mx=Math.max(a.dps,b.dps,1e-9);
  const card=k=>{const c=cfgOf(k),r=R[k],win=r.dps>R[other(k)].dps*1.0005;
    return`<div class="cb${k===S.cur?' on':''}"><div class="cbh"><b>ビルド${k}</b>${k===S.cur?'<em>編集中</em>':`<button type="button" data-s="${k}">編集する</button>`}</div>
<small>${esc(CH[c.ch].n)} / ${esc(CH[c.ch].sk[c.sk][0])}・Lv${c.lv}・アイテム${nItems(c.st)}個</small>
<dl><dt>単体DPS${win?' <span class="win">高い</span>':''}</dt><dd class="num">${fmt(r.dps)}</dd><dt>撃破時間</dt><dd class="num">${fmtT(r.ttk)}</dd></dl>
<i class="cbar" style="width:${(r.dps/mx*100).toFixed(1)}%"></i></div>`};
  const dp=a.dps>0?(b.dps/a.dps-1)*100:0,dt=b.ttk-a.ttk;
  let v;
  if(Math.abs(dp)<0.05)v='ビルドAとビルドBの単体DPSはほぼ同じです。';
  else v=`ビルドBはビルドAより、単体DPSが<b class="${dp>0?'up':'dn'}">${dp>0?'+':''}${dp.toFixed(1)}%</b>、撃破時間が<b class="${dt<0?'up':'dn'}">${Math.abs(dt).toFixed(2)}秒${dt<0?'短い':'長い'}</b>です。`;
  if(a.ttk>=300||b.ttk>=300)v+=' 300秒で打ち切ったビルドがあるため、撃破時間の差は正確ではありません。';
  $('cmpRes').innerHTML=`<div class="cmp">${card('A')}${card('B')}</div><p class="verdict">${v}</p>`;
}
function rank(){
  const b0=Math.max(1e-9,sim(S,S.st,150,7).dps);
  const res=IT.map(t=>({t,v:sim(S,{...S.st,[t.id]:(S.st[t.id]||0)+1},150,7).dps/b0-1})).sort((a,b)=>b.v-a.v);
  const mx=Math.max(0.0001,res.length?res[0].v:0);
  $('rank').innerHTML=res.map(({t,v})=>`<div class="bar"><span style="color:${rarCol(t.r)}">${icon(t)}${esc(t.n)}</span><i style="width:${Math.max(0,v/mx*100).toFixed(1)}%;background:${rarCol(t.r)}"></i><span>${v>=0?'+':''}${(v*100).toFixed(1)}%</span></div>`).join('');
}
function upd(){save();paint();run()}
function switchSlot(k){if(k!=='A'&&k!=='B'||k===S.cur)return;save();S.cur=k;Object.assign(S,pick(S.slot[k]));upd()}

$('chars').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;Object.assign(S,fromSkill(+b.dataset.c,0));upd()});
$('skills').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;Object.assign(S,fromSkill(S.ch,+b.dataset.k));upd()});
F.forEach(f=>$(f).addEventListener('input',e=>{const v=parseFloat(e.target.value);if(!Number.isFinite(v)||(v<0&&!NEG.includes(f)))return;S[f]=v;upd()}));
['ac','boss','near','cmp'].forEach(f=>$(f).addEventListener('change',e=>{S[f]=e.target.checked;upd()}));
$('items').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.p||b.dataset.m;S.st[id]=Math.max(0,Math.min(99,(S.st[id]||0)+(b.dataset.p?1:-1)));upd()});
$('builds').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.st={...BUILDS[b.dataset.b].s};upd()});
$('slots').addEventListener('click',e=>{const b=e.target.closest('button');if(b)switchSlot(b.dataset.s)});
$('cmpRes').addEventListener('click',e=>{const b=e.target.closest('button[data-s]');if(b)switchSlot(b.dataset.s)});
$('dSlot').addEventListener('click',()=>switchSlot(other(S.cur)));
$('copy').addEventListener('click',()=>{save();S.slot[other(S.cur)]=pick(S);upd()});
paint();run();
}
