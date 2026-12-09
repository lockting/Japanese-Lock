/**
 * KAGI (鍵) — Japanese Grammar & Sentence Structuring Curriculum
 * Tailored for N5 -> N4 -> N3 learners:
 * 1. Sentence Builder (SOV word order, particles, N4-N3 grammar patterns)
 * 2. Particle & Grammar Fill-in-the-Blank Drills
 * 3. Core Japanese Sentence Blueprint Reference
 */

export const SENTENCE_BUILDERS = [
  {
    id: 'sb_01',
    level: 'N5',
    grammarPoint: 'Time · Place で · Object を · Verb',
    en: 'Every day, I study Japanese at the library.',
    chunks: ['毎日、', '図書館で', '日本語を', '勉強します。'],
    kanaSentence: 'まいにち、としょかんで、にほんごを、べんきょうします。',
    structure: '毎日 (Time) → 図書館で (Place of action) → 日本語を (Object) → 勉強します (Verb)',
    explanation: 'Japanese follows Subject–Object–Verb (SOV) order. The verb always goes at the very end, and で marks where an action takes place.'
  },
  {
    id: 'sb_02',
    level: 'N5',
    grammarPoint: 'Person と · Destination へ · Verb',
    en: 'Tomorrow I am going to Kyoto with my friend.',
    chunks: ['明日、', '友達と', '京都へ', '行きます。'],
    kanaSentence: 'あした、ともだちと、きょうとへ、いきます。',
    structure: '明日 (Time) → 友達と (With whom) → 京都へ (Direction) → 行きます (Verb)',
    explanation: 'と after a person means "with", and へ (pronounced "e") or に marks the destination of movement verbs like 行く.'
  },
  {
    id: 'sb_03',
    level: 'N5',
    grammarPoint: '〜たい (Want to do)',
    en: 'I want to read a Japanese book.',
    chunks: ['日本の', '本を', '読みたい', 'です。'],
    kanaSentence: 'にほんの、ほんを、よみたいです。',
    structure: '日本の (Japan\'s) → 本を (Book [object]) → 読みたい (want to read) → です (polite)',
    explanation: 'Attach たい to the verb stem (読みます → 読みたい) to express "want to do".'
  },
  {
    id: 'sb_04',
    level: 'N4',
    grammarPoint: '〜ている (Daily habit / ongoing action)',
    en: 'I practice Japanese little by little every day.',
    chunks: ['毎日', '少しずつ', '日本語を', '練習しています。'],
    kanaSentence: 'まいにち、すこしずつ、にほんごを、れんしゅうしています。',
    structure: '毎日 (Every day) → 少しずつ (Little by little) → 日本語を (Object) → 練習しています (Ongoing habit)',
    explanation: '〜ています expresses both an action happening right now and a repeated habit you currently maintain.'
  },
  {
    id: 'sb_05',
    level: 'N4',
    grammarPoint: '〜てみる (Try doing)',
    en: 'I will try speaking in Japanese.',
    chunks: ['日本語で', '話して', 'みます。'],
    kanaSentence: 'にほんごで、はなしてみます。',
    structure: '日本語で (In Japanese [language/tool]) → 話して (Te-form) → みます (try doing)',
    explanation: 'で marks the language or tool used, and Verb(て) + みる means "try doing something to see how it goes".'
  },
  {
    id: 'sb_06',
    level: 'N4',
    grammarPoint: '〜ほうがいい (Should / It\'s better to)',
    en: 'You should go to bed early.',
    chunks: ['早く', '寝た', 'ほうが', 'いいですよ。'],
    kanaSentence: 'はやく、ねたほうが、いいですよ。',
    structure: '早く (Early) → 寝た (Past た-form) → ほうがいい (better to) → です よ (polite emphasis)',
    explanation: 'For positive advice ("should do"), Japanese uses the past tense (た-form) before ほうがいい.'
  },
  {
    id: 'sb_07',
    level: 'N4',
    grammarPoint: '〜ようになる (Become able to)',
    en: 'I have become able to read kanji.',
    chunks: ['漢字が', '読める', 'ように', 'なりました。'],
    kanaSentence: 'かんじが、よめるように、なりました。',
    structure: '漢字が (Kanji [subject of potential]) → 読める (can read) → ようになりました (became able to)',
    explanation: 'Potential verbs like 読める (can read) take が instead of を, and ようになる shows a gradual change in ability.'
  },
  {
    id: 'sb_08',
    level: 'N4',
    grammarPoint: '〜てしまう (Accidentally / completely)',
    en: 'I accidentally forgot my umbrella.',
    chunks: ['傘を', '忘れて', 'しまい', 'ました。'],
    kanaSentence: 'かさを、わすれてしまいました。',
    structure: '傘を (Umbrella) → 忘れて (Forget [te-form]) → しまいました (unfortunately did)',
    explanation: '〜てしまう adds a feeling of regret/accident ("oops, I ended up...") or total completion.'
  },
  {
    id: 'sb_09',
    level: 'N4',
    grammarPoint: '〜ことが好き (Like doing ~)',
    en: 'I like listening to music.',
    chunks: ['音楽を', '聞く', 'ことが', '好きです。'],
    kanaSentence: 'おんがくを、きくことが、すきです。',
    structure: '音楽を聞く (Listen to music) → こと (turns verb into noun) → が好きです (like)',
    explanation: 'Add こと after a dictionary-form verb to turn an action into a noun ("the act of listening to music").'
  },
  {
    id: 'sb_10',
    level: 'N3',
    grammarPoint: '〜おかげで (Thanks to ~)',
    en: 'Thanks to practicing every day, I became able to speak.',
    chunks: ['毎日', '練習した', 'おかげで、', '話せるようになった。'],
    kanaSentence: 'まいにち、れんしゅうしたおかげで、はなせるようになった。',
    structure: '毎日練習した (Practiced daily) → おかげで (thanks to) → 話せるようになった (became able to speak)',
    explanation: 'Use おかげで for positive causes ("thanks to"), and せいで when blaming a negative outcome.'
  },
  {
    id: 'sb_11',
    level: 'N3',
    grammarPoint: '〜ておく (Do in advance)',
    en: 'I will book the hotel in advance before the trip.',
    chunks: ['旅行の', '前に', 'ホテルを', '予約しておきます。'],
    kanaSentence: 'りょこうのまえに、ほてるを、よやくしておきます。',
    structure: '旅行の前に (Before the trip) → ホテルを (Hotel) → 予約しておきます (book in advance)',
    explanation: 'Verb(て) + おく means preparing something ahead of time so it is ready when needed.'
  },
  {
    id: 'sb_12',
    level: 'N3',
    grammarPoint: 'せっかく〜んだから (Since we came all this way)',
    en: 'Since we came all this way, let\'s eat before we go!',
    chunks: ['せっかく', '来たんだから、', '食べて', 'いこうよ。'],
    kanaSentence: 'せっかく、きたんだから、たべていこうよ。',
    structure: 'せっかく (Rare chance) → 来たんだから (since we came) → 食べていこうよ (let\'s eat and go)',
    explanation: 'せっかく pairs naturally with んだから ("since...") to emphasize not wasting a special opportunity.'
  },
  {
    id: 'sb_13',
    level: 'N3',
    grammarPoint: '〜わけではない (It doesn\'t mean that)',
    en: 'It\'s not that I dislike it, I\'m just full.',
    chunks: ['嫌いな', 'わけでは', 'ないけど、', 'お腹がいっぱいです。'],
    kanaSentence: 'きらいなわけではないけど、おなかがいっぱいです。',
    structure: '嫌いな (Dislike) → わけではない (not necessarily) → けど (but) → お腹がいっぱい (full)',
    explanation: 'わけではない softens a statement so you avoid sounding blunt — very natural in Japanese conversation.'
  },
  {
    id: 'sb_14',
    level: 'N3',
    grammarPoint: '〜と比べて (Compared to ~)',
    en: 'Compared to last year, you got much better.',
    chunks: ['去年と', '比べると、', 'ずっと', '上手になった。'],
    kanaSentence: 'きょねんと、くらべると、ずっと、じょうずになった。',
    structure: '去年と比べると (Compared to last year) → ずっと (much/far) → 上手になった (became skilled)',
    explanation: 'A と比べると (or A と比べて) means "compared to A", and ずっと intensifies the difference ("much more").'
  },
  {
    id: 'sb_15',
    level: 'N4',
    grammarPoint: 'Class Note · AはBより〜 (Comparison)',
    en: 'Japan is busier than Malaysia.',
    chunks: ['日本は', 'マレーシアより', '忙しい', 'です。'],
    kanaSentence: 'にほんは、まれーしあより、いそがしいです。',
    structure: '日本は (Japan [topic]) → マレーシアより (than Malaysia) → 忙しいです (is busy)',
    explanation: 'A は B より [Adjective] means "A is more [Adjective] than B".'
  },
  {
    id: 'sb_16',
    level: 'N4',
    grammarPoint: 'Class Note · 〜から (Because)',
    en: 'Because I didn\'t have an umbrella, I went home early.',
    chunks: ['傘が', 'ありませんでしたから、', '早く', '帰りました。'],
    kanaSentence: 'かさがありませんでしたから、はやくかえりました。',
    structure: '傘がありませんでした (Didn\'t have an umbrella) → から (because) → 早く帰りました (went home early)',
    explanation: '[Reason] から、[Result] connects a reason to its outcome cleanly.'
  },
  {
    id: 'sb_17',
    level: 'N4',
    grammarPoint: 'Class Note · 〜に行きます (Go to do)',
    en: 'I\'m going to a cafe to drink coffee.',
    chunks: ['カフェに', 'コーヒーを', '飲みに', '行きます。'],
    kanaSentence: 'かふぇに、こーひーを、のみにいきます。',
    structure: 'カフェに (To the cafe) → コーヒーを (coffee) → 飲みに (in order to drink) → 行きます (go)',
    explanation: 'Place に + Verb(stem) に 行きます expresses going somewhere for a specific purpose.'
  },
  {
    id: 'sb_18',
    level: 'N4',
    grammarPoint: 'Class Note · 〜たら (If ~)',
    en: 'If I had money, I\'d like to buy a car.',
    chunks: ['お金が', 'あったら、', '車を', '買いたいです。'],
    kanaSentence: 'おかねがあったら、くるまをかいたいです。',
    structure: 'お金があったら (If there were money) → 車を (a car) → 買いたいです (want to buy)',
    explanation: 'Past plain form + ら (ある → あったら) creates a natural "if / when" conditional.'
  },
  {
    id: 'sb_19',
    level: 'N4',
    grammarPoint: 'Class Note · から〜まで (From ~ to ~)',
    en: 'It takes about 2 hours from Hanoi to the factory.',
    chunks: ['ハノイから', '工場まで', '2時間ぐらい', 'かかります。'],
    kanaSentence: 'はのいから、こうじょうまで、にじかんぐらいかかります。',
    structure: 'ハノイから (From Hanoi) → 工場まで (to the factory) → 2時間ぐらい (about 2 hours) → かかります (takes)',
    explanation: 'かかります is used for both time and money required to do something.'
  },
  {
    id: 'sb_20',
    level: 'N4',
    grammarPoint: 'Class Note · 〜がありますから (Because I have ~)',
    en: 'I have a JLPT exam, so I will go alone.',
    chunks: ['JLPT試験が', 'ありますから、', 'ひとりで', '行きます。'],
    kanaSentence: 'じぇーえるぴーてぃーしけんがありますから、ひとりでいきます。',
    structure: 'JLPT試験がありますから (Because I have a JLPT exam) → ひとりで (alone) → 行きます (will go)',
    explanation: 'ひとりで means "alone / by oneself" (for people counts, で marks the number of people doing something together, like 10人で).'
  },
  {
    id: 'sb_21',
    level: 'N4',
    grammarPoint: 'Class Note · い-Adj かったら (If ~)',
    en: 'If I am sleepy, I drink coffee.',
    chunks: ['眠かったら、', 'コーヒーを', '飲みます。'],
    kanaSentence: 'ねむかったら、こーひーをのみます。',
    structure: '眠かったら (If sleepy) → コーヒーを (coffee) → 飲みます (drink)',
    explanation: 'For い-adjectives, drop い and add かったら (眠い → 眠かったら) to say "if [adjective]".'
  },
  {
    id: 'sb_22',
    level: 'N4',
    grammarPoint: 'Class Note · な-Adj だったら (If ~)',
    en: 'If you\'re free, want to grab a beer?',
    chunks: ['暇だったら、', 'ビールを', '飲みませんか。'],
    kanaSentence: 'ひまだったら、びーるをのみませんか。',
    structure: '暇だったら (If free) → ビールを (beer) → 飲みませんか (won\'t you drink / want to grab?)',
    explanation: 'For な-adjectives and nouns, attach だったら (暇 → 暇だったら). 〜ませんか is a polite invitation.'
  },
  {
    id: 'sb_23',
    level: 'N4',
    grammarPoint: 'Class Note · い-Adj くなかったら (If not ~)',
    en: 'If it\'s not tasty, I won\'t eat it.',
    chunks: ['おいしくなかったら、', '食べません。'],
    kanaSentence: 'おいしくなかったら、たべません。',
    structure: 'おいしくなかったら (If not tasty) → 食べません (won\'t eat)',
    explanation: 'Negative past for い-adjectives: drop い and add くなかったら (おいしい → おいしくなかったら).'
  },
  {
    id: 'sb_24',
    level: 'N4',
    grammarPoint: 'Class Note · AはBより〜 (Comparison)',
    en: 'Japan is tougher than Malaysia.',
    chunks: ['日本は', 'マレーシアより', '大変', 'です。'],
    kanaSentence: 'にほんは、まれーしあより、たいへんです。',
    structure: '日本は (Japan) → マレーシアより (than Malaysia) → 大変です (is tough/hard)',
    explanation: 'A は B より [Adjective] compares two things: "A is more [Adjective] than B".'
  },
  {
    id: 'sb_25',
    level: 'N4',
    grammarPoint: 'Class Note · N に興味があります (Interested in ~)',
    en: 'I am interested in semiconductors.',
    chunks: ['私は', '半導体に', '興味が', 'あります。'],
    kanaSentence: 'わたしは、はんどうたいに、きょうみがあります。',
    structure: '私は (I) → 半導体に (in semiconductors) → 興味があります (have interest)',
    explanation: 'Use [Noun] に興味があります to say you are interested in something — always with particle に.'
  },
  {
    id: 'sb_26',
    level: 'N4',
    grammarPoint: 'Class Note · について + なければなりません',
    en: 'I have to know more about wafers.',
    chunks: ['もっと', 'ウェイファーについて', '知らなければ', 'なりません。'],
    kanaSentence: 'もっと、うぇいふぁーについて、しらなければなりません。',
    structure: 'もっと (more) → ウェイファーについて (about wafers) → 知らなければなりません (have to know)',
    explanation: '[Noun] について means "about [Noun]", and Verb(ない-stem) + ければなりません means "must / have to".'
  },
  {
    id: 'sb_27',
    level: 'N4',
    grammarPoint: 'Class Note · やること + すぎます',
    en: 'There are too many things to do.',
    chunks: ['やる', 'ことが', '多すぎます。'],
    kanaSentence: 'やることが、おおすぎます。',
    structure: 'やること (things to do) → が (subject) → 多すぎます (are too many)',
    explanation: 'こと nominalizes やる ("things to do"), and い-adjective stem + すぎます means "too ~" (多い → 多すぎます).'
  },
  {
    id: 'sb_28',
    level: 'N4',
    grammarPoint: 'Class Note · 〜なくてもいいです (Don\'t have to)',
    en: 'You don\'t have to study today.',
    chunks: ['今日は', '勉強', 'しなくても', 'いいです。'],
    kanaSentence: 'きょうは、べんきょうしなくてもいいです。',
    structure: '今日は (Today) → 勉強しなくても (even without studying) → いいです (is fine / don\'t have to)',
    explanation: 'Verb(ない-stem) + くてもいいです means "you don\'t have to ~" (勉強しない → 勉強しなくてもいいです).'
  },
  {
    id: 'sb_29',
    level: 'N4',
    grammarPoint: 'Class Note · AはBと同じくらい (About the same as)',
    en: 'Japanese is about as difficult as semiconductors.',
    chunks: ['日本語は', 'セミコンと', '同じくらい', '難しいです。'],
    kanaSentence: 'にほんごは、せみこんと、おなじくらい、むずかしいです。',
    structure: '日本語は (Japanese) → セミコンと同じくらい (about the same as semiconductors) → 難しいです (is difficult)',
    explanation: 'A は B と同じくらい [Adjective] compares two things as roughly equal: "A is about as [Adjective] as B".'
  }
];

