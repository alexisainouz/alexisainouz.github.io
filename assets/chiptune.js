/* Musique 8-bit de Pick Alex's Brain — un bouton pour l'allumer, le même pour l'éteindre.
   ─────────────────────────────────────────────────────────────────────────────────────
   Aucun fichier son : la musique est jouée par le navigateur, note par note, avec les
   mêmes ingrédients qu'une console 8 bits — des ondes carrées plus ou moins « creuses »
   (le rapport cyclique), une onde triangle pour la grosse caisse, du bruit pour la
   caisse claire et les charlestons.

   Elle ne démarre jamais seule : un navigateur interdit le son avant un geste du
   visiteur, et une page qui chante sans prévenir fait fuir.

   Le tempo n'est pas choisi au hasard : la grille néon avance d'une case toutes les
   0,9 s (--speed dans style.css). À 133 ⅓ battements par minute, une case dure deux
   temps — la musique et le sol avancent ensemble. Si tu changes --speed, change BPM.

   La structure, en boucle sur 16 mesures, en la mineur :
     – mesures 1 à 8  : basse qui galope, arpège, batterie — le moteur ;
     – mesures 9 à 16 : une mélodie s'ajoute par-dessus ;
     – à la fin de chaque tour : une voiture passe (une glissade de fréquence).   */
(() => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;

  const BPM = 400 / 3;                 // 133,33 : deux temps par case de la grille
  const STEP = 60 / BPM / 4;           // une double croche
  const VOLUME = 0.7;                 // volume général, de 0 à 1

  // Grilles d'accords : la mineur, fa, sol, mi mineur — i, VI, VII, v.
  // Chaque accord dure une mesure ; la suite fait quatre mesures et tourne.
  const CHORDS = [
    [45, 48, 52],   // la  do  mi
    [41, 45, 48],   // fa  la  do
    [43, 47, 50],   // sol si  ré
    [40, 43, 47],   // mi  sol si
  ];
  // La basse : fondamentale, et l'octave qui claque, en doubles croches.
  const BASS = [0, 0, 12, 0, 0, 12, 0, 12, 0, 0, 12, 0, 0, 12, 12, 0];
  // L'arpège : on monte et on redescend dans l'accord, deux octaves au-dessus.
  const ARP = [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1, 2, 3];
  // La mélodie : une note par croche (null = silence), huit mesures qui suivent les
  // accords — la, fa, sol, mi, deux fois.
  const MELODY = [
    69, null, 72, 69, 76, null, 74, 72,      // la
    72, null, 69, 65, 69, null, 72, null,    // fa
    71, null, 74, 71, 79, null, 77, 74,      // sol
    76, null, 71, 67, 71, null, null, null,  // mi
    69, null, 72, 76, 81, null, 79, 76,      // la
    77, null, 76, 72, 69, null, 72, null,    // fa
    74, null, 71, 67, 74, null, 79, null,    // sol
    76, null, 74, 71, 64, null, null, null,  // mi
  ];

  const hz = n => 440 * Math.pow(2, (n - 69) / 12);

  let ac = null, master = null, noise = null, waves = null;
  let playing = false, timer = null, next = 0, step = 0;

  // Une onde carrée au rapport cyclique donné : 0,125 et 0,25 sonnent nasillard,
  // 0,5 sonne plein. C'est tout le timbre d'une console de salon des années 80.
  function pulse(duty) {
    const N = 64, re = new Float32Array(N), im = new Float32Array(N);
    for (let k = 1; k < N; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
    return ac.createPeriodicWave(re, im);
  }

  function setup() {
    ac = new AC();
    master = ac.createGain();
    master.gain.value = 0;
    // Un compresseur en bout de chaîne : il tient les coups de grosse caisse, ce qui
    // permet de monter le reste sans que les crêtes saturent.
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 8; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.12;
    master.connect(comp); comp.connect(ac.destination);
    waves = { thin: pulse(0.125), mid: pulse(0.25), full: pulse(0.5) };
    // Une seconde de bruit blanc, réutilisée par toutes les percussions.
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  // Une note : attaque nette, puis extinction. Pas de vibrato : la sécheresse fait le style.
  function tone(wave, freq, t, len, vol) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.setPeriodicWave(wave);
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.setValueAtTime(vol, t + len * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + len + 0.02);
  }

  // La grosse caisse : une onde triangle qui plonge du grave au très grave.
  function kick(t) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
    g.gain.setValueAtTime(0.6, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + 0.18);
  }

  // Caisse claire et charleston : du bruit, filtré plus ou moins haut, plus ou moins long.
  function hit(t, cutoff, len, vol) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise;
    s.playbackRate.value = 0.7 + Math.random() * 0.6;   // jamais deux fois le même grain
    f.type = 'highpass'; f.frequency.value = cutoff;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
  }

  // La voiture qui passe : la note monte à l'approche, retombe en s'éloignant.
  function carPass(t) {
    const o = ac.createOscillator(), g = ac.createGain(), len = STEP * 16;
    o.setPeriodicWave(waves.mid);
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(330, t + len * 0.55);
    o.frequency.exponentialRampToValueAtTime(140, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + len * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + len + 0.02);
  }

  // Une double croche de musique : tout ce qui tombe sur ce pas, à l'instant t.
  function play(n, t) {
    const bar = Math.floor(n / 16) % 16, s = n % 16;
    const chord = CHORDS[bar % 4];
    const root = chord[0];

    // Le moteur : la basse ne s'arrête jamais.
    tone(waves.mid, hz(root - 12 + BASS[s]), t, STEP * 0.9, 0.3);

    // L'arpège, deux octaves au-dessus ; il se tait une mesure sur quatre
    // dans la seconde moitié, pour laisser respirer la mélodie.
    if (!(bar >= 8 && bar % 4 === 3)) {
      const i = ARP[s], note = chord[i % 3] + 12 * (Math.floor(i / 3) + 2);
      tone(waves.thin, hz(note), t, STEP * 0.7, 0.1);
    }

    // La batterie : grosse caisse sur chaque temps (le pouls), caisse claire
    // sur les temps 2 et 4, charleston entre les temps.
    if (s % 4 === 0) kick(t);
    if (s === 4 || s === 12) hit(t, 1800, 0.12, 0.35);
    if (s % 4 === 2) hit(t, 7000, 0.04, 0.18);
    if (s === 15 && bar % 2 === 1) hit(t, 7000, 0.03, 0.12);   // petite relance

    // La mélodie, mesures 9 à 16 : une note par croche.
    if (bar >= 8 && s % 2 === 0) {
      const m = MELODY[(bar - 8) * 8 + s / 2];
      if (m != null) tone(waves.full, hz(m), t, STEP * 1.8, 0.13);
    }

    // Fin du tour de 16 mesures : la voiture passe sur la dernière mesure.
    if (bar === 15 && s === 0) carPass(t);
  }

  // Programmateur : on prépare les notes un peu en avance (0,12 s) et on vérifie
  // toutes les 25 ms. Les notes tombent ainsi à l'heure exacte, même si la page
  // est occupée ailleurs.
  function schedule() {
    while (next < ac.currentTime + 0.12) {
      play(step, next);
      step++;
      next += STEP;
    }
  }

  function fade(to, len) {
    const t = ac.currentTime;
    master.gain.cancelScheduledValues(t);
    master.gain.setValueAtTime(master.gain.value, t);
    master.gain.linearRampToValueAtTime(to, t + len);
  }

  async function start() {
    if (!ac) setup();
    await ac.resume();
    playing = true;
    step = 0; next = ac.currentTime + 0.05;
    fade(VOLUME, 0.4);
    clearInterval(timer);
    timer = setInterval(schedule, 25);
    schedule();
  }

  function stop() {
    playing = false;
    clearInterval(timer); timer = null;
    if (ac) {
      fade(0, 0.25);
      setTimeout(() => { if (!playing) ac.suspend(); }, 300);
    }
  }

  // Onglet caché : on coupe pour de bon, et on reprend au retour si c'était allumé.
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) { clearInterval(timer); timer = null; ac.suspend(); }
    else if (playing) { ac.resume(); next = ac.currentTime + 0.05; timer = setInterval(schedule, 25); }
  });

  /* ---------- le bouton ----------
     Créé ici : sans JavaScript, pas de musique, donc pas de bouton inutile.     */
  const NOTE = '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>';
  const CUT  = '<line x1="3" y1="3" x2="21" y2="21"/>';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'music-btn';
  const paint = () => {
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + NOTE + (playing ? '' : CUT) + '</svg>'
      + '<span>' + (playing ? 'Music on' : 'Music off') + '</span>';
    btn.setAttribute('aria-pressed', String(playing));
    btn.title = playing ? 'Turn the music off' : 'Turn the music on';
  };
  btn.setAttribute('aria-label', '8-bit music');
  btn.addEventListener('click', async () => {
    if (playing) stop(); else await start().catch(() => { playing = false; });
    paint();
  });
  paint();
  document.body.appendChild(btn);
})();
