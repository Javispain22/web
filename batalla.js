// La batalla de almohadas: toca a las ratas antes de que lleguen al guiso.
(() => {
  let ratas = [], almohadas = [], oleada = 0, porSalir = 0, sale = 0, platos = 5, puntos = 0, carga = [0, 0, 0], lento = 0, onda = 0, descanso = 0, brazo = 0, tembleque = 0, fondo = null;
  const ALIADOS = [['arcoiris', 14], ['fuego', 20], ['gigante', 26]], botones = [...document.querySelectorAll('.aliados button')];
  const A = Arcade({
    clave: 'capy-batalla', record: r => 'Tu récord: ' + r + ' ratas', mide: haceFondo, paso, dibuja,
    empieza() { ratas = []; almohadas = []; oleada = 0; platos = 5; puntos = 0; carga = [0, 0, 0]; lento = onda = 0; A.chispas = []; A.letras = []; botones.forEach((b, i) => b.hidden = false); siguiente(); marca(); A.arranca(); },
    baja(A, px, py) { toca(px, py); },
  });
  const bara = A.foto('bara'), rata = A.foto('ratita'), reina = A.foto('p-reina_rata');
  // Cuanto más cerca, más grande: y va de 0 (el bosque) a 1 (el guiso).
  const lugar = r => { const e = .34 + r.p * .66, y = A.H * .27 + (A.H * .58) * r.p; return [A.W / 2 + (r.c + Math.sin(r.f) * .05) * A.W * (.3 + r.p * .16), y, e * Math.min(1, A.W / 480) * (r.jefa ? 1.9 : 1)]; };
  function siguiente() {
    oleada++; descanso = 1.4; porSalir = oleada % 5 === 0 ? 5 + oleada : 5 + oleada * 2; sale = 0; A.letra(oleada % 5 === 0 ? '¡La Reina Rata!' : 'Oleada ' + oleada, A.W / 2, A.H * .42, Math.min(48, A.W / 9));
    if (oleada % 5 === 0) ratas.push({ c: 0, p: 0, f: 0, v: .045 + oleada * .001, vida: 8 + oleada, jefa: true, entera: 8 + oleada });
  }
  function marca() {
    A.$('vidas').textContent = '🍲'.repeat(platos) || '0'; A.$('vidas').setAttribute('aria-label', platos + ' platos de guiso'); A.$('puntos').textContent = puntos;
    botones.forEach((b, i) => { const k = Math.min(1, carga[i] / ALIADOS[i][1]); b.style.setProperty('--k', k); b.disabled = k < 1; b.classList.toggle('lista', k >= 1); });
  }
  function toca(px, py) {
    let mejor = null, cerca = 1e9;
    for (const r of ratas) if (!r.fuera) { const [x, y, e] = lugar(r), d = Math.hypot(px - x, py - (y - 40 * e)); if (d < Math.max(46, 62 * e) && d - r.p * 40 < cerca) { cerca = d - r.p * 40; mejor = r; } }
    brazo = .18; const o = mejor ? null : [px, py];
    almohadas.push({ r: mejor, o, t: 0, x0: A.W / 2 + 26, y0: A.H - 96, g: Math.random() * 6 });
  }
  function dale(r, n) {
    if (r.fuera) return; r.vida -= n; const [x, y, e] = lugar(r);
    A.chispea(x, y - 40 * e, '#ffffff', 9, 170);
    if (r.vida > 0) { r.susto = .25; r.p = Math.max(0, r.p - (r.jefa ? .012 : .06)); return; }
    r.fuera = true; r.vy = -420; r.vx = (Math.random() - .5) * 400; r.dx = r.dy = 0; r.g = 0; puntos += r.jefa ? 10 : 1; carga = carga.map(c => c + (r.jefa ? 8 : 1)); if (r.jefa) A.letra('¡Volveré!', x, y - 90 * e, 30); marca();
  }
  botones.forEach((b, i) => b.addEventListener('click', () => {
    if (!A.jugando || carga[i] < ALIADOS[i][1]) return; carga[i] = 0;
    if (i === 0) { lento = 5; A.letra('¡Arcoíris! Van a cámara lenta', A.W / 2, A.H * .4, Math.min(28, A.W / 15)); }
    if (i === 1) { onda = 1; A.letra('¡Fuego Azul! ¡Atrás!', A.W / 2, A.H * .4, Math.min(30, A.W / 14)); for (const r of ratas) if (!r.fuera) { r.p = Math.max(0, r.p - .45); r.susto = .6; } }
    if (i === 2) { tembleque = .6; A.letra('¡El Gigante!', A.W / 2, A.H * .4, Math.min(44, A.W / 10)); for (const r of [...ratas]) if (r.p > .05) dale(r, r.jefa ? 5 : 9); }
    marca();
  }));
  function paso(A, d) {
    lento = Math.max(0, lento - d); onda = Math.max(0, onda - d); brazo = Math.max(0, brazo - d); tembleque = Math.max(0, tembleque - d);
    if (descanso > 0) descanso -= d;
    else if (porSalir > 0 && (sale -= d) <= 0) {
      const t = Math.random(), dura = oleada > 2 && t < Math.min(.4, oleada * .05), veloz = !dura && oleada > 1 && t > .82;
      ratas.push({ c: Math.random() * 1.7 - .85, p: 0, f: Math.random() * 6, v: (.085 + Math.min(.32, oleada * .009)) * (veloz ? 1.7 : dura ? .8 : 1) * (.85 + Math.random() * .3), vida: dura ? 2 : 1, dura, veloz });
      porSalir--; sale = Math.max(.28, 1.15 - oleada * .07) * (.6 + Math.random() * .8);
    }
    for (const r of ratas) {
      if (r.fuera) { r.vy += 900 * d; r.dx += r.vx * d; r.dy += r.vy * d; r.g += 8 * d; continue; }
      r.susto = Math.max(0, (r.susto || 0) - d); r.f += d * (r.veloz ? 7 : 4);
      if (!r.susto) r.p += r.v * d * (lento ? .35 : 1);
      if (r.p >= 1) { r.llega = true; platos = Math.max(0, platos - (r.jefa ? 2 : 1)); tembleque = .25; const [x, y] = lugar(r); A.letra('¡Ñam!', x, y - 60, 26); marca(); }
    }
    ratas = ratas.filter(r => !r.llega && !(r.fuera && r.dy > A.H));
    for (const a of almohadas) { a.t += d / .2; if (a.t >= 1) { a.fin = true; if (a.r && !a.r.fuera && !a.r.llega) dale(a.r, 1); else A.chispea(...(a.r ? lugar(a.r).slice(0, 2) : a.o), '#fff', 5, 90); } }
    almohadas = almohadas.filter(a => !a.fin);
    if (platos <= 0) { botones.forEach(b => b.disabled = true); A.cartel({ titulo: '¡Se han comido el guiso!', cuerpo: `Has mandado a casa a ${puntos} rata${puntos === 1 ? '' : 's'} y has llegado a la oleada ${oleada}.`, boton: 'Otra vez', puntos, retar: puntos ? `He mandado a casa a ${puntos} ratas en la batalla de almohadas del Capitán Bara. ¿Y tú?` : '' }); return; }
    if (!porSalir && descanso <= 0 && !ratas.some(r => !r.fuera)) siguiente();
  }
  function haceFondo(A) {
    const c = fondo = document.createElement('canvas'), W = A.W, H = A.H, d = A.d; c.width = W * d; c.height = H * d; const x = c.getContext('2d'); x.scale(d, d);
    let g = x.createLinearGradient(0, 0, 0, H * .3); g.addColorStop(0, '#4b4a94'); g.addColorStop(1, '#a884c9'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = '#fff1b8'; x.beginPath(); x.arc(W * .78, H * .12, 34, 0, 7); x.fill();
    x.fillStyle = '#fff'; for (let k = 0; k < 26; k++) { x.globalAlpha = .5 + (k % 3) * .2; x.beginPath(); x.arc((k * 137.5) % W, (k * 61) % (H * .18), 1.6, 0, 7); x.fill(); } x.globalAlpha = 1;
    x.strokeStyle = A.TINTA; x.lineWidth = 3;
    for (let k = -1; k < W / 46 + 1; k++) { const px = k * 46 + (k % 2) * 8, a = 62 + (k * 37 % 30); x.fillStyle = k % 2 ? '#3e6b55' : '#4b7c5f'; x.beginPath(); x.moveTo(px - 30, H * .27); x.lineTo(px, H * .27 - a); x.lineTo(px + 30, H * .27); x.closePath(); x.fill(); x.stroke(); }
    g = x.createLinearGradient(0, H * .25, 0, H); g.addColorStop(0, '#6fa657'); g.addColorStop(1, '#a8d96f'); x.fillStyle = g; x.fillRect(0, H * .255, W, H); x.beginPath(); x.moveTo(0, H * .255); x.lineTo(W, H * .255); x.stroke();
    x.fillStyle = '#e9d3a0'; x.beginPath(); x.moveTo(W * .43, H * .257); x.quadraticCurveTo(W * .4, H * .6, W * .16, H); x.lineTo(W * .84, H); x.quadraticCurveTo(W * .6, H * .6, W * .57, H * .257); x.fill();
    x.fillStyle = '#5f9a45'; for (let k = 0; k < 22; k++) { const py = H * (.32 + (k * .031)), px = (k * 211) % W; if (Math.abs(px - W / 2) < W * .3) continue; x.beginPath(); x.moveTo(px - 9, py); x.lineTo(px - 4, py - 14); x.lineTo(px, py - 3); x.lineTo(px + 5, py - 16); x.lineTo(px + 10, py); x.fill(); }
  }
  function cojin(x, cx, cy, s, g) { x.save(); x.translate(cx, cy); x.rotate(g); x.scale(s, s); x.beginPath(); x.moveTo(-24, -17); x.quadraticCurveTo(0, -11, 24, -17); x.quadraticCurveTo(18, 0, 24, 17); x.quadraticCurveTo(0, 11, -24, 17); x.quadraticCurveTo(-18, 0, -24, -17); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 4; x.strokeStyle = A.TINTA; x.stroke(); x.fillStyle = '#ff9d9d'; x.beginPath(); x.arc(0, 0, 5, 0, 7); x.fill(); x.restore(); }
  function dibuja(A) {
    const x = A.x, W = A.W, H = A.H; x.save(); if (tembleque) x.translate(Math.sin(A.tiempo * 80) * 7 * tembleque, Math.cos(A.tiempo * 70) * 6 * tembleque);
    if (fondo) x.drawImage(fondo, 0, 0, W, H);
    if (lento) { const C = ['#e8505b', '#ff9f2e', '#ffd84d', '#6fb861', '#7db4f0', '#a77ae0']; x.globalAlpha = Math.min(.55, lento); C.forEach((c, i) => { x.strokeStyle = c; x.lineWidth = 15; x.beginPath(); x.arc(W / 2, H * .62, W * .56 - i * 14, Math.PI, 0); x.stroke(); }); x.globalAlpha = 1; }
    if (onda) { x.globalAlpha = onda; x.strokeStyle = '#4f8df5'; x.lineWidth = 26; x.beginPath(); x.arc(W / 2, H, (1 - onda) * H, Math.PI, 0); x.stroke(); x.strokeStyle = '#bfe0ff'; x.lineWidth = 9; x.stroke(); x.globalAlpha = 1; }
    for (const r of [...ratas].sort((a, b) => a.p - b.p)) {
      const [px, py, e] = lugar(r), dx = r.dx || 0, dy = r.dy || 0, bote = r.fuera ? 0 : Math.abs(Math.sin(r.f * 2)) * 7 * e;
      if (!r.fuera) { x.fillStyle = 'rgba(40,30,20,.22)'; x.beginPath(); x.ellipse(px, py, 30 * e, 7 * e, 0, 0, 7); x.fill(); }
      A.imagen(r.jefa ? reina : rata, px + dx + (r.susto ? Math.sin(A.tiempo * 60) * 4 : 0), py + dy - bote, 74 * e, r.g || Math.sin(r.f) * .08);
      if (r.dura && r.vida > 1 && !r.fuera) { x.fillStyle = '#c9ced8'; x.strokeStyle = A.TINTA; x.lineWidth = 3 * e; x.beginPath(); x.arc(px, py - bote - 66 * e, 21 * e, Math.PI, 0); x.closePath(); x.fill(); x.stroke(); }
      if (r.veloz && !r.fuera) { x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 3 * e; for (const k of [-24, 0, 24]) { x.beginPath(); x.moveTo(px + k * e, py - 92 * e); x.lineTo(px + k * e, py - 110 * e); x.stroke(); } }
      if (r.jefa && !r.fuera) { const w = 90 * e; x.fillStyle = A.TINTA; x.fillRect(px - w / 2 - 3, py + 7, w + 6, 14); x.fillStyle = '#e8505b'; x.fillRect(px - w / 2, py + 10, w * r.vida / r.entera, 8); }
    }
    const b = brazo ? Math.sin(brazo / .18 * Math.PI) * 9 : 0, bw = Math.min(150, W * .34);
    x.fillStyle = 'rgba(40,30,20,.22)'; x.beginPath(); x.ellipse(W / 2, H - 14, bw * .5, 10, 0, 0, 7); x.fill();
    A.imagen(bara, W / 2, H - 8 - b, bw);
    for (const a of almohadas) { const [tx, ty, te] = a.r ? lugar(a.r) : [a.o[0], a.o[1], .6], k = Math.min(1, a.t), ax = a.x0 + (tx - a.x0) * k, ay = a.y0 + (ty - (a.r ? 40 * te : 0) - a.y0) * k - Math.sin(k * Math.PI) * 46; cojin(x, ax, ay, 1.1 - k * (1 - Math.min(1, te)) * .7, a.g + k * 7); }
    x.restore(); A.pintaChispas();
  }
  A.mide(); marca();
})();
