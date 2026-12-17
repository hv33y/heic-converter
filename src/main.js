import './style.css';
import { zipSync } from 'fflate';

const MIME = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
const EXT = { jpeg: 'jpg', png: 'png', webp: 'webp' };

const $ = (id) => document.getElementById(id);
const dropEl = $('drop');
const inputEl = $('file-input');
const gridEl = $('grid');
const dlAllBtn = $('download-all');
const clearBtn = $('clear');
const qualityEl = $('quality');
const qualityOut = $('quality-out');
const qualityWrap = $('quality-wrap');
const formatEl = $('format');

const state = {
  format: 'jpeg',
  quality: 0.92,
  items: [], // { id, file, status: 'queued'|'working'|'done'|'error', blob, url, error, gen }
  running: false,
};
let uid = 0;
let decoderPromise;

/* ---------- helpers ---------- */
const el = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  }
  kids.flat().forEach((c) => c != null && n.append(c));
  return n;
};

const fmtBytes = (b) => {
  if (b < 1024) return `${b} B`;
  if (b < 1024 ** 2) return `${(b / 1024).toFixed(0)} KB`;
  return `${(b / 1024 ** 2).toFixed(1)} MB`;
};
const baseName = (n) => n.replace(/\.[^.]+$/, '');
const isHeic = (f) => /\.(heic|heif)$/i.test(f.name) || /image\/hei[cf]/i.test(f.type);

let toastTimer;
const toast = (msg) => {
  let t = document.querySelector('.toast');
  if (!t) { t = el('div', { class: 'toast', role: 'status' }); document.body.append(t); }
  t.textContent = msg;
  requestAnimationFrame(() => t.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
};

const icon = (d, size = 16) => {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('width', size); s.setAttribute('height', size);
  s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor');
  s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
  const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); s.append(p);
  return s;
};
const ICON_DL = 'M12 3v12m0 0l-5-5m5 5l5-5M4 21h16';
const ICON_X = 'M6 6l12 12M18 6L6 18';

/* ---------- conversion ---------- */
const loadDecoder = () => (decoderPromise ??= import('heic-to'));

