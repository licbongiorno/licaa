import type { ShapeName } from './thread';

/** Textos provistos por Nathalia: no modificar sin su aprobación. */
export const axes: { shape: ShapeName; title: string; text: string }[] = [
  { shape: 'marea', title: 'El mundo emocional', text: 'Para entrar en contacto con nuestras emociones, a veces es necesario hacer una pausa y abandonar la necesidad de comprenderlo todo inmediatamente. Hay una dimensión inconsciente de nuestra vida psíquica que necesita tiempo y escucha.' },
  { shape: 'cuerpo', title: 'El cuerpo y el síntoma', text: 'El cuerpo también habla. Los malestares y síntomas pueden expresar aspectos de nuestra historia y de nuestras dinámicas inconscientes. En terapia buscamos escuchar ese lenguaje singular.' },
  { shape: 'espiral', title: 'La historia personal', text: 'Nuestra historia nos constituye, pero no determina nuestro destino. Un proceso terapéutico permite reconocer experiencias, identificar repeticiones y construir nuevas maneras de habitar el presente.' },
  { shape: 'lazos', title: 'Los vínculos', text: 'Nuestros vínculos forman parte de nuestra constitución subjetiva. Poder reconocer y analizar las dinámicas vinculares permite comprender conflictos, revisar posiciones y abrir nuevas posibilidades.' },
];

type Tone = 'arena' | 'salvia' | 'terracota' | 'oliva';
export const stages: { shape: ShapeName; tone: Tone; title: string; text: string; href: string; more: string }[] = [
  { shape: 'enredo', tone: 'arena', title: 'Angustia y ansiedad', text: 'Cuando el cuerpo se acelera, el pensamiento no para o aparece una inquietud difícil de nombrar.', href: '/angustia-y-ansiedad/', more: 'Leer sobre angustia y ansiedad' },
  { shape: 'nido', tone: 'terracota', title: 'Maternidad y cambios subjetivos', text: 'Cuando la llegada, la crianza o la pregunta por los hijos mueve el lugar desde el que te pensabas.', href: '/maternidad-y-transformaciones/', more: 'Leer sobre maternidad' },
  { shape: 'quiebre', tone: 'oliva', title: 'Duelos y crisis vitales', text: 'Cuando se pierde a alguien o algo se interrumpe, y lo que antes ordenaba la vida deja de alcanzar.', href: '/enfoque/', more: 'Conocer el enfoque' },
  { shape: 'distancia', tone: 'salvia', title: 'Crisis de pareja y separaciones', text: 'Cuando hay que decidir, elaborar un final o volver a preguntarse qué los une.', href: '/pareja-y-separaciones/', more: 'Leer sobre pareja y separaciones' },
  { shape: 'cadena', tone: 'arena', title: 'Vínculos y relaciones', text: 'Cuando un mismo conflicto vuelve con distintas personas, o un lazo duele más de lo que sostiene.', href: '/pareja-y-separaciones/#vinculos', more: 'Leer sobre vínculos' },
  { shape: 'horizonte', tone: 'salvia', title: 'Nuevos proyectos vitales', text: 'Cuando aparece el deseo de otra cosa y todavía no tiene forma, ni permiso, ni palabras.', href: '/maternidad-y-transformaciones/#proyectos', more: 'Leer sobre proyectos personales' },
];

export const homeFaq = [
  { q: '¿Dónde atiende la Lic. Nathalia Andrada?', a: 'Atiendo de forma presencial en Alta Gracia, Córdoba, en dos consultorios: Las Rosas 970 y Psique Salud Mental Integral, en Boulevard Arturo Illia 476. También atiendo online.' },
  { q: '¿Puedo hacer terapia online desde otra provincia o país?', a: 'Sí. Acompaño online a personas de distintas provincias argentinas y de países hispanohablantes, según disponibilidad y viabilidad profesional. Lo conversamos en el primer contacto.' },
  { q: '¿Qué formación y enfoque tiene?', a: 'Soy Licenciada en Psicología por la Universidad Nacional de Córdoba y trabajo hace 11 años. Mi perspectiva es psicoanalítica e integra aportes del enfoque sistémico.' },
  { q: '¿A quiénes acompaña?', a: 'Atiendo a niños, adolescentes, personas adultas, parejas y familias. Tengo un recorrido particular en el acompañamiento a mujeres de entre 30 y 45 años. Muchas consultas se vinculan con angustia, ansiedad, duelos, maternidad, crisis de pareja, separaciones y conflictos vinculares.' },
  { q: '¿Necesito tener claro qué me pasa para consultar?', a: 'No. Se puede llegar con una pregunta, con un malestar sin nombre o con la sensación de que algo se repite. Poner eso en palabras es parte del trabajo.' },
  { q: '¿Cómo pido una primera consulta?', a: 'Escribime por WhatsApp al +54 9 351 528 2334. Con saber si preferís atención presencial u online alcanza para empezar. No hace falta que cuentes el motivo por mensaje.' },
];

export const careFaq = [
  { q: '¿Atiende a niños y adolescentes?', a: 'Sí, además de personas adultas, parejas y familias. Para un niño, una niña o un adolescente, puede escribirme la persona adulta a cargo.' },
  { q: '¿Cuánto cuesta la consulta? ¿Trabaja con obras sociales?', a: 'La atención es particular. Los honorarios se informan por WhatsApp al consultar por un turno.' },
  { q: '¿Qué días y horarios hay disponibles?', a: 'Atiendo de lunes a viernes, de 9 a 20 h. Escribime contándome qué momentos te sirven y te digo qué turnos hay.' },
  { q: '¿Qué necesito para una sesión online?', a: 'Una conexión estable y un lugar donde puedas hablar con privacidad y sin interrupciones. El medio por el que nos conectamos lo acordamos antes del primer encuentro.' },
  { q: '¿Cuánto dura un proceso terapéutico?', a: 'No hay un plazo fijado de antemano. Depende de cada persona, de lo que la trae y de lo que va apareciendo en el recorrido.' },
];
