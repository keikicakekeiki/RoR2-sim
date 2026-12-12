// アイテム・キャラ・ビルドの定義（データ担当）
// 出典はすべて RoR2 公式 Wiki (riskofrain2.wiki.gg) のページ名。「// 推定」は Wiki で確認できなかった値。
// 数値フィールド(新アイテムのみ): p=発動確率(1個目), dm=ダメージ倍率(合計、1=100%), dmS=1個増えるごとの倍率,
//   tg=対象数, tgS=1個増えるごとの対象数, hits=発動1回の発射数, hitsS=1個増えるごとの発射数, pc=プロック係数
const IT=[
{id:'syr',n:"Soldier's Syringe",r:'w',d:'攻撃速度 +15%'}, // 出典: Wiki「Soldier's Syringe」+15%(+15%)
{id:'lens',n:"Lens-Maker's Glasses",r:'w',d:'クリ率 +10%'}, // 出典: Wiki「Lens-Maker's Glasses」+10%(+10%)
{id:'crow',n:'Crowbar',r:'w',d:'HP90%以上の敵に +75%'}, // 出典: Wiki「Crowbar」+75%(+75%)、HP90%以上
{id:'apr',n:'Armor-Piercing Rounds',r:'w',d:'ボスに +20%'}, // 出典: Wiki「Armor-Piercing Rounds」+20%(+20%)
{id:'focus',n:'Focus Crystal',r:'w',d:'13m以内の敵に +20%'}, // 出典: Wiki「Focus Crystal」+20%(+20%)、13m
{id:'watch',n:'Delicate Watch',r:'w',d:'ダメージ +20%'}, // 出典: Wiki「Delicate Watch」+20%(+20%)
{id:'tri',n:'Tri-Tip Dagger',r:'w',d:'10%で出血(基礎240%)'}, // 出典: Wiki「Tri-Tip Dagger」「Bleed」10%(+10%)、基礎20%×4回/秒×3秒=240%
{id:'sticky',n:'Sticky Bomb',r:'w',d:'5%で合計180%'}, // 出典: Wiki「Sticky Bomb」5%(+5%)、合計180%
{id:'uke',n:'Ukulele',r:'g',d:'25%で雷 合計80%、3体(+2)'}, // 出典: Wiki「Ukulele」25%、合計80%、3体(+2)、プロック係数0.2
{id:'atg',n:'AtG Missile Mk. 1',r:'g',d:'10%で合計300%(+300%)'}, // 出典: Wiki「AtG Missile Mk. 1」10%、合計300%(+300%)、プロック係数1
{id:'pred',n:'Predatory Instincts',r:'g',d:'クリ率 +5%(1個目のみ)'}, // 出典: Wiki「Predatory Instincts」クリ率+5%は1個目のみ
{id:'scythe',n:"Harvester's Scythe",r:'g',d:'クリ率 +5%(1個目のみ)'}, // 出典: Wiki「Harvester's Scythe」クリ率+5%は1個目のみ
{id:'scope',n:'Laser Scope',r:'r',d:'クリ倍率 +1、クリ率 +5%'}, // 出典: Wiki「Laser Scope」クリダメ+100%(+100%)、クリ率+5%(1個目のみ、Survivors of the Void で追加)
{id:'clover',n:'57 Leaf Clover',r:'r',d:'確率の抽選を1回やり直す'}, // 出典: Wiki「57 Leaf Clover」「Luck」抽選 +1回(+1回)
{id:'behemoth',n:'Brilliant Behemoth',r:'r',d:'全ヒットが爆発し合計60%(範囲4m、+2.5m)',
  dm:0.6,dmS:0,tg:0,tgS:0,rad:4,radS:2.5,pc:0}, // 出典: Wiki「Brilliant Behemoth」合計60%、半径4m(+2.5m)。重ねても倍率は増えない。tg=0は範囲内全員。プロック係数0(他アイテムを発動しない)
{id:'molten',n:'Molten Perforator',r:'y',d:'10%で300%×3発(+300%)'}, // 出典: Wiki「Molten Perforator」10%、3発 各合計300%(+300%)、プロック係数0.7
{id:'charged',n:'Charged Perforator',r:'y',d:'10%で合計500%(+500%)'}, // 出典: Wiki「Charged Perforator」10%、合計500%(+500%)、プロック係数1
{id:'glass',n:'Shaped Glass',r:'l',d:'基礎ダメージ ×2'}, // 出典: Wiki「Shaped Glass」基礎ダメージ+100%(+100%、乗算で重なる)
{id:'hook',n:'Sentient Meat Hook',r:'r',d:'20%(+20%)でフック 合計100%、10体(+5)',
  p:0.2,dm:1,dmS:0,tg:10,tgS:5,hits:1,hitsS:0,pc:0.33}, // 出典: Wiki「Sentient Meat Hook」20%(+20%、双曲線で増加: 1-1/(1+0.2×個数))、合計100%、10体(+5)。pc 0.33 は // 推定(Wiki未確認、コミュニティ表の値)
{id:'polylute',n:'Polylute',r:'v',d:'25%で雷 合計60%を3回(+3回)',
  p:0.25,dm:0.6,dmS:0,tg:1,tgS:0,hits:3,hitsS:3,pc:0.2} // 出典: Wiki「Polylute」25%、同じ敵に合計60%×3回(+3回)、Ukulele を Void 化。pc 0.2 は // 推定(Ukulele と同じと仮定)
];
const RAR={w:'白(コモン)',g:'緑(アンコモン)',r:'赤(レジェンダリー)',y:'黄(ボス)',l:'青(ルナー)',v:'紫(Void)'};
const COL={w:'var(--w)',g:'var(--g)',r:'var(--r)',y:'var(--y)',l:'var(--l)',v:'var(--v,#b05cff)'};
const SRC={skill:'スキル',bleed:'出血',sticky:'Sticky Bomb',atg:'AtG',molten:'Molten',charged:'Charged',behemoth:'Behemoth',hook:'Meat Hook',polylute:'Polylute'};
// bd基礎ダメ(Lv1、Lvごとに+20%), スキル: [名前, co倍率%, pc係数, hps攻撃/秒, n 1回のヒット数, ac 必ずクリ]
// 基礎ダメの出典: Wiki 各サバイバーのページ。hps(攻撃/秒)は Wiki に直接の記載がないものが多く、ほぼ // 推定
const CH=[
{n:'コマンドー',bd:12,sk:[ // 出典: Wiki「Commando」基礎12(+2.4)
  ['Double Tap',100,1,3,1], // 出典: Wiki「Commando」100%、pc1。hps // 推定
  ['Phase Round',300,3,1/3,1]]}, // 出典: Wiki「Commando」300%、pc3、クールダウン3秒(→1/3回/秒)
{n:'ハントレス',bd:12,sk:[ // 出典: Wiki「Huntress」基礎12(+2.4)
  ['Strafe',150,1,2,1], // 出典: Wiki「Huntress」150%、pc1。hps // 推定
  ['Flurry',100,0.7,1,3]]}, // 出典: Wiki「Huntress」100%×3本、pc0.7。hps // 推定
{n:'バンディット',bd:12,sk:[ // 出典: Wiki「Bandit」基礎12(+2.4)
  ['Burst',100,0.5,1.2,5], // 出典: Wiki「Bandit」100%×5ペレット、pc0.5。hps // 推定
  ['Blast',330,1,1.5,1]]}, // 出典: Wiki「Bandit」330%、pc1。hps // 推定
{n:'MUL-T',bd:11,sk:[ // 出典: Wiki「MUL-T」基礎11(+2.2)
  ['Auto-Nailgun',70,0.6,8,1], // 出典: Wiki「MUL-T」70%、pc0.6。hps // 推定
  ['Rebar Puncher',600,1,0.8,1], // 出典: Wiki「MUL-T」600%、pc1。hps // 推定
  ['Power-Hammer',360,1,0.9,1]]}, // 出典: Wiki「MUL-T」360%、pc1。hps // 推定
{n:'エンジニア',bd:14,sk:[ // 出典: Wiki「Engineer」基礎14(+2.8)
  ['Bouncing Grenades',100,1,2,1]]}, // 出典: Wiki「Engineer」100%/発、pc1。hps // 推定
{n:'アーティフィサー',bd:12,sk:[ // 出典: Wiki「Artificer」基礎12(+2.4)
  ['Flame Bolt',220,1,1.5,1], // 出典: Wiki「Artificer」220%(旧データの280%は誤り)、pc1。hps // 推定
  ['Plasma Bolt',280,1,1.5,1]]}, // 出典: Wiki「Artificer」280%、pc1。hps // 推定
{n:'マーセナリー',bd:12,sk:[ // 出典: Wiki「Mercenary」基礎12(+2.4)
  ['Laser Sword',130,1,2.4,1]]}, // 出典: Wiki「Mercenary」130%、pc1。hps // 推定
{n:'REX',bd:12,sk:[ // 出典: Wiki「REX」基礎12(+2.4)
  ['DIRECTIVE: Inject',80,0.5,4,1]]}, // 出典: Wiki「REX」80%/本、pc0.5。hps // 推定
{n:'ローダー',bd:12,sk:[ // 出典: Wiki「Loader」基礎12(+2.4)
  ['Knuckleboom',320,1,1.2,1]]}, // 出典: Wiki「Loader」320%、pc1。hps // 推定
{n:'アクリッド',bd:15,sk:[ // 出典: Wiki「Acrid」基礎15(+3)
  ['Vicious Wounds',200,1,1.5,1]]}, // 出典: Wiki「Acrid」200%(3段目は400%、ここでは無視)、pc1。hps // 推定
{n:'キャプテン',bd:12,sk:[ // 出典: Wiki「Captain」基礎12(+2.4)
  ['Vulcan Shotgun',120,0.75,1,8]]}, // 出典: Wiki「Captain」120%×8ペレット、pc0.75。hps // 推定
{n:'レールガンナー',bd:12,sk:[ // 出典: Wiki「Railgunner」基礎12(+2.4)
  ['XQR Smart Round',100,1,2,1], // 出典: Wiki「Railgunner」100%、pc1。hps // 推定
  ['M99 スコープ射撃',1000,1,0.5,1,1]]}, // 出典: Wiki「Railgunner」M99 Sniper 1000%(旧名「HH44」は別スキルのため修正)。弱点ヒット=必ずクリと仮定。pc・hps // 推定
{n:'ボイドフィーンド',bd:12,sk:[ // 基礎12 // 推定
  ['Drown',50,0.3,6,1]]}, // 倍率・pc・hps すべて // 推定
{n:'シーカー',bd:12,sk:[ // 基礎12 // 推定
  ['Spirit Punch',250,1,1.5,1]]}, // 倍率・pc・hps すべて // 推定
{n:'フォールスサン',bd:12,sk:[ // 基礎12 // 推定
  ['Club of the Forsaken',220,1,1.2,1]]}, // 倍率・pc・hps すべて // 推定
{n:'CHEF',bd:12,sk:[ // 基礎12 // 推定
  ['Dice',250,1,1.4,1]]} // 倍率・pc・hps すべて // 推定
];
const BUILDS=[
{n:'クリティカル型',s:{lens:6,scope:1,pred:1,scythe:1,crow:2,syr:3,watch:1}},
{n:'プロック型',s:{atg:3,uke:2,tri:3,sticky:2,clover:1,charged:1,molten:1,syr:3}},
{n:'ボス狩り',s:{apr:5,focus:3,crow:3,atg:2,lens:3,glass:1}},
{n:'Void・レア型',s:{behemoth:1,hook:2,polylute:2,syr:3,lens:3,clover:1}},
{n:'全部0にする',s:{}}
];
