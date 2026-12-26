// 台灣羽球推廣協會分級表（3–10 級）與非球場課表配置
export const LEVELS = [
  {
    level: 3,
    name: '3 級｜新手進階',
    tier: '新手階',
    summary: '發球穩定度提升、具備基本場地觀念，能進行基礎來回對打。',
    focus: '建立正確站姿、正手握拍基礎、原地啟動步與基本前場跨步煞車。',
    intensityMultiplier: 0.75,
    restBonusSec: 15,
    recommendedTags: ['warmup', 'split-basic', 'footwork-basic', 'swing-basic', 'cooldown'],
    keyGoals: [
      '全程保持膝蓋微彎、重心落在前腳掌',
      '熟悉正手握拍與基礎放鬆揮拍軌跡',
      '右腳上網弓箭步時，前膝不超過腳尖且能穩定蹬回'
    ]
  },
  {
    level: 4,
    name: '4 級｜初階起步',
    tier: '初階',
    summary: '開始掌握正手握拍，定點高遠球能打到中後場，懂得用身體協調發力。',
    focus: '完整高遠球揮拍發力鏈（轉髖→轉胸→抬肘→內旋）與 4 角基礎回位。',
    intensityMultiplier: 0.85,
    restBonusSec: 10,
    recommendedTags: ['warmup', 'split-basic', 'footwork-4corner', 'swing-clear', 'cooldown'],
    keyGoals: [
      '側身引拍時左手指向來球方向，右手肘抬高過肩',
      '感受轉體帶動手臂，避免只用手臂硬砍',
      '完成 4 角縮小版米字步，確實做到「每拍回中」'
    ]
  },
  {
    level: 5,
    name: '5 級｜初階進階',
    tier: '初階',
    summary: '長球穩定度提升，開始學習切球、挑球與基本跑位，接發球失誤降低。',
    focus: '並步與墊步流暢度、網前弓箭步挑球、正反手握拍切換平抽。',
    intensityMultiplier: 0.92,
    restBonusSec: 5,
    recommendedTags: ['warmup', 'split-rhythm', 'footwork-4corner', 'swing-lift', 'swing-drive', 'cooldown'],
    keyGoals: [
      '學會並步側移（雙腳不交叉）與低重心防守站姿',
      '正反手握拍快速切換，手指放鬆、擊球瞬間抓緊',
      '網前挑球後確實以右腳蹬地快速推回中心'
    ]
  },
  {
    level: 6,
    name: '6 級｜初中階起步',
    tier: '初中階',
    summary: '技術趨於全面，開始主動使用殺球與切球，雙打具備基本前後左右輪轉觀念。',
    focus: '殺球鞭擊發力（內旋＋手指瞬力）、6 角米字步、側向防守滑步與連貫回位。',
    intensityMultiplier: 1.0,
    restBonusSec: 0,
    recommendedTags: ['warmup', 'split-rhythm', 'footwork-6corner', 'swing-smash', 'swing-drive', 'combo-6', 'cooldown'],
    keyGoals: [
      '每個移動前必做啟動步（Split Step），消除平腳停滯',
      '殺球擊球點抓在身體右前上方，聽出清脆風切聲',
      '建立「殺球 → 上網跟進」的前後連貫意識'
    ]
  },
  {
    level: 7,
    name: '7 級｜初中階穩固',
    tier: '初中階',
    summary: '殺球具威脅性、平抽擋反應變快，雙打輪轉清楚且失誤率明顯降低。',
    focus: '高速平抽檔正反手轉換、殺球接上網撲球爆發力、無氧腳步節奏。',
    intensityMultiplier: 1.1,
    restBonusSec: -5,
    recommendedTags: ['warmup', 'split-react', 'footwork-6corner', 'swing-smash', 'swing-drive-fast', 'combo-7', 'cooldown'],
    keyGoals: [
      '平抽擋維持短行程、快回位，靠前臂內外旋與手指瞬發',
      '殺球落地瞬間立刻銜接上網撲球，縮短停頓時間',
      '在高心率下依然維持架拍高度與重心穩定'
    ]
  },
  {
    level: 8,
    name: '8 級｜中階起步',
    tier: '中階',
    summary: '具備戰略與球路組織觀念，高、切、殺、平抽七成到位，能利用落點調動對手。',
    focus: '頭頂區馬來步入門、反拍高遠球／過渡空拍分解、高強度 6 角回位。',
    intensityMultiplier: 1.2,
    restBonusSec: -5,
    recommendedTags: ['warmup', 'split-react', 'footwork-malay', 'swing-backhand', 'swing-smash', 'combo-8', 'cooldown'],
    keyGoals: [
      '左後場頭頂區以右腳蹬轉帶動左腳後擺（馬來步）',
      '反拍轉身背對網，以大拇指頂壓＋外旋完成鞭擊發力',
      '6 角空拍維持比賽節奏，回中速度與出擊一樣快'
    ]
  },
  {
    level: 9,
    name: '9 級｜中階成熟',
    tier: '中階',
    summary: '米字步成形到位、判斷球速快，雙打攻防轉換流暢，能透過前三拍製造進攻。',
    focus: '頭頂區馬來步＋剪刀跳落地緩衝、隨機 6 點反應步伐、多拍間歇強度。',
    intensityMultiplier: 1.3,
    restBonusSec: -10,
    recommendedTags: ['warmup', 'split-react', 'footwork-malay-scissor', 'swing-backhand', 'combo-9', 'conditioning', 'cooldown'],
    keyGoals: [
      '剪刀跳空中換腳，左腳先落地緩衝並直接轉化為回中推力',
      '結合隨機方向燈進行 6 角無球反應訓練（Ghosting）',
      '反拍高遠球與斜線切球過渡能隨意切換節奏'
    ]
  },
  {
    level: 10,
    name: '10 級｜中進階（業餘頂尖）',
    tier: '中進階',
    summary: '技術全面細膩，反拍具備足夠對抗性，具備優秀戰術意識與壓迫得分能力。',
    focus: '全場高強度多拍模擬（Ghosting HIIT）、馬來步剪刀跳接撲網極速轉換、反拍強攻與擺脫。',
    intensityMultiplier: 1.4,
    restBonusSec: -10,
    recommendedTags: ['warmup', 'split-react', 'footwork-malay-scissor', 'swing-backhand-adv', 'combo-10', 'conditioning', 'cooldown'],
    keyGoals: [
      '高強度 45–60 秒多拍假想對抗中，末段仍不掉肘、不省啟動步',
      '反拍過渡斜線與反拍高遠球動作一致性高（具隱蔽性）',
      '強化下肢離心煞車與踝膝穩定，承受高速急停與起跳負荷'
    ]
  }
];

export function getLevelInfo(levelNum) {
  return LEVELS.find((l) => l.level === Number(levelNum)) || LEVELS[3]; // 預設 6 級
}
