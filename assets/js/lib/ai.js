// Emmaus AI — the study companion that runs on your own machine.
//
// The app talks to any OpenAI-compatible chat server. Out of the box that is LM Studio running
// Qwen on localhost; `node tools/ai-server.mjs` serves the whole app on the same origin and proxies
// to it, which is the smoothest setup. Nothing is ever sent anywhere unless you point Emmaus at
// another server in Settings.
//
// Endpoint discovery tries, in order: your custom endpoint (Settings), the same origin (when the
// page itself is served by tools/ai-server.mjs), then the usual LM Studio ports.

import { settings, setSetting } from './store.js';

const LOCAL = ['http://localhost:1234/v1', 'http://localhost:1235/v1'];
const NOT_CHAT = /embed|whisper|tts|speech|audio|rerank|image|vision|clip|phonon/i;

let base = null;            // '' = same origin, otherwise an absolute URL ending in /v1
let models = [];            // chat-capable model ids found at `base`
let state = 'off';          // off | probing | ready | down
const subs = new Set();

export function aiState() {
  return { state, base: base === '' ? '(this site)' : base, models, model: settings.aiModel };
}
export function onAI(fn) { subs.add(fn); try { fn(aiState()); } catch { /* listener error */ } return () => subs.delete(fn); }
function emit() { for (const f of [...subs]) { try { f(aiState()); } catch { /* listener error */ } } }

function candidates() {
  const out = [];
  const custom = String(settings.aiEndpoint || '').trim();
  if (custom) out.push(/\/v1\/?$/.test(custom) ? custom.replace(/\/+$/, '') : `${custom.replace(/\/+$/, '')}/v1`);
  if (/^https?:$/.test(location.protocol)) out.push('');   // same origin: ai-server proxies /v1 here
  out.push(...LOCAL);
  return [...new Set(out)];
}

function url(b, path) {
  // '' means "same origin" — the ai-server bridge serves /v1 from here. The prefix matters:
  // without it the request lands on the SPA fallback (index.html, HTTP 200) and the probe silently fails.
  if (b === '') return new URL('v1' + path, document.baseURI).href;
  return `${b}${path}`;
}

const isChat = (id) => !NOT_CHAT.test(id);
const bestModel = (list) => list.find((m) => /qwen4|qwen3|qwen|llama|mistral|gemma/i.test(m)) || list[0] || '';

let probing = null;
export function probe(force = false) {
  if (force) { base = null; models = []; }
  if (state === 'probing') return probing || Promise.resolve(aiState());
  state = 'probing'; emit();
  probing = (async () => {
    for (const cand of candidates()) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 4000);
        const res = await fetch(url(cand, '/models'), { signal: ctrl.signal, headers: { accept: 'application/json' } });
        clearTimeout(timer);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const j = await res.json();
        const list = (j.data || []).map((m) => m.id).filter(isChat);
        if (!list.length) throw new Error('No chat model loaded');
        base = cand; models = list;
        if (!settings.aiModel || !list.includes(settings.aiModel)) setSetting('aiModel', bestModel(list));
        state = 'ready'; probing = null; emit();
        return aiState();
      } catch { /* try the next endpoint */ }
    }
    state = 'down'; probing = null; emit();
    return aiState();
  })();
  return probing;
}

export function forgetEndpoint() { base = null; models = []; state = 'off'; emit(); }

/** Streaming chat completion. Calls onDelta(text) for each piece; resolves with the full reply. */
export async function chat(messages, { model, onDelta = () => {}, signal } = {}) {
  if (state !== 'ready') await probe();
  if (state !== 'ready') throw new Error('No AI server is reachable');
  const res = await fetch(url(base, '/chat/completions'), {
    method: 'POST',
    signal,
    headers: { 'content-type': 'application/json', accept: 'text/event-stream' },
    body: JSON.stringify({ model: model || settings.aiModel, messages, stream: true, temperature: 0.6, top_p: 0.95 }),
  });
  if (!res.ok) {
    let t = '';
    try { t = (await res.text()).slice(0, 140); } catch { /* ignore */ }
    throw new Error(`The AI server answered HTTP ${res.status}${t ? `: ${t}` : ''}`);
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = '', out = '', done = false;
  while (!done) {
    const { value } = await reader.read();
    if (value) {
      buf += dec.decode(value, { stream: true });
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim();
        buf = buf.slice(i + 1);
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (data === '[DONE]') { done = true; break; }
        try {
          const j = JSON.parse(data);
          const d = j.choices?.[0]?.delta?.content;
          if (d) { out += d; onDelta(d); }
        } catch { /* partial line or keep-alive */ }
      }
    } else {
      done = true;
    }
  }
  return out;
}

/** One-shot completion without streaming (used for structured asks like reading plans). */
export async function complete(messages, { model, signal } = {}) {
  let out = '';
  await chat(messages, { model, signal, onDelta: (d) => { out += d; } });
  return out;
}

// ------------------------------------------------------------------ prompt building
export const EMBED = false;   // embeddings are available on the same server; semantic search can come later

/** The standing instructions every Emmaus reply is built on. */
export function persona(passageText, refLabel, trLabel) {
  const bits = [
    'You are Emmaus, a Bible study companion living inside the Emmaus app. You are warm, reverent, and rigorous: a scholar who never forgets that Scripture is meant to be lived.',
    'Rules for every reply:',
    '- Quote Scripture accurately and say which translation you are quoting.',
    '- Make scripture references links by writing them as [[Book C:V]] or [[Book C:V-CE]], for example [[John 3:16]] or [[Ps 119:105-116]]. Never invent references.',
    '- Use **bold** for key terms, short paragraphs, and lists when they help. Headings as ## only when the answer is long.',
    '- Be concrete: cite verses, name the original-language word when it matters, and admit uncertainty rather than bluffing.',
    '- When the user asks about a passage, ground your answer in the passage text provided below, if any.',
  ];
  if (refLabel) bits.push(`Current context: the reader is studying ${refLabel} in the ${trLabel}.`);
  if (passageText) bits.push('--- Passage text ---', passageText, '--- end passage ---');
  return bits.join('\n');
}