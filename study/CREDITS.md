# Parallel Bible readings in Emmaus

## Arabic

Smith and Van Dyck’s translation, 1865. Tagged text from TTArabicSVD 4.0.1. Arabic text preparation, formatting and diacritics by Arabic Bible Outreach Ministry. Translation tags by STEPBible.org. The original work by STEPBible.org, and Arabic Bible Outreach Ministry, is available for free at [STEPBible Arabic Bibles](https://github.com/STEPBible/STEPBible-Data/tree/master/Tagged-Bibles/Arabic%20Bibles). The data as adapted here retains [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).

Emmaus groups the Arabic phrases and source tags by passage and reindexes the alignments for the Greek, Hebrew and Aramaic texts in the reader. The program uses the original word numbers, lexical identifiers, forms and surrounding text to distinguish repeated occurrences. In passages with different verse divisions it combines or splits lines and identifies the source reference. Some source words have no separate Arabic expression. Where a match is uncertain or the editions follow different readings, the reader leaves the phrase unmarked.

The Arabic part of each JSON file, keyed by `ar`, contains a list of chapters. Each verse holds a phrase list, the corresponding source-token index and, when needed, an Arabic reference label. A positive index points to a one-based Arabic phrase. Negative values mark a shared phrase. Lists preserve multiple matches. Zero means the alignment has no separate Arabic rendering. A null entry means the source word could not be matched confidently.

## Hebrew

The Hebrew New Testament in `he` is the [Modern Hebrew Bible, eBible.org](https://ebible.org/Bible/details.php?id=heb), public domain. It appears as a translation alongside the Greek source. Text in joined verses is accompanied by its range. The reader indicates where a verse has been renumbered and marks two damaged forms with an ellipsis in brackets.

## English word order

The English reading order for BSB uses the [Berean Bible translation tables](https://berean.bible/downloads.htm), public domain. KJV phrase boundaries and word tags are adapted from the [CrossWire KJV](https://wiki.crosswire.org/CrossWire_KJV), © 2003–2023 CrossWire Bible Society. Source locators preserve phrase boundaries where possible and match this reader's spelling, numbering, and source vocabulary.

English position tags for ESV are adapted for noncommercial use from TTESV 1.1 by Tyndale House, Cambridge and STEPBible.org, part of [STEPBible Data](https://stepbible.github.io/STEPBible-Data/), [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). The adaptation projects word positions into this reader's source order and keeps positions corroborated by its English vocabulary. The tag license concerns the tags only. Translation rights remain with their respective owners.

Examples use the same identifier in other passages. Differences in English or Arabic wording do not by themselves prove a difference in meaning.

## Word divisions in the Old Testament

The written parts, glosses, and grammar in `parts` are adapted from the [Translators Amalgamated Hebrew Old Testament](https://github.com/STEPBible/STEPBible-Data/tree/master/Translators%20Amalgamated%20OT%2BNT), STEPBible.org, Tyndale House, Cambridge, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Emmaus indexes the divisions by occurrence, omits cantillation, reorders English labels on Aramaic articles into spelling order, resolves one internal separator in 1 Chronicles 27 and supplies a connector label in Esther 5. Its short explanations are editorial. The forms show how a word is written in this passage. They are not proposed etymologies.

## Arabic expression lookup

The `ar-words` index groups 430,238 tagged links from TTArabicSVD by Arabic spelling. It retains the original verse and word locations and omits vocalization and elongation marks from the search keys. Some Arabic expressions represent more than one source word. The index shares the [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) license and attribution of the Arabic text above.

## Arabic phrase comparisons

The files in `ar-usage/` group Van Dyck spellings by the exact STEPBible source tag using the linked Arabic text credited above. These derived frequencies, normalized spellings and example references are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Each count represents a tagged occurrence in the source text. A shared translation phrase can appear under several words. Prefixes are retained while vowel marks are ignored.
