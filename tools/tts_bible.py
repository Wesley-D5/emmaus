#!/usr/bin/env python3
"""
Emmaus — generate Bible audio locally with Kokoro-82M (Apache 2.0).

Reads a translation from the private bundle (data/own/bibles.emmausbible) or from
the bundled public-domain texts (data/text/<TR>/), synthesises every chapter with
Kokoro, encodes each chapter to a small M4A, and keeps a resumable index so an
interrupted run picks up where it stopped.

Usage:
  tts_bible.py NRSV                          # whole translation, default voice
  tts_bible.py NHEB --voice bf_emma            # a different narrator
  tts_bible.py NRSV --books gen,exod --chapters 1-50
  tts_bible.py NRSV --jobs 3 --provider cpu    # parallel workers
  tts_bible.py --list-voices

Output:
  data/audio/<TR>/<book>-<chapter>.m4a
  data/audio/<TR>/index.json   { tr, voice, speed, books: { <bookId>: [{f, d, v}] } }
"""
import argparse
import gzip
import json
import multiprocessing as mp
import os
import re
import subprocess
import sys
import time
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODEL = ROOT / "data/tts/kokoro.onnx"
VOICES = ROOT / "data/tts/voices.bin"
BUNDLE = ROOT / "data/own/bibles.emmausbible"
TEXT_DIR = ROOT / "data/text"
BOOKS_JS = ROOT / "assets/js/lib/books.js"

ENGLISH = re.compile(r"^(af|am|bf|bm)_")

# ---------------------------------------------------------------------------
# worker side (runs inside each spawned process)
# ---------------------------------------------------------------------------
_KOKORO = None


def _worker_init(threads, provider):
    global _KOKORO
    import onnxruntime as ort
    from kokoro_onnx import Kokoro
    so = ort.SessionOptions()
    so.intra_op_num_threads = threads
    so.log_severity_level = 3
    if provider == "coreml":
        providers = ["CoreMLExecutionProvider", "CPUExecutionProvider"]
    else:
        providers = ["CPUExecutionProvider"]
    sess = ort.InferenceSession(str(MODEL), sess_options=so, providers=providers)
    _KOKORO = Kokoro.from_session(sess, str(VOICES))


def _gen_book(task):
    """Generate one whole book. Returns (bid, entries, n_done, n_skip, secs)."""
    bid, chs, cfg = task
    kokoro = _KOKORO
    out_dir = Path(cfg["out_dir"])
    entries = [None] * len(chs)

    # resume: reuse index entries for chapters whose file already exists
    part_path = out_dir / f"_part_{bid}.json"
    if part_path.exists():
        try:
            prev = json.loads(part_path.read_text(encoding="utf-8"))
            if isinstance(prev, list) and len(prev) == len(chs):
                entries = prev
        except Exception:
            pass

    tmp = out_dir / f".tmp-{os.getpid()}-{bid}.wav"
    n_done = n_skip = 0
    t0 = time.time()
    for ci, chapter in enumerate(chs, start=1):
        if cfg["chapters_wanted"] is not None and ci not in cfg["chapters_wanted"]:
            continue
        m4a = out_dir / f"{bid}-{ci}.m4a"
        if m4a.exists() and not cfg["force"]:
            n_skip += 1
            continue
        text = verse_text(chapter)
        if not text.strip():
            entries[ci - 1] = {"f": None, "d": 0, "v": len(chapter)}
            continue
        samples, sr = kokoro.create(
            text, voice=cfg["voice"], speed=cfg["speed"], lang="en-us",
            sentence_pause=cfg["sentence_pause"],
        )
        tmp.write_bytes(wav_bytes(samples, sr))
        encode_m4a(tmp, m4a, cfg["bitrate"])
        entries[ci - 1] = {"f": m4a.name, "d": round(len(samples) / sr, 2), "v": len(chapter)}
        n_done += 1
    tmp.unlink(missing_ok=True)
    part_path.write_text(json.dumps(entries, ensure_ascii=False), encoding="utf-8")
    return bid, entries, n_done, n_skip, time.time() - t0


