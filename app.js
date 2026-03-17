/* ============================================================
   STONE AGE GUI - app.js
   Primal JavaScript. No frameworks. Just rocks and fire.
   ============================================================ */

'use strict';

// ============================================================
// FIRE PARTICLE SYSTEM
// ============================================================
(function () {
  const canvas = document.getElementById('fireCanvas');
  const ctx    = canvas.getContext('2d');

  let W, H;
  const particles = [];
  const PARTICLE_COUNT = 120;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  // Spawn points along the bottom – simulate a far-back campfire glow
  function spawnParticle() {
    const x = W * 0.5 + (Math.random() - 0.5) * W * 0.55;
    return {
      x,
      y: H + 10,
      vx: (Math.random() - 0.5) * 1.2,
      vy: -(Math.random() * 2.5 + 1.0),
      alpha: Math.random() * 0.5 + 0.2,
      size:  Math.random() * 18 + 6,
      hue:   Math.random() * 35,          // 0–35 → red→orange
      life:  1.0,
      decay: Math.random() * 0.012 + 0.006,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: (Math.random() - 0.5) * 0.08,
    };
  }

  // Init pool
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = spawnParticle();
    p.y = H - Math.random() * H * 0.6;   // stagger start heights
    particles.push(p);
  }

  function drawParticle(p) {
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
    grad.addColorStop(0,   `hsla(${p.hue + 20}, 100%, 80%, ${p.alpha})`);
    grad.addColorStop(0.4, `hsla(${p.hue},      100%, 60%, ${p.alpha * 0.7})`);
    grad.addColorStop(1,   `hsla(${p.hue - 10}, 80%,  30%, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);

    // Soft fire glow base at bottom
    const baseGrad = ctx.createLinearGradient(0, H, 0, H - 200);
    baseGrad.addColorStop(0, 'rgba(180,60,0,0.12)');
    baseGrad.addColorStop(1, 'rgba(180,60,0,0)');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, H - 200, W, 200);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.wobble += p.wobbleSpeed;
      p.x += p.vx + Math.sin(p.wobble) * 0.4;
      p.y += p.vy;
      p.life -= p.decay;
      p.alpha = p.life * 0.55;
      p.size  = p.life * (Math.random() * 16 + 6);
      p.hue   = (1 - p.life) * 40;  // red (0) → orange (40) as it rises

      if (p.life <= 0 || p.y < 0) {
        particles[i] = spawnParticle();
      } else {
        drawParticle(p);
      }
    }

    requestAnimationFrame(tick);
  }

  tick();
}());


// ============================================================
// BURST PARTICLE SYSTEM  (click sparks / button effects)
// ============================================================
(function () {
  const canvas = document.getElementById('burstCanvas');
  const ctx    = canvas.getContext('2d');
  let W, H;
  const bursts = [];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  function createBurst(x, y, count, color1, color2) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      bursts.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 3,
        alpha: 1,
        size: Math.random() * 6 + 2,
        color: Math.random() > 0.5 ? color1 : color2,
        gravity: 0.18,
        decay: Math.random() * 0.03 + 0.02,
      });
    }
  }
  window.createBurst = createBurst;  // expose globally

  function animateBursts() {
    ctx.clearRect(0, 0, W, H);
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += b.gravity;
      b.alpha -= b.decay;
      if (b.alpha <= 0) { bursts.splice(i, 1); continue; }
      ctx.globalAlpha = b.alpha;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(animateBursts);
  }
  animateBursts();
}());


// ============================================================
// MESSAGE LOG
// ============================================================
const messageLog = document.getElementById('messageLog');
function addLog(msg) {
  // Remove 'new-entry' from previous entries
  messageLog.querySelectorAll('.log-entry').forEach(e => e.classList.remove('new-entry'));

  const entry = document.createElement('div');
  entry.className = 'log-entry new-entry';
  entry.textContent = msg;
  messageLog.appendChild(entry);
  messageLog.scrollTop = messageLog.scrollHeight;

  // Keep max 20 entries
  while (messageLog.children.length > 20) {
    messageLog.removeChild(messageLog.firstChild);
  }
}


// ============================================================
// TRIBE STATS
// ============================================================
const stats = {
  food:  60,
  fire:  40,
  tribe: 75,
  rain:  25,
};

function updateStat(name, delta) {
  stats[name] = Math.max(0, Math.min(100, stats[name] + delta));
  const bar = document.getElementById(name + 'Bar');
  const val = document.getElementById(name + 'Val');
  if (bar) bar.style.width = stats[name] + '%';
  if (val) val.textContent = Math.round(stats[name]);
}

// Natural stat decay/fluctuation
setInterval(() => {
  updateStat('food',  (Math.random() - 0.7) * 2.5);
  updateStat('fire',  (Math.random() - 0.6) * 1.5);
  updateStat('tribe', (Math.random() - 0.5) * 1.0);
  updateStat('rain',  (Math.random() - 0.55) * 1.2);

  // Warn events
  if (stats.food < 20 && Math.random() < 0.3)
    addLog('🍖 FOOD VERY LOW! TRIBE HUNGRY! MUST HUNT!');
  if (stats.fire < 15 && Math.random() < 0.3)
    addLog('🌑 FIRE DYING! DARKNESS COME! MAKE FIRE QUICK!');
}, 2500);


// ============================================================
// BUTTON ACTIONS
// ============================================================

// --- Make Fire ---
let fireActive = false;
window.makeFire = function () {
  const btn = document.getElementById('fireBtn');
  if (fireActive) return;
  fireActive = true;

  btn.style.pointerEvents = 'none';
  addLog('🔥 UGH BANG ROCKS TOGETHER... FIRE!!! TRIBE WARM!');
  updateStat('fire',  Math.random() * 20 + 15);
  updateStat('tribe', Math.random() * 8 + 3);

  // burst sparks at button
  const rect = btn.getBoundingClientRect();
  const cx = rect.left + rect.width  / 2;
  const cy = rect.top  + rect.height / 2;
  createBurst(cx, cy, 40, '#FF6600', '#FFCC00');
  triggerScreenRumble();

  // Animate the fire icon
  btn.querySelector('.btn-icon').style.animation = 'shakeEl 0.3s ease-in-out 3';
  setTimeout(() => {
    btn.querySelector('.btn-icon').style.animation = '';
    btn.style.pointerEvents = '';
    fireActive = false;
  }, 1200);
};

// --- Hunt Mammoth ---
const huntMessages = [
  ['🦣 MAMMOTH SPOTTED!! TRIBE RUN FAST WITH SPEARS!!!', true],
  ['🎯 GREAT HUNT! MUCH MEAT! TRIBE FEAST TONIGHT!', true],
  ['💨 MAMMOTH TOO FAST... GET AWAY. TRIBE SAD.', false],
  ['🦴 FOUND OLD MAMMOTH BONES. BETTER THAN NOTHING!', false],
  ['🦣 WHOLE TRIBE HUNT TOGETHER! MIGHTY KILL!', true],
  ['😤 MAMMOTH ANGRY! CHARGE TRIBE! EVERYONE RUN!', false],
  ['🎉 BABY MAMMOTH CONFUSED BY TRIBE. EASY CATCH!', true],
];
window.huntMammoth = function () {
  const btn = document.getElementById('huntBtn');
  btn.disabled = true;
  setTimeout(() => { btn.disabled = false; }, 2000);

  const [msg, success] = huntMessages[Math.floor(Math.random() * huntMessages.length)];
  addLog(msg);

  if (success) {
    updateStat('food',  Math.random() * 25 + 15);
    updateStat('tribe', Math.random() * 10 + 5);
    const rect = btn.getBoundingClientRect();
    createBurst(rect.left + rect.width/2, rect.top + rect.height/2, 30, '#8B4513', '#CD853F');
  } else {
    updateStat('tribe', -(Math.random() * 8 + 2));
    const rect = btn.getBoundingClientRect();
    createBurst(rect.left + rect.width/2, rect.top + rect.height/2, 20, '#555', '#888');
  }
  triggerScreenRumble();
};

// --- Rain Dance ---
let dancing = false;
window.doRainDance = function () {
  const btn = document.getElementById('danceBtn');
  if (dancing) return;
  dancing = true;
  btn.disabled = true;

  const danceSteps = [
    '💃 TRIBE BEGIN RAIN DANCE! STOMP STOMP STOMP!',
    '🥁 DRUM BEAT FASTER! SPIRITS AWAKEN!',
    '🌩️ CLOUDS GATHER... THUNDER RUMBLE...',
  ];
  let step = 0;
  const interval = setInterval(() => {
    if (step < danceSteps.length) {
      addLog(danceSteps[step++]);
      triggerScreenRumble();
    } else {
      clearInterval(interval);
      const success = Math.random() > 0.35;
      if (success) {
        addLog('🌧️ RAIN COME!!! TRIBE CELEBRATE! CROPS HAPPY!');
        updateStat('rain',  Math.random() * 30 + 20);
        updateStat('food',  Math.random() * 15 + 5);
        updateStat('tribe', Math.random() * 12 + 5);
        const rect = btn.getBoundingClientRect();
        createBurst(rect.left + rect.width/2, rect.top + rect.height/2, 50, '#4488FF', '#88CCFF');
      } else {
        addLog('😔 SPIRITS NOT LISTEN TODAY. RAIN DANCE FAIL. TRY AGAIN.');
        updateStat('tribe', -(Math.random() * 5));
      }
      btn.disabled = false;
      dancing = false;
    }
  }, 700);
};

// --- Volcano ---
window.triggerVolcano = function () {
  const btn = document.getElementById('volcanoBtn');
  btn.disabled = true;
  setTimeout(() => { btn.disabled = false; }, 3500);

  addLog('🌋 GROUND SHAKE!!! MOUNTAIN ANGRY!!! RUN!!!');

  // Screen flash overlay
  const flash = document.createElement('div');
  flash.className = 'volcano-flash';
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 1600);

  // Heavy screen rumble (do multiple)
  triggerScreenRumble();
  setTimeout(triggerScreenRumble, 200);
  setTimeout(triggerScreenRumble, 450);
  setTimeout(triggerScreenRumble, 700);

  // Massive burst from bottom center
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight;
  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      createBurst(
        cx + (Math.random()-0.5)*300,
        cy - Math.random()*200,
        60, '#FF4500', '#FF8C00'
      );
      createBurst(
        cx + (Math.random()-0.5)*200,
        cy - Math.random()*150,
        30, '#FF0000', '#FFCC00'
      );
    }, i * 180);
  }

  // Stat damage
  setTimeout(() => {
    updateStat('food',  -(Math.random() * 20 + 10));
    updateStat('tribe', -(Math.random() * 15 + 5));
    addLog('🔥 LAVA BURN EVERYTHING! TRIBE MUST REBUILD! UGH!');
  }, 1000);
};


// ============================================================
// DRUM CLICKER
// ============================================================
let drumCount = 0;
const drumPowerLevels = [
  [0,    'UGH...'],
  [5,    'BEAT THE DRUM!'],
  [15,   '🥁 RHYTHM GROWING!'],
  [30,   '🔥 TRIBE FEEL THE BEAT!'],
  [50,   '⚡ SPIRITS AWAKENING!'],
  [75,   '🌪️ ANCIENT POWER!'],
  [100,  '👁️ THE GREAT SPIRIT HEARS!'],
  [150,  '🌋 EARTH TREMBLES!'],
  [200,  '🦣 MAMMOTHS FLEE IN TERROR!'],
  [300,  '☄️ GODS OF STONE AGE DESCEND!'],
  [500,  '💫 YOU ARE THE DRUM GOD!!! UGH!!!'],
];

window.beatDrum = function () {
  drumCount++;
  const countEl = document.getElementById('drumCount');
  const drumBtn = document.getElementById('drumBtn');
  const powerEl = document.getElementById('drumPower');

  countEl.textContent = drumCount;

  // Pop animation
  countEl.classList.remove('pop');
  void countEl.offsetWidth; // reflow
  countEl.classList.add('pop');

  // Drum beat animation
  drumBtn.classList.remove('beat');
  void drumBtn.offsetWidth;
  drumBtn.classList.add('beat');

  // Burst sparks from drum
  const rect = drumBtn.getBoundingClientRect();
  createBurst(
    rect.left + rect.width/2,
    rect.top  + rect.height/2,
    8,
    '#8B4513', '#CD853F'
  );

  // Power level text
  let power = drumPowerLevels[0][1];
  for (const [threshold, label] of drumPowerLevels) {
    if (drumCount >= threshold) power = label;
  }
  powerEl.textContent = power;

  // Milestone log messages
  const milestones = {
    1:   '🥁 FIRST BEAT! TRIBE LISTEN!',
    10:  '🎵 DRUM SONG SPREAD THROUGH CAVE!',
    25:  '🔥 FIRE DANCE WITH YOUR BEAT!',
    50:  '⚡ ANCIENT SPIRITS STIR!',
    100: '🌋 THE MOUNTAIN SHAKES TO YOUR BEAT! UGH!!!',
    200: '👁️ GREAT SPIRIT AWAKENED! TRIBE UNITED!',
    500: '☄️ YOU HAVE ASCENDED TO DRUM GOD STATUS!!!',
  };
  if (milestones[drumCount]) addLog(milestones[drumCount]);

  // Occasional screen rumble at high beat count
  if (drumCount > 50 && Math.random() < 0.06) triggerScreenRumble();
};


// ============================================================
// STONE WHEEL
// ============================================================
let wheelSpins = 0;
const wheelMessages = [
  'ROUND THING DISCOVERED!',
  'UGH... IT ROLL!',
  'TRIBE AMAZED BY WHEEL!',
  'WHEEL FASTER THAN LEGS!',
  'CHIEF STEAL WHEEL IDEA...',
  'WHEELS ON CART = GENIUS!',
  'INVENTION OF CENTURY!!! UGH!',
  'WHEEL REVOLUTION STARTED!',
];

window.spinWheel = function () {
  const wheel  = document.getElementById('stoneWheel');
  const status = document.getElementById('wheelStatus');

  if (wheel.classList.contains('spinning')) return;

  wheel.classList.add('spinning');
  wheelSpins++;

  const msg = wheelMessages[Math.floor(Math.random() * wheelMessages.length)];
  status.textContent = msg;

  const rect = wheel.getBoundingClientRect();
  createBurst(
    rect.left + rect.width/2,
    rect.top  + rect.height/2,
    25, '#8B7355', '#D2B48C'
  );

  if (wheelSpins === 1) addLog('⚙️ TRIBE DISCOVER: ROUND THING ROLL! CALL IT... WHEEL!');
  else if (wheelSpins === 5) addLog('⚙️ TRIBE NOW HAVE 5 WHEELS. TOO MANY WHEELS. UGH.');
  else if (wheelSpins % 10 === 0) addLog(`⚙️ ${wheelSpins} WHEEL SPINS! WHEEL MASTER!!!`);

  setTimeout(() => {
    wheel.classList.remove('spinning');
  }, 800);
};


// ============================================================
// STONE CARVING RUMBLE
// ============================================================
window.triggerRumble = function (el) {
  el.classList.remove('rumbling');
  void el.offsetWidth;
  el.classList.add('rumbling');

  const rect = el.getBoundingClientRect();
  const cx = rect.left + rect.width  / 2;
  const cy = rect.top  + rect.height / 2;
  createBurst(cx, cy, 18, '#8B4513', '#D2691E');

  const carvingLogs = [
    '🪨 THE ANCIENT DRAWINGS SPEAK!',
    '👁️ CAVE ART SHOWS PATH TO GREAT HUNT!',
    '🦴 ANCESTORS DREW THIS LONG AGO...',
    '🌟 MARKINGS GLOW WITH OLD MAGIC!',
    '🪨 STONE REMEMBER EVERYTHING...',
    '✨ THE SPIRITS IN THE DRAWING WAKE!',
  ];
  addLog(carvingLogs[Math.floor(Math.random() * carvingLogs.length)]);
  triggerScreenRumble();
};


// ============================================================
// SCREEN RUMBLE
// ============================================================
function triggerScreenRumble() {
  const overlay = document.getElementById('rumbleOverlay');
  const body    = document.body;

  overlay.classList.remove('active');
  void overlay.offsetWidth;
  overlay.classList.add('active');

  body.style.transition = 'transform 0.05s';
  const shakeSteps = [
    [-4, 2], [4, -3], [-3, 4], [3, -2], [-2, 2], [2, -1], [0, 0],
  ];
  shakeSteps.forEach(([x, y], i) => {
    setTimeout(() => {
      body.style.transform = `translate(${x}px, ${y}px)`;
      if (i === shakeSteps.length - 1) body.style.transform = '';
    }, i * 50);
  });
}
window.triggerScreenRumble = triggerScreenRumble;


// ============================================================
// TORCH MOUSE PARALLAX
// ============================================================
document.addEventListener('mousemove', (e) => {
  const mx = e.clientX / window.innerWidth;
  const my = e.clientY / window.innerHeight;

  // Subtle parallax on cave wall
  const wall = document.querySelector('.cave-wall');
  if (wall) {
    wall.style.transform = `translate(${(mx - 0.5) * 8}px, ${(my - 0.5) * 6}px)`;
  }

  // Track mouse on buttons for shimmer effect
  document.querySelectorAll('.stone-btn').forEach(btn => {
    const r = btn.getBoundingClientRect();
    const bx = ((e.clientX - r.left) / r.width  * 100).toFixed(1);
    const by = ((e.clientY - r.top)  / r.height * 100).toFixed(1);
    btn.style.setProperty('--mx', bx + '%');
    btn.style.setProperty('--my', by + '%');
  });
});


// ============================================================
// RANDOM AMBIENT EVENTS
// ============================================================
const ambientEvents = [
  '🦴 WOLF HOWL HEARD IN DISTANCE...',
  '🌑 MOON FULL TONIGHT. SPIRITS RESTLESS.',
  '🌿 STRANGE BERRIES FOUND NEAR CAVE.',
  '🐆 SABER TOOTH CAT SPOTTED! STAY INSIDE!',
  '⭐ ELDER READS STARS... CHANGE COMING.',
  '🦅 EAGLE CIRCLE OVERHEAD. OMEN?',
  '🌋 DISTANT MOUNTAIN RUMBLE...',
  '🍄 SHAMAN EAT MUSHROOM. SHAMAN SEE THINGS.',
  '🎋 YOUNG ONES LEARN TO MAKE TOOL.',
  '🌊 RIVER RISE. FISH PLENTY!',
  '🦣 MAMMOTH MIGRATION BEGIN IN EAST.',
  '🔥 CAMP FIRE BURN THROUGH THE NIGHT.',
  '🪨 SOMEONE DROP BIG ROCK ON FOOT. OW.',
  '🌤️ SUNNY DAY! GOOD DAY TO HUNT!',
  '💧 RAIN YESTERDAY MAKE MUD EVERYWHERE. UGH.',
];

setInterval(() => {
  if (Math.random() < 0.4) {
    addLog(ambientEvents[Math.floor(Math.random() * ambientEvents.length)]);
  }
}, 8000);


// ============================================================
// STARTUP SEQUENCE
// ============================================================
window.addEventListener('load', () => {
  // Stagger startup messages
  setTimeout(() => addLog('🌅 SUN RISE. NEW DAY BEGIN.'), 800);
  setTimeout(() => addLog('🔥 FIRE STILL BURN FROM LAST NIGHT. GOOD SIGN!'), 1800);
  setTimeout(() => addLog('👁️ ELDER SAYS: GREAT HUNT TODAY. TRUST THE STONES.'), 3000);
});
