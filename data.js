// アイテム・キャラ・ビルドの定義（データ担当）
// 出典表記: 「検索結果より」= Web 検索で Wiki ページの抜粋を確認した値。「// 推定」= Wiki を開いて確認できていない値
// (この作業環境からは riskofrain2.wiki.gg に接続できなかったため)。「要確認: Wiki「…」」は確認すべきページ名
// 数値フィールド(新アイテムのみ): p=発動確率(1個目), dm=ダメージ倍率(合計、1=100%), dmS=1個増えるごとの倍率,
//   tg=対象数, tgS=1個増えるごとの対象数, hits=発動1回の発射数, hitsS=1個増えるごとの発射数, pc=プロック係数,
//   stack=確率の増え方(n=個数、n>=1): 'hyper' → 1-1/(1+p×n)(双曲線、1個目は p ではない), 'flat' → p(個数で変わらない)
//   どちらも実際の判定ではさらに ×プロック係数(元の攻撃の pc)
// fx=効果の種類(追加アイテム用。計算担当が sim.js で対応。無いものは今までどおり sim.js が ID で扱う)
//   'as'      攻撃速度 +as(+asS)。例: as:0.075 = +7.5%
//   'missile' ミサイル系アイテム(今は AtG)の発射数を +ex 発(1個目のみ)、ダメージを ×(1+dmS×(個数-1))
//   'big'     1ヒットのダメージがスキル倍率 thr 以上(4=400%)なら、合計 dm(+dmS)を追加。cd 秒に1回まで
//   'tick'    iv 秒ごとに合計 dm を tg(+tgS)体に。on 秒動いて off 秒止まる(スキルと関係なく入る)
//   'armHit'  ヒットごとに敵のアーマーを arm(+armS)ずつ永続で下げる(上限なし)
//   'armDeb'  hn 回ヒットした敵のアーマーを arm 下げる。効果時間 dur(+durS)秒(ヒットで更新)
const IT=[
{id:'syr',n:"Soldier's Syringe",r:'w',d:'攻撃速度 +15%'}, // 推定。要確認: Wiki「Soldier's Syringe」。+15%(+15%)
{id:'lens',n:"Lens-Maker's Glasses",r:'w',d:'クリ率 +10%'}, // 推定。要確認: Wiki「Lens-Maker's Glasses」。+10%(+10%)
{id:'crow',n:'Crowbar',r:'w',d:'HP90%以上の敵に +75%'}, // 推定。要確認: Wiki「Crowbar」。+75%(+75%)、HP90%以上
{id:'apr',n:'Armor-Piercing Rounds',r:'w',d:'ボスに +20%'}, // 推定。要確認: Wiki「Armor-Piercing Rounds」。+20%(+20%)
{id:'focus',n:'Focus Crystal',r:'w',d:'13m以内の敵に +20%'}, // 推定。要確認: Wiki「Focus Crystal」。+20%(+20%)、13m
{id:'watch',n:'Delicate Watch',r:'w',d:'ダメージ +20%'}, // 推定。要確認: Wiki「Delicate Watch」。+20%(+20%)
{id:'tri',n:'Tri-Tip Dagger',r:'w',d:'10%で出血(基礎240%)'}, // 推定。要確認: Wiki「Tri-Tip Dagger」「Bleed」。10%(+10%)、基礎20%×4回/秒×3秒=240%
{id:'sticky',n:'Sticky Bomb',r:'w',d:'5%で合計180%'}, // 推定。要確認: Wiki「Sticky Bomb」。5%(+5%)、合計180%
{id:'uke',n:'Ukulele',r:'g',d:'25%で雷 合計80%、3体(+2)'}, // 推定。要確認: Wiki「Ukulele」。25%、合計80%、3体(+2)。プロック係数0.2 は検索結果より(Ukulele の解説の抜粋)
{id:'atg',n:'AtG Missile Mk. 1',r:'g',d:'10%で合計300%(+300%)'}, // 推定。要確認: Wiki「AtG Missile Mk. 1」。10%、合計300%(+300%)、プロック係数1
{id:'pred',n:'Predatory Instincts',r:'g',d:'クリ率 +5%(1個目のみ)'}, // 推定。要確認: Wiki「Predatory Instincts」。クリ率+5%は1個目のみ
{id:'scythe',n:"Harvester's Scythe",r:'g',d:'クリ率 +5%(1個目のみ)'}, // 推定。要確認: Wiki「Harvester's Scythe」。クリ率+5%は1個目のみ
{id:'scope',n:'Laser Scope',r:'r',d:'クリ倍率 +1、クリ率 +5%'}, // 推定。要確認: Wiki「Laser Scope」。クリダメ+100%(+100%)、クリ率+5%(1個目のみ、Survivors of the Void で追加)
{id:'clover',n:'57 Leaf Clover',r:'r',d:'確率の抽選を1回やり直す'}, // 推定。要確認: Wiki「57 Leaf Clover」「Luck」。抽選 +1回(+1回)
{id:'behemoth',n:'Brilliant Behemoth',r:'r',d:'全ヒットが爆発し合計60%(範囲4m、+2.5m)',
  dm:0.6,dmS:0,tg:0,tgS:0,rad:4,radS:2.5,pc:0}, // 推定。要確認: Wiki「Brilliant Behemoth」。合計60%、半径4m(+2.5m)。重ねても倍率は増えない。tg=0は範囲内全員。プロック係数0(他アイテムを発動しない)
{id:'molten',n:'Molten Perforator',r:'y',d:'10%で300%×3発(+300%)'}, // 推定。要確認: Wiki「Molten Perforator」。10%、3発 各合計300%(+300%)、プロック係数0.7
{id:'charged',n:'Charged Perforator',r:'y',d:'10%で合計500%(+500%)'}, // 推定。要確認: Wiki「Charged Perforator」。10%、合計500%(+500%)、プロック係数1
{id:'glass',n:'Shaped Glass',r:'l',d:'基礎ダメージ ×2'}, // 推定。要確認: Wiki「Shaped Glass」。基礎ダメージ+100%(+100%、乗算で重なる)
{id:'hook',n:'Sentient Meat Hook',r:'r',d:'約16.7%でフック 合計100%、10体(+5)。確率は双曲線で増加(2個で約28.6%)',
  p:0.2,stack:'hyper',dm:1,dmS:0,tg:10,tgS:5,hits:1,hitsS:0,pc:0.33},
  // 確率: 検索結果より(Wiki「Sentient Meat Hook」の抜粋)。説明文の「20%(+20%)」は係数で、実際は 1-1/(1+0.2×個数) → 1個16.7%、2個28.6%
  // pc 0.33: 検索結果より(同ページの抜粋)。合計100%、10体(+5) は // 推定
{id:'polylute',n:'Polylute',r:'v',d:'25%で雷 合計60%を3回(+3回)',
  p:0.25,stack:'flat',dm:0.6,dmS:0,tg:1,tgS:0,hits:3,hitsS:3,pc:0.2},
  // 25%、同じ敵に合計60%×3回(+3回): 検索結果より(Polylute の解説の抜粋)。pc 0.2 は // 推定(Ukulele と同じと仮定)
// ここから: 白・緑・赤のうち、敵1体へのダメージに効くものの追加分(fx 形式)
{id:'mocha',n:'Mocha',r:'w',d:'攻撃速度 +7.5%(+7.5%)',
  fx:'as',as:0.075,asS:0.075},
  // 攻撃速度 +7.5%(+7.5%): 検索結果より(旧 Wiki「Mocha」の抜粋)。移動速度 +7% は計算に関係しないので省略
{id:'kjaro',n:"Kjaro's Band",r:'g',d:'400%以上のヒットで炎の竜巻 合計300%(+300%)、10秒に1回',
  fx:'big',thr:4,cd:10,dm:3,dmS:3,pc:0},
  // 400%以上・合計300%(+300%)・10秒: 検索結果より(Wiki「Kjaro's Band」の抜粋)。300% は時間をかけて入るが、ここでは発動時にまとめて計上
  // pc 0: 検索結果より(旧 Wiki の古い一覧。現行版は未確認なので // 推定)
{id:'runald',n:"Runald's Band",r:'g',d:'400%以上のヒットで氷の爆発 合計250%(+250%)、10秒に1回',
  fx:'big',thr:4,cd:10,dm:2.5,dmS:2.5,pc:0},
  // 400%以上・合計250%(+250%)・10秒: 検索結果より(Wiki「Runald's Band」の抜粋)。スロー効果は省略。pc 0 は // 推定(Kjaro's Band と同じ)
  // しきい値が「400%以上」か「400%超」かは資料により違う // 推定(以上とした)
{id:'icbm',n:'Pocket I.C.B.M.',r:'r',d:'ミサイル +2発、ダメージ +0%(+50%)',
  fx:'missile',ex:2,dmS:0.5},
  // // 推定(Wiki「Pocket I.C.B.M.」で要確認)。ミサイル系アイテムとエクイップメントが +2発。2個目以降はミサイルのダメージ +50%ずつ
  // 単体の計算では AtG の1回の発動が3倍(×(1+0.5×(個数-1)))になる
{id:'tesla',n:'Unstable Tesla Coil',r:'r',d:'0.5秒ごとに雷 200%、3体(+2)。10秒ごとにON/OFF',
  fx:'tick',iv:0.5,dm:2,tg:3,tgS:2,on:10,off:10,pc:0.3},
  // 200%・0.5秒ごと・3体(+2)・10秒ON/10秒OFF・pc 0.3: 検索結果より(攻略サイトとコミュニティ表。Wiki ではないので // 推定扱い)
  // 重ねて増えるのは対象数だけなので、単体へのダメージは個数で変わらない
{id:'scorpion',n:'Symbiotic Scorpion',r:'r',d:'ヒットごとにアーマー -2(+2)、永続',
  fx:'armHit',arm:2,armS:2},
  // // 推定(Wiki「Symbiotic Scorpion」で要確認)。上限なしでアーマーが下がり続け、0未満ではダメージが増える(sim.js の armorMul の負の式)
{id:'justice',n:'Shattering Justice',r:'r',d:'5回ヒットでアーマー -60、8秒(+8秒)',
  fx:'armDeb',hn:5,arm:60,dur:8,durS:8}
  // // 推定(Wiki「Shattering Justice」で要確認)。単体に攻撃し続ける前提なら、5ヒット目以降はずっとアーマー -60
];
const RAR={w:'白(コモン)',g:'緑(アンコモン)',r:'赤(レジェンダリー)',y:'黄(ボス)',l:'青(ルナー)',v:'紫(Void)'};
const COL={w:'var(--w)',g:'var(--g)',r:'var(--r)',y:'var(--y)',l:'var(--l)',v:'var(--v,#b05cff)'};
const SRC={skill:'スキル',bleed:'出血',sticky:'Sticky Bomb',atg:'AtG',molten:'Molten',charged:'Charged',behemoth:'Behemoth',hook:'Meat Hook',polylute:'Polylute',kjaro:"Kjaro's Band",runald:"Runald's Band",tesla:'Tesla Coil'};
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
