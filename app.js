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
    volumeNote:'الصوت بيطلع من التطبيق نفسه بالنغمة اللي تختارها، مش من نغمة إشعارات الموبايل.',
    vibrate:'اهتزاز مع كل تنبيه', testSound:'تجربة الصوت',
    pickFile:'اختار ملف صوت من الموبايل', fileName:'الملف: ',
    deadzone:'الشريط الفاضي على الشمال مخصص لمنطقة اللمس الميتة في شاشتك.',
    save:'حفظ', saved:'تم الحفظ', version:'الإصدار',
    srcTitle:'مصدر صوت التنبيه', srcNotif:'إشعارات الموبايل', srcApp:'نغمة التطبيق',
    noteNotif:'التنبيه بيطلع من إشعار النظام، فصوته على مستوى صوت إشعارات الموبايل. النغمة بتتغير من إعدادات أندرويد: الإشعارات ← تطبيق كروم ← قناة الموقع ده ← الصوت، وتختار أي نغمة من نغمات الجهاز.',
    noteApp:'الصوت بيطلع من التطبيق نفسه بالنغمة اللي تختارها، ومفيش إشعار من الموبايل خالص، فمفيش صوت تاني معاه.',
    cuesTitle:'أصوات البدء والإيقاف', cueStart:'صوت البدء', cueStop:'صوت الإيقاف',
    cueTest:'تجربة', cueFile:'ملف', cueNote:'صوت قصير بيتنطق لما تدوس بدء ولما تدوس إيقاف، وبيتبع نفس مستوى صوت التطبيق.',
    cueUp:'نغمة صاعدة', cueDown:'نغمة هابطة', cueDing:'دينج', cueLow:'نغمة واطية',
    cueClick:'نقرة', cueNone:'بدون', cueFileOpt:'ملف من الجهاز',
    toneBell:'جرس', toneChime:'نغمة صاعدة', toneBeep:'بيب',
    tonePing:'بينج', toneAlarm:'إنذار', toneDing:'دينج', toneBuzz:'باز',
    toneFile:'ملف من الجهاز',
    alertTitle:'وقت التنبيه', alertBody:(m)=>`العداد خلص. التنبيه الجاي بعد ${m} دقيقة.`,
    audioWarn:'الصوت مقفول من المتصفح. دوس على الشاشة أو «بدء» تاني عشان يشتغل.'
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
    volumeNote:'The sound is played by the app itself with the tone you choose, not by the phone\u2019s notification sound.',
    vibrate:'Vibrate on every alert', testSound:'Test the sound',
    pickFile:'Pick an audio file from the phone', fileName:'File: ',
    deadzone:'The empty strip on the left is reserved for your screen\u2019s dead touch zone.',
    save:'Save', saved:'Saved', version:'Version',
    srcTitle:'Alert sound source', srcNotif:'Phone notifications', srcApp:'In-app tone',
    noteNotif:'The alert comes from the system notification, so its volume follows the phone notification volume. The tone is chosen in Android settings: Notifications, Chrome, this site\u2019s channel, Sound.',
    noteApp:'The sound comes from the app with the tone you choose. No phone notification is posted, so nothing plays on top of it.',
    cuesTitle:'Start and stop sounds', cueStart:'Start sound', cueStop:'Stop sound',
    cueTest:'Test', cueFile:'File', cueNote:'A short sound on Start and another on Stop, at the same app volume.',
    cueUp:'Rising', cueDown:'Falling', cueDing:'Ding', cueLow:'Low',
    cueClick:'Click', cueNone:'None', cueFileOpt:'File from device',
    toneBell:'Bell', toneChime:'Chime', toneBeep:'Beep',
    tonePing:'Ping', toneAlarm:'Alarm', toneDing:'Ding', toneBuzz:'Buzz',
    toneFile:'File from device',
    alertTitle:'Alert time', alertBody:(m)=>`Countdown finished. Next alert in ${m} min.`,
    audioWarn:'The browser is not playing audio. Tap the screen or press Start again.'
  }
};
const t = (k) => STR[S.lang][k];

/* ---------- tones ---------- */
const TONES = ['bell','chime','beep','ping','alarm','ding','buzz'];
const CUE_KEYS = { up:'cueUp', down:'cueDown', ding:'cueDing', low:'cueLow',
                   click:'cueClick', none:'cueNone', file:'cueFileOpt' };
