/**
 * KAGI (鍵) — Curated 5-Tier Adaptive Japanese Curriculum
 * Spans Hiragana/Katakana -> JLPT N5 -> N4 -> N3 natural expressions.
 */

import { TEACHER_CLASS_NOTES } from './class_notes.js';

export const TIER_META = {
  1: { name: 'Tier 1 · Kana & First Words', short: 'T1 · Foundations', jlpt: 'Starter' },
  2: { name: 'Tier 2 · Core N5 Vocabulary', short: 'T2 · N5 Core', jlpt: 'N5' },
  3: { name: 'Tier 3 · Everyday Kanji & Phrases', short: 'T3 · N5+ Kanji', jlpt: 'N5+' },
  4: { name: 'Tier 4 · Intermediate Kanji & Grammar', short: 'T4 · N4', jlpt: 'N4' },
  5: { name: 'Tier 5 · Natural Expressions & N3', short: 'T5 · N3', jlpt: 'N3' }
};

export const BUILTIN_CURRICULUM = [
  ...TEACHER_CLASS_NOTES,
  // =========================================================================
  // TIER 1: Kana Essentials & First Greetings
  // =========================================================================
  {
    id: 't1_01', tier: 1, category: 'kana',
    jp: 'あ', kana: 'あ', romaji: 'a',
    meaning: 'a (Hiragana)', acceptedMeanings: ['a', 'ah'],
    exampleJp: 'あさ (asa) — morning', exampleEn: 'As in "asa" (morning)',
    note: 'Pronounced like the "a" in "father". Looks like an apple with a cross on top.'
  },
  {
    id: 't1_02', tier: 1, category: 'kana',
    jp: 'い', kana: 'い', romaji: 'i',
    meaning: 'i (Hiragana)', acceptedMeanings: ['i', 'ee'],
    exampleJp: 'いぬ (inu) — dog', exampleEn: 'As in "inu" (dog)',
    note: 'Pronounced like "ee" in "feet". Think of two eels swimming side by side.'
  },
  {
    id: 't1_03', tier: 1, category: 'kana',
    jp: 'う', kana: 'う', romaji: 'u',
    meaning: 'u (Hiragana)', acceptedMeanings: ['u', 'oo'],
    exampleJp: 'うみ (umi) — sea', exampleEn: 'As in "umi" (sea)',
    note: 'Pronounced like "oo" in "food", with relaxed lips.'
  },
  {
    id: 't1_04', tier: 1, category: 'kana',
    jp: 'え', kana: 'え', romaji: 'e',
    meaning: 'e (Hiragana)', acceptedMeanings: ['e', 'eh'],
    exampleJp: 'えき (eki) — station', exampleEn: 'As in "eki" (train station)',
    note: 'Pronounced like "e" in "pet".'
  },
  {
    id: 't1_05', tier: 1, category: 'kana',
    jp: 'お', kana: 'お', romaji: 'o',
    meaning: 'o (Hiragana)', acceptedMeanings: ['o', 'oh'],
    exampleJp: 'おちゃ (ocha) — tea', exampleEn: 'As in "ocha" (green tea)',
    note: 'Pronounced like "o" in "more".'
  },
  {
    id: 't1_06', tier: 1, category: 'kana',
    jp: 'か', kana: 'か', romaji: 'ka',
    meaning: 'ka (Hiragana)', acceptedMeanings: ['ka'],
    exampleJp: 'かさ (kasa) — umbrella', exampleEn: 'As in "kasa" (umbrella)',
    note: 'Also used at the end of a sentence to make a question.'
  },
  {
    id: 't1_07', tier: 1, category: 'kana',
    jp: 'き', kana: 'き', romaji: 'ki',
    meaning: 'ki (Hiragana)', acceptedMeanings: ['ki', 'key'],
    exampleJp: 'き (ki) — tree', exampleEn: 'Looks like an antique key!',
    note: 'Looks like an old-fashioned key — easy to remember as "ki".'
  },
  {
    id: 't1_08', tier: 1, category: 'kana',
    jp: 'さ', kana: 'さ', romaji: 'sa',
    meaning: 'sa (Hiragana)', acceptedMeanings: ['sa'],
    exampleJp: 'さかな (sakana) — fish', exampleEn: 'As in "sakana" (fish)',
    note: 'Similar to き (ki), but with only one horizontal bar.'
  },
  {
    id: 't1_09', tier: 1, category: 'kana',
    jp: 'し', kana: 'し', romaji: 'shi',
    meaning: 'shi (Hiragana)', acceptedMeanings: ['shi', 'si'],
    exampleJp: 'しお (shio) — salt', exampleEn: 'As in "shio" (salt)',
    note: 'Pronounced "she". Looks like a fishing hook or long hair.'
  },
  {
    id: 't1_10', tier: 1, category: 'kana',
    jp: 'つ', kana: 'つ', romaji: 'tsu',
    meaning: 'tsu (Hiragana)', acceptedMeanings: ['tsu', 'tu'],
    exampleJp: 'つき (tsuki) — moon', exampleEn: 'As in "tsuki" (moon)',
    note: 'Looks like a curling tsunami wave!'
  },
  {
    id: 't1_11', tier: 1, category: 'kana',
    jp: 'の', kana: 'の', romaji: 'no',
    meaning: 'no (Hiragana)', acceptedMeanings: ['no'],
    exampleJp: 'わたしの本 — my book', exampleEn: 'Possessive particle "no"',
    note: 'Looks like a "No" traffic sign. Also the possessive particle (A の B = A\'s B).'
  },
  {
    id: 't1_12', tier: 1, category: 'kana',
    jp: 'ん', kana: 'ん', romaji: 'n',
    meaning: 'n (Hiragana)', acceptedMeanings: ['n'],
    exampleJp: 'にほん (nihon) — Japan', exampleEn: 'As in "nihon" (Japan)',
    note: 'Looks just like a lowercase cursive "n". The only standalone consonant in Japanese.'
  },
  {
    id: 't1_13', tier: 1, category: 'kana',
    jp: 'ア', kana: 'あ', romaji: 'a',
    meaning: 'a (Katakana)', acceptedMeanings: ['a', 'ah'],
    exampleJp: 'アイス (aisu) — ice cream', exampleEn: 'Used for foreign loanwords',
    note: 'Katakana "a" — sharp angles, like the letter A tilted on its side.'
  },
  {
    id: 't1_14', tier: 1, category: 'kana',
    jp: 'シ', kana: 'し', romaji: 'shi',
    meaning: 'shi (Katakana)', acceptedMeanings: ['shi', 'si'],
    exampleJp: 'シャツ (shatsu) — shirt', exampleEn: 'Strokes point upward like a smiley face',
    note: 'Compare with ツ (tsu): in シ (shi), the two small dashes are stacked vertically and the long stroke sweeps UP.'
  },
  {
    id: 't1_15', tier: 1, category: 'kana',
    jp: 'ツ', kana: 'つ', romaji: 'tsu',
    meaning: 'tsu (Katakana)', acceptedMeanings: ['tsu', 'tu'],
    exampleJp: 'ツアー (tsuaa) — tour', exampleEn: 'Strokes go downward',
    note: 'Compare with シ (shi): in ツ (tsu), the two small dashes sit side-by-side at the top and the long stroke goes DOWN.'
  },
  {
    id: 't1_16', tier: 1, category: 'phrase',
    jp: 'おはようございます', kana: 'おはようございます', romaji: 'ohayou gozaimasu',
    meaning: 'Good morning (polite)', acceptedMeanings: ['good morning', 'morning'],
    exampleJp: 'おはようございます、先生。', exampleEn: 'Good morning, teacher.',
    note: 'Use "おはよう" (ohayou) with friends and family; add "ございます" for polite settings.'
  },
  {
    id: 't1_17', tier: 1, category: 'phrase',
    jp: 'こんにちは', kana: 'こんにちは', romaji: 'konnichiwa',
    meaning: 'Hello / Good afternoon', acceptedMeanings: ['hello', 'good afternoon', 'hi'],
    exampleJp: 'こんにちは、お元気ですか。', exampleEn: 'Hello, how are you?',
    note: 'Written with the particle は (ha) at the end, pronounced "wa".'
  },
  {
    id: 't1_18', tier: 1, category: 'phrase',
    jp: 'ありがとうございます', kana: 'ありがとうございます', romaji: 'arigatou gozaimasu',
    meaning: 'Thank you very much', acceptedMeanings: ['thank you', 'thank you very much', 'thanks'],
    exampleJp: '手伝ってくれてありがとうございます。', exampleEn: 'Thank you very much for helping me.',
    note: 'Polite form of ありがとう (arigatou).'
  },
  {
    id: 't1_19', tier: 1, category: 'phrase',
    jp: 'すみません', kana: 'すみません', romaji: 'sumimasen',
    meaning: 'Excuse me / I\'m sorry', acceptedMeanings: ['excuse me', 'sorry', 'i am sorry', 'im sorry'],
    exampleJp: 'すみません、駅はどこですか。', exampleEn: 'Excuse me, where is the station?',
    note: 'One of the most useful words in Japan — works for getting attention, apologizing, and even polite thanks.'
  },
  {
    id: 't1_20', tier: 1, category: 'phrase',
    jp: 'お願いします', kana: 'おねがいします', romaji: 'onegaishimasu',
    meaning: 'Please (when requesting)', acceptedMeanings: ['please', 'i ask of you'],
    exampleJp: 'コーヒーを一つお願いします。', exampleEn: 'One coffee, please.',
    note: 'Used whenever ordering food, asking a favor, or starting a collaboration.'
  },

  // =========================================================================
  // TIER 2: Core JLPT N5 Vocabulary
  // =========================================================================
  {
    id: 't2_01', tier: 2, category: 'vocab',
    jp: '水', kana: 'みず', romaji: 'mizu',
    meaning: 'water', acceptedMeanings: ['water', 'cold water'],
    exampleJp: '水をください。', exampleEn: 'Please give me water.',
    note: 'Add お (o) to make it polite: お水 (omizu).'
  },
  {
    id: 't2_02', tier: 2, category: 'vocab',
    jp: '食べる', kana: 'たべる', romaji: 'taberu',
    meaning: 'to eat', acceptedMeanings: ['to eat', 'eat'],
    exampleJp: '朝ごはんを食べます。', exampleEn: 'I eat breakfast.',
    note: 'Ichidan (ru-verb): polite form is 食べます (tabemasu).'
  },
  {
    id: 't2_03', tier: 2, category: 'vocab',
    jp: '飲む', kana: 'のむ', romaji: 'nomu',
    meaning: 'to drink', acceptedMeanings: ['to drink', 'drink'],
    exampleJp: '毎日お茶を飲みます。', exampleEn: 'I drink tea every day.',
    note: 'Godan (u-verb): polite form is 飲みます (nomimasu).'
  },
  {
    id: 't2_04', tier: 2, category: 'vocab',
    jp: '行く', kana: 'いく', romaji: 'iku',
    meaning: 'to go', acceptedMeanings: ['to go', 'go'],
    exampleJp: '明日、東京へ行きます。', exampleEn: 'Tomorrow I am going to Tokyo.',
    note: 'Te-form is irregular: 行って (itte).'
  },
  {
    id: 't2_05', tier: 2, category: 'vocab',
    jp: '見る', kana: 'みる', romaji: 'miru',
    meaning: 'to see / to watch', acceptedMeanings: ['to see', 'see', 'to watch', 'watch', 'look'],
    exampleJp: '映画を見ました。', exampleEn: 'I watched a movie.',
    note: 'Ichidan verb: polite form is 見ます (mimasu).'
  },
  {
    id: 't2_06', tier: 2, category: 'vocab',
    jp: '聞く', kana: 'きく', romaji: 'kiku',
    meaning: 'to listen / to ask', acceptedMeanings: ['to listen', 'listen', 'to ask', 'ask', 'hear', 'to hear'],
    exampleJp: '音楽を聞いています。', exampleEn: 'I am listening to music.',
    note: 'Context tells you whether it means "listen/hear" or "ask".'
  },
  {
    id: 't2_07', tier: 2, category: 'vocab',
    jp: '読む', kana: 'よむ', romaji: 'yomu',
    meaning: 'to read', acceptedMeanings: ['to read', 'read'],
    exampleJp: '日本の本を読みたいです。', exampleEn: 'I want to read a Japanese book.',
    note: 'Polite form: 読みます (yomimasu).'
  },
  {
    id: 't2_08', tier: 2, category: 'vocab',
    jp: '書く', kana: 'かく', romaji: 'kaku',
    meaning: 'to write', acceptedMeanings: ['to write', 'write'],
    exampleJp: 'ここに名前を書いてください。', exampleEn: 'Please write your name here.',
    note: 'Polite form: 書きます (kakimasu).'
  },
  {
    id: 't2_09', tier: 2, category: 'vocab',
    jp: '大きい', kana: 'おおきい', romaji: 'ookii',
    meaning: 'big / large', acceptedMeanings: ['big', 'large', 'huge'],
    exampleJp: 'これは大きい犬ですね。', exampleEn: 'This is a big dog, isn\'t it?',
    note: 'I-adjective. Opposite is 小さい (chiisai — small).'
  },
  {
    id: 't2_10', tier: 2, category: 'vocab',
    jp: '小さい', kana: 'ちいさい', romaji: 'chiisai',
    meaning: 'small / little', acceptedMeanings: ['small', 'little', 'tiny'],
    exampleJp: '小さいカフェを見つけました。', exampleEn: 'I found a small cafe.',
    note: 'I-adjective. Opposite is 大きい (ookii — big).'
  },
  {
    id: 't2_11', tier: 2, category: 'vocab',
    jp: '新しい', kana: 'あたらしい', romaji: 'atarashii',
    meaning: 'new', acceptedMeanings: ['new', 'fresh'],
    exampleJp: '新しい言葉をおぼえました。', exampleEn: 'I memorized a new word.',
    note: 'Opposite is 古い (furui — old, for things).'
  },
  {
    id: 't2_12', tier: 2, category: 'vocab',
    jp: 'おいしい', kana: 'おいしい', romaji: 'oishii',
    meaning: 'delicious / tasty', acceptedMeanings: ['delicious', 'tasty', 'yummy', 'good tasting'],
    exampleJp: 'このラーメンはとてもおいしいです！', exampleEn: 'This ramen is very delicious!',
    note: 'Almost always written in Hiragana.'
  },
  {
    id: 't2_13', tier: 2, category: 'vocab',
    jp: '今日', kana: 'きょう', romaji: 'kyou',
    meaning: 'today', acceptedMeanings: ['today'],
    exampleJp: '今日はいい天気ですね。', exampleEn: 'The weather is nice today.',
    note: 'Special reading (jukujikun): 今 (now) + 日 (day) = きょう.'
  },
  {
    id: 't2_14', tier: 2, category: 'vocab',
    jp: '明日', kana: 'あした', romaji: 'ashita',
    meaning: 'tomorrow', acceptedMeanings: ['tomorrow'],
    exampleJp: '明日また会いましょう。', exampleEn: 'Let\'s meet again tomorrow.',
    note: 'Also read あす (asu) in formal speech or news.'
  },
  {
    id: 't2_15', tier: 2, category: 'vocab',
    jp: '昨日', kana: 'きのう', romaji: 'kinou',
    meaning: 'yesterday', acceptedMeanings: ['yesterday'],
    exampleJp: '昨日、日本語を勉強しました。', exampleEn: 'Yesterday, I studied Japanese.',
    note: 'Special reading: きのう (kinou).'
  },
  {
    id: 't2_16', tier: 2, category: 'vocab',
    jp: '友達', kana: 'ともだち', romaji: 'tomodachi',
    meaning: 'friend', acceptedMeanings: ['friend', 'friends'],
    exampleJp: '友達と映画を見に行きます。', exampleEn: 'I am going to see a movie with my friend.',
    note: 'Works for both singular "friend" and plural "friends".'
  },
  {
    id: 't2_17', tier: 2, category: 'vocab',
    jp: '先生', kana: 'せんせい', romaji: 'sensei',
    meaning: 'teacher / master', acceptedMeanings: ['teacher', 'master', 'doctor', 'instructor'],
    exampleJp: '田中先生はとても親切です。', exampleEn: 'Teacher Tanaka is very kind.',
    note: 'Literally "born before" (先 + 生) — used for teachers, doctors, and masters of a craft.'
  },
  {
    id: 't2_18', tier: 2, category: 'vocab',
    jp: '時間', kana: 'じかん', romaji: 'jikan',
    meaning: 'time / hour', acceptedMeanings: ['time', 'hour', 'hours'],
    exampleJp: '今、時間がありますか。', exampleEn: 'Do you have time right now?',
    note: '時 (time) + 間 (interval).'
  },
  {
    id: 't2_19', tier: 2, category: 'vocab',
    jp: '鍵', kana: 'かぎ', romaji: 'kagi',
    meaning: 'key / lock', acceptedMeanings: ['key', 'lock'],
    exampleJp: '家の鍵をかけましたか。', exampleEn: 'Did you lock the house?',
    note: 'The namesake of your personal study vault! 鍵をかける means "to lock".'
  },
  {
    id: 't2_20', tier: 2, category: 'vocab',
    jp: '毎日', kana: 'まいにち', romaji: 'mainichi',
    meaning: 'every day', acceptedMeanings: ['every day', 'everyday', 'daily'],
    exampleJp: '毎日少しずつ練習します。', exampleEn: 'I practice little by little every day.',
    note: '毎 (every) + 日 (day).'
  },

  // =========================================================================
  // TIER 3: Everyday Kanji & Practical N5+ Phrases
  // =========================================================================
  {
    id: 't3_01', tier: 3, category: 'kanji',
    jp: '駅', kana: 'えき', romaji: 'eki',
    meaning: 'train station', acceptedMeanings: ['station', 'train station'],
    exampleJp: '次の駅で降ります。', exampleEn: 'I will get off at the next station.',
    note: 'Left radical is 馬 (horse) — from historical post-horse relay stations.'
  },
  {
    id: 't3_02', tier: 3, category: 'kanji',
    jp: '電車', kana: 'でんしゃ', romaji: 'densha',
    meaning: 'train', acceptedMeanings: ['train', 'electric train'],
    exampleJp: '電車が来ました。', exampleEn: 'The train has arrived.',
    note: '電 (electricity) + 車 (vehicle).'
  },
  {
    id: 't3_03', tier: 3, category: 'kanji',
    jp: '天気', kana: 'てんき', romaji: 'tenki',
    meaning: 'weather', acceptedMeanings: ['weather'],
    exampleJp: '明日の天気は晴れです。', exampleEn: 'Tomorrow\'s weather is sunny.',
    note: '天 (heaven/sky) + 気 (spirit/air).'
  },
  {
    id: 't3_04', tier: 3, category: 'kanji',
    jp: '勉強', kana: 'べんきょう', romaji: 'benkyou',
    meaning: 'study', acceptedMeanings: ['study', 'studying', 'to study'],
    exampleJp: '日本語の勉強が楽しいです。', exampleEn: 'Studying Japanese is fun.',
    note: 'Add する to make it a verb: 勉強する (to study).'
  },
  {
    id: 't3_05', tier: 3, category: 'kanji',
    jp: '仕事', kana: 'しごと', romaji: 'shigoto',
    meaning: 'work / job', acceptedMeanings: ['work', 'job', 'occupation'],
    exampleJp: '仕事は何時に終わりますか。', exampleEn: 'What time does work finish?',
    note: '仕 (serve/do) + 事 (thing/matter).'
  },
  {
    id: 't3_06', tier: 3, category: 'kanji',
    jp: '買い物', kana: 'かいもの', romaji: 'kaimono',
    meaning: 'shopping', acceptedMeanings: ['shopping'],
    exampleJp: '週末に買い物に行きます。', exampleEn: 'I\'m going shopping on the weekend.',
    note: '買 (buy) + 物 (things).'
  },
  {
    id: 't3_07', tier: 3, category: 'kanji',
    jp: '料理', kana: 'りょうり', romaji: 'ryouri',
    meaning: 'cooking / cuisine', acceptedMeanings: ['cooking', 'cuisine', 'dish', 'food'],
    exampleJp: '日本料理が大好きです。', exampleEn: 'I love Japanese cuisine.',
    note: '料理する means "to cook".'
  },
  {
    id: 't3_08', tier: 3, category: 'kanji',
    jp: '音楽', kana: 'おんがく', romaji: 'ongaku',
    meaning: 'music', acceptedMeanings: ['music'],
    exampleJp: 'どんな音楽が好きですか。', exampleEn: 'What kind of music do you like?',
    note: '音 (sound) + 楽 (comfort/enjoyment).'
  },
  {
    id: 't3_09', tier: 3, category: 'kanji',
    jp: '旅行', kana: 'りょこう', romaji: 'ryokou',
    meaning: 'travel / trip', acceptedMeanings: ['travel', 'trip', 'journey'],
    exampleJp: '来年、京都へ旅行したいです。', exampleEn: 'Next year I want to travel to Kyoto.',
    note: '旅 (journey) + 行 (go).'
  },
  {
    id: 't3_10', tier: 3, category: 'kanji',
    jp: '図書館', kana: 'としょかん', romaji: 'toshokan',
    meaning: 'library', acceptedMeanings: ['library'],
    exampleJp: '図書館で静かに読みます。', exampleEn: 'I read quietly at the library.',
    note: '図書 (books/publications) + 館 (public hall).'
  },
  {
    id: 't3_11', tier: 3, category: 'phrase',
    jp: 'もう一度お願いします', kana: 'もういちどおねがいします', romaji: 'mou ichido onegaishimasu',
    meaning: 'One more time, please', acceptedMeanings: ['one more time please', 'one more time', 'again please', 'say that again'],
    exampleJp: 'すみません、もう一度お願いします。', exampleEn: 'Excuse me, one more time please.',
    note: 'Essential phrase when listening to native speakers!'
  },
  {
    id: 't3_12', tier: 3, category: 'phrase',
    jp: 'わかります', kana: 'わかります', romaji: 'wakarimasu',
    meaning: 'I understand', acceptedMeanings: ['i understand', 'understand', 'got it'],
    exampleJp: 'はい、よくわかります。', exampleEn: 'Yes, I understand well.',
    note: 'Negative is わかりません (wakarimasen — I don\'t understand).'
  },
  {
    id: 't3_13', tier: 3, category: 'phrase',
    jp: 'いくらですか', kana: 'いくらですか', romaji: 'ikura desu ka',
    meaning: 'How much is it?', acceptedMeanings: ['how much', 'how much is it', 'what is the price'],
    exampleJp: 'この本はいくらですか。', exampleEn: 'How much is this book?',
    note: 'いくら asks the price of something.'
  },
  {
    id: 't3_14', tier: 3, category: 'phrase',
    jp: '大丈夫です', kana: 'だいじょうぶです', romaji: 'daijoubu desu',
    meaning: 'It\'s okay / I\'m fine', acceptedMeanings: ['its okay', 'im fine', 'okay', 'all right', 'no problem', 'fine'],
    exampleJp: '心配しないで、大丈夫ですよ。', exampleEn: 'Don\'t worry, it\'s totally fine.',
    note: 'Can also politely decline an offer (e.g., "No bag needed, I\'m fine").'
  },
  {
    id: 't3_15', tier: 3, category: 'phrase',
    jp: '気をつけて', kana: 'きをつけて', romaji: 'ki o tsukete',
    meaning: 'Take care / Be careful', acceptedMeanings: ['take care', 'be careful', 'watch out'],
    exampleJp: '気をつけて帰ってくださいね。', exampleEn: 'Please get home safely.',
    note: 'Literally "attach your attention/spirit".'
  },
  {
    id: 't3_16', tier: 3, category: 'vocab',
    jp: '覚える', kana: 'おぼえる', romaji: 'oboeru',
    meaning: 'to memorize / to remember', acceptedMeanings: ['to memorize', 'memorize', 'to remember', 'remember', 'learn'],
    exampleJp: '漢字を毎日五つ覚えます。', exampleEn: 'I memorize five kanji every day.',
    note: 'Refers to the act of committing something to memory.'
  },
  {
    id: 't3_17', tier: 3, category: 'vocab',
    jp: '忘れる', kana: 'わすれる', romaji: 'wasureru',
    meaning: 'to forget', acceptedMeanings: ['to forget', 'forget'],
    exampleJp: '傘を忘れてしまいました。', exampleEn: 'I accidentally forgot my umbrella.',
    note: 'Ichidan verb: 忘れます (wasuremasu).'
  },
  {
    id: 't3_18', tier: 3, category: 'vocab',
    jp: '楽しい', kana: 'たのしい', romaji: 'tanoshii',
    meaning: 'fun / enjoyable', acceptedMeanings: ['fun', 'enjoyable', 'pleasant'],
    exampleJp: '今日はとても楽しかったです。', exampleEn: 'Today was so much fun.',
    note: 'Uses the same kanji 楽 as in 音楽 (music).'
  },

  // =========================================================================
  // TIER 4: JLPT N4 Intermediate Kanji, Vocabulary & Grammar
  // =========================================================================
  {
    id: 't4_01', tier: 4, category: 'kanji',
    jp: '経験', kana: 'けいけん', romaji: 'keiken',
    meaning: 'experience', acceptedMeanings: ['experience'],
    exampleJp: 'いい経験になりました。', exampleEn: 'It became a great experience.',
    note: '経 (pass through) + 験 (test/verify).'
  },
  {
    id: 't4_02', tier: 4, category: 'kanji',
    jp: '習慣', kana: 'しゅうかん', romaji: 'shuukan',
    meaning: 'habit / custom', acceptedMeanings: ['habit', 'custom', 'routine'],
    exampleJp: '毎日勉強する習慣をつけたい。', exampleEn: 'I want to build a habit of studying every day.',
    note: 'Don\'t confuse with 週間 (also shuukan — duration of weeks).'
  },
  {
    id: 't4_03', tier: 4, category: 'kanji',
    jp: '準備', kana: 'じゅんび', romaji: 'junbi',
    meaning: 'preparation', acceptedMeanings: ['preparation', 'prepare', 'getting ready'],
    exampleJp: '旅行の準備はもう終わりましたか。', exampleEn: 'Have you finished preparing for the trip?',
    note: '準備する = to prepare.'
  },
  {
    id: 't4_04', tier: 4, category: 'kanji',
    jp: '約束', kana: 'やくそく', romaji: 'yakusoku',
    meaning: 'promise / appointment', acceptedMeanings: ['promise', 'appointment', 'plan'],
    exampleJp: '友達と約束があります。', exampleEn: 'I have plans / an appointment with a friend.',
    note: '約束を守る means "to keep a promise".'
  },
  {
    id: 't4_05', tier: 4, category: 'kanji',
    jp: '説明', kana: 'せつめい', romaji: 'setsumei',
    meaning: 'explanation', acceptedMeanings: ['explanation', 'explain'],
    exampleJp: 'わかりやすく説明してくれました。', exampleEn: 'They explained it in an easy-to-understand way.',
    note: '説 (theory/explain) + 明 (bright/clear).'
  },
  {
    id: 't4_06', tier: 4, category: 'kanji',
    jp: '意味', kana: 'いみ', romaji: 'imi',
    meaning: 'meaning', acceptedMeanings: ['meaning', 'sense'],
    exampleJp: 'この言葉の意味は何ですか。', exampleEn: 'What is the meaning of this word?',
    note: '意 (thought/idea) + 味 (flavor/taste).'
  },
  {
    id: 't4_07', tier: 4, category: 'kanji',
    jp: '最近', kana: 'さいきん', romaji: 'saikin',
    meaning: 'recently / lately', acceptedMeanings: ['recently', 'lately', 'nowadays'],
    exampleJp: '最近、日本語が少しずつ読めるようになった。', exampleEn: 'Lately I\'ve become able to read Japanese little by little.',
    note: '最 (most) + 近 (near).'
  },
  {
    id: 't4_08', tier: 4, category: 'kanji',
    jp: '必要', kana: 'ひつよう', romaji: 'hitsuyou',
    meaning: 'necessary / needed', acceptedMeanings: ['necessary', 'needed', 'essential'],
    exampleJp: 'パスポートが必要です。', exampleEn: 'A passport is necessary.',
    note: 'Na-adjective: 必要なもの (necessary things).'
  },
  {
    id: 't4_09', tier: 4, category: 'kanji',
    jp: '調べる', kana: 'しらべる', romaji: 'shiraberu',
    meaning: 'to look up / to investigate', acceptedMeanings: ['to look up', 'look up', 'investigate', 'research', 'check'],
    exampleJp: 'わからない漢字を辞書で調べます。', exampleEn: 'I look up unknown kanji in the dictionary.',
    note: 'Very common for searching online or checking information.'
  },
  {
    id: 't4_10', tier: 4, category: 'kanji',
    jp: '続ける', kana: 'つづける', romaji: 'tsuzukeru',
    meaning: 'to continue (doing)', acceptedMeanings: ['to continue', 'continue', 'keep going'],
    exampleJp: 'あきらめないで続けてください。', exampleEn: 'Please don\'t give up and keep going.',
    note: 'Transitive verb. Intransitive pair is 続く (tsuzuku — something continues).'
  },
  {
    id: 't4_11', tier: 4, category: 'grammar',
    jp: '〜てみる', kana: 'てみる', romaji: 'te miru',
    meaning: 'to try doing something', acceptedMeanings: ['try doing', 'to try doing', 'try'],
    exampleJp: '日本語で話してみます。', exampleEn: 'I\'ll try speaking in Japanese.',
    note: 'Attach みる (to see) to the te-form of a verb: literally "do it and see".'
  },
  {
    id: 't4_12', tier: 4, category: 'grammar',
    jp: '〜ようになる', kana: 'ようになる', romaji: 'you ni naru',
    meaning: 'to come to / become able to', acceptedMeanings: ['become able to', 'come to', 'start to'],
    exampleJp: '漢字が読めるようになりました。', exampleEn: 'I have become able to read kanji.',
    note: 'Expresses a gradual change in ability or habit over time.'
  },
  {
    id: 't4_13', tier: 4, category: 'grammar',
    jp: '〜ほうがいい', kana: 'ほうがいい', romaji: 'hou ga ii',
    meaning: 'it\'s better to / should', acceptedMeanings: ['better to', 'should', 'had better'],
    exampleJp: '早く寝たほうがいいですよ。', exampleEn: 'You should go to bed early.',
    note: 'Use past tense (た-form) before ほうがいい for positive advice.'
  },
  {
    id: 't4_14', tier: 4, category: 'grammar',
    jp: '〜てしまう', kana: 'てしまう', romaji: 'te shimau',
    meaning: 'to finish completely / do by accident', acceptedMeanings: ['accidentally', 'completely', 'finish completely', 'end up doing'],
    exampleJp: '本を全部読んでしまった。', exampleEn: 'I finished reading the whole book.',
    note: 'In casual speech, often contracts to 〜ちゃう / 〜じゃう.'
  },
  {
    id: 't4_15', tier: 4, category: 'phrase',
    jp: 'お疲れ様でした', kana: 'おつかれさまでした', romaji: 'otsukaresama deshita',
    meaning: 'Good work today / Thanks for your hard work', acceptedMeanings: ['good work', 'thanks for your hard work', 'well done', 'good job'],
    exampleJp: '今日も一日お疲れ様でした！', exampleEn: 'Great work today!',
    note: 'The essential Japanese greeting when finishing work, study, or a shared task.'
  },

  // =========================================================================
  // TIER 5: JLPT N3 Natural Expressions, Nuanced Kanji & Conversation
  // =========================================================================
  {
    id: 't5_01', tier: 5, category: 'kanji',
    jp: '集中', kana: 'しゅうちゅう', romaji: 'shuuchuu',
    meaning: 'concentration / focus', acceptedMeanings: ['concentration', 'focus', 'concentrate'],
    exampleJp: '静かな場所のほうが集中できます。', exampleEn: 'I can concentrate better in a quiet place.',
    note: '集 (gather) + 中 (center) — gathering your mind into one point.'
  },
  {
    id: 't5_02', tier: 5, category: 'kanji',
    jp: '雰囲気', kana: 'ふんいき', romaji: 'funiki',
    meaning: 'atmosphere / vibe', acceptedMeanings: ['atmosphere', 'vibe', 'mood', 'ambiance'],
    exampleJp: 'このお店の雰囲気が好きです。', exampleEn: 'I like the atmosphere of this shop.',
    note: 'Careful! Pronounced ふんいき (fun-iki), not ふいんき.'
  },
  {
    id: 't5_03', tier: 5, category: 'kanji',
    jp: '印象', kana: 'いんしょう', romaji: 'inshou',
    meaning: 'impression', acceptedMeanings: ['impression'],
    exampleJp: '第一印象がとても良かった。', exampleEn: 'The first impression was very good.',
    note: '印象に残る means "to leave a lasting impression".'
  },
  {
    id: 't5_04', tier: 5, category: 'kanji',
    jp: '成長', kana: 'せいちょう', romaji: 'seichou',
    meaning: 'growth / personal development', acceptedMeanings: ['growth', 'development', 'growing'],
    exampleJp: '毎日続けることで成長できます。', exampleEn: 'By continuing every day, you can grow.',
    note: '成 (become) + 長 (grow/long).'
  },
  {
    id: 't5_05', tier: 5, category: 'kanji',
    jp: '目標', kana: 'もくひょう', romaji: 'mokuhyou',
    meaning: 'goal / target', acceptedMeanings: ['goal', 'target', 'objective'],
    exampleJp: '今年の目標は日本語で日記を書くことです。', exampleEn: 'My goal this year is to write a diary in Japanese.',
    note: '目 (eye) + 標 (mark/signpost).'
  },
  {
    id: 't5_06', tier: 5, category: 'kanji',
    jp: '確認', kana: 'かくにん', romaji: 'kakunin',
    meaning: 'confirmation / verification', acceptedMeanings: ['confirmation', 'confirm', 'verify', 'check'],
    exampleJp: 'もう一度確認しておきます。', exampleEn: 'I\'ll double-check it in advance.',
    note: '確 (certain) + 認 (recognize).'
  },
  {
    id: 't5_07', tier: 5, category: 'kanji',
    jp: '表現', kana: 'ひょうげん', romaji: 'hyougen',
    meaning: 'expression / phrasing', acceptedMeanings: ['expression', 'phrasing', 'express'],
    exampleJp: '自然な日本語の表現を学びたい。', exampleEn: 'I want to learn natural Japanese expressions.',
    note: '表 (surface/show) + 現 (appear).'
  },
  {
    id: 't5_08', tier: 5, category: 'kanji',
    jp: '偶然', kana: 'ぐうぜん', romaji: 'guuzen',
    meaning: 'by chance / coincidence', acceptedMeanings: ['coincidence', 'by chance', 'accidentally', 'chance'],
    exampleJp: '駅で偶然、昔の友達に会った。', exampleEn: 'I ran into an old friend by chance at the station.',
    note: 'Works both as a noun and adverb.'
  },
  {
    id: 't5_09', tier: 5, category: 'grammar',
    jp: '〜おかげで', kana: 'おかげで', romaji: 'okage de',
    meaning: 'thanks to (positive cause)', acceptedMeanings: ['thanks to', 'because of'],
    exampleJp: '毎日練習したおかげで、話せるようになった。', exampleEn: 'Thanks to practicing every day, I became able to speak.',
    note: 'Used for positive outcomes. For negative blame, use せいで (sei de).'
  },
  {
    id: 't5_10', tier: 5, category: 'grammar',
    jp: '〜わけではない', kana: 'わけではない', romaji: 'wake dewa nai',
    meaning: 'it doesn\'t necessarily mean that', acceptedMeanings: ['not necessarily', 'does not mean that', 'it doesnt mean'],
    exampleJp: '嫌いなわけではないですが、今は食べたくない。', exampleEn: 'It\'s not that I dislike it, I just don\'t want to eat right now.',
    note: 'Softens negation — very common in natural Japanese.'
  },
  {
    id: 't5_11', tier: 5, category: 'grammar',
    jp: '〜ておく', kana: 'ておく', romaji: 'te oku',
    meaning: 'to do in advance / leave as is', acceptedMeanings: ['do in advance', 'in advance', 'prepare ahead'],
    exampleJp: '旅行の前にホテルを予約しておきます。', exampleEn: 'I will book the hotel in advance before the trip.',
    note: 'In casual speech, often contracts to 〜とく (e.g., 買っとく).'
  },
  {
    id: 't5_12', tier: 5, category: 'phrase',
    jp: 'なるほど', kana: 'なるほど', romaji: 'naruhodo',
    meaning: 'I see! / That makes sense', acceptedMeanings: ['i see', 'that makes sense', 'indeed', 'makes sense'],
    exampleJp: 'なるほど、そういう意味だったんですね。', exampleEn: 'I see, so that\'s what it meant!',
    note: 'Great conversational reaction when something clicks.'
  },
  {
    id: 't5_13', tier: 5, category: 'phrase',
    jp: 'せっかく', kana: 'せっかく', romaji: 'sekkaku',
    meaning: 'with great effort / since we\'re here', acceptedMeanings: ['with effort', 'rare opportunity', 'since we came all this way', 'specially'],
    exampleJp: 'せっかく日本に来たんだから、温泉に行こう。', exampleEn: 'Since we came all the way to Japan, let\'s go to a hot spring.',
    note: 'Highlights not wanting to waste a rare chance or effort.'
  },
  {
    id: 't5_14', tier: 5, category: 'phrase',
    jp: 'とりあえず', kana: 'とりあえず', romaji: 'toriaezu',
    meaning: 'for now / first of all', acceptedMeanings: ['for now', 'first of all', 'for the time being'],
    exampleJp: 'とりあえずやってみましょう。', exampleEn: 'For now, let\'s give it a try.',
    note: 'Used constantly in daily Japanese, from ordering drinks to starting projects.'
  },
  {
    id: 't4_16', tier: 4, category: 'kanji',
    jp: '練習', kana: 'れんしゅう', romaji: 'renshuu',
    meaning: 'practice / training', acceptedMeanings: ['practice', 'training', 'to practice'],
    exampleJp: '毎日少しずつ練習しています。', exampleEn: 'I practice little by little every day.',
    note: 'Compare with 勉強 (study): 練習 is hands-on skill practice (speaking, piano, sports).'
  },
  {
    id: 't4_17', tier: 4, category: 'phrase',
    jp: '少しずつ', kana: 'すこしずつ', romaji: 'sukoshi zutsu',
    meaning: 'little by little', acceptedMeanings: ['little by little', 'bit by bit', 'gradually'],
    exampleJp: '少しずつ漢字が読めるようになってきた。', exampleEn: 'Little by little, I\'m becoming able to read kanji.',
    note: '〜ずつ means "each / at a time" (e.g., 一つずつ = one by one).'
  },
  {
    id: 't4_18', tier: 4, category: 'vocab',
    jp: '慣れる', kana: 'なれる', romaji: 'nareru',
    meaning: 'to get used to', acceptedMeanings: ['get used to', 'to get used to', 'grow accustomed to'],
    exampleJp: '新しい仕事にもう慣れましたか。', exampleEn: 'Have you gotten used to your new job yet?',
    note: 'Takes the particle に: 日本の生活に慣れる (get used to life in Japan).'
  },
  {
    id: 't4_19', tier: 4, category: 'kanji',
    jp: '予定', kana: 'よてい', romaji: 'yotei',
    meaning: 'schedule / plan', acceptedMeanings: ['schedule', 'plan', 'plans'],
    exampleJp: '今週末の予定はありますか。', exampleEn: 'Do you have plans for this weekend?',
    note: '予 (beforehand) + 定 (decide).'
  },
  {
    id: 't4_20', tier: 4, category: 'kanji',
    jp: '相談', kana: 'そうだん', romaji: 'soudan',
    meaning: 'consultation / discussion', acceptedMeanings: ['consultation', 'discussion', 'consult', 'ask advice'],
    exampleJp: 'ちょっと相談したいことがあります。', exampleEn: 'There\'s something I\'d like to talk over with you.',
    note: '相談する = to consult / discuss something with someone.'
  },
  {
    id: 't5_15', tier: 5, category: 'vocab',
    jp: '伝える', kana: 'つたえる', romaji: 'tsutaeru',
    meaning: 'to convey / to pass along', acceptedMeanings: ['convey', 'to convey', 'pass along', 'tell', 'communicate'],
    exampleJp: '自分の気持ちをうまく伝えたい。', exampleEn: 'I want to convey my feelings well.',
    note: 'Ichidan verb. Intransitive pair is 伝わる (tsutawaru — to be conveyed).'
  },
  {
    id: 't5_16', tier: 5, category: 'vocab',
    jp: '比べる', kana: 'くらべる', romaji: 'kuraberu',
    meaning: 'to compare', acceptedMeanings: ['compare', 'to compare'],
    exampleJp: '去年と比べると、ずっと上手になった。', exampleEn: 'Compared to last year, you\'ve gotten much better.',
    note: 'Often used in the pattern 〜と比べて / 〜と比べると (compared to ~).'
  },
  {
    id: 't5_17', tier: 5, category: 'vocab',
    jp: '気づく', kana: 'きづく', romaji: 'kizuku',
    meaning: 'to notice / to realize', acceptedMeanings: ['notice', 'to notice', 'realize', 'to realize'],
    exampleJp: '間違いにすぐ気づいた。', exampleEn: 'I noticed the mistake right away.',
    note: 'Takes the particle に for what you noticed.'
  }
];
