export const profile = {
  name: '酒井 真彦',
  englishName: 'MASAHIKO SAKAI',
  portrait: {
    src: '/images/masahiko-sakai.jpg',
    srcSet: '/images/masahiko-sakai-w400.webp 400w, /images/masahiko-sakai-w800.webp 800w',
    width: 960,
    height: 1203,
    alt: '酒井真彦の顔写真',
  },
  institution: '公立大学法人会津大学大学院',
  school: 'コンピュータ理工学研究科',
  major: 'コンピュータ・情報システム学専攻',
  degree: '博士前期課程',
  graduation: '2028年3月 修了予定',
  headline: '現場の声から、使えるものをつくる',
  values: [
    'リアリティを追求すること。自分の足で現場に赴き、一次情報を集め、実際に使えるものをつくることを大切にしています',
    'こだわるのは、技術そのものではなく、問題を解くことです。だから、WebでもAIでもロボットでも、問題に合う技術を選びます',
  ],
  interests: ['ソフトウェア開発', 'AI', 'フィジカルAI'],
  licenses: ['高等学校教員免許（数学）', '高等学校教員免許（情報）', '中学校教員免許（数学）'],
  email: 'sakaimasahiko23@gmail.com',
  github: 'https://github.com/Sakaaaaai',
  udemy: 'https://www.udemy.com/user/jiu-jing-zhen-yan-3/',
};

export const udemyActivity = {
  title: ['伝えることが、', '次の学びになる'],
  paragraphs: [
    '教職で学んだ知識を生かし、わかりやすく伝えることを大切に、Udemyで講座を制作しています',
    '人に伝えるために知識を整理することが、自分自身の理解を深める学習にもつながっています。今では、学びを講座としてアウトプットすることが、継続的な学習のよい習慣になっています',
  ],
  metrics: [
    { value: '46', unit: '講座', label: 'これまでに制作した講座（Web開発中心）' },
    { value: '291', unit: '人', label: '総学習者' },
  ],
  asOf: '2026-09-13',
  asOfLabel: '2026年9月13日時点',
};

