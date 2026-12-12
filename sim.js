// ダメージ計算エンジン（計算担当）。DOMに触らないこと
// アイテムの効果は data.js の IT[].fx だけから読む。sim.js にアイテム固有のコードは書かない
//
// fx: 効果の配列。数値は「1個目の値 + 1個増えるごとの値×(個数-1)」(v/vS、dm/dmS、hits/hitsS、tg/tgS。S付きは省略で0)
//   {t:'dmg', v, vS, if?, hp?}  常時ダメージ倍率 ×(1+値)。効果ごとに別の掛け算
//                               if: 省略=常時 / 'boss'=ボス / 'near'=近く / 'hpAbove'=敵HPが最大の hp 割以上
//   {t:'base', v, vS, stack?}   基礎ダメージ ×(1+値)。stack:'mult' なら ×(1+v)^個数
//   {t:'crit', v, vS}           クリ率 +値
//   {t:'critDmg', v, vS}        クリ倍率 +値(基本は2倍)
//   {t:'aspd', v, vS}           攻撃速度 +値
//   {t:'luck', v, vS}           確率の抽選のやり直し回数 +値
//   {t:'proc', src, p, stack, dm, dmS, hits?, hitsS?, of?, pc, dot?, side?, tg?, tgS?}
//       確率で追加ダメージ。src=内訳のキー(data.js の SRC)
//       確率: stack 'flat'=p / 'linear'=p×個数 / 'hyper'=1-1/(1+p×個数)。どれも ×元の攻撃のプロック係数
//             'always'=プロック係数が0より大きいヒットでは必ず発動(p とプロック係数は使わない)
//       ダメージ: 1発 dm×(of:'hit'=元のヒット(省略時) / 'base'=基礎ダメージ) を hits 発(省略で1)
//       pc: この攻撃のプロック係数。0なら他のアイテムを発動しない。同じ効果からの再発動はしない
//       dot: その秒数かけて0.25秒ごとに等分して入る持続ダメージ(連鎖しない)
//       side: 周りの敵だけに入るダメージ。dm×対象数(tg)を side に計上し、単体DPSには入れない(連鎖しない)
//       min: 元のヒットのダメージ÷基礎ダメージ(クリとアイテムの倍率は含めない)がこの値以上のときだけ発動
//       cd: 発動したら、この秒数は発動しない(効果ごとに別)
//   判定の順番: stack:'always' の効果が先、そのあとは IT に並んでいる順
//   {t:'srcMul', src:[内訳のキー], hits?, hitsS?, v, vS}
//       src の proc を強化する。発射数 +hits(1発ずつプロックする)、ダメージ ×(1+値)
//   {t:'tick', src, iv, dm, dmS, on?, off?, pc}
//       スキルと関係なく iv 秒ごとに 基礎ダメージ×dm。on 秒動いて off 秒止まる(off 省略でずっと動く)。
//       クリはしない。pc でプロックする。tg/tgS は単体の計算では使わない
//   {t:'armor', v, vS, perHit?, hn?, dur?, durS?}
//       敵のアーマーに値を足す(負で下げる)。ヒット=プロック係数>0のヒット(連鎖したアイテムのヒットと tick も含む)
//       perHit:true: ヒットのたびに永続で足す / hn: hn 回ヒットしたら dur 秒足す(効果中はヒットで時間を更新)

const DOT_TICK=0.25;

// アーマーによるダメージ倍率。正: 100/(100+A)、負: 2-100/(100-A)(RoR2 公式 Wiki「Armor」)
function armorMul(a){a=+a||0;return a>=0?100/(100+a):2-100/(100-a)}

// n個のときの値: v + vS×(n-1)
const stackVal=(v,vS,n)=>(v||0)+(vS||0)*(n-1);

// 確率の増え方。プロック係数はあとから掛ける
const stackChance=(e,n,pc)=>{
  const p=e.p||0;
  if(e.stack==='always')return 1;
  return(e.stack==='hyper'?1-1/(1+p*n):e.stack==='linear'?p*n:p)*pc;
};

