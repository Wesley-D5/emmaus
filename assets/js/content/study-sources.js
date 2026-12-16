import {STUDY_LINKS} from './study-links.js';
// Each text in the study collection retains its own license and attribution.
const license='https://creativecommons.org/licenses/by-sa/4.0/';
const attribution='Adapted from Tyndale Open Study Notes. The original work by Tyndale House Publishers is available for free at http://www.tyndaleopenresources.com.';
const crosswire='https://crosswire.org/sword/modules/ModInfo.jsp?modName=';
export const SOURCES={
  tyndale:{name:'Tyndale Open Study Notes',short:'Study notes',period:'2022',voice:'Contemporary Christian',href:'https://tyndaleopenresources.com/',
    credit:'© 2022 Tyndale House Publishers. '+attribution+' Emmaus groups excerpts by passage, removes markup and separates paragraphs. Cross-references and verse numbers follow the original edition.',license},
  notes:{name:'Translation notes',short:'Translation',period:'2026',voice:'For Bible translators',href:'https://git.door43.org/unfoldingWord/en_tn/releases/tag/v93',
    credit:'© 2026 unfoldingWord. The original work by unfoldingWord is available from https://www.unfoldingword.org/utn. Adapted from release 93. Verse notes are selected, reformatted and indexed by the quoted original words. Phrases can reflect a different English edition.',license},
  rashi:{name:'Rashi',short:'Rashi',period:'11th century',voice:'Jewish commentary',href:'https://www.sefaria.org/Rashi_on_Genesis.1.1?lang=bi&with=About',
    credit:'Commentary on the Torah by Rabbi Shlomo Yitzchaki. English translation by M. Rosenbaum and A. M. Silbermann, 1929–1934, digitized by Sefaria. Public domain. Links use the Hebrew verse numbering.'},
  calvin:{name:'John Calvin',short:'Calvin',period:'16th century',voice:'Reformed commentary',href:crosswire+'CalvinCommentaries',
    credit:'Commentaries of John Calvin, English translation. Verse excerpts via CrossWire, CalvinCommentaries 1.1, public domain. Original wording retained with notes and formatting removed.'},
  henry:{name:'Matthew Henry’s Concise Commentary',short:'Henry',period:'18th-century tradition',voice:'English devotional',href:crosswire+'MHCC',
    credit:'Matthew Henry’s Concise Commentary on the Whole Bible. Text via CrossWire, MHCC 2.0, public domain. Excerpts grouped by the original passage, with presentation markup and outlines removed.'},
  clarke:{name:'Adam Clarke',short:'Clarke',period:'Early 19th century',voice:'Methodist commentary',href:crosswire+'Clarke',
    credit:'Adam Clarke’s Commentary and Critical Notes on the Bible. Selected notes and chapter summaries via CrossWire, Clarke 2.0, public domain. Chapter introductions are labeled separately. Presentation markup and footnotes removed.'},
  jfb:{name:'Jamieson, Fausset & Brown',short:'JFB',period:'1871',voice:'Protestant commentary',href:crosswire+'JFB',
    credit:'Robert Jamieson, A. R. Fausset and David Brown, Commentary Critical and Explanatory on the Whole Bible (1871). Selected notes via CrossWire, JFB 3.0, public domain. Presentation markup, prefaces and footnotes removed.'},
  emmaus:{name:'Emmaus reading notes',short:'Emmaus',period:'2026',voice:'Guided reading',original:true,
    credit:'An original Emmaus exercise based on the passage. The question invites you to test an observation against nearby verses.'},
  wesley:{name:'John Wesley',short:'Wesley',period:'18th century',voice:'Methodist commentary',href:crosswire+'Wesley',
    credit:'John Wesley’s Notes on the Bible. Text via CrossWire, Wesley 2.0, public domain. Presentation markup and footnotes removed.'}
};
export const REFERENCES={
  ...STUDY_LINKS,
  john1:['USCCB · Notes on John 1','https://bible.usccb.org/bible/john/1'],
  net1:['NET · Translation notes on John 1:1','https://classic.net.bible.org/passage.php?passage=Joh+1%3A1'],
  nicea:['USCCB · The creed and the Son','https://www.usccb.org/prayer-and-worship/the-mass/order-of-mass/liturgy-of-the-word/consubstantial-with-the-father'],
  jw1:['New World Translation · John 1','https://www.jw.org/en/library/bible/study-bible/books/john/1/'],
  chrysostom:['John Chrysostom · Homily 4 on John','https://www.newadvent.org/fathers/240104.htm'],
  mark16:['USCCB · Manuscripts and Mark 16','https://bible.usccb.org/bible/mark/16'],
  step:['STEPBible · Text and language data','https://github.com/STEPBible/STEPBible-Data']
};
