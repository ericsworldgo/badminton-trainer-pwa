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
    arcadeTip: '騎樓限高時，後場 2 點改為「低架拍平抽或定點轉體揮拍」，避免拍框敲到騎樓天花板。',
    gymTip: '全範圍 6 點衝刺，每組維持 85–90% 比賽實戰速度。',
    keyPoint: '高階步伐的關鍵不是背順序，而是在不可預期的指令下維持動作不變形。'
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
    arcadeTip: '騎樓若有高度限制，改做「低跳版小剪刀換腳」或「不離地蹬轉換腳」，重點練足部順序與轉髖。',
    gymTip: '健身房空地挑高充足，可全力起跳模擬頭頂重殺與極速回中。',
    keyPoint: '切忌在原地打轉沒退到位；左腳落地時膝蓋微彎吸震，切勿直腿硬砸地板。'
  },

  // ==================== 揮拍發力專項 ====================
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
    arcadeTip: '騎樓天花板若低於 2.8 公尺，改為「屈膝半蹲姿態」或「縮小揮拍半徑」練習內旋與手指瞬發。',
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
    arcadeTip: '騎樓限高注意！若無法全伸展上揮，請改練「屈膝定點轉體＋前臂內旋下壓」，確保安全不敲拍。',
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
    arcadeTip: '騎樓神技！完全不需要挑高與大空間，隨時隨地可練出雙打中前場的恐怖平抽球速。',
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
    arcadeTip: '騎樓限高時，將擊球點設定在右肩斜前上方高度，專注練「背網轉身＋抬肘＋拇指頂壓」。',
    gymTip: '結合左後場完整步伐（2 步到位 → 擊球 → 蹬回中心），強化實戰反拍擺脫。',
    keyPoint: '反拍打不遠的頭號元兇是「沒背對網」，身體正對網會讓胸口完全卡死發力空間。'
  },

  // ==================== 6–10 級實戰連貫與體能 ====================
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
    arcadeTip: '完美契合騎樓的「前後長條型空間」！若高度受限，後場改做平抽壓迫接上網撲球。',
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
    arcadeTip: '騎樓執行時請將方向燈間隔設為 2.2 秒，並預先確認周圍無障礙物與頭頂高度。',
    gymTip: '模擬單打或高強度雙打全場覆蓋，挑戰 1.6 秒快速反應。',
    keyPoint: '10 級實力的分水嶺在於「心率飆高時，技術動作依然精準不變形」。'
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