const START_LIST = ['up','ding','click','none','file'];
const STOP_LIST = ['down','low','click','none','file'];
const cueBuffers = { start:null, stop:null };

const TONE_KEYS = { bell:'toneBell', chime:'toneChime', beep:'toneBeep', ping:'tonePing',
                    alarm:'toneAlarm', ding:'toneDing', buzz:'toneBuzz', file:'toneFile' };

/* ---------- state ---------- */
const VERSION = '2.6';
const KEY = 'alert.state.v1';
const DEFAULTS = { interval:30, running:false, deadline:0, cycles:0, lang:'ar', scale:1,
                   theme:0, sound:'bell', soundMode:'notification', startSound:'up', stopSound:'down',
                   volume:80, vibrate:true, fileName:'', startFileName:'', stopFileName:'' };
let S = Object.assign({}, DEFAULTS);
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) {}
function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

const THEMES = ['#2F6BFF','#0E9AA7','#2E9E5B','#7C5CFC','#EF7A34','#E04F5F'];
const PRESETS = [15,30,45,60,90,120,150,180,240,300,360,420,480,540,600,660,720];
const HOURS_AR = { 90:'ساعة ونص', 120:'ساعتين', 150:'ساعتين ونص', 180:'٣ ساعات', 240:'٤ ساعات',
                   300:'٥ ساعات', 360:'٦ ساعات', 420:'٧ ساعات', 480:'٨ ساعات', 540:'٩ ساعات',
                   600:'١٠ ساعات', 660:'١١ ساعة', 720:'١٢ ساعة' };
const HOURS_EN = { 90:'1.5 h', 120:'2 h', 150:'2.5 h', 180:'3 h', 240:'4 h', 300:'5 h',
                   360:'6 h', 420:'7 h', 480:'8 h', 540:'9 h', 600:'10 h', 660:'11 h', 720:'12 h' };

function labelFor(min){
  if (min <= 60) return String(min);
  const map = S.lang === 'ar' ? HOURS_AR : HOURS_EN;
  return map[min] || (min / 60) + ' h';
}

function intervalLabel(min){
  if (min <= 60) return `${min} ${t('minute')}`;
  return labelFor(min);
}
const AHEAD = 3;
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
  intervalTitle:$('intervalTitle'), saveBtn:$('saveBtn'),
  srcNotif:$('srcNotif'), srcApp:$('srcApp'), srcNote:$('srcNote'),
  startSoundSelect:$('startSoundSelect'), stopSoundSelect:$('stopSoundSelect'),
  testStart:$('testStart'), testStop:$('testStop'),
  pickStartFile:$('pickStartFile'), pickStopFile:$('pickStopFile'),
  startFile:$('startFile'), stopFile:$('stopFile'), cueNote:$('cueNote')
};

/* ---------- audio ---------- */
let ctx = null, master = null, keepAlive = null;
const queue = [];
let fileBuffer = null;
let fileGain = 1;

function createCtx(){
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = volumeGain();
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -1.5;
  limiter.knee.value = 0;
  limiter.ratio.value = 20;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.25;
  master.connect(limiter);
  limiter.connect(ctx.destination);
  /* No continuous tone here any more. Nothing is played unless an alert fires:
     the page is held open by a Web Lock, which Chromium's freezing policy honours
     without any audio at all. */
  return ctx;
}

/* The slider is a real control: 100 is full scale, 50 is about -8 dB. */
function volumeGain(){
  const v = Math.max(0, Math.min(100, S.volume)) / 100;
  return Math.pow(v, 1.4);
}

function resumeCtx(){
  const c = createCtx();
  if (c && c.state === 'suspended') c.resume();
  return c;
}

function env(g, node, dest, when, dur, peak){
  const gn = g.createGain();
  gn.gain.setValueAtTime(0.0001, when);
  gn.gain.exponentialRampToValueAtTime(Math.max(0.001, peak), when + 0.02);
  gn.gain.exponentialRampToValueAtTime(0.0001, when + dur);
  node.connect(gn).connect(dest);
  return gn;
}

function osc(g, dest, freq, type, at, dur, peak){
  const o = g.createOscillator();
  o.type = type || 'sine';
  o.frequency.value = freq;
  env(g, o, dest, at, dur, peak);
  o.start(at);
  o.stop(at + dur + 0.05);
  return o;
}

/* Every tone is synthesised here, by this page, on its own audio graph,
   normalised so simultaneous partials add up to about full scale. */
