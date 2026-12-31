// CapyColor: portada, vídeos y anuncios.
(() => {
  const raiz = document.documentElement;
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // ---- la pandilla de la portada: tócalos y saltan y hablan ----
  const escena = document.getElementById('escena');
  if (escena) {
    const dice = document.getElementById('dice'), grupo = escena.querySelector('.pandilla');
    let calla;
    for (const p of escena.querySelectorAll('.pj')) p.addEventListener('click', () => {
      p.classList.remove('salta'); p.offsetWidth; if (!quieto) p.classList.add('salta');
      dice.textContent = p.dataset.di; dice.hidden = false;
      const ancho = dice.offsetWidth / 2 + 8, g = grupo.getBoundingClientRect();
      const x = Math.max(ancho - g.left, Math.min(p.offsetLeft + p.offsetWidth / 2, innerWidth - g.left - ancho));
      const y = Math.min(grupo.offsetHeight - p.offsetTop - p.offsetHeight * .12, escena.offsetHeight - dice.offsetHeight - 8);
      dice.style.setProperty('--dx', x + 'px'); dice.style.setProperty('--dy', y + 'px');
      clearTimeout(calla); calla = setTimeout(() => { dice.hidden = true; }, 2600);
    });
    // Los ojos siguen al ratón o al dedo, y parpadea.
    const ojos = [...escena.querySelectorAll('.ojo')], bara = escena.querySelector('svg.bara');
    addEventListener('pointermove', ev => {
      const r = bara.getBoundingClientRect();
      const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height * .25), d = Math.hypot(dx, dy) || 1, k = Math.min(9, d / 30);
      for (const o of ojos) o.style.transform = `translate(${dx / d * k}px,${dy / d * k}px)`;
    }, { passive: true });
    if (!quieto) setInterval(() => { escena.classList.add('parpadea'); setTimeout(() => escena.classList.remove('parpadea'), 130); }, 3700);
  }

  // ---- los vídeos solo se cargan si alguien los pide ----
  for (const v of document.querySelectorAll('.video')) v.querySelector('button').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + v.dataset.video + '?autoplay=1&playsinline=1&rel=0';
    f.title = 'Vídeo del capítulo'; f.allow = 'autoplay; encrypted-media; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin';
    v.querySelector('button').replaceWith(f);
  });

  // ---- anuncios ----
  // Se encienden y se apagan en haz.py (PUBLI). Apagados, no se carga nada de Google.
  const publi = document.querySelector('meta[name="capy-publi"]');
  if (publi) {
    const cliente = document.querySelector('meta[name="google-adsense-account"]').content;
    const [deJuegos, dePaginas] = publi.content.split(',');
    const s = document.createElement('script');
    s.async = true; s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + cliente;
    document.head.append(s);
    for (const a of document.querySelectorAll('.anuncio')) {
      const id = ['colorear', 'pollitos', 'tanque', 'batalla'].includes(a.dataset.hueco) ? deJuegos : dePaginas;
      a.hidden = false;
      a.innerHTML = `<ins class="adsbygoogle" style="display:block" data-ad-client="${cliente}" data-ad-slot="${id}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    }
    window.googlefc = window.googlefc || {};
    googlefc.callbackQueue = googlefc.callbackQueue || [];
    document.getElementById('permiso').addEventListener('click', () => googlefc.callbackQueue.push(() => googlefc.showRevocationMessage()));
  }

  // ---- visitas (Google Analytics): solo si la persona dice que sí ----
  const medir = document.querySelector('meta[name="capy-visitas"]');
  const leo = () => { try { return localStorage.getItem('capy_visitas'); } catch (e) { return null; } };
  const mide = () => {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + medir.content;
    document.head.append(s);
  };
  const pregunta = () => {
    if (document.querySelector('.galletas')) return;
    const d = document.createElement('section');
    d.className = 'galletas'; d.setAttribute('aria-label', 'Permiso de cookies');
    d.innerHTML = '<p>¿Nos dejas contar tu visita? Usamos cookies de Google Analytics para saber qué juegos gustan más. <a href="privacidad.html">Más información</a></p><div><button type="button" class="boton" data-si="no">Rechazar</button><button type="button" class="boton" data-si="si">Aceptar</button></div>';
    d.addEventListener('click', e => {
      const q = e.target.dataset.si;
      if (!q) return;
      const antes = leo();
      try { localStorage.setItem('capy_visitas', q); } catch (x) {}
      d.remove();
      if (q === 'si' && antes !== 'si') mide();
      if (q === 'no' && antes === 'si') {
        for (const c of document.cookie.split('; ')) {
          const n = c.split('=')[0];
          if (n.startsWith('_ga')) for (const h of ['', '; domain=.' + location.hostname, '; domain=' + location.hostname]) document.cookie = n + '=; path=/; max-age=0' + h;
        }
        location.reload();
      }
    });
    document.body.append(d);
  };
  if (medir) {
    const q = leo();
    if (q === 'si') mide(); else if (q !== 'no') pregunta();
    document.getElementById('galletas').addEventListener('click', pregunta);
  }
})();
