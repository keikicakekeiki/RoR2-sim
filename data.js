// アイテム・キャラ・ビルドの定義（データ担当）
// 出典表記: 「検索結果より」= Web 検索で Wiki ページの抜粋を確認した値。「// 推定」= Wiki を開いて確認できていない値
// (この作業環境からは riskofrain2.wiki.gg に接続できなかったため)。「要確認: Wiki「…」」は確認すべきページ名
// fx=効果の配列。計算担当の sim.js は、この fx だけを見て計算する(アイテム固有のコードは持たない)。
// 数値は「1個目の値 + 1個増えるごとの値×(個数−1)」。v/vS、dm/dmS、hits/hitsS、tg/tgS の組で、S 付きは省略すると0。
//   t:'dmg'     常時ダメージ ×(1+v+vS×(n−1))。if:'boss' / 'near' / 'hpAbove'(敵HPが hp 以上の割合のとき)。省略で常時
//   t:'base'    基礎ダメージ倍率。stack:'mult' なら ×(1+v)^n
//   t:'crit'    クリ率 +v(+vS)      t:'critDmg' クリ倍率 +v(+vS)(基本の2倍に足す)
//   t:'aspd'    攻撃速度 +v(+vS)    t:'luck'    抽選のやり直し回数 +v(+vS)
//   t:'proc'    確率で追加ダメージ。src=内訳のキー(SRC)。確率は stack で決まり、元の攻撃のプロック係数を掛ける:
//               'flat' → p、'linear' → p×n、'hyper' → 1−1/(1+p×n)、'always' → プロック係数>0 のヒットで必ず(係数を掛けない)
//               dm/dmS=1発の倍率、hits/hitsS=発射数(省略で1)、of:'hit'(ヒットのダメージ、省略時)/'base'(基礎ダメージ)、
//               pc=この攻撃のプロック係数(0なら連鎖しない)、dot=その秒数かけて0.25秒ごとに入る、
//               side:true=周りの敵だけに入る(dm×tg を周りへのダメージに計上)、
//               min=ヒットのダメージ÷基礎ダメージ がこの値以上のときだけ(クリ・アイテム倍率は含めない)、cd=クールダウン秒
//   t:'srcMul'  src(内訳のキーの配列)の発射数 +hits、ダメージ ×(1+v+vS×(n−1))
//   t:'tick'    スキルと関係なく iv 秒ごとに dm(of:'base' なら基礎ダメージの倍率)。on 秒動いて off 秒止まる。pc でプロック。クリなし
//   t:'armor'   敵のアーマーに v(+vS)を足す(負で下げる)。perHit:true=ヒットごとに永続で足す。hn=hn 回ヒット後に足し dur(+durS)秒続く
// 判定の順番: stack:'always' の proc が先、残りは IT に並んでいる順(Charged → Molten → Hook → Polylute の順は、乱数を引く順番を旧 sim.js に合わせるため)
const IT=[
{id:'syr',n:"Soldier's Syringe",r:'w',d:'攻撃速度 +15%',
  fx:[{t:'aspd',v:0.15,vS:0.15}]}, // 推定。要確認: Wiki「Soldier's Syringe」。+15%(+15%)
{id:'lens',n:"Lens-Maker's Glasses",r:'w',d:'クリ率 +10%',
  fx:[{t:'crit',v:0.1,vS:0.1}]}, // 推定。要確認: Wiki「Lens-Maker's Glasses」。+10%(+10%)
{id:'crow',n:'Crowbar',r:'w',d:'HP90%以上の敵に +75%',
  fx:[{t:'dmg',v:0.75,vS:0.75,if:'hpAbove',hp:0.9}]}, // 推定。要確認: Wiki「Crowbar」。+75%(+75%)、HP90%以上
{id:'apr',n:'Armor-Piercing Rounds',r:'w',d:'ボスに +20%',
  fx:[{t:'dmg',v:0.2,vS:0.2,if:'boss'}]}, // 推定。要確認: Wiki「Armor-Piercing Rounds」。+20%(+20%)
{id:'focus',n:'Focus Crystal',r:'w',d:'13m以内の敵に +20%',
  fx:[{t:'dmg',v:0.2,vS:0.2,if:'near'}]}, // 推定。要確認: Wiki「Focus Crystal」。+20%(+20%)、13m
{id:'watch',n:'Delicate Watch',r:'w',d:'ダメージ +20%',
  fx:[{t:'dmg',v:0.2,vS:0.2}]}, // 推定。要確認: Wiki「Delicate Watch」。+20%(+20%)
{id:'tri',n:'Tri-Tip Dagger',r:'w',d:'10%で出血(基礎240%)',
  fx:[{t:'proc',src:'bleed',p:0.1,stack:'linear',dm:2.4,of:'base',dot:3,pc:0}]}, // 推定。要確認: Wiki「Tri-Tip Dagger」「Bleed」。10%(+10%)、基礎20%×4回/秒×3秒=240%
{id:'sticky',n:'Sticky Bomb',r:'w',d:'5%で合計180%',
  fx:[{t:'proc',src:'sticky',p:0.05,stack:'linear',dm:1.8,pc:0}]}, // 推定。要確認: Wiki「Sticky Bomb」。5%(+5%)、合計180%。pc 0 は今の計算に合わせた値で // 推定
{id:'mocha',n:'Mocha',r:'w',d:'攻撃速度 +7.5%(+7.5%)',
  fx:[{t:'aspd',v:0.075,vS:0.075}]}, // 攻撃速度 +7.5%(+7.5%): 検索結果より(旧 Wiki「Mocha」の抜粋)。移動速度 +7% は計算に関係しないので省略
{id:'uke',n:'Ukulele',r:'g',d:'25%で雷 合計80%、3体(+2)',
  fx:[{t:'proc',src:'uke',p:0.25,stack:'flat',dm:0.8,tg:3,tgS:2,side:true,pc:0.2}]}, // 推定。要確認: Wiki「Ukulele」。25%、合計80%、3体(+2)。プロック係数0.2 は検索結果より(Ukulele の解説の抜粋)
{id:'atg',n:'AtG Missile Mk. 1',r:'g',d:'10%で合計300%(+300%)',
  fx:[{t:'proc',src:'atg',p:0.1,stack:'flat',dm:3,dmS:3,pc:1}]}, // 推定。要確認: Wiki「AtG Missile Mk. 1」。10%、合計300%(+300%)、プロック係数1
{id:'pred',n:'Predatory Instincts',r:'g',d:'クリ率 +5%(1個目のみ)',
  fx:[{t:'crit',v:0.05}]}, // 推定。要確認: Wiki「Predatory Instincts」。クリ率+5%は1個目のみ
{id:'scythe',n:"Harvester's Scythe",r:'g',d:'クリ率 +5%(1個目のみ)',
  fx:[{t:'crit',v:0.05}]}, // 推定。要確認: Wiki「Harvester's Scythe」。クリ率+5%は1個目のみ
{id:'kjaro',n:"Kjaro's Band",r:'g',d:'400%以上のヒットで炎の竜巻 合計300%(+300%)、10秒に1回',
  fx:[{t:'proc',src:'kjaro',stack:'always',dm:3,dmS:3,pc:0,min:4,cd:10}]},
  // 400%以上・合計300%(+300%)・10秒: 検索結果より(Wiki「Kjaro's Band」の抜粋)。300% は時間をかけて入るが、ここでは発動時にまとめて計上
  // pc 0: 検索結果より(旧 Wiki の古い一覧。現行版は未確認なので // 推定)。しきい値が「以上」か「超」かは資料により違う // 推定(以上とした)
{id:'runald',n:"Runald's Band",r:'g',d:'400%以上のヒットで氷の爆発 合計250%(+250%)、10秒に1回',
  fx:[{t:'proc',src:'runald',stack:'always',dm:2.5,dmS:2.5,pc:0,min:4,cd:10}]},
  // 400%以上・合計250%(+250%)・10秒: 検索結果より(Wiki「Runald's Band」の抜粋)。スロー効果は省略。pc 0 は // 推定(Kjaro's Band と同じ)
  // ゲームでは Kjaro's Band とクールダウンが共通(// 推定)。ここでは別々の10秒だが、条件と時間が同じなので同じヒットで一緒に発動し、結果は変わらない
{id:'scope',n:'Laser Scope',r:'r',d:'クリ倍率 +1、クリ率 +5%',
  fx:[{t:'critDmg',v:1,vS:1},{t:'crit',v:0.05}]}, // 推定。要確認: Wiki「Laser Scope」。クリダメ+100%(+100%)、クリ率+5%(1個目のみ、Survivors of the Void で追加)
{id:'clover',n:'57 Leaf Clover',r:'r',d:'確率の抽選を1回やり直す',
  fx:[{t:'luck',v:1,vS:1}]}, // 推定。要確認: Wiki「57 Leaf Clover」「Luck」。抽選 +1回(+1回)
{id:'behemoth',n:'Brilliant Behemoth',r:'r',d:'全ヒットが爆発し合計60%(範囲4m、+2.5m)',
  fx:[{t:'proc',src:'behemoth',stack:'always',dm:0.6,dmS:0,pc:0}]}, // 推定。要確認: Wiki「Brilliant Behemoth」。合計60%、半径4m(+2.5m、単体の計算には関係しない)。重ねても倍率は増えない。プロック係数0(他アイテムを発動しない)
{id:'icbm',n:'Pocket I.C.B.M.',r:'r',d:'ミサイル +2発、ダメージ +0%(+50%)',
  fx:[{t:'srcMul',src:['atg'],hits:2,v:0,vS:0.5}]},
  // レア度 r(レジェンダリー、Survivors of the Void で追加): 検索結果より(Wiki「Pocket I.C.B.M.」の抜粋でレジェンダリー、ロシア語版 Wiki の一覧でもレジェンダリー)。
  //   旧 Wiki(fandom)の「Items」の一覧だけがアンコモンに載せているが、少数意見として採らなかった
  // 効果の数値は // 推定(Wiki「Pocket I.C.B.M.」で要確認)。ミサイル系アイテムとエクイップメントが +2発(1発ずつプロック)。2個目以降はミサイルのダメージ +50%ずつ
{id:'tesla',n:'Unstable Tesla Coil',r:'r',d:'0.5秒ごとに雷 200%、3体(+2)。10秒ごとにON/OFF',
  fx:[{t:'tick',src:'tesla',iv:0.5,dm:2,of:'base',on:10,off:10,tg:3,tgS:2,pc:0.3}]},
  // 200%・0.5秒ごと・3体(+2)・10秒ON/10秒OFF・pc 0.3: 検索結果より(攻略サイトとコミュニティ表。Wiki ではないので // 推定扱い)
  // 重ねて増えるのは対象数だけなので、単体へのダメージは個数で変わらない
{id:'scorpion',n:'Symbiotic Scorpion',r:'r',d:'ヒットごとにアーマー -2(+2)、永続',
  fx:[{t:'armor',v:-2,vS:-2,perHit:true}]},
  // // 推定(Wiki「Symbiotic Scorpion」で要確認)。上限なしでアーマーが下がり続け、0未満ではダメージが増える
{id:'justice',n:'Shattering Justice',r:'r',d:'5回ヒットでアーマー -60、8秒(+8秒)',
  fx:[{t:'armor',v:-60,hn:5,dur:8,durS:8}]},
  // // 推定(Wiki「Shattering Justice」で要確認)。単体に攻撃し続ける前提なら、5ヒット目以降はずっとアーマー -60
{id:'charged',n:'Charged Perforator',r:'y',d:'10%で合計500%(+500%)',
  fx:[{t:'proc',src:'charged',p:0.1,stack:'flat',dm:5,dmS:5,pc:1}]}, // 推定。要確認: Wiki「Charged Perforator」。10%、合計500%(+500%)、プロック係数1
{id:'molten',n:'Molten Perforator',r:'y',d:'10%で300%×3発(+300%)',
  fx:[{t:'proc',src:'molten',p:0.1,stack:'flat',dm:3,dmS:3,hits:3,pc:0.7}]}, // 推定。要確認: Wiki「Molten Perforator」。10%、3発 各合計300%(+300%)、プロック係数0.7
{id:'glass',n:'Shaped Glass',r:'l',d:'基礎ダメージ ×2',
  fx:[{t:'base',v:1,stack:'mult'}]}, // 推定。要確認: Wiki「Shaped Glass」。基礎ダメージ+100%(+100%、乗算で重なる)
{id:'hook',n:'Sentient Meat Hook',r:'r',d:'約16.7%でフック 合計100%、10体(+5)。確率は双曲線で増加(2個で約28.6%)',
  fx:[{t:'proc',src:'hook',p:0.2,stack:'hyper',dm:1,dmS:0,hits:1,hitsS:0,tg:10,tgS:5,pc:0.33}]},
  // 確率: 検索結果より(Wiki「Sentient Meat Hook」の抜粋)。説明文の「20%(+20%)」は係数で、実際は 1-1/(1+0.2×個数) → 1個16.7%、2個28.6%
  // pc 0.33: 検索結果より(同ページの抜粋)。合計100%、10体(+5) は // 推定
{id:'polylute',n:'Polylute',r:'v',d:'25%で雷 合計60%を3回(+3回)',
  fx:[{t:'proc',src:'polylute',p:0.25,stack:'flat',dm:0.6,dmS:0,hits:3,hitsS:3,pc:0.2}]}
  // 25%、同じ敵に合計60%×3回(+3回): 検索結果より(Polylute の解説の抜粋)。pc 0.2 は // 推定(Ukulele と同じと仮定)
];
const RAR={w:'白(コモン)',g:'緑(アンコモン)',r:'赤(レジェンダリー)',y:'黄(ボス)',l:'青(ルナー)',v:'紫(Void)'};
const COL={w:'var(--w)',g:'var(--g)',r:'var(--r)',y:'var(--y)',l:'var(--l)',v:'var(--v,#b05cff)'};
const SRC={skill:'スキル',bleed:'出血',uke:'Ukulele(周り)',sticky:'Sticky Bomb',atg:'AtG',molten:'Molten',charged:'Charged',behemoth:'Behemoth',hook:'Meat Hook',polylute:'Polylute',kjaro:"Kjaro's Band",runald:"Runald's Band",tesla:'Tesla Coil'};
// bd基礎ダメ(Lv1、Lvごとに+20%), スキル: [名前, co倍率%, pc係数, hps攻撃/秒, n 1回のヒット数, ac 必ずクリ]
// 基礎ダメ・倍率・pc・hps は、とくに書いていなければすべて // 推定(Wiki 各サバイバーのページで要確認)
const CH=[
{n:'コマンドー',bd:12,sk:[ // 推定。要確認: Wiki「Commando」。基礎12(+2.4)
  ['Double Tap',100,1,3,1], // 推定。要確認: Wiki「Commando」。100%、pc1。hps // 推定
  ['Phase Round',300,3,1/3,1]]}, // 推定。要確認: Wiki「Commando」。300%、pc3、クールダウン3秒(→1/3回/秒)
{n:'ハントレス',bd:12,sk:[ // 推定。要確認: Wiki「Huntress」。基礎12(+2.4)
  ['Strafe',150,1,2,1], // 推定。要確認: Wiki「Huntress」。150%、pc1。hps // 推定
  ['Flurry',100,0.7,1,3]]}, // 推定。要確認: Wiki「Huntress」。100%×3本、pc0.7。hps // 推定
{n:'バンディット',bd:12,sk:[ // 推定。要確認: Wiki「Bandit」。基礎12(+2.4)
  ['Burst',100,0.5,1.2,5], // 推定。要確認: Wiki「Bandit」。100%×5ペレット、pc0.5。hps // 推定
  ['Blast',330,1,1.5,1]]}, // 推定。要確認: Wiki「Bandit」。330%、pc1。hps // 推定
{n:'MUL-T',bd:11,sk:[ // 推定。要確認: Wiki「MUL-T」。基礎11(+2.2)
  ['Auto-Nailgun',70,0.6,8,1], // 70%: 検索結果より(Wiki の抜粋)。pc0.6・hps // 推定
  ['Rebar Puncher',600,1,0.8,1], // 推定。要確認: Wiki「MUL-T」。600%、pc1。hps // 推定
  ['Scrap Launcher',360,1,0.9,1]]}, // 旧名「Power-Hammer」は MUL-T に無いスキル名のため修正。360%: 検索結果より(Wiki「MUL-T」の抜粋、Scrap Launcher)。pc・hps // 推定
{n:'エンジニア',bd:14,sk:[ // 推定。要確認: Wiki「Engineer」。基礎14(+2.8)
  ['Bouncing Grenades',100,1,2,1]]}, // 推定。要確認: Wiki「Engineer」。100%/発、pc1。hps // 推定
{n:'アーティフィサー',bd:12,sk:[ // 推定。要確認: Wiki「Artificer」。基礎12(+2.4)
  ['Flame Bolt',220,1,1.5,1], // 推定。要確認: Wiki「Artificer」。220%(旧データの280%から変更)、pc1。hps // 推定
  ['Plasma Bolt',280,1,1.5,1]]}, // 推定。要確認: Wiki「Artificer」。280%、pc1。hps // 推定
{n:'マーセナリー',bd:12,sk:[ // 推定。要確認: Wiki「Mercenary」。基礎12(+2.4)
  ['Laser Sword',130,1,2.4,1]]}, // 推定。要確認: Wiki「Mercenary」。130%、pc1。hps // 推定
{n:'REX',bd:12,sk:[ // 推定。要確認: Wiki「REX」。基礎12(+2.4)
  ['DIRECTIVE: Inject',80,0.5,4,1]]}, // 推定。要確認: Wiki「REX」。80%/本、pc0.5。hps // 推定
{n:'ローダー',bd:12,sk:[ // 推定。要確認: Wiki「Loader」。基礎12(+2.4)
  ['Knuckleboom',320,1,1.2,1]]}, // 推定。要確認: Wiki「Loader」。320%、pc1。hps // 推定
{n:'アクリッド',bd:15,sk:[ // 推定。要確認: Wiki「Acrid」。基礎15(+3)
  ['Vicious Wounds',200,1,1.5,1]]}, // 推定。要確認: Wiki「Acrid」。200%(3段目は400%、ここでは無視)、pc1。hps // 推定
{n:'キャプテン',bd:12,sk:[ // 推定。要確認: Wiki「Captain」。基礎12(+2.4)
  ['Vulcan Shotgun',120,0.75,1,8]]}, // 推定。要確認: Wiki「Captain」。120%×8ペレット、pc0.75。hps // 推定
{n:'レールガンナー',bd:12,sk:[ // 推定。要確認: Wiki「Railgunner」。基礎12(+2.4)
  ['XQR Smart Round',100,1,2,1], // 推定。要確認: Wiki「Railgunner」。100%、pc1。hps // 推定
  ['M99 スコープ射撃',1000,1,0.5,1,1]]}, // 推定。要確認: Wiki「Railgunner」。M99 Sniper 1000%(旧名「HH44」は別スキルのため修正)。弱点ヒット=必ずクリと仮定。pc・hps // 推定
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
{n:'アーマー削り型',s:{scorpion:1,justice:1,icbm:1,atg:3,kjaro:1,runald:1,mocha:3}},
{n:'全部0にする',s:{}}
];
