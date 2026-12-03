/*
 * Tienda en línea (dic/26): configuración de la venta directa en el sitio.
 *
 * Todo lo que el negocio puede querer mover sin tocar código vive acá y es
 * editable desde el portal con la clave `tienda`. Los PRECIOS no viven acá:
 * se cobran los mismos de data/precios.ts (y la promo de temporada si está
 * vigente), calculados por lib/precios.ts igual que en las páginas.
 *
 * VALORES PROVISIONALES — pendientes de que la dueña los confirme:
 * - `anticipo`: $500 es un ejemplo (y hoy está apagado, ver `permitirAnticipo`).
 * - `regalo.zonas`: zonas chicas (≤ $1,800 hoy) como propuesta.
 * - `vigenciaMeses`: 18 meses como propuesta.
 */
import { editableObjeto } from '../content/editable'

export const TIENDA = editableObjeto('tienda', {
  /**
   * `false` = los botones "Comprar" no se ven en el sitio público. El equipo
   * puede ver la tienda igual entrando una vez a cualquier página con
   * `?tienda=1` (queda recordado en ese navegador; `?tienda=0` lo quita).
   */
  activa: false,

  /**
   * Apartar con anticipo y pagar el resto en sucursal. Apagado (dic/26): en
   * línea se paga el paquete completo. Con anticipo la cita quedaba "pagada"
   * en la agenda aunque faltara el resto, y las devoluciones parciales se
   * complican. Para volver a ofrecerlo: `true` y ajustar `anticipo`.
   */
  permitirAnticipo: false,

  /** Monto fijo del anticipo en MXN (solo con `permitirAnticipo`). */
  anticipo: 500,

  /** Máximo de meses sin intereses en pago completo (el negocio paga la comisión). */
  msiMaximo: 6,

  /** Meses de vigencia del paquete desde la compra (va en términos y confirmación). */
  vigenciaMeses: 18,

  /** Máximo de zonas por pedido. */
  maxZonas: 6,

  regalo: {
    activo: true,
    titulo: 'Compra una zona y te regalamos otra',
    detalle: 'Elige una zona de regalo con su paquete completo de sesiones. Un regalo por compra.',
    /** Slugs de data/precios.ts (ZONAS) que se pueden elegir de regalo. */
    zonas: ['axilas', 'bigote', 'manos', 'pies', 'pezones'] as string[],
  },
})
