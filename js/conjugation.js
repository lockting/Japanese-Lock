/**
 * KAGI (鍵) — Japanese Word-Form & Conjugation Engine
 * Covers Ichidan (ru-verbs), Godan (u-verbs), Irregular verbs, い-adjectives, and な-adjectives.
 * Generates targeted conjugation quizzes with realistic trap distractors (e.g., 食べって vs 食べて),
 * pure-kana audio readings, and transformation chains.
 */

export const CONJUGATION_WORDS = [
  // ---- Ichidan (Ru-verbs / 一段動詞) ----
  { id: 'cj_taberu', type: 'ru', level: 'N5', jp: '食べる', kana: 'たべる', romaji: 'taberu', en: 'to eat' },
  { id: 'cj_miru', type: 'ru', level: 'N5', jp: '見る', kana: 'みる', romaji: 'miru', en: 'to see / watch' },
  { id: 'cj_okiru', type: 'ru', level: 'N5', jp: '起きる', kana: 'おきる', romaji: 'okiru', en: 'to wake up', isClassNote: true },
  { id: 'cj_dekakeru', type: 'ru', level: 'N5', jp: '出かける', kana: 'でかける', romaji: 'dekakeru', en: 'to go out', isClassNote: true },
  { id: 'cj_oboeru', type: 'ru', level: 'N4', jp: '覚える', kana: 'おぼえる', romaji: 'oboeru', en: 'to memorize / remember', isClassNote: true },
  { id: 'cj_itameru', type: 'ru', level: 'N4', jp: '炒める', kana: 'いためる', romaji: 'itameru', en: 'to stir-fry', isClassNote: true },
  { id: 'cj_wasureru', type: 'ru', level: 'N4', jp: '忘れる', kana: 'わすれる', romaji: 'wasureru', en: 'to forget', isClassNote: true },
  { id: 'cj_ukeireru', type: 'ru', level: 'N3', jp: '受け入れる', kana: 'うけいれる', romaji: 'ukeireru', en: 'to accept', isClassNote: true },

  // ---- Godan (U-verbs / 五段動詞) — covering every ending row ----
  { id: 'cj_nomu', type: 'u', level: 'N5', jp: '飲む', kana: 'のむ', romaji: 'nomu', en: 'to drink' },
  { id: 'cj_yomu', type: 'u', level: 'N5', jp: '読む', kana: 'よむ', romaji: 'yomu', en: 'to read' },
  { id: 'cj_yobu', type: 'u', level: 'N5', jp: '呼ぶ', kana: 'よぶ', romaji: 'yobu', en: 'to call', isClassNote: true },
  { id: 'cj_kaku', type: 'u', level: 'N5', jp: '書く', kana: 'かく', romaji: 'kaku', en: 'to write' },
  { id: 'cj_hiku', type: 'u', level: 'N4', jp: '弾く', kana: 'ひく', romaji: 'hiku', en: 'to play (piano/guitar)', isClassNote: true },
  { id: 'cj_iku', type: 'u_iku', level: 'N5', jp: '行く', kana: 'いく', romaji: 'iku', en: 'to go (te-form exception!)' },
  { id: 'cj_oyogu', type: 'u', level: 'N5', jp: '泳ぐ', kana: 'およぐ', romaji: 'oyogu', en: 'to swim' },
  { id: 'cj_hanasu', type: 'u', level: 'N5', jp: '話す', kana: 'はなす', romaji: 'hanasu', en: 'to speak' },
  { id: 'cj_matsu', type: 'u', level: 'N5', jp: '待つ', kana: 'まつ', romaji: 'matsu', en: 'to wait' },
  { id: 'cj_au', type: 'u', level: 'N5', jp: '会う', kana: 'あう', romaji: 'au', en: 'to meet', isClassNote: true },
  { id: 'cj_furu', type: 'u', level: 'N5', jp: '降る', kana: 'ふる', romaji: 'furu', en: 'to fall (rain/snow)', isClassNote: true },
  { id: 'cj_kaeru', type: 'u', level: 'N5', jp: '帰る', kana: 'かえる', romaji: 'kaeru', en: 'to return home (tricky u-verb!)', isClassNote: true },
  { id: 'cj_tomaru', type: 'u', level: 'N4', jp: '泊まる', kana: 'とまる', romaji: 'tomaru', en: 'to stay overnight', isClassNote: true },
  { id: 'cj_toru', type: 'u', level: 'N5', jp: '取る', kana: 'とる', romaji: 'toru', en: 'to take / remove', isClassNote: true },

  // ---- Irregular Verbs (不規則動詞) ----
  { id: 'cj_suru', type: 'suru', level: 'N5', jp: 'する', kana: 'する', romaji: 'suru', en: 'to do' },
  { id: 'cj_kuru', type: 'kuru', level: 'N5', jp: '来る', kana: 'くる', romaji: 'kuru', en: 'to come' },
  { id: 'cj_yoyakusuru', type: 'suru', level: 'N4', jp: '予約する', kana: 'よやくする', romaji: 'yoyaku suru', en: 'to reserve', isClassNote: true },
  { id: 'cj_houkokusuru', type: 'suru', level: 'N4', jp: '報告する', kana: 'ほうこくする', romaji: 'houkoku suru', en: 'to report', isClassNote: true },

  // ---- い-Adjectives (い形容詞) ----
  { id: 'cj_takai', type: 'i_adj', level: 'N5', jp: '高い', kana: 'たかい', romaji: 'takai', en: 'tall / expensive', isClassNote: true },
  { id: 'cj_isogashii', type: 'i_adj', level: 'N5', jp: '忙しい', kana: 'いそがしい', romaji: 'isogashii', en: 'busy', isClassNote: true },
  { id: 'cj_samui', type: 'i_adj', level: 'N5', jp: '寒い', kana: 'さむい', romaji: 'samui', en: 'cold (weather)', isClassNote: true },
  { id: 'cj_kowai', type: 'i_adj', level: 'N4', jp: '怖い', kana: 'こわい', romaji: 'kowai', en: 'scary', isClassNote: true },
  { id: 'cj_shoppai', type: 'i_adj', level: 'N4', jp: 'しょっぱい', kana: 'しょっぱい', romaji: 'shoppai', en: 'salty', isClassNote: true },
  { id: 'cj_mezurashii', type: 'i_adj', level: 'N4', jp: '珍しい', kana: 'めずらしい', romaji: 'mezurashii', en: 'rare / unusual', isClassNote: true },
  { id: 'cj_hayai', type: 'i_adj', level: 'N5', jp: '早い', kana: 'はやい', romaji: 'hayai', en: 'early / fast', isClassNote: true },
  { id: 'cj_ii', type: 'i_adj_ii', level: 'N5', jp: 'いい', kana: 'いい', romaji: 'ii', en: 'good (irregular い-adj!)' },

  // ---- な-Adjectives (な形容詞) ----
  { id: 'cj_shizuka', type: 'na_adj', level: 'N5', jp: '静か', kana: 'しずか', romaji: 'shizuka', en: 'quiet', isClassNote: true },
  { id: 'cj_benri', type: 'na_adj', level: 'N5', jp: '便利', kana: 'べんり', romaji: 'benri', en: 'convenient' },
  { id: 'cj_jiyuu', type: 'na_adj', level: 'N4', jp: '自由', kana: 'じゆう', romaji: 'jiyuu', en: 'free / flexible', isClassNote: true },
  { id: 'cj_hen', type: 'na_adj', level: 'N4', jp: '変', kana: 'へん', romaji: 'hen', en: 'strange / weird', isClassNote: true },
  { id: 'cj_suki', type: 'na_adj', level: 'N5', jp: '好き', kana: 'すき', romaji: 'suki', en: 'liked / favorite', isClassNote: true },
  { id: 'cj_genki', type: 'na_adj', level: 'N5', jp: '元気', kana: 'げんき', romaji: 'genki', en: 'energetic / well' }
];

