// ダメージ計算エンジン（計算担当）。DOMに触らないこと
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function sim(cfg,st,trials,seed){
  const g=k=>st[k]||0,R=rng(seed),luck=g('clover');
  const roll=p=>{if(p<=0)return false;if(p>=1)return true;for(let i=0;i<=luck;i++)if(R()<p)return true;return false};
  const lv=Math.max(1,cfg.lv),base=cfg.bd*(1+0.2*(lv-1))*2**g('glass');
  const coef=cfg.co/100,hps=Math.max(0.1,cfg.hps)*(1+0.15*g('syr')),pel=Math.max(1,Math.round(cfg.pel));
  const crit=cfg.ac?1:0.01+0.1*g('lens')+(g('pred')?0.05:0)+(g('scythe')?0.05:0)+(g('scope')?0.05:0);
  const cm=2+g('scope'),H=Math.max(1,cfg.hp);
  const fixed=(cfg.boss?1+0.2*g('apr'):1)*(cfg.near?1+0.2*g('focus'):1)*(1+0.2*g('watch'));
  const tot={skill:0,bleed:0,sticky:0,atg:0,molten:0,charged:0};
  let hp,side=0,T=0,hits=0,skillSum=0;
  const deal=(pre,src)=>{const d=pre*fixed*(hp>0.9*H?1+0.75*g('crow'):1);hp-=d;tot[src]+=d;return d};
  const proc=(pre,pc,m)=>{
    if(pc<=0)return;
    if(g('tri')&&roll(0.1*g('tri')*pc))deal(base*2.4,'bleed');
    if(g('sticky')&&roll(0.05*g('sticky')*pc))deal(pre*1.8,'sticky');
    if(g('uke')&&!(m&1)&&roll(0.25*pc))side+=pre*0.8*(3+2*(g('uke')-1));
    if(g('atg')&&!(m&2)&&roll(0.1*pc)){const p=pre*3*g('atg');deal(p,'atg');proc(p,1,m|2)}
    if(g('charged')&&!(m&4)&&roll(0.1*pc)){const p=pre*5*g('charged');deal(p,'charged');proc(p,1,m|4)}
    if(g('molten')&&!(m&8)&&roll(0.1*pc)){for(let k=0;k<3;k++){const p=pre*3*g('molten');deal(p,'molten');proc(p,0.7,m|8)}}
  };
  for(let i=0;i<trials;i++){
    hp=H;let t=0;
    while(hp>0&&t<300){t+=1/hps;for(let j=0;j<pel&&hp>0;j++){const c=roll(crit);hits++;const pre=base*coef*(c?cm:1);skillSum+=deal(pre,'skill');proc(pre,cfg.pc,0)}}
    T+=t;
  }
  const all=Object.values(tot).reduce((a,b)=>a+b,0);
  return{dps:all/T,ttk:T/trials,hit:skillSum/hits,crit:Math.min(crit,1),rawCrit:crit,tot,all,side:side/T};
}

