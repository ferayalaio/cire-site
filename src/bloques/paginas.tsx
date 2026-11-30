/*
 * Páginas armadas con bloques y su contenido por defecto (lo que se ve si el
 * cliente nunca la editó). Para pasar otra página al editor:
 * 1. describirla acá: encabezado (si usa PageShell) y bloques en orden, con
 *    los textos que tiene hoy;
 * 2. en su componente de página, dejar solo useDocumentMeta y
 *    <RenderPagina ruta="…" />.
 *
 * Los `props` de cada bloque se suman a los valores por defecto del bloque
 * (src/bloques/registro.ts).
 */
import type { ReactNode } from 'react'
import { FOTO_CORPORAL } from '../components/CatalogoSesiones'
import { VideoAccent } from '../components/VideoAccent'
import { FAQ_CORPORAL, FAQ_LASER } from '../data/faq'
import { CLAIMS, MARCA } from '../data/marca'
import { FULL_BODY, MSI } from '../data/precios'
import {
  CERA_VIDEO_PRINCIPAL,
  CERA_VIDEO_PRINCIPAL_POSTER,
  CERA_VIDEO_REFERENCIA_1,
  CERA_VIDEO_REFERENCIA_1_POSTER,
  CERA_VIDEO_REFERENCIA_2,
  CERA_VIDEO_REFERENCIA_2_POSTER,
  HIFU_VIDEO_REFERENCIA_2,
  HIFU_VIDEO_REFERENCIA_2_POSTER,
  HIFU_VIDEO_REFERENCIA_3,
  HIFU_VIDEO_REFERENCIA_3_POSTER,
  LASER_VIDEO_PRINCIPAL,
  LASER_VIDEO_PRINCIPAL_POSTER,
} from '../lib/constants'
import { paginasNuevasPublicadas } from '../content/editable'
import { BLOQUES, type TipoBloque } from './registro'
import type { DatosPagina } from './tipos'

export interface Encabezado {
  titulo: string
  intro: string
  compacto?: boolean
  migas?: { label: string; to: string }[]
  /** Foto o video a la derecha del título (solo escritorio). No se edita. */
  media?: () => ReactNode
  /** La página trae su propia portada como bloque (HIFU): sin encabezado de PageShell. */
  propio?: boolean
}

const MIGAS_LASER = [
  { label: 'Inicio', to: '/' },
  { label: 'Láser', to: '/laser' },
]
const MIGAS_OTROS = [
  { label: 'Inicio', to: '/' },
  { label: 'Otros servicios', to: '/otros-servicios' },
]

