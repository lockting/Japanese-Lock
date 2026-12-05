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
