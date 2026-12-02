(function () {
  const ROOT = document.body.dataset.root || '';
  const IS_HOME = document.body.dataset.page === 'home';
  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  const lenis = new Lenis({ duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 3) });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  /* ---------- page transition (black screen + circle) ---------- */
  const pt = () => document.querySelector('.pt'), dot = () => document.querySelector('.pt-dot');
  function go(url) {
    gsap.timeline({ onComplete: () => { sessionStorage.setItem('pt', '1'); location.href = url; } })
      .set(pt(), { visibility: 'visible', clipPath: 'circle(0% at 50% 50%)' })
      .to(pt(), { clipPath: 'circle(150% at 50% 50%)', duration: 1.1, ease: 'power3.inOut' })
      .to(dot(), { scale: 1, duration: 0.6, ease: 'back.out(2)' }, '-=.35')
      .to({}, { duration: 0.25 });
  }
  function reveal() {
    if (sessionStorage.getItem('pt') !== '1') return;
    sessionStorage.removeItem('pt');
    gsap.set(pt(), { visibility: 'visible', clipPath: 'circle(150% at 50% 50%)' }); gsap.set(dot(), { scale: 1 });
    gsap.timeline({ onComplete: () => { gsap.set(pt(), { visibility: 'hidden' }); document.documentElement.classList.remove('pt-in'); } })
      .to(dot(), { scale: 0, duration: 0.5, ease: 'power2.in' }, 0.25)
      .to(pt(), { clipPath: 'circle(0% at 50% 50%)', duration: 1.1, ease: 'power3.inOut' }, 0.6);
  }
  reveal();
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-go]'); if (a) { e.preventDefault(); go(a.getAttribute('href')); }
  });

  /* ---------- cursor: head + ghost trail ---------- */
  if (matchMedia('(pointer:fine)').matches) {
    const N = 5, root = document.createElement('div'); root.className = 'cursor';
    const dots = [], pos = [];
    for (let i = 0; i < N; i++) {
      const d = document.createElement('i'); d.style.opacity = i === 0 ? 1 : 0.4 * (1 - i / N);
      root.append(d); dots.push(d); pos.push({ x: innerWidth / 2, y: innerHeight / 2 });
    }
    document.body.append(root);
    let mx = innerWidth / 2, my = innerHeight / 2;
    addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY;
      const t = e.target, zone = t.closest('[data-cursor]'), onImg = t.closest('img,video,[data-cursor="image"]');
      root.classList.toggle('diff', !!zone && zone.dataset.cursor === 'light' && !onImg);
    });
    gsap.ticker.add(() => {
      pos[0].x += (mx - pos[0].x) * 0.65; pos[0].y += (my - pos[0].y) * 0.65;
      for (let i = 1; i < N; i++) { const k = 0.42 - i * 0.06; pos[i].x += (pos[i - 1].x - pos[i].x) * k; pos[i].y += (pos[i - 1].y - pos[i].y) * k; }
      dots.forEach((d, i) => { d.style.transform = `translate(${pos[i].x}px,${pos[i].y}px) scale(${1 - i * 0.12})`; });
    });
  }

  /* ---------- three-dot menu ---------- */
  const menu = document.querySelector('.menu');
  if (menu) {
    const box = menu.querySelector('.menu-box'), btn = document.querySelector('.dots'), items = box.querySelectorAll('li');
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
      .fromTo(box, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.55 })
      .fromTo(items, { yPercent: 110 }, { yPercent: 0, duration: 0.5, stagger: 0.07 }, '-=.25');
    const toggle = (open) => { menu.classList.toggle('open', open); btn.setAttribute('aria-expanded', open); open ? tl.timeScale(1).play() : tl.timeScale(1.6).reverse(); };
    btn.addEventListener('click', () => toggle(!menu.classList.contains('open')));
    box.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault(); toggle(false);
      const hash = '#' + a.getAttribute('href').split('#')[1];
      IS_HOME ? lenis.scrollTo(hash, { duration: 2.2 }) : go(ROOT + 'index.html' + hash);
    }));
  }

  /* ---------- project pages ---------- */
  const proj = document.body.dataset.project;
  if (proj === 'posters') {
    document.querySelectorAll('.ptext').forEach((t) => {
      ScrollTrigger.create({ trigger: t.previousElementSibling, start: 'top 62%', onEnter: () => t.classList.add('open'), onLeaveBack: () => t.classList.remove('open') });
    });
  }
  if (proj === 'character-design') {
    const alie = document.querySelector('.alie'), bub = document.querySelector('.bubble-hi'), hi = ['Hi!', 'Hello!', 'Hey there!', 'Hi, I’m Alie!']; let k = 0;
    gsap.set(alie, { transformOrigin: '50% 100%' });
    alie.addEventListener('click', () => {
      bub.textContent = hi[k++ % hi.length]; gsap.killTweensOf([alie, bub]);
      gsap.timeline().to(alie, { scaleY: 0.93, scaleX: 1.04, duration: 0.12, ease: 'power2.out' })
        .to(alie, { scaleY: 1.04, scaleX: 0.98, y: -26, duration: 0.22, ease: 'power2.out' })
        .to(alie, { scaleY: 1, scaleX: 1, y: 0, duration: 0.7, ease: 'bounce.out' });
      gsap.fromTo(bub, { autoAlpha: 0, scale: 0.3, y: 12, transformOrigin: '0 100%' }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: 'back.out(2.2)' });
      gsap.to(bub, { autoAlpha: 0, scale: 0.8, duration: 0.4, delay: 1.9 });
    });
  }
  if (proj === 'childrens-book' && window.St) {
    const pages = Array.from({ length: 12 }, (_, i) => `../assets/childrens-book/flipbook-pages/page-${String(i + 1).padStart(2, '0')}.jpg`);
    const flip = new St.PageFlip(document.getElementById('flipbook'), { width: 576, height: 720, size: 'stretch', minWidth: 240, maxWidth: 1000, minHeight: 300, maxHeight: 1250, showCover: true, maxShadowOpacity: 0.5, flippingTime: 1000, mobileScrollSupport: true, usePortrait: true });
    flip.loadFromImages(pages);
  }

  if (!IS_HOME) return;

  /* ---------- 03 intro: four bubbles, 3s apart ---------- */
  const SHOW = { autoAlpha: 1, y: 0, filter: 'blur(0px)' };
  const bubbles = gsap.utils.toArray('.hero .bubble');
  if (sessionStorage.getItem('introDone') === '1') gsap.set(bubbles, SHOW);
  else {
    const AT = [0, 2, 5, 8], FADE = 2; // seconds when each line starts
    lenis.stop(); gsap.set(bubbles, { autoAlpha: 0, y: 14, filter: 'blur(10px)' });
    const tl = gsap.timeline({ delay: 0.6, onComplete: () => { sessionStorage.setItem('introDone', '1'); lenis.start(); } });
    bubbles.forEach((b, i) => tl.to(b, { ...SHOW, duration: FADE, ease: 'power2.out' }, AT[i]));
    tl.to({}, { duration: 1 });
  }

  /* ---------- about: studying → worked → working ---------- */
  gsap.timeline({ scrollTrigger: { trigger: '.about-portrait', start: 'top 78%' } })
    .from('.about-portrait,.about-text', { autoAlpha: 0, y: 30, filter: 'blur(8px)', duration: 1.4, stagger: 0.3 })
    .from('.tl-col', { autoAlpha: 0, y: 20, duration: 1.1, stagger: 1.1 }, '+=.3')
    .from('.tl-line', { scaleX: 0, transformOrigin: '0 50%', duration: 0.9, stagger: 1.1 }, '<.6');

  /* ---------- 06 circles: independent flip, reset on refresh ---------- */
  document.querySelectorAll('.circle').forEach((c) => c.addEventListener('click', () => c.classList.toggle('flipped')));

  /* ---------- 09 contact: back to top ---------- */
  document.querySelector('[data-top]').addEventListener('click', (e) => { e.preventDefault(); lenis.scrollTo(0, { duration: 2.6 }); });
  ScrollTrigger.refresh();
  if (location.hash) setTimeout(() => lenis.scrollTo(location.hash, { immediate: true }), 200);
})();
