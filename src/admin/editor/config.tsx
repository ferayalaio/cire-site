/*
 * Configuración del editor visual (Puck): qué campos tiene cada bloque, en
 * qué categoría aparece y qué se puede hacer con él. Los componentes y los
 * valores por defecto salen de src/bloques/registro.ts, los mismos que pinta
 * el sitio público.
 *
 * `contentEditable: true` = se escribe directo sobre la página. Solo en
 * textos que se pintan como contenido; los que van en atributos (alt) o en
 * cálculos van solo en el panel.
 */
import type { ComponentConfig, Config, Field } from '@puckeditor/core'
import { Footer } from '../../components/Footer'
import { Nav } from '../../components/Nav'
import { MarcoPagina } from '../../bloques/MarcoPagina'
import { paginaEditable } from '../../bloques/paginas'
import { BLOQUES, type TipoBloque } from '../../bloques/registro'
import { LISTAS_RESENAS } from '../../bloques/internas'
import { CATALOGOS } from '../../bloques/servicios'
import { CampoMedio } from './CampoMedio'

const texto = (label: string): Field => ({ type: 'text', label, contentEditable: true })
const parrafo = (label: string): Field => ({ type: 'textarea', label, contentEditable: true })
const textoPlano = (label: string): Field => ({ type: 'text', label })
const parrafoPlano = (label: string): Field => ({ type: 'textarea', label })

const imagen = (label: string, original?: string): Field => ({
  type: 'custom',
  label,
  render: ({ value, onChange }: { value: string; onChange: (v: string) => void }) => <CampoMedio valor={value ?? ''} alCambiar={onChange} original={original} />,
})

const video = (label: string): Field => ({
  type: 'custom',
  label,
  render: ({ value, onChange }: { value: string; onChange: (v: string) => void }) => <CampoMedio tipo="video" valor={value ?? ''} alCambiar={onChange} />,
})

const alt: Field = {
  type: 'text',
  label: 'Descripción de la foto (para Google y lectores de pantalla)',
}

const fondo: Field = {
  type: 'select',
  label: 'Fondo',
  options: [
    { label: 'Hueso (claro)', value: 'hueso' },
    { label: 'Blanco', value: 'blanco' },
    { label: 'Rosa satinado', value: 'rosa' },
    { label: 'Ciruela (oscuro)', value: 'ciruela' },
  ],
}

const tipoBoton: Field = {
  type: 'radio',
  label: 'Botón',
  options: [
    { label: 'WhatsApp', value: 'whatsapp' },
    { label: 'Agendar', value: 'agendar' },
    { label: 'Sin botón', value: 'ninguno' },
  ],
}

/** Secciones del diseño original: una por página, no se duplican. */
const unica = { permissions: { duplicate: false } }

function bloque(tipo: TipoBloque, fields: Record<string, Field>, extra: Partial<ComponentConfig> = {}): ComponentConfig {
  const def = BLOQUES[tipo]
  return {
    label: def.nombre,
    fields,
    defaultProps: structuredClone(def.defecto),
    render: def.render as ComponentConfig['render'],
    ...extra,
  }
}

const D = Object.fromEntries(Object.entries(BLOQUES).map(([k, v]) => [k, v.defecto])) as {
  [K in TipoBloque]: (typeof BLOQUES)[K]['defecto']
}

const ancla: Field = {
  type: 'text',
  label: 'Ancla del enlace (avanzado)',
}

/** Configuración del editor para una página: solo ofrece los bloques que tienen sentido ahí. */
export function crearConfig(ruta: string): Config {
  const interna = Boolean(paginaEditable(ruta)?.encabezado)
  return {
    ...configEditor,
    categories: {
      ...configEditor.categories,
      inicio: { ...configEditor.categories!.inicio, visible: !interna },
      servicio: { ...configEditor.categories!.servicio, visible: interna },
      precios: { ...configEditor.categories!.precios, visible: interna },
    },
  }
}