export const GRAMMAR_DRILLS = [
  {
    id: 'gd_01',
    level: 'N5',
    grammarPoint: 'Particle で (Location of action)',
    before: 'カフェ',
    after: 'コーヒーを飲みます。',
    answer: 'で',
    options: ['で', 'に', 'を', 'へ'],
    en: 'I drink coffee at the cafe.',
    kanaSentence: 'かふぇで、こーひーを、のみます。',
    explanation: 'Use で for the location where an action happens (drinking, studying, eating). Use に for existence (いる/ある) or destination.'
  },
  {
    id: 'gd_02',
    level: 'N5',
    grammarPoint: 'Particle に (Time point)',
    before: '毎日七時',
    after: '起きます。',
    answer: 'に',
    options: ['に', 'で', 'を', 'は'],
    en: 'I wake up at 7 o\'clock every day.',
    kanaSentence: 'まいにち、しちじに、おきます。',
    explanation: 'Specific clock times, days of the week, and dates take に. Relative words like 今日 (today) or 毎日 (every day) do NOT take に.'
  },
  {
    id: 'gd_03',
    level: 'N5',
    grammarPoint: 'Particle を (Direct object)',
    before: '新しい本',
    after: '買いました。',
    answer: 'を',
    options: ['を', 'が', 'に', 'で'],
    en: 'I bought a new book.',
    kanaSentence: 'あたらしいほんを、かいました。',
    explanation: 'を (pronounced "o") marks the direct object receiving the action of a transitive verb like 買う (to buy).'
  },
  {
    id: 'gd_04',
    level: 'N4',
    grammarPoint: 'Particle が (Potential verb)',
    before: '少しずつ漢字',
    after: '読めるようになりました。',
    answer: 'が',
    options: ['が', 'を', 'で', 'へ'],
    en: 'Little by little, I became able to read kanji.',
    kanaSentence: 'すこしずつ、かんじが、よめるようになりました。',
    explanation: 'With potential verbs (読める = can read, 話せる = can speak), the object normally takes が instead of を.'
  },
  {
    id: 'gd_05',
    level: 'N4',
    grammarPoint: '〜てみる (Try doing)',
    before: 'おいしいかどうか、食べて',
    after: '。',
    answer: 'みます',
    options: ['みます', 'います', 'おきます', 'しまいます'],
    en: 'I\'ll try eating it to see if it\'s delicious.',
    kanaSentence: 'おいしいかどうか、たべてみます。',
    explanation: 'Verb(て) + みます means "try doing something and see how it is".'
  },
  {
    id: 'gd_06',
    level: 'N4',
    grammarPoint: '〜ほうがいい (Giving advice)',
    before: '雨だから、傘を持って行った',
    after: '。',
    answer: 'ほうがいいよ',
    options: ['ほうがいいよ', 'ようになるよ', 'おかげだよ', 'わけではないよ'],
    en: 'Because it\'s raining, you should take an umbrella.',
    kanaSentence: 'あめだから、かさをもっていったほうがいいよ。',
    explanation: 'Verb(た-form) + ほうがいい gives practical advice ("it\'s better to / you should").'
  },
  {
    id: 'gd_07',
    level: 'N4',
    grammarPoint: '〜てしまう (Accident / regret)',
    before: '電車に財布を忘れて',
    after: '。',
    answer: 'しまいました',
    options: ['しまいました', 'おきました', 'みました', 'きました'],
    en: 'I accidentally left my wallet on the train.',
    kanaSentence: 'でんしゃに、さいふを、わすれてしまいました。',
    explanation: '〜てしまいました expresses an unintended mistake or regretful outcome.'
  },
  {
    id: 'gd_08',
    level: 'N4',
    grammarPoint: 'Particle に with 慣れる',
    before: '日本の生活',
    after: 'もう慣れましたか。',
    answer: 'に',
    options: ['に', 'を', 'で', 'と'],
    en: 'Have you gotten used to life in Japan yet?',
    kanaSentence: 'にほんのせいかつに、もうなれましたか。',
    explanation: '慣れる (to get used to) always pairs with に for the thing you are getting accustomed to.'
  },
  {
    id: 'gd_09',
    level: 'N3',
    grammarPoint: 'おかげで vs せいで',
    before: '先生のアドバイス',
    after: '、試験に合格しました！',
    answer: 'のおかげで',
    options: ['のおかげで', 'のせいで', 'のくせに', 'のわりに'],
    en: 'Thanks to my teacher\'s advice, I passed the exam!',
    kanaSentence: 'せんせいのあどばいすのおかげで、しけんにごうかくしました。',
    explanation: 'Use 〜のおかげで for a positive result ("thanks to"). Use 〜のせいで when blaming a bad result.'
  },
  {
    id: 'gd_10',
    level: 'N3',
    grammarPoint: '〜ておく (Prepare in advance)',
    before: '会議の前に、資料を確認して',
    after: '。',
    answer: 'おきます',
    options: ['おきます', 'しまいます', 'みます', 'いきます'],
    en: 'I will check the documents in advance before the meeting.',
    kanaSentence: 'かいぎのまえに、しりょうをかくにんしておきます。',
    explanation: 'Verb(て) + おく indicates doing something ahead of time in preparation.'
  },
  {
    id: 'gd_11',
    level: 'N3',
    grammarPoint: '〜わけではない (Soft negation)',
    before: '毎日忙しいですが、休めない',
    after: '。',
    answer: 'わけではないです',
    options: ['わけではないです', 'おかげです', 'ほうがいいです', 'てしまいます'],
    en: 'I\'m busy every day, but it doesn\'t mean I can\'t take a break.',
    kanaSentence: 'まいにちいそがしいですが、やすめないわけではないです。',
    explanation: '〜わけではない means "it doesn\'t necessarily mean that ~" — great for nuanced, polite clarification.'
  },
  {
    id: 'gd_12',
    level: 'N3',
    grammarPoint: 'Particle に with 気づく',
    before: '大切な間違い',
    after: 'すぐ気づいた。',
    answer: 'に',
    options: ['に', 'を', 'で', 'へ'],
    en: 'I noticed the important mistake right away.',
    kanaSentence: 'たいせつなまちがいに、すぐきづいた。',
    explanation: '気づく (to notice/realize) takes the particle に for whatever catches your attention.'
  },
  {
    id: 'gd_13',
    level: 'N4',
    grammarPoint: 'Class Note · 〜たばかり (Just did)',
    before: '今、起きた',
    after: 'です。',
    answer: 'ばかり',
    options: ['ばかり', 'すぎ', 'みたい', 'ながら'],
    en: 'I just woke up right now.',
    kanaSentence: 'いま、おきたばかりです。',
    explanation: 'Verb(た-form) + ばかり means you just finished doing something.'
  },
  {
    id: 'gd_14',
    level: 'N4',
    grammarPoint: 'Class Note · 〜なければなりません (Have to)',
    before: '今日は仕事し',
    after: '。',
    answer: 'なければなりません',
    options: ['なければなりません', 'たことがありません', 'たばかりです', 'すぎます'],
    en: 'I have to work today.',
    kanaSentence: 'きょうは、しごとしなければなりません。',
    explanation: 'Verb(ない-stem) + なければなりません expresses obligation ("must / have to").'
  },
  {
    id: 'gd_15',
    level: 'N4',
    grammarPoint: 'Class Note · 〜によって (Depends on)',
    before: '地域',
    after: '料理の味が違います。',
    answer: 'によって',
    options: ['によって', 'にとって', 'について', 'より'],
    en: 'The flavor of the food differs depending on the region.',
    kanaSentence: 'ちいきによって、りょうりのあじがちがいます。',
    explanation: 'N によって means "depending on N" (at the end of a sentence, use N によります).'
  },
  {
    id: 'gd_16',
    level: 'N4',
    grammarPoint: 'Class Note · 〜たことがあります (Have experienced)',
    before: 'まだ名古屋へ行った',
    after: '。',
    answer: 'ことがありません',
    options: ['ことがありません', 'ばかりです', 'と思います', 'すぎます'],
    en: 'I haven\'t been to Nagoya yet.',
    kanaSentence: 'まだ、なごやへいったことがありません。',
    explanation: 'Verb(た-form) + ことがあります / ことがありません talks about past life experiences ("have / have never done").'
  },
  {
    id: 'gd_17',
    level: 'N4',
    grammarPoint: 'Class Note · 〜に似ています (Similar to)',
    before: 'この味は日本のラーメン',
    after: '。',
    answer: 'に似ています',
    options: ['に似ています', 'と違います', 'によります', 'を調べます'],
    en: 'This flavor is similar to Japanese ramen.',
    kanaSentence: 'このあじは、にほんのらーめんににています。',
    explanation: 'N に似ています means "resembles / is similar to N" (always takes particle に).'
  },
  {
    id: 'gd_18',
    level: 'N4',
    grammarPoint: 'Class Note · い-Adj かったら (If ~)',
    before: '頭が',
    after: '、少し休んでください。',
    answer: '痛かったら',
    options: ['痛かったら', '痛いたら', '痛だったら', '痛くたら'],
    en: 'If you have a headache, please rest a little.',
    kanaSentence: 'あたまがいたかったら、すこしやすんでください。',
    explanation: 'For い-adjectives, form the past tense (痛い → 痛かった) and add ら → 痛かったら.'
  },
  {
    id: 'gd_19',
    level: 'N4',
    grammarPoint: 'Class Note · な-Adj だったら (If ~)',
    before: '',
    after: '、ビールを飲みませんか。',
    answer: '暇だったら',
    options: ['暇だったら', '暇かったら', '暇なたら', '暇くたら'],
    en: 'If you\'re free, want to grab a beer?',
    kanaSentence: 'ひまだったら、びーるをのみませんか。',
    explanation: 'For な-adjectives and nouns, use だった + ら → 暇だったら (negative: 暇じゃなかったら).'
  },
  {
    id: 'gd_20',
    level: 'N4',
    grammarPoint: 'Class Note · N に興味があります (Interested in ~)',
    before: '半導体',
    after: '興味があります。',
    answer: 'に',
    options: ['に', 'を', 'で', 'へ'],
    en: 'I am interested in semiconductors.',
    kanaSentence: 'はんどうたいにきょうみがあります。',
    explanation: '興味があります ("to be interested in") always takes particle に before it: [Noun] に興味があります.'
  },
  {
    id: 'gd_21',
    level: 'N4',
    grammarPoint: 'Class Note · Verb(Dict) + だけ (Just ~)',
    before: 'お金を払って',
    after: 'です。',
    answer: 'するだけ',
    options: ['するだけ', 'してだけ', 'しただけ', 'しないだけ'],
    en: 'You just pay money and do it.',
    kanaSentence: 'おかねをはらってするだけです。',
    explanation: 'Attach だけ directly to the verb dictionary form to mean "just [verb]" (食べるだけ, 飲むだけ, 勉強するだけ).'
  },
  {
    id: 'gd_22',
    level: 'N4',
    grammarPoint: 'Class Note · 〜なくてもいいです (Don\'t have to)',
    before: '明日は休みですから、勉強',
    after: '。',
    answer: 'しなくてもいいです',
    options: ['しなくてもいいです', 'しなければなりません', 'してもいいです', 'しないでください'],
    en: 'Tomorrow is a day off, so you don\'t have to study.',
    kanaSentence: 'あしたはやすみですから、べんきょうしなくてもいいです。',
    explanation: 'Verb(ない-stem) + くてもいいです means "don\'t have to ~" (勉強しない → 勉強しなくてもいいです).'
  },
  {
    id: 'gd_23',
    level: 'N4',
    grammarPoint: 'Class Note · い-Adj + すぎます (Too ~)',
    before: 'やることが',
    after: '。',
    answer: '多すぎます',
    options: ['多すぎます', '多いすぎます', '多くすぎます', '多かったすぎます'],
    en: 'There are too many things to do.',
    kanaSentence: 'やることがおおすぎます。',
    explanation: 'For い-adjectives, drop い and attach すぎます (多い → 多すぎます, 辛い → 辛すぎます, 甘い → 甘すぎます).'
  },
  {
    id: 'gd_24',
    level: 'N4',
    grammarPoint: 'Class Note · AはBと同じくらい (About as ~ as)',
    before: '日本語はセミコン',
    after: '難しいです。',
    answer: 'と同じくらい',
    options: ['と同じくらい', 'より同じ', 'に同じくらい', 'と同じより'],
    en: 'Japanese is about as difficult as semiconductors.',
    kanaSentence: 'にほんごはせみこんとおなじくらいむずかしいです。',
    explanation: 'Use A は B と同じくらい [Adjective] to say A is about the same level as B.'
  }
];