function playTone(kind, when, g, dest){
  g = g || ctx;
  dest = dest || master;
  const nodes = [];
  const freqs = [];
  if (!g || !dest) return nodes;

  if (kind === 'file' && fileBuffer){
    const src = g.createBufferSource();
    src.buffer = fileBuffer;
    const dur = Math.min(10, fileBuffer.duration || 3);
    const gn = g.createGain();
    gn.gain.value = fileGain;
    gn.gain.setValueAtTime(fileGain, when + Math.max(0.05, dur - 0.06));
    gn.gain.linearRampToValueAtTime(0.0001, when + dur);
    src.connect(gn).connect(dest);
    src.start(when);
    src.stop(when + dur + 0.02);
    nodes.push(src);
    window.__lastTone = { kind: 'file', freqs: [0], duration: dur, gain: fileGain };
    return nodes;
  }

  if (kind === 'chime'){
    [523.25, 659.25, 783.99].forEach((f, i) => { freqs.push(f); nodes.push(osc(g, dest, f, 'sine', when + i * 0.18, 1.1, 0.8)); });
  } else if (kind === 'beep'){
    [0, 0.22, 0.44].forEach((d) => { freqs.push(1000); nodes.push(osc(g, dest, 1000, 'square', when + d, 0.16, 0.87)); });
  } else if (kind === 'ping'){
    freqs.push(1568, 2093);
    nodes.push(osc(g, dest, 1568, 'sine', when, 0.6, 1.7));
    nodes.push(osc(g, dest, 2093, 'sine', when + 0.09, 0.5, 0.55));
  } else if (kind === 'alarm'){
    [0, 0.28, 0.56, 0.84].forEach((d, i) => {
      const f = i % 2 === 0 ? 660 : 880;
      freqs.push(f);
      nodes.push(osc(g, dest, f, 'sawtooth', when + d, 0.26, 0.88));
    });
  } else if (kind === 'ding'){
    freqs.push(1046.5);
    nodes.push(osc(g, dest, 1046.5, 'triangle', when, 0.95, 2.0));
  } else if (kind === 'buzz'){
    [0, 0.42].forEach((d) => { freqs.push(180); nodes.push(osc(g, dest, 180, 'sawtooth', when + d, 0.32, 0.99)); });
  } else {
    freqs.push(880, 1320);
    nodes.push(osc(g, dest, 880, 'sine', when, 1.35, 1.2));
    nodes.push(osc(g, dest, 1320, 'sine', when + 0.01, 1.35, 0.64));
  }
  window.__lastTone = { kind, freqs };
  return nodes;
}

/* Offline render of the real tone chain, so the peak level can be measured. */
window.__measure = async function (kind){
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!Off) return null;
  const g = new Off(1, 44100 * 3, 44100);
  const lim = g.createDynamicsCompressor();
  lim.threshold.value = -1.5; lim.knee.value = 0; lim.ratio.value = 20;
  lim.attack.value = 0.003; lim.release.value = 0.25;
  const dest = g.createGain();
  dest.gain.value = volumeGain();
  dest.connect(lim);
  lim.connect(g.destination);
  playTone(kind, 0.02, g, dest);
  const rendered = await g.startRendering();
  const data = rendered.getChannelData(0);
  let peak = 0;
  for (let i = 0; i < data.length; i++){ const a = Math.abs(data[i]); if (a > peak) peak = a; }
  return Math.round(peak * 1000) / 1000;
};

/* Short start/stop cues: same master gain and limiter as the alert tone. */
function playCueTone(kind, when, g, dest){
  g = g || ctx; dest = dest || master;
  if (!g || !dest) return [];
  if (kind === 'none') return [];
  const nodes = [];
  if (kind === 'up'){
    nodes.push(osc(g, dest, 392, 'sine', when, 0.18, 0.85));
    nodes.push(osc(g, dest, 587.33, 'sine', when + 0.12, 0.22, 0.9));
  } else if (kind === 'down'){
    nodes.push(osc(g, dest, 587.33, 'sine', when, 0.18, 0.85));
    nodes.push(osc(g, dest, 392, 'sine', when + 0.12, 0.24, 0.9));
  } else if (kind === 'ding'){
    nodes.push(osc(g, dest, 880, 'sine', when, 0.3, 0.9));
  } else if (kind === 'low'){
    nodes.push(osc(g, dest, 293.66, 'sine', when, 0.32, 0.9));
  } else {
    nodes.push(osc(g, dest, 1200, 'square', when, 0.06, 0.7));
  }
  window.__lastCue = kind;
  return nodes;
}