/* Del Full Body: "Piernas completas, brazos completos, axilas, espalda completa y zona íntima". */
function listaZonas(zonas: string[]): string {
  const texto = zonas
    .map((zona) => zona.toLowerCase())
    .join(', ')
    .replace(/, ([^,]*)$/, ' y $1')
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

const preguntasCorporal = (preguntas: string[]) => FAQ_CORPORAL.filter((item) => preguntas.includes(item.pregunta))

/* Video de cuerpo completo: el mismo clip del hero, ya con la corrección de color del sitio. */
const VIDEO_FULL_BODY = '/videos/home-hero.mp4'
const POSTER_FULL_BODY = '/videos/posters/home-hero.jpg'

/* Preguntas de HIFU: también salen como FAQPage en el JSON-LD de /hifu. */
const PREGUNTAS_HIFU = [
  {
    pregunta: '¿El HIFU duele?',
    respuesta:
      'Puede sentirse calor localizado, pequeños piquetes, presión u hormigueo durante la sesión. La sensación depende de tu sensibilidad y de la zona que trabajemos. Es un procedimiento no quirúrgico y no requiere incisiones.',
  },
  {
    pregunta: '¿Cuándo se ven los resultados?',
    respuesta:
      'Algunas personas perciben cambios iniciales después de la sesión y durante los siguientes 21 días. Como el HIFU estimula la remodelación natural del colágeno, el resultado sigue desarrollándose de forma progresiva en las semanas y meses posteriores.',
  },
  {
    pregunta: '¿Cuánto duran los resultados?',
    respuesta:
      'Como referencia, alrededor de 6 meses, y en algunos casos de prevención hasta 12 meses. Depende de tu edad, la condición de tu piel, tus hábitos y los cuidados posteriores.',
  },
  {
    pregunta: '¿Cuántas sesiones necesito?',
    respuesta:
      'Nuestro protocolo contempla como referencia un máximo de 2 sesiones al año, y no todas las personas necesitan las dos. La cantidad se define en tu valoración, según tu piel y lo que quieres trabajar.',
  },
  {
    pregunta: '¿Se puede hacer en rostro y cuerpo?',
    respuesta:
      'Sí. CIRE LIFT HIFU 4D se aplica en rostro y cuello, y en zonas corporales como abdomen, espalda baja, brazos, muslos y glúteos. La zona y la profundidad de trabajo se determinan en la valoración.',
  },
  {
    pregunta: '¿Hay tiempo de recuperación?',
    respuesta:
      'Por lo general puedes retomar tus actividades el mismo día. Después de la sesión puede haber enrojecimiento, sensibilidad, inflamación ligera u hormigueo temporal.',
  },
  {
    pregunta: '¿Quién necesita una valoración especial?',
    respuesta:
      'Si estás embarazada, tienes marcapasos o implantes en la zona, diabetes, lupus u otra condición médica, tomas medicamentos o te aplicaste bótox, ácido hialurónico o hilos tensores recientemente, coméntalo antes de agendar. Nuestro equipo revisa tu caso antes de confirmar el tratamiento.',
  },
  {
    pregunta: '¿Sí funciona?',
    respuesta:
      'El HIFU cuenta con evidencia clínica para favorecer la firmeza y el efecto lifting en determinados pacientes. Lo importante es si es ideal para tu piel: por eso siempre empezamos con una valoración sin costo antes de recomendarte nada.',
  },
]

export interface PaginaEditable {
  ruta: string
  nombre: string
  /** Título y descripción para Google por defecto; el cliente los puede cambiar en el editor (raíz de la página). */
  meta: { title: string; description: string }
  /** Páginas internas: el encabezado de PageShell. El inicio no lleva. */
  encabezado?: Encabezado
  bloques: { tipo: TipoBloque; props?: Record<string, unknown> }[]
}

export const PAGINAS_EDITABLES: PaginaEditable[] = [
  {
    ruta: '/',
    nombre: 'Inicio',
    meta: {
      title: 'Depilación láser en CDMX y Metepec — Cire Depilación',
      description:
        'Depilación láser de diodo con punta de zafiro, cera y HIFU. 5 sucursales: Polanco, Del Valle, Coapa, Oriente y Metepec. Agenda tu evaluación por WhatsApp.',
    },
    bloques: [
      { tipo: 'HeroInicio' },
      { tipo: 'PreciosInicio' },
      { tipo: 'ProtocoloInicio' },
      { tipo: 'SesionInicio' },
      { tipo: 'ResenasInicio' },
      { tipo: 'OtrosInicio' },
      { tipo: 'UbicacionesInicio' },
      { tipo: 'PreguntasFrecuentes' },
      { tipo: 'CierreInicio' },
    ],
  },
  {
    ruta: '/laser',
    nombre: 'Láser',
    meta: {
      title: 'Depilación láser de diodo: zonas, bikini y Full Body',
      description:
        'Depilación láser de diodo con punta de zafiro y Protocolo Láser Expert 8®. Arma tu tratamiento por zona, por nivel de bikini o cuerpo completo.',
    },
    encabezado: {
      titulo: 'Depilación láser de diodo',
      intro: 'Elige cómo quieres armar tu tratamiento: zona por zona, un nivel de bikini, o cuerpo completo en una sola sesión.',
      media: () => <VideoAccent src={LASER_VIDEO_PRINCIPAL} poster={LASER_VIDEO_PRINCIPAL_POSTER} className="aspect-[4/5] w-full" />,
    },
    bloques: [
      { tipo: 'OpcionesLaser' },
      { tipo: 'ListaBeneficios' },
      { tipo: 'GaleriaFotos' },
      { tipo: 'ResenasInterna', props: { lista: 'laser' } },
      {
        tipo: 'PreguntasInterna',
        props: {
          titulo: 'Preguntas frecuentes sobre depilación láser',
          intro: 'Lo que más nos preguntan antes de empezar. Si tu duda no está aquí, escríbenos por WhatsApp.',
          preguntas: FAQ_LASER,
        },
      },
      {
        tipo: 'CierreInterna',
        props: {
          titulo: '¿Lo armamos juntas?',
          texto:
            'Resultados visibles desde la primera sesión. Cuéntanos qué zona te interesa y te pasamos precios y disponibilidad.',
          boton: 'Escríbenos por WhatsApp',
          sku: 'laser',
          servicio: 'depilación láser',
          categoria: 'laser',
        },
      },
    ],
  },
  {
    ruta: '/laser/zonas',
    nombre: 'Láser · Zonas',
    meta: {
      title: 'Precios de depilación láser por zona',
      description:
        'Precio de depilación láser por zona y por paquete de 8 sesiones: axilas, piernas, brazos, rostro, espalda y más. Compara contra los combos.',
    },
    encabezado: {
      titulo: 'Precios de depilación láser por zona',
      intro:
        'Cada zona por separado. Si vas a tratar más de una, los combos casi siempre salen mejor. Con punta de zafiro que enfría la piel al momento, para mayor comodidad.',
      migas: MIGAS_LASER,
    },
    bloques: [
      { tipo: 'PreciosZonas' },
      { tipo: 'CombosZonas' },
      { tipo: 'ResenasInterna', props: { ancla: '', lista: 'laserZonas' } },
      {
        tipo: 'CierreInterna',
        props: {
          titulo: '¿No sabes por dónde empezar?',
          texto: 'Resultados visibles desde la primera sesión. Cuéntanos qué zona te interesa y te armamos la mejor combinación de precio.',
          boton: 'Consultar por WhatsApp',
          sku: 'laser-zonas',
          servicio: 'una zona',
          categoria: 'laser',
          articulo: 'la',
        },
      },
    ],
  },
  {
    ruta: '/laser/bikini',
    nombre: 'Láser · Bikini',
    meta: {
      title: 'Depilación láser de bikini y brazilian: 4 niveles',
      description:
        'Depilación láser de bikini en 4 niveles: básico, sexy, french y brazilian. Qué cubre cada uno y precio del paquete. CDMX y Metepec.',
    },
    encabezado: {
      titulo: 'Depilación láser de bikini',
      intro: 'Elige según cuánta cobertura quieres. Precio por paquete de 8 sesiones.',
      compacto: true,
      migas: MIGAS_LASER,
    },
    bloques: [
      { tipo: 'NivelesBikini' },
      { tipo: 'ResenasInterna', props: { ancla: '', lista: 'laserBikini' } },
      {
        tipo: 'CierreInterna',
        props: {
          titulo: '¿No sabes qué nivel elegir?',
          texto: 'Resultados visibles desde la primera sesión. Cuéntanos qué buscas y te ayudamos a decidir cuál te conviene.',
          boton: 'Consultar por WhatsApp',
          sku: 'laser-bikini',
          servicio: 'un nivel de bikini',
          categoria: 'laser',
        },
      },
    ],
  },
  {
    ruta: '/laser/cuerpo-completo',
    nombre: 'Láser · Cuerpo completo',
    meta: {
      title: 'Depilación láser cuerpo completo (Full Body)',
      description:
        'Depilación láser de cuerpo completo: todas las zonas en una sola sesión, el paquete con mejor precio por área. Sucursales en CDMX y Metepec.',
    },
    encabezado: {
      titulo: 'Depilación láser de cuerpo completo',
      intro: `${listaZonas(FULL_BODY.incluye)} en un solo paquete de ${FULL_BODY.sesiones ?? 8} sesiones. Una sola cita por sesión, con resultados progresivos.`,
      migas: MIGAS_LASER,
      media: () => <VideoAccent src={VIDEO_FULL_BODY} poster={POSTER_FULL_BODY} className="aspect-[4/5] w-full" />,
    },
    bloques: [
      { tipo: 'PrecioFullBody' },
      {
        tipo: 'ListaBeneficios',
        props: {
          ancla: '',
          titulo: 'Por qué elegir Full Body',
          etiquetas: 'chica',
          puntos: [
            { titulo: 'Precio por zona', texto: 'Sale más barato que contratar cada zona por separado; la cuenta está arriba.' },
            { titulo: 'Una sola cita', texto: 'Piernas, brazos, axilas, espalda y zona íntima en la misma sesión.' },
            { titulo: 'Comodidad', texto: CLAIMS.comodidad },
            { titulo: 'Resultados', texto: CLAIMS.experiencia },
          ],
        },
      },
      { tipo: 'ResenasInterna', props: { ancla: '', lista: 'laserCuerpoCompleto' } },
      {
        tipo: 'PreguntasInterna',
        props: {
          ancla: '',
          titulo: 'Antes de decidir',
          intro: '',
          preguntas: [
            { pregunta: '¿Duele?', respuesta: CLAIMS.comodidad },
            {
              pregunta: '¿Cuántas sesiones incluye?',
              respuesta: `El paquete incluye ${FULL_BODY.sesiones} sesiones, el protocolo estándar del ${MARCA.protocolo} para resultados progresivos en todo el cuerpo.`,
            },
            {
              pregunta: '¿Qué zonas no cubre?',
              respuesta: `${FULL_BODY.noIncluye.join(', ')} se cotizan aparte; te damos el precio exacto por WhatsApp.`,
            },
            {
              pregunta: '¿Hay meses sin intereses?',
              respuesta: MSI.disponible
                ? `Sí, a ${MSI.meses.join(' y ')} meses con tarjetas participantes.`
                : 'Por ahora no; pregunta por promociones vigentes en WhatsApp.',
            },
          ],
        },
      },
      {
        tipo: 'CierreInterna',
        props: {
          titulo: '¿Empezamos con el Full Body?',
          texto: 'Resultados visibles desde la primera sesión. Te confirmamos precio, sesiones y disponibilidad por WhatsApp.',
          boton: 'Cotizar Full Body',
          sku: FULL_BODY.slug,
          servicio: 'el Full Body',
          categoria: 'laser',
          articulo: 'el',
        },
      },
    ],
  },
  {
    ruta: '/cera',
    nombre: 'Cera',
    meta: {
      title: 'Depilación con cera en CDMX y Metepec',
      description:
        'Depilación con cera italiana con resultado inmediato, para quien no es candidata a láser. Precios por zona en sucursales de CDMX y Metepec.',
    },
    encabezado: {
      titulo: 'Depilación con cera italiana',
      intro: 'Cera italiana, para quien prefiere resultado inmediato o no es candidata a láser.',
      media: () => <VideoAccent src={CERA_VIDEO_PRINCIPAL} poster={CERA_VIDEO_PRINCIPAL_POSTER} className="aspect-[4/5] w-full" />,
    },
    bloques: [
      { tipo: 'PreciosCera' },
      {
        tipo: 'ListaBeneficios',
        props: {
          titulo: 'Cera vs. láser',
          etiquetas: 'grande',
          video: CERA_VIDEO_REFERENCIA_1,
          poster: CERA_VIDEO_REFERENCIA_1_POSTER,
          pieVideo: 'Cera italiana en acción, en sesión real.',
          puntos: [
            { titulo: 'Resultado inmediato', texto: 'Sales de la sesión con la zona lista, sin esperar a que se note el efecto.' },
            { titulo: 'Sin candidatura previa', texto: 'No depende del tipo de piel ni del color de vello, a diferencia del láser.' },
            { titulo: 'Se combina con láser', texto: 'Ideal para zonas puntuales entre sesiones, mientras avanza tu protocolo láser.' },
          ],
        },
      },
      { tipo: 'ResenasInterna', props: { lista: 'cera' } },
      {
        tipo: 'CierreInterna',
        props: {
          titulo: 'Saca tu turno',
          texto: 'Dinos qué zona y en qué sucursal, y te confirmamos precio y disponibilidad.',
          boton: 'Escríbenos por WhatsApp',
          video: CERA_VIDEO_REFERENCIA_2,
          poster: CERA_VIDEO_REFERENCIA_2_POSTER,
          videoEtiqueta: 'Resultado inmediato',
          videoTitulo: 'Sales con la zona lista',
          sku: 'cera',
          servicio: 'la depilación con cera',
          categoria: 'cera',
          articulo: 'la',
        },
      },
    ],
  },
  {
    ruta: '/hifu',
    nombre: 'HIFU',
    meta: {
      title: 'HIFU 4D: lifting facial y corporal sin cirugía',
      description:
        'HIFU 4D para reafirmar y rejuvenecer rostro y cuerpo sin cirugía, desde las capas profundas de la piel. Protocolo, resultados y paquetes.',
    },
    encabezado: { titulo: 'HIFU 4D: Cire Lift Protocol', intro: '', propio: true },
    bloques: [
      { tipo: 'HeroHifu' },
      { tipo: 'PreciosHifu' },
      { tipo: 'TextoVideo' },
      {
        tipo: 'ListaBeneficios',
        props: {
          titulo: 'Cómo funciona',
          intro: 'Sin sonar a laboratorio: así es como tu piel va cambiando, paso a paso.',
          puntos: [
            {
              titulo: 'Llegamos a donde importa',
              texto:
                'Usamos HIFU 4D (ultrasonido focalizado de alta intensidad), que alcanza la capa SMAS: la misma que se trabaja en un lifting quirúrgico, pero sin cirugía ni postoperatorio.',
            },
            {
              titulo: 'Firmeza desde el primer día',
              texto: 'El calor del ultrasonido contrae las fibras de colágeno al instante, dando una sensación de firmeza y tensión ya desde la primera sesión.',
            },
            {
              titulo: 'Tu piel sigue trabajando después',
              texto:
                'En las semanas siguientes, tu piel produce colágeno y elastina nuevos. La firmeza y la definición siguen mejorando poco a poco, sin que tengas que hacer nada más.',
            },
          ],
        },
      },
      { tipo: 'LineaTiempo' },
      {
        tipo: 'ListaBeneficios',
        props: {
          ancla: '',
          titulo: 'No es solo una sesión de HIFU… es un protocolo diseñado según tu piel.',
          intro:
            'Eso es lo que nos separa de una clínica fría con sesiones genéricas: acá no hay dos protocolos iguales, porque no hay dos rostros iguales.',
          etiquetas: 'chica',
          puntos: [
            { titulo: 'Evaluación', texto: 'Evaluamos tu piel y tu grado de flacidez antes de empezar.' },
            { titulo: 'Personalización', texto: 'Personalizamos las zonas y la profundidad de cada disparo.' },
            { titulo: 'Combinación', texto: 'Combinamos tecnologías (HIFU, radiofrecuencia y faciales) cuando tu piel lo pide.' },
            { titulo: 'Seguimiento', texto: 'Te acompañamos con seguimiento real de tu evolución.' },
          ],
        },
      },
      { tipo: 'ResenasInterna', props: { lista: 'hifu' } },
      {
        tipo: 'PreguntasInterna',
        props: {
          ancla: '',
          titulo: 'Preguntas frecuentes sobre HIFU',
          intro: '',
          video: HIFU_VIDEO_REFERENCIA_2,
          poster: HIFU_VIDEO_REFERENCIA_2_POSTER,
          preguntas: PREGUNTAS_HIFU,
        },
      },
      {
        tipo: 'CierreInterna',
        props: {
          titulo: 'Empecemos con una valoración',
          texto: 'Ahí analizamos tu piel y te decimos exactamente qué zonas conviene trabajar, cómo, y qué resultado puedes esperar.',
          boton: 'Agenda tu valoración',
          accion: 'agendar',
          video: HIFU_VIDEO_REFERENCIA_3,
          poster: HIFU_VIDEO_REFERENCIA_3_POSTER,
          videoEtiqueta: 'HIFU 4D',
          videoTitulo: 'Firmeza desde la primera sesión',
          sku: 'hifu-cta-final',
          servicio: 'el Cire Lift Protocol',
          categoria: 'hifu',
          articulo: 'el',
        },
      },
    ],
  },
  {
    ruta: '/otros-servicios',
    nombre: 'Otros servicios',
    meta: {
      title: 'Tratamientos corporales: moldeo, celulitis y post operatorio',
      description:
        'Moldeo corporal, tratamiento anticelulítico Cire Sculpt y masaje post operatorio con drenaje. Precios por número de sesiones en CDMX y Metepec.',
    },
    encabezado: {
      titulo: 'Tratamientos corporales',
      intro: 'Lo que hacemos además de depilación: recuperación y moldeado corporal.',
    },
    bloques: [
      { tipo: 'ListaServicios' },
      {
        tipo: 'ListaBeneficios',
        props: {
          ancla: '',
          titulo: 'Por qué importan',
          etiquetas: 'apilado',
          imagen: FOTO_CORPORAL.src,
          alt: FOTO_CORPORAL.alt,
          puntos: [
            { titulo: 'Acompañamiento en tu recuperación', texto: 'Drenaje y seguimiento post-operatorio, sin que tengas que resolverlo sola.' },
            { titulo: 'Moldeado con seguimiento real', texto: 'Protocolo de reducción de medidas que se ajusta según tu evolución.' },
          ],
        },
      },
      { tipo: 'ResenasInterna', props: { lista: 'otrosServicios' } },
      {
        tipo: 'PreguntasInterna',
        props: { titulo: 'Preguntas frecuentes sobre tratamientos corporales', intro: '', preguntas: FAQ_CORPORAL },
      },
      {
        tipo: 'CierreInterna',
        props: {
          titulo: '¿Lo armamos juntas?',
          texto: 'Cuéntanos qué servicio te interesa y te confirmamos disponibilidad por WhatsApp.',
          boton: 'Escríbenos por WhatsApp',
          sku: 'otros',
          servicio: 'sus servicios',
          categoria: 'otros',
        },
      },
    ],
  },
  {
    ruta: '/otros-servicios/moldeo-corporal',
    nombre: 'Otros servicios · Moldeo corporal',
    meta: {
      title: 'Moldeo corporal: Cire-Na y Cire Body, precios',
      description:
        'Moldeo corporal con Moldeo Cire-Na y Cire Body: precios por número de sesiones. Sucursales en CDMX y Metepec, agenda por WhatsApp.',
    },
    encabezado: {
      titulo: 'Moldeo corporal',
      intro: 'Moldeo Cire-Na y Cire Body, con precio por número de sesiones.',
      migas: MIGAS_OTROS,
    },
    bloques: [
      {
        tipo: 'Catalogo',
        props: { titulo: 'Moldeo corporal', catalogo: 'moldeoCorporal', sku: 'moldeo-corporal', servicio: 'moldeo corporal', articulo: 'el' },
      },
      {
        tipo: 'PreguntasInterna',
        props: {
          ancla: '',
          titulo: '¿Cuál elijo?',
          intro: '',
          imagen: FOTO_CORPORAL.src,
          alt: FOTO_CORPORAL.alt,
          preguntas: preguntasCorporal([
            '¿Qué diferencia hay entre Moldeo Cire-Na y Cire Body?',
            '¿Los tratamientos corporales sirven para bajar de peso?',
          ]),
        },
      },
      {
        tipo: 'CierreInterna',
        props: {
          titulo: '¿No sabes cuál te conviene?',
          texto: 'Cuéntanos qué buscas y te ayudamos a elegir entre Moldeo Cire-Na y Cire Body.',
          boton: 'Consultar por WhatsApp',
          sku: 'moldeo-corporal',
          servicio: 'moldeo corporal',
          categoria: 'otros',
          articulo: 'el',
        },
      },
    ],
  },
  {
    ruta: '/otros-servicios/cire-sculpt-anticelulitico',
    nombre: 'Otros servicios · Cire Sculpt',
    meta: {
      title: 'Tratamiento anticelulítico Cire Sculpt: precios',
      description:
        'Cire Sculpt, tratamiento anticelulítico: precios por número de sesiones. Sucursales en CDMX y Metepec, agenda tu cita por WhatsApp.',
    },
    encabezado: {
      titulo: 'Cire Sculpt Anticelulítico',
      intro: 'Cire Sculpt Anti, con precio por número de sesiones.',
      migas: MIGAS_OTROS,
    },
    bloques: [
      {
        tipo: 'Catalogo',
        props: { titulo: 'Cire Sculpt Anti', catalogo: 'cireSculpt', sku: 'cire-sculpt', servicio: 'Cire Sculpt Anticelulítico' },
      },
      {
        tipo: 'PreguntasInterna',
        props: {
          ancla: '',
          titulo: 'Antes de agendar',
          intro: '',
          preguntas: preguntasCorporal(['¿Los tratamientos corporales sirven para bajar de peso?', '¿Cuándo necesito una valoración especial?']),
        },
      },
      {
        tipo: 'CierreInterna',
        props: {
          titulo: '¿Empezamos con Cire Sculpt?',
          texto: 'Te confirmamos disponibilidad y el número de sesiones que te conviene por WhatsApp.',
          boton: 'Consultar por WhatsApp',
          sku: 'cire-sculpt',
          servicio: 'Cire Sculpt Anticelulítico',
          categoria: 'otros',
        },
      },
    ],
  },
  {
    ruta: '/otros-servicios/post-operatorio',
    nombre: 'Otros servicios · Post operatorio',
    meta: {
      title: 'Masaje post operatorio y drenaje: precios',
      description:
        'Cire Sculpt Post Op: drenaje y acompañamiento en tu recuperación después de una cirugía estética. Precios por número de sesiones en CDMX y Metepec.',
    },
    encabezado: {
      titulo: 'Masaje post operatorio Cire Sculpt',
      intro: 'Post Op: drenaje y acompañamiento en tu recuperación, con precio por número de sesiones.',
      migas: MIGAS_OTROS,
    },
    bloques: [
      {
        tipo: 'Catalogo',
        props: { titulo: 'Cire Sculpt Post Op', catalogo: 'postOperatorio', sku: 'post-operatorio', servicio: 'el post-operatorio' },
      },
      {
        tipo: 'PreguntasInterna',
        props: { ancla: '', titulo: 'Antes de agendar', intro: '', preguntas: preguntasCorporal(['¿Cuándo necesito una valoración especial?']) },
      },
      {
        tipo: 'CierreInterna',
        props: {
          titulo: '¿Necesitas acompañamiento post-operatorio?',
          texto: 'Cuéntanos de tu cirugía y te armamos el protocolo de sesiones que te conviene.',
          boton: 'Consultar por WhatsApp',
          sku: 'post-operatorio',
          servicio: 'el post-operatorio',
          categoria: 'otros',
        },
      },
    ],
  }
]

/* -------------------------------------------------------------------------- */
/* Páginas nuevas creadas por el cliente desde el editor                       */
/* -------------------------------------------------------------------------- */

/** Lo que se guarda de una página creada desde el editor (`contenido.paginasNuevas`). */
export interface PaginaNuevaGuardada {
  ruta: string
  nombre: string
}

/** Rutas que ya usa el sitio: una página nueva no puede ocuparlas. */
export const RUTAS_RESERVADAS = ['/admin', '/api', '/agendar', '/sistema', '/opinion', '/tarjeta', '/ubicaciones', '/blog', '/paquetes', '/aviso-de-privacidad', '/tipografias']

export function rutaValida(ruta: string): boolean {
  if (!/^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?$/.test(ruta)) return false
  if (PAGINAS_EDITABLES.some((p) => p.ruta === ruta)) return false
  return !RUTAS_RESERVADAS.some((r) => ruta === r || ruta.startsWith(`${r}/`))
}

/* Una página nueva arranca con un encabezado, un bloque de texto y el llamado a agendar. */
function definicionNueva({ ruta, nombre }: PaginaNuevaGuardada): PaginaEditable {
  return {
    ruta,
    nombre,
    // Nunca vacía: el prerender detiene el build si una página no tiene descripción.
    meta: {
      title: `${nombre} — Cire Depilación`,
      description: `${nombre} en Cire Depilación: depilación láser, cera y HIFU en CDMX y Metepec. Agenda tu cita por WhatsApp.`,
    },
    encabezado: { titulo: nombre, intro: '', migas: [{ label: 'Inicio', to: '/' }] },
    bloques: [{ tipo: 'Texto' }, { tipo: 'Llamada' }],
  }
}

let paginasNuevas: PaginaEditable[] = []

/**
 * Define las páginas creadas desde el editor. El sitio público las toma de
 * lo publicado (abajo); el editor, del borrador mientras se edita.
 */
export function definirPaginasNuevas(lista: unknown): void {
  paginasNuevas = Array.isArray(lista)
    ? (lista as PaginaNuevaGuardada[])
        .filter((p) => p && typeof p.ruta === 'string' && typeof p.nombre === 'string' && rutaValida(p.ruta))
        .map(definicionNueva)
    : []
}

definirPaginasNuevas(paginasNuevasPublicadas())

export function esPaginaNueva(ruta: string): boolean {
  return paginasNuevas.some((p) => p.ruta === ruta)
}

/** Las de siempre y las creadas desde el editor. */
export function todasLasPaginas(): PaginaEditable[] {
  return [...PAGINAS_EDITABLES, ...paginasNuevas]
}

export function paginaEditable(ruta: string): PaginaEditable | undefined {
  return todasLasPaginas().find((p) => p.ruta === ruta)
}

/** Datos por defecto de una página: sus bloques con ids estables y el encabezado en root. */
export function paginaPorDefecto(ruta: string): DatosPagina {
  const pagina = paginaEditable(ruta)
  const encabezado = pagina?.encabezado
  return {
    root: { props: encabezado && !encabezado.propio ? { titulo: encabezado.titulo, intro: encabezado.intro } : {} },
    content: (pagina?.bloques ?? []).map(({ tipo, props }, i) => ({
      type: tipo,
      props: {
        ...(structuredClone(BLOQUES[tipo].defecto) as Record<string, unknown>),
        ...structuredClone(props ?? {}),
        id: `${tipo}-${i}`,
      },
    })),
  }
}