// Fallback: let the browser decode the file itself (works in Safari, and Chrome/Edge with HEVC support)
async function nativeConvert(file, type, quality) {
  const bmp = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bmp.width;
  canvas.height = bmp.height;
  const ctx = canvas.getContext('2d');
  if (type === 'image/jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); }
  ctx.drawImage(bmp, 0, 0);
  bmp.close?.();
  const blob = await new Promise((res) => canvas.toBlob(res, type, quality));
  if (!blob) throw new Error('Browser could not encode this image');
  return blob;
}

async function convertOne(item) {
  const type = MIME[state.format];
  let blob;
  try {
    const { heicTo } = await loadDecoder();
    blob = await heicTo({ blob: item.file, type, quality: state.quality });
  } catch (primary) {
    try {
      blob = await nativeConvert(item.file, type, state.quality);
    } catch {
      throw primary;
    }
  }
  item.note = blob.type && blob.type !== type
    ? `Browser encoded ${blob.type.replace('image/', '').toUpperCase()}` // e.g. Safari can't encode WebP
    : '';
  return blob;
}

async function pump() {
  if (state.running) return;
  state.running = true;
  try {
    for (;;) {
      const item = state.items.find((i) => i.status === 'queued');
      if (!item) break;
      item.status = 'working';
      const gen = item.gen;
      render();
      try {
        const blob = await convertOne(item);
        if (item.gen !== gen || !state.items.includes(item)) continue; // settings changed / removed meanwhile
        if (item.url) URL.revokeObjectURL(item.url);
        item.blob = blob;
        item.url = URL.createObjectURL(blob);
        item.ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
        item.status = 'done';
      } catch (e) {
        item.status = 'error';
        item.error = (e && (e.message || e.code)) ? String(e.message || `Error ${e.code}`) : 'Could not decode this file';
      }
      render();
    }
  } finally {
    state.running = false;
  }
}

function addFiles(fileList) {
  const files = [...fileList];
  const good = files.filter(isHeic);
  const bad = files.length - good.length;
  if (bad) toast(`${bad} file${bad > 1 ? 's' : ''} skipped (not HEIC or HEIF)`);
  for (const file of good) {
    state.items.push({ id: ++uid, file, status: 'queued', gen: 0 });
  }
  render();
  pump();
}

function requeueAll() {
  for (const i of state.items) {
    i.gen++;
    i.status = 'queued';
  }
  render();
  pump();
}

/* ---------- download ---------- */
const outName = (i) => `${baseName(i.file.name)}.${i.ext || EXT[state.format]}`;

function saveBlob(blob, name) {
  const a = el('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}

async function downloadAll() {
  const done = state.items.filter((i) => i.status === 'done');
  if (!done.length) return;
  if (done.length === 1) return saveBlob(done[0].blob, outName(done[0]));
  const files = {};
  const used = new Set();
  for (const i of done) {
    let n = outName(i), k = 1;
    while (used.has(n)) n = `${baseName(i.file.name)} (${k++}).${i.ext}`;
    used.add(n);
    files[n] = new Uint8Array(await i.blob.arrayBuffer());
  }
  const zip = zipSync(files, { level: 0 }); // images are already compressed
  saveBlob(new Blob([zip], { type: 'application/zip' }), 'heic-converter-converted.zip');
  toast(`Zipped ${done.length} images`);
}

/* ---------- render ---------- */
function card(i) {
  const thumb = el('div', { class: 'thumb' });
  if (i.status === 'done') thumb.append(el('img', { src: i.url, alt: outName(i), loading: 'lazy' }));
  else if (i.status === 'error') thumb.append(el('span', { class: 'sub bad', text: '⚠︎' }));
  else thumb.append(el('div', { class: 'shimmer' }), el('div', { class: 'spinner' }));

  const label = i.status === 'done' ? (i.ext || EXT[state.format]).toUpperCase()
    : i.status === 'error' ? 'Failed' : 'Converting';
  thumb.append(el('span', { class: `badge${i.status === 'error' ? ' err' : ''}`, text: label }));
  thumb.append(el('button', {
    class: 'remove', 'aria-label': `Remove ${i.file.name}`,
    onclick: () => { removeItem(i); },
  }, icon(ICON_X, 14)));

  const sub = el('div', { class: 'sub' });
  if (i.status === 'done') {
    sub.append(el('span', { text: `${fmtBytes(i.file.size)} → ${fmtBytes(i.blob.size)}` }));
    if (i.note) sub.append(el('span', { text: i.note }));
  } else if (i.status === 'error') sub.append(el('span', { class: 'bad', text: i.error }));
  else sub.append(el('span', { text: fmtBytes(i.file.size) }));

  const btn = el('button', {
    class: 'btn btn-ghost btn-sm', ...(i.status !== 'done' ? { disabled: '' } : {}),
    onclick: () => saveBlob(i.blob, outName(i)),
  }, icon(ICON_DL, 14), 'Download');

  return el('article', { class: 'file' }, thumb, el('div', { class: 'meta' }, el('div', { class: 'name', title: i.file.name, text: i.file.name }), sub), btn);
}

function removeItem(i) {
  if (i.url) URL.revokeObjectURL(i.url);
  state.items = state.items.filter((x) => x !== i);
  render();
}

function render() {
  gridEl.replaceChildren(...state.items.map(card));
  const has = state.items.length > 0;
  const doneN = state.items.filter((i) => i.status === 'done').length;
  dropEl.classList.toggle('compact', has);
  dropEl.querySelector('h2').textContent = has ? 'Add more files' : 'Drop HEIC files here';
  clearBtn.hidden = !has;
  dlAllBtn.hidden = doneN === 0;
  dlAllBtn.lastChild.textContent = doneN > 1 ? ` Download all (${doneN}) .zip` : ' Download';
  qualityWrap.classList.toggle('disabled', state.format === 'png');
}

/* ---------- events ---------- */
dropEl.addEventListener('click', () => inputEl.click());
dropEl.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputEl.click(); } });
inputEl.addEventListener('change', () => { addFiles(inputEl.files); inputEl.value = ''; });

['dragenter', 'dragover'].forEach((t) => window.addEventListener(t, (e) => { e.preventDefault(); dropEl.classList.add('over'); }));
['dragleave', 'drop'].forEach((t) => window.addEventListener(t, (e) => {
  e.preventDefault();
  if (t === 'dragleave' && e.relatedTarget) return;
  dropEl.classList.remove('over');
}));
window.addEventListener('drop', (e) => { if (e.dataTransfer?.files?.length) addFiles(e.dataTransfer.files); });
window.addEventListener('paste', (e) => { if (e.clipboardData?.files?.length) addFiles(e.clipboardData.files); });

formatEl.addEventListener('click', (e) => {
  const b = e.target.closest('button[data-value]');
  if (!b || b.dataset.value === state.format) return;
  state.format = b.dataset.value;
  formatEl.querySelectorAll('button').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
  requeueAll();
});

let qTimer;
qualityEl.addEventListener('input', () => {
  qualityOut.textContent = `${qualityEl.value}%`;
  state.quality = qualityEl.value / 100;
  clearTimeout(qTimer);
  qTimer = setTimeout(() => state.format !== 'png' && requeueAll(), 350);
});

dlAllBtn.addEventListener('click', downloadAll);
clearBtn.addEventListener('click', () => {
  state.items.forEach((i) => i.url && URL.revokeObjectURL(i.url));
  state.items = [];
  render();
});

// Landing pages (/heic-to-png/ etc.) preselect their format
const initial = document.body.dataset.format;
if (initial && MIME[initial] && initial !== state.format) {
  state.format = initial;
  formatEl.querySelectorAll('button').forEach((x) => x.setAttribute('aria-checked', String(x.dataset.value === initial)));
}

render();
