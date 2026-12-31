// CapyColor: portada, vídeos y anuncios.
(() => {
  const raiz = document.documentElement;
  const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // ---- la hoja que da color al pueblo ----
  const escena = document.getElementById('escena');
  if (escena) {
    raiz.classList.add('js');
    const hoja = document.getElementById('hoja');
    const pintar = () => {
      if (escena.classList.contains('viva')) return;
      const e = escena.getBoundingClientRect(), h = hoja.getBoundingClientRect();
      const x = h.left + h.width / 2 - e.left, y = h.top + h.height / 2 - e.top;
      escena.style.setProperty('--x', x + 'px');
      escena.style.setProperty('--y', y + 'px');
      escena.style.setProperty('--lleno', Math.hypot(Math.max(x, e.width - x), Math.max(y, e.height - y)) + 20 + 'px');
      escena.offsetWidth;
      escena.classList.add('viva');
      setTimeout(() => escena.classList.add('quieta'), quieto ? 0 : 1800);
    };
    hoja.addEventListener('click', pintar);
    if (quieto) pintar(); else setTimeout(pintar, 5000);
    // Los ojos siguen al ratón o al dedo, y parpadea.
    const ojos = [...escena.querySelectorAll('.color .ojo')], bara = escena.querySelector('svg.bara');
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
  // Cuando AdSense apruebe la web: poner aquí el código de la cuenta y el de cada hueco.
  // Mientras esté vacío no se carga nada de Google y los huecos no se ven.
  const CLIENTE = '';   // 'ca-pub-0000000000000000'
  const HUECOS = { inicio: '', colorear: '', juegos: '', pollitos: '', tanque: '', batalla: '', historia: '' };
  if (CLIENTE) {
    const s = document.createElement('script');
    s.async = true; s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + CLIENTE;
    document.head.append(s);
    for (const a of document.querySelectorAll('.anuncio')) {
      const id = HUECOS[a.dataset.hueco];
      if (!id) continue;
      a.hidden = false;
      a.innerHTML = `<ins class="adsbygoogle" style="display:block" data-ad-client="${CLIENTE}" data-ad-slot="${id}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    }
  }
})();