const GODAN_ROWS = {
  う: { a: 'わ', i: 'い', e: 'え', o: 'お', te: 'って', ta: 'った', rule: 'う → い (ます) / わ (ない) / って (て-form)' },
  く: { a: 'か', i: 'き', e: 'け', o: 'こ', te: 'いて', ta: 'いた', rule: 'く → き (ます) / か (ない) / いて (て-form)' },
  ぐ: { a: 'が', i: 'ぎ', e: 'げ', o: 'ご', te: 'いで', ta: 'いだ', rule: 'ぐ → ぎ (ます) / が (ない) / いで (て-form)' },
  す: { a: 'さ', i: 'し', e: 'せ', o: 'そ', te: 'して', ta: 'した', rule: 'す → し (ます) / さ (ない) / して (て-form)' },
  つ: { a: 'た', i: 'ち', e: 'て', o: 'と', te: 'って', ta: 'った', rule: 'つ → ち (ます) / た (ない) / って (て-form)' },
  ぬ: { a: 'な', i: 'に', e: 'ね', o: 'の', te: 'んで', ta: 'んだ', rule: 'ぬ → に (ます) / な (ない) / んで (て-form)' },
  ぶ: { a: 'ば', i: 'び', e: 'べ', o: 'ぼ', te: 'んで', ta: 'んだ', rule: 'ぶ → び (ます) / ば (ない) / んで (て-form)' },
  む: { a: 'ま', i: 'み', e: 'め', o: 'も', te: 'んで', ta: 'んだ', rule: 'む → み (ます) / ま (ない) / んで (て-form)' },
  る: { a: 'ら', i: 'り', e: 'れ', o: 'ろ', te: 'って', ta: 'った', rule: 'Godan る → り (ます) / ら (ない) / って (て-form)' }
};

