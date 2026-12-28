# Sitio web de la Lic. Nathalia Andrada

Sitio estático hecho con [Astro](https://astro.build) y TypeScript. Sin base de datos, sin cookies, sin analítica.

## Antes de publicar

| Pendiente | Dónde | Por qué |
| --- | --- | --- |
| **Matrícula profesional** | `license` en `src/config/site.ts` | Obligatoria. El [Código de Ética del Colegio de Psicólogxs de Córdoba](https://bvs-psi.mdp.edu.ar/wp-content/uploads/2024/07/cba_psico.pdf), art. 4.14, exige nombre y matrícula en toda promoción. |
| **Dominio** | variable `PUBLIC_SITE_URL` | Canonical, sitemap, Open Graph y JSON-LD. |
| **Aprobación de textos** | `src/pages/`, `src/lib/content.ts` | Las páginas interiores, las tarjetas y las preguntas frecuentes amplían el material original y hablan en nombre de Nathalia. |
| Fotografía | guardar como `src/assets/nathalia.jpg` | Vertical 4:5, mínimo 1120 × 1400 px. El build genera AVIF y WebP. Sin foto se ve una composición abstracta. |
| Instagram | `instagram` en `src/config/site.ts` | Mientras sea `null` no se muestra. |
| Nombre del consultorio | `offices` en `src/config/site.ts` | "Consultorio Las Rosas" es una etiqueta descriptiva para Las Rosas 970. |
| Líneas de ayuda | `Footer.astro`, `pareja-y-separaciones.astro` | Llamar y confirmar que 0800-999-0091 y 144 siguen vigentes. |
| Revisión legal | `src/pages/privacidad.astro` | Conviene que la lea un profesional del derecho, incluida la eventual inscripción de bases de datos ante la AAIP. |

## Instalación

Requiere Node 22.23.4 o superior.

```bash
npm install
```

```bash
npm run dev
```

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Desarrollo en `http://localhost:4321` |
| `npm run build` | Revisa TypeScript y genera `dist/` |
| `npm run preview` | Sirve `dist/` localmente |
| `npm run verify` | Revisa títulos, encabezados, JSON-LD, enlaces, anclas y WhatsApp, y avisa qué datos faltan |

## Variables de entorno

`PUBLIC_SITE_URL`: dominio definitivo con `https://` y sin barra final. Si falta, en Vercel se usa el dominio de producción del proyecto.

## Despliegue en Vercel

1. En Vercel, *Add New → Project* e importar este repositorio. Detecta Astro; no hay que cambiar nada.
2. En *Settings → Environment Variables* agregar `PUBLIC_SITE_URL` para Production.
3. Desplegar. Las vistas previas salen con `noindex` automáticamente.

### Dominio

1. En *Settings → Domains* agregar el dominio con y sin `www`, y elegir uno como principal.
2. Cargar los registros DNS que indica Vercel. Para un `.com.ar`, delegar en NIC Argentina a los servidores de nombres del proveedor de DNS.
3. Actualizar `PUBLIC_SITE_URL` y volver a desplegar. El certificado HTTPS es automático.

`vercel.json` envía HSTS con `includeSubDomains`: todos los subdominios deberán usar HTTPS.

## Estructura

```
src/config/site.ts     Datos profesionales, WhatsApp, navegación
src/lib/thread.ts      El hilo: formas, transformación y cruces
src/lib/content.ts     Ejes, tarjetas y preguntas frecuentes
src/lib/schema.ts      JSON-LD
src/scripts/hero.ts    Animación inicial «Lo que nos habita»
src/scripts/axes.ts    Hilo que cambia de forma en los cuatro ejes
src/scripts/site.ts    Menú, mapas, formulario, botón flotante
src/styles/            base, componentes, portada, animación inicial
```

### La animación inicial

Dura 3,4 segundos (las palabras ya están completas a los 2), se ve una vez por pestaña y se acelera si la persona toca, escribe o hace scroll. Con `prefers-reduced-motion` se muestra directamente la composición final. Para volver a verla: abrir una pestaña nueva.

## Mensajes de WhatsApp

Cada página sugiere un mensaje distinto, así Nathalia sabe desde dónde le escriben sin usar rastreadores. Se editan en `PAGE_MESSAGES`, en `src/config/site.ts`. No incluir motivos de consulta ni datos de salud.

## Decisiones

- **Sin GSAP ni Tailwind.** Transformar una línea en otra son pocas líneas de código propio, y el diseño es a medida.
- **El formulario no tiene servidor.** Arma el mensaje y abre WhatsApp: no hay datos que proteger ni spam que filtrar.
- **Mapas a pedido.** Google recibe datos solo si la persona elige ver el mapa.
- **CSP con hashes** generada por Astro. No usar atributos `style=""` en el HTML: el navegador los bloquea.
- **Cita de Lacan.** La formulación «¿Ha usted actuado en conformidad con el deseo que lo habita?» (Seminario 7, Paidós, p. 373) se cotejó con [un trabajo académico que la cita](https://www.aacademica.org/000-044/796.pdf). Conviene confirmarla con el libro.
- **`npm audit`** puede señalar `svgo` y sus dependencias. Se usan solo al compilar y no llegan al sitio publicado.

## Checklist SEO

- [ ] Matrícula, dominio y textos aprobados
- [ ] Propiedad verificada en Google Search Console y Bing Webmaster Tools
- [ ] Enviar `/sitemap-index.xml`
- [ ] Probar la portada en la [prueba de resultados enriquecidos](https://search.google.com/test/rich-results)
- [ ] Perfil de Empresa en Google con nombre, teléfono y direcciones **idénticos** a los del sitio
- [ ] Enlazar el sitio desde Instagram y directorios profesionales
- [ ] Comprobar la vista previa del enlace en WhatsApp

## Checklist de mantenimiento

- Mensual: probar el botón de WhatsApp y los dos enlaces de ubicación.
- Trimestral: `npm outdated`, `npm audit`, actualizar, `npm run build && npm run verify`.
- Semestral: revisar consultas en Search Console, líneas de ayuda y Lighthouse.
- Anual: actualizar los años de experiencia. Aparecen escritos en varios archivos: buscar `11 años`.
