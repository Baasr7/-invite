import {initGenie} from './genie.js';
import {initMusic, initPetals} from './atmosphere.js';
import cfg from '/weddingConfig.mjs';

const gate = document.querySelector('.open-gate');
const opening = document.querySelector('.garden-opening');
const blessing = document.querySelector('#blessing');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let timer = 0;
let scrollFrame = 0;
let opened = false;
function markOpened() {
  clearTimeout(timer);
  timer = 0;
  opened = true;
  opening.classList.add('is-open','is-readable');
  gate.setAttribute('aria-label','Read the invitation');
  gate.querySelector('.gate-label').textContent = 'Read the invitation';
}
function enterInvitation(smooth = false) {
  markOpened();
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
  const start = scrollY;
  const distance = blessing.getBoundingClientRect().top;
  function arrive() {
    scrollFrame = 0;
    blessing.scrollIntoView({behavior:'instant'});
    blessing.focus({preventScroll:true});
  }
  if (!smooth || reduce.matches || Math.abs(distance) < 2) { arrive(); return; }
  let previous = performance.now();
  let elapsed = 0;
  function advance(now) {
    // A delayed first paint must not consume the entire transition.
    elapsed += Math.min(100, Math.max(0, now - previous));
    previous = now;
    const t = Math.min(1, elapsed / 520);
    if (t === 1) { arrive(); return; }
    const eased = (1 - Math.cos(Math.PI * t)) / 2;
    window.scrollTo({top:start + distance * eased, behavior:'instant'});
    scrollFrame = requestAnimationFrame(advance);
  }
  scrollFrame = requestAnimationFrame(advance);
}
gate.addEventListener('click', event => {
  event.preventDefault();
  if (timer) return;
  if (opened) { enterInvitation(true); return; }
  if (reduce.matches || !event.detail) { enterInvitation(); return; }
  opening.classList.add('is-open');
  timer = setTimeout(() => enterInvitation(true), 1240);
});
document.querySelector('#skip').addEventListener('click', event => {
  event.preventDefault();
  opening.classList.add('skip-gate');
  enterInvitation(true);
});
function interruptOpening() {
  if (timer) markOpened();
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
}
addEventListener('wheel', interruptOpening, {passive:true});
addEventListener('pointerdown', () => {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
}, {passive:true});
addEventListener('touchmove', interruptOpening, {passive:true});
addEventListener('keydown', e => {
  if (['ArrowDown','ArrowUp','PageDown','PageUp','End','Home','Tab',' '].includes(e.key)) interruptOpening();
});
reduce.addEventListener('change', () => { if (reduce.matches && (timer || scrollFrame)) enterInvitation(); });
initMusic();
initPetals(reduce);

const clock = document.querySelector('#clock');
const numbers = [...clock.querySelectorAll('span')];
const target = Date.parse(clock.dataset.target);
let tickTimer;
function tick() {
  clearTimeout(tickTimer);
  if (document.hidden) return;
  const remaining = Math.max(0, target - Date.now());
  if (!remaining) {
    clock.hidden = true;
    document.querySelector('#celebration-message').hidden = false;
    return;
  }
  document.querySelector('#celebration-message').hidden = true;
  clock.hidden = false;
  const seconds = Math.ceil(remaining / 1000);
  [Math.floor(seconds/86400), Math.floor(seconds/3600)%24, Math.floor(seconds/60)%60, seconds%60]
    .forEach((n,i) => {
      const value = String(n).padStart(2,'0');
      if (numbers[i].textContent !== value) numbers[i].textContent = value;
    });
  tickTimer = setTimeout(tick, remaining % 1000 || 1000);
}
tick();
document.addEventListener('visibilitychange', tick);