export const GRAMMAR_BLUEPRINT = [
  {
    title: '1. The Golden Rule: Verb Always Goes Last (SOV)',
    formula: '[Topic は] + [Time] + [Place で/に] + [Object を] + [Verb]',
    example: '私は (I) · 毎日 (every day) · カフェで (at a cafe) · 日本語を (Japanese) · 勉強します (study).',
    tip: 'If you know the subject from context (like "I" or "you"), Japanese usually drops it completely!'
  },
  {
    title: '2. The 5 Core Particles That Hold Sentences Together',
    formula: 'は (topic) · が (subject) · を (object) · に (destination/time) · で (action place/tool)',
    example: '図書館で本を読みます (Read a book AT the library) vs 図書館に行きます (Go TO the library).',
    tip: 'Particles attach to the END of the word they describe — think of them like tags on each lego block.'
  },
  {
    title: '3. How N4–N3 Grammar Extends the Verb Ending',
    formula: 'Verb(て-form) + みる (try) / いる (ongoing) / おく (in advance) / しまう (by accident)',
    example: '話してみる (try speaking) · 確認しておく (check in advance) · 忘れてしまった (accidentally forgot).',
    tip: 'Once you master the て-form, you unlock dozens of natural everyday expressions just by swapping the ending!'
  }
];