export const research = {
  "title": "電気柵見回りロボットの撮影効率を改善する",
  "era": { "name": "学部の研究", "date": "2025.04 — 2026.03" },
  "summary": "無駄な撮影と画像のブレを減らす撮影方法を提案し、実機に組み込みました。実際の電気柵での実験で、撮影枚数を93.6%減らし、情報処理学会の全国大会で発表しました",
  "contribution": "既存のRTK-GNSSによる自律走行ロボットを基盤に、撮影地点の計算、停止してからの撮影、撮影画像を処理するフローを改良。撮影方法と処理の効率化を提案し、実機に組み込んで評価しました",
  "challenge": "模擬環境でうまく動いていたアルゴリズムが、実環境では想定どおりに動かないことが最も苦労した点です。何度も山に足を運び、実験とデータ収集を繰り返しながらパラメータを調整し、精度を高めました。現場の条件で使えるかを、実機による評価まで確かめました",
  "methods": [
    {
      "title": "必要な撮影地点を計算",
      "text": "支柱間の距離、カメラの画角、画像の重複率から撮影地点と撮影枚数を算出。電気柵をカバーしながら、冗長な撮影を削減します"
    },
    {
      "title": "停止撮影と画像処理を組み合わせる",
      "text": "各撮影地点で一時停止してブレを抑制。撮影枚数を考慮した画像キューを設け、撮影した画像を異常検出に利用できるよう処理フローを変更しました"
    },
    {
      "title": "実フィールドで比較評価",
      "text": "福島県会津美里町の電気柵で、従来手法と提案手法を比較。撮影枚数、保存容量、消費電力・エネルギー、走行時間、検出精度を評価しました"
    }
  ],
  "metrics": [
    {
      "value": "93.6%",
      "label": "撮影枚数を削減",
      "comparison": "2,981枚 → 191枚"
    },
    {
      "value": "93.4%",
      "label": "保存容量を削減",
      "comparison": "474.0 MB → 31.5 MB"
    },
    {
      "value": "12.2 → 100%",
      "label": "雑草の検査に使った写真の割合",
      "comparison": "2,981枚中364枚 → 191枚中191枚"
    }
  ],
  "conditions": "実験条件：総走行距離288 m、経由点97か\u2060所。従来手法・提案手法を各2回走行した平均値。同一の経路・走行距離・物体検出モデルで比較しました",
  "tradeoff": "停止撮影により走行時間は596秒から622秒へ4.4%増加。一方、平均消費電力は6.9%、消費エネルギーは2.9%減少しました。雑草の接触を見つける再現率は25%から100%に上がりました（接触が写った画像4枚中1枚 → 4枚中4枚。2回の走行の合計で、この実験条件における結果です）",
  "technologies": [
    "Python",
    "ROS 2 Jazzy",
    "Raspberry Pi 5",
    "RTK-GNSS",
    "SCOUT MINI",
    "YOLO11",
    "Depth Anything V2"
  ],
  "modelNote": "物体検出には既存の学習済みモデルを使用。深度推定にはDepth Anything V2を使用しました",
  "video": {
    "src": "/media/fence-patrol-robot-v3.mp4",
    "webm": "/media/fence-patrol-robot-v3.webm",
    "codecs": "av01.0.05M.08, opus",
    "label": "電気柵見回りロボットの動作動画",
    "poster": "/images/fence-patrol-robot-poster-w960.webp",
    "caption": "実機の動作動画 / 電気柵に沿って移動し、撮影地点で一時停止"
  },
  "publications": [
    {
      "type": "情報処理学会発表",
      "pdf": "/papers/ipsj-88-masahiko-sakai.pdf",
      "pages": 2,
      "location": "愛媛",
      "title": "電気柵の長さを考慮した撮影方\u2060法による電気柵見回りロボットの異常検出効率の改善",
      "authors": "酒井 真彦・仙波 翔吾・小平 行秀・冨岡 洋一・齋藤 寛",
      "note": "同研究について情報処理学会 第\u206088回全国大会で発表"
    },
    {
      "type": "卒業論文",
      "pdf": "/papers/graduation-thesis-masahiko-sakai.pdf",
      "pages": 7,
      "title": "Efficient Image Capturing Method for Electric Fence Patrol Robot Considering Fence Length",
      "authors": "Masahiko Sakai / 指導：Hiroshi Saito",
      "note": "撮影方法の提案、実装、実地実験による評価をまとめた学部研究"
    }
  ]
};

// What the robot could do in the bachelor's research. The newer functions belong to `masters`.
export const robot = {
  paragraphs: [
    '動物から畑を守る電気柵は、支柱が傾いたり、電線が切れたり、草が触れたりすると役目を果たせません。広い柵を歩いて点検する負担を減\u2060ら\u2060すため、柵に沿って自動で走り、異常や野生動物を見つけて知らせます',
    '研究室の先輩がつくったロボットを引き継ぎました。学部では撮影の効率を高め、修士では見つけられる異常を増やし、除草剤の散布にも取り組んでいます',
  ],
  steps: ['柵に沿って走る', '止まって撮る', 'AIで異常を見つける', 'メールで知らせる'],
  finds: ['支柱の傾き', '電線の切れ・たわみ', '雑草と電線の接触', '野生動物'],
  video: {
    src: '/media/patrol-robot-overview.mp4',
    webm: '/media/patrol-robot-overview.webm',
    codecs: 'av01.0.08M.08',
    poster: '/images/patrol-robot-overview-poster.webp',
    label: '電気柵見回りロボットの概要を説明するCG動画',
    caption: '学部の研究で使ったロボットの概要（CG・42秒・音なし）。車体は今の機体の3Dモデルをもとにしていて、柵の様子は説明用です',
  },
};

