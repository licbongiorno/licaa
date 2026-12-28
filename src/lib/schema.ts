import { site } from '~/config/site';

/** Grafo JSON-LD. Solo contiene datos provistos; no hay precios ni valoraciones. */
export type PageKind = 'WebPage' | 'ProfilePage' | 'ContactPage';
export interface PageMeta { title: string; description: string; path: string; crumb?: string; kind?: PageKind }

export const absolute = (path: string) => new URL(path, import.meta.env.SITE).href;
const id = (hash: string) => `${absolute('/')}#${hash}`;

const place = (o: (typeof site.offices)[number]) => ({
  '@type': 'Place',
  '@id': id(o.id),
  name: o.name,
  address: {
    '@type': 'PostalAddress',
    streetAddress: o.street,
    addressLocality: site.city,
    addressRegion: site.region,
    addressCountry: 'AR',
  },
});

const person = () => ({
  '@type': 'Person',
  '@id': id('nathalia'),
  name: site.fullName,
  alternateName: site.legalName,
  honorificPrefix: 'Lic.',
  jobTitle: 'Licenciada en Psicología',
  description: `Psicóloga en ${site.city}, ${site.region}, con 11 años de experiencia. Trabaja desde el psicoanálisis e integra aportes del enfoque sistémico. Atiende niños, adolescentes, adultos, parejas y familias, de forma presencial y online.`,
  url: absolute('/sobre-mi/'),
  telephone: site.phone.e164,
  alumniOf: { '@type': 'CollegeOrUniversity', name: site.university },
  hasCredential: {
    '@type': 'EducationalOccupationalCredential',
    credentialCategory: 'degree',
    name: 'Licenciatura en Psicología',
    recognizedBy: { '@type': 'CollegeOrUniversity', name: site.university },
  },
  ...(site.license && { identifier: { '@type': 'PropertyValue', name: 'Matrícula profesional', value: site.license } }),
  ...(site.instagram && { sameAs: [site.instagram] }),
  knowsLanguage: 'es',
  knowsAbout: ['Psicoanálisis', 'Enfoque sistémico', 'Maternidad y transformaciones subjetivas', 'Crisis de pareja', 'Separaciones', 'Vínculos', 'Angustia y ansiedad', 'Duelos', 'Crisis vitales'],
  workLocation: site.offices.map((o) => ({ '@id': id(o.id) })),
});

const practice = () => ({
  '@type': 'ProfessionalService',
  '@id': id('consultorio'),
  name: `${site.name}, psicóloga`,
  url: absolute('/'),
  image: absolute('/og.png'),
  telephone: site.phone.e164,
  founder: { '@id': id('nathalia') },
  address: place(site.offices[0]).address,
  location: site.offices.map(place),
  areaServed: [{ '@type': 'City', name: `${site.city}, ${site.region}` }, { '@type': 'Country', name: 'Argentina' }],
  availableLanguage: 'es',
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: site.hours.opens,
    closes: site.hours.closes,
  },
  makesOffer: [
    ['Psicoterapia individual para niños, adolescentes y adultos', '/enfoque/'],
    ['Orientación y acompañamiento a parejas', '/pareja-y-separaciones/'],
    ['Atención a familias', '/atencion/'],
    ['Atención psicológica online', '/atencion/'],
  ].map(([name, path]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, url: absolute(path!), provider: { '@id': id('nathalia') } } })),
});

export const pageGraph = ({ title, description, path, crumb, kind = 'WebPage' }: PageMeta, faq: readonly { q: string; a: string }[] = []) => {
  const url = absolute(path);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': id('sitio'), url: absolute('/'), name: site.name, inLanguage: 'es-AR', publisher: { '@id': id('nathalia') } },
      {
        '@type': kind, '@id': `${url}#pagina`, url, name: title, description, inLanguage: 'es-AR',
        isPartOf: { '@id': id('sitio') },
        about: { '@id': id('nathalia') },
        ...(kind === 'ProfilePage' && { mainEntity: { '@id': id('nathalia') } }),
        ...(crumb && { breadcrumb: { '@id': `${url}#ruta` } }),
      },
      person(),
      practice(),
      ...(crumb ? [{
        '@type': 'BreadcrumbList', '@id': `${url}#ruta`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Inicio', item: absolute('/') },
          { '@type': 'ListItem', position: 2, name: crumb, item: url },
        ],
      }] : []),
      ...(faq.length ? [{
        '@type': 'FAQPage', '@id': `${url}#preguntas`,
        mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
      }] : []),
    ],
  };
};
