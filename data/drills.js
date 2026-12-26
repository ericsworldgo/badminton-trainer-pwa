// 羽球非球場訓練動作庫（慣用手：右手）
// category: 'warmup' | 'footwork' | 'swing' | 'combo' | 'conditioning' | 'cooldown'
// mode: 'reps' (次數型) | 'timer' (計時型)
export const DRILLS = [
  // ==================== 熱身與啟動 ====================
  {
    id: 'warmup-dynamic',
    name: '動態關節活化＋握拍放鬆空揮',
    category: 'warmup',
    categoryLabel: '熱身啟動',
    minLevel: 3,
    maxLevel: 10,
    mode: 'timer',
    baseSets: 2,
    baseValue: 60, // 秒
    baseRest: 20,
    estimatedMin: 3,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '肩關節前後大繞環各 10 次、手腕八字繞環與踝關節前後推壓（Knee-to-Wall）。',
      '右手持拍放於胸前，做 50% 速度的輕鬆正反手握拍轉換空揮。',
      '原地前腳掌小碎步 20 秒，喚醒阿基里斯腱與小腿彈性。'
    ],
    arcadeTip: '騎樓地面若偏滑，務必穿著防滑羽球鞋或運動鞋；空間窄時原地高抬腿即可。',
    gymTip: '健身房空地可加入 3 公尺前後弓箭步轉體伸展（World’s Greatest Stretch）。',
    keyPoint: '先讓關節與肌腱升溫再加速，避免冷啟動造成肩袖或腳踝拉傷。'
  },
  {
    id: 'split-step-rhythm',
    name: '原地節奏啟動步（Split Step）',
    category: 'footwork',
    categoryLabel: '步伐專項',
    minLevel: 3,
    maxLevel: 10,
    mode: 'timer',
    baseSets: 3,
    baseValue: 40, // 秒
    baseRest: 30,
    estimatedMin: 4,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '雙腳與肩同寬、膝蓋微彎、重心落在前腳掌，右手持拍保持在胸前高度。',
      '想像對手擊球瞬間，雙腳做極小幅度的原地微跳（離地約 3–5 公分）。',
      '雙腳同時落地微外八、膝蓋迅速下沉蓄力，感受像彈簧被壓緊的感覺，隨即微蹬回預備姿勢。'
    ],
    arcadeTip: '完全原地操作，騎樓零空間限制！注意落地要輕巧有彈性，不要腳跟重重砸地。',
    gymTip: '可在每次落地後多做一小步「假想第一拍啟動」再回中心。',
    keyPoint: '啟動步是萬步之母：寧可跳低、落地穩，也不要跳高導致慢半拍。'
  },

  // ==================== 步伐專項 ====================
  {
    id: 'footwork-front-lunge',
    name: '前場左右上網弓箭步＋蹬回',
    category: 'footwork',
    categoryLabel: '步伐專項',
    minLevel: 3,
    maxLevel: 7,
    mode: 'reps',
    baseSets: 3,
    baseValue: 12, // 左右交替共 12 次
    baseRest: 40,
    estimatedMin: 5,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '站立於中心點，先做一個小啟動步。',
      '往右前（正手網前）：左腳墊一小步，右腳大跨步成弓箭步，腳跟先著地過渡到全腳掌，右膝對齊腳尖不內扣，右手做出放網或挑球空揮。',
      '利用右前腳掌強力蹬地，一口氣推回中心點；接著換往左前（反手網前）重複。'
    ],
    arcadeTip: '騎樓寬度較窄時，將左右角度縮成「正前偏右 / 正前偏左 30 度」即可，重點在煞車與蹬回。',
    gymTip: '可加大跨步幅度，模擬從中場極限救貼網小球。',
    keyPoint: '右手持拍者無論去右前或左前，最後一步都是「右腳」跨出煞車。'
  },
  {
    id: 'footwork-4corner',
    name: '縮小版 4 角米字步空拍回位',
    category: 'footwork',
    categoryLabel: '步伐專項',
    minLevel: 4,
    maxLevel: 7,
    mode: 'timer',
    baseSets: 3,
    baseValue: 45,
    baseRest: 45,
    estimatedMin: 6,
    usesDirectionCoach: true,
    racketRequired: true,
    steps: [
      '以腳下為中心點，設定 4 個假想角：右前網、左前網、右後場、左後場。',
      '每移動到一個角落前必先做啟動步：前場用右腳弓箭步，後場用側身並步後退。',
      '到位後做出對應空揮，隨即積極蹬地回中心點，再啟動前往下一角。'
    ],
    arcadeTip: '騎樓狹長地形可將 4 角拉長成「前窄後長」的長方形，避免橫向撞牆或撞柱。',
    gymTip: '在空地畫出約 3m × 4m 的模擬範圍，全程保持比賽節奏。',
    keyPoint: '「回中」的速度要跟「出擊」一樣快，切忌打完球用走的回中心。'
  },
  {
    id: 'footwork-lateral-defense',
    name: '中場側向防守滑步（並步）＋低重心挑球',
    category: 'footwork',
    categoryLabel: '步伐專項',
    minLevel: 5,
    maxLevel: 10,
    mode: 'reps',
    baseSets: 3,
    baseValue: 16, // 左右各 8 次
    baseRest: 45,
    estimatedMin: 5,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '採取低重心防守站姿，雙腳略寬於肩，球拍舉在腹前偏反手準備。',
      '啟動步後，用「並步（雙腳不交叉）」快速向右側滑步，跨出右腳模擬正手接殺擋網或挑高，立刻蹬回中心。',
      '再向左側並步滑出，切換反手握拍，以右腳跨步模擬反手接殺挑球後回中。'
    ],
    arcadeTip: '若騎樓寬度不足，改為「沿騎樓長軸側身站立」，即可獲得充裕的左右側移距離！',
    gymTip: '加大側向跨步距離，強調落地煞車時臀部與大腿後側吸震。',
    keyPoint: '並步移動時頭頂高度保持水平，不要一跳一跳上下起伏。'
  },
  {
    id: 'footwork-6corner-shadow',
    name: '6 角全場米字步＋隨機反應指令',
    category: 'footwork',
    categoryLabel: '步伐專項',
    minLevel: 6,
    maxLevel: 10,
    mode: 'timer',
    baseSets: 4,
    baseValue: 45,
    baseRest: 50,
    estimatedMin: 7,
    usesDirectionCoach: true,
    racketRequired: true,
    steps: [
      '涵蓋 6 個點：右前網、左前網、右中場平抽、左中場防守、右後場正手、左後場頭頂/反拍。',
      '可開啟計時器頁面的「隨機 6 點方向燈」，看到亮燈瞬間先做啟動步再爆發移動。',
      '到達定位完成完整揮拍，立即回中等待下一個隨機指令。'
    ],
    arcadeTip: '沿騎樓長軸拉開前後距離，中場與前後四點微縮橫向跨幅避開柱子與牆面；騎樓挑高充足可完整高架揮拍，並留意硬地防滑與急停緩衝。',
    gymTip: '全範圍 6 點衝刺，每組維持 85–90% 比賽實戰速度。',
    keyPoint: '高階步伐的關鍵不是背順序，而是在不可預期的指令下維持動作不變形。'
  },
  {
    id: 'footwork-rear-crossover',
    name: '後場交叉步極限後退（高遠／過渡）',
    category: 'footwork',
    categoryLabel: '步伐專項',
    minLevel: 5,
    maxLevel: 9,
    mode: 'reps',
    baseSets: 3,
    baseValue: 12,
    baseRest: 45,
    estimatedMin: 5,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '模擬被平高球壓迫深後場：啟動步落地同時迅速右轉側身（左肩朝網），右手同步立肘架拍、左手舉起協助轉體平衡。',
      '啟動極限後退交叉步：右腳先往右後方跨出拉開，接著「左腳從右腳後方交叉邁過」，最後右腳大步撐住底線煞車（落實「先到位、再擊球」）。',
      '右腳支撐穩住瞬間完成正手高遠球解圍（奇數次）或斜線輕切過渡（偶數次），擊球後重心隨即前傾，左腳順勢跨出帶動全速回中。'
    ],
    arcadeTip: '完全發揮騎樓「前後狹長＋挑高充足」優勢！沿騎樓長軸拉出 3.5–4 公尺後退距離，可完整伸展高點擊球，留意避開側邊柱子與地板接縫。',
    gymTip: '可在空地將「正手後場交叉步」與「反手後場背網轉身交叉步」左右交替串聯，全面消除後場被動死角。',
    keyPoint: '球遠到並步退不到時果斷用「左腳背交叉」放大步幅，移動過程頭頂保持水平不跳動，擊球前雙腳必須先煞穩。'
  },
  {
    id: 'footwork-china-jump',
    name: '正手後場「中國跳」突擊＋落地回中',
    category: 'footwork',
    categoryLabel: '步伐專項',
    minLevel: 7,
    maxLevel: 10,
    mode: 'reps',
    baseSets: 4,
    baseValue: 10,
    baseRest: 50,
    estimatedMin: 6,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '啟動步後迅速側身朝右後方滑移，雙腳微開蓄力、左手舉起保持平衡，右手提早完成高立肘架拍準備。',
      '左腳（非慣用腳）有力蹬地推離，雙腳近乎同時向右後方斜向起跳攔截平高球（中國跳），空中收緊核心保持重心朝前不後仰，並於滯空完成轉體鞭擊點殺或突擊。',
      '雙腳前腳掌柔和落地緩衝（右腳在外側煞車、左腳微內收），順勢借由落地彈性從右腳強力蹬地斜前推回中心點。'
    ],
    arcadeTip: '騎樓挑高充足，可直接執行標準起跳攔截！若騎樓寬度偏窄，請轉向 90 度「沿騎樓長軸側跳」避開柱子，並穿避震羽球鞋減輕硬地落地膝踝衝擊。',
    gymTip: '在空地或木地板可逐步拉大向正手邊線跨跳距離，落地後加接一步前衝撲球，強化實戰突擊連貫。',
    keyPoint: '中國跳精髓在「側向蹬起搶時間差＋空中重心朝前」，追求起跳快、攔截早、落地即刻彈回中心，而非盲目跳超高。'
  },
  {
    id: 'footwork-malay-scissor',
    name: '頭頂區馬來步＋剪刀跳落地回中',
    category: 'footwork',
    categoryLabel: '步伐專項',
    minLevel: 8,
    maxLevel: 10,
    mode: 'reps',
    baseSets: 4,
    baseValue: 10,
    baseRest: 50,
    estimatedMin: 6,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '啟動步後，右腳蹬地帶動身體向左後方（頭頂區）快速轉身，左手舉起瞄準來球方向。',
      '運用馬來步技巧：右腳俐落蹬轉、左腳向後擺出拉開後退距離，同時右手完成高架引拍。',
      '右腳蹬地起跳並在空中完成轉體揮拍與「剪刀腳交換」（左腳在前、右腳在後），左腳先落地緩衝並直接推回中心。'
    ],
    arcadeTip: '騎樓挑高充足可直接練完整剪刀跳，沿長軸預留後退路線並留意左右柱距；因騎樓多為硬地，左腳落地務必屈膝緩衝並穿防滑緩震鞋。',
    gymTip: '健身房空地橫向與斜向寬裕，可拉大後退距離全力起跳模擬頭頂重殺與極速回中。',
    keyPoint: '切忌在原地打轉沒退到位；左腳落地時膝蓋微彎吸震，切勿直腿硬砸地板。'
  },

  // ==================== 揮拍發力專項 ====================
  {
    id: 'swing-kinetic-chain',
    name: '羽球揮拍動力鏈訓練（蹬轉→抬肘→鞭擊）',
    category: 'swing',
    categoryLabel: '揮拍發力',
    minLevel: 3,
    maxLevel: 10,
    mode: 'reps',
    baseSets: 4,
    baseValue: 12,
    baseRest: 40,
    estimatedMin: 6,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '側身架拍預備：左肩朝前、重心落於右腳前掌，左腳輕點前方，左手舉高指向假想球；右手大臂平舉、肘略低於肩、拍頭自然後倒，後三指放鬆留縫。',
      '分段傳導啟動：由「右腳蹬地」發動，依序帶動骨盆轉髖、胸口翻正（拉開胸肩反弓張力），再讓手肘領先向前上方抬起並內收肩胛，過程手臂全程鬆弛不搶先發力。',
      '末端內旋鞭擊：手肘到位瞬間制動，順勢由前臂高速內旋（如擰毛巾由外向內翻轉）甩出拍頭，於右前上方最高點後三指瞬發抓緊拍柄打出清脆風切聲，隨即放鬆收拍至左腰側。'
    ],
    arcadeTip: '騎樓挑高充足，可直接立姿全伸展完成最高點鞭擊；站位沿騎樓長軸面向開闊處、左右與柱子保持至少一支拍距，穿防滑避震球鞋緩衝硬地蹬轉。',
    gymTip: '對著健身房落地鏡從側面與正面輪流檢視，確認「轉髖先於轉肩、抬肘先於甩小臂」，可採慢動作分解 5 次接全速鞭擊 7 次。',
    keyPoint: '動力鏈精髓在於「由下而上、近端帶遠端、擊球前放鬆」，腳先蹬髖先轉、手最後鞭甩，切忌單靠手臂硬砍。'
  },
  {
    id: 'swing-finger-twirl',
    name: '手指捻拍轉拍＋8 字繞拍閃腕',
    category: 'swing',
    categoryLabel: '揮拍發力',
    minLevel: 3,
    maxLevel: 10,
    mode: 'timer',
    baseSets: 3,
    baseValue: 45,
    baseRest: 30,
    estimatedMin: 5,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '站立屈肘將右手球拍置於胸前，後三指放鬆留縫；前 15 秒只靠大拇指與食指滾動拍柄，流暢做「正手握拍 ↔ 反手握拍（大拇指頂寬面）」連續快速捻拍轉換。',
      '中段 15 秒改做立體「8 字繞拍（∞）」：保持大臂幾乎不動，透過前臂內外旋與手指捻動帶動拍頭在身前畫出平躺 8 字，左圈切反手、右圈切正手。',
      '後 15 秒加入「急停閃腕」：每畫完一圈 8 字就在胸前正手或反手位置瞬間抓緊後三指制動，打出短促破風聲後立刻放鬆銜接下一圈。'
    ],
    arcadeTip: '完全原地不佔騎樓寬度，柱子旁即可安全練習；騎樓挑高充足，也可交替在頭頂前上方做高點 8 字繞拍，強化前場舉拍耐力。',
    gymTip: '可在健身房嘗試閉眼盲轉檢驗手感，或於最後 10 秒改套拍套增加風阻，強化前臂與手指肌耐力。',
    keyPoint: '轉拍靠「大拇指與食指捻動＋後三指放鬆」，閃腕靠「鬆→緊瞬發制動」，切忌死握拍柄或用大臂畫大圈。'
  },
  {
    id: 'swing-net-spin',
    name: '網前正反手搓球／展搓／勾對角空拍',
    category: 'swing',
    categoryLabel: '揮拍發力',
    minLevel: 4,
    maxLevel: 10,
    mode: 'reps',
    baseSets: 3,
    baseValue: 16,
    baseRest: 40,
    estimatedMin: 5,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '啟動步後右腳向右前跨出弓箭步（膝蓋對準腳尖、背挺直），右手伸直立起拍頭，利用食指與拇指微收做「正手收搓／展搓」，感受拍面由後斜前輕切包覆球頭底部。',
      '蹬回中心再向右前上步，前半段動作與搓球完全一致，最後 0.1 秒靠食指輕撥與手腕微轉，拍頭朝上完成「正手勾對角」切向左前網角後立刻定住收拍。',
      '換往左前跨出右腳切換反手握拍，交替練習「反手展搓（大拇指順切前送）」與「反手勾對角（大拇指輕頂轉拍面帶向右前）」，左右共完成目標次數。'
    ],
    arcadeTip: '沿騎樓長軸斜前 30–40 度上步即可輕鬆避開柱子與牆寬；硬地弓箭步煞車請由右腳跟滾動至全腳掌並微屈膝緩衝。',
    gymTip: '在空地前方立起水壺或毛巾標記假想網帶高度，刻意要求每次引拍與擊球點都搶在網口高點。',
    keyPoint: '網前細膩度在「搶高點＋拍頭朝上＋點到即止」，靠手指微幅捻動製造滾轉與隱蔽變線，絕不靠手臂僵硬往上撈。'
  },
  {
    id: 'swing-clear-chain',
    name: '正手高遠球發力鏈空拍（內旋鞭擊）',
    category: 'swing',
    categoryLabel: '揮拍發力',
    minLevel: 3,
    maxLevel: 8,
    mode: 'reps',
    baseSets: 3,
    baseValue: 15,
    baseRest: 40,
    estimatedMin: 5,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '側身站立（左肩朝前），左腳在前、右腳在後，左手舉起指向右前上方假想球。',
      '右手肘抬高過肩、拍頭自然後倒放鬆（握拍鬆，特別是後三指）。',
      '依序「右腳蹬地 → 轉髖 → 轉胸 → 抬肘亮拍 → 前臂內旋（像鎖螺絲）→ 擊球點手指瞬間抓緊」，順勢收拍至身體左側。'
    ],
    arcadeTip: '騎樓挑高充足，可直接站直做完整最高點擊球；請沿騎樓長軸側身站立，確保左右揮拍半徑避開柱子與牆面。',
    gymTip: '站直做完整最高點擊球，仔細聽風切聲最大點是否落在「身體右前上方」。',
    keyPoint: '放鬆是為了加速，最後 0.01 秒手指緊握才是把能量鎖進拍頭的關鍵。'
  },
  {
    id: 'swing-smash-whip',
    name: '殺球爆發力空拍（蹬轉＋前臂內旋）',
    category: 'swing',
    categoryLabel: '揮拍發力',
    minLevel: 6,
    maxLevel: 10,
    mode: 'reps',
    baseSets: 4,
    baseValue: 12,
    baseRest: 45,
    estimatedMin: 6,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '啟動步後側身退一小步架拍，核心微收蓄力成反弓姿勢。',
      '右腳蹬地轉體收腹，以大臂帶動前臂高速內旋下壓，擊球點比高遠球更靠前。',
      '擊球瞬間吐氣並以食指與後三指瞬發抓緊拍柄，打出尖銳清脆的風切聲，隨即收拍還原準備姿勢。'
    ],
    arcadeTip: '騎樓挑高充足，可完整伸展高點擊球並加入小跳蹬轉殺球；注意沿長軸站位避開左右柱子，落地屈膝緩衝以保護硬地膝踝。',
    gymTip: '可加入小跳蹬轉（右腳推蹬、左腳先落地），強化起跳殺球的空中核心穩定。',
    keyPoint: '動作質量大於盲目求快；只要感覺手肘下掉或只用肩膀甩，就先放慢調整。'
  },
  {
    id: 'swing-drive-switch',
    name: '正反手快速切換平抽空拍（前臂內外旋）',
    category: 'swing',
    categoryLabel: '揮拍發力',
    minLevel: 5,
    maxLevel: 10,
    mode: 'reps',
    baseSets: 3,
    baseValue: 20, // 正 5 + 反 5 算 10 下，每組共 20 下（2 循環）
    baseRest: 40,
    estimatedMin: 5,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '雙腳微蹲壓低重心，球拍舉在胸前，保持肘部在身體前方。',
      '正手平抽 5 下：利用前臂內旋與手指短促抓緊，揮拍行程短、抽完立刻彈回胸前。',
      '利用大拇指與食指捻動拍柄迅速切換反手握拍，做反手平抽 5 下（大拇指頂壓＋前臂外旋）。連續交替完成組數。'
    ],
    arcadeTip: '騎樓神技！只需原地窄幅空間即可操作，避開柱面就能隨時練出雙打中前場的恐怖平抽球速。',
    gymTip: '對著健身房鏡子練習，檢查正反手轉換時拍面是否端正、手肘有無外翻過大。',
    keyPoint: '平抽靠的是「短距離瞬間加速＋快收拍」，切忌大幅度拉拍導致跟不上第二拍。'
  },
  {
    id: 'swing-net-lift',
    name: '網前弓箭步挑球空拍（低重心發力）',
    category: 'swing',
    categoryLabel: '揮拍發力',
    minLevel: 4,
    maxLevel: 9,
    mode: 'reps',
    baseSets: 3,
    baseValue: 14, // 左右各 7 次
    baseRest: 45,
    estimatedMin: 5,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '啟動步後向右前跨出弓箭步，拍頭自然延伸至低點，保持背部挺直不彎腰駝背。',
      '利用前臂內旋（正手挑）與手指瞬發由下往斜上方將球挑深，完成後右腳蹬地回中。',
      '換左前跨出右腳，切換反手握拍，以大拇指頂壓＋前臂外旋完成反手挑球後回中。'
    ],
    arcadeTip: '騎樓狹長空間非常適合做斜前 30 度的小範圍挑球弓箭步。',
    gymTip: '刻意壓低最後一步的重心，模擬被動低點救球仍能挑到位。',
    keyPoint: '挑球發力靠的是前臂旋轉與手指彈力，不是整隻手臂僵硬往上撈。'
  },
  {
    id: 'swing-deception-trio',
    name: '高遠・切球・殺球「一致性架拍」空揮',
    category: 'swing',
    categoryLabel: '揮拍發力',
    minLevel: 6,
    maxLevel: 10,
    mode: 'reps',
    baseSets: 3,
    baseValue: 15,
    baseRest: 45,
    estimatedMin: 6,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '每 3 拍為 1 循環（每組 5 循環共 15 拍）：3 球皆從完全相同的啟動步、側身幅度和高立肘架拍出發，前 90% 動作一模一樣、絕不提早洩漏拍面。',
      '第 1 拍「高遠球」：擊球點在頭頂正前上方，完整動力鏈向上前送出；第 2 拍「切球（劈吊）」：維持相同引拍速度，觸球瞬間前臂內旋減速、拍面微斜輕切球托右側並收拍。',
      '第 3 拍「重殺／點殺」：擊球點最靠前，蹬轉收腹搭配前臂高速內旋與手指瞬發下壓，打出清脆破風聲。檢視 3 球於觸球前 0.1 秒是否毫無破綻。'
    ],
    arcadeTip: '騎樓挑高充足，可完整做出標準最高點架拍與三球路切換！站於騎樓中軸避開柱子，建議將手機架在柱旁錄影自檢三拍引拍是否一致。',
    gymTip: '面對健身房大鏡子練習效果極佳，緊盯手肘高度、左手指引與揮拍節奏，練到連自己都看不出下一拍要切還是要殺。',
    keyPoint: '最高級的假動作不是花俏抖手腕，而是高遠、切球、殺球前 90% 框架完全重疊，只在最後 0.1 秒改變擊球點與拍面速度。'
  },
  {
    id: 'swing-backhand-clear',
    name: '反拍高遠球與過渡切球分解空拍',
    category: 'swing',
    categoryLabel: '揮拍發力',
    minLevel: 8,
    maxLevel: 10,
    mode: 'reps',
    baseSets: 4,
    baseValue: 12,
    baseRest: 45,
    estimatedMin: 6,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '從中心啟動，右腳向左後方交叉跨出，身體「完全轉身背對假想球網」，同時切換反手／斜邊握拍（大拇指頂住寬面或斜稜）。',
      '手肘領先抬高、拍頭自然下垂拉出引拍行程，像「甩飛盤」般以大臂帶動前臂瞬間外旋，大拇指頂壓＋後三指緊握鞭擊。',
      '進階變化：奇數次做「反拍高遠球（全力外旋）」，偶數次做「反拍斜線過渡切球（輕切減速）」，訓練動作一致性。'
    ],
    arcadeTip: '沿騎樓長軸站立，預留左後方交叉跨步與背網轉身空間；騎樓挑高充足可完整高點甩拍，揮拍前先確認左右柱子與牆距。',
    gymTip: '結合左後場完整步伐（2 步到位 → 擊球 → 蹬回中心），強化實戰反拍擺脫。',
    keyPoint: '反拍打不遠的頭號元兇是「沒背對網」，身體正對網會讓胸口完全卡死發力空間。'
  },

  // ==================== 實戰連貫與體能 ====================
  {
    id: 'combo-doubles-serve-rush',
    name: '雙打反手發小球 → 舉拍搶封網連貫',
    category: 'combo',
    categoryLabel: '進階連貫',
    minLevel: 4,
    maxLevel: 10,
    mode: 'reps',
    baseSets: 3,
    baseValue: 12,
    baseRest: 45,
    estimatedMin: 5,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '雙打發球站姿：右腳在前、左腳微後點地、重心偏前掌，左手虛托假想球於肋骨下方，右手採反手握拍，靠大拇指微推與前臂短促平送完成貼網「反手發小球」。',
      '發球收拍絕不垂拍！拍頭瞬間順勢上舉至胸口與網帶同高（預備反手握拍），雙腳同步做微幅啟動步並前壓半步鎖定網前。',
      '假想對手推挑或回放網前，交替執行「正手快速抹撲」或「反手雨刷式平抽封網」（短行程瞬發），完成第二拍連貫後墊步退回發球線重置。'
    ],
    arcadeTip: '完美利用騎樓前後長軸空間！預留約 2.5 公尺前衝距離，挑高充足可大膽模擬高點搶撲與攔截對手推半場球。',
    gymTip: '於發球線與前封網點各設標記，發球前刻意停頓 1 秒穩住呼吸節奏，搭配左右隨機封網撲殺。',
    keyPoint: '發完球最忌「拍頭下垂看球飛」，發球結束的收拍軌跡本身就是搶封網的舉拍預備。'
  },
  {
    id: 'combo-defense-counter',
    name: '低重心接殺分邊擋網＋反抽後場',
    category: 'combo',
    categoryLabel: '進階連貫',
    minLevel: 6,
    maxLevel: 10,
    mode: 'timer',
    baseSets: 3,
    baseValue: 40,
    baseRest: 45,
    estimatedMin: 5,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '雙打低重心防守預備姿：雙腳微寬於肩、重心前壓、球拍置於腰腹前偏左且「採反手握拍預備」，隨時準備左右並步覆蓋追身與兩側。',
      '啟動步後模擬對手重殺，先向右或向左小幅並步下沉，靠手腕微定與手指卸力做出「接殺分邊擋網」（直來斜擋、斜來直擋），行程短小不拉大臂。',
      '下一拍假想對方殺球偏淺或平快，迅速以反手大拇指頂壓＋前臂外旋（或轉正手內旋）發動「反抽平快球」反守為攻，隨即舉拍回正進入下一循環。'
    ],
    arcadeTip: '若騎樓左右寬度受柱子侷限，請「面向騎樓側面、沿長軸左右側移」即可獲得充裕的雙打防守橫移距離；硬地跨步注意微屈膝護踝。',
    gymTip: '在空地可開啟「6 點方向燈」或拉大左右並步幅距，模擬被對手連續追身與雙邊調動下的穩定防反。',
    keyPoint: '防守全程採反手預備涵蓋面最大，關鍵在「低重心＋短引拍」：擋網靠卸力分邊、反抽靠借力瞬發，切忌大臂揮空。'
  },
  {
    id: 'combo-smash-netkill',
    name: '殺球 → 上網撲球 → 退回原位連貫',
    category: 'combo',
    categoryLabel: '進階連貫',
    minLevel: 6,
    maxLevel: 10,
    mode: 'timer',
    baseSets: 3,
    baseValue: 30,
    baseRest: 60,
    estimatedMin: 5,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '在後點模擬一拍後場正手殺球（重心順勢向前壓）。',
      '殺完落地瞬間立刻前衝並步上網，右腳跨出做出網前快速「撲球」短促發力。',
      '隨即快速墊步退回後點重新啟動，30 秒內維持高節奏連續重複。'
    ],
    arcadeTip: '完美契合騎樓的「前後長條型空間」！善用長軸拉開後場殺球與上網撲球距離，急停煞車與蹬回時留意硬地防滑及膝踝緩衝。',
    gymTip: '拉長前後距離至 4–5 公尺，完整模擬後場重殺跟進上網封網的壓迫感。',
    keyPoint: '殺球後身體不要往後仰，順著前衝慣性就能省力搶到網前高點。'
  },
  {
    id: 'combo-net-midcourt-hiit',
    name: '網前小球 ↔ 中場平抽極速轉換（HIIT）',
    category: 'combo',
    categoryLabel: '進階連貫',
    minLevel: 7,
    maxLevel: 10,
    mode: 'timer',
    baseSets: 4,
    baseValue: 30,
    baseRest: 45,
    estimatedMin: 6,
    usesDirectionCoach: false,
    racketRequired: true,
    steps: [
      '啟動步向前跨出做一拍細膩的網前搓球／放網（手指柔和控拍）。',
      '立刻爆炸性蹬回中場，迅速壓低重心接 4 拍高速正反手平抽空拍。',
      '馬上再啟動上網，30 秒全力輸出，模擬雙打前三拍與中前場窒息節奏。'
    ],
    arcadeTip: '騎樓黃金訓練項目！只需要前後 2.5 公尺就能練到心肺炸裂。',
    gymTip: '可交替左網前與右網前，增加多方向切換負荷。',
    keyPoint: '感受「放網的柔」與「平抽的爆」之間的握拍鬆緊轉換。'
  },
  {
    id: 'combo-ghost-rally',
    name: '多拍假想對抗（Ghosting HIIT）',
    category: 'combo',
    categoryLabel: '進階連貫',
    minLevel: 9,
    maxLevel: 10,
    mode: 'timer',
    baseSets: 4,
    baseValue: 45,
    baseRest: 60,
    estimatedMin: 8,
    usesDirectionCoach: true,
    racketRequired: true,
    steps: [
      '開啟「隨機 6 點方向燈」（建議設為 1.8–2.2 秒一拍），模擬真實高強度多拍拉鋸。',
      '強制融合前場撲放、中場平抽擋、後場頭頂馬來步剪刀跳與反拍過渡。',
      '45 秒全力不中斷，最後 15 秒體力下滑時更要死守啟動步與架拍高度。'
    ],
    arcadeTip: '騎樓執行時建議將方向燈間隔設為 2.0–2.2 秒，沿長軸規劃 6 點落點，並預先確認左右柱寬、牆距與硬地防滑。',
    gymTip: '模擬單打或高強度雙打全場覆蓋，挑戰 1.6 秒快速反應。',
    keyPoint: '10 級實力的分水嶺在於「心率飆高時，技術動作依然精準不變形」。'
  },
  {
    id: 'cond-pogo-core',
    name: '前腳掌彈性跳（Pogo Hops）＋抗旋轉核心循環',
    category: 'conditioning',
    categoryLabel: '專項體能',
    minLevel: 4,
    maxLevel: 10,
    mode: 'timer',
    baseSets: 3,
    baseValue: 45,
    baseRest: 45,
    estimatedMin: 6,
    usesDirectionCoach: false,
    racketRequired: false,
    steps: [
      '放下球拍。前 20 秒做「前腳掌彈性跳（Pogo Hops）」：腳跟全程離地、膝微鎖具剛性，利用阿基里斯腱與足弓彈性快速低幅連跳，追求極短觸地時間。',
      '中段 15 秒立刻銜接「原地高頻交替小碎步／左右側向微彈性跳」，強化啟動步前的腳踝反應速度與下肢剛性。',
      '後 10 秒停穩成低重心微蹲姿做「抗旋轉核心摸肩／空手對抗推掌」：收緊腹斜肌與臀肌抵抗骨盆晃動，模擬大力殺球落地瞬間的軀幹急停鎖定。'
    ],
    arcadeTip: '原地即可完成、完全不受騎樓寬度侷限！因騎樓多為硬質磁磚或水泥地，彈性跳維持離地 3–5 公分輕彈即可，務必穿具前掌緩震的運動鞋。',
    gymTip: '健身房若有彈力帶或滑輪機，可將後段 10 秒升級為「Pallof Press 抗旋轉推舉（左右輪換）」或加入跳繩二迴旋強化心肺。',
    keyPoint: '羽球啟動快靠的是「阿基里斯腱剛性（觸地短而彈）」，大力殺球不傷腰靠的是「核心抗旋轉急停煞車」。'
  },
  {
    id: 'cond-ankle-knee-armor',
    name: '羽球下肢護膝防傷＋爆發力循環',
    category: 'conditioning',
    categoryLabel: '專項體能',
    minLevel: 5,
    maxLevel: 10,
    mode: 'reps',
    baseSets: 3,
    baseValue: 12, // 側向滑冰跳左右各 6 次＋離心弓箭步
    baseRest: 45,
    estimatedMin: 6,
    usesDirectionCoach: false,
    racketRequired: false,
    steps: [
      '放下球拍。先做「側向滑冰跳（Lateral Skaters）」左右交替共 12 次，單腳輕柔落地並穩定 1 秒再蹬向對側。',
      '接著做「3 秒慢下離心後跨弓箭步」左右各 6 次，訓練羽球急停煞車的大腿與膝蓋控制力。',
      '每組結束加做 15 下踮腳尖小腿提踵，保護阿基里斯腱。'
    ],
    arcadeTip: '騎樓原地即可完成，能大幅降低在硬地上練步伐對膝蓋與腳踝的負擔。',
    gymTip: '可在健身房墊子上追加 30 秒側棒式（加強骨盆與內收肌穩定）。',
    keyPoint: '羽球最傷膝蓋的不是起跳，而是「急停煞車的離心控制」不足。'
  },

  // ==================== 收操伸展 ====================
  {
    id: 'cooldown-stretch',
    name: '羽球專項收操與靜態伸展',
    category: 'cooldown',
    categoryLabel: '收操恢復',
    minLevel: 3,
    maxLevel: 10,
    mode: 'timer',
    baseSets: 1,
    baseValue: 180, // 3 分鐘
    baseRest: 0,
    estimatedMin: 3,
    usesDirectionCoach: false,
    racketRequired: false,
    steps: [
      '小腿腓腸肌與比目魚肌推牆伸展（左右各 30 秒），預防阿基里斯腱緊繃。',
      '股四頭肌、大腿後側與髖屈肌靜態伸展（各 30 秒）。',
      '右肩前側、胸肌與前臂屈肌／伸肌溫和拉筋（各 30 秒），搭配深呼吸降心率。'
    ],
    arcadeTip: '可借用騎樓柱子或牆面輔助推牆拉小腿與開胸伸展。',
    gymTip: '若健身房有滾筒，可多花 2 分鐘放鬆小腿與股四頭肌。',
    keyPoint: '做好收操能加速隔天恢復，讓你一週穩定維持 3–4 次高品質訓練。'
  }
];
