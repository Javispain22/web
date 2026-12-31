// El tanque lanzapollitos: apunta, suelta y tira las torres de queso.
(() => {
  const G = 900, C = 50;   // gravedad y lado de cada bloque
  const NIVELES = [
    ['R', 'Q', 'Q'],
    ['.R.', 'QQQ', 'Q.Q'],
    ['R.R', 'Q.Q', 'Q.Q'],
    ['.R.', '.Q.', 'RQR', 'QQQ'],
    ['R..', 'M.R', 'MQM'],
    ['..R', '.RQ', 'RQM', 'QQM'],
    ['.R.', 'MMM', 'MRM', 'QQQ'],
    ['R.R', 'QMQ', 'M.M', 'MRM'],
    ['.R.', 'RQR', 'QMQ', 'M.M', 'MRM'],
    ['R.R', 'MQM', 'QRQ', 'MQM', 'M.M'],
  ];
  let u = 1, An = 900, Al = 600, suelo = 0, nivel = 0, quedan = 0, total = 0, bloques = [], ratas = [], pollo = null, estrellas = 0, tiro = null, espera = 0, tembleque = 0, humo = 0, fin = '';
  const A = Arcade({
    clave: 'capy-tanque', record: r => 'Has llegado al nivel ' + r,
    mide(A) { u = Math.min(A.H / 600, A.W / 540); An = A.W / u; Al = A.H / u; const viejo = suelo; suelo = Al - 64; for (const b of [...bloques, ...ratas]) b.y += suelo - viejo; },
    empieza() { if (fin === 'gana') nivel++; monta(); A.arranca(); },
    baja(A, px, py) { if (!pollo && quedan > 0 && !espera) tiro = { x0: px / u, y0: py / u, x: px / u, y: py / u }; },
    mueve(A, px, py) { if (tiro) { tiro.x = px / u; tiro.y = py / u; } },
    sube() { if (!tiro) return; const v = fuerza(); tiro = null; if (v[2] > .12) lanza(v); },
    paso, dibuja,
  });
  const bara = A.foto('bara'), rata = A.foto('ratita'), foto = A.foto('pollito');
  const boca = () => [128, suelo - 86];

  function azar() {   // a partir del último nivel, torres inventadas
    const n = 3 + (Math.random() * 2 | 0), t = [];
    for (let f = 0; f < n; f++) t.unshift([0, 1, 2].map(() => { const r = Math.random(); return f === 0 ? (r < .5 ? 'M' : 'Q') : r < .4 ? 'Q' : r < .62 ? 'M' : '.'; }).join(''));
    for (let c = 0; c < 3; c++) for (let f = 1; f < n; f++) if (t[f][c] === '.' && t[f - 1][c] !== '.') t[f] = t[f].slice(0, c) + 'Q' + t[f].slice(c + 1);
    t.unshift('...');
    for (let c = 0; c < 3; c++) { let f = 0; while (f < t.length && t[f][c] === '.') f++; f--; if (c !== 1 || Math.random() < .6) t[f] = t[f].slice(0, c) + 'R' + t[f].slice(c + 1); }
    return t;
  }
  function monta() {
    const m = NIVELES[nivel] || azar(), an = m[0].length, x0 = Math.min(An - 34, 128 + Math.max(300, (An - 128) * .8)) - an * C;
    bloques = []; ratas = []; pollo = null; tiro = null; espera = 0; fin = ''; A.chispas = []; A.letras = [];
    m.forEach((f, k) => [...f].forEach((c, i) => {
      if (c === '.') return;
      const o = { x: x0 + i * C + C / 2, y: suelo - (m.length - 1 - k) * C, vy: 0, cae: 0 };
      if (c === 'R') ratas.push(o); else bloques.push({ ...o, dura: c === 'M' ? 2 : 1, madera: c === 'M', giro: 0 });
    }));
    total = quedan = nivel < 2 ? 4 : 3; marca();
  }
  const marca = () => { A.$('vidas').textContent = '🐥'.repeat(quedan) || '0'; A.$('vidas').setAttribute('aria-label', quedan + ' pollitos'); A.$('puntos').textContent = 'Nivel ' + (nivel + 1); };
  function fuerza() {   // se tira hacia atrás, como un tirachinas
    let dx = tiro.x0 - tiro.x, dy = tiro.y0 - tiro.y; const l = Math.hypot(dx, dy) || 1, f = Math.min(1, l / 150);
    let a = Math.atan2(dy, dx); a = Math.max(-1.35, Math.min(.12, Math.abs(a) > 1.6 ? (a < 0 ? -1.35 : .12) : a));
    const v = Math.sqrt(G * (An - 128)) * 1.22 * (.25 + .75 * f);
    return [Math.cos(a) * v, Math.sin(a) * v, f, a];
  }
  let punteria = -.6;
  function lanza(v) { const [bx, by] = boca(); pollo = { x: bx + Math.cos(v[3]) * 60, y: by + Math.sin(v[3]) * 60, vx: v[0], vy: v[1], giro: 0, t: 0, r: 21 }; punteria = v[3]; quedan--; humo = .3; marca(); A.chispea(pollo.x * u, pollo.y * u, '#fff6e6', 10, 160); }

  function asusta(r, vx = 0) { if (r.fuera) return; r.fuera = true; r.vx = 90 + vx * .3; r.vy = -380; r.giro = 0; A.chispea(r.x * u, (r.y - 25) * u, '#c9b0f0', 12); A.letra(['¡Ay!', '¡Uy!', '¡Me rindo!'][Math.random() * 3 | 0], r.x * u, (r.y - 50) * u, 22); }
  function rompe(b) { b.roto = true; tembleque = .15; A.chispea(b.x * u, (b.y - C / 2) * u, b.madera ? '#b98556' : '#ffc93c', 14, 220); }

  function paso(A, d) {
    tembleque = Math.max(0, tembleque - d); humo = Math.max(0, humo - d);
    if (tiro) punteria = fuerza()[3];
    if (pollo) for (let k = 0; k < 3; k++) {
      const e = d / 3, p = pollo; p.t += e; p.vy += G * e; p.x += p.vx * e; p.y += p.vy * e; p.giro += p.vx * e / 40;
      for (const b of bloques) {
        const cx = Math.max(b.x - C / 2, Math.min(p.x, b.x + C / 2)), cy = Math.max(b.y - C, Math.min(p.y, b.y)), dx = p.x - cx, dy = p.y - cy, l = Math.hypot(dx, dy);
        if (l >= p.r || b.roto) continue;
        const nx = l ? dx / l : -1, ny = l ? dy / l : 0, vn = p.vx * nx + p.vy * ny, golpe = Math.hypot(p.vx, p.vy);
        p.x += nx * (p.r - l); p.y += ny * (p.r - l);
        if (vn < 0) {
          if (golpe > 230) { b.dura -= golpe > 900 ? 2 : 1; if (b.dura <= 0) { rompe(b); p.vx *= b.madera ? .4 : .52; p.vy *= .52; continue; } tembleque = .08; A.chispea(p.x * u, p.y * u, '#b98556', 5, 120); }
          p.vx -= 1.45 * vn * nx; p.vy -= 1.45 * vn * ny; p.vx *= .82;
        }
      }
      for (const r of ratas) if (!r.fuera && Math.abs(p.x - r.x) < 38 && Math.abs(p.y - (r.y - 24)) < 42) { asusta(r, p.vx); p.vx *= .8; }
      if (p.y > suelo - p.r) { p.y = suelo - p.r; p.vy *= -.45; p.vx *= .72; if (Math.abs(p.vy) < 40) p.vy = 0; }
      if (p.t > 5 || p.x > An + 80 || p.x < -80 || (p.t > .6 && Math.hypot(p.vx, p.vy) < 26)) { if (p.x > 0 && p.x < An) A.letra('¡Pío!', p.x * u, (p.y - 30) * u, 22); pollo = null; espera = .7; break; }
    }
    bloques = bloques.filter(b => !b.roto);
    // lo que se queda sin apoyo, cae
    for (const o of [...bloques, ...ratas]) {
      if (o.fuera) { o.vy += G * d; o.x += o.vx * d; o.y += o.vy * d; o.giro += 7 * d; continue; }
      let base = suelo; for (const b of bloques) if (b !== o && Math.abs(b.x - o.x) < C * .8 && b.y - C >= o.y - 6) base = Math.min(base, b.y - C);
      // un bloque entre otros dos se aguanta, como un puente
      if (!ratas.includes(o) && !o.vy && bloques.some(b => Math.abs(b.y - o.y) < 3 && !b.vy && Math.abs(o.x - b.x - C) < 3) && bloques.some(b => Math.abs(b.y - o.y) < 3 && !b.vy && Math.abs(b.x - o.x - C) < 3)) base = o.y;
      if (o.y < base - .5) { o.vy += G * d; o.y += o.vy * d; o.cae += o.vy * d; if (o.y >= base) { o.y = base; const v = o.vy; o.vy = 0; if (ratas.includes(o)) { if (o.cae > C * 1.4) asusta(o); } else if (v > 260) { tembleque = .1; for (const r of ratas) if (Math.abs(r.x - o.x) < C * .8 && r.y > o.y - 5) asusta(r); } o.cae = 0; } }
      else o.y = base;
    }
    for (const b of bloques) for (const r of ratas) if (!r.fuera && Math.abs(b.x - r.x) < C * .6 && b.y > r.y - 34 && b.y < r.y - 4 && b.vy > 0) asusta(r);
    ratas = ratas.filter(r => r.y < Al + 90);
    if (!pollo && espera > 0) espera = Math.max(0, espera - d);
    const vivas = ratas.filter(r => !r.fuera).length;
    if (!vivas && !ratas.length && !pollo) {
      fin = 'gana'; estrellas = Math.min(3, quedan + 1);
      A.cartel({ titulo: ['¡Por los pelos!', '¡Muy bien!', '¡Puntería de capitán!'][estrellas - 1], cuerpo: '⭐'.repeat(estrellas) + (quedan ? ` Te ha${quedan > 1 ? 'n' : ''} sobrado ${quedan} pollito${quedan > 1 ? 's' : ''}.` : ' Con el último pollito.'), boton: 'Siguiente nivel', puntos: nivel + 2, retar: nivel > 1 ? `Voy por el nivel ${nivel + 2} del tanque lanzapollitos del Capitán Bara. ¿Me ganas?` : '' });
    } else if (vivas && !quedan && !pollo && !espera && [...bloques, ...ratas].every(o => Math.abs(o.vy) < 5)) {
      fin = 'pierde';
      A.cartel({ titulo: '¡Casi!', cuerpo: vivas === 1 ? 'Ha quedado una ratita. Los pollitos ya están listos otra vez.' : `Han quedado ${vivas} ratitas. Los pollitos ya están listos otra vez.`, boton: 'Repetir el nivel' });
    }
  }

  function caja(x, x0, y0, w, h, r, c) { x.beginPath(); x.roundRect(x0, y0, w, h, r); x.fillStyle = c; x.fill(); x.stroke(); }
  function dibuja(A) {
    const x = A.x, T = A.TINTA; x.save(); x.scale(u, u); if (tembleque) x.translate(Math.sin(A.tiempo * 90) * 4, 0);
    x.strokeStyle = T; x.lineWidth = 4;
    for (const b of bloques) {
      const x0 = b.x - C / 2, y0 = b.y - C;
      if (b.madera) { caja(x, x0, y0, C, C, 6, b.dura > 1 ? '#b98556' : '#d9ab7c'); x.lineWidth = 3; x.beginPath(); x.moveTo(x0 + 5, y0 + 17); x.lineTo(x0 + C - 5, y0 + 17); x.moveTo(x0 + 5, y0 + 33); x.lineTo(x0 + C - 5, y0 + 33); if (b.dura < 2) { x.moveTo(x0 + 14, y0 + 4); x.lineTo(x0 + 24, y0 + 22); x.lineTo(x0 + 18, y0 + 34); x.lineTo(x0 + 30, y0 + 46); } x.stroke(); x.lineWidth = 4; }
      else { caja(x, x0, y0, C, C, 8, '#ffc93c'); x.fillStyle = '#e8a21f'; for (const [a, e, r] of [[14, 16, 6], [35, 13, 4], [33, 35, 8], [12, 37, 4]]) { x.beginPath(); x.arc(x0 + a, y0 + e, r, 0, 7); x.fill(); } }
    }
    for (const r of ratas) A.imagen(rata, r.x, r.y, 48, r.giro || 0);
    // el tanque, de madera, con el Capitán dentro
    const [bx, by] = boca(), a = punteria;
    A.imagen(bara, 66, suelo - 48, 104);
    x.save(); x.translate(bx - 24, by + 18); x.rotate(a); caja(x, -6, -21, 82, 42, 8, '#8a8f9c'); caja(x, 66, -27, 18, 54, 7, '#6b7080'); x.restore();
    if (!pollo && quedan > 0) { const c = Math.cos(a), s = Math.sin(a); x.save(); x.translate(bx - 24 + c * 86, by + 18 + s * 86); x.rotate(a + 1.57); A.imagen(foto, 0, 22, 38); x.restore(); }
    caja(x, 8, suelo - 78, 142, 54, 20, '#c98a52'); x.beginPath(); x.moveTo(18, suelo - 52); x.lineTo(140, suelo - 52); x.stroke();
    x.fillStyle = '#6ccf3f'; x.beginPath(); x.moveTo(79, suelo - 72); x.quadraticCurveTo(98, suelo - 52, 79, suelo - 34); x.quadraticCurveTo(60, suelo - 52, 79, suelo - 72); x.fill(); x.stroke();
    caja(x, 2, suelo - 36, 154, 36, 18, '#5a4a42'); for (const k of [24, 60, 97, 134]) { x.fillStyle = '#e9c08a'; x.beginPath(); x.arc(k, suelo - 18, 11, 0, 7); x.fill(); x.stroke(); }
    if (tiro) {
      const v = fuerza(); let px = bx - 24 + Math.cos(v[3]) * 86, py = by + 18 + Math.sin(v[3]) * 86, vy = v[1];
      x.fillStyle = '#fff'; x.lineWidth = 3; for (let k = 0; k < 15; k++) { for (let q = 0; q < 4; q++) { vy += G * .016; px += v[0] * .016; py += vy * .016; } if (py > suelo) break; x.beginPath(); x.arc(px, py, 7 - k * .33, 0, 7); x.fill(); x.stroke(); }
      x.lineWidth = 4;
    } else if (nivel === 0 && !pollo && quedan === total && A.jugando) {
      const k = (A.tiempo * .8) % 1; x.font = '700 24px Poppins,sans-serif'; x.textAlign = 'center'; x.lineWidth = 6; x.strokeStyle = '#fff6e6'; const tx = Math.min(An / 2, 270); x.strokeText('Arrastra hacia atrás y suelta', tx, suelo - 250); x.fillStyle = T; x.fillText('Arrastra hacia atrás y suelta', tx, suelo - 250);
      x.fillStyle = 'rgba(255,255,255,.9)'; x.strokeStyle = T; x.lineWidth = 4; x.beginPath(); x.arc(250 - k * 90, suelo - 190 + k * 60, 17, 0, 7); x.fill(); x.stroke();
    }
    if (pollo) { x.save(); x.translate(pollo.x, pollo.y); x.rotate(pollo.giro); A.imagen(foto, 0, 27, 42); x.restore(); }
    x.restore(); A.pintaChispas();
  }
  try { nivel = Math.max(0, (+localStorage.getItem('capy-tanque') || 1) - 1); } catch { }   // se sigue donde se dejó
  if (nivel) A.$('jugar').textContent = 'Seguir en el nivel ' + (nivel + 1);
  monta(); A.mide(); monta(); A.pinta();
})();
