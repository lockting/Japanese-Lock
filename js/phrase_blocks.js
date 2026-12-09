/**
 * KAGI (鍵) — Japanese Phrase Blocks (表現ブロック) Trainer
 * Bridges single-word conjugation and full sentence building by drilling
 * high-frequency reusable Japanese phrase blocks:
 *   [Verb Form] + [Phrase Block] -> Full Natural Phrase
 *   e.g., 食べ (ます-stem) + に行きます -> 食べに行きます ("go to eat")
 */

import { CONJUGATION_WORDS, conjugateWord } from './conjugation.js';

const EXTRA_WORDS = [
  { id: 'pb_kau', type: 'u', level: 'N5', jp: '買う', kana: 'かう', romaji: 'kau', en: 'to buy' },
  { id: 'pb_neru', type: 'ru', level: 'N5', jp: '寝る', kana: 'ねる', romaji: 'neru', en: 'to sleep' },
  { id: 'pb_tsukau', type: 'u', level: 'N5', jp: '使う', kana: 'つかう', romaji: 'tsukau', en: 'to use' },
  { id: 'pb_shiraberu', type: 'ru', level: 'N4', jp: '調べる', kana: 'しらべる', romaji: 'shiraberu', en: 'to look up / check' },
  { id: 'pb_benkyousuru', type: 'suru', level: 'N5', jp: '勉強する', kana: 'べんきょうする', romaji: 'benkyou suru', en: 'to study' },
  { id: 'pb_renshuusuru', type: 'suru', level: 'N4', jp: '練習する', kana: 'れんしゅうする', romaji: 'renshuu suru', en: 'to practice' },
  { id: 'pb_yasumu', type: 'u', level: 'N5', jp: '休む', kana: 'やすむ', romaji: 'yasumu', en: 'to rest / take off' },
  { id: 'pb_tsuku', type: 'u', level: 'N4', jp: '着く', kana: 'つく', romaji: 'tsuku', en: 'to arrive' },
  { id: 'pb_owaru', type: 'u', level: 'N5', jp: '終わる', kana: 'おわる', romaji: 'owaru', en: 'to finish' },
  // Adjectives from Kaori Y. たら conditional lesson
  { id: 'pb_nemui', type: 'i_adj', level: 'N5', jp: '眠い', kana: 'ねむい', romaji: 'nemui', en: 'sleepy', isClassNote: true },
  { id: 'pb_itai', type: 'i_adj', level: 'N5', jp: '痛い', kana: 'いたい', romaji: 'itai', en: 'painful / hurts', isClassNote: true },
  { id: 'pb_omoshiroi', type: 'i_adj', level: 'N5', jp: '面白い', kana: 'おもしろい', romaji: 'omoshiroi', en: 'interesting / fun', isClassNote: true },
  { id: 'pb_yasui', type: 'i_adj', level: 'N5', jp: '安い', kana: 'やすい', romaji: 'yasui', en: 'cheap / inexpensive', isClassNote: true },
  { id: 'pb_oishii', type: 'i_adj', level: 'N5', jp: 'おいしい', kana: 'おいしい', romaji: 'oishii', en: 'tasty / delicious', isClassNote: true },
  { id: 'pb_hima', type: 'na_adj', level: 'N5', jp: '暇', kana: 'ひま', romaji: 'hima', en: 'free / not busy', isClassNote: true },
  // Words from Kaori Y. 2026-12-09 lesson (Semicon Japan & N4 Grammar Review)
  { id: 'pb_shiru', type: 'u', level: 'N5', jp: '知る', kana: 'しる', romaji: 'shiru', en: 'to know', isClassNote: true },
  { id: 'pb_karai', type: 'i_adj', level: 'N5', jp: '辛い', kana: 'からい', romaji: 'karai', en: 'spicy', isClassNote: true },
  { id: 'pb_amai', type: 'i_adj', level: 'N5', jp: '甘い', kana: 'あまい', romaji: 'amai', en: 'sweet', isClassNote: true },
  { id: 'pb_ooi', type: 'i_adj', level: 'N5', jp: '多い', kana: 'おおい', romaji: 'ooi', en: 'many / a lot', isClassNote: true }
];

const VERB_MAP = new Map();
for (const w of [...CONJUGATION_WORDS, ...EXTRA_WORDS]) {
  VERB_MAP.set(w.id, w);
}

export const PHRASE_BLOCK_GROUPS = [
  { id: 'all', label: 'All' },
  { id: 'stem', label: 'ます-Stem' },
  { id: 'te', label: 'て-Form' },
  { id: 'ta', label: 'た-Form / たら' },
  { id: 'dict_nai', label: 'Dict / ない' }
];

const FORM_LABELS = {
  stem: 'ます-stem',
  te: 'て-form',
  ta: 'た-form (past)',
  past_neg: 'past negative (〜なかった)',
  dict: 'Dictionary form',
  nai: 'ない-form',
  nai_stem: 'ない-stem (drop い)'
};

/**
 * Extracts core attachment forms for any verb or adjective using the conjugation engine.
 */
function getVerbAttachmentForms(word) {
  const c = conjugateWord(word);
  const isAdj = word.type.includes('adj');
  return {
    dict: { jp: word.jp, kana: word.kana },
    stem: isAdj
      ? { jp: word.type === 'na_adj' ? word.jp : word.jp.slice(0, -1), kana: word.type === 'na_adj' ? word.kana : word.kana.slice(0, -1) }
      : { jp: c.polite.jp.slice(0, -2), kana: c.polite.kana.slice(0, -2) },
    te: { jp: c.te.jp, kana: c.te.kana },
    ta: { jp: c.past.jp, kana: c.past.kana },
    past_neg: { jp: c.past_neg.jp, kana: c.past_neg.kana },
    nai: { jp: c.negative.jp, kana: c.negative.kana },
    nai_stem: { jp: c.negative.jp.slice(0, -1), kana: c.negative.kana.slice(0, -1) }
  };
}

/**
 * Curated high-frequency Japanese phrase blocks across N5, N4, and N3.
 * Each pattern pairs with multiple real verbs so learners internalize the reusable block.
 */