export const configEditor: Config = {
  categories: {
    servicio: {
      title: 'Secciones de páginas de servicio',
      components: [
        'ListaBeneficios',
        'LineaTiempo',
        'TextoVideo',
        'GaleriaFotos',
        'ResenasInterna',
        'PreguntasInterna',
        'CierreInterna',
      ],
      defaultExpanded: false,
    },
    precios: {
      title: 'Secciones con precios',
      components: [
        'OpcionesLaser',
        'PreciosZonas',
        'CombosZonas',
        'NivelesBikini',
        'PrecioFullBody',
        'PreciosCera',
        'HeroHifu',
        'PreciosHifu',
        'ListaServicios',
        'Catalogo',
      ],
      defaultExpanded: false,
    },
    inicio: {
      title: 'Secciones del inicio',
      components: [
        'HeroInicio',
        'PreciosInicio',
        'ProtocoloInicio',
        'SesionInicio',
        'ResenasInicio',
        'OtrosInicio',
        'UbicacionesInicio',
        'PreguntasFrecuentes',
        'CierreInicio',
      ],
      defaultExpanded: false,
    },
    generales: {
      title: 'Bloques para agregar',
      components: ['Texto', 'TextoImagen', 'Imagen', 'Video', 'Llamada'],
      defaultExpanded: true,
    },
  },

  root: {
    // Encabezado de las páginas internas (título e intro). El inicio no lleva.
    fields: {},
    resolveFields: (_data: unknown, { metadata }: { metadata?: { ruta?: string } }) => {
      const pagina = paginaEditable(String(metadata?.ruta ?? '/'))
      const encabezado = pagina?.encabezado && !pagina.encabezado.propio
      return {
        ...(encabezado ? { titulo: textoPlano('Título de la página'), intro: parrafoPlano('Introducción') } : {}),
        // Cómo sale la página en Google. Vacío = el de siempre (se ve de ejemplo).
        seoTitulo: {
          type: 'text',
          label: 'Título en Google (opcional)',
          placeholder: pagina?.meta.title,
        },
        seoDescripcion: {
          type: 'textarea',
          label: 'Descripción en Google (opcional)',
          placeholder: pagina?.meta.description,
        },
      }
    },
    // El marco del sitio alrededor de la página, para que se vea como en línea.
    render: ({ children, titulo, intro, puck }: { children: React.ReactNode; titulo?: string; intro?: string; puck?: { metadata?: { ruta?: string } } }) => (
      <div className="relative isolate min-h-screen w-full bg-paper">
        <Nav onOpenMenu={() => {}} />
        <MarcoPagina ruta={puck?.metadata?.ruta ?? '/'} titulo={titulo} intro={intro}>
          {children}
        </MarcoPagina>
        <Footer />
      </div>
    ),
  } as Config['root'],

  components: {
    HeroInicio: bloque(
      'HeroInicio',
      {
        titulo: texto('Título'),
        subtitulo: parrafo('Subtítulo'),
        boton: texto('Texto del botón de WhatsApp'),
        enlace: texto('Texto del enlace a precios'),
      },
      unica,
    ),
    PreciosInicio: bloque(
      'PreciosInicio',
      {
        titulo: texto('Título'),
        intro: parrafo('Introducción'),
        boton: texto('Texto del botón de Full Body'),
      },
      unica,
    ),
    ProtocoloInicio: bloque(
      'ProtocoloInicio',
      {
        imagen: imagen('Foto', D.ProtocoloInicio.imagen),
        alt,
        titulo: texto('Título'),
        texto: parrafo('Texto'),
        pie: texto('Línea inferior'),
      },
      unica,
    ),
    SesionInicio: bloque('SesionInicio', { titulo: texto('Título'), intro: parrafo('Introducción') }, unica),
    ResenasInicio: bloque(
      'ResenasInicio',
      { titulo: texto('Título'), intro: parrafo('Introducción'), enlace: texto('Texto del enlace a Google') },
      unica,
    ),
    OtrosInicio: bloque(
      'OtrosInicio',
      {
        titulo: texto('Título'),
        diapositivas: {
          type: 'array',
          label: 'Tratamientos',
          getItemSummary: (item: { titulo?: string }) => item.titulo || 'Tratamiento',
          defaultItemProps: {
            to: '/otros-servicios',
            titulo: 'Nuevo tratamiento',
            bajada: '',
            descripcion: '',
            imagen: '',
            alt: '',
          },
          arrayFields: {
            titulo: textoPlano('Nombre'),
            bajada: textoPlano('Frase corta'),
            descripcion: parrafoPlano('Descripción'),
            imagen: imagen('Foto'),
            alt,
            video: video('Video en bucle (opcional)'),
            to: {
              type: 'select',
              label: 'Lleva a la página',
              options: [
                { label: 'Cera', value: '/cera' },
                { label: 'HIFU', value: '/hifu' },
                { label: 'Otros servicios', value: '/otros-servicios' },
                { label: 'Láser', value: '/laser' },
              ],
            },
          },
        },
      },
      unica,
    ),
    UbicacionesInicio: bloque('UbicacionesInicio', {}, unica),
    PreguntasFrecuentes: bloque(
      'PreguntasFrecuentes',
      {
        titulo: textoPlano('Título'),
        intro: parrafoPlano('Introducción'),
        preguntas: {
          type: 'array',
          label: 'Preguntas',
          getItemSummary: (item: { pregunta?: string }) => item.pregunta || 'Pregunta nueva',
          defaultItemProps: { pregunta: '', respuesta: '' },
          arrayFields: { pregunta: textoPlano('Pregunta'), respuesta: parrafoPlano('Respuesta') },
        },
      },
      unica,
    ),
    CierreInicio: bloque(
      'CierreInicio',
      {
        imagen: imagen('Foto', D.CierreInicio.imagen),
        alt,
        titulo: texto('Título'),
        texto: parrafo('Texto'),
        boton: texto('Texto del botón'),
      },
      unica,
    ),

    OpcionesLaser: bloque(
      'OpcionesLaser',
      {
        titulo: texto('Título'),
        fullBodyTitulo: texto('Título de la tarjeta destacada'),
        fullBodyTexto: parrafo('Texto de la tarjeta destacada'),
        fullBodyBoton: texto('Botón de la tarjeta destacada'),
        zonasTexto: parrafo('Texto de "Por zonas"'),
        bikiniTexto: parrafo('Texto de "Bikini"'),
        crackTexto: parrafo('Texto de "Crack Mujer"'),
      },
      unica,
    ),
    ListaBeneficios: bloque('ListaBeneficios', {
      titulo: texto('Título'),
      intro: parrafo('Introducción (opcional)'),
      puntos: {
        type: 'array',
        label: 'Puntos',
        getItemSummary: (item: { titulo?: string }) => item.titulo || 'Punto nuevo',
        defaultItemProps: { titulo: 'Nuevo punto', texto: '' },
        arrayFields: { titulo: textoPlano('Título del punto'), texto: parrafoPlano('Texto') },
      },
      etiquetas: {
        type: 'select',
        label: 'Formato de los puntos',
        options: [
          { label: 'Título angosto a la izquierda', value: 'chica' },
          { label: 'Título mediano a la izquierda', value: 'media' },
          { label: 'Título ancho a la izquierda', value: 'grande' },
          { label: 'Título arriba del texto', value: 'apilado' },
        ],
      },
      imagen: imagen('Foto a la izquierda (opcional)'),
      alt,
      video: video('Video bajo el título (opcional)'),
      poster: imagen('Portada del video (opcional)'),
      pieVideo: textoPlano('Pie del video (opcional)'),
      ancla,
    }),
    LineaTiempo: bloque('LineaTiempo', {
      titulo: texto('Título'),
      etapas: {
        type: 'array',
        label: 'Etapas',
        getItemSummary: (item: { etiqueta?: string }) => item.etiqueta || 'Etapa nueva',
        defaultItemProps: { etiqueta: 'Nueva etapa', texto: '' },
        arrayFields: { etiqueta: textoPlano('Cuándo'), texto: parrafoPlano('Qué pasa') },
      },
    }),
    TextoVideo: bloque('TextoVideo', {
      titulo: texto('Título'),
      texto: parrafo('Texto'),
      video: video('Video'),
      poster: imagen('Portada del video (opcional)'),
    }),
    NivelesBikini: bloque('NivelesBikini', {}, unica),
    Catalogo: bloque('Catalogo', {
      titulo: textoPlano('Título de la tarjeta'),
      catalogo: {
        type: 'select',
        label: 'Paquetes de',
        options: Object.entries(CATALOGOS).map(([value, v]) => ({ label: v.nombre, value })),
      },
      boton: textoPlano('Texto del botón'),
    }),
    PreciosZonas: bloque(
      'PreciosZonas',
      {
        titulo: texto('Título de la lista'),
        fullBodyTitulo: texto('Título de la tarjeta de Full Body'),
        fullBodyTexto: parrafo('Texto de la tarjeta de Full Body'),
        fullBodyEnlace: texto('Enlace de la tarjeta de Full Body'),
        bikiniTexto: parrafo('Texto de la tarjeta de bikini'),
      },
      unica,
    ),
    CombosZonas: bloque('CombosZonas', { titulo: texto('Título'), texto: parrafo('Texto') }, unica),
    PrecioFullBody: bloque(
      'PrecioFullBody',
      {
        titulo: texto('Título de la tarjeta de precio'),
        boton: texto('Texto del botón'),
        tituloIncluye: texto('Título de "qué incluye"'),
        subtituloIncluye: texto('Subtítulo de "qué incluye"'),
      },
      unica,
    ),
    PreciosCera: bloque(
      'PreciosCera',
      {
        titulo: texto('Título de la tarjeta'),
        subtitulo: texto('Subtítulo de la tarjeta'),
        nota: parrafo('Nota'),
        boton: texto('Texto del botón'),
        tituloLista: texto('Título de la lista de zonas'),
      },
      unica,
    ),
    ListaServicios: bloque('ListaServicios', { titulo: texto('Título'), texto: parrafo('Texto') }, unica),
    HeroHifu: bloque(
      'HeroHifu',
      {
        titulo: texto('Título'),
        subtitulo: parrafo('Frase destacada'),
        texto: parrafo('Texto'),
        boton: texto('Texto del botón'),
        enlace: texto('Texto del enlace a precios'),
        video: video('Video vertical'),
        poster: imagen('Portada del video'),
      },
      unica,
    ),
    PreciosHifu: bloque(
      'PreciosHifu',
      {
        titulo: texto('Título'),
        texto: parrafo('Introducción'),
        boton: texto('Botón del paquete destacado'),
        tituloLista: texto('Título de la lista'),
        subtituloLista: texto('Subtítulo de la lista'),
      },
      unica,
    ),
    GaleriaFotos: bloque('GaleriaFotos', {
      titulo: textoPlano('Título'),
      intro: parrafoPlano('Introducción'),
      fotos: {
        type: 'array',
        label: 'Fotos',
        getItemSummary: (item: { alt?: string }, i?: number) => item.alt || `Foto ${(i ?? 0) + 1}`,
        defaultItemProps: { imagen: '', alt: '' },
        arrayFields: { imagen: imagen('Foto'), alt },
      },
      ancla,
    }),
    ResenasInterna: bloque('ResenasInterna', {
      lista: {
        type: 'select',
        label: 'Reseñas de',
        options: Object.entries(LISTAS_RESENAS).map(([value, v]) => ({ label: v.nombre, value })),
      },
      titulo: textoPlano('Título (opcional)'),
      ancla,
    }),
    PreguntasInterna: bloque('PreguntasInterna', {
      titulo: textoPlano('Título'),
      intro: parrafoPlano('Introducción'),
      preguntas: {
        type: 'array',
        label: 'Preguntas',
        getItemSummary: (item: { pregunta?: string }) => item.pregunta || 'Pregunta nueva',
        defaultItemProps: { pregunta: '', respuesta: '' },
        arrayFields: { pregunta: textoPlano('Pregunta'), respuesta: parrafoPlano('Respuesta') },
      },
      imagen: imagen('Foto a la izquierda (opcional)'),
      alt,
      video: video('Video a la derecha (opcional)'),
      poster: imagen('Portada del video (opcional)'),
      ancla,
    }),
    CierreInterna: bloque('CierreInterna', {
      titulo: textoPlano('Título'),
      texto: parrafoPlano('Texto'),
      boton: texto('Texto del botón'),
      accion: {
        type: 'radio',
        label: 'El botón',
        options: [
          { label: 'Abre WhatsApp', value: 'whatsapp' },
          { label: 'Lleva a agendar', value: 'agendar' },
        ],
      },
      video: video('Video a la derecha (opcional)'),
      poster: imagen('Portada del video (opcional)'),
      videoEtiqueta: textoPlano('Etiqueta sobre el video (opcional)'),
      videoTitulo: textoPlano('Frase sobre el video (opcional)'),
      ancla,
    }),

    Texto: bloque('Texto', {
      titulo: texto('Título'),
      texto: parrafo('Texto'),
      fondo,
      centrado: {
        type: 'radio',
        label: 'Alineación',
        options: [
          { label: 'Izquierda', value: 'no' },
          { label: 'Centrado', value: 'si' },
        ],
      },
      tipoBoton,
      boton: texto('Texto del botón'),
    }),
    TextoImagen: bloque('TextoImagen', {
      titulo: texto('Título'),
      texto: parrafo('Texto'),
      imagen: imagen('Foto'),
      alt,
      lado: {
        type: 'radio',
        label: 'Foto a la',
        options: [
          { label: 'Izquierda', value: 'izquierda' },
          { label: 'Derecha', value: 'derecha' },
        ],
      },
      fondo,
      tipoBoton,
      boton: texto('Texto del botón'),
    }),
    Imagen: bloque('Imagen', {
      imagen: imagen('Foto'),
      alt,
      pie: texto('Pie de foto (opcional)'),
      formato: {
        type: 'select',
        label: 'Formato',
        options: [
          { label: 'Panorámica (16:9)', value: '16:9' },
          { label: 'Horizontal (3:2)', value: '3:2' },
          { label: 'Cuadrada (1:1)', value: '1:1' },
          { label: 'Vertical (4:5)', value: '4:5' },
        ],
      },
    }),
    Video: bloque('Video', {
      titulo: texto('Título (opcional)'),
      video: video('Video'),
      poster: imagen('Portada (opcional)'),
    }),
    Llamada: bloque('Llamada', {
      titulo: texto('Título'),
      texto: parrafo('Texto'),
      tipoBoton,
      boton: texto('Texto del botón'),
    }),
  },
}

