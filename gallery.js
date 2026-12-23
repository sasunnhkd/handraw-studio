'use strict';
const $ = selector => document.querySelector(selector);
const paths = {
  compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16.5 7.5l-3 6-6 3 3-6Z',
  heart:'M12 21 3.5 12.5C-2 6 6 0 12 6.7 18 0 26 6 20.5 12.5Z',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5 2.2Q12 12.5 12 14m0 3v.2',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM15 5V4q0-1-2-1H5Q3 3 3 5v8q0 2 2 2',
  close:'M6 6l12 12M18 6 6 18',
  grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z'
};
function icon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
}
document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin', icon(el.dataset.icon)));

const categories = {all:'All styles', FB:'Watercolor', FF:'3D & Craft', FG:'Anime', FI:'Photography', FA:'Doodle', FC:'Graphic', FD:'Manga', FH:'Mixed Media', FE:'Traditional'};
const picks = {
  'FG-017':'Nostalgic Anime', 'FF-012':'Claymation', 'FB-040':'Cozy Storybook',
  'FI-020':'Cinematic Portrait', 'FB-038':'Crayon Dreams', 'FF-018':'Low Poly',
  'FB-042':'Wildlife Watercolor', 'FG-005':'2D Animation', 'FH-042':'Impasto Oil',
  'FB-064':'Ocean Wash', 'FB-043':'Bold Acrylic', 'FB-030':'Soft Ink',
  'FF-010':'3D Character', 'FG-010':'Painted Animation', 'FB-033':'Forest Storybook',
  'FI-009':'Wildlife Photography', 'FB-058':'Cozy Gouache', 'FG-020':'Retro Manga',
  'FB-055':'Fantasy Map', 'FB-023':'Watercolor Sticker'
};
const byId = new Map(CATALOG.map(style => [style.id, style]));
const styles = [...Object.keys(picks).map(id => byId.get(id)), ...CATALOG.filter(s => !picks[s.id])];
const group = s => s.id.slice(0,2);
const title = s => picks[s.id] || s.name;
const edits = new Map();
function promptFor(s) {
  return edits.get(s.id) ?? `Restyle the attached photo as ${title(s)}. ${s.description} Apply this treatment consistently to the foreground and background. Preserve the original framing, pose, facial features, expression and recognizable details. Keep all subjects in place. Add no lettering, logos or watermarks.`;
}

let category = 'all', savedOnly = false, current, timer;
const favorites = new Set();
const input = $('input'), detail = $('#detail'), field = $('#prompt');
const storageKey = 'handraw.favorites';
try {
  const ids = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(ids)) ids.filter(id => byId.has(id)).forEach(id => favorites.add(id));
} catch { /* Storage can be unavailable in private browsing. */ }

function notify(message) {
  clearTimeout(timer);
  $('#toast').textContent = message;
  timer = setTimeout(() => $('#toast').textContent = '', 2600);
}
function showStyle(s) {
  current = s;
  const img = detail.querySelector('img');
  img.hidden = false;
  img.onerror = () => { img.hidden = true; };
  img.src = s.image;
  img.alt = title(s) + ' style example';
  $('#title').textContent = title(s);
  detail.querySelector('small').textContent = categories[group(s)] + ' · ' + s.id;
  field.value = promptFor(s);
  detail.querySelector('.primary').disabled = !field.value.trim();
  detail.append($('#toast'));
  detail.showModal();
  detail.scrollTop = 0;
}
async function copy(s) {
  const value = promptFor(s);
  if (value.trim()) {
    try {
      await navigator.clipboard.writeText(value);
      notify('Prompt copied');
      return;
    } catch { /* Select the text for manual copying below. */ }
  }
  if (!detail.open) showStyle(s);
  field.focus();
  field.select();
  notify(value.trim() ? 'Select Copy to copy the highlighted prompt' : 'Enter a prompt first');
}
field.oninput = () => {
  edits.set(current.id, field.value);
  detail.querySelector('.primary').disabled = !field.value.trim();
};
detail.querySelector('.primary').onclick = () => copy(current);
$('#help').onclick = () => $('#guide').showModal();
document.querySelectorAll('dialog').forEach(d => {
  d.querySelector('.close').onclick = () => d.close();
  d.onclose = () => document.body.append($('#toast'));
});
function card(s) {
  const el = document.createElement('article');
  el.innerHTML = `<button class="open"><img loading="lazy" alt=""><span></span></button>
    <button class="favorite">${icon('heart')}</button><button class="copy">${icon('copy')}</button>`;
  const preview = el.querySelector('img');
  preview.onerror = () => {
    const placeholder = document.createElement('span');
    placeholder.className = 'unavailable';
    placeholder.textContent = 'Preview unavailable';
    preview.replaceWith(placeholder);
  };
  preview.src = s.image;
  el.querySelector('.open > span').textContent = title(s);
  el.querySelector('.open').onclick = () => showStyle(s);
  const quick = el.querySelector('.copy'), heart = el.querySelector('.favorite');
  quick.setAttribute('aria-label','Copy prompt for ' + title(s));
  quick.title = 'Copy prompt';
  quick.onclick = () => copy(s);
  heart.setAttribute('aria-label','Save ' + title(s));
  heart.setAttribute('aria-pressed', favorites.has(s.id));
  heart.onclick = () => {
    if (favorites.has(s.id)) favorites.delete(s.id);
    else favorites.add(s.id);
    heart.setAttribute('aria-pressed', favorites.has(s.id));
    try { localStorage.setItem(storageKey, JSON.stringify([...favorites])); }
    catch { notify('Saved changes last only for this session'); }
    if (savedOnly) render();
  };
  return el;
}
function render() {
  const words = input.value.toLowerCase().trim().split(/\s+/);
  const results = styles.filter(s => {
    if (savedOnly && !favorites.has(s.id)) return false;
    if (category !== 'all' && category !== group(s)) return false;
    const text = [title(s),s.name,s.author,s.category,s.description,s.id,categories[group(s)]].join(' ').toLowerCase();
    return words.every(word => text.includes(word));
  });
  $('#gallery').replaceChildren(...results.map(card));
  $('#count').textContent = results.length + (results.length === 1 ? ' style' : ' styles');
  $('#empty').hidden = !!results.length;
  const empty = savedOnly && !favorites.size;
  $('#empty h2').textContent = empty ? 'No saved styles yet' : 'No matching styles';
  $('#empty p').textContent = empty ? 'Tap the heart on a style to find it here.' : 'Try another keyword or category.';
  for (const b of $('#filters').children) b.setAttribute('aria-pressed', b.value === category);
}
for (const [id,label] of Object.entries(categories)) {
  const b = document.createElement('button');
  b.value = id;
  b.innerHTML = (id === 'all' ? icon('grid') : '') + label;
  b.onclick = () => {
    category = id;
    b.scrollIntoView({block:'nearest',inline:'nearest'});
    render();
  };
  $('#filters').append(b);
}
function switchView(saved) {
  savedOnly = saved;
  $('h1 span').textContent = saved ? 'Saved styles' : 'Explore styles';
  $('#saved').setAttribute('aria-pressed', saved);
  $('#explore').setAttribute('aria-pressed', !saved);
  input.value = '';
  category = 'all';
  $('#filters').scrollLeft = 0;
  render();
}
$('#saved').onclick = () => switchView(true);
$('#explore').onclick = $('#empty button').onclick = () => switchView(false);
input.oninput = render;
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./worker.js').catch(() => notify('Offline access unavailable'));
