const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') === 'false'));
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});

const whatsapp = document.querySelector('#whatsapp');
const phone = whatsapp?.dataset.number.trim() ?? '';
if (/^[1-9][0-9]{7,14}$/.test(phone)) {
  const message = 'Hola, quisiera consultar sobre sus servicios de impresión.';
  whatsapp.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
  whatsapp.removeAttribute('aria-disabled');
}

// Agrupa Servicios y Clientes en páginas de tres elementos.
document.querySelectorAll('.scroll-rail').forEach(rail => {
  const cards = Array.from(rail.children);
  if (!cards.length) return;

  const section = rail.closest('section');
  section.querySelector('.rail-controls')?.remove();

  const pages = [];
  for (let i = 0; i < cards.length; i += 3) {
    const page = document.createElement('div');
    page.className = 'rail-page';
    page.append(...cards.slice(i, i + 3));
    rail.append(page);
    pages.push(page);
  }

  const dots = document.createElement('div');
  dots.className = 'rail-dots';
  dots.setAttribute('role', 'group');
  dots.setAttribute('aria-label', `Páginas de ${section.id}`);
  rail.after(dots);

  const buttons = pages.map((page, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Ver grupo ${i + 1} de ${pages.length}`);
    button.setAttribute('aria-controls', rail.id);
    button.addEventListener('click', () => {
      rail.scrollTo({ left: page.offsetLeft - pages[0].offsetLeft });
    });
    dots.append(button);
    return button;
  });

  function updateDots() {
    const first = pages[0].offsetLeft;
    let current = 0;

    pages.forEach((page, i) => {
      const distance = Math.abs(page.offsetLeft - first - rail.scrollLeft);
      const closest = Math.abs(pages[current].offsetLeft - first - rail.scrollLeft);
      if (distance < closest) current = i;
    });

    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === current));
    });
  }

  if (pages.length > 1) {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let timer;

    function schedule() {
      clearTimeout(timer);
      if (reduced.matches || !visible || document.hidden) return;
      timer = setTimeout(() => {
        const reading = rail.matches(':hover, :focus-within') || document.querySelector('dialog[open]');
        if (!reading) {
          const active = buttons.findIndex(dot => dot.getAttribute('aria-pressed') === 'true');
          const next = pages[(active + 1) % pages.length];
          rail.scrollTo({ left: next.offsetLeft - pages[0].offsetLeft });
        }
        schedule();
      }, 6000);
    }

    rail.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', schedule);
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      schedule();
    }).observe(rail);
    schedule();
  }

  rail.addEventListener('scroll', updateDots, { passive: true });
  new ResizeObserver(updateDots).observe(rail);
  updateDots();
});

// Lleva el icono de WhatsApp existente a la esquina de la página.
const floatingWhatsapp = document.getElementById('whatsapp');
if (floatingWhatsapp) {
  floatingWhatsapp.classList.add('whatsapp-float');
  floatingWhatsapp.setAttribute('aria-label', 'WhatsApp');
  document.body.append(floatingWhatsapp);
}

document.querySelectorAll('[data-dialog]').forEach(button => {
  const dialog = document.getElementById(button.dataset.dialog);
  button.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
});

// Anima cada elemento una vez cuando entra en la zona visible.
if ('IntersectionObserver' in window) {
  const movement = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      if (movement.matches) entry.target.classList.add('entrada-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1 });

  document.querySelectorAll(
    '.rail-heading, .service-card, .client, .machine, .steps li, .iso-list li, .flow-steps li, .about-profile > div'
  ).forEach(element => observer.observe(element));
}

// Mostrar el apartado cuando el navegador pueda leer el archivo de video.
document.querySelectorAll('.video-section video').forEach(video => {
  const section = video.closest('.video-section');
  section.hidden = video.readyState < 1;
  video.addEventListener('loadedmetadata', () => { section.hidden = false; });
  video.addEventListener('error', () => { section.hidden = true; });
});
