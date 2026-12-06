/* Склейка — скрипты сайта */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;

  /* --- Бургер-меню --- */
  const burger = document.querySelector('.burger');
  const menu = document.getElementById('menu');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));

  /* --- Плавная прокрутка (запасной вариант к CSS scroll-behavior) --- */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + scrollY - 72;
      scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
      history.replaceState(null, '', a.getAttribute('href'));
      setMenu(false); // закрываем меню после клика
    });
  });

  /* --- Playhead таймлайна: двигается вместе со скроллом --- */
  const playhead = document.getElementById('playhead');
  const timecode = document.getElementById('timecode');
  const TOTAL = 90; // «длина ролика» в секундах для таймкода
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(scrollY / max, 1) : 0;
    playhead.style.left = `calc(${p * 100}% - ${p * 2}px)`;
    const s = Math.round(p * TOTAL);
    timecode.textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --- Появление секций --- */
  const revealIO = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); revealIO.unobserve(en.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealIO.observe(el));

  /* --- Видео-галерея: играет не больше одного ролика --- */
  const videos = [...document.querySelectorAll('.work:not(.big) video')];
  const bigVideo = document.querySelector('.work.big video');
  const stopAll = except => videos.forEach(v => {
    if (v !== except) { v.pause(); v.closest('.work').classList.remove('playing'); }
  });
  const play = v => {
    if (reduce) return;                 // при reduced-motion остаётся только постер
    stopAll(v);
    if (bigVideo) bigVideo.pause();
    v.play().catch(() => {});
    v.closest('.work').classList.add('playing');
  };
  const stop = v => { v.pause(); v.closest('.work').classList.remove('playing'); };

  // Большое видео: при запуске останавливаем остальные
  if (bigVideo) bigVideo.addEventListener('play', () => stopAll(null));

  if (canHover) {
    videos.forEach(v => {             // десктоп: по наведению
      const card = v.closest('.work');
      card.addEventListener('mouseenter', () => play(v));
      card.addEventListener('mouseleave', () => stop(v));
    });
  } else {
    const io = new IntersectionObserver(es => es.forEach(en => {
      en.isIntersecting ? play(en.target) : stop(en.target);   // телефон: в зоне видимости
    }), { threshold: 0.7 });
    videos.forEach(v => io.observe(v));
  }

  /* --- Если файл картинки не добавлен, скрываем «битую» иконку --- */
  document.querySelectorAll('img').forEach(img => {
    img.addEventListener('error', () => img.classList.add('is-missing'));
  });

  /* --- Форма: валидация и «отправка» --- */
  const form = document.getElementById('form');
  const rules = {
    name:  { el: form.name,    err: 'err-name',  check: v => v.trim().length >= 2, text: 'Введите имя (минимум 2 символа).' },
    email: { el: form.email,   err: 'err-email', check: v => v.includes('@') && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
             text: 'Email должен содержать @ и домен, например name@mail.ru.' },
    msg:   { el: form.message, err: 'err-msg',   check: v => v.trim().length >= 10, text: 'Напишите хотя бы 10 символов.' }
  };
  const validate = r => {
    const ok = r.check(r.el.value);
    r.el.classList.toggle('invalid', !ok);
    r.el.setAttribute('aria-invalid', !ok);
    document.getElementById(r.err).textContent = ok ? '' : r.text;
    return ok;
  };
  Object.values(rules).forEach(r => r.el.addEventListener('blur', () => validate(r)));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = Object.values(rules).map(validate).every(Boolean);
    const status = document.getElementById('ok');
    if (!ok) { status.textContent = ''; return; }
    // Реальная отправка: fetch('https://formspree.io/f/ВАШ_ID', {method:'POST', body:new FormData(form)})
    status.textContent = 'Спасибо! Я отвечу в течение суток.';
    form.reset();
  });
})();