/** Interfaz de Puck en español. */
export const diccionario = {
  'header-publish': 'Publicar',
  'header-undo': 'Deshacer',
  'header-redo': 'Rehacer',
  'header-toggle-leftsidebar': 'Mostrar u ocultar bloques',
  'header-toggle-rightsidebar': 'Mostrar u ocultar ajustes',
  'header-toggle-menubar': 'Mostrar u ocultar menú',
  'action-selectparent': 'Seleccionar contenedor',
  'action-drag': 'Arrastra para mover',
  'action-duplicate': 'Duplicar',
  'action-delete': 'Borrar',
  'label-page': 'Página',
  'label-component': 'Sección',
  'outline-empty': 'Sin secciones',
  'outline-item-collapse': 'Contraer',
  'outline-item-expand': 'Expandir',
  'outline-header-title': 'Orden de la página',
  'outline-header-collapseall': 'Contraer todo',
  'outline-item-duplicate': 'Duplicar',
  'outline-item-delete': 'Borrar',
  'drawer-category-collapse': 'Contraer {title}',
  'drawer-category-expand': 'Expandir {title}',
  'drawer-category-other': 'Otros',
  'canvas-noconfig': 'Sin configuración para {type}',
  'field-readonly': 'Solo lectura',
  'field-arrayitem-summary': 'Elemento {index}',
  'field-arrayitem-duplicate': 'Duplicar',
  'field-arrayitem-delete': 'Borrar',
  'field-external-selectdata': 'Elegir',
  'field-external-search': 'Buscar',
  'field-external-togglefilters': 'Filtros',
  'field-external-item': 'Elemento',
  'field-external-result-singular': '{count} resultado',
  'field-external-result-plural': '{count} resultados',
  'viewport-zoom-in': 'Acercar',
  'viewport-zoom-out': 'Alejar',
  'viewport-zoom-auto': '{zoom}% (automático)',
  'viewport-toggle-menu': 'Tamaño de pantalla',
  'viewport-switch': 'Ver en {label}',
  'viewport-switch-default': 'Cambiar tamaño de pantalla',
  'plugin-blocks': 'Bloques',
  'plugin-outline': 'Orden',
  'plugin-fields': 'Ajustes',
  'plugin-components': 'Bloques',
  'layout-maximize': 'Maximizar',
  'layout-minimize': 'Minimizar',
  'loader-loading': 'Cargando',
}

export const viewports = [
  { width: 390, height: 'auto' as const, label: 'Celular', icon: 'Smartphone' as const },
  { width: 820, height: 'auto' as const, label: 'Tableta', icon: 'Tablet' as const },
  { width: 1280, height: 'auto' as const, label: 'Computadora', icon: 'Monitor' as const },
]
