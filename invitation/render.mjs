import cfg from './weddingConfig.mjs';
import {paperOutline} from './static/genie.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const date = (stamp, opts) => new Intl.DateTimeFormat('en-GB',{timeZone:cfg.timezone,...opts}).format(new Date(stamp));
const time = stamp => date(stamp, {hour:'numeric',minute:'2-digit',hour12:true});
const events = [...cfg.ceremonies].sort((a,b) => Date.parse(a.start)-Date.parse(b.start));
const primary = events.find(c => c.id === cfg.primaryCeremony);
const venues = cfg.venues.filter(v => events.some(c => c.venue === v.id));
const venue = id => venues.find(v => v.id === id);
const fullDate = date(primary.start,{day:'numeric',month:'long',year:'numeric'});
const names = esc(cfg.bride.first) + ' <i>&amp;</i> ' + esc(cfg.groom.first);
const initials = cfg.monogram.map(c => '<span>'+esc(c)+'</span>').join('');
const mark = '<span class="mark" aria-hidden="true">'+initials+'</span>';
const arrow = '<span aria-hidden="true">↗</span>';
const mapsUrl = v => v.mapsUrl || 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent([v.name,...v.address].join(', '));

function paper() {
  const paths = [0,13,18].map(inset =>
    `<path ${inset === 0 ? 'class="stock" ' : ''}data-inset="${inset}" d="${paperOutline(0,inset)}"/>`
  );
  return `<svg class="genie" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">${paths.join('')}</svg>`;
}
const flower = '<svg aria-hidden="true" viewBox="-12 -12 24 24" class="flower">'+Array.from({length:8},(_,i)=>'<ellipse cx="0" cy="-6.5" rx="1.8" ry="4.4" transform="rotate('+i*45+')"/>').join('')+'</svg>';
const divider = '<div class="divider" aria-hidden="true">'+flower+'</div>';
const arch = '<svg width="0" height="0" aria-hidden="true" class="arch-def"><defs><clipPath id="doorway" clipPathUnits="objectBoundingBox"><path d="M0 1V.30Q.005 .27 .045 .264Q.047 .196 .118 .191Q.142 .132 .223 .13Q.267 .079 .35 .083Q.435 .051 .5 0Q.565 .051 .65 .083Q.733 .079 .777 .13Q.858 .132 .882 .191Q.953 .196 .955 .264Q.995 .27 1 .30V1Z"/></clipPath></defs></svg>';

function opening() {
  return `<section class="opening garden-opening" aria-labelledby="couple">
    ${arch}<header class="mast"><span class="mini-mark">${esc(cfg.monogram.join(' / '))}</span><span>Wedding invitation</span></header>
    <div class="gate-stage">
      <div class="arch-frame">
        <div class="arch-outer"></div><div class="arch-lining"></div>
        <div class="doorway">
          <section id="blessing" class="gate-reveal" tabindex="-1" aria-labelledby="blessing-heading">
            <p class="arabic" lang="ar" dir="rtl">${esc(cfg.blessing)}</p>
            ${divider}<h2 id="blessing-heading">Our invitation</h2>
            <p class="prose">${esc(cfg.invitation)}</p><div class="sign">${names}</div>
          </section>
          <div class="gate-door left" aria-hidden="true"></div><div class="gate-door right" aria-hidden="true"></div>
        </div>
        <div class="nameplate">
          ${divider}<p class="kicker">The ${esc(primary.name)} of</p>
          <h1 id="couple"><span>${esc(cfg.bride.name)}</span><small>and</small><span>${esc(cfg.groom.name)}</span></h1>
          <p class="cover-date">${esc(fullDate)}</p>
        </div>
        <a class="open-gate" href="#blessing" aria-label="Open the gates"><span class="gate-seal">${mark}</span><span class="gate-label">Open the gates</span></a>
      </div>
      <div class="threshold" aria-hidden="true"></div>
    </div>
    <div class="cover-foot"><span>${esc(venue(primary.venue).address.at(-1))} · ${esc(time(primary.start))}</span></div>
  </section>`;
}
function atmosphere() {
  return `<div class="ambient-field" aria-hidden="true"></div><div class="petal-field" aria-hidden="true"></div>
    <div class="invitation-controls"><button type="button" class="drift-control" hidden aria-label="Pause drifting blossoms" title="Pause drifting blossoms"><span aria-hidden="true">Ⅱ</span></button>
    <button type="button" class="music-control" hidden aria-label="Play music">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16V6l10-2v10M9 9l10-2"/><ellipse cx="6.7" cy="17" rx="2.4" ry="1.7"/><ellipse cx="16.7" cy="15" rx="2.4" ry="1.7"/></svg>
      <span>Play music</span></button></div><audio preload="none" loop src="/wedding-music.mp3"></audio><span id="music-status" class="sr-only" role="status"></span>`;
}
function family(person, bride) {
  const relation = bride ? 'Daughter' : 'Son';
  return `<article class="family"><p class="kicker">${bride?'The bride':'The groom'}</p><h3>${esc(person.name)}</h3>
    <p>${relation} of <strong>${esc(person.parents)}</strong></p>
    <address>${person.address.map(esc).join('<br>')}</address>
    ${person.grandparents?.length ? '<p>Grand'+relation.toLowerCase()+' of<br>'+person.grandparents.map(pair => '<strong>'+esc(pair)+'</strong>').join('<br>and<br>')+'</p>':''}</article>`;
}
function couple() {
  return `<section id="families" tabindex="-1" class="chapter families" aria-label="Bride and groom"><div class="spread">${family(cfg.bride,true)}<div class="join" aria-hidden="true">${flower}</div>${family(cfg.groom,false)}</div></section>`;
}
function countdown() {
  return `<section class="chapter count" aria-labelledby="count-heading"><h2 id="count-heading">Until our ${esc(primary.name)}</h2>
    <div id="clock" role="timer" aria-live="off" data-target="${esc(primary.start)}">${['Days','Hours','Minutes','Seconds'].map(u=>'<div><span>––</span><small>'+u+'</small></div>').join('')}</div>
    <p id="celebration-message" hidden>Our wedding day has arrived!</p>
    <time datetime="${esc(primary.start)}">${esc(fullDate)} · ${esc(time(primary.start))} IST</time></section>`;
}
function calendarLink(ceremony) {
  const stamp = value => new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const escapeText = value => value.replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const place = venue(ceremony.venue);
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Invitation//Calendar//EN',
    'BEGIN:VEVENT', 'UID:' + ceremony.id + '@suhana-weds-sakeer.vercel.app',
    'DTSTAMP:' + stamp(Date.now()), 'DTSTART:' + stamp(ceremony.start),
    ...(ceremony.end ? ['DTEND:' + stamp(ceremony.end)] : []),
    'SUMMARY:' + escapeText(cfg.bride.first + ' & ' + cfg.groom.first + ' — ' + ceremony.name),
    'LOCATION:' + escapeText([place.name, ...place.address].join(', ')),
    'END:VEVENT', 'END:VCALENDAR', ''
  ];
  const href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.join('\r\n'));
  return '<a class="text-action" download="' + esc(ceremony.id) + '.ics" href="' + esc(href) + '">Add to calendar</a>';
}

function celebrations() {
  return `<section class="chapter events" aria-label="Wedding celebrations">${events.map(c=>`<article class="ceremony">
    ${paper()}<div class="on-paper"><p class="kicker">The ceremony</p><h2>${esc(c.name)}</h2>
    <div class="date-line"><span>${esc(date(c.start,{weekday:'long'}))}</span><strong>${esc(date(c.start,{day:'2-digit'}))}</strong><span>${esc(date(c.start,{month:'long',year:'numeric'}))}</span></div>
    <p>${esc(time(c.start))}${c.end?' – '+esc(time(c.end)):''} IST</p><p>${esc(venue(c.venue).name)}</p>${c.description?'<p>'+esc(c.description)+'</p>':''}
    ${calendarLink(c)}</div></article>`).join('')}</section>`;
}
function directions() {
  return `<section class="chapter venues" aria-label="Venue and directions">${venues.map(v=>`<article><p class="kicker">${esc(events.filter(c=>c.venue===v.id).map(c=>c.name).join(' & '))} venue</p><h2>${esc(v.name)}</h2><address>${v.address.map(esc).join('<br>')}</address>
    ${[v.landmark,v.parking].filter(Boolean).map(t=>'<p>'+esc(t)+'</p>').join('')}
    <a class="text-action" href="${esc(mapsUrl(v))}" target="_blank" rel="noopener">Get directions ${arrow}</a></article>`).join('')}</section>`;
}
function rsvp() {
  return `<section class="chapter reply" aria-labelledby="rsvp-heading"><div class="reply-sheet"><h2 id="rsvp-heading">RSVP</h2>
    <p>Kindly let us know if you can join us.</p>
    <form method="post" action="${esc(cfg.rsvp.endpoint)}" id="rsvp">
      <label for="guest">Your name</label><input id="guest" name="guest" type="text" autocomplete="name" maxlength="120" required>
      <fieldset><legend>Will you be attending?</legend><label><input type="radio" name="attendance" value="yes" required>Joyfully accepts</label>
      <label><input type="radio" name="attendance" value="no" required>Regretfully declines</label></fieldset>
      <div id="attending-fields" hidden><label for="guests">Number of accompanying guests</label><input id="guests" name="guests" type="number" min="0" max="${cfg.rsvp.maxAccompanying}" step="1" value="0" inputmode="numeric">
      ${events.length>1?'<fieldset><legend>Ceremonies you will attend</legend>'+events.map(e=>'<label><input type="checkbox" name="events" value="'+esc(e.id)+'">'+esc(e.name)+'</label>').join('')+'</fieldset>':''}</div>
      <button class="submit" type="submit">Send reply <span aria-hidden="true">→</span></button>
    </form><p role="status" aria-live="polite" id="reply-status"></p>
    <noscript>Enable JavaScript to send your RSVP.</noscript></div></section>`;
}
function closing() {
  return `<section class="chapter closing" aria-labelledby="closing-heading"><div class="closing-mark">${paper()}<img src="/closing-monogram.webp" alt="S &amp; S" width="76" height="82"></div>
    <h2 id="closing-heading">With Love</h2><p>${esc(cfg.closing)}</p>
    <p class="compliments">${esc(cfg.compliments)}</p>
    ${cfg.contacts.map(c=>`<p>${esc(c.name)} ${c.phone?`<a aria-label="Call ${esc(c.name)}" href="tel:${esc(c.phone)}">Call</a>`:''} ${c.whatsapp?`<a aria-label="Message ${esc(c.name)} on WhatsApp" href="https://wa.me/${c.whatsapp.replace(/\D/g,'')}">WhatsApp</a>`:''}</p>`).join('')}
    <div class="parting-blessing"><div class="parting-inner">${divider}
      <p class="arabic" lang="ar" dir="rtl">${esc(cfg.closingBlessing.arabic)}</p>
      <p class="translation" lang="en">“${esc(cfg.closingBlessing.translation)}”</p>
    </div></div></section>`;
}
export function render() {
  const s=cfg.sharing;
  const origin = process.env.SITE_URL || s.canonicalUrl;
  const canonical = s.canonicalUrl || (origin ? new URL('/wedding-invitation',origin).href : null);
  const image = s.imageUrl && origin ? new URL(s.imageUrl,origin).href : s.imageUrl;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
    <title>${esc(s.title)}</title><meta name="description" content="${esc(s.description)}"><meta name="robots" content="${s.index?'index,follow':'noindex,nofollow'}">
    <meta property="og:type" content="website"><meta property="og:title" content="${esc(s.title)}"><meta property="og:description" content="${esc(s.description)}">
    ${canonical?`<link rel="canonical" href="${esc(canonical)}"><meta property="og:url" content="${esc(canonical)}">`:''}
    ${image?`<meta property="og:image" content="${esc(image)}"><meta property="og:image:alt" content="${esc(s.title)}">`:''}
    <link rel="preload" href="/fonts/script.woff" as="font" type="font/woff" crossorigin><link rel="icon" href="/favicon.svg"><link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/garden.css"><script type="module" src="/app.js"></script>
    </head><body>${atmosphere()}<main>${[opening,couple,countdown,celebrations,directions,rsvp,closing].map(fn=>fn()).join('')}</main></body></html>`;
}
export const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="32" fill="#fffaf1"/><text fill="#853c51" x="50%" y="67%" text-anchor="middle" font-family="serif" font-size="32" letter-spacing="-4">${esc(cfg.monogram.join(''))}</text></svg>`;