# ---------------------------------------------------------------------------
# shared helpers
# ---------------------------------------------------------------------------
def book_order():
    """Canonical book ids, in Bible order, from the app's own book table."""
    src = BOOKS_JS.read_text(encoding="utf-8")
    ids = re.findall(r"\{\s*id:\s*'([a-z0-9]+)',\s*code:", src)
    if len(ids) != 66:
        sys.exit(f"could not parse 66 book ids from {BOOKS_JS} (got {len(ids)})")
    return ids


def load_translation(tr):
    """[(bookId, [chapter verse arrays])] for a translation, in canonical order."""
    order = book_order()
    if BUNDLE.exists():
        with gzip.open(BUNDLE, "rt", encoding="utf-8") as f:
            data = json.load(f)
        for b in data.get("bibles", []):
            if b.get("id", "").upper() == tr.upper():
                books = b["books"]
                if len(books) != 66:
                    sys.exit(f"bundle translation {tr} has {len(books)} books, expected 66")
                return list(zip(order, books))
    d = TEXT_DIR / tr.upper()
    if d.is_dir():
        out = []
        for bid in order:
            p = d / f"{bid}.json"
            if not p.exists():
                sys.exit(f"missing text for {tr} book {bid}")
            out.append((bid, json.loads(p.read_text(encoding="utf-8"))))
        return out
    sys.exit(f"no text found for translation {tr} (looked in the bundle and {TEXT_DIR})")


def verse_text(chapter):
    """Chapter text for the synthesiser: one sentence per verse, so every verse
    boundary gets a pause. Trailing punctuation is what marks a sentence."""
    out = []
    for v in chapter:
        t = " ".join(str(v).split())
        if t and t[-1] not in ".;:?!…":
            t += "."
        out.append(t)
    return " ".join(t for t in out if t)


def wav_bytes(samples, sr):
    import numpy as np
    a = np.clip(np.asarray(samples, dtype=np.float32), -1.0, 1.0)
    pcm = (a * 32767).astype("<i2")
    import io
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())
    return buf.getvalue()


