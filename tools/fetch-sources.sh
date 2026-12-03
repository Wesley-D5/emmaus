#!/usr/bin/env bash
# Downloads the open source data Emmaus is built from, then rebuilds data/.
# You only need this to regenerate the data: the built files are already in the repository.
#   bash tools/fetch-sources.sh [raw-dir]        (default: ./.raw, about 250 MB)
set -euo pipefail
RAW="${1:-.raw}"
mkdir -p "$RAW/text" "$RAW/step" "$RAW/xref"

echo "» translations (scrollmapper/bible_databases, public domain texts)"
for t in BSB KJV ASV YLT NHEB; do
  curl -fsSL "https://raw.githubusercontent.com/scrollmapper/bible_databases/master/formats/json/$t.json" -o "$RAW/text/$t.json"
done

echo "» Hebrew, Greek and lexicons (STEPBible Data, Tyndale House Cambridge, CC BY 4.0)"
STEP="https://raw.githubusercontent.com/STEPBible/STEPBible-Data/master"
get() { curl -fsSL "$STEP/$(python3 -c 'import sys,urllib.parse; print(urllib.parse.quote(sys.argv[1]))' "$1")" -o "$RAW/step/$2"; }
A="Translators Amalgamated OT+NT"
get "$A/TAHOT Gen-Deu - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt" TAHOT-1.txt
get "$A/TAHOT Jos-Est - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt" TAHOT-2.txt
get "$A/TAHOT Job-Sng - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt" TAHOT-3.txt
get "$A/TAHOT Isa-Mal - Translators Amalgamated Hebrew OT - STEPBible.org CC BY.txt" TAHOT-4.txt
get "$A/TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt" TAGNT-1.txt
get "$A/TAGNT Act-Rev - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt" TAGNT-2.txt
get "Lexicons/TBESH - Translators Brief lexicon of Extended Strongs for Hebrew - STEPBible.org CC BY.txt" TBESH.txt
get "Lexicons/TBESG - Translators Brief lexicon of Extended Strongs for Greek - STEPBible.org CC BY.txt" TBESG.txt

echo "» cross-references (OpenBible.info, CC BY)"
curl -fsSL "https://a.openbible.info/data/cross-references.zip" -o "$RAW/xref/cross-references.zip"
unzip -oq "$RAW/xref/cross-references.zip" -d "$RAW/xref"

echo "» building data/"
node "$(dirname "$0")/build-data.mjs" "$RAW"
node "$(dirname "$0")/build-precache.mjs"
