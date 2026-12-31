// ¡Salva a los pollitos!, en el navegador.
(() => {
  const $ = i => document.getElementById(i), lona = $('juego'), x = lona.getContext('2d'), campo = $('campo'), TINTA = '#4a2a1a';
  const foto = n => { const i = new Image(); i.src = 'img/' + n + '.webp'; return i; };
  const bara = foto('bara'), pollo = foto('pollito'), rata = foto('ratita');
  let W = 0, H = 0, u = 1, estado = 'listo', caen = [], chispas = [], px = 0, meta = 0, vidas = 3, puntos = 0, reloj = 0, toca = 0, golpe = 0, brinco = 0, antes = 0, tecla = 0;
  let record = 0; try { record = +localStorage.getItem('capy-pollitos') || 0; } catch { }

  function mide() {
    const r = campo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    const k = W ? px / W : .5;
    W = r.width; H = r.height; lona.width = W * d; lona.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
    u = Math.min(1, W / 520); px = meta = W * k; dibuja();
  }
  const suelo = () => H - 26, ancho = () => 168 * u;

  function empieza() {
    estado = 'jugando'; campo.classList.add('jugando'); caen = []; chispas = []; vidas = 3; puntos = 0; reloj = 0; toca = .4; golpe = 0;
    $('cartel').hidden = true; marca(); antes = performance.now(); requestAnimationFrame(paso);
  }
  function marca() { $('vidas').textContent = '♥'.repeat(vidas) + '♡'.repeat(3 - vidas); $('vidas').setAttribute('aria-label', vidas + ' vidas'); $('puntos').textContent = puntos; }
  function acaba() {
    estado = 'fin'; campo.classList.remove('jugando');
    const nuevo = puntos > record;
    if (nuevo) { record = puntos; try { localStorage.setItem('capy-pollitos', record); } catch { } }
    $('cartel').querySelector('h1').textContent = nuevo ? '¡Récord nuevo!' : '¡Bien hecho, Capitán!';
    $('texto').textContent = puntos === 1 ? 'Has salvado a 1 pollito.' : `Has salvado a ${puntos} pollitos.`;
    $('record').textContent = 'Tu récord: ' + record; $('jugar').textContent = 'Otra vez'; $('retar').hidden = !puntos; $('cartel').hidden = false;
  }
  function suelta() {
    const malo = reloj > 7 && Math.random() < Math.min(.36, .16 + reloj / 260);
    caen.push({ malo, x: (.1 + .8 * Math.random()) * W, y: -70, v: (105 + Math.min(210, reloj * 2.6)) * (.85 + Math.random() * .3) * (H / 700), f: Math.random() * 6, a: 10 + Math.random() * 16 });
    toca = Math.max(.5, 1.35 - reloj * .011);
  }
  function chispea(cx, cy, c) { for (let k = 0; k < 12; k++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 160; chispas.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, t: .7, c }); } }

  function paso(t) {
    if (estado !== 'jugando') { dibuja(); return; }
    const d = Math.min(.05, (t - antes) / 1000); antes = t; reloj += d;
    if (tecla) meta = px + tecla * 60 * u;
    meta = Math.max(ancho() * .45, Math.min(W - ancho() * .45, meta));
    px += (meta - px) * Math.min(1, d * (tecla ? 11 : 16));
    toca -= d; if (toca <= 0) suelta();
    golpe = Math.max(0, golpe - d); brinco = Math.max(0, brinco - d);
    for (const c of caen) {
      c.y += c.v * d; c.f += d * 2.2;
      const cx = c.x + Math.sin(c.f) * c.a;
      if (c.y > suelo() - ancho() * .92 && c.y < suelo() - 18 && Math.abs(cx - px) < ancho() * .46) {
        c.fuera = true;
        if (c.malo) { vidas--; golpe = .5; chispea(cx, c.y, '#a77ae0'); } else { puntos++; brinco = .25; chispea(cx, c.y, '#ffd84d'); }
        marca();
      } else if (c.y > suelo()) { c.fuera = true; if (!c.malo) { vidas--; golpe = .35; marca(); } }
    }
    caen = caen.filter(c => !c.fuera);
    for (const s of chispas) { s.t -= d; s.x += s.vx * d; s.y += s.vy * d; s.vy += 420 * d; }
    chispas = chispas.filter(s => s.t > 0);
    if (vidas <= 0) { vidas = 0; marca(); acaba(); }
    dibuja(); requestAnimationFrame(paso);
  }

  function dibuja() {
    x.clearRect(0, 0, W, H);
    x.lineJoin = 'round'; x.lineWidth = 4 * u; x.strokeStyle = TINTA;
    for (const c of caen) {
      const s = 66 * u, cx = c.x + Math.sin(c.f) * c.a;
      x.save(); x.translate(cx, c.y); x.rotate(Math.sin(c.f) * .12);
      x.beginPath(); x.moveTo(-46 * u, -74 * u); x.lineTo(-14 * u, -34 * u); x.moveTo(46 * u, -74 * u); x.lineTo(14 * u, -34 * u); x.stroke();
      x.beginPath(); x.arc(0, -74 * u, 48 * u, Math.PI, 0); for (let k = 0; k < 4; k++) x.arc((36 - k * 24) * u, -74 * u, 12 * u, 0, Math.PI, true); x.closePath();
      x.fillStyle = c.malo ? '#a77ae0' : '#e8505b'; x.fill(); x.stroke();
      const i = c.malo ? rata : pollo; if (i.naturalWidth) { const h = s * i.naturalHeight / i.naturalWidth; x.drawImage(i, -s / 2, -h * .52, s, h); }
      x.restore();
    }
    if (bara.naturalWidth) {
      const w = ancho(), h = w * bara.naturalHeight / bara.naturalWidth, b = Math.sin(brinco / .25 * Math.PI) * 14 * u, g = golpe ? Math.sin(golpe * 60) * 6 : 0;
      x.fillStyle = 'rgba(74,42,26,.18)'; x.beginPath(); x.ellipse(px, suelo(), w * .46, 11 * u, 0, 0, 7); x.fill();
      x.drawImage(bara, px - w / 2 + g, suelo() - h - b, w, h);
    }
    for (const s of chispas) { x.globalAlpha = Math.min(1, s.t * 2.5); x.fillStyle = s.c; x.beginPath(); x.arc(s.x, s.y, 6 * u, 0, 7); x.fill(); }
    x.globalAlpha = 1;
  }

  const mueve = ev => { meta = ev.clientX - campo.getBoundingClientRect().left; };
  campo.addEventListener('pointermove', mueve); campo.addEventListener('pointerdown', mueve);
  addEventListener('keydown', ev => { const k = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }[ev.key]; if (k && estado === 'jugando') { tecla = k; ev.preventDefault(); } });
  addEventListener('keyup', ev => { if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(ev.key)) tecla = 0; });
  $('jugar').addEventListener('click', empieza);
  $('retar').addEventListener('click', async () => {
    const t = `He salvado a ${puntos} pollito${puntos === 1 ? '' : 's'} con el Capitán Bara. ¿Y tú?`, url = 'https://capycolor.es/pollitos.html';
    if (navigator.share) { try { await navigator.share({ text: t, url }); } catch { } return; }
    try { await navigator.clipboard.writeText(t + ' ' + url); $('retar').textContent = 'Copiado, pégalo donde quieras'; } catch { $('retar').textContent = 'capycolor.es/pollitos.html'; }
  });
  document.addEventListener('visibilitychange', () => { antes = performance.now(); });
  if (record) $('record').textContent = 'Tu récord: ' + record;
  addEventListener('resize', mide); for (const i of [bara, pollo, rata]) i.onload = dibuja;
  mide();
})();