// The master's research is unpublished: no results, distances, counts, dates or places of its experiments here.
export const masters = {
  era: { name: '修士の研究', date: '2026.04 —' },
  title: '見つけるだけでなく、手入れまでするロボットへ',
  summary: '「柵の\u2060下の\u2060掘り起こし」と「電線の間隔の乱れ」を見つける機能と、「除草剤の散布」に取り組んでいます',
  paragraphs: [
    '学部でつくった撮影方法を土台に、「柵の\u2060下の\u2060掘り起こし」と「電線の間隔の乱れ」を見つける機能と、「除草剤の散布」に取り組んでいます',
    '電線の間隔を測る機能は、実際の電気柵で実証実験を行いました。未発表の研究のため、実験の数値や詳しい条件は控えています',
  ],
  tasks: [
    { title: '柵の下の掘り起こし', text: '動物に柵の下を掘られると、電線が無事でもくぐり抜けられます。掘った跡を写真から見つけるAIを、データの分け方から見直して学習し直し、初めて見る場所でも通用するかを確かめられるようにしました' },
    { title: '電線の間隔の乱れ', text: '従来は、写った電線の本数で異常を判定していました。本数がそろっていても、間隔が開けば動物がすり抜けます。画像から支柱と電線を見つけ、深度カメラの距離と合わせて、間隔を1段ずつ測ります' },
    { title: '除草剤の散布', text: '電線に触れる雑草は、漏電の原因になります。見つけた雑草をねらって除草剤を落とす散布機を試作し、室内で動きを確かめている段階です' },
  ],
};

export const journey = [
  {
    id: 'recruit', date: '2026.10.13 — 11.13', title: 'リクルート',
    role: 'RECRUIT INTERNSHIP for Engineers 2026', status: '参加済み',
    detail: '自分からUI/UXの改善を提案し、プロダクトの改善に貢献しました',
    highlights: [
      '1か月間、既存プロダクトのUI/UX改善に取り組み、改善案を積極的に提案',
      '守秘義務があるため、プロダクト名や改善の具体的な内容は控えています',
    ],
    tags: ['UI/UX改善'],
  },
  {
    id: 'pksha', date: '2026.10.05 — 10.09', title: 'PKSHA',
    role: '選考インターン / 配属：ITEC', status: '参加済み',
    detail: 'ハードウェアを扱うITECで、エッジAIの組み込みに取り組みました',
    highlights: ['エッジAIで検出を行う組み込みシステムを作り、その精度を評価'],
    tags: ['エッジAI', '組み込み'],
  },
  {
    id: 'rakuten-bank', date: '2026.09.01 — 09.30', title: '楽天銀行',
    role: 'インターンシップ / AI Promotion Department', status: '参加済み',
    // The company has approved this wording: ask before changing it.
    detail: 'ローカルLLMを活用したツールの開発・検証と、ローカルLLM・Difyの性能調査・評価',
    highlights: [
      'タスク自動化および業務効率化を目的とした、ローカルLLM活用ツールの設計・プロトタイプ開発',
      '各種オープンソースモデル（OSS LLM）の検証環境構築および動作・精度の検証',
      '複数のローカルLLMにおける出力精度、応答速度、リソース利用量の比較・性能評価',
      'Difyを活用したLLMワークフローの構築および、特定タスクにおける出力精度の検証・評価',
    ],
    tags: ['ローカルLLM', 'OSS LLM', 'Dify'],
  },
  {
    id: 'geniee', date: '2026.03', duration: '2日間', title: '株式会社ジーニー',
    role: 'インターンシップ / Webアプリケーション開発', status: '参加済み',
    detail: 'ドキュメントから仕様を理解し、5人でWebアプリケーションをチーム開発',
    highlights: ['React・Go・MUIを使い、既存システムの修正と新しいシステムの追加に取り組みました'],
    tags: ['React', 'Go', 'MUI'],
  },
  {
    id: 'abilica', date: '2025.06', duration: '2週間', title: '株式会社アビリカ',
    role: 'インターンシップ / PLC制御', status: '参加済み',
    detail: 'PLC制御とラダープログラミングを、学習から実装・発表まで経験',
    highlights: [
      '1週目はPLC制御とラダープログラミングの基本的な書き方を学習',
      '2週目は事業所でラダープログラムを作成し、最終日に自作したシステムを発表',
    ], tags: ['PLC', 'ラダープログラミング'],
  },
  {
    id: 'eyes-japan', date: '2022.06 — 2023.02', title: 'Eyes,JAPAN',
    role: 'フロントエンド開発 / 社内システム開発', status: '実務経験',
    detail: '大学1年から、Web開発と社内業務を支えるシステムの構築を経験',
    highlights: [
      '毎週水曜日の社内発表会の担当を自動管理・決定するシステムをJavaScriptで構築。社員の繁忙期と前回の発表時期を考慮して担当を決定',
      '4人チームで温泉のWebサイトを制作。フロントエンド担当の一員として、HTML・CSS・JavaScriptで実装',
    ],
    tags: ['HTML', 'CSS', 'JavaScript'], url: 'https://www.nowhere.co.jp/ja',
  },
];

