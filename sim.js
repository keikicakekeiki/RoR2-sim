// ダメージ計算エンジン（計算担当）。DOMに触らないこと
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// アーマーによるダメージ倍率。正: 100/(100+A)、負: 2-100/(100-A)(RoR2 公式 Wiki「Armor」)
function armorMul(a){a=+a||0;return a>=0?100/(100+a):2-100/(100-a)}

// 出血は 3秒(0.25秒ごと12回)かけて入る持続ダメージ。12回のティックに等分して時間経過で計上する
const BLEED_TICK=0.25,BLEED_N=12;

// 連鎖防止用のビット(同じアイテムが自分自身から再発動しないように)
const M_UKE=1,M_ATG=2,M_CHG=4,M_MOL=8,M_HOOK=16,M_POLY=32;

function sim(cfg,st,trials,seed){
  const g=k=>st[k]||0,R=rng(seed),luck=g('clover');
  const roll=p=>{if(p<=0)return false;if(p>=1)return true;for(let i=0;i<=luck;i++)if(R()<p)return true;return false};
  const lv=Math.max(1,cfg.lv),base=cfg.bd*(1+0.2*(lv-1))*2**g('glass');
  const coef=cfg.co/100,hps=Math.max(0.1,cfg.hps)*(1+0.15*g('syr')),pel=Math.max(1,Math.round(cfg.pel));
  const crit=cfg.ac?1:0.01+0.1*g('lens')+(g('pred')?0.05:0)+(g('scythe')?0.05:0)+(g('scope')?0.05:0);
  const cm=2+g('scope'),H=Math.max(1,cfg.hp);
  const fixed=(cfg.boss?1+0.2*g('apr'):1)*(cfg.near?1+0.2*g('focus'):1)*(1+0.2*g('watch'))*armorMul(cfg.armor);
  const tot={skill:0,bleed:0,sticky:0,atg:0,molten:0,charged:0,behemoth:0,hook:0,polylute:0};
  const ring=new Float64Array(BLEED_N); // これから来る12回分のティックに入る出血ダメージ
  let hp,ri,side=0,T=0,hits=0,skillSum=0;
  const deal=(pre,src)=>{const d=pre*fixed*(hp>0.9*H?1+0.75*g('crow'):1);hp-=d;tot[src]+=d;return d};
  const bleed=total=>{const per=total/BLEED_N;for(let k=0;k<BLEED_N;k++)ring[k]+=per};
  // pre: ヒットのダメージ(クリ込み、固定倍率前)、pc: プロック係数、m: 連鎖マスク
  const proc=(pre,pc,m)=>{
    if(pc<=0)return;
    // Brilliant Behemoth: プロック係数>0の全ヒットに合計60%(+60%)の爆発。爆発自体はプロックしない
    if(g('behemoth'))deal(pre*0.6*g('behemoth'),'behemoth');
    if(g('tri')&&roll(0.1*g('tri')*pc))bleed(base*2.4);
    if(g('sticky')&&roll(0.05*g('sticky')*pc))deal(pre*1.8,'sticky');
    if(g('uke')&&!(m&M_UKE)&&roll(0.25*pc))side+=pre*0.8*(3+2*(g('uke')-1));
    if(g('atg')&&!(m&M_ATG)&&roll(0.1*pc)){const p=pre*3*g('atg');deal(p,'atg');proc(p,1,m|M_ATG)}
    if(g('charged')&&!(m&M_CHG)&&roll(0.1*pc)){const p=pre*5*g('charged');deal(p,'charged');proc(p,1,m|M_CHG)}
    if(g('molten')&&!(m&M_MOL)&&roll(0.1*pc)){for(let k=0;k<3;k++){const p=pre*3*g('molten');deal(p,'molten');proc(p,0.7,m|M_MOL)}}
    // Sentient Meat Hook: 20%(+20%)で合計100%、プロック係数0.33。スタックは対象数が増えるだけなので単体では1発
    if(g('hook')&&!(m&M_HOOK)&&roll(0.2*g('hook')*pc)){const p=pre*1;deal(p,'hook');proc(p,0.33,m|M_HOOK)}
    // Polylute: 25%で合計60%を3回(+3回)、プロック係数0.2
    if(g('polylute')&&!(m&M_POLY)&&roll(0.25*pc)){for(let k=0;k<3*g('polylute');k++){const p=pre*0.6;deal(p,'polylute');proc(p,0.2,m|M_POLY)}}
  };
  for(let i=0;i<trials;i++){
    hp=H;ri=0;ring.fill(0);
    let t=0,next=BLEED_TICK;
    while(hp>0&&t<300){
      const ta=t+1/hps;
      // 次の攻撃までに来る出血ティックを先に処理(出血で倒れたらその時刻で終了)
      while(next<=ta&&hp>0){
        if(ring[ri]>0){deal(ring[ri],'bleed');ring[ri]=0;if(hp<=0)t=next}
        ri=(ri+1)%BLEED_N;next+=BLEED_TICK;
      }
      if(hp<=0)break;
      t=ta;
      for(let j=0;j<pel&&hp>0;j++){const c=roll(crit);hits++;const pre=base*coef*(c?cm:1);skillSum+=deal(pre,'skill');proc(pre,cfg.pc,0)}
    }
    T+=Math.min(t,300);
  }
  const all=Object.values(tot).reduce((a,b)=>a+b,0);
  return{dps:all/T,ttk:T/trials,hit:skillSum/hits,crit:Math.min(crit,1),rawCrit:crit,tot,all,side:side/T};
}
