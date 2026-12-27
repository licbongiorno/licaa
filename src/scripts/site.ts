/** Comportamientos comunes. Todo lo esencial funciona también sin JavaScript. */
const $$ = <T extends Element>(q: string, root: ParentNode = document) => [...root.querySelectorAll<T>(q)];
document.documentElement.classList.add('js');

// Encabezado transparente solo al inicio, para que el hilo pase por detrás.
const onScroll = () => document.documentElement.classList.toggle('at-top', scrollY < 8);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Menú móvil: <dialog> nativo, con foco contenido y cierre por Escape.
const menu = document.querySelector<HTMLDialogElement>('#menu');
if (menu) {
  document.querySelector('[data-menu-open]')?.addEventListener('click', () => menu.showModal());
  menu.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a, [data-menu-close]') || e.target === menu) menu.close();
  });
}

// Los hilos se dibujan una sola vez, al entrar en pantalla.
const drawings = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add('is-drawn');
    drawings.unobserve(e.target);
  }
}, { threshold: 0.25 });
$$('[data-draw]').forEach((el) => drawings.observe(el));

// El botón flotante se oculta cuando ya hay un llamado a WhatsApp a la vista.
const float = document.querySelector('[data-wa-float]');
if (float) {
  const visible = new Set<Element>();
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
    float.classList.toggle('is-hidden', visible.size > 0);
  }, { rootMargin: '-15% 0px -15% 0px' });
  $$('[data-wa-hide]').forEach((el) => io.observe(el));
}

// Mapas: Google se carga únicamente por pedido explícito.
$$<HTMLButtonElement>('[data-map]').forEach((button) => {
  button.hidden = false;
  button.addEventListener('click', () => {
    const slot = button.closest('li')?.querySelector<HTMLElement>('.map-slot');
    if (!slot) return;
    const frame = document.createElement('iframe');
    frame.src = button.dataset['map']!;
    frame.title = button.dataset['mapTitle']!;
    frame.referrerPolicy = 'no-referrer';
    slot.replaceChildren(frame);
    slot.hidden = false;
    button.remove();
  });
});

// Formulario: arma el mensaje en el navegador y abre WhatsApp. No envía ni guarda nada.
const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
if (form) {
  const text = form.elements.namedItem('text') as HTMLInputElement;
  const preview = form.querySelector<HTMLElement>('[data-preview]')!;
  const radio = (field: string) => form.querySelector<HTMLInputElement>(`[data-field="${field}"]:checked`)?.value ?? '';
  const compose = () => {
    const name = form.querySelector<HTMLInputElement>('[data-field="nombre"]')!.value.replace(/[^\p{L}\p{M} .'’-]/gu, '').trim();
    text.value = `Hola Nathalia${name ? `, soy ${name}` : ''}. Estuve viendo tu página y quisiera consultar por un espacio de atención psicológica ${radio('para')}, en modalidad ${radio('modalidad')}. ¿Podrías contarme sobre la disponibilidad de turnos?`;
    preview.textContent = text.value;
    preview.hidden = false;
  };
  form.addEventListener('input', compose);
  compose();
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    compose();
    window.open(`${form.action}?text=${encodeURIComponent(text.value)}`, '_blank', 'noopener,noreferrer');
  });
}
