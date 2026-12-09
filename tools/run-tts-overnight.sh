#!/bin/zsh
# Emmaus — overnight Bible audio generation (Kokoro-82M, local).
# Runs NRSV then NHEB, single-process CPU (fastest config on this machine).
cd "$(dirname "$0")/.." || exit 1
PY=tools/.venv-tts/bin/python
LOG=data/audio/generation.log
echo "=== overnight run started $(date) ===" >> $LOG
for TR in NRSV NHEB; do
  echo "--- $TR started $(date) ---" >> $LOG
  $PY tools/tts_bible.py $TR --voice af_heart --jobs 1 --provider cpu >> $LOG 2>&1
  echo "--- $TR finished $(date) ---" >> $LOG
done
echo "=== overnight run complete $(date) ===" >> $LOG