export const PHRASE_BLOCK_PATTERNS = [
  // ======================== ます-STEM BLOCKS ========================
  {
    patternId: 'ni_ikimasu',
    level: 'N5',
    attachGroup: 'stem',
    attachForm: 'stem',
    blockJp: 'に行きます',
    blockKana: 'にいきます',
    formula: 'Verb(ます-stem) + に行きます',
    meaningTemplate: 'go to [verb]',
    explanation: 'Drop ます from the polite verb form and attach に行きます to say "go somewhere in order to do ~".',
    blockDistractors: ['たいです', 'みます', 'ことがあります'],
    isClassNote: true,
    examples: [
      {
        verbId: 'cj_taberu',
        en: 'go to eat',
        sentenceJp: '友達とラーメンを食べに行きます。',
        sentenceKana: 'ともだちとらーめんをたべにいきます。',
        sentenceEn: 'I am going to eat ramen with my friend.'
      },
      {
        verbId: 'cj_nomu',
        en: 'go to drink',
        sentenceJp: 'カフェにコーヒーを飲みに行きます。',
        sentenceKana: 'かふぇにこーひーをのみにいきます。',
        sentenceEn: 'I am going to a cafe to drink coffee.'
      },
      {
        verbId: 'pb_kau',
        en: 'go to buy',
        sentenceJp: 'スーパーへ野菜を買いに行きます。',
        sentenceKana: 'すーぱーへやさいをかいにいきます。',
        sentenceEn: 'I am going to the supermarket to buy vegetables.'
      },
      {
        verbId: 'cj_miru',
        en: 'go to see / watch',
        sentenceJp: '週末に映画を見に行きます。',
        sentenceKana: 'しゅうまつにえいがをみにいきます。',
        sentenceEn: 'I am going to watch a movie this weekend.'
      }
    ]
  },
  {
    patternId: 'tai_desu',
    level: 'N5',
    attachGroup: 'stem',
    attachForm: 'stem',
    blockJp: 'たいです',
    blockKana: 'たいです',
    formula: 'Verb(ます-stem) + たいです',
    meaningTemplate: 'want to [verb]',
    explanation: 'Attach たいです to the ます-stem to express your own desire ("I want to ~").',
    blockDistractors: ['に行きます', 'ましょう', 'すぎます'],
    examples: [
      {
        verbId: 'cj_taberu',
        en: 'want to eat',
        sentenceJp: '日本の寿司を食べたいです。',
        sentenceKana: 'にほんのすしをたべたいです。',
        sentenceEn: 'I want to eat Japanese sushi.'
      },
      {
        verbId: 'cj_iku',
        en: 'want to go',
        sentenceJp: '来年、京都へ行きたいです。',
        sentenceKana: 'らいねん、きょうとへいきたいです。',
        sentenceEn: 'I want to go to Kyoto next year.'
      },
      {
        verbId: 'cj_hanasu',
        en: 'want to speak',
        sentenceJp: 'もっと日本語を話したいです。',
        sentenceKana: 'もっとにほんごをはなしたいです。',
        sentenceEn: 'I want to speak more Japanese.'
      }
    ]
  },
  {
    patternId: 'mashou',
    level: 'N5',
    attachGroup: 'stem',
    attachForm: 'stem',
    blockJp: 'ましょう',
    blockKana: 'ましょう',
    formula: 'Verb(ます-stem) + ましょう',
    meaningTemplate: "let's [verb]",
    explanation: 'Replace ます with ましょう to invite someone or suggest doing something together ("Let\'s ~").',
    blockDistractors: ['たいです', 'ください', 'に行きます'],
    examples: [
      {
        verbId: 'cj_iku',
        en: "let's go",
        sentenceJp: '一緒に駅へ行きましょう。',
        sentenceKana: 'いっしょにえきへいきましょう。',
        sentenceEn: "Let's go to the station together."
      },
      {
        verbId: 'pb_yasumu',
        en: "let's rest",
        sentenceJp: '少し休みましょう。',
        sentenceKana: 'すこしやすみましょう。',
        sentenceEn: "Let's rest a little."
      }
    ]
  },
  {
    patternId: 'sugimasu',
    level: 'N4',
    attachGroup: 'stem',
    attachForm: 'stem',
    blockJp: 'すぎます',
    blockKana: 'すぎます',
    formula: 'Verb(ます-stem) + すぎます',
    meaningTemplate: '[verb] too much',
    explanation: 'Attach すぎます to the ます-stem to say you did an action excessively ("too much").',
    blockDistractors: ['やすいです', 'にくいです', 'しまいます'],
    isClassNote: true,
    examples: [
      {
        verbId: 'cj_taberu',
        en: 'eat too much',
        sentenceJp: 'おいしくて食べすぎます。',
        sentenceKana: 'おいしくてたべすぎます。',
        sentenceEn: 'It is so delicious that I eat too much.'
      },
      {
        verbId: 'cj_nomu',
        en: 'drink too much',
        sentenceJp: 'コーヒーを飲みすぎます。',
        sentenceKana: 'こーひーをのみすぎます。',
        sentenceEn: 'I drink too much coffee.'
      },
      {
        verbId: 'pb_kau',
        en: 'buy too much',
        sentenceJp: 'セールの時に買いすぎます。',
        sentenceKana: 'せーるのときにかいすぎます。',
        sentenceEn: 'I buy too much during sales.'
      }
    ]
  },
  {
    patternId: 'iadj_sugimasu',
    level: 'N4',
    attachGroup: 'stem',
    attachForm: 'stem',
    blockJp: 'すぎます',
    blockKana: 'すぎます',
    formula: 'い-Adj(drop い) + すぎます',
    meaningTemplate: 'too [adjective]',
    explanation: 'Drop the final い from an い-adjective and attach すぎます to say something is excessively ~ (辛い → 辛すぎます).',
    blockDistractors: ['かったら', 'くなかったら', 'かもしれません'],
    isClassNote: true,
    examples: [
      {
        verbId: 'pb_karai',
        en: 'too spicy',
        sentenceJp: 'このカレーは辛すぎます。',
        sentenceKana: 'このかれーはからすぎます。',
        sentenceEn: 'This curry is too spicy.'
      },
      {
        verbId: 'pb_amai',
        en: 'too sweet',
        sentenceJp: 'このケーキはちょっと甘すぎます。',
        sentenceKana: 'このけーきはちょっとあますぎます。',
        sentenceEn: 'This cake is a little too sweet.'
      },
      {
        verbId: 'pb_ooi',
        en: 'too many / too much',
        sentenceJp: 'やることが多すぎます。',
        sentenceKana: 'やることがおおすぎます。',
        sentenceEn: 'There are too many things to do.'
      }
    ]
  },
  {
    patternId: 'yasui_desu',
    level: 'N4',
    attachGroup: 'stem',
    attachForm: 'stem',
    blockJp: 'やすいです',
    blockKana: 'やすいです',
    formula: 'Verb(ます-stem) + やすいです',
    meaningTemplate: 'easy to [verb]',
    explanation: 'Attach やすいです to the ます-stem to describe something as easy to do. Its opposite is にくいです (hard to do).',
    blockDistractors: ['にくいです', 'たいです', 'すぎます'],
    examples: [
      {
        verbId: 'cj_yomu',
        en: 'easy to read',
        sentenceJp: 'この本は字が大きくて読みやすいです。',
        sentenceKana: 'このほんはじがおおきくてよみやすいです。',
        sentenceEn: 'This book has big letters and is easy to read.'
      },
      {
        verbId: 'cj_oboeru',
        en: 'easy to remember',
        sentenceJp: 'この歌は覚えやすいです。',
        sentenceKana: 'このうたはおぼえやすいです。',
        sentenceEn: 'This song is easy to remember.'
      },
      {
        verbId: 'pb_tsukau',
        en: 'easy to use',
        sentenceJp: 'このアプリは使いやすいです。',
        sentenceKana: 'このあぷりはつかいやすいです。',
        sentenceEn: 'This app is easy to use.'
      }
    ]
  },
  {
    patternId: 'nikui_desu',
    level: 'N4',
    attachGroup: 'stem',
    attachForm: 'stem',
    blockJp: 'にくいです',
    blockKana: 'にくいです',
    formula: 'Verb(ます-stem) + にくいです',
    meaningTemplate: 'hard to [verb]',
    explanation: 'Attach にくいです to the ます-stem to express that something is difficult to do.',
    blockDistractors: ['やすいです', 'すぎます', 'たいです'],
    examples: [
      {
        verbId: 'cj_oboeru',
        en: 'hard to memorize',
        sentenceJp: 'この漢字は覚えにくいです。',
        sentenceKana: 'このかんじはおぼえにくいです。',
        sentenceEn: 'This kanji is hard to memorize.'
      },
      {
        verbId: 'cj_yomu',
        en: 'hard to read',
        sentenceJp: '暗くて読みにくいです。',
        sentenceKana: 'くらくてよみにくいです。',
        sentenceEn: 'It is dark and hard to read.'
      }
    ]
  },

  // ======================== て-FORM BLOCKS ========================
  {
    patternId: 'te_kudasai',
    level: 'N5',
    attachGroup: 'te',
    attachForm: 'te',
    blockJp: 'ください',
    blockKana: 'ください',
    formula: 'Verb(て-form) + ください',
    meaningTemplate: 'please [verb]',
    explanation: 'Attach ください to the て-form to make a polite request ("Please do ~").',
    blockDistractors: ['います', 'もいいですか', 'みます'],
    examples: [
      {
        verbId: 'cj_matsu',
        en: 'please wait',
        sentenceJp: 'ちょっと待ってください。',
        sentenceKana: 'ちょっとまってください。',
        sentenceEn: 'Please wait a moment.'
      },
      {
        verbId: 'cj_kaku',
        en: 'please write',
        sentenceJp: 'ここに名前を書いてください。',
        sentenceKana: 'ここになまえをかいてください。',
        sentenceEn: 'Please write your name here.'
      },
      {
        verbId: 'cj_miru',
        en: 'please look / watch',
        sentenceJp: 'この写真を見てください。',
        sentenceKana: 'このしゃしんをみてください。',
        sentenceEn: 'Please look at this photo.'
      }
    ]
  },
  {
    patternId: 'te_imasu',
    level: 'N5',
    attachGroup: 'te',
    attachForm: 'te',
    blockJp: 'います',
    blockKana: 'います',
    formula: 'Verb(て-form) + います',
    meaningTemplate: 'am [verb]ing / regularly [verb]',
    explanation: 'Attach います to the て-form for an action happening right now or an ongoing daily habit.',
    blockDistractors: ['ください', 'みます', 'おきます'],
    examples: [
      {
        verbId: 'pb_benkyousuru',
        en: 'am studying',
        sentenceJp: '毎日日本語を勉強しています。',
        sentenceKana: 'まいにちにほんごをべんきょうしています。',
        sentenceEn: 'I am studying Japanese every day.'
      },
      {
        verbId: 'cj_yomu',
        en: 'am reading',
        sentenceJp: '今、日本の小説を読んでいます。',
        sentenceKana: 'いま、にほんのしょうせつをよんでいます。',
        sentenceEn: 'I am reading a Japanese novel right now.'
      },
      {
        verbId: 'cj_matsu',
        en: 'am waiting',
        sentenceJp: '駅の前で待っています。',
        sentenceKana: 'えきのまえでまっています。',
        sentenceEn: 'I am waiting in front of the station.'
      }
    ]
  },
  {
    patternId: 'te_mo_ii',
    level: 'N5',
    attachGroup: 'te',
    attachForm: 'te',
    blockJp: 'もいいですか',
    blockKana: 'もいいですか',
    formula: 'Verb(て-form) + もいいですか',
    meaningTemplate: 'may I [verb]?',
    explanation: 'Attach もいいですか to the て-form to politely ask for permission ("Is it okay if I ~?").',
    blockDistractors: ['ください', 'みます', 'しまいます'],
    examples: [
      {
        verbId: 'pb_tsukau',
        en: 'may I use?',
        sentenceJp: 'このペンを使ってもいいですか。',
        sentenceKana: 'このぺんをつかってもいいですか。',
        sentenceEn: 'May I use this pen?'
      },
      {
        verbId: 'cj_taberu',
        en: 'may I eat?',
        sentenceJp: 'ここで食べてもいいですか。',
        sentenceKana: 'ここでたべてもいいですか。',
        sentenceEn: 'May I eat here?'
      },
      {
        verbId: 'cj_toru',
        en: 'may I take (a photo)?',
        sentenceJp: '写真を撮ってもいいですか。',
        sentenceKana: 'しゃしんをとってもいいですか。',
        sentenceEn: 'May I take a photo?'
      }
    ]
  },
  {
    patternId: 'te_mimasu',
    level: 'N4',
    attachGroup: 'te',
    attachForm: 'te',
    blockJp: 'みます',
    blockKana: 'みます',
    formula: 'Verb(て-form) + みます',
    meaningTemplate: 'try [verb]ing',
    explanation: 'Attach みます to the て-form to mean "try doing something to see what it\'s like".',
    blockDistractors: ['います', 'しまいます', 'おきます'],
    examples: [
      {
        verbId: 'cj_taberu',
        en: 'try eating',
        sentenceJp: '納豆を食べてみます。',
        sentenceKana: 'なっとうをたべてみます。',
        sentenceEn: 'I will try eating natto.'
      },
      {
        verbId: 'cj_hanasu',
        en: 'try speaking',
        sentenceJp: '日本語で話してみます。',
        sentenceKana: 'にほんごではなしてみます。',
        sentenceEn: 'I will try speaking in Japanese.'
      },
      {
        verbId: 'cj_iku',
        en: 'try going',
        sentenceJp: '新しいカフェに行ってみます。',
        sentenceKana: 'あたらしいかふぇにいってみます。',
        sentenceEn: 'I will try going to the new cafe.'
      }
    ]
  },
  {
    patternId: 'te_shimaimasu',
    level: 'N4',
    attachGroup: 'te',
    attachForm: 'te',
    blockJp: 'しまいます',
    blockKana: 'しまいます',
    formula: 'Verb(て-form) + しまいます',
    meaningTemplate: 'accidentally / completely [verb]',
    explanation: 'Attach しまいます to the て-form to show regret/accident ("oops, ended up ~ing") or doing something completely.',
    blockDistractors: ['みます', 'おきます', 'います'],
    examples: [
      {
        verbId: 'cj_wasureru',
        en: 'accidentally forget',
        sentenceJp: 'いつも傘を忘れてしまいます。',
        sentenceKana: 'いつもかさをわすれてしまいます。',
        sentenceEn: 'I always accidentally forget my umbrella.'
      },
      {
        verbId: 'cj_taberu',
        en: 'eat it all up',
        sentenceJp: 'ケーキを全部食べてしまいます。',
        sentenceKana: 'けーきをぜんぶたべてしまいます。',
        sentenceEn: 'I end up eating the whole cake.'
      }
    ]
  },
  {
    patternId: 'te_okimasu',
    level: 'N3',
    attachGroup: 'te',
    attachForm: 'te',
    blockJp: 'おきます',
    blockKana: 'おきます',
    formula: 'Verb(て-form) + おきます',
    meaningTemplate: '[verb] in advance',
    explanation: 'Attach おきます to the て-form to mean preparing something ahead of time so it is ready later.',
    blockDistractors: ['しまいます', 'みます', 'います'],
    examples: [
      {
        verbId: 'cj_yoyakusuru',
        en: 'reserve in advance',
        sentenceJp: '旅行の前にホテルを予約しておきます。',
        sentenceKana: 'りょこうのまえにほてるをよやくしておきます。',
        sentenceEn: 'I will book the hotel in advance before the trip.'
      },
      {
        verbId: 'pb_shiraberu',
        en: 'look up in advance',
        sentenceJp: '会議の前に資料を調べておきます。',
        sentenceKana: 'かいぎのまえにしりょうをしらべておきます。',
        sentenceEn: 'I will check the documents in advance before the meeting.'
      },
      {
        verbId: 'pb_kau',
        en: 'buy in advance',
        sentenceJp: '明日までに切符を買っておきます。',
        sentenceKana: 'あしたまでにきっぷをかっておきます。',
        sentenceEn: 'I will buy the tickets in advance by tomorrow.'
      }
    ]
  },

  // ======================== た-FORM BLOCKS ========================
  {
    patternId: 'ta_koto_ga_arimasu',
    level: 'N4',
    attachGroup: 'ta',
    attachForm: 'ta',
    blockJp: 'ことがあります',
    blockKana: 'ことがあります',
    formula: 'Verb(た-form) + ことがあります',
    meaningTemplate: 'have [verb]ed before',
    explanation: 'Attach ことがあります to the plain past (た-form) to talk about past life experiences ("have done ~ before").',
    blockDistractors: ['ほうがいいです', 'ばかりです', 'ことができます'],
    examples: [
      {
        verbId: 'cj_iku',
        en: 'have been / gone before',
        sentenceJp: '北海道へ行ったことがあります。',
        sentenceKana: 'ほっかいどうへいったことがあります。',
        sentenceEn: 'I have been to Hokkaido before.'
      },
      {
        verbId: 'cj_taberu',
        en: 'have eaten before',
        sentenceJp: 'たこ焼きを食べたことがあります。',
        sentenceKana: 'たこやきをたべたことがあります。',
        sentenceEn: 'I have eaten takoyaki before.'
      },
      {
        verbId: 'cj_miru',
        en: 'have seen before',
        sentenceJp: '富士山を見たことがあります。',
        sentenceKana: 'ふじさんをみたことがあります。',
        sentenceEn: 'I have seen Mt. Fuji before.'
      }
    ]
  },
  {
    patternId: 'ta_hou_ga_ii',
    level: 'N4',
    attachGroup: 'ta',
    attachForm: 'ta',
    blockJp: 'ほうがいいです',
    blockKana: 'ほうがいいです',
    formula: 'Verb(た-form) + ほうがいいです',
    meaningTemplate: 'should / had better [verb]',
    explanation: 'For positive advice ("you should ~"), Japanese uses the past plain (た-form) + ほうがいいです.',
    blockDistractors: ['ことがあります', 'ばかりです', 'つもりです'],
    examples: [
      {
        verbId: 'pb_neru',
        en: 'should sleep',
        sentenceJp: '今日は早く寝たほうがいいです。',
        sentenceKana: 'きょうははやくねたほうがいいです。',
        sentenceEn: 'You should go to sleep early today.'
      },
      {
        verbId: 'cj_yoyakusuru',
        en: 'had better reserve',
        sentenceJp: '人気のお店だから予約したほうがいいです。',
        sentenceKana: 'にんきのおみせだからよやくしたほうがいいです。',
        sentenceEn: 'It is a popular restaurant, so you had better make a reservation.'
      },
      {
        verbId: 'pb_yasumu',
        en: 'should rest',
        sentenceJp: '疲れたら少し休んだほうがいいです。',
        sentenceKana: 'つかれたらすこしやすんだほうがいいです。',
        sentenceEn: 'If you are tired, you should rest a bit.'
      }
    ]
  },
  {
    patternId: 'ta_ra',
    level: 'N4',
    attachGroup: 'ta',
    attachForm: 'ta',
    blockJp: 'ら',
    blockKana: 'ら',
    formula: 'Verb(た-form) + ら',
    meaningTemplate: 'if / when [verb]',
    explanation: 'Simply add ら to the た-form (e.g., 着いた → 着いたら) to create the everyday "if / when ~" conditional.',
    blockDistractors: ['ことがあります', 'ほうがいいです', '前に'],
    isClassNote: true,
    examples: [
      {
        verbId: 'pb_tsuku',
        en: 'when (I) arrive',
        sentenceJp: '空港に着いたら、連絡します。',
        sentenceKana: 'くうこうについたら、れんらくします。',
        sentenceEn: 'When I arrive at the airport, I will contact you.'
      },
      {
        verbId: 'pb_owaru',
        en: 'when (it) finishes',
        sentenceJp: '仕事が終わったら、飲みに行きましょう。',
        sentenceKana: 'しごとがおわったら、のみにいきましょう。',
        sentenceEn: 'When work finishes, let\'s go for a drink.'
      },
      {
        verbId: 'cj_kaeru',
        en: 'when (I) get home',
        sentenceJp: '家に帰ったら、すぐお風呂に入ります。',
        sentenceKana: 'いえにかえったら、すぐおふろにはいります。',
        sentenceEn: 'When I get home, I will take a bath right away.'
      },
      {
        verbId: 'pb_tsukau',
        en: 'if (you) use it',
        sentenceJp: 'たくさん使ったらできます。',
        sentenceKana: 'たくさんつかったらできます。',
        sentenceEn: 'If you use it a lot, you can do it.'
      }
    ]
  },
  {
    patternId: 'iadj_kattara',
    level: 'N4',
    attachGroup: 'ta',
    attachForm: 'ta',
    blockJp: 'ら',
    blockKana: 'ら',
    formula: 'い-Adj(かった) + ら',
    meaningTemplate: 'if it is [adj]',
    explanation: 'For い-adjectives, drop い and add かった (past) + ら → かったら ("if it is ~").',
    blockDistractors: ['から', 'けど', 'ほうがいいです'],
    isClassNote: true,
    examples: [
      {
        verbId: 'cj_takai',
        en: 'if it\'s expensive',
        sentenceJp: '高かったら買いません。',
        sentenceKana: 'たかかったらかいません。',
        sentenceEn: 'If it\'s expensive, I won\'t buy it.'
      },
      {
        verbId: 'pb_yasui',
        en: 'if it\'s cheap',
        sentenceJp: '安かったら買います。',
        sentenceKana: 'やすかったらかいます。',
        sentenceEn: 'If it\'s cheap, I\'ll buy it.'
      },
      {
        verbId: 'pb_nemui',
        en: 'if (I\'m) sleepy',
        sentenceJp: '眠かったらコーヒーを飲みます。',
        sentenceKana: 'ねむかったらこーひーをのみます。',
        sentenceEn: 'If I\'m sleepy, I drink coffee.'
      },
      {
        verbId: 'pb_itai',
        en: 'if it hurts',
        sentenceJp: '頭が痛かったら、少し休んでください。',
        sentenceKana: 'あたまがいたかったら、すこしやすんでください。',
        sentenceEn: 'If you have a headache, please rest a little.'
      },
      {
        verbId: 'pb_omoshiroi',
        en: 'if it\'s interesting',
        sentenceJp: '面白かったら、もう一度見ます。',
        sentenceKana: 'おもしろかったら、もういちどみます。',
        sentenceEn: 'If it\'s interesting, I\'ll watch it again.'
      }
    ]
  },
  {
    patternId: 'iadj_kunakattara',
    level: 'N4',
    attachGroup: 'ta',
    attachForm: 'past_neg',
    blockJp: 'ら',
    blockKana: 'ら',
    formula: 'い-Adj(くなかった) + ら',
    meaningTemplate: 'if it is NOT [adj]',
    explanation: 'Negative conditional for い-adjectives: drop い and add くなかった + ら → くなかったら ("if it is not ~").',
    blockDistractors: ['から', 'けど', 'です'],
    isClassNote: true,
    examples: [
      {
        verbId: 'pb_oishii',
        en: 'if it\'s not tasty',
        sentenceJp: 'おいしくなかったら食べません。',
        sentenceKana: 'おいしくなかったらたべません。',
        sentenceEn: 'If it\'s not tasty, I won\'t eat it.'
      },
      {
        verbId: 'cj_takai',
        en: 'if it\'s not expensive',
        sentenceJp: '高くなかったら買いたいです。',
        sentenceKana: 'たかくなかったらかいたいです。',
        sentenceEn: 'If it\'s not expensive, I want to buy it.'
      }
    ]
  },
  {
    patternId: 'naadj_dattara',
    level: 'N4',
    attachGroup: 'ta',
    attachForm: 'ta',
    blockJp: 'ら',
    blockKana: 'ら',
    formula: 'な-Adj / Noun + だった + ら',
    meaningTemplate: 'if [na-adj]',
    explanation: 'For な-adjectives and nouns, form the plain past (だった) and add ら → だったら ("if ~").',
    blockDistractors: ['から', 'けど', 'です'],
    isClassNote: true,
    examples: [
      {
        verbId: 'pb_hima',
        en: 'if (you\'re) free',
        sentenceJp: '暇だったらビールを飲みませんか。',
        sentenceKana: 'ひまだったらびーるをのみませんか。',
        sentenceEn: 'If you\'re free, want to grab a beer?'
      },
      {
        verbId: 'cj_shizuka',
        en: 'if it\'s quiet',
        sentenceJp: '静かだったら、そこで勉強します。',
        sentenceKana: 'しずかだったら、そこでべんきょうします。',
        sentenceEn: 'If it\'s quiet, I\'ll study there.'
      }
    ]
  },
  {
    patternId: 'naadj_janakattara',
    level: 'N4',
    attachGroup: 'ta',
    attachForm: 'past_neg',
    blockJp: 'ら',
    blockKana: 'ら',
    formula: 'な-Adj / Noun + じゃなかった + ら',
    meaningTemplate: 'if NOT [na-adj]',
    explanation: 'Negative conditional for な-adjectives and nouns: plain past negative (じゃなかった) + ら → じゃなかったら.',
    blockDistractors: ['から', 'けど', 'です'],
    isClassNote: true,
    examples: [
      {
        verbId: 'pb_hima',
        en: 'if (you\'re) not free',
        sentenceJp: '暇じゃなかったら、また今度にしましょう。',
        sentenceKana: 'ひまじゃなかったら、またこんどにしましょう。',
        sentenceEn: 'If you\'re not free, let\'s do it another time.'
      }
    ]
  },
  {
    patternId: 'ta_bakari',
    level: 'N3',
    attachGroup: 'ta',
    attachForm: 'ta',
    blockJp: 'ばかりです',
    blockKana: 'ばかりです',
    formula: 'Verb(た-form) + ばかりです',
    meaningTemplate: 'just finished [verb]ing',
    explanation: 'Attach ばかりです to the た-form to say something just happened moments ago (from the speaker\'s feeling).',
    blockDistractors: ['ことがあります', 'ほうがいいです', 'おかげで'],
    examples: [
      {
        verbId: 'cj_taberu',
        en: 'just ate',
        sentenceJp: 'さっき昼ご飯を食べたばかりです。',
        sentenceKana: 'さっきひるごはんをたべたばかりです。',
        sentenceEn: 'I just ate lunch a moment ago.'
      },
      {
        verbId: 'cj_okiru',
        en: 'just woke up',
        sentenceJp: '今起きたばかりです。',
        sentenceKana: 'いまおきたばかりです。',
        sentenceEn: 'I just woke up now.'
      }
    ]
  },
  {
    patternId: 'ta_okagede',
    level: 'N3',
    attachGroup: 'ta',
    attachForm: 'ta',
    blockJp: 'おかげで',
    blockKana: 'おかげで',
    formula: 'Verb(た-form) + おかげで',
    meaningTemplate: 'thanks to [verb]ing',
    explanation: 'Attach おかげで to the た-form to credit a positive reason ("thanks to doing ~").',
    blockDistractors: ['ばかりです', 'ほうがいいです', 'ことがあります'],
    examples: [
      {
        verbId: 'pb_renshuusuru',
        en: 'thanks to practicing',
        sentenceJp: '毎日練習したおかげで、上手になりました。',
        sentenceKana: 'まいにちれんしゅうしたおかげで、じょうずになりました。',
        sentenceEn: 'Thanks to practicing every day, I got good at it.'
      },
      {
        verbId: 'cj_yoyakusuru',
        en: 'thanks to reserving',
        sentenceJp: '予約したおかげで、すぐ座れました。',
        sentenceKana: 'よやくしたおかげで、すぐすわれました。',
        sentenceEn: 'Thanks to making a reservation, we were seated right away.'
      }
    ]
  },

  // ======================== DICTIONARY & ない-FORM BLOCKS ========================
  {
    patternId: 'koto_ga_dekimasu',
    level: 'N4',
    attachGroup: 'dict_nai',
    attachForm: 'dict',
    blockJp: 'ことができます',
    blockKana: 'ことができます',
    formula: 'Verb(Dictionary) + ことができます',
    meaningTemplate: 'can / am able to [verb]',
    explanation: 'Attach ことができます to the dictionary form to express ability ("can do ~") clearly and politely.',
    blockDistractors: ['ことがあります', 'つもりです', '前に'],
    isClassNote: true,
    examples: [
      {
        verbId: 'cj_hanasu',
        en: 'can speak',
        sentenceJp: '日本語を話すことができます。',
        sentenceKana: 'にほんごをはなすことができます。',
        sentenceEn: 'I can speak Japanese.'
      },
      {
        verbId: 'cj_hiku',
        en: 'can play (an instrument)',
        sentenceJp: 'ピアノを弾くことができます。',
        sentenceKana: 'ぴあのをひくことができます。',
        sentenceEn: 'I can play the piano.'
      },
      {
        verbId: 'cj_oyogu',
        en: 'can swim',
        sentenceJp: '私は1キロ泳ぐことができます。',
        sentenceKana: 'わたしはいちきろおよぐことができます。',
        sentenceEn: 'I can swim one kilometer.'
      }
    ]
  },
  {
    patternId: 'mae_ni',
    level: 'N4',
    attachGroup: 'dict_nai',
    attachForm: 'dict',
    blockJp: '前に',
    blockKana: 'まえに',
    formula: 'Verb(Dictionary) + 前に',
    meaningTemplate: 'before [verb]ing',
    explanation: 'Always use the Dictionary form (never past tense!) before 前に, even when talking about the past.',
    blockDistractors: ['つもりです', 'ことができます', 'ようにします'],
    examples: [
      {
        verbId: 'pb_neru',
        en: 'before sleeping',
        sentenceJp: '寝る前に、本を読みます。',
        sentenceKana: 'ねるまえに、ほんをよみます。',
        sentenceEn: 'Before going to sleep, I read a book.'
      },
      {
        verbId: 'cj_dekakeru',
        en: 'before going out',
        sentenceJp: '出かける前に、窓を閉めました。',
        sentenceKana: 'でかけるまえに、まどをしめました。',
        sentenceEn: 'Before going out, I closed the window.'
      },
      {
        verbId: 'cj_taberu',
        en: 'before eating',
        sentenceJp: '食べる前に、手を洗います。',
        sentenceKana: 'たべるまえに、てをあらいます。',
        sentenceEn: 'Before eating, I wash my hands.'
      }
    ]
  },
  {
    patternId: 'tsumori_desu',
    level: 'N4',
    attachGroup: 'dict_nai',
    attachForm: 'dict',
    blockJp: 'つもりです',
    blockKana: 'つもりです',
    formula: 'Verb(Dictionary) + つもりです',
    meaningTemplate: 'plan / intend to [verb]',
    explanation: 'Attach つもりです to the dictionary form to state a firm personal plan or intention.',
    blockDistractors: ['かもしれません', 'ことができます', '前に'],
    examples: [
      {
        verbId: 'cj_iku',
        en: 'plan to go',
        sentenceJp: '夏休みに日本へ行くつもりです。',
        sentenceKana: 'なつやすみににほんへいくつもりです。',
        sentenceEn: 'I plan to go to Japan during summer vacation.'
      },
      {
        verbId: 'pb_kau',
        en: 'intend to buy',
        sentenceJp: '新しいパソコンを買うつもりです。',
        sentenceKana: 'あたらしいぱそこんをかうつもりです。',
        sentenceEn: 'I intend to buy a new computer.'
      }
    ]
  },
  {
    patternId: 'kamo_shiremasen',
    level: 'N4',
    attachGroup: 'dict_nai',
    attachForm: 'dict',
    blockJp: 'かもしれません',
    blockKana: 'かもしれません',
    formula: 'Verb(Dictionary) + かもしれません',
    meaningTemplate: 'might [verb]',
    explanation: 'Attach かもしれません to the plain/dictionary form to express possibility ("might / maybe").',
    blockDistractors: ['つもりです', 'ようにします', 'ことができます'],
    examples: [
      {
        verbId: 'cj_furu',
        en: 'might fall (rain)',
        sentenceJp: '午後から雨が降るかもしれません。',
        sentenceKana: 'ごごからあめがふるかもしれません。',
        sentenceEn: 'It might rain from this afternoon.'
      },
      {
        verbId: 'cj_wasureru',
        en: 'might forget',
        sentenceJp: 'メモしないと忘れるかもしれません。',
        sentenceKana: 'めもしないとわすれるかもしれません。',
        sentenceEn: 'If I don\'t take a note, I might forget.'
      }
    ]
  },
  {
    patternId: 'you_ni_shimasu',
    level: 'N3',
    attachGroup: 'dict_nai',
    attachForm: 'dict',
    blockJp: 'ようにします',
    blockKana: 'ようにします',
    formula: 'Verb(Dictionary) + ようにします',
    meaningTemplate: 'make sure to / try to [verb]',
    explanation: 'Attach ようにします to the dictionary form to express making a conscious effort or habit ("make sure to ~").',
    blockDistractors: ['かもしれません', 'つもりです', 'ことができます'],
    examples: [
      {
        verbId: 'cj_okiru',
        en: 'make sure to wake up',
        sentenceJp: '毎日七時に起きるようにします。',
        sentenceKana: 'まいにちしちじにおきるようにします。',
        sentenceEn: 'I make sure to wake up at 7 o\'clock every day.'
      },
      {
        verbId: 'cj_toru',
        en: 'make sure to take (notes)',
        sentenceJp: '大事なことはメモを取るようにします。',
        sentenceKana: 'だいじなことはめもをとるようにします。',
        sentenceEn: 'I make sure to take notes on important things.'
      }
    ]
  },
  {
    patternId: 'nai_de_kudasai',
    level: 'N5',
    attachGroup: 'dict_nai',
    attachForm: 'nai',
    blockJp: 'でください',
    blockKana: 'でください',
    formula: 'Verb(ない-form) + でください',
    meaningTemplate: "please don't [verb]",
    explanation: 'Attach でください to the plain negative (ない-form) to politely ask someone NOT to do something.',
    blockDistractors: ['といけません', 'ください', 'もいいですか'],
    examples: [
      {
        verbId: 'cj_wasureru',
        en: "please don't forget",
        sentenceJp: 'パスポートを忘れないでください。',
        sentenceKana: 'ぱすぽーとをわすれないでください。',
        sentenceEn: "Please don't forget your passport."
      },
      {
        verbId: 'cj_toru',
        en: "please don't take (photos)",
        sentenceJp: 'ここで写真を撮らないでください。',
        sentenceKana: 'ここでしゃしんをとらないでください。',
        sentenceEn: "Please don't take photos here."
      }
    ]
  },
  {
    patternId: 'nai_to_ikemasen',
    level: 'N4',
    attachGroup: 'dict_nai',
    attachForm: 'nai',
    blockJp: 'といけません',
    blockKana: 'といけません',
    formula: 'Verb(ない-form) + といけません',
    meaningTemplate: 'must / have to [verb]',
    explanation: 'Attach といけません to the ない-form to express obligation ("must / have to ~").',
    blockDistractors: ['でください', 'つもりです', 'かもしれません'],
    isClassNote: true,
    examples: [
      {
        verbId: 'cj_houkokusuru',
        en: 'must report',
        sentenceJp: '今日中に部長に報告しないといけません。',
        sentenceKana: 'きょうじゅうにぶちょうにほうこくしないといけません。',
        sentenceEn: 'I must report to the manager before the end of today.'
      },
      {
        verbId: 'cj_oboeru',
        en: 'have to memorize',
        sentenceJp: '試験までにこの単語を覚えないといけません。',
        sentenceKana: 'しけんまでにこのたんごをおぼえないといけません。',
        sentenceEn: 'I have to memorize this vocabulary before the exam.'
      }
    ]
  },
  {
    patternId: 'dake',
    level: 'N4',
    attachGroup: 'dict_nai',
    attachForm: 'dict',
    blockJp: 'だけ',
    blockKana: 'だけ',
    formula: 'Verb(Dictionary) + だけ',
    meaningTemplate: 'just [verb] / only have to [verb]',
    explanation: 'Attach だけ to the dictionary form of a verb to mean "just [verb]" (するだけ, 食べるだけ, 飲むだけ, 勉強するだけ).',
    blockDistractors: ['ことができます', 'つもりです', 'かもしれません'],
    isClassNote: true,
    examples: [
      {
        verbId: 'cj_suru',
        en: 'just do',
        sentenceJp: 'お金を払ってするだけです。',
        sentenceKana: 'おかねをはらってするだけです。',
        sentenceEn: 'You just pay money and do it.'
      },
      {
        verbId: 'cj_taberu',
        en: 'just eat',
        sentenceJp: 'もう作ってありますから、食べるだけです。',
        sentenceKana: 'もうつくってありますから、たべるだけです。',
        sentenceEn: 'It is already made, so you just eat.'
      },
      {
        verbId: 'cj_nomu',
        en: 'just drink',
        sentenceJp: '毎日、この薬を飲むだけです。',
        sentenceKana: 'まいにち、このくすりをのむだけです。',
        sentenceEn: 'You just take this medicine every day.'
      },
      {
        verbId: 'pb_benkyousuru',
        en: 'just study',
        sentenceJp: 'あとは毎日勉強するだけです。',
        sentenceKana: 'あとはまいにちべんきょうするだけです。',
        sentenceEn: 'All that\'s left is to just study every day.'
      }
    ]
  },
  {
    patternId: 'nakereba_narimasen',
    level: 'N4',
    attachGroup: 'dict_nai',
    attachForm: 'nai_stem',
    blockJp: 'ければなりません',
    blockKana: 'ければなりません',
    formula: 'Verb(ない-stem) + ければなりません',
    meaningTemplate: 'have to / must [verb]',
    explanation: 'Drop い from the ない-form and attach ければなりません to express obligation ("must / have to ~").',
    blockDistractors: ['くてもいいです', 'でください', 'といけません'],
    isClassNote: true,
    examples: [
      {
        verbId: 'pb_shiru',
        en: 'have to know',
        sentenceJp: 'もっとウェイファーについて知らなければなりません。',
        sentenceKana: 'もっとうぇいふぁーについてしらなければなりません。',
        sentenceEn: 'I have to know more about wafers.'
      },
      {
        verbId: 'pb_benkyousuru',
        en: 'have to study',
        sentenceJp: '毎日、日本語を勉強しなければなりません。',
        sentenceKana: 'まいにち、にほんごをべんきょうしなければなりません。',
        sentenceEn: 'I have to study Japanese every day.'
      },
      {
        verbId: 'cj_iku',
        en: 'have to go',
        sentenceJp: '明日、東京ビッグサイトへ行かなければなりません。',
        sentenceKana: 'あした、とうきょうびっぐさいとへいかなければなりません。',
        sentenceEn: 'I have to go to Tokyo Big Sight tomorrow.'
      }
    ]
  },
  {
    patternId: 'nakute_mo_ii',
    level: 'N4',
    attachGroup: 'dict_nai',
    attachForm: 'nai_stem',
    blockJp: 'くてもいいです',
    blockKana: 'くてもいいです',
    formula: 'Verb(ない-stem) + くてもいいです',
    meaningTemplate: 'don\'t have to [verb]',
    explanation: 'Drop い from the ない-form and attach くてもいいです to say "you don\'t have to ~" (勉強しない → 勉強しなくてもいいです).',
    blockDistractors: ['ければなりません', 'でください', 'かもしれません'],
    isClassNote: true,
    examples: [
      {
        verbId: 'pb_benkyousuru',
        en: 'don\'t have to study',
        sentenceJp: '今日は勉強しなくてもいいです。',
        sentenceKana: 'きょうはべんきょうしなくてもいいです。',
        sentenceEn: 'You don\'t have to study today.'
      },
      {
        verbId: 'pb_kau',
        en: 'don\'t have to buy',
        sentenceJp: '教科書は買わなくてもいいです。',
        sentenceKana: 'きょうかしょはかわなくてもいいです。',
        sentenceEn: 'You don\'t have to buy a textbook.'
      },
      {
        verbId: 'cj_iku',
        en: 'don\'t have to go',
        sentenceJp: '明日は会社へ行かなくてもいいです。',
        sentenceKana: 'あしたはかいしゃへいかなくてもいいです。',
        sentenceEn: 'You don\'t have to go to the office tomorrow.'
      }
    ]
  }
];