function playCue(dir){
  const c = resumeCtx();
  if (!c) return;
  const kind = dir === 'start' ? S.startSound : S.stopSound;
  if (kind === 'file'){
    const buf = cueBuffers[dir];
    if (!buf) return;
    const src = c.createBufferSource();
    src.buffer = buf;
    const dur = Math.min(6, buf.duration || 1);
    const gn = c.createGain();
    gn.gain.value = 1;
    gn.gain.setValueAtTime(1, c.currentTime + Math.max(0.05, dur - 0.04));
    gn.gain.linearRampToValueAtTime(0.0001, c.currentTime + dur);
    src.connect(gn).connect(master);
    src.start(c.currentTime + 0.02);
    src.stop(c.currentTime + dur + 0.02);
    window.__lastCue = 'file';
    return;
  }
  playCueTone(kind, c.currentTime + 0.02, c, master);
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
  if (S.soundMode !== 'app'){ return; }
  const now = Date.now();
  for (let c = 0; c < AHEAD; c++){
    if (queue.some((q) => q.cycle === c)) continue;
    const at = deadlineFor(c);
    if (at <= now - 500) continue;
    const delay = Math.max(0.05, (at - now) / 1000);
    queue.push({ cycle: c, nodes: playTone(S.sound, ctx.currentTime + delay, ctx, master) });
  }
  for (let i = queue.length - 1; i >= 0; i--){
    if (deadlineFor(queue[i].cycle) < now - 2000) queue.splice(i, 1);
  }
}

/* ---------- picked file, kept in IndexedDB ---------- */
function idb(){
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('alert-db', 1);
    req.onupgradeneeded = () => { req.result.createObjectStore('files'); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function idbPut(key, value){
  const db = await idb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', 'readwrite');
    tx.objectStore('files').put(value, key);
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}
async function idbGet(key){
  const db = await idb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('files', 'readonly');
    const rq = tx.objectStore('files').get(key);
    rq.onsuccess = () => resolve(rq.result);
    rq.onerror = () => reject(rq.error);
  });
}

function decodeInto(arrayBuffer){
  return new Promise((resolve) => {
    const c = createCtx();
    if (!c || !c.decodeAudioData) return resolve(null);
    try {
      c.decodeAudioData(arrayBuffer.slice(0),
        (decoded) => resolve(decoded),
        () => resolve(null));
    } catch (e) { resolve(null); }
  });
}

function normaliseFile(buf){
  if (!buf) { fileGain = 1; return; }
  try {
    let peak = 0;
    for (let c = 0; c < buf.numberOfChannels; c++){
      const d = buf.getChannelData(c);
      for (let i = 0; i < d.length; i += 8){ const a = Math.abs(d[i]); if (a > peak) peak = a; }
    }
    fileGain = peak > 0.001 ? Math.min(8, 0.97 / peak) : 1;
  } catch (e) { fileGain = 1; }
}

async function pickCueFile(dir, input){
  const f = input.files && input.files[0];
  if (!f) return;
  createCtx();
  const buf = await f.arrayBuffer();
  const decoded = await decodeInto(buf);
  cueBuffers[dir] = decoded;
  if (dir === 'start'){ S.startSound = 'file'; S.startFileName = f.name; el.startSoundSelect.value = 'file'; el.pickStartFile.hidden = false; }
  else { S.stopSound = 'file'; S.stopFileName = f.name; el.stopSoundSelect.value = 'file'; el.pickStopFile.hidden = false; }
  save();
  try { await idbPut('cue:' + dir, { name: f.name, buf }); } catch (e) {}
}

async function loadCueFiles(){
  for (const dir of ['start', 'stop']){
    try {
      const rec = await idbGet('cue:' + dir);
      if (!rec || !rec.buf) continue;
      cueBuffers[dir] = await decodeInto(rec.buf);
      if (dir === 'start' && S.startFileName !== rec.name){ S.startFileName = rec.name || ''; }
      if (dir === 'stop' && S.stopFileName !== rec.name){ S.stopFileName = rec.name || ''; }
    } catch (e) {}
  }
}

