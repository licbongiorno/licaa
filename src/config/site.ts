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

  /** Nombre completo tal como figura en la matrícula. */
  legalName: 'Nathalia Emilse Andrada',

  /** Obligatoria en toda promoción: Código de Ética del Colegio de Psicólogxs de Córdoba, art. 4.14. */
  license: 'Matrícula 9873' as string | null,

  /** Datos confirmados por Nathalia en diciembre de 2026. */
  people: 'Niños, adolescentes, adultos, parejas y familias',
  hours: { label: 'Lunes a viernes, de 9 a 20 h', opens: '09:00', closes: '20:00' },
  /** Pasar a false cuando no haya turnos para pacientes nuevos. */
  newPatients: true as boolean,

  /** PENDIENTE. URL completa del perfil de Instagram. */
  instagram: null as string | null,

  phone: { display: '+54 9 351 528 2334', e164: '+5493515282334', wa: '5493515282334' },
  city: 'Alta Gracia',
  region: 'Córdoba',
  offices: [
    { id: 'las-rosas', name: 'Consultorio Las Rosas', street: 'Las Rosas 970' },
    { id: 'psique', name: 'Psique Salud Mental Integral', street: 'Boulevard Arturo Illia 476' },
  ],
} as const;

const DEFAULT_MESSAGE =
  'Hola Nathalia, estuve viendo tu página y quisiera consultar por los espacios de atención psicológica. ¿Podrías contarme sobre la disponibilidad de turnos y modalidades?';

/**
 * Mensaje según la página desde la que se escribe. Menciona qué se estaba leyendo, nunca un
 * motivo de consulta: por eso la página de angustia y ansiedad no nombra su tema.
 * La persona lo ve y puede cambiarlo antes de enviarlo.
 */
const PAGE_MESSAGES: Record<string, string> = {
  '/sobre-mi/': 'Hola Nathalia, estuve leyendo sobre vos en tu página y quisiera consultar por los espacios de atención psicológica. ¿Podrías contarme sobre la disponibilidad de turnos y modalidades?',
  '/enfoque/': 'Hola Nathalia, estuve leyendo en tu página sobre tu manera de trabajar y quisiera consultar por un espacio de terapia. ¿Podrías contarme sobre la disponibilidad de turnos y modalidades?',
  '/maternidad-y-transformaciones/': 'Hola Nathalia, estuve leyendo tu página sobre maternidad y transformaciones y quisiera consultar por un espacio de atención. ¿Podrías contarme sobre la disponibilidad de turnos y modalidades?',
  '/pareja-y-separaciones/': 'Hola Nathalia, estuve leyendo tu página sobre pareja y vínculos y quisiera consultar por un espacio de atención. ¿Podrías contarme sobre la disponibilidad de turnos y modalidades, individual o en pareja?',
  '/angustia-y-ansiedad/': 'Hola Nathalia, estuve leyendo tu página y quisiera consultar por un espacio de atención individual. ¿Podrías contarme sobre la disponibilidad de turnos y modalidades?',
  '/atencion/': 'Hola Nathalia, estuve viendo en tu página las modalidades de atención y quisiera consultar por la disponibilidad de turnos. ¿Podrías contarme qué opciones hay, presenciales u online?',
};

export const pageMessage = (path: string) => PAGE_MESSAGES[path] ?? DEFAULT_MESSAGE;

export const waLink = (message: string) =>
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
