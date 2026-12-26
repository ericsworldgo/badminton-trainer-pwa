// 專屬羽球訓練影片資料庫（以繁體中文／中文教學為主）
// 包含：使用者提供的 11 支 IG/FB Reels ＋ 15 組中文羽球教學精選直達 ＋ 2 支經典動作內嵌參考
// 可在 PWA 內直接編輯標題、分類、備註與關聯動作，變更會保存在 localStorage
export const DEFAULT_VIDEOS_VERSION = 2;

export const DEFAULT_VIDEOS = [
  // ==================== 使用者提供（IG / FB Reels） ====================
  {
    id: 'vid-01',
    platform: 'Instagram',
    shortcode: 'DhO3EISx8uR',
    url: 'https://www.instagram.com/reel/DhO3EISx8uR/',
    title: '羽球訓練參考 #1（IG Reel）',
    category: '步伐',
    linkedDrillId: 'footwork-6corner-shadow',
    notes: '點擊下方「編輯標籤／筆記」可加上你自己的動作重點與時間軸筆記。'
  },
  {
    id: 'vid-02',
    platform: 'Instagram',
    shortcode: 'Dg4GhQtTqx8',
    url: 'https://www.instagram.com/reel/Dg4GhQtTqx8/',
    title: '羽球訓練參考 #2（IG Reel）',
    category: '揮拍',
    linkedDrillId: 'swing-smash-whip',
    notes: ''
  },
  {
    id: 'vid-03',
    platform: 'Instagram',
    shortcode: 'DehXktdT-SX',
    url: 'https://www.instagram.com/reel/DehXktdT-SX/',
    title: '羽球訓練參考 #3（IG Reel）',
    category: '啟動步',
    linkedDrillId: 'split-step-rhythm',
    notes: ''
  },
  {
    id: 'vid-04',
    platform: 'Instagram',
    shortcode: 'Del-kYmvLCK',
    url: 'https://www.instagram.com/reel/Del-kYmvLCK/',
    title: '羽球訓練參考 #4（IG Reel）',
    category: '揮拍',
    linkedDrillId: 'swing-drive-switch',
    notes: ''
  },
  {
    id: 'vid-05',
    platform: 'Instagram',
    shortcode: 'DeTxWu-v5_5',
    url: 'https://www.instagram.com/reel/DeTxWu-v5_5/',
    title: '羽球訓練參考 #5（IG Reel）',
    category: '步伐',
    linkedDrillId: 'footwork-lateral-defense',
    notes: ''
  },
  {
    id: 'vid-06',
    platform: 'Instagram',
    shortcode: 'DdNdSUzPSEv',
    url: 'https://www.instagram.com/reel/DdNdSUzPSEv/',
    title: '羽球訓練參考 #6（IG Reel）',
    category: '發力',
    linkedDrillId: 'swing-clear-chain',
    notes: ''
  },
  {
    id: 'vid-07',
    platform: 'Instagram',
    shortcode: 'DbmzrCNjRpm',
    url: 'https://www.instagram.com/reel/DbmzrCNjRpm/',
    title: '羽球訓練參考 #7（IG Reel）',
    category: '連貫',
    linkedDrillId: 'combo-smash-netkill',
    notes: ''
  },
  {
    id: 'vid-08',
    platform: 'Instagram',
    shortcode: 'DYVrSqJvC3Y',
    url: 'https://www.instagram.com/reel/DYVrSqJvC3Y/',
    title: '羽球訓練參考 #8（IG Reel）',
    category: '步伐',
    linkedDrillId: 'footwork-front-lunge',
    notes: ''
  },
  {
    id: 'vid-09',
    platform: 'Instagram',
    shortcode: 'Da13og9kaVH',
    url: 'https://www.instagram.com/reel/Da13og9kaVH/',
    title: '羽球訓練參考 #9（IG Reel）',
    category: '反拍',
    linkedDrillId: 'swing-backhand-clear',
    notes: ''
  },
  {
    id: 'vid-10',
    platform: 'Instagram',
    shortcode: 'DXduZhDj2eC',
    url: 'https://www.instagram.com/reel/DXduZhDj2eC/',
    title: '羽球訓練參考 #10（IG Reel）',
    category: '步伐',
    linkedDrillId: 'footwork-malay-scissor',
    notes: ''
  },
  {
    id: 'vid-11',
    platform: 'Facebook',
    shortcode: '1890279425722372',
    url: 'https://www.facebook.com/reel/1890279425722372',
    title: '羽球訓練參考 #11（FB Reel）',
    category: '連貫',
    linkedDrillId: 'combo-net-midcourt-hiit',
    notes: ''
  },

  // ==================== 中文羽球教學精選（台灣與華語教練頻道） ====================
  {
    id: 'vid-zh-01',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=不求人羽球+6分鐘教會你啟動步',
    title: '跑不到位？6 分鐘教會你啟動步（不求人羽球）',
    category: '啟動步',
    linkedDrillId: 'split-step-rhythm',
    notes: '針對「看到球卻動不了、容易被假動作騙」破解啟動步落地時機與重心控制。'
  },
  {
    id: 'vid-zh-02',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=安東羽球+啟動步+重心',
    title: '啟動步重心原理與借力加速（安東羽球教室）',
    category: '啟動步',
    linkedDrillId: 'split-step-rhythm',
    notes: '拆解對手擊球瞬間的微跳節奏，以及如何利用地板反作用力瞬間爆發啟動。'
  },
  {
    id: 'vid-zh-03',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=麥教練+啟動步+腳步靈魂',
    title: '啟動步詳細分析｜腳步中不可缺少的靈魂（麥教練）',
    category: '啟動步',
    linkedDrillId: 'split-step-rhythm',
    notes: '把啟動步拆得淺顯易懂，幫助把啟動與後續並步、跨步流暢串聯。'
  },
  {
    id: 'vid-zh-04',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=許仁豪+米字步伐+教學',
    title: '傳說中的米字步伐這樣走（許仁豪示範）',
    category: '步伐',
    linkedDrillId: 'footwork-4corner',
    notes: '台灣國手許仁豪親身示範米字步的連貫移位與全場重心轉換。'
  },
  {
    id: 'vid-zh-05',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=蘇致豪教練+超神米字步',
    title: '超神米字步！掌控全場步伐教學（蘇致豪教練）',
    category: '步伐',
    linkedDrillId: 'footwork-6corner-shadow',
    notes: '系統化拆解全場六點步伐細節，搭配 App 的「隨機 6 點方向反應燈」效果極佳。'
  },
  {
    id: 'vid-zh-06',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=黃嘉欣羽球小教室+六個點米字步',
    title: '六個點米字步跑法拆解（黃嘉欣羽球小教室）',
    category: '步伐',
    linkedDrillId: 'footwork-6corner-shadow',
    notes: '適合 3–7 級跟著練習各點移動順序、上網煞車與蹬地回中節奏。'
  },
  {
    id: 'vid-zh-07',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=KT羽球+馬來步+推地板',
    title: '學不會「馬來步」？推地板三大關鍵（KT羽球）',
    category: '步伐',
    linkedDrillId: 'footwork-malay-scissor',
    notes: '8–10 級進階必看！解析後場頭頂區快速轉身與反向推蹬地板的發力細節。'
  },
  {
    id: 'vid-zh-08',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=羽球+剪刀跳+中國跳+殺球教學',
    title: '後場起跳：剪刀跳與中國跳應用技巧教學',
    category: '步伐',
    linkedDrillId: 'footwork-malay-scissor',
    notes: '學習空中剪刀腳換腳轉體、殺球滯空平衡與落地緩衝保護膝蓋。'
  },
  {
    id: 'vid-zh-09',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=不求人羽球+殺球一定要內旋+高遠球發力',
    title: '殺球一定要內旋？高遠球與殺球發力技巧（不求人羽球）',
    category: '發力',
    linkedDrillId: 'swing-smash-whip',
    notes: '破解業餘死力盲點，搞懂鞭擊傳導、前臂內旋與擊球後隨勢揮拍。'
  },
  {
    id: 'vid-zh-10',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=安東羽球+高遠球打不遠+殺球教學',
    title: '高遠球打不遠？架拍、引肘與鞭擊發力（安東羽球）',
    category: '發力',
    linkedDrillId: 'swing-clear-chain',
    notes: '建立正確的「蹬地 → 轉髖 → 立肘架拍 → 鞭甩」完整動力鏈框架。'
  },
  {
    id: 'vid-zh-11',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=不求人羽球+反手過渡+10分鐘搞定',
    title: '反手過渡 7 大觀念｜10 分鐘搞定反拍（不求人羽球）',
    category: '反拍',
    linkedDrillId: 'swing-backhand-clear',
    notes: '含斜邊握拍、切球減速過渡、縮小架拍行程與「拉、打、送」連貫發力。'
  },
  {
    id: 'vid-zh-12',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=Bonny+波力羽球+反手長球+過渡變化',
    title: '後場反拍長球與高到低過渡變化（Bonny 波力羽球）',
    category: '反拍',
    linkedDrillId: 'swing-backhand-clear',
    notes: '示範右手持拍者背網轉身步伐，以及大拇指與食指帶動手肘轉動的細節。'
  },
  {
    id: 'vid-zh-13',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=安東羽球+正手平抽發力+葉師傅+反手平抽',
    title: '中場平抽擋教學｜正手與反手閃電平抽（安東／葉師傅）',
    category: '揮拍',
    linkedDrillId: 'swing-drive-switch',
    notes: '適合在騎樓短距離內練習短行程發力、前臂旋轉與打完立刻舉拍回正。'
  },
  {
    id: 'vid-zh-14',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=Bonny+波力羽球+反手挑球+正手挑球+網前',
    title: '網前正反手挑球與連續撲球關鍵（Bonny 波力羽球）',
    category: '揮拍',
    linkedDrillId: 'swing-net-lift',
    notes: '修正整隻手臂僵硬撈球的問題，改用小臂旋轉與手指彈力穩定挑到位。'
  },
  {
    id: 'vid-zh-15',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=安東羽球+熱身操+羽球收操+伸展',
    title: '羽球動態暖身操與練後靜態收操伸展（安東羽球）',
    category: '熱身',
    linkedDrillId: 'warmup-dynamic',
    notes: '騎樓與空地開練前先活化肩、髖、膝、踝，練後伸展加速隔天恢復。'
  },
  {
    id: 'vid-zh-16',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=羽球+膝蓋痛+預防+下肢肌力+居家體能',
    title: '羽球護膝與下肢肌力預防訓練（居家體能）',
    category: '體能',
    linkedDrillId: 'cond-ankle-knee-armor',
    notes: '強化股四頭肌、臀肌與腳踝穩定度，降低硬地急停與跨步對關節的負擔。'
  },

  // ==================== 經典動作輔助（支援站內 16:9 預覽，英文） ====================
  {
    id: 'vid-yt-01',
    platform: 'YouTube',
    shortcode: 'HNVC5PVJyPQ',
    url: 'https://www.youtube.com/watch?v=HNVC5PVJyPQ',
    title: '【輔助・英文】前臂內旋發力慢動作示範（Jimmy Lin）',
    category: '發力',
    linkedDrillId: 'swing-clear-chain',
    notes: '可點擊「站內預覽」直接觀看手腕與前臂內旋（Pronation）的清晰慢動作角度。'
  }
];
