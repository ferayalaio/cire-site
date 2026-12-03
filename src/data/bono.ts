/*
 * Bono por correo (lead magnet, dic/26). ÚNICO archivo de configuración: lo
 * leen el cuadrito del sitio (components/BonoCorreo.tsx) y las funciones del
 * servidor (api/bono/*), así que no importa nada: tiene que poder cargarse en
 * el navegador y en Node sin arrastrar React ni `import.meta.env`.
 *
 * Para cambiar el monto, la vigencia o las condiciones, se editan estos
 * valores y se publica; el diseño no se toca.
 */

export const BONO = {
  /**
   * Apagado por defecto. Con `false` el cuadrito solo se ve en los
   * navegadores que entraron con `?bono=1` (vista previa del equipo) y el
   * cintillo del 10% sigue como hoy. Con `true` se ve para todas y el
   * cintillo se quita.
   */
  activo: false,

  /** Monto del bono en pesos. */
  monto: 200,

  /** Días que vale el código desde que llega el correo. */
  vigenciaDias: 15,

  /** A qué aplica, en una frase que completa "Bono de $200 …". */
  aplica: 'en tu primer paquete de depilación láser',

  /** Letra chica, en el cuadrito y en el correo. PENDIENTE de validar con la dueña. */
  condiciones: 'Un bono por persona. No acumulable con otras promociones.',

  /** Prefijo del código (CIRE200-7K4Q). */
  prefijo: 'CIRE',
} as const

/** "$200", sin decimales, como en el resto del sitio. */
export function montoBono(): string {
  return `$${BONO.monto.toLocaleString('es-MX')}`
}

/** El mensaje que se prellena en WhatsApp al usar el bono. */
export function mensajeBonoWhatsApp(codigo: string): string {
  return `Hola, quiero usar mi bono de ${montoBono()} de descuento. Mi código es ${codigo}`
}

/*
 * Rutas donde el cuadrito nunca sale: el embudo de compra, las páginas
 * legales y el portal. Se compara por prefijo, así que `/tienda` cubre
 * también `/tienda/lo-que-sea`.
 */
export const RUTAS_SIN_BONO = [
  '/comprar',
  '/tienda',
  '/aviso-de-privacidad',
  '/terminos-y-condiciones',
  '/admin',
]
