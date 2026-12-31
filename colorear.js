const PALETA=["#c69261", "#b98556", "#8f6242", "#7a4d38", "#ecc998", "#ffe08a", "#ffc93c", "#ff9f2e", "#ff7f6b", "#e8505b", "#ff9d9d", "#ffc2d4", "#c9a7eb", "#8d7be0", "#7fb8f0", "#6fd0c5", "#6fb861", "#b5d96b", "#fffdf8", "#b9b5b0", "#5b5560"];
// Pintar en el navegador con los mismos dibujos del juego.
(() => {
  const $ = i => document.getElementById(i), NS = 'http://www.w3.org/2000/svg', TINTA = '#4a2a1a', PAPEL = '#fffdf8';
  const lienzo = $('lienzo'), aviso = $('aviso');
  let id = '', dib = null, svg = null, zonas = [], fondos = [], detalles = [], color = 9, numeros = false, pasos = [], ultimo = 0;
  const lee = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const pon = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
  const el = (n, a, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.append(e); return e; };
  const di = t => { aviso.textContent = t; clearTimeout(di.t); di.t = setTimeout(() => aviso.textContent = '', 2600); };

  PALETA.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.style.setProperty('--c', c); b.setAttribute('aria-label', 'Color ' + (i + 1));
    const [r, g, z] = [1, 3, 5].map(k => parseInt(c.substr(k, 2), 16));
    if (.3 * r + .59 * g + .11 * z < 128) b.className = 'claro';
    b.addEventListener('click', () => { color = i; repasa(); });
    $('paleta').append(b);
  });

  function repasa() {
    const faltan = {}, hay = {};
    let hechas = 0;
    for (const z of zonas) { hay[z.n] = 1; if (z.color) hechas++; else faltan[z.n] = 1; }
    [...$('paleta').children].forEach((b, i) => {
      b.setAttribute('aria-pressed', i === color);
      b.textContent = numeros ? (faltan[i] ? i + 1 : hay[i] ? '✓' : '') : '';
      b.classList.toggle('no', numeros && !faltan[i]);
    });
    for (const z of zonas) {
      z.p.setAttribute('fill', z.color || (numeros && z.n === color ? '#d5dbe8' : PAPEL));
      z.g && z.g.setAttribute('opacity', z.color ? 1 : .45);
      z.t && z.t.setAttribute('display', numeros && !z.color ? '' : 'none');
    }
    $('cuantas').textContent = hechas ? `${hechas} de ${zonas.length} zonas pintadas` : `${zonas.length} zonas por pintar`;
    $('libre').setAttribute('aria-pressed', !numeros); $('numeros').setAttribute('aria-pressed', numeros);
    $('deshacer').disabled = !pasos.length;
    const fin = zonas.length && hechas === zonas.length;
    for (const f of fondos) f.p.setAttribute('fill', fin || hechas > zonas.length * .5 ? f.c : f.g);
    for (const d of detalles) d.p.setAttribute('fill', hechas > zonas.length * .5 ? d.c : PAPEL);
    const antes = $('fin').hidden;
    $('fin').hidden = !fin;
    if (fin && antes && pasos.length) di('¡Terminado! Guárdate la imagen.');
  }

  function siguiente() {   // con números, pasa solo a un color que haga falta
    if (!numeros || zonas.some(z => !z.color && z.n === color)) return;
    const q = zonas.filter(z => !z.color).map(z => z.n);
    if (q.length) color = Math.min(...q);
  }

  function toca(ev, z) {
    if (numeros && !(z && z.n === color && !z.color)) {
      // El dedo es gordo: vale una zona de ese número que esté pegada.
      const m = svg.getScreenCTM(); let cerca = 26, otra = null;
      for (const q of zonas) if (q.n === color && !q.color) {
        const d = Math.hypot(q.x * m.a + m.e - ev.clientX, q.y * m.d + m.f - ev.clientY);
        if (d < cerca) { cerca = d; otra = q; }
      }
      if (otra) z = otra;
      else { if (z && !z.color) di('Ahí va el número ' + (z.n + 1)); return; }
    }
    if (!z) return;
    const c = numeros ? z.ideal : PALETA[color];
    if (z.color === c) return;
    pasos.push([z, z.color]); z.color = c;
    guarda(); siguiente(); repasa();
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) z.p.animate([{ fillOpacity: .25 }, { fillOpacity: 1 }], 260);
  }
  const guarda = () => pon('capy-' + id, zonas.map(z => z.color || 0));

  function monta() {
    svg = el('svg', { viewBox: '0 0 1000 1200', role: 'img', 'aria-label': 'Dibujo para colorear: ' + dib.nombre });
    zonas = []; fondos = []; detalles = [];
    const defs = el('defs', {}, svg);
    dib.items.forEach((it, k) => {
      if (it.t === 'f') fondos.push({ p: el('path', { d: it.d, fill: it.g, 'fill-opacity': it.a }, svg), c: it.c, g: it.g });
      else if (it.t === 'z') {
        const z = { n: it.n[0], x: it.n[1], y: it.n[2], ideal: it.c, color: '' };
        z.p = el('path', { d: it.d, class: 'z' }, svg);
        z.p.addEventListener('click', ev => { ev.stopPropagation(); toca(ev, z); });
        if (it.s.length) {
          el('path', { d: it.d }, el('clipPath', { id: 's' + k }, defs));
          z.g = el('g', { 'clip-path': `url(#s${k})`, 'pointer-events': 'none' }, svg);
          for (const s of it.s) el('path', { d: s[0], fill: s[1], 'fill-opacity': s[2] }, z.g);
        }
        el('path', { d: it.d, fill: 'none', stroke: TINTA, 'stroke-width': it.w, 'stroke-linejoin': 'round', 'pointer-events': 'none' }, svg);
        z.tam = Math.min(it.n[3] * 1.3, 46);
        zonas.push(z);
      }
      else if (it.t === 'd') detalles.push({ p: el('path', { d: it.d, fill: PAPEL, stroke: TINTA, 'stroke-width': it.w, 'stroke-linejoin': 'round', 'pointer-events': 'none' }, svg), c: it.c });
      else if (it.t === 'm') el('path', { d: it.d, fill: it.c, 'fill-opacity': it.a, 'pointer-events': 'none' }, svg);
      else if (it.t === 'l') el('path', { d: it.d, fill: 'none', stroke: TINTA, 'stroke-width': it.w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'pointer-events': 'none' }, svg);
      else {
        const g = el('g', { 'pointer-events': 'none' }, svg), e = it.r / 28;
        el('circle', { cx: it.x, cy: it.y, r: it.r, fill: '#3a2015' }, g);
        el('circle', { cx: it.x + 8 * e, cy: it.y - 9 * e, r: it.r * .36, fill: '#fff' }, g);
        el('circle', { cx: it.x - 8 * e, cy: it.y + 9 * e, r: it.r * .17, fill: '#fff' }, g);
      }
    });
    for (const z of zonas) if (z.tam > 9) { z.t = el('text', { x: z.x, y: z.y + z.tam * .36, 'font-size': z.tam, 'text-anchor': 'middle' }, svg); z.t.textContent = z.n + 1; }
    svg.addEventListener('click', ev => toca(ev, null));
    lienzo.replaceChildren(svg);
  }

  async function abre(q, baja) {
    const v = ++ultimo;
    const r = await fetch('dibujos/' + q + '.json').catch(() => null);
    if (!r || !r.ok) { lienzo.textContent = 'No se ha podido cargar el dibujo. Comprueba tu conexión y vuelve a probar.'; return; }
    const d = await r.json();
    if (v !== ultimo) return;
    id = q; dib = d; pasos = []; monta();
    const g = lee('capy-' + id, []);
    if (g.length === zonas.length) zonas.forEach((z, i) => z.color = /^#[0-9a-f]{6}$/.test(g[i]) ? g[i] : '');
    $('nombre').textContent = dib.nombre;
    for (const a of $('galeria').querySelectorAll('a')) a.dataset.id === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
    siguiente(); repasa();
    if (baja) scrollTo({ top: 0 });
  }

  const cambia = n => { numeros = n; pon('capy-numeros', n); siguiente(); repasa(); };
  $('libre').addEventListener('click', () => cambia(false));
  $('numeros').addEventListener('click', () => cambia(true));
  $('deshacer').addEventListener('click', () => { const p = pasos.pop(); if (p) { p[0].color = p[1]; guarda(); repasa(); } });
  let seguro = 0;
  $('vaciar').addEventListener('click', () => {
    if (!zonas.some(z => z.color)) return;
    if (Date.now() - seguro > 3000) { seguro = Date.now(); di('Pulsa otra vez para borrarlo todo.'); return; }
    seguro = 0; zonas.forEach(z => z.color = ''); pasos = []; guarda(); siguiente(); repasa(); di('Listo, hoja en blanco.');
  });

  $('guardar').addEventListener('click', async () => {
    const s = svg.cloneNode(true);
    s.setAttribute('xmlns', NS); s.setAttribute('width', 1000); s.setAttribute('height', 1200);
    s.querySelectorAll('text').forEach(t => t.remove());
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s));
    try { await im.decode(); } catch { di('Este navegador no deja guardar la imagen. Haz una captura.'); return; }
    const c = document.createElement('canvas'); c.width = 1000; c.height = 1290;
    const x = c.getContext('2d'); x.fillStyle = '#fff6e6'; x.fillRect(0, 0, 1000, 1290); x.drawImage(im, 0, 0, 1000, 1200);
    x.fillStyle = TINTA; x.fillRect(0, 1200, 1000, 6); x.font = '700 40px Poppins, sans-serif'; x.fillText('capycolor.es', 40, 1262);
    x.textAlign = 'right'; x.fillText('@capitanbara.oficial', 960, 1262);
    const b = await new Promise(r => c.toBlob(r, 'image/png')), f = new File([b], 'capycolor-' + id + '.png', { type: 'image/png' });
    if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })) {
      try { await navigator.share({ files: [f], text: 'Lo he pintado en capycolor.es' }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    di('Imagen guardada.');
  });

  numeros = !!lee('capy-numeros', false);
  const todos = [...$('galeria').querySelectorAll('a')].map(a => a.dataset.id);
  const deUrl = () => { const h = location.hash.slice(1); return todos.includes(h) ? h : todos[0]; };
  addEventListener('hashchange', () => abre(deUrl(), true));
  $('galeria').addEventListener('click', ev => { const a = ev.target.closest('a'); if (a && a.dataset.id === id) scrollTo({ top: 0 }); });
  abre(deUrl(), false);
})();