// The problem came first, and the tools were chosen for it.
export const solved = [
  { problem: '「情報Ⅰ」への不安と苦手意識', tools: 'React・Firebase', where: 'Quick Info Glossary。見て理解できる用語集アプリに' },
  { problem: '広い電気柵を、歩いて点検する負担', tools: 'ROS 2・YOLO・RTK-GNSS', where: '見回りロボットの研究。自動で走り、異常を見つけて知らせる' },
  { problem: '研究室と学生のミスマッチ', tools: 'Next.js・TypeScript', where: '研究室サイト（開発中）。選ぶ前に知りたい情報を届ける' },
  { problem: '公開したあとの、サイトの保守', tools: 'ReactからStudioへ', where: '英会話塾のサイト。つくり始めたあとで、技術を切り替えた' },
  { problem: '教授へのメールを書く手間', tools: 'Gemini API・Next.js', where: 'QuickProfMail。文面の生成とテンプレートの管理' },
  { problem: '社内発表会の担当決め', tools: 'JavaScript', where: 'Eyes,JAPAN。繁忙期と前回の時期から、自動で決める' },
];

// used: made something with it, and where. tried: used it for a short time or for one part.
export const skills = [
  {
    title: 'フロントエンド',
    english: 'Frontend',
    used: [
      ['React', 'Quick Info Glossary、ジーニー、このサイト'],
      ['Next.js', '研究室サイト、QuickProfMail、個人ブログ'],
      ['TypeScript', '研究室サイト、QuickProfMail、個人ブログ'],
      ['JavaScript', 'Eyes,JAPANの社内システム、Quick Info Glossary'],
      ['Tailwind CSS', '研究室サイト、QuickProfMail、個人ブログ'],
      ['HTML / CSS', 'Eyes,JAPANで制作した温泉のサイト'],
    ],
    tried: ['MUI', 'Three.js'],
  },
  {
    title: 'バックエンド・インフラ',
    english: 'Backend & infrastructure',
    used: [
      ['Firebase', 'Quick Info Glossary、QuickProfMail'],
      ['Cloudflare Workers', 'このサイトの配信、個人ブログの閲覧数API'],
      ['SQL（D1）', '個人ブログの閲覧数の保存'],
      ['Git / GitHub Actions', '研究のコード管理、個人ブログの自動チェック'],
    ],
    tried: ['Go'],
  },
  {
    title: 'AI・機械学習',
    english: 'AI & machine learning',
    used: [
      ['Python', '見回りロボットの研究'],
      ['物体検出（YOLO）', 'ファインチューニングとモデルの比較。修士の研究'],
      ['データセット設計', '重複の除去、学習用と評価用の分割、データ拡張。修士の研究'],
      ['モデルの評価', 'Precision・Recall・mAPでの検証。修士の研究'],
      ['OpenCV', '支柱と電線を見つける画像処理。見回りロボットの研究'],
      ['ONNX Runtime', 'Raspberry Pi上での推論。見回りロボットの研究'],
      ['ローカルLLM', '楽天銀行のインターン'],
      ['Dify', '楽天銀行のインターン'],
      ['Gemini API', 'QuickProfMailのメール生成'],
    ],
    tried: ['Depth Anything V2', 'エッジAIの組み込み'],
  },
  {
    title: 'ロボティクス・組み込み',
    english: 'Robotics & embedded',
    used: [
      ['ROS 2', '見回りロボットの研究'],
      ['Raspberry Pi', '見回りロボットの研究'],
      ['RTK-GNSS', '柵に沿った自動走行。見回りロボットの研究'],
      ['深度カメラ', 'RealSenseで電線の間隔を計測。修士の研究'],
      ['シミュレーション', '実機の前に、PC上で走行を確認。修士の研究'],
      ['PLC（ラダー）', 'アビリカのインターン'],
    ],
  },
  {
    title: 'デザイン・教育',
    english: 'Design & teaching',
    used: [
      ['UI/UX改善', 'リクルートのインターン'],
      ['Studio', 'Artriumで15人以上のLP、英会話塾のサイト'],
      ['教材制作', '教育実習、Udemyの46講座（Web開発中心）'],
    ],
  },
];
