// Remove import artifacts at the presentation boundary. Never rewrite the source
// books. Use this same normalization for the reader, search and audio build.
const nivCaptions = {
  '2ki.20.21': 'Hezekiah’s Tunnel and Water Projects',
  'neh.1.2': 'The Murashu Texts and the Elephantine Papyri',
  'psa.23.3': 'God as Shepherd',
  'lam.3.38': 'Lamentations and Acrostics',
  'eph.6.8': 'Why There Wasn’t a Massive Slave Revolt in the First Century',
  'rev.7.16': 'The Church and the Tribulation',
  'rev.11.10': 'The Trumpet and Bowl Judgments and the Egyptian Plagues',
};

// Some quotation boundaries lost a space during the original import.
// Only address known words in their original verses. A reader's corrected
// edition and ordinary compound words elsewhere must pass through untouched.
const quotationSeams = {
  '1co.3.20':["reasonings of"],
  '1co.9.9':["ox while"],
  '1co.15.54':["up in"],
  '1pe.1.24':["glory like"],
  '1pe.2.3':["tasted that"],
  '1pe.2.22':["deceit was"],
  '1pe.2.24':["wounds you"],
  '1pe.3.10':["the one"],
  '1pe.3.11':["away from","peace and"],
  'act.2.31':["He was"],
  'act.7.37':["God will"],
  'eph.4.8':["ascended on"],
  'gal.3.11':["live by"],
  'heb.1.7':["servants a"],
  'heb.10.38':["one will"],
  'jhn.2.17':["consume me","Zeal for"],
  'jhn.12.38':["arm of"],
  'jhn.12.40':["blinded their"],
  'jhn.13.18':["bread has"],
  'luk.4.8':["serve him"],
  'luk.10.27':["God with"],
  'luk.19.38':["King who"],
  'mat.4.6':["angels orders"],
  'mat.5.31':["divorces his"],
  'mat.15.8':["people honors"],
  'mat.18.16':["testimony of"],
  'mat.21.16':["prepared praise"],
  'mrk.1.2':["messenger ahead"],
  'mrk.7.7':["teaching as"],
  'mrk.10.6':["God made"],
  'mrk.10.7':["leave his"],
  'mrk.11.9':["name of"],
  'mrk.11.17':["house will","prayer for"],
  'mrk.12.10':["The stone"],
  'mrk.12.19':["wife and"],
  'mrk.12.26':["Abraham and","Isaac and","I am"],
  'mrk.12.29':["Lord our","Lord is"],
  'mrk.12.30':["God with","Love the"],
  'mrk.12.31':["neighbor as"],
  'mrk.12.36':["Lord declared"],
  'mrk.14.62':["clouds of","Man seated"],
  'mrk.15.26':["KING OF"],
  'rev.2.27':["rule them"],
  'rom.9.29':["Hosts had"],
  'rom.10.15':["beautiful are"],
  'rom.15.12':["Jesse will"],
};

function once(text) {
  // The importer repeated an entire verse, including its punctuation.
  // Preserve intentional repetition within the text of an individual verse.
  const half = Math.floor(text.length / 2);
  return text[half] === ' ' && text.slice(0, half) === text.slice(half + 1)
    ? text.slice(0, half) : text;
}

export function cleanBook(tr, book, chapters) {
  if (!['BSB', 'NIV', 'NRSV', 'NHEB', 'CSB', 'NLT', 'NASB'].includes(tr)) return chapters;
  return chapters.map((chapter, i) => {
    const result = chapter.map((verse, j) => {
      const key = book + '.' + (i + 1) + '.' + (j + 1);
      if (tr === 'NIV' && book === '1ch' && i === 28) verse = once(verse);
      if (tr === 'NRSV' && book === 'jer' && i >= 15 && i <= 33) verse = once(verse);
      switch (tr) {
        case 'BSB':
          return key === 'jdg.16.14' ? verse.replace('web.Then', 'web. Then') : verse;
        case 'NIV': {
          const text = verse.replace(/(?:^|\s)(?:Photo\b|In-Text Maps:|Charts:|Models:).*$/, '').trim();
          const caption = nivCaptions[key];
          return caption && text.endsWith(' ' + caption) ? text.slice(0, -caption.length - 1) : text;
        }
        case 'NHEB':
          if (key === 'exo.10.15') verse = verse.replace('destroyed,and', 'destroyed, and');
          if (key === 'mrk.10.52') verse = verse.replace('himon the road', 'him on the road');
          return (key === 'rev.14.1' ? verse.replace(/^4I /, 'I ') : verse).replace(/ (['’]s)\b/g, '$1');
        case 'NASB':
          // A line from another verse overwrote a fragment in each of these imports.
          // Compare the New American Standard Bible 1995 at the links below.
          // https://www.biblegateway.com/passage/?search=Nehemiah+12%3A46&version=NASB1995
          if (key === 'neh.12.46') return verse.replace('acast lots for the supply of woodre were]', 'and Asaph, in ancient times, [there were]');
          // https://www.biblegateway.com/passage/?search=Ezekiel+13%3A15-17&version=NASB1995
          if (key === 'ezk.13.15') return verse.replace('willre the living beings that I saw nd', "will say to you, 'The wall is gone and");
          return key === 'jer.12.15' ? verse.replace('I wFol bring', 'I will bring') : verse;
        case 'NRSV':
          if (key === 'jer.26.1') verse = verse.replace('thebeginning', 'the beginning');
          if (key === '2ch.8.1') verse = verse.replace('theend', 'the end');
          return verse.replace(/^\. /, '').replace(/\. ORD$/, '.');
        case 'CSB': {
          let text = verse.replace(/\u200b/g, '').replace(/([A-Za-z][,;:.!?])(?=[A-Za-z])/g, '$1 ');
          for (const phrase of quotationSeams[key] || []) {
            text = text.replace(new RegExp('\\b' + phrase.replace(' ', '') + '\\b', 'g'), phrase);
          }
          return text;
        }
        case 'NLT':
          if (key === 'mrk.2.12') return verse.replace('onlookers.They', 'onlookers. They');
          if (key === 'psa.119.152') return verse.replace('119Resh', 'Resh');
          if (book === 'ezk' && [45, 48].includes(i + 1)) return verse.replace(/\b([1368])([12]\/3)\b/g, '$1 $2');
      }
      return verse;
    });
    // This edition numbers the last sentence of Revelation 12 separately.
    // Keep its complete text at the end of verse 17 so note and word IDs
    // never spill into the next chapter in Emmaus's shared verse table.
    if (tr === 'NHEB' && book === 'rev' && i === 11 && result.length === 18) {
      result.splice(16, 2, result.slice(16).filter(Boolean).join(' '));
    }
    if (tr === 'NHEB' && book === '3jn' && result.length === 15 && !result[14]) result.pop();
    return result;
  });
}

// A different edition on a private device must never reuse a pre-rendered
// reading accidentally. Fingerprint the exact normalized array including gaps.
export function editionKey(verses) {
  const s = JSON.stringify(verses);
  let n = 2166136261;
  for (let i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619);
  return (n >>> 0).toString(36);
}