def encode_m4a(wav_path, m4a_path, bitrate):
    """macOS built-in encoder: WAV -> AAC/M4A (plays everywhere Apple plays)."""
    cmd = ["afconvert", "-f", "m4af", "-d", "aac", "-b", str(bitrate),
           "-o", str(m4a_path), str(wav_path)]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or not m4a_path.exists():
        sys.exit(f"afconvert failed: {r.stderr.strip()}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("translation", nargs="?", help="translation id, e.g. NRSV or NHEB")
    ap.add_argument("--voice", default="af_heart", help="Kokoro voice (see --list-voices)")
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--sentence-pause", type=float, default=0.30, help="silence between verses, seconds")
    ap.add_argument("--bitrate", type=int, default=32000, help="AAC bitrate")
    ap.add_argument("--jobs", type=int, default=1, help="parallel worker processes")
    ap.add_argument("--provider", choices=["cpu", "coreml", "auto"], default="auto",
                    help="onnxruntime execution provider (auto: coreml when jobs==1)")
    ap.add_argument("--books", help="only these books, comma separated (gen,exo,...)")
    ap.add_argument("--chapters", help="only these chapters, e.g. 1-50 or 1,3,9")
    ap.add_argument("--force", action="store_true", help="re-generate chapters that already exist")
    ap.add_argument("--out", help="output directory (default data/audio/<TR>)")
    ap.add_argument("--list-voices", action="store_true")
    args = ap.parse_args()

    if args.list_voices:
        from kokoro_onnx import Kokoro
        k = Kokoro(str(MODEL), str(VOICES))
        try:
            names = sorted(k.voices.files)
        except Exception:
            names = sorted(k.get_voices())
        eng = [n for n in names if ENGLISH.match(n)]
        print(f"{len(names)} voices ({len(eng)} English):")
        print(" ".join(eng))
        return

    if not args.translation:
        ap.error("which translation? (e.g. NRSV)")
    tr = args.translation.upper()
    order = book_order()

    wanted_books = None
    if args.books:
        wanted = [b.strip().lower() for b in args.books.split(",") if b.strip()]
        bad = [b for b in wanted if b not in order]
        if bad:
            sys.exit(f"unknown book ids: {bad}")
        wanted_books = set(wanted)

    chapters_wanted = None
    if args.chapters:
        chapters_wanted = set()
        for part in args.chapters.split(","):
            part = part.strip()
            if "-" in part:
                a, b = part.split("-", 1)
                chapters_wanted.update(range(int(a), int(b) + 1))
            elif part:
                chapters_wanted.add(int(part))

    out_dir = Path(args.out) if args.out else ROOT / "data/audio" / tr
    out_dir.mkdir(parents=True, exist_ok=True)
    index_path = out_dir / "index.json"
    index = {"tr": tr, "voice": args.voice, "speed": args.speed,
             "sentence_pause": args.sentence_pause, "bitrate": args.bitrate,
             "generated": time.strftime("%Y-%m-%dT%H:%M:%S"), "books": {}}
    if index_path.exists():
        try:
            index = json.loads(index_path.read_text(encoding="utf-8"))
            index["books"] = index.get("books") or {}
        except Exception:
            pass

    jobs = max(1, args.jobs)
    provider = args.provider
    if provider == "auto":
        provider = "coreml" if jobs == 1 else "cpu"

    print(f"loading {tr} text…", flush=True)
    books = load_translation(tr)
    tasks = [(bid, chs, {
        "voice": args.voice, "speed": args.speed,
        "sentence_pause": args.sentence_pause, "bitrate": args.bitrate,
        "force": args.force, "chapters_wanted": chapters_wanted,
        "out_dir": str(out_dir),
    }) for bid, chs in books if wanted_books is None or bid in wanted_books]

    total_ch = sum(len(chs) for _, chs, _ in tasks)
    print(f"synthesising {len(tasks)} books / {total_ch} chapters with voice "
          f"'{args.voice}' on {jobs}x {provider} → {out_dir}", flush=True)

    threads = max(2, (os.cpu_count() or 8) // jobs)
    done = skipped = 0
    t_start = time.time()

    def save_index():
        index["generated"] = time.strftime("%Y-%m-%dT%H:%M:%S")
        tmp = index_path.with_suffix(".json.tmp")
        tmp.write_text(json.dumps(index, ensure_ascii=False), encoding="utf-8")
        tmp.replace(index_path)

    try:
        if jobs == 1:
            _worker_init(threads, provider)
            results = [_gen_book(t) for t in tasks]
        else:
            ctx = mp.get_context("spawn")
            with ctx.Pool(jobs, initializer=_worker_init,
                          initargs=(threads, provider)) as pool:
                results = list(pool.imap_unordered(_gen_book, tasks))
    except KeyboardInterrupt:
        print("\ninterrupted — saving progress…", flush=True)
        results = []

    for bid, entries, n_done, n_skip, secs in results:
        index["books"][bid] = entries
        done += n_done
        skipped += n_skip
        save_index()
        ch_total = len(entries)
        print(f"  book {bid}: {n_done} generated, {n_skip} skipped ({secs:.0f}s)", flush=True)

    # merge any part files left over from an interrupted run
    for p in out_dir.glob("_part_*.json"):
        bid = p.stem[len("_part_"):]
        try:
            entries = json.loads(p.read_text(encoding="utf-8"))
            if isinstance(entries, list):
                index["books"].setdefault(bid, entries)
        except Exception:
            pass

    save_index()
    el = time.time() - t_start
    rate = done / el if el else 0
    left = (total_ch - done - skipped) / rate if rate else 0
    print(f"\nfinished {tr}: {done} generated, {skipped} skipped, "
          f"{el/3600:.2f}h elapsed, eta for the rest {left/3600:.1f}h → {index_path}", flush=True)


if __name__ == "__main__":
    main()