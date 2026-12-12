// アイテム・キャラ・ビルドの定義（データ担当）
const IT=[
{id:'syr',n:"Soldier's Syringe",r:'w',d:'攻撃速度 +15%'},
{id:'lens',n:"Lens-Maker's Glasses",r:'w',d:'クリ率 +10%'},
{id:'crow',n:'Crowbar',r:'w',d:'HP90%以上の敵に +75%'},
{id:'apr',n:'Armor-Piercing Rounds',r:'w',d:'ボスに +20%'},
{id:'focus',n:'Focus Crystal',r:'w',d:'13m以内の敵に +20%'},
{id:'watch',n:'Delicate Watch',r:'w',d:'ダメージ +20%'},
{id:'tri',n:'Tri-Tip Dagger',r:'w',d:'10%で出血(基礎240%)'},
{id:'sticky',n:'Sticky Bomb',r:'w',d:'5%で合計180%'},
{id:'uke',n:'Ukulele',r:'g',d:'25%で雷 合計80%、3体(+2)'},
{id:'atg',n:'AtG Missile Mk. 1',r:'g',d:'10%で合計300%(+300%)'},
{id:'pred',n:'Predatory Instincts',r:'g',d:'クリ率 +5%(1個目のみ)'},
{id:'scythe',n:"Harvester's Scythe",r:'g',d:'クリ率 +5%(1個目のみ)'},
{id:'scope',n:'Laser Scope',r:'r',d:'クリ倍率 +1、クリ率 +5%'},
{id:'clover',n:'57 Leaf Clover',r:'r',d:'確率の抽選を1回やり直す'},
{id:'molten',n:'Molten Perforator',r:'y',d:'10%で300%×3発(+300%)'},
{id:'charged',n:'Charged Perforator',r:'y',d:'10%で合計500%(+500%)'},
{id:'glass',n:'Shaped Glass',r:'l',d:'基礎ダメージ ×2'}
];
const RAR={w:'白(コモン)',g:'緑(アンコモン)',r:'赤(レジェンダリー)',y:'黄(ボス)',l:'青(ルナー)'};
const COL={w:'var(--w)',g:'var(--g)',r:'var(--r)',y:'var(--y)',l:'var(--l)'};
const SRC={skill:'スキル',bleed:'出血',sticky:'Sticky Bomb',atg:'AtG',molten:'Molten',charged:'Charged'};
// bd基礎ダメ, co倍率%, pc係数, hps攻撃/秒, n 1回のヒット数, ac 必ずクリ
const CH=[
{n:'コマンドー',bd:12,sk:[['Double Tap',100,1,3,1],['Phase Round',300,3/3,0.5,1]]},
{n:'ハントレス',bd:12,sk:[['Strafe',150,1,2,1],['Flurry',100,0.7,1,3]]},
{n:'バンディット',bd:12,sk:[['Burst',100,0.5,1.2,5],['Blast',330,1,1.5,1]]},
{n:'MUL-T',bd:11,sk:[['Auto-Nailgun',70,0.6,8,1],['Rebar Puncher',600,1,0.8,1],['Power-Hammer',360,1,0.9,1]]},
{n:'エンジニア',bd:14,sk:[['Bouncing Grenades',100,1,2,1]]},
{n:'アーティフィサー',bd:12,sk:[['Flame Bolt',280,1,1.5,1],['Plasma Bolt',280,1,1.5,1]]},
{n:'マーセナリー',bd:12,sk:[['Laser Sword',130,1,2.4,1]]},
{n:'REX',bd:12,sk:[['DIRECTIVE: Inject',80,0.5,4,1]]},
{n:'ローダー',bd:12,sk:[['Knuckleboom',320,1,1.2,1]]},
{n:'アクリッド',bd:15,sk:[['Vicious Wounds',200,1,1.5,1]]},
{n:'キャプテン',bd:12,sk:[['Vulcan Shotgun',120,0.75,1,8]]},
{n:'レールガンナー',bd:12,sk:[['XQR Smart Round',100,1,2,1],['HH44 スコープ射撃',1000,1,0.5,1,1]]},
{n:'ボイドフィーンド',bd:12,sk:[['Drown',50,0.3,6,1]]},
{n:'シーカー',bd:12,sk:[['Spirit Punch',250,1,1.5,1]]},
{n:'フォールスサン',bd:12,sk:[['Club of the Forsaken',220,1,1.2,1]]},
{n:'CHEF',bd:12,sk:[['Dice',250,1,1.4,1]]}
];
const BUILDS=[
{n:'クリティカル型',s:{lens:6,scope:1,pred:1,scythe:1,crow:2,syr:3,watch:1}},
{n:'プロック型',s:{atg:3,uke:2,tri:3,sticky:2,clover:1,charged:1,molten:1,syr:3}},
{n:'ボス狩り',s:{apr:5,focus:3,crow:3,atg:2,lens:3,glass:1}},
{n:'全部0にする',s:{}}
];
