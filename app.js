'use strict';

/* ---------- strings ---------- */
const STR = {
  ar: {
    start:'بدء', stop:'إيقاف', stopped:'متوقف', running:'شغال',
    intervalTitle:'الفاصل بين التنبيهات', minute:'دقيقة',
    pressStart:'اضغط بدء عشان العداد يبدأ',
    nextAlert:(t)=>`التنبيه القادم ${t}`,
    hint:'سيب التطبيق في الخلفية. العداد بيكمل والشاشة مقفولة، والتنبيه بيشتغل في معاده.',
    settings:'الإعدادات', close:'إغلاق', language:'اللغة', fontSize:'حجم الخط',
    preview:'نموذج للخط: التنبيه القادم بعد 12:34', colour:'لون التطبيق',
    sound:'نغمة التنبيه', volume:'مستوى صوت التنبيه',
    volumeNote:'الصوت بيطلع على قناة إشعارات الموبايل، فبيتأثر بمستوى صوت الإشعارات.',
    vibrate:'اهتزاز مع كل تنبيه', testSound:'تجربة الصوت',
    pickFile:'اختار ملف صوت من الموبايل', fileName:'الملف: ',
    deadzone:'الشريط الفاضي على الشمال مخصص لمنطقة اللمس الميتة في شاشتك.',
    toneBell:'جرس', toneChime:'نغمة صاعدة', toneBeep:'بيب', toneFile:'ملف من الجهاز',
    alertTitle:'وقت التنبيه', alertBody:(m)=>`العداد خلص. التنبيه الجاي بعد ${m} دقيقة.`,
    audioWarn:'المتصفح مش شغال صوت. دوس «بدء» تاني عشان يشتغل.'
  },
  en: {
    start:'Start', stop:'Stop', stopped:'Stopped', running:'Running',
    intervalTitle:'Time between alerts', minute:'min',
    pressStart:'Press Start to begin the countdown',
    nextAlert:(t)=>`Next alert ${t}`,
    hint:'Leave the app in the background. The countdown keeps going with the screen locked and the alert fires on time.',
    settings:'Settings', close:'Close', language:'Language', fontSize:'Font size',
    preview:'Font preview: next alert in 12:34', colour:'App colour',
    sound:'Alert sound', volume:'Alert volume',
    volumeNote:'The alert plays on the phone\u2019s notification stream, so it follows your notification volume.',
    vibrate:'Vibrate on every alert', testSound:'Test the sound',
    pickFile:'Pick an audio file from the phone', fileName:'File: ',
    deadzone:'The empty strip on the left is reserved for your screen\u2019s dead touch zone.',
    toneBell:'Bell', toneChime:'Chime', toneBeep:'Beep', toneFile:'File from device',
    alertTitle:'Alert time', alertBody:(m)=>`Countdown finished. Next alert in ${m} min.`,
    audioWarn:'The browser is not playing audio. Tap Start again to wake it.'
  }
};
const t = (k) => STR[S.lang][k];

/* ---------- state ---------- */
const KEY = 'alert.state.v1';
const DEFAULTS = { interval:30, running:false, deadline:0, cycles:0, lang:'ar', scale:1, theme:0, sound:'bell', volume:80, vibrate:true, fileName:'' };
let S = Object.assign({}, DEFAULTS);
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) {}
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

const THEMES = ['#2F6BFF','#0E9AA7','#2E9E5B','#7C5CFC','#EF7A34','#E04F5F'];
const PRESETS = [15,30,45,60,90,120];
const AHEAD = 3;               // how many future alerts to arm on the audio clock
const RING_LEN = 2 * Math.PI * 104;

const $ = (id) => document.getElementById(id);
const el = {
  time:$('time'), ringLabel:$('ringLabel'), ringProg:$('ringProgress'),
  status:$('status'), next:$('next'), presets:$('presets'), intervalText:$('intervalText'),
  start:$('startBtn'), stop:$('stopBtn'), settings:$('settingsBtn'), sheet:$('sheet'),
  closeSheet:$('closeSheet'), langAr:$('langAr'), langEn:$('langEn'), fontRange:$('fontRange'),
  fontPreview:$('fontPreview'), swatches:$('swatches'), soundSelect:$('soundSelect'),
  soundFile:$('soundFile'), pickFile:$('pickFile'), fileName:$('fileName'), testSound:$('testSound'),
  volRange:$('volRange'), vibrate:$('vibrate'), hint:$('hint'), audioWarn:$('audioWarn'),
  intervalTitle:$('intervalTitle')
};