export const FORM_META = {
  polite: { label: 'Polite (〜ます / 〜です)', short: 'Polite', hint: 'Standard polite speech' },
  te: { label: 'Te-form (〜て / 〜くて / 〜で)', short: 'Te-form', hint: 'Connecting actions, 〜ている, 〜てください' },
  negative: { label: 'Plain Negative (〜ない / 〜くない / 〜じゃない)', short: 'Negative', hint: 'Casual negative & 〜なければなりません' },
  past: { label: 'Plain Past (〜た / 〜かった / 〜だった)', short: 'Past', hint: 'Completed action, 〜たことがあります' },
  past_neg: { label: 'Past Negative (〜なかった / 〜くなかった)', short: 'Past Neg', hint: 'Did not / was not' },
  potential: { label: 'Potential ("Can do")', short: 'Potential', hint: 'Expresses ability ("can ...")' },
  adverb: { label: 'Adverbial (〜く / 〜に)', short: 'Adverb', hint: 'Modifies a verb (e.g., 早く帰る / 静かに話す)' }
};

export const WORD_TYPE_LABELS = {
  ru: 'Ru-verb (一段)',
  u: 'U-verb (五段)',
  u_iku: 'U-verb · Exception',
  suru: 'Irregular (する)',
  kuru: 'Irregular (来る)',
  i_adj: 'い-Adjective',
  i_adj_ii: 'い-Adjective · Exception',
  na_adj: 'な-Adjective'
};

/**
 * Returns all conjugated forms + realistic trap distractors + grammar rules for a word.
 */
