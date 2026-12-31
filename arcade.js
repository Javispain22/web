// Lo que comparten los juegos de la web: lienzo, cartel, récord, retar a alguien y bucle.
window.Arcade = op => {
  const $ = i => document.getElementById(i), campo = $('campo'), lona = $('juego'), x = lona.getContext('2d');
  const A = { x, campo, $, W: 0, H: 0, jugando: false, TINTA: '#4a2a1a', chispas: [], letras: [], tiempo: 0, quieto: matchMedia('(prefers-reduced-motion:reduce)').matches };
  A.foto = n => { const i = new Image(); i.onload = () => A.jugando || A.pinta(); i.src = 'img/' + n + '.webp'; return i; };
  let record = 0, antes = 0, texto = '';
  try { record = +localStorage.getItem(op.clave) || 0; } catch { }
  const verRecord = () => { $('record').textContent = record ? op.record(record) : ''; };
  A.mide = () => {
    const r = campo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    A.W = r.width; A.H = r.height; A.d = d; lona.width = A.W * d; lona.height = A.H * d;
    op.mide && op.mide(A); A.pinta();
  };
  A.pinta = () => { x.setTransform(A.d, 0, 0, A.d, 0, 0); x.clearRect(0, 0, A.W, A.H); x.lineJoin = x.lineCap = 'round'; op.dibuja(A); };
  A.chispea = (cx, cy, c, n = 12, v = 200) => { for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, q = v * (.3 + Math.random() * .7); A.chispas.push({ x: cx, y: cy, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * .4, t: .7, c, r: 3 + Math.random() * 4 }); } };
  A.letra = (t, cx, cy, tam = 26) => A.letras.push({ t, x: cx, y: cy, v: 1, tam });
  A.pintaChispas = () => {
    for (const s of A.chispas) { x.globalAlpha = Math.max(0, Math.min(1, s.t * 2.5)); x.fillStyle = s.c; x.beginPath(); x.arc(s.x, s.y, s.r, 0, 7); x.fill(); }
    x.textAlign = 'center';
    for (const l of A.letras) { x.globalAlpha = Math.max(0, Math.min(1, l.v * 2)); x.font = `700 ${l.tam}px Poppins,sans-serif`; x.lineWidth = l.tam / 4; x.strokeStyle = A.TINTA; x.strokeText(l.t, l.x, l.y); x.fillStyle = '#fff6e6'; x.fillText(l.t, l.x, l.y); }
    x.globalAlpha = 1;
  };
  A.imagen = (i, cx, base, w, giro = 0) => { if (!i.naturalWidth) return; const h = w * i.naturalHeight / i.naturalWidth; x.save(); x.translate(cx, base); if (giro) { x.translate(0, -h / 2); x.rotate(giro); x.translate(0, h / 2); } x.drawImage(i, -w / 2, -h, w, h); x.restore(); };
  const bucle = t => {
    if (!A.jugando) return;
    const d = Math.min(.04, (t - antes) / 1000); antes = t; A.tiempo += d;
    for (const s of A.chispas) { s.t -= d; s.x += s.vx * d; s.y += s.vy * d; s.vy += 500 * d; } A.chispas = A.chispas.filter(s => s.t > 0);
    for (const l of A.letras) { l.v -= d; l.y -= 34 * d; } A.letras = A.letras.filter(l => l.v > 0);
    op.paso(A, d); A.pinta(); requestAnimationFrame(bucle);
  };
  A.arranca = () => { A.jugando = true; campo.classList.add('jugando'); $('cartel').hidden = true; antes = performance.now(); requestAnimationFrame(bucle); };
  A.cartel = ({ titulo, cuerpo, boton, puntos = null, retar = '' }) => {
    A.jugando = false; campo.classList.remove('jugando'); A.pinta();
    let t = titulo;
    if (puntos !== null && puntos > record) { record = puntos; if (retar) t = '¡Récord nuevo!'; try { localStorage.setItem(op.clave, record); } catch { } }
    $('cartel').querySelector('h1').textContent = t; $('texto').textContent = cuerpo; $('jugar').textContent = boton; verRecord(); texto = retar;
    $('retar').hidden = !retar; $('retar').textContent = 'Retar a alguien'; $('cartel').hidden = false;
  };
  A.punto = ev => { const r = campo.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  for (const [e, f] of [['pointerdown', 'baja'], ['pointermove', 'mueve'], ['pointerup', 'sube'], ['pointercancel', 'sube']]) campo.addEventListener(e, ev => { if (A.jugando && op[f] && !ev.target.closest('button')) op[f](A, ...A.punto(ev), ev); });
  $('jugar').addEventListener('click', () => op.empieza(A));
  $('retar').addEventListener('click', async () => {
    const url = location.origin + location.pathname;
    if (navigator.share) { try { await navigator.share({ text: texto, url }); } catch { } return; }
    try { await navigator.clipboard.writeText(texto + ' ' + url); $('retar').textContent = 'Copiado, pégalo donde quieras'; } catch { $('retar').textContent = url.replace(/^https?:\/\//, ''); }
  });
  document.addEventListener('visibilitychange', () => { antes = performance.now(); });
  addEventListener('resize', A.mide); verRecord();
  return A;
};