/* ---------- audio ---------- */
let ctx = null, master = null, keepAlive = null;
const queue = [];              // {cycle, nodes:[]}
let fileBuffer = null;

function ensureAudio(){
  if (!ctx){
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = S.volume / 100;
    master.connect(ctx.destination);
    // silent looping source: keeps Chrome treating this page as playing audio,
    // which is what stops it freezing the timers when the screen goes off
    const buf = ctx.createBuffer(1, Math.max(1, ctx.sampleRate), ctx.sampleRate);
    keepAlive = ctx.createBufferSource();
    keepAlive.buffer = buf;
    keepAlive.loop = true;
    const silent = ctx.createGain();
    silent.gain.value = 0.0001;
    keepAlive.connect(silent).connect(ctx.destination);
    keepAlive.start();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function envelope(node, when, dur, peak){
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(peak, when + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  node.connect(g).connect(master);
  return g;
}

function scheduleSound(when){
  const nodes = [];
  const kind = S.sound;
  if (kind === 'file' && fileBuffer){
    const src = ctx.createBufferSource();
    src.buffer = fileBuffer;
    envelope(src, when, Math.min(6, fileBuffer.duration || 3), 0.9);
    src.start(when);
    nodes.push(src);
    return nodes;
  }
  if (kind === 'chime'){
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const o = ctx.createOscillator(), at = when + i * 0.18;
      o.type = 'sine'; o.frequency.value = f;
      envelope(o, at, 1.1, 0.5);
      o.start(at); o.stop(at + 1.2);
      nodes.push(o);
    });
  } else if (kind === 'beep'){
    [0, 0.22, 0.44].forEach((d) => {
      const o = ctx.createOscillator(), at = when + d;
      o.type = 'square'; o.frequency.value = 1000;
      envelope(o, at, 0.14, 0.28);
      o.start(at); o.stop(at + 0.16);
      nodes.push(o);
    });
  } else {
    [880, 1320].forEach((f, i) => {
      const o = ctx.createOscillator(), at = when + i * 0.01;
      o.type = 'sine'; o.frequency.value = f;
      envelope(o, at, 1.3, i === 0 ? 0.55 : 0.3);
      o.start(at); o.stop(at + 1.4);
      nodes.push(o);
    });
  }
  return nodes;
}

function cancelQueue(){
  while (queue.length){
    const item = queue.pop();
    item.nodes.forEach((n) => { try { n.stop(0); } catch (e) {} });
  }
}

function deadlineFor(cycle){ return S.deadline + cycle * S.interval * 60000; }

function armQueue(){
  if (!S.running || !ctx) return;
  const now = Date.now();
  for (let c = 0; c < AHEAD; c++){
    if (queue.some((q) => q.cycle === c)) continue;
    const at = deadlineFor(c);
    if (at <= now - 500) continue;
    const delay = Math.max(0.05, (at - now) / 1000);
    queue.push({ cycle: c, nodes: scheduleSound(ctx.currentTime + delay) });
  }
  // drop entries whose cycle already passed
  for (let i = queue.length - 1; i >= 0; i--){
    if (deadlineFor(queue[i].cycle) < now - 2000) queue.splice(i, 1);
  }
}

/* ---------- alerts ---------- */
function vibrate(){
  if (S.vibrate && navigator.vibrate) navigator.vibrate([450, 220, 450]);
}

function notify(){
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const body = t('alertBody')(S.interval);
  const opts = { body, icon:'icon-192.png', badge:'icon-192.png', tag:'alert-cycle', renotify:true };
  if (navigator.serviceWorker && navigator.serviceWorker.ready){
    navigator.serviceWorker.ready.then((reg) => reg.showNotification(t('alertTitle'), opts)).catch(() => {});
  } else {
    try { new Notification(t('alertTitle'), opts); } catch (e) {}
  }
}

function askNotify(){
  if ('Notification' in window && Notification.permission === 'default'){
    try { Notification.requestPermission(); } catch (e) {}
  }
}

/* ---------- countdown ---------- */
function tick(){
  const now = Date.now();
  if (S.running){
    let fired = false;
    while (now >= S.deadline){
      S.cycles += 1;
      S.deadline += S.interval * 60000;
      fired = true;
    }
    if (fired){
      vibrate();
      notify();
      save();
      cancelQueue();
    }
    armQueue();
  }
  render();
}

function fmt(ms){
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
  const p = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${p(m)}:${p(s)}` : `${p(m)}:${p(s)}`;
}

function clockTime(ts){
  try {
    return new Date(ts).toLocaleTimeString(S.lang === 'ar' ? 'ar-EG' : 'en-GB',
      { hour:'numeric', minute:'2-digit' });
  } catch (e) { return ''; }
}

function render(){
  const total = S.interval * 60000;
  const remaining = S.running ? Math.max(0, S.deadline - Date.now()) : total;
  const frac = total > 0 ? remaining / total : 0;
  el.ringProg.style.strokeDasharray = String(RING_LEN);
  el.ringProg.style.strokeDashoffset = String(RING_LEN * (1 - frac));
  el.time.textContent = fmt(remaining);
  el.ringLabel.textContent = `${S.interval} ${t('minute')}`;
  el.intervalText.textContent = `${S.interval} ${t('minute')}`;
  if (S.running){
    el.status.textContent = t('running');
    el.status.classList.add('running');
    el.next.textContent = t('nextAlert')(clockTime(S.deadline));
  } else {
    el.status.textContent = t('stopped');
    el.status.classList.remove('running');
    el.next.textContent = t('pressStart');
  }
  document.querySelectorAll('.chip').forEach((c) => {
    c.setAttribute('aria-pressed', String(Number(c.dataset.min) === S.interval));
  });
  if (ctx && ctx.state === 'running') el.audioWarn.hidden = true;
}

/* ---------- actions ---------- */
function start(){
  ensureAudio();
  askNotify();
  S.running = true;
  S.cycles = 0;
  S.deadline = Date.now() + S.interval * 60000;
  cancelQueue();
  armQueue();
  save();
  render();
  if (!ctx || ctx.state !== 'running') el.audioWarn.hidden = false;
}

function stop(){
  S.running = false;
  cancelQueue();
  save();
  render();
}

function setIntervalMinutes(v){
  S.interval = Math.max(1, Math.min(720, v));
  if (S.running){
    S.deadline = Date.now() + S.interval * 60000;
    cancelQueue();
    armQueue();
  }
  save();
  render();
}

/* ---------- settings ---------- */
function applyTheme(){
  document.documentElement.style.setProperty('--accent', THEMES[S.theme] || THEMES[0]);
  const meta = document.querySelector('meta[name=theme-color]');
  if (meta) meta.setAttribute('content', THEMES[S.theme] || THEMES[0]);
  document.querySelectorAll('.swatch').forEach((s, i) => s.setAttribute('aria-pressed', String(i === S.theme)));
}

function applyScale(){
  document.documentElement.style.setProperty('--scale', String(S.scale));
  el.fontRange.value = String(Math.round(S.scale * 100));
  el.fontPreview.style.fontSize = `${0.85 * S.scale}rem`;
}

function applyLang(){
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  document.body.dir = document.documentElement.dir;
  el.start.textContent = t('start');
  el.stop.textContent = t('stop');
  el.hint.textContent = t('hint');
  el.intervalTitle.textContent = t('intervalTitle');
  el.settings.setAttribute('aria-label', t('settings'));
  el.closeSheet.setAttribute('aria-label', t('close'));
  document.querySelector('#sheetTitle').textContent = t('settings');
  document.querySelectorAll('.field')[0].querySelector('.label').textContent = t('language');
  document.querySelectorAll('.field')[1].querySelector('.label').textContent = t('fontSize');
  el.fontPreview.textContent = t('preview');
  document.querySelectorAll('.field')[2].querySelector('.label').textContent = t('colour');
  document.querySelectorAll('.field')[3].querySelector('.label').textContent = t('sound');
  el.soundSelect.options[0].text = t('toneBell');
  el.soundSelect.options[1].text = t('toneChime');
  el.soundSelect.options[2].text = t('toneBeep');
  el.soundSelect.options[3].text = t('toneFile');
  el.pickFile.textContent = t('pickFile');
  el.testSound.textContent = t('testSound');
  document.querySelectorAll('.field')[4].querySelector('.label').textContent = t('volume');
  $('volumeNote').textContent = t('volumeNote');
  document.querySelectorAll('.field')[5].querySelector('.label').textContent = t('vibrate');
  $('deadzoneNote').textContent = t('deadzone');
  el.audioWarn.textContent = t('audioWarn');
  el.langAr.setAttribute('aria-pressed', String(S.lang === 'ar'));
  el.langEn.setAttribute('aria-pressed', String(S.lang === 'en'));
  el.fileName.textContent = S.fileName ? (t('fileName') + S.fileName) : '';
  render();
}

function buildUi(){
  PRESETS.forEach((m) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.dataset.min = String(m);
    b.textContent = String(m);
    b.addEventListener('click', () => setIntervalMinutes(m));
    el.presets.appendChild(b);
  });
  THEMES.forEach((c, i) => {
    const s = document.createElement('button');
    s.type = 'button'; s.className = 'swatch'; s.style.background = c;
    s.setAttribute('aria-label', `theme ${i + 1}`);
    s.addEventListener('click', () => { S.theme = i; save(); applyTheme(); });
    el.swatches.appendChild(s);
  });
}

function wire(){
  el.start.addEventListener('click', start);
  el.stop.addEventListener('click', stop);
  $('minus').addEventListener('click', () => setIntervalMinutes(S.interval - 5));
  $('plus').addEventListener('click', () => setIntervalMinutes(S.interval + 5));
  el.settings.addEventListener('click', () => { el.sheet.hidden = false; });
  el.closeSheet.addEventListener('click', () => { el.sheet.hidden = true; });
  el.sheet.addEventListener('click', (e) => { if (e.target === el.sheet) el.sheet.hidden = true; });

  el.langAr.addEventListener('click', () => { S.lang = 'ar'; save(); applyLang(); });
  el.langEn.addEventListener('click', () => { S.lang = 'en'; save(); applyLang(); });

  el.fontRange.addEventListener('input', () => {
    S.scale = Number(el.fontRange.value) / 100;
    save(); applyScale();
  });

  el.soundSelect.addEventListener('change', () => {
    S.sound = el.soundSelect.value;
    el.pickFile.hidden = S.sound !== 'file';
    save();
    if (S.sound === 'file' && !fileBuffer) el.soundFile.click();
  });

  el.pickFile.addEventListener('click', () => el.soundFile.click());
  el.soundFile.addEventListener('change', () => {
    const f = el.soundFile.files && el.soundFile.files[0];
    if (!f) return;
    ensureAudio();
    const reader = new FileReader();
    reader.onload = () => {
      const buf = reader.result;
      (ctx.decodeAudioData(buf, (decoded) => {
        fileBuffer = decoded;
        S.sound = 'file'; S.fileName = f.name;
        el.soundSelect.value = 'file'; el.pickFile.hidden = false;
        save(); applyLang();
      }, () => {}));
    };
    reader.readAsArrayBuffer(f);
  });

  el.testSound.addEventListener('click', () => {
    ensureAudio();
    if (!ctx) return;
    if (S.sound === 'file' && !fileBuffer){ el.soundFile.click(); return; }
    scheduleSound(ctx.currentTime + 0.05);
  });

  el.volRange.addEventListener('input', () => {
    S.volume = Number(el.volRange.value);
    if (master) master.gain.value = S.volume / 100;
    save();
  });

  el.vibrate.addEventListener('change', () => { S.vibrate = el.vibrate.checked; save(); });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden){
      if (ctx && ctx.state === 'suspended') ctx.resume();
      if (S.running){ cancelQueue(); armQueue(); }
      render();
    }
  });
  window.addEventListener('pageshow', () => { if (S.running){ cancelQueue(); armQueue(); } });
  window.addEventListener('beforeunload', save);
}

function boot(){
  buildUi();
  wire();
  applyTheme();
  applyScale();
  applyLang();
  el.volRange.value = String(S.volume);
  el.vibrate.checked = S.vibrate;
  el.soundSelect.value = S.sound;
  el.pickFile.hidden = S.sound !== 'file';
  render();
  setInterval(tick, 500);
  if ('serviceWorker' in navigator){
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

boot();
