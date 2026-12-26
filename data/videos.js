// 專屬羽球訓練影片資料庫（以繁體中文／中文教學為主）
// 包含：使用者提供的 11 支 IG/FB Reels ＋ 35 組中文羽球教學精選直達 ＋ 1 支經典動作內嵌參考
// 可在 PWA 內直接編輯標題、分類、備註與關聯動作，變更會保存在 localStorage
export const DEFAULT_VIDEOS_VERSION = 3;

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
    linkedDrillId: 'swing-kinetic-chain',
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
    linkedDrillId: 'swing-kinetic-chain',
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
  {
    id: 'vid-zh-17',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=杰夫Jeffery+羽球動力鏈+力量從地板開始',
    title: '搞懂「羽球動力鏈」！力量從地板開始（杰夫Jeffery）',
    category: '發力',
    linkedDrillId: 'swing-kinetic-chain',
    notes: '從生物力學拆解雙腳蹬地、轉髖帶動胸肩與末端鞭打的羽球底層發力邏輯。'
  },
  {
    id: 'vid-zh-18',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=不求人羽球+內旋+發力+轉髖',
    title: '內旋發力迷思大解惑！動力鏈末端自然內旋（不求人羽球）',
    category: '發力',
    linkedDrillId: 'swing-kinetic-chain',
    notes: '釐清前臂內旋是全身動力鏈傳導的自然結果，避免單靠手臂死擰造成手肘受傷。'
  },
  {
    id: 'vid-zh-19',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=羽球+轉拍+手指發力+捻拍教學',
    title: '羽球快速轉拍與手指捻拍基本功（居家空拍教學）',
    category: '發力',
    linkedDrillId: 'swing-finger-twirl',
    notes: '學習後三指放鬆、大拇指與食指滾動拍柄，做到不看拍秒切正反手。'
  },
  {
    id: 'vid-zh-20',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=羽球+8字繞拍+閃腕+發力教學',
    title: '8 字繞拍與閃腕瞬發練習（前臂靈活度與手腕急停）',
    category: '發力',
    linkedDrillId: 'swing-finger-twirl',
    notes: '透過連續畫 8 字銜接擊球點瞬間抓緊制動，練出短行程高爆發的「發力暗勁」。'
  },
  {
    id: 'vid-zh-21',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=安東羽球+正手展搓+反手展搓+搓小球',
    title: '網前正反手展搓與搓小球細膩手感（安東羽球教室）',
    category: '揮拍',
    linkedDrillId: 'swing-net-spin',
    notes: '拆解拍面角度、搶高點與手指微切摩擦球頭的展搓技巧，讓過網球強烈滾轉。'
  },
  {
    id: 'vid-zh-22',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=安東羽球+反手勾對角+波力羽球+正手勾對角',
    title: '正反手網前勾對角教學｜隱蔽變線與拍頭朝上（安東／波力羽球）',
    category: '揮拍',
    linkedDrillId: 'swing-net-spin',
    notes: '強調弓箭步先到位、拍頭朝上與食指／大拇指「點到即止」的優雅對角變線。'
  },
  {
    id: 'vid-zh-23',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=安東羽球+雙打前場核心觀念+封網',
    title: '雙打前場核心觀念｜發小球後預判與搶封網（安東羽球）',
    category: '連貫',
    linkedDrillId: 'combo-doubles-serve-rush',
    notes: '解析發完小球立刻舉拍、啟動步前壓與網前抓球的雙打前三拍主動節奏。'
  },
  {
    id: 'vid-zh-24',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=葉師傅教羽球+雙打封網+網前雨刷',
    title: '雙打封網連貫技與網前雨刷發力（葉師傅教羽球）',
    category: '連貫',
    linkedDrillId: 'combo-doubles-serve-rush',
    notes: '教你高舉拍面、用小臂與手腕短促如雨刷般的爆發力完成封網抹撲與攔截。'
  },
  {
    id: 'vid-zh-25',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=KT羽球+羽球中國跳最完整解析',
    title: '羽球「中國跳」最完整 4 大細節解析（KT羽球）',
    category: '步伐',
    linkedDrillId: 'footwork-china-jump',
    notes: '拆解非慣用腳反向推蹬、空中維持重心朝前、先攔截再轉身發力的正手突擊步法。'
  },
  {
    id: 'vid-zh-26',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=葉師傅教羽球+中國跳+步法',
    title: '中國跳與馬來步差異及後場突擊實戰（葉師傅教羽球）',
    category: '步伐',
    linkedDrillId: 'footwork-china-jump',
    notes: '對比正手側向中國跳與頭頂區馬來步的應用時機，掌握落地彈性順勢回中。'
  },
  {
    id: 'vid-zh-27',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=KT羽球+交叉步+後場',
    title: '職業選手交叉步更絲滑的秘訣與後場三步驟（KT羽球）',
    category: '步伐',
    linkedDrillId: 'footwork-rear-crossover',
    notes: '解析被壓迫底線時如何用背交叉步拉大後退步距、先到位再擊球並流暢轉身回位。'
  },
  {
    id: 'vid-zh-28',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=不求人羽球+右邊後場+安東羽球+後場步法',
    title: '右後場最有效率的後退步伐與被動解圍（不求人／安東羽球）',
    category: '步伐',
    linkedDrillId: 'footwork-rear-crossover',
    notes: '改善業餘後退同手同腳與重心後仰痛點，建立高遠球解圍與過渡的穩定腳步框架。'
  },
  {
    id: 'vid-zh-29',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=葉師傅教羽球+動作一致性+切殺',
    title: '業餘球友如何練好動作一致性？切殺劈殺拆解（葉師傅教羽球）',
    category: '揮拍',
    linkedDrillId: 'swing-deception-trio',
    notes: '用科學角度分析高遠、切球、殺球前 90% 架拍一致性，徹底隱藏出球意圖。'
  },
  {
    id: 'vid-zh-30',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=安東羽球+長切殺+不求人羽球+假殺真切',
    title: '長切殺都靠這招！假殺真切後場一致性教學（安東／不求人羽球）',
    category: '揮拍',
    linkedDrillId: 'swing-deception-trio',
    notes: '掌握相同架拍高度下，只在最後 0.1 秒改變擊球點與拍面速度的欺騙得分術。'
  },
  {
    id: 'vid-zh-31',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=安東羽球+雙打防守+分球+反拍防守',
    title: '雙打防守分球與反拍接殺節奏技巧（安東羽球）',
    category: '連貫',
    linkedDrillId: 'combo-defense-counter',
    notes: '學會低重心反手預備與「斜來直擋、直來斜擋」分邊思維，打亂對手連續重殺。'
  },
  {
    id: 'vid-zh-32',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=波力羽球+羽球雙打防守+分球+接殺擋網',
    title: '雙打接殺擋網分邊與借力反抽教學（Bonny 波力羽球）',
    category: '連貫',
    linkedDrillId: 'combo-defense-counter',
    notes: '示範短行程卸力擋網與面對偏淺殺球時，如何順勢反抽平快球反守為攻。'
  },
  {
    id: 'vid-zh-33',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=羽球+增強式訓練+Pogo+Hops+踝跳',
    title: '羽球增強式訓練｜Pogo Hops 踝跳與下肢彈性剛性',
    category: '體能',
    linkedDrillId: 'cond-pogo-core',
    notes: '強化阿基里斯腱與足弓的短觸地反彈力，讓啟動步與起跳突擊更有彈簧爆發感。'
  },
  {
    id: 'vid-zh-34',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=羽球+核心訓練+抗旋轉+腰腹力量',
    title: '羽球專項核心與抗旋轉穩定訓練（擊球煞車護腰）',
    category: '體能',
    linkedDrillId: 'cond-pogo-core',
    notes: '建立旋轉發力與落地急停的抗旋轉核心穩定度，提升擊球紮實度同時預防腰部拉傷。'
  },
  {
    id: 'vid-zh-35',
    platform: 'YouTube 中文',
    shortcode: '',
    url: 'https://www.youtube.com/results?search_query=不求人羽球+高遠球打不遠+發力正確',
    title: '高遠球打到後場底線教學｜輕鬆借力發力關鍵（不求人羽球）',
    category: '發力',
    linkedDrillId: 'swing-clear-chain',
    notes: '針對正手高遠球專門拆解擊球點高度、內旋鞭擊與完整隨揮，補足底線深度。'
  },

  // ==================== 經典動作輔助（支援站內 16:9 預覽，英文） ====================
  {
    id: 'vid-yt-01',
    platform: 'YouTube',
    shortcode: 'HNVC5PVJyPQ',
    url: 'https://www.youtube.com/watch?v=HNVC5PVJyPQ',
    title: '【輔助・英文】前臂內旋發力慢動作示範（Jimmy Lin）',
    category: '發力',
    linkedDrillId: 'swing-kinetic-chain',
    notes: '可點擊「站內預覽」直接觀看手腕與前臂內旋（Pronation）的清晰慢動作角度。'
  }
];
