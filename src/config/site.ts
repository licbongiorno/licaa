/**
 * Única fuente de verdad de los datos profesionales.
 * Los campos en `null` son datos pendientes: el sitio los omite hasta que se completen.
 */
export const site = {
  name: 'Lic. Nathalia Andrada',
  fullName: 'Nathalia Andrada',
  role: 'Psicóloga',
  tagline: 'Psicoanálisis y enfoque sistémico',
  university: 'Universidad Nacional de Córdoba',

  /**
   * PENDIENTE. Obligatoria para publicar: el Código de Ética del Colegio de Psicólogxs
   * de la Provincia de Córdoba (art. 4.14) exige nombre y matrícula en toda promoción.
   * Escribir tal como figura en la credencial, por ejemplo 'M.P. ____'.
   */
  license: null as string | null,

  /** PENDIENTE. URL completa del perfil de Instagram. */
  instagram: null as string | null,

  phone: { display: '+54 9 351 528 2334', e164: '+5493515282334', wa: '5493515282334' },
  city: 'Alta Gracia',
  region: 'Córdoba',
  offices: [
    { id: 'las-rosas', name: 'Consultorio Las Rosas', street: 'Las Rosas 970' },
    { id: 'psique', name: 'Psique Salud Mental Integral', street: 'Arturo Illia 476' },
  ],
} as const;

const DEFAULT_MESSAGE =
  'Hola Nathalia, estuve viendo tu página y quisiera consultar por los espacios de atención psicológica. ¿Podrías contarme sobre la disponibilidad de turnos y modalidades?';

export const waLink = (message: string = DEFAULT_MESSAGE) =>
  `https://wa.me/${site.phone.wa}?text=${encodeURIComponent(message)}`;

const mapQuery = (street: string) => encodeURIComponent(`${street}, ${site.city}, ${site.region}, Argentina`);
export const mapLink = (street: string) => `https://www.google.com/maps/search/?api=1&query=${mapQuery(street)}`;
export const mapEmbed = (street: string) => `https://www.google.com/maps?q=${mapQuery(street)}&output=embed`;

export const nav = [
  { href: '/sobre-mi/', label: 'Sobre mí' },
  { href: '/enfoque/', label: 'Mi mirada' },
  { href: '/maternidad-y-transformaciones/', label: 'Maternidad' },
  { href: '/pareja-y-separaciones/', label: 'Pareja' },
  { href: '/angustia-y-ansiedad/', label: 'Ansiedad' },
  { href: '/atencion/', label: 'Atención' },
] as const;