function sim(cfg,st,trials,seed){
  const R=rng(seed);
  // 持っているアイテムの効果を集める
  const act=[];
  for(const it of (typeof IT!=='undefined'?IT:[])){
    const n=st[it.id]||0;
    if(n>0&&Array.isArray(it.fx))for(const e of it.fx)act.push({e,n});
  }
  let luck=0,crit=cfg.ac?1:0.01,cm=2,aspd=0,baseMul=1,fixed=1;
  const dyn=[],procs=[],tickers=[],armFx=[],mods={},tot={skill:0};
  const addSrc=s=>{tot[s]=tot[s]||0;return s};
  for(const {e,n} of act){
    const v=stackVal(e.v,e.vS,n);
    switch(e.t){
      case'dmg':
        if(e.if==='hpAbove')dyn.push({th:e.hp,mul:1+v});
        else if(!e.if||(e.if==='boss'&&cfg.boss)||(e.if==='near'&&cfg.near))fixed*=1+v;
        break;
      case'base':baseMul*=e.stack==='mult'?(1+(e.v||0))**n:1+v;break;
      case'crit':if(!cfg.ac)crit+=v;break;
      case'critDmg':cm+=v;break;
      case'aspd':aspd+=v;break;
      case'luck':luck+=v;break;
      case'proc':
        procs.push({src:addSrc(e.src||'proc'),n,stack:e.stack,p:e.p,
          dm:stackVal(e.dm,e.dmS,n),hits:e.hits===undefined?1:Math.round(stackVal(e.hits,e.hitsS,n)),
          ofBase:e.of==='base',pc:e.pc||0,dot:e.dot||0,side:!!e.side,tg:e.tg===undefined?1:stackVal(e.tg,e.tgS,n),
          min:e.min||0,cd:e.cd||0});
        break;
      case'srcMul':
        for(const s of [].concat(e.src||[])){const m=mods[s]||(mods[s]={hits:0,mul:1});m.hits+=Math.round(stackVal(e.hits,e.hitsS,n));m.mul*=1+v}
        break;
      case'tick':
        tickers.push({src:addSrc(e.src||'tick'),iv:Math.max(0.05,e.iv||1),dm:stackVal(e.dm,e.dmS,n),
          on:e.on||0,off:e.off||0,pc:e.pc||0});
        break;
      case'armor':
        armFx.push({v,perHit:!!e.perHit,hn:e.hn||0,dur:stackVal(e.dur,e.durS,n)});
        break;
    }
  }
  // 毎ヒット必ず起きる効果(爆発など)を先に処理する。Array.sort は安定なので、残りは IT の順のまま
  procs.sort((a,b)=>(b.stack==='always')-(a.stack==='always'));
  procs.forEach((p,i)=>{p.bit=1<<i;const m=mods[p.src];if(m){p.hits+=m.hits;p.dm*=m.mul}});
  tickers.forEach((k,i)=>k.bit=1<<(procs.length+i));
  const roll=p=>{if(p<=0)return false;if(p>=1)return true;for(let i=0;i<=luck;i++)if(R()<p)return true;return false};
  const lv=Math.max(1,cfg.lv),base=cfg.bd*(1+0.2*(lv-1))*baseMul;
  const coef=cfg.co/100,hps=Math.max(0.1,cfg.hps)*(1+aspd),pel=Math.max(1,Math.round(cfg.pel));
  const H=Math.max(1,cfg.hp),arm0=+cfg.armor||0;
  // 持続ダメージ: これから来るティックごとのダメージをリングバッファにためる
  const dotN=Math.max(1,...procs.map(p=>Math.round(p.dot/DOT_TICK)));
  const ring=new Array(dotN); // ring[k] = {内訳のキー: ダメージ}。k番目に来るティックの分
  let hp,ri,now,side=0,T=0,hits=0,skillSum=0;
  // アーマー: fixedA = 固定倍率 × いまのアーマーの倍率。アーマーが変わるときだけ計算し直す
  // armAcc: perHit で永続的に足した分。armUntil[i]: hn 回ヒットで付く効果の切れる時刻。armNext: 次に効果が切れる時刻
  let fixedA,armAcc,armUntil,armCnt,armNext;
  const armSet=()=>{
    let a=arm0+armAcc;armNext=Infinity;
    armFx.forEach((f,i)=>{if(!f.perHit&&now<armUntil[i]){a+=f.v;armNext=Math.min(armNext,armUntil[i])}});
    fixedA=fixed*armorMul(a);
  };
  // ヒット(プロック係数>0)のときのアーマー効果。そのヒットのダメージが入った後に呼ぶ
  const armHit=()=>{
    armFx.forEach((f,i)=>{
      if(f.perHit){armAcc+=f.v;return}
      if(now>=armUntil[i]&&armCnt[i]>=f.hn)armCnt[i]=0; // 効果が切れたら数え直す
      armCnt[i]++;
      if(armCnt[i]>=f.hn)armUntil[i]=now+f.dur; // 効果中はヒットのたびに時間を更新
    });
    armSet();
  };
  const deal=(pre,src)=>{
    if(now>=armNext)armSet();
    let d=pre*fixedA;
    for(const c of dyn)if(hp>c.th*H)d*=c.mul;
    hp-=d;tot[src]+=d;return d;
  };
  const addDot=(total,dur,src)=>{
    const k=Math.max(1,Math.round(dur/DOT_TICK)),per=total/k;
    for(let j=0;j<k;j++){const r=ring[(ri+j)%dotN]||(ring[(ri+j)%dotN]={});r[src]=(r[src]||0)+per}
  };
  // pre: ヒットのダメージ(クリ込み、固定倍率前)、pc: プロック係数、m: 連鎖マスク、cr: 元のヒットのクリ倍率(min の判定用)
  const proc=(pre,pc,m,cr)=>{
    if(pc<=0)return;
    if(armFx.length)armHit();
    for(const p of procs){
      if(m&p.bit)continue;
      if(p.min&&pre/cr/base<p.min)continue;
      if(p.cd&&now<p.ready)continue;
      if(!roll(stackChance(p,p.n,pc)))continue;
      if(p.cd)p.ready=now+p.cd;
      const dmg=(p.ofBase?base:pre)*p.dm;
      if(p.side){side+=dmg*p.tg*p.hits;continue}
      for(let k=0;k<p.hits;k++){
        if(p.dot){addDot(dmg,p.dot,p.src);continue}
        deal(dmg,p.src);
        proc(dmg,p.pc,m|p.bit,p.ofBase?1:cr);
      }
    }
  };
  // 一定間隔のダメージ(tick)。on 秒動いて off 秒止まる
  const tickOn=(k,time)=>!k.off||time%(k.on+k.off)<k.on-1e-9;
  for(let i=0;i<trials;i++){
    hp=H;ri=0;ring.fill(undefined);now=0;
    armAcc=0;armUntil=armFx.map(()=>0);armCnt=armFx.map(()=>0);armSet();
    for(const p of procs)p.ready=0;
    for(const k of tickers)k.next=0;
    let t=0,next=DOT_TICK;
    while(hp>0&&t<300){
      const ta=t+1/hps;
      // 次の攻撃までに来るティック(持続ダメージ、一定間隔のダメージ)を時刻順に処理。それで倒れたらその時刻で終了
      for(;;){
        let tk=null;for(const k of tickers)if(k.next<=ta&&(!tk||k.next<tk.next))tk=k;
        if(next<=ta&&(!tk||next<=tk.next)){
          now=next;
          if(ring[ri]){
            for(const s in ring[ri])deal(ring[ri][s],s);
            ring[ri]=undefined;
            if(hp<=0){t=next;break}
          }
          ri=(ri+1)%dotN;next+=DOT_TICK;
        }else if(tk){
          now=tk.next;
          if(tickOn(tk,now)){const d=base*tk.dm;deal(d,tk.src);proc(d,tk.pc,tk.bit,1)}
          tk.next+=tk.iv;
          if(hp<=0){t=now;break}
        }else break;
      }
      if(hp<=0)break;
      t=ta;now=ta;
      for(let j=0;j<pel&&hp>0;j++){const c=roll(crit);hits++;const cr=c?cm:1,pre=base*coef*cr;skillSum+=deal(pre,'skill');proc(pre,cfg.pc,0,cr)}
    }
    T+=Math.min(t,300);
  }
  const all=Object.values(tot).reduce((a,b)=>a+b,0);
  return{dps:all/T,ttk:T/trials,hit:skillSum/hits,crit:Math.min(crit,1),rawCrit:crit,tot,all,side:side/T};
}

function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
