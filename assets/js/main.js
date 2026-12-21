/* Amirmohammad Hassaninezhad · Resume site scripts
   Bilingual (FA / EN) — same model as mehdisayyadnahed.ir:
   html[lang] + html[dir] + localStorage('preferred-language'), .lang-fa/.lang-en twins. */

/* ---------------------------------------------------------------------------
   Instant language + theme restore (runs before first paint to avoid FOUT)
   --------------------------------------------------------------------------- */
(() => {
  const root = document.documentElement;
  let lang = 'fa';
  try { lang = localStorage.getItem('preferred-language') || 'fa'; } catch (e) {}
  if (lang !== 'en') lang = 'fa';
  root.setAttribute('lang', lang);
  root.setAttribute('dir', lang === 'fa' ? 'rtl' : 'ltr');

  let savedTheme = null;
  try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  if (savedTheme === 'light' || (savedTheme !== 'dark' && prefersLight)) root.classList.add('light');
  else root.classList.remove('light');
})();

document.addEventListener('DOMContentLoaded', () => {
  const root = document.documentElement;
  const main = document.getElementById('mainContent');
  const sections = document.querySelectorAll('[data-section]');
  const navBtns = document.querySelectorAll('[data-nav]');
  const isMobile = () => window.matchMedia('(max-width:1024px)').matches;

  /* ==========================================
     Language switching
     ========================================== */
  const TITLES = {
    fa: 'امیرمحمد حسنی‌نژاد | مهندس معمار',
    en: 'Amirmohammad Hassaninezhad | Architect'
  };
  const STR = {
    fa: { of: 'از', image: 'تصویر', subject: 'درخواست همکاری از طریق وب‌سایت', switchTo: 'Switch to English' },
    en: { of: 'of', image: 'image', subject: 'Collaboration request via website', switchTo: 'تغییر زبان به فارسی' }
  };
  const curLang = () => (root.getAttribute('lang') === 'en' ? 'en' : 'fa');
  // filled in once the lightbox exists (avoids touching it before it is defined)
  let lbRefresh = null;

  function applyLanguage(lang) {
    lang = lang === 'en' ? 'en' : 'fa';

    // Freeze transitions for the single frame in which direction flips:
    // nothing should animate sideways (drawer, colours, transforms) while the
    // whole layout mirrors. The .in state of the reveal animations is kept, so
    // the content does not flash.
    root.classList.add('lang-switching');
    setTimeout(() => root.classList.remove('lang-switching'), 60);

    root.setAttribute('lang', lang);
    root.setAttribute('dir', lang === 'fa' ? 'rtl' : 'ltr');
    try { localStorage.setItem('preferred-language', lang); } catch (e) {}
    document.title = TITLES[lang];

    // localized attributes (aria-label / alt / placeholder / meta content)
    document.querySelectorAll('[data-fa-aria-label]').forEach(el => {
      el.setAttribute('aria-label', el.getAttribute(lang === 'en' ? 'data-en-aria-label' : 'data-fa-aria-label'));
    });
    document.querySelectorAll('[data-fa-alt]').forEach(el => {
      el.setAttribute('alt', el.getAttribute(lang === 'en' ? 'data-en-alt' : 'data-fa-alt'));
    });
    document.querySelectorAll('[data-fa-placeholder]').forEach(el => {
      el.setAttribute('placeholder', el.getAttribute(lang === 'en' ? 'data-en-placeholder' : 'data-fa-placeholder'));
    });
    document.querySelectorAll('[data-fa-content]').forEach(el => {
      el.setAttribute('content', el.getAttribute(lang === 'en' ? 'data-en-content' : 'data-fa-content'));
    });
    document.querySelectorAll('[data-fa-title]').forEach(el => {
      const t = el.getAttribute(lang === 'en' ? 'data-en-title' : 'data-fa-title');
      if (t) document.title = t;
    });

    // toggle buttons: tooltip / accessible label announces the other language
    document.querySelectorAll('.lang-toggle').forEach(btn => {
      btn.setAttribute('title', STR[lang].switchTo);
      btn.setAttribute('aria-label', STR[lang].switchTo);
      btn.classList.toggle('is-en', lang === 'en');
    });

    // keep whatever the lightbox is showing in the active language
    if (lbRefresh) lbRefresh();
  }

  document.querySelectorAll('.lang-toggle').forEach(btn => {
    btn.addEventListener('click', () => applyLanguage(root.getAttribute('lang') === 'en' ? 'fa' : 'en'));
  });

  applyLanguage(curLang());

  /* ==========================================
     Navigation
     ========================================== */
  const setActive = id => navBtns.forEach(b => b.classList.toggle('active', b.dataset.nav === id));
  navBtns.forEach(btn => btn.addEventListener('click', () => {
    const t = document.querySelector(`[data-section="${btn.dataset.nav}"]`);
    if (t && main) main.scrollTo({ top: t.offsetTop, behavior: 'smooth' });
    closeSidebar();
  }));
  const bottomIds = [...document.querySelectorAll('.bottom-nav__btn')].map(b => b.dataset.nav);
  main.addEventListener('scroll', () => {
    const y = main.scrollTop + main.clientHeight * 0.35;
    let cur = 'home';
    sections.forEach(s => { if (s.offsetTop <= y) cur = s.dataset.section; });
    if (isMobile() && !bottomIds.includes(cur)) cur = ({heritage:'portfolio',publications:'portfolio'})[cur] || cur;
    setActive(cur);
  }, { passive: true });

  /* ==========================================
     Mobile sidebar
     ========================================== */
  const overlay = document.getElementById('sidebarOverlay');
  const sideM = document.getElementById('sidebarMobile');
  function closeSidebar(){ overlay.classList.remove('open'); sideM.classList.remove('open'); }
  document.getElementById('menuBtn').addEventListener('click', () => { overlay.classList.add('open'); sideM.classList.add('open'); });
  document.getElementById('closeSidebar').addEventListener('click', closeSidebar);
  overlay.addEventListener('click', closeSidebar);

  /* ==========================================
     Theme
     ========================================== */
  document.querySelectorAll('.theme-toggle').forEach(b => b.addEventListener('click', () => {
    const light = root.classList.toggle('light');
    try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (e) {}
  }));

  /* ==========================================
     Reveal + skills
     ========================================== */
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll('.skill__fill').forEach(f => f.style.width = f.dataset.level + '%');
    io.unobserve(e.target);
  }), { root: main, threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* ==========================================
     Lightbox
     ========================================== */
  const G = window.GALLERIES || {};
  const lb = document.getElementById('lightbox'), img = document.getElementById('lbImg');
  const title = document.getElementById('lbTitle'), counter = document.getElementById('lbCounter');
  let gal = null, idx = 0;
  const digits = n => String(n).replace(/\d/g, d => (curLang() === 'fa' ? '۰۱۲۳۴۵۶۷۸۹'[d] : d));
  function show(i){
    const list = G[gal].images; idx = (i + list.length) % list.length;
    img.style.opacity = 0;
    const pre = new Image(); pre.onload = () => { img.src = pre.src; img.style.opacity = 1; }; pre.src = list[idx];
    const lang = curLang();
    title.textContent = (lang === 'en' && G[gal].title_en) ? G[gal].title_en : G[gal].title;
    counter.textContent = lang === 'fa'
      ? `${digits(idx + 1)} ${STR.fa.of} ${digits(list.length)}`
      : `${digits(idx + 1)} ${STR.en.of} ${digits(list.length)}`;
    const single = list.length < 2;
    document.getElementById('lbPrev').style.display = document.getElementById('lbNext').style.display = single ? 'none' : '';
  }
  function open(g, i){ if (!G[g]) return; gal = g; show(i); lb.classList.add('open'); document.getElementById('lbClose').focus(); }
  function close(){ lb.classList.remove('open'); }
  document.querySelectorAll('[data-gallery]').forEach(el => el.addEventListener('click', e => {
    e.stopPropagation(); open(el.dataset.gallery, +el.dataset.index || 0);
  }));
  document.getElementById('lbClose').addEventListener('click', close);
  document.getElementById('lbNext').addEventListener('click', e => { e.stopPropagation(); show(idx + 1); });
  document.getElementById('lbPrev').addEventListener('click', e => { e.stopPropagation(); show(idx - 1); });
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    const step = (e.key === 'ArrowLeft' || e.key === 'ArrowRight') ? 1 : 0;
    if (!step) return;
    // RTL: left = next, right = previous — mirrored in LTR
    const forward = curLang() === 'fa' ? e.key === 'ArrowLeft' : e.key === 'ArrowRight';
    show(forward ? idx + 1 : idx - 1);
  });
  lbRefresh = () => { if (lb.classList.contains('open') && gal) show(idx); };

  let sx = null;
  lb.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => {
    if (sx === null) return; const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) show(dx > 0 ? idx + 1 : idx - 1); sx = null;
  });

  /* ==========================================
     Contact (opens the visitor's mail app; no data is sent elsewhere)
     ========================================== */
  document.getElementById('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target;
    const subject = f.subject.value || STR[curLang()].subject;
    const body = `${f.message.value}\n\n— ${f.name.value}\n${f.contact.value}`;
    window.location.href = `mailto:${window.CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
});
