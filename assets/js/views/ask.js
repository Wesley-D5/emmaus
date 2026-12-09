// Ask Emmaus — the AI study companion. Runs on the visitor's own machine: LM Studio with Qwen by
// default, any OpenAI-compatible server if they point it elsewhere. The conversation, the passage in
// view, and everything it learns about your study stay on this device.
import { h, esc } from '../lib/dom.js';
import { icon, iconEl } from '../lib/icons.js';
import { settings, setSetting, state, lastRead, saveChat, chatList, deleteChat, addMemoryCard, saveAiPlan, chatMsgs } from '../lib/store.js';
import { getPassage, availableTranslations } from '../lib/bible.js';
import { BOOKS, parseRef, formatRef } from '../lib/ref.js';
import { openPicker, rich, toast, openModal } from '../lib/ui.js';
import { probe, chat, aiState, onAI, persona } from '../lib/ai.js';
import { reveal, stagger, burstFrom } from '../lib/motion.js';

// ------------------------------------------------------------------ markdown, quietly
// Models often wrap one thought in **…** and let it run across lines. The renderer works line by line,
// so a ** that straddles a line break would show as literal asterisks; join unbalanced lines first.
function joinUnbalancedBold(lines) {
  const out = [];
  for (const line of lines) {
    if (out.length) {
      const prev = out[out.length - 1];
      if (((prev.match(/\*\*/g) || []).length) % 2 === 1) { out[out.length - 1] = `${prev} ${line.trim()}`; continue; }
    }
    out.push(line);
  }
  return out;
}