/**
 * Builds the flat SRS-trackable deck of phrase block build items.
 * Each item has a stable id like `pb_ni_ikimasu__cj_taberu`.
 */
export function buildPhraseBlockDeck() {
  const deck = [];

  for (const pattern of PHRASE_BLOCK_PATTERNS) {
    // Pre-compute sibling examples so post-answer feedback shows reusable swaps
    const resolvedExamples = pattern.examples
      .map((ex) => {
        const verb = VERB_MAP.get(ex.verbId);
        if (!verb) return null;
        const forms = getVerbAttachmentForms(verb);
        const targetForm = forms[pattern.attachForm];
        return {
          ex,
          verb,
          forms,
          targetForm,
          fullJp: `${targetForm.jp}${pattern.blockJp}`,
          fullKana: `${targetForm.kana}${pattern.blockKana}`
        };
      })
      .filter(Boolean);

    for (const entry of resolvedExamples) {
      const { ex, verb, forms, targetForm, fullJp, fullKana } = entry;

      // Build 4 unique form choices (correct + 3 other forms of the same word)
      const allFormKeys = verb.type.includes('adj')
        ? ['ta', 'past_neg', 'nai', 'te', 'dict']
        : ['stem', 'te', 'ta', 'dict', 'nai'];
      const otherFormKeys = allFormKeys.filter((k) => k !== pattern.attachForm);
      const verbFormOptions = [
        { key: pattern.attachForm, jp: targetForm.jp, kana: targetForm.kana, label: FORM_LABELS[pattern.attachForm] }
      ];
      for (const k of otherFormKeys) {
        const f = forms[k];
        if (!verbFormOptions.some((o) => o.jp === f.jp)) {
          verbFormOptions.push({ key: k, jp: f.jp, kana: f.kana, label: FORM_LABELS[k] });
        }
        if (verbFormOptions.length === 4) break;
      }

      const blockOptions = [...new Set([pattern.blockJp, ...pattern.blockDistractors])].slice(0, 4);

      const siblings = resolvedExamples
        .filter((other) => other.verb.id !== verb.id)
        .map((other) => ({
          jp: other.fullJp,
          kana: other.fullKana,
          en: other.ex.en
        }));

      deck.push({
        id: `pb_${pattern.patternId}__${verb.id}`,
        patternId: pattern.patternId,
        level: pattern.level,
        attachGroup: pattern.attachGroup,
        attachForm: pattern.attachForm,
        attachLabel: FORM_LABELS[pattern.attachForm],
        formula: pattern.formula,
        explanation: pattern.explanation,
        isClassNote: !!(pattern.isClassNote || verb.isClassNote),
        baseJp: verb.jp,
        baseKana: verb.kana,
        baseEn: verb.en,
        en: ex.en,
        verbFormJp: targetForm.jp,
        verbFormKana: targetForm.kana,
        blockJp: pattern.blockJp,
        blockKana: pattern.blockKana,
        fullJp,
        fullKana,
        verbFormOptions,
        blockOptions,
        siblings,
        sentenceJp: ex.sentenceJp,
        sentenceKana: ex.sentenceKana,
        sentenceEn: ex.sentenceEn
      });
    }
  }

  return deck;
}

export const PHRASE_BLOCK_DECK = buildPhraseBlockDeck();