async function loadSavedFile(){
  try {
    const rec = await idbGet('sound');
    if (!rec || !rec.buf) return;
    S.fileName = rec.name || '';
    fileBuffer = await decodeInto(rec.buf);
    normaliseFile(fileBuffer);
    if (el.fileName) el.fileName.textContent = S.fileName ? (t('fileName') + S.fileName) : '';
  } catch (e) {}
}

/* ---------- alerts ---------- */
function vibrate(){
  if (S.vibrate && navigator.vibrate) navigator.vibrate([450, 220, 450]);
}

function notify(){
  /* On Android O+ a web notification cannot be made silent: the sound comes from
     the site's own notification channel, so posting one plays the phone's
     notification tone on top of our own. In app-tone mode we post nothing, so the
     only sound he hears is the tone he picked. */
  if (S.soundMode === 'app') return;
  if (!('Notification' in window) || Notification.permission !== 'granted') return;
  const opts = {
    body: t('alertBody')(S.interval),
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    tag: 'alert-cycle',
    renotify: true,
    requireInteraction: true,
    silent: false
  };
  if (navigator.serviceWorker && navigator.serviceWorker.ready){
    navigator.serviceWorker.ready.then((reg) => reg.showNotification(t('alertTitle'), opts)).catch(() => {});
  } else {
    try { new Notification(t('alertTitle'), opts); } catch (e) {}
  }
}

function askNotify(){
  if (S.soundMode === 'app') return;
  if (!('Notification' in window)) return;
  if (Notification.permission === 'default'){
    try { Notification.requestPermission(); } catch (e) {}
  }
}

/* In notification mode the notification IS the alert: if it is blocked he hears nothing. */
function notifBlocked(){
  return S.soundMode !== 'app' && ('Notification' in window) && Notification.permission !== 'granted';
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
  el.ringLabel.textContent = intervalLabel(S.interval);
  el.intervalText.textContent = intervalLabel(S.interval);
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
  if (notifBlocked()){ el.audioWarn.textContent = t('notifWarn'); el.audioWarn.hidden = false; }
}

/* ---------- keeping the page alive in the background ---------- */
/* A real media element plus a Media Session is what makes Chrome run as a media
   app on Android: it keeps the process in the foreground and stops the page from
   being frozen while another app is on screen. The element plays the same
   inaudible 19 kHz tone, so it registers as audio without being heard. */
let mediaEl = null;
let lockHeld = false, lockRelease = null;

/* Chromium will not freeze a tab that holds a Web Lock. That is a real anti-freeze
   mechanism and it makes no sound, so it replaces the keepalive tone entirely. */
function holdLock(){
  if (lockHeld || !navigator.locks || !navigator.locks.request) return;
  lockHeld = true;
  const held = new Promise((resolve) => { lockRelease = resolve; });
  navigator.locks.request('alert-keepalive', { mode: 'exclusive' }, () => held)
    .catch(() => {}).finally(() => { lockHeld = false; });
}

function releaseLock(){
  if (lockRelease){ const done = lockRelease; lockRelease = null; try { done(); } catch (e) {} }
}

function keepAliveWav(){
  const sr = 44100, secs = 0.2, n = Math.floor(sr * secs);
  const bytes = new Uint8Array(44 + n * 2);
  const view = new DataView(bytes.buffer);
  const put = (o, str) => { for (let i = 0; i < str.length; i++) bytes[o + i] = str.charCodeAt(i); };
  put(0, 'RIFF'); view.setUint32(4, 36 + n * 2, true); put(8, 'WAVE');
  put(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
  view.setUint16(22, 1, true); view.setUint32(24, sr, true); view.setUint32(28, sr * 2, true);
  view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  put(36, 'data'); view.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++){
    const v = 0; /* silent: this element only carries the Media Session */
    view.setInt16(44 + i * 2, v, true);
  }
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return 'data:audio/wav;base64,' + btoa(bin);
}

function startKeepAliveMedia(){
  if (!mediaEl){
    try {
      mediaEl = new Audio(keepAliveWav());
      mediaEl.loop = true;
      mediaEl.preload = 'auto';
      mediaEl.setAttribute('playsinline', '');
    } catch (e) { mediaEl = null; return; }
  }
  holdLock();
  mediaEl.play().catch(() => {});
  if ('mediaSession' in navigator){
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: S.running ? 'العدّاد شغّال' : 'تنبيه',
        artist: 'تنبيه',
        album: ''
      });
      navigator.mediaSession.playbackState = 'playing';
    } catch (e) {}
  }
}