const form = document.querySelector('#rsvp');
const extra = document.querySelector('#attending-fields');
const status = document.querySelector('#reply-status');
const button = form.querySelector('button');
const eventInputs = [...form.querySelectorAll('[name="events"]')];
function attendance() {
  const attending = form.elements.attendance.value === 'yes';
  extra.hidden = !attending;
  for (const input of extra.querySelectorAll('input')) input.disabled = !attending;
  form.elements.guests.required = attending;
  if (eventInputs.length) eventInputs[0].setCustomValidity(attending && !eventInputs.some(c=>c.checked) ? 'Please select a ceremony.' : '');
}
form.addEventListener('change', attendance);
attendance();
// Retain only a receipt or random retry token in this tab. No guest data is cached.
const cacheKey = 'wedding-rsvp:' + target;
let cache;
try { cache = JSON.parse(sessionStorage.getItem(cacheKey)); } catch {}
function save(value) {
  cache = value;
  try { sessionStorage.setItem(cacheKey,JSON.stringify(value)); } catch {}
}
function confirmed() {
  form.hidden = true;
  status.textContent = 'Thank you. Your reply has been received by the families.';
  status.tabIndex = -1;
}
if (cache?.sent) confirmed();
let sending = false;
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (sending || cache?.sent) return;
  const guest = form.elements.guest;
  guest.value = guest.value.trim();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const attending = data.get('attendance') === 'yes';
  const token = cache?.token || crypto.randomUUID();
  save({token});
  const previousFocus = document.activeElement;
  sending = true; button.disabled = true; form.inert = true;
  status.textContent = 'Sending your reply…';
  const abort = new AbortController();
  const timeout = setTimeout(()=>abort.abort(),15000);
  try {
    const response = await fetch(cfg.rsvp.endpoint, {
      method:'POST', headers:{'Content-Type':'application/json'}, signal:abort.signal,
      body:JSON.stringify({token,guest:guest.value,attendance:data.get('attendance'),
        guests:attending?Number(data.get('guests')):0,
        events:attending?(eventInputs.length?data.getAll('events'):cfg.ceremonies.map(c=>c.id)):[]})
    });
    const result = await response.json();
    if (!response.ok || result.stored !== true) {
      throw new Error(result.message || 'Your reply could not be confirmed. Please try again.');
    }
    save({sent:true}); confirmed(); status.focus();
  } catch(error) {
    status.textContent = error instanceof TypeError || error.name==='AbortError'
      ? 'We could not confirm delivery. Please check your connection and try again.' : error.message;
  } finally {
    clearTimeout(timeout); sending=false; button.disabled=false; form.inert=false;
    if (!form.hidden && previousFocus instanceof HTMLElement) previousFocus.focus();
  }
});
if (cfg.genieScroll.enabled) initGenie(cfg.genieScroll);


// Observe each reading group independently. A restored scroll position can
// bring the last line of a group into view before its heading.
function initChapterReveals() {
  if (reduce.matches || !window.IntersectionObserver) return;
  const pending = new Map();
  function show(group) {
    for (const node of group) {
      observer.unobserve(node);
      pending.delete(node);
      node.classList.replace('reveal-pending', 'reveal-enter');
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const group = pending.get(entry.target);
      if (entry.isIntersecting && group) show(group);
    }
  }, {rootMargin:'0px 0px -5% 0px'});
  function watch(group) {
    for (const node of group) {
      pending.set(node, group);
      node.classList.add('reveal-pending');
      observer.observe(node);
    }
  }
  for (const node of document.querySelectorAll('.gate-stage, .family, .ceremony, .venues article, .reply-sheet, .parting-inner')) {
    watch([node]);
  }
  for (const chapter of document.querySelectorAll('.blessing, .count, .closing')) {
    watch([...chapter.children].filter(node => !node.matches('.parting-blessing')));
  }
  // Tab navigation must always surface the focused control immediately.
  document.addEventListener('focusin', event => {
    const node = event.target.closest('.reveal-pending');
    if (node && pending.has(node)) show(pending.get(node));
    event.target.closest('.reveal-enter')?.classList.remove('reveal-enter');
  });
  document.addEventListener('animationend', event => {
    if (event.animationName === 'chapter-enter') event.target.classList.remove('reveal-enter');
  });
  reduce.addEventListener('change', () => {
    if (!reduce.matches) return;
    observer.disconnect();
    for (const node of pending.keys()) node.classList.remove('reveal-pending');
    pending.clear();
    document.querySelectorAll('.reveal-enter').forEach(node => node.classList.remove('reveal-enter'));
  });
}
initChapterReveals();
