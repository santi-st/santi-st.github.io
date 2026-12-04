// Interacciones mínimas, sin dependencias. Todo es mejora progresiva:
// sin JS la página se ve completa (terminal incluida) y se navega igual.
(function () {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Textos de la UI según el idioma de la página (<html lang>).
  const UI = {
    en: { open: 'Open menu', close: 'Close menu', copy: 'copy', copied: 'copied ✓', failed: 'failed' },
    es: { open: 'Abrir menú', close: 'Cerrar menú', copy: 'copiar', copied: 'copiado ✓', failed: 'no se pudo' },
  };
  const t = UI[root.lang] || UI.en;

  // ---- Año del footer ----
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // ---- Tema claro/oscuro (se recuerda por visitante) ----
  const themeBtn = document.querySelector('.theme-toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) { /* modo privado: no pasa nada */ }
    });
  }

  // ---- Menú mobile ----
  const navToggle = document.querySelector('.nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  if (navToggle && navMenu) {
    const setOpen = (open) => {
      navToggle.setAttribute('aria-expanded', String(open));
      navToggle.setAttribute('aria-label', open ? t.close : t.open);
      navMenu.classList.toggle('open', open);
    };
    navToggle.addEventListener('click', () => setOpen(navMenu.classList.contains('open') === false));
    navMenu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }

  // ---- Link activo según la sección visible ----
  const links = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sections = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => spy.observe(s));

    // ---- Aparición suave de secciones ----
    if (!reduceMotion) {
      const revealables = document.querySelectorAll('.section');
      const revealer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { entry.target.classList.add('visible'); revealer.unobserve(entry.target); }
        });
      }, { threshold: 0.08 });
      revealables.forEach((el) => { el.classList.add('reveal'); revealer.observe(el); });
    }
  }

  // ---- Copiar email ----
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const target = document.querySelector(btn.dataset.copy);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent.trim());
        btn.textContent = t.copied;
      } catch (e) {
        btn.textContent = t.failed;
      }
      setTimeout(() => { btn.textContent = t.copy; }, 1800);
    });
  });

  // ---- Terminal que se "tipea" ----
  // Recorre el HTML ya renderizado y lo vuelve a escribir carácter por carácter,
  // respetando los <span> de colores. Si el usuario prefiere menos movimiento, no hace nada.
  const code = document.getElementById('terminal-code');
  if (code && !reduceMotion) {
    const source = code.cloneNode(true);
    code.textContent = '';
    const queue = [];
    (function flatten(node, parent) {
      node.childNodes.forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          for (const ch of child.textContent) queue.push({ parent, ch });
        } else {
          const clone = child.cloneNode(false);
          queue.push({ parent, el: clone });
          flatten(child, clone);
        }
      });
    })(source, code);

    let i = 0;
    const step = () => {
      if (i >= queue.length) return;
      const item = queue[i++];
      if (item.el) { item.parent.appendChild(item.el); step(); return; }
      const last = item.parent.lastChild;
      if (last && last.nodeType === Node.TEXT_NODE) last.textContent += item.ch;
      else item.parent.appendChild(document.createTextNode(item.ch));
      // Pausa más larga en los saltos de línea, más corta dentro de la salida.
      setTimeout(step, item.ch === '\n' ? 140 : 14);
    };
    setTimeout(step, 400);
  }
})();