function stopKeepAliveMedia(){
  releaseLock();
  if (mediaEl){ try { mediaEl.pause(); } catch (e) {} }
  if ('mediaSession' in navigator){ try { navigator.mediaSession.playbackState = 'none'; } catch (e) {} }
}

/* ---------- actions ---------- */
function start(){
  resumeCtx();
  playCue('start');
  askNotify();
  S.running = true;
  S.cycles = 0;
  S.deadline = Date.now() + S.interval * 60000;
  cancelQueue();
  armQueue();
  startKeepAliveMedia();
  save();
  render();
  if (S.soundMode === 'app' && (!ctx || ctx.state !== 'running')) el.audioWarn.hidden = false;
}

function stop(){
  playCue('stop');
  S.running = false;
  cancelQueue();
  stopKeepAliveMedia();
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

/* ---------- settings sheet ---------- */
function openSheet(){
  el.sheet.hidden = false;
  try { history.pushState({ alertSheet: true }, ''); } catch (e) {}
}

function hideSheet(){
  el.sheet.hidden = true;
}

function closeSheet(){
  if (history.state && history.state.alertSheet){
    history.back();          // the popstate handler hides the sheet
  } else {
    hideSheet();
  }
}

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

function styleSource(){
  const notif = S.soundMode !== 'app';
  el.srcNotif.setAttribute('aria-pressed', String(notif));
  el.srcApp.setAttribute('aria-pressed', String(!notif));
  const dim = notif ? 0.45 : 1;
  el.soundSelect.style.opacity = String(dim);
  el.soundSelect.disabled = notif;
  el.testSound.style.opacity = String(dim);
  el.testSound.disabled = notif;
  el.pickFile.style.opacity = String(dim);
}

function setSoundMode(mode){
  S.soundMode = mode;
  save();
  if (mode !== 'app') cancelQueue();
  if (S.running && mode === 'app'){ cancelQueue(); armQueue(); }
  applyLang();
}

function buildCueOptions(){
  const fill = (sel, list, current) => {
    sel.innerHTML = '';
    list.forEach((k) => {
      const o = document.createElement('option');
      o.value = k; o.textContent = t(CUE_KEYS[k]);
      sel.appendChild(o);
    });
    sel.value = current;
  };
  fill(el.startSoundSelect, START_LIST, S.startSound);
  fill(el.stopSoundSelect, STOP_LIST, S.stopSound);
  el.pickStartFile.hidden = S.startSound !== 'file';
  el.pickStopFile.hidden = S.stopSound !== 'file';
}

function buildToneOptions(){
  el.soundSelect.innerHTML = '';
  TONES.concat(['file']).forEach((k) => {
    const o = document.createElement('option');
    o.value = k;
    o.textContent = t(TONE_KEYS[k]);
    el.soundSelect.appendChild(o);
  });
  el.soundSelect.value = S.sound;
  el.pickFile.hidden = S.sound !== 'file';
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
  $('sheetTitle').textContent = t('settings');
  $('lblLang').textContent = t('language');
  $('lblFont').textContent = t('fontSize');
  el.fontPreview.textContent = t('preview');
  $('lblColor').textContent = t('colour');
  $('lblSrc').textContent = t('srcTitle');
  el.srcNotif.textContent = t('srcNotif');
  el.srcApp.textContent = t('srcApp');
  el.srcNote.textContent = S.soundMode === 'app' ? t('noteApp') : t('noteNotif');
  $('lblSound').textContent = t('sound');
  $('lblVolume').textContent = t('volume');
  $('volumeNote').textContent = t('volumeNote');
  $('lblCues').textContent = t('cuesTitle');
  $('lblStartSound').textContent = t('cueStart');
  $('lblStopSound').textContent = t('cueStop');
  el.testStart.textContent = t('cueTest');
  el.testStop.textContent = t('cueTest');
  el.pickStartFile.textContent = t('cueFile');
  el.pickStopFile.textContent = t('cueFile');
  el.cueNote.textContent = t('cueNote');
  $('lblVibrate').textContent = t('vibrate');
  $('deadzoneNote').textContent = t('deadzone');
  el.pickFile.textContent = t('pickFile');
  el.testSound.textContent = t('testSound');
  el.saveBtn.textContent = t('save');
  el.audioWarn.textContent = t('audioWarn');
  $('version').textContent = t('version') + ' ' + VERSION;
  styleSource();
  el.langAr.setAttribute('aria-pressed', String(S.lang === 'ar'));
  el.langEn.setAttribute('aria-pressed', String(S.lang === 'en'));
  el.fileName.textContent = S.fileName ? (t('fileName') + S.fileName) : '';
  buildToneOptions();
  buildCueOptions();
  buildChips();
  render();
}

function buildChips(){
  el.presets.innerHTML = '';
  PRESETS.forEach((m) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip' + (m > 60 ? ' chip-long' : '');
    b.dataset.min = String(m);
    b.textContent = labelFor(m);
    b.setAttribute('aria-pressed', String(m === S.interval));
    b.addEventListener('click', () => setIntervalMinutes(m));
    el.presets.appendChild(b);
  });
}