export function conjugateWord(word) {
  const { type, jp, kana } = word;

  if (type === 'ru') {
    const sJp = jp.slice(0, -1);
    const sKana = kana.slice(0, -1);
    return {
      polite: {
        jp: `${sJp}ます`, kana: `${sKana}ます`,
        traps: [`${sJp}ります`, `${jp}ます`, `${sJp}います`],
        rule: `Ru-verb (一段): drop る and add ます (${jp} → ${sJp}ます).`
      },
      te: {
        jp: `${sJp}て`, kana: `${sKana}て`,
        traps: [`${sJp}って`, `${jp}て`, `${sJp}んで`],
        rule: `Ru-verb (一段): drop る and add て (${jp} → ${sJp}て — NOT ${sJp}って!).`
      },
      negative: {
        jp: `${sJp}ない`, kana: `${sKana}ない`,
        traps: [`${sJp}らない`, `${jp}ない`, `${sJp}くない`],
        rule: `Ru-verb (一段): drop る and add ない (${jp} → ${sJp}ない).`
      },
      past: {
        jp: `${sJp}た`, kana: `${sKana}た`,
        traps: [`${sJp}った`, `${jp}た`, `${sJp}んだ`],
        rule: `Ru-verb (一段): drop る and add た (${jp} → ${sJp}た — NOT ${sJp}った!).`
      },
      past_neg: {
        jp: `${sJp}なかった`, kana: `${sKana}なかった`,
        traps: [`${sJp}らなかった`, `${sJp}くなかった`, `${sJp}ないかった`],
        rule: `Ru-verb past negative: take 〜ない, replace い with かった (${sJp}ない → ${sJp}なかった).`
      },
      potential: {
        jp: `${sJp}られる`, kana: `${sKana}られる`,
        traps: [`${sJp}れる`, `${sJp}える`, `${jp}られる`],
        rule: `Ru-verb potential ("can do"): drop る and add られる (${jp} → ${sJp}られる).`
      }
    };
  }

  if (type === 'u' || type === 'u_iku') {
    const last = jp.slice(-1);
    const sJp = jp.slice(0, -1);
    const sKana = kana.slice(0, -1);
    const row = GODAN_ROWS[last];
    const isIku = type === 'u_iku';
    const teEnd = isIku ? 'って' : row.te;
    const taEnd = isIku ? 'った' : row.ta;
    const teTrap = isIku
      ? [`${sJp}いて`, `${sJp}て`, `${sJp}んで`]
      : [
          `${sJp}て`,
          teEnd === 'って' ? `${sJp}んで` : `${sJp}って`,
          teEnd === 'いて' ? `${sJp}いで` : `${sJp}いて`
        ];
    const taTrap = isIku
      ? [`${sJp}いた`, `${sJp}た`, `${sJp}んだ`]
      : [
          `${sJp}た`,
          taEnd === 'った' ? `${sJp}んだ` : `${sJp}った`,
          taEnd === 'いた' ? `${sJp}いだ` : `${sJp}いた`
        ];

    return {
      polite: {
        jp: `${sJp}${row.i}ます`, kana: `${sKana}${row.i}ます`,
        traps: [`${sJp}ます`, `${sJp}${row.e}ます`, `${sJp}${row.a}ます`],
        rule: `U-verb (五段): shift ${last} → ${row.i}-stem + ます (${jp} → ${sJp}${row.i}ます).`
      },
      te: {
        jp: `${sJp}${teEnd}`, kana: `${sKana}${teEnd}`,
        traps: teTrap,
        rule: isIku
          ? `Famous exception! 行く uses って instead of いて (${jp} → 行って).`
          : `U-verb (五段) te-form: ${row.rule} (${jp} → ${sJp}${teEnd}).`
      },
      negative: {
        jp: `${sJp}${row.a}ない`, kana: `${sKana}${row.a}ない`,
        traps: [`${sJp}ない`, `${sJp}${row.i}ない`, `${sJp}${row.e}ない`],
        rule: `U-verb (五段) negative: shift ${last} → ${row.a}-stem + ない (${jp} → ${sJp}${row.a}ない).`
      },
      past: {
        jp: `${sJp}${taEnd}`, kana: `${sKana}${taEnd}`,
        traps: taTrap,
        rule: isIku
          ? `Famous exception! 行く uses った instead of いた (${jp} → 行った).`
          : `U-verb (五段) past: same sound change as te-form, swap て→た / で→だ (${jp} → ${sJp}${taEnd}).`
      },
      past_neg: {
        jp: `${sJp}${row.a}なかった`, kana: `${sKana}${row.a}なかった`,
        traps: [`${sJp}なかった`, `${sJp}${row.i}なかった`, `${sJp}${row.a}ないかった`],
        rule: `U-verb past negative: take ${sJp}${row.a}ない and change い → かった (${sJp}${row.a}なかった).`
      },
      potential: {
        jp: `${sJp}${row.e}る`, kana: `${sKana}${row.e}る`,
        traps: [`${sJp}${row.i}れる`, `${sJp}られる`, `${sJp}${row.a}れる`],
        rule: `U-verb potential ("can do"): shift ${last} → ${row.e}-stem + る (${jp} → ${sJp}${row.e}る).`
      }
    };
  }

  if (type === 'suru') {
    const preJp = jp.slice(0, -2);
    const preKana = kana.slice(0, -2);
    return {
      polite: {
        jp: `${preJp}します`, kana: `${preKana}します`,
        traps: [`${preJp}すります`, `${preJp}すます`, `${preJp}せます`],
        rule: `Irregular する verb: する → します (${jp} → ${preJp}します).`
      },
      te: {
        jp: `${preJp}して`, kana: `${preKana}して`,
        traps: [`${preJp}すって`, `${preJp}すて`, `${preJp}しって`],
        rule: `Irregular する verb te-form: する → して (${jp} → ${preJp}して).`
      },
      negative: {
        jp: `${preJp}しない`, kana: `${preKana}しない`,
        traps: [`${preJp}すらない`, `${preJp}さない`, `${preJp}すない`],
        rule: `Irregular する verb negative: する → しない (${jp} → ${preJp}しない).`
      },
      past: {
        jp: `${preJp}した`, kana: `${preKana}した`,
        traps: [`${preJp}すった`, `${preJp}すた`, `${preJp}しった`],
        rule: `Irregular する verb past: する → した (${jp} → ${preJp}した).`
      },
      past_neg: {
        jp: `${preJp}しなかった`, kana: `${preKana}しなかった`,
        traps: [`${preJp}すらなかった`, `${preJp}さなかった`, `${preJp}しないかった`],
        rule: `Irregular する past negative: しない → しなかった (${preJp}しなかった).`
      },
      potential: {
        jp: `${preJp}できる`, kana: `${preKana}できる`,
        traps: [`${preJp}される`, `${preJp}しられる`, `${preJp}せられる`],
        rule: `Irregular する potential ("can do"): する completely changes to できる (${preJp}できる)!`
      }
    };
  }

  if (type === 'kuru') {
    return {
      polite: {
        jp: '来ます', kana: 'きます',
        traps: ['くります', 'こます', 'くます'],
        rule: 'Irregular 来る (kuru): reading shifts to き → 来ます (きます).'
      },
      te: {
        jp: '来て', kana: 'きて',
        traps: ['くって', 'こて', 'きって'],
        rule: 'Irregular 来る (kuru) te-form: 来て (きて).'
      },
      negative: {
        jp: '来ない', kana: 'こない',
        traps: ['きない', 'くらない', 'くない'],
        rule: 'Irregular 来る (kuru) negative: reading shifts to こ → 来ない (こない)!'
      },
      past: {
        jp: '来た', kana: 'きた',
        traps: ['くった', 'こた', 'きった'],
        rule: 'Irregular 来る (kuru) past: 来た (きた).'
      },
      past_neg: {
        jp: '来なかった', kana: 'こなかった',
        traps: ['きなかった', 'くらなかった', 'くなかった'],
        rule: 'Irregular 来る (kuru) past negative: 来ない → 来なかった (こなかった).'
      },
      potential: {
        jp: '来られる', kana: 'こられる',
        traps: ['きられる', 'くれる', 'くられる'],
        rule: 'Irregular 来る (kuru) potential: 来られる (こられる).'
      }
    };
  }

  if (type === 'i_adj' || type === 'i_adj_ii') {
    const isIi = type === 'i_adj_ii';
    const sJp = isIi ? 'よ' : jp.slice(0, -1);
    const sKana = isIi ? 'よ' : kana.slice(0, -1);
    return {
      polite: {
        jp: `${jp}です`, kana: `${kana}です`,
        traps: [`${sJp}ます`, `${sJp}です`, `${jp}だ`],
        rule: `い-Adjective polite: simply add です (${jp} → ${jp}です).`
      },
      te: {
        jp: `${sJp}くて`, kana: `${sKana}くて`,
        traps: [`${jp}て`, `${sJp}って`, `${jp}で`],
        rule: isIi
          ? 'Irregular いい reverts to its original stem よ → よくて!'
          : `い-Adjective te-form: drop い and add くて (${jp} → ${sJp}くて).`
      },
      negative: {
        jp: `${sJp}くない`, kana: `${sKana}くない`,
        traps: [`${jp}じゃない`, `${jp}ない`, isIi ? 'いくない' : `${sJp}ない`],
        rule: isIi
          ? 'Irregular いい reverts to stem よ → よくない (NOT いくない!).'
          : `い-Adjective negative: drop い and add くない (${jp} → ${sJp}くない).`
      },
      past: {
        jp: `${sJp}かった`, kana: `${sKana}かった`,
        traps: [`${jp}だった`, `${jp}た`, isIi ? 'いかった' : `${sJp}った`],
        rule: isIi
          ? 'Irregular いい reverts to stem よ → よかった (NOT いかった!).'
          : `い-Adjective past: drop い and add かった (${jp} → ${sJp}かった).`
      },
      past_neg: {
        jp: `${sJp}くなかった`, kana: `${sKana}くなかった`,
        traps: [`${jp}じゃなかった`, `${sJp}なかった`, `${sJp}くないかった`],
        rule: isIi
          ? 'Irregular いい past negative: よくない → よくなかった.'
          : `い-Adjective past negative: drop い and add くなかった (${jp} → ${sJp}くなかった).`
      },
      adverb: {
        jp: `${sJp}く`, kana: `${sKana}く`,
        traps: [`${jp}に`, `${sJp}に`, `${jp}く`],
        rule: isIi
          ? 'Irregular いい adverb ("well / often"): よく!'
          : `い-Adjective → adverb: drop い and add く (${jp} → ${sJp}く).`
      }
    };
  }

  // na_adj (な形容詞)
  return {
    polite: {
      jp: `${jp}です`, kana: `${kana}です`,
      traps: [`${jp}なです`, `${jp}ます`, `${jp}いです`],
      rule: `な-Adjective polite: attach です directly without な (${jp} → ${jp}です).`
    },
    te: {
      jp: `${jp}で`, kana: `${kana}で`,
      traps: [`${jp}くて`, `${jp}なて`, `${jp}って`],
      rule: `な-Adjective te-form (connecting): attach で (${jp} → ${jp}で).`
    },
    negative: {
      jp: `${jp}じゃない`, kana: `${kana}じゃない`,
      traps: [`${jp}くない`, `${jp}なない`, `${jp}ない`],
      rule: `な-Adjective negative: attach じゃない (polite: じゃありません) — NOT くない!`
    },
    past: {
      jp: `${jp}だった`, kana: `${kana}だった`,
      traps: [`${jp}かった`, `${jp}なだった`, `${jp}た`],
      rule: `な-Adjective past: attach だった (polite: でした) — NOT かった!`
    },
    past_neg: {
      jp: `${jp}じゃなかった`, kana: `${kana}じゃなかった`,
      traps: [`${jp}くなかった`, `${jp}なかった`, `${jp}じゃないかった`],
      rule: `な-Adjective past negative: attach じゃなかった (polite: じゃありませんでした).`
    },
    adverb: {
      jp: `${jp}に`, kana: `${kana}に`,
      traps: [`${jp}く`, `${jp}な`, `${jp}で`],
      rule: `な-Adjective → adverb: attach に (${jp} → ${jp}に, e.g., 静かに話す).`
    }
  };
}