function md(src) {
  const lines = joinUnbalancedBold(String(src || '').split('\n'));
  let html = '', list = null, para = [], fence = null;
  const inline = (s) => s
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
  const flushPara = () => { if (para.length) { html += `<p>${para.map(inline).join('<br>')}</p>`; para = []; } };
  const closeList = () => { if (list) { html += `</${list}>`; list = null; } };
  for (const raw of lines) {
    const line = esc(raw);
    if (/^\s*```/.test(line)) {                       // code fence: everything between is verbatim
      if (fence === null) { flushPara(); closeList(); fence = []; }
      else { html += `<pre class="ai-code">${fence.join('\n')}</pre>`; fence = null; }
      continue;
    }
    if (fence !== null) { fence.push(raw.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))); continue; }
    const ul = /^\s*[-*•]\s+(.*)$/.exec(line);
    const ol = /^\s*(\d+)[.)]\s+(.*)$/.exec(line);
    if (ul || ol) {
      flushPara();
      const kind = ul ? 'ul' : 'ol';
      if (list !== kind) { closeList(); html += `<${kind} class="ai-list">`; list = kind; }
      html += `<li>${inline((ul || ol)[1])}</li>`;
      continue;
    }
    closeList();
    const head = /^#{1,4}\s+(.*)$/.exec(line);
    if (head) { html += `<h4 class="ai-h">${inline(head[1])}</h4>`; continue; }
    if (!line.trim()) { flushPara(); continue; }
    para.push(line);
  }
  if (fence !== null) html += `<pre class="ai-code">${fence.join('\n')}</pre>`;
  flushPara(); closeList();
  return rich(html);                                    // [[ref]] and {{Strong}} tokens become links
}

// ------------------------------------------------------------------ the view
export default async function view(ctx) {
  let ref = parseRef(String(ctx.query.get('ref') || '')) || (() => { const l = lastRead(); return l ? { b: l.b, c: l.c, v: null, ce: l.c, ve: null } : { b: 43, c: 3, v: 16, ce: 3, ve: 16 }; })();
  let chatId = `c${Date.now().toString(36)}`;
  let msgs = chatMsgs(chatId) || [];
  let streaming = null, abort = null, offAI = null, pending = null;   // pending: action id awaiting post-processing

  const el = h('div.wrap.wrap-ask');
  const title = 'Ask Emmaus';

  // ---------------------------------------------------------------- head
  const statusDot = h('span.ai-dot');
  const statusText = h('span', 'Looking for a model…');
  const pill = h('button.ai-pill.off', { onclick: () => { location.hash = '#/settings'; }, title: 'AI connection — open settings' }, statusDot, statusText);
  const refChip = h('button.ai-ctx-chip', { onclick: () => openPicker({ b: ref.b, onPick: (b, c, v) => { ref = { b, c, v: v || null, ce: c, ve: v || null }; refChip.innerHTML = `${icon('book')}<span>${esc(formatRef(ref, { short: true }))}</span>`; } }) },
    iconEl('book'), h('span', formatRef(ref, { short: true })));
  const trSel = h('select', { 'aria-label': 'Translation used for context', onchange: () => setSetting('translation', trSel.value) },
    availableTranslations().map((t) => h('option', { value: t.id, selected: t.id === settings.translation }, `${t.id} — ${t.name}`)));
  const bar = h('div.ask-bar', refChip, trSel, h('span.spacer'), pill);

  // ---------------------------------------------------------------- thread
  const thread = h('div.ask-thread');
  const emptyArt = h('div.ask-empty',
    h('div.ask-empty-art', { html: icon('sparkle') }),
    h('h2', 'Ask anything of the Scriptures'),
    h('p', 'A local AI model — Qwen 4 35B A3B on your own machine — becomes your study companion: passage explanation, original languages, cross-references, application, memory-verse plans, even reading plans built to order.'),
    h('div.ask-how',
      h('div', h('b', '1 · Run the model'), h('span', 'LM Studio, with Qwen 4 35B A3B loaded.')),
      h('div', h('b', '2 · Start the bridge'), h('span', 'In a terminal: '), h('code', 'node tools/ai-server.mjs')),
      h('div', h('b', '3 · Open Emmaus'), h('span', 'At the address it prints. Everything stays on your machine.')),
      h('div', h('b', 'Or'), h('span', 'point Emmaus at any OpenAI-compatible server in Settings.'))),
    h('div.row', h('button.btn.btn-gold', { onclick: async () => { const s = await probe(true); if (s.state === 'ready') { toast('Connected', 'sparkle'); } else { toast('No model server found yet', 'alert'); } } }, 'Try connecting'),
      h('a.btn.btn-soft', { href: '#/settings' }, 'AI settings')));

  function bubble(m) {
    const div = h(`div.ask-msg.${m.role === 'user' ? '.me' : '.ai'}`);
    const who = h('div.ask-who', m.role === 'user' ? h('span', 'You') : h('span', { html: `${icon('sparkle')}<span>Emmaus</span>` }));
    const body = h('div.ask-body');
    if (m.role === 'user') body.textContent = m.content;
    else body.innerHTML = md(m.content);
    div.append(who, body);
    return div;
  }
  function paintThread() {
    thread.textContent = '';
    if (!msgs.length) { thread.append(emptyArt); return; }
    for (const m of msgs) thread.append(bubble(m));
    scrollDown(true);
  }
  function scrollDown(force) {
    const near = document.documentElement.scrollHeight - scrollY - innerHeight < 300;
    if (force || near) requestAnimationFrame(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: force ? 'smooth' : 'auto' }));
  }

  // ---------------------------------------------------------------- quick actions
  const ACTIONS = [
    ['Explain this passage', 'sparkle', (r) => `Please explain ${r} — what it says, what it meant to its first readers, and where it points in the whole story of Scripture.`],
    ['Original languages', 'lang', (r) => `Walk me through the key Hebrew or Greek words behind ${r}: the word, what it literally carries, and how much rides on it in this passage.`],
    ['Cross-references', 'link', (r) => `Which other passages truly illuminate ${r}? Give the ones that shed real light, with a sentence on each.`],
    ['How does this apply?', 'bulb', (r) => `Help me live ${r}: honest questions for heart, mind, and action — not religious sentiment.`],
    ['Memory-verse plan', 'seed', (r) => `Choose the 5 most worth memorizing verses connected to ${r} and its immediate context. Reply with one verse per line, each as a [[Book C:V]] token, and nothing else.`, 'memory'],
    ['Build a reading plan', 'calendar', () => `Build me a reading plan that fits my life: balanced, achievable, about 10–15 minutes a day. Reply with ONLY a JSON object, no prose and no code fences: {"title":"short title","text":"one-line description","days":[["Gen 1","Gen 2"],["Exod 1-3"],...]}. Each inner array is one day's readings as reference strings.`, 'plan'],
  ];
  const chips = h('div.ask-chips', ACTIONS.map(([label, ic, make, tag]) =>
    h('button.ai-chip', { html: `${icon(ic)}<span>${esc(label)}</span>`, onclick: () => send(make(formatRef(ref, { short: true })), tag) })));

  const input = h('textarea', { placeholder: 'Ask about the Scriptures…', 'aria-label': 'Message Emmaus', rows: '1' });
  // The long keyboard hint only fits on a wide screen; on a phone it wrapped behind the send button.
  const wide = matchMedia('(min-width: 701px)');
  const setPh = () => { input.placeholder = wide.matches ? 'Ask about the Scriptures…  Enter sends, Shift+Enter adds a line' : 'Ask about the Scriptures…'; };
  setPh(); wide.addEventListener('change', setPh);
  const sendBtn = h('button.icon-btn.ask-send', { 'aria-label': 'Send', html: icon('arrow-r'), onclick: () => send() });
  const composer = h('div.ask-composer', chips, h('div.ask-input-row', input, sendBtn));

  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = `${Math.min(160, input.scrollHeight)}px`; });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });

  // ---------------------------------------------------------------- conversations
  const chatsBtn = h('button.icon-btn', { 'aria-label': 'Conversations', title: 'Conversations', html: icon('list'), onclick: showChats });
  function showChats() {
    const list = chatList();
    if (!list.length) { toast('No conversations yet', 'note'); return; }
    openModal((modal, close) => {
      modal.append(h('div.modal-head', { html: icon('list') }, h('h3', 'Conversations'), h('button.icon-btn', { 'aria-label': 'Close', html: icon('x'), onclick: close })));
      const body = h('div.modal-body');
      for (const c of list) {
        body.append(h('button.pal-item', { html: `${icon('quote')}<span class="t">${esc(c.title)}</span><span class="s">${c.msgs.length} messages</span>`, onclick: () => { keepCurrent(); chatId = c.id; msgs = chatMsgs(chatId) || []; paintThread(); close(); } }));
      }
      body.append(h('div.row', { style: { marginTop: '12px' } },
        h('button.btn.btn-soft.btn-sm', { onclick: () => { newChat(); close(); } }, 'Start a new conversation')));
      modal.append(body);
    }, { label: 'Conversations' });
  }
  function keepCurrent() {
    if (!msgs.length) return;
    const first = msgs.find((m) => m.role === 'user');
    saveChat(chatId, first ? first.content.slice(0, 48) : 'Chat', msgs);
  }
  function newChat() {
    keepCurrent();
    chatId = `c${Date.now().toString(36)}`;
    msgs = [];
    paintThread();
    input.focus();
  }
  const newBtn = h('button.icon-btn', { 'aria-label': 'New conversation', title: 'New conversation', html: icon('pen'), onclick: newChat });

  // ---------------------------------------------------------------- sending
  async function send(promptText, tag) {
    const text = (promptText ?? input.value).trim();
    if (!text || streaming) return;
    pending = tag || null;
    input.value = ''; input.style.height = 'auto';
    msgs.push({ role: 'user', content: text, t: Date.now() });
    paintThread();
    const div = bubble({ role: 'assistant', content: '' });
    const body = div.querySelector('.ask-body');
    body.innerHTML = '<span class="ai-caret"></span>';
    thread.append(div);
    scrollDown(false);

    streaming = div;
    abort = new AbortController();
    let full = '';
    try {
      const passage = await contextPassage();
      const tr = availableTranslations().find((t) => t.id === settings.translation);
      const sys = persona(passage, formatRef(ref, { short: true }), tr ? tr.name : settings.translation);
      const history = msgs.slice(-24).map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.content }));
      await chat([{ role: 'system', content: sys }, ...history], {
        signal: abort.signal,
        onDelta: (d) => { full += d; body.innerHTML = md(full); scrollDown(false); },
      });
    } catch (e) {
      if (e?.name !== 'AbortError') {
        body.innerHTML = md(`**The model could not answer:** ${e?.message || e}\n\nIf this is your first message, the model server may have gone to sleep — press “Try connecting”, then send again.`);
        probe(true);
      }
    }
    if (full) body.innerHTML = md(full);
    msgs.push({ role: 'assistant', content: full || '(no answer)', t: Date.now() });
    streaming = null; abort = null;
    keepCurrent();
    scrollDown(false);
    if (full && pending) { const p = pending; pending = null; postProcess(p, full); }
  }

  /** After a tagged reply: memory-verse lists become cards; JSON reading plans become real plans. */
  function postProcess(tag, text) {
    if (tag === 'memory') {
      const tokens = [...text.matchAll(/\[\[([^\]|]+?)(?:\|[^\]]*)?\]\]/g)].map((m) => m[1].trim());
      const refs = [...new Set(tokens)].slice(0, 12);
      if (!refs.length) return;
      let added = 0;
      (async () => {
        for (const t of refs) {
          const r = parseRef(t);
          if (!r) continue;
          const vs = await getPassage({ ...r, ve: r.ve || r.v }, settings.translation).catch(() => []);
          const body = vs.map((v) => `${v.v} ${v.text}`).join(' ');
          if (addMemoryCard({ ref: { b: r.b, c: r.c, v: r.v, ce: r.ce || r.c, ve: r.ve || r.v }, text: body, tr: settings.translation })) added++;
        }
        if (added) { toast(`${added} verses added to Memory cards`, 'seed'); burstFrom(chips, { count: 18, power: 0.5 }); }
      })();
    }
    if (tag === 'plan') {
      const m = /\{[\s\S]*\}/.exec(text);
      if (!m || !/"days"\s*:/.test(m[0])) return;
      try {
        const p = JSON.parse(m[0]);
        if (!p?.days?.length) return;
        const days = p.days.map((day) => day.flatMap((s) => {
          const r = parseRef(String(s));
          const out = [];
          if (r) for (let c = r.c; c <= (r.ce || r.c); c++) out.push({ b: r.b, c, n: (BOOKS[r.b]?.v[c - 1] || 30) });
          return out;
        })).filter((d) => d.length);
        if (!days.length) return;
        saveAiPlan({ id: `ai-${Date.now().toString(36)}`, title: String(p.title || 'AI reading plan').slice(0, 60), text: String(p.text || '').slice(0, 160), glyph: 'sparkle', days });
        toast('Reading plan built — find it under Reading plans', 'calendar');
      } catch { /* not JSON after all; ignore quietly */ }
    }
  }

  async function contextPassage() {
    try {
      const vs = await getPassage({ b: ref.b, c: ref.c, v: ref.v, ce: ref.ce, ve: ref.ve }, settings.translation);
      let out = '', n = 0;
      for (const v of vs) {
        const line = `${v.c}:${v.v} ${v.text}`;
        if (out.length + line.length > 9000) break;
        out += (out ? '\n' : '') + line; n++;
      }
      return out ? `${formatRef(ref)} (${settings.translation}, ${n} verses)\n${out}` : '';
    } catch { return ''; }
  }

  // ---------------------------------------------------------------- status
  function paintStatus(s) {
    statusDot.className = `ai-dot ${s.state}`;
    statusText.textContent = s.state === 'ready' ? (s.model || 'model ready') : s.state === 'probing' ? 'Looking for a model…' : 'AI offline';
    pill.classList.toggle('off', s.state !== 'ready');
    emptyArt.hidden = s.state === 'ready';
    composer.hidden = s.state !== 'ready';
  }

  // ---------------------------------------------------------------- assemble
  el.append(
    h('header.page-head', h('div.kicker', 'AI study companion · on your machine'), h('h1', 'Ask Emmaus'),
      h('p', 'Every answer is grounded in the passage you are studying. Conversations stay on this device.')),
    bar,
    h('div.ask-tools', h('span.spacer'), chatsBtn, newBtn),
    thread,
    composer);

  offAI = onAI(paintStatus);
  paintThread();
  probe();

  return {
    el, title,
    mounted() { reveal(el); },
    destroy() { offAI?.(); abort?.abort(); keepCurrent(); },
    update(next) {
      const r = parseRef(String(next.query.get('ref') || ''));
      if (r) { ref = r; refChip.innerHTML = `${icon('book')}<span>${esc(formatRef(ref, { short: true }))}</span>`; }
    },
  };
}