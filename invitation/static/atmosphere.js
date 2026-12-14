export function initMusic() {
  const audio = document.querySelector('audio');
  const toggle = document.querySelector('.music-control');
  const status = document.querySelector('#music-status');
  if (!audio.canPlayType('audio/mpeg')) return;
  audio.volume = 0.6;
  toggle.hidden = false;
  function update() {
    const label = audio.paused ? 'Play music' : 'Pause music';
    toggle.querySelector('span').textContent = label;
    toggle.setAttribute('aria-label', label);
    toggle.classList.toggle('playing', !audio.paused);
  }
  toggle.addEventListener('click', async () => {
    if (!audio.paused) { audio.pause(); return; }
    status.textContent = '';
    try { if (audio.error) audio.load(); await audio.play(); }
    catch { status.textContent = 'Music could not play. Tap Play music to retry.'; }
    update();
  });
  audio.addEventListener('play', update);
  audio.addEventListener('pause', update);
  audio.addEventListener('error', () => {
    audio.pause(); update();
    status.textContent = 'Music could not load. Tap Play music to retry.';
  });
}

const random = (low, high) => low + Math.random() * (high-low);
function initDriftingBlossoms(reducedMotion, isPaused) {
  const field = document.querySelector('.ambient-field');
  const narrow = matchMedia('(max-width:650px)');

  function drift(flower, side, progress = 0) {
    const duration = random(16000, 24000);
    const size = random(15, 23);
    flower.style.left = (side > 0 ? random(3, 17) : random(78, 93)) + '%';
    flower.style.width = flower.style.height = size + 'px';
    const sway = side * random(18, narrow.matches ? 38 : 75);
    const angle = random(-60, 60);
    const points = Array.from({length:9}, (_, i) => {
      const t = i / 8;
      const x = sway * (0.4 * t + Math.sin(2 * Math.PI * t));
      const rotate = angle + 155 * t + 18 * Math.sin(3 * Math.PI * t);
      return {
        transform:'translate3d('+x+'px,'+(108*t)+'vh,0) rotate('+rotate+'deg) rotateY('+(30*Math.sin(4*Math.PI*t))+'deg)',
        opacity:i === 0 || i === 8 ? 0 : 0.64
      };
    });
    const animation = flower.animate(points, {duration,easing:'linear'});
    animation.currentTime = duration * progress;
    animation.onfinish = () => { if (flower.isConnected) drift(flower,side); };
  }

  function refresh() {
    for (const flower of [...field.children]) {
      for (const animation of flower.getAnimations()) animation.cancel();
      flower.remove();
    }
    if (isPaused() || document.hidden || reducedMotion.matches) return;
    const count = narrow.matches ? 3 : 5;
    for (let i = 0; i < count; i++) {
      const flower = document.createElement('i');
      flower.className = 'cherry-flower';
      field.append(flower);
      // Seed different heights so blossoms are visible before the first touch.
      drift(flower, i % 2 ? -1 : 1, (i + random(0.32,0.68)) / count);
    }
  }
  document.addEventListener('visibilitychange', refresh);
  reducedMotion.addEventListener('change', refresh);
  narrow.addEventListener('change', refresh);
  refresh();
  return refresh;
}

export function initPetals(reducedMotion) {
  if (!Element.prototype.animate) return;
  const button = document.querySelector('.drift-control');
  let paused = false;
  const refreshDrift = initDriftingBlossoms(reducedMotion, () => paused);
  const layer = document.querySelector('.petal-field');
  const finePointer = matchMedia('(pointer:fine)');
  let lastSpawn = -Infinity, lastContact = -Infinity, lastY = scrollY, travel = 0;
  let finger = null, mouse = null;

  function release(x, y, wind, lift, bloom = true) {
    if (paused || document.hidden || reducedMotion.matches) return;
    const limit = innerWidth < 650 ? 12 : 18;
    if (layer.childElementCount >= limit) return;
    const element = document.createElement('i');
    element.className = bloom ? 'cherry-flower' : 'loose-petal';
    const size = bloom ? random(17,30) : random(9,18);
    element.style.cssText = 'left:'+x+'px;top:'+y+'px;width:'+size+'px;height:'+size+'px';
    layer.append(element);
    const angle = random(-120,120), twist = random(55,160)*Math.sign(wind || 1);
    const duration = random(1750,2800);
    // The lift at release turns into a flutter and a gentle fall.
    const frame = (dx, dy, rotation, roll, scale, opacity, offset) => ({
      transform:'translate3d('+dx+'px,'+dy+'px,0) rotate('+rotation+'deg) rotateY('+roll+'deg) scale('+scale+')',
      opacity,offset
    });
    const animation = element.animate([
      frame(0,0,angle,0,.48,0,0),
      frame(wind*.12,-lift*.62,angle+twist*.12,22,.95,.91,.13),
      frame(wind*.46,-lift,angle+twist*.48,-32,1,.92,.38),
      frame(wind*.69,-lift*.35+12,angle+twist*.76,46,.90,.77,.69),
      frame(wind,lift*.38+40,angle+twist,6,.78,0,1)
    ],{duration,easing:'linear'});
    animation.onfinish = animation.oncancel = () => element.remove();
    lastSpawn = performance.now();
  }
  function burst(x,y) {
    lastContact = performance.now();
    release(x,y,random(-66,-34),random(40,70));
    release(x,y,random(36,95),random(30,65));
    release(x+3,y,random(-18,26),random(66,95),false);
  }
  function trace(x,y,prior) {
    if (!prior) return {x,y};
    const dx = x-prior.x, dy = y-prior.y;
    if (Math.hypot(dx,dy)<18 || performance.now()-lastSpawn<85) return prior;
    release(x,y,Math.max(-130,Math.min(130,dx*.8+random(-40,40))),random(25,60),Math.random()>.28);
    return {x,y};
  }
  // Touch events continue during native scrolling after the browser cancels pointermove.
  addEventListener('touchstart', e=>{
    const t=e.touches[0]; if (paused || !t || button.contains(e.target)) return;
    finger={x:t.clientX,y:t.clientY}; burst(finger.x,finger.y);
  },{passive:true});
  addEventListener('touchmove', e=>{
    const t=e.touches[0]; if (paused || !t || button.contains(e.target)) return;
    lastContact=performance.now();finger=trace(t.clientX,t.clientY,finger);
  },{passive:true});
  addEventListener('touchend', ()=>{finger=null;},{passive:true});
  addEventListener('touchcancel', ()=>{finger=null;},{passive:true});
  addEventListener('pointerdown',e=>{if(!paused && e.pointerType!=='touch' && !button.contains(e.target))burst(e.clientX,e.clientY);},{passive:true});
  addEventListener('pointermove',e=>{
    if(!paused && e.pointerType!=='touch' && finePointer.matches && !button.contains(e.target)) mouse=trace(e.clientX,e.clientY,mouse);
  },{passive:true});
  addEventListener('scroll',()=>{
    const delta = scrollY-lastY; lastY=scrollY;
    if (paused) return;
    travel+=Math.abs(delta);
    if (reducedMotion.matches || delta===0 || performance.now()-lastContact<180 || performance.now()-lastSpawn<105 || travel<24) return;
    travel=0;
    const side=Math.random()>.5 ? 1 : -1;
    const x=side===1 ? random(0,innerWidth*.15) : random(innerWidth*.85,innerWidth);
    const y=random(innerHeight*.20,innerHeight*.87);
    release(x,y,side*random(70,Math.min(270,innerWidth*.44)),delta>0 ? random(55,125) : random(12,42));
  },{passive:true});
  function clear() {
    for (const child of [...layer.children]) {
      for (const animation of child.getAnimations()) animation.cancel();
      child.remove();
    }
  }
  function updateButton() {
    const label = paused ? 'Resume blossoms' : 'Pause blossoms';
    button.hidden = reducedMotion.matches;
    button.title = label;
    button.setAttribute('aria-label', label);
    button.firstElementChild.textContent = paused ? '▸' : 'Ⅱ';
  }
  button.addEventListener('click', () => {
    paused = !paused;
    finger = mouse = null;
    travel = 0;
    lastY = scrollY;
    clear();
    refreshDrift();
    updateButton();
  });
  updateButton();
  reducedMotion.addEventListener('change', () => {
    clear();
    updateButton();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
}