/**
 * Generates the flat list of SRS-trackable conjugation drill items.
 * Each item has a stable id like `cj_taberu__te` so Grammar SRS tracks every word+form pair!
 */
export function buildConjugationDeck() {
  const deck = [];
  for (const word of CONJUGATION_WORDS) {
    const forms = conjugateWord(word);
    const isAdj = word.type.includes('adj');
    const targetFormKeys = isAdj
      ? ['te', 'negative', 'past', 'past_neg', 'adverb']
      : ['polite', 'te', 'negative', 'past', 'past_neg', 'potential'];

    for (const formKey of targetFormKeys) {
      const f = forms[formKey];
      if (!f) continue;
      const options = [...new Set([f.jp, ...(f.traps || [])])].slice(0, 4);
      deck.push({
        id: `${word.id}__${formKey}`,
        wordId: word.id,
        level: word.level,
        wordType: word.type,
        wordGroup: isAdj ? (word.type === 'na_adj' ? 'na_adj' : 'i_adj') : 'verb',
        formKey,
        formLabel: FORM_META[formKey].label,
        formShort: FORM_META[formKey].short,
        formHint: FORM_META[formKey].hint,
        baseJp: word.jp,
        baseKana: word.kana,
        baseRomaji: word.romaji,
        en: word.en,
        isClassNote: !!word.isClassNote,
        answerJp: f.jp,
        answerKana: f.kana,
        options,
        rule: f.rule,
        chain: isAdj
          ? [word.jp, forms.polite.jp, forms.te.jp, forms.negative.jp, forms.past.jp]
          : [word.jp, forms.polite.jp, forms.te.jp, forms.past.jp, forms.negative.jp]
      });
    }
  }
  return deck;
}

export const CONJUGATION_DECK = buildConjugationDeck();