function buildUi(){
  buildChips();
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
  el.settings.addEventListener('click', openSheet);
  el.closeSheet.addEventListener('click', closeSheet);
  el.sheet.addEventListener('click', (e) => { if (e.target === el.sheet) closeSheet(); });
  window.addEventListener('popstate', () => { hideSheet(); });
  el.saveBtn.addEventListener('click', () => {
    save();
    if (ctx && ctx.state === 'suspended') ctx.resume();
    closeSheet();
  });

  el.startSoundSelect.addEventListener('change', () => {
    S.startSound = el.startSoundSelect.value;
    el.pickStartFile.hidden = S.startSound !== 'file';
    save();
    if (S.startSound === 'file' && !cueBuffers.start) el.startFile.click();
  });
  el.stopSoundSelect.addEventListener('change', () => {
    S.stopSound = el.stopSoundSelect.value;
    el.pickStopFile.hidden = S.stopSound !== 'file';
    save();
    if (S.stopSound === 'file' && !cueBuffers.stop) el.stopFile.click();
  });
  el.testStart.addEventListener('click', () => playCue('start'));
  el.testStop.addEventListener('click', () => playCue('stop'));
  el.pickStartFile.addEventListener('click', () => el.startFile.click());
  el.pickStopFile.addEventListener('click', () => el.stopFile.click());
  el.startFile.addEventListener('change', () => pickCueFile('start', el.startFile));
  el.stopFile.addEventListener('change', () => pickCueFile('stop', el.stopFile));

  el.srcNotif.addEventListener('click', () => setSoundMode('notification'));
  el.srcApp.addEventListener('click', () => setSoundMode('app'));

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
  el.soundFile.addEventListener('change', async () => {
    const f = el.soundFile.files && el.soundFile.files[0];
    if (!f) return;
    createCtx();
    const buf = await f.arrayBuffer();
    fileBuffer = await decodeInto(buf);
    normaliseFile(fileBuffer);
    S.sound = 'file'; S.fileName = f.name;
    el.soundSelect.value = 'file'; el.pickFile.hidden = false;
    save(); applyLang();
    try { await idbPut('sound', { name: f.name, type: f.type, buf }); } catch (e) {}
  });

  el.testSound.addEventListener('click', () => {
    resumeCtx();
    if (!ctx) return;
    if (S.sound === 'file' && !fileBuffer){ el.soundFile.click(); return; }
    playTone(S.sound, ctx.currentTime + 0.05, ctx, master);
  });

  el.volRange.addEventListener('input', () => {
    S.volume = Number(el.volRange.value);
    if (master) master.gain.value = volumeGain();
    save();
  });

  el.vibrate.addEventListener('change', () => { S.vibrate = el.vibrate.checked; save(); });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden){
      if (ctx && ctx.state === 'suspended') ctx.resume();
      if (S.running){ cancelQueue(); armQueue(); startKeepAliveMedia(); }
      render();
    }
  });
  window.addEventListener('pageshow', () => { if (S.running){ cancelQueue(); armQueue(); } });
  window.addEventListener('beforeunload', save);

  // a first gesture anywhere lets the browser start our audio again after a reload
  const wake = () => { resumeCtx(); if (S.running){ cancelQueue(); armQueue(); startKeepAliveMedia(); } };
  document.addEventListener('pointerdown', wake, { once: true });
}

function boot(){
  buildUi();
  wire();
  applyTheme();
  applyScale();
  applyLang();
  if (S.running){ resumeCtx(); startKeepAliveMedia(); }
  el.volRange.value = String(S.volume);
  el.vibrate.checked = S.vibrate;
  render();
  loadSavedFile();
  loadCueFiles();
  setInterval(tick, 500);
  if ('serviceWorker' in navigator){
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

boot();
