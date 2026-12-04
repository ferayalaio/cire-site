import { Link } from 'react-router-dom'
import { PageShell } from '../components/PageShell'
import { MARCA } from '../data/marca'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { CATALOGO } from '../lib/tienda'

/*
 * Términos de compra en línea y política de devolución (dic/26).
 *
 * BORRADOR redactado como propuesta: lo tiene que revisar un abogado o el
 * contador antes de activar la tienda. Mientras la tienda esté apagada
 * (`TIENDA.activa`), la página dice que es borrador y no se indexa.
 */

export function Terminos() {
  const borrador = !CATALOGO.activa
  useDocumentMeta({
    title: 'Términos de compra y política de devolución',
    description: `Condiciones de compra en línea de paquetes de depilación láser en ${MARCA.nombre}.`,
    noindex: borrador,
  })
  const anticipo = CATALOGO.anticipo.toLocaleString('es-MX')

  return (
    <PageShell title="Términos de compra y política de devolución" breadcrumbs={[{ label: 'Inicio', to: '/' }]}>
      {borrador && (
        <p className="mb-8 rounded-card bg-lila px-5 py-4 text-[15px] font-semibold text-ciruela">
          Borrador pendiente de revisión legal. No está publicado para clientas.
        </p>
      )}
      <div className="max-w-[70ch] space-y-8 pb-24 text-[16px] leading-relaxed text-neutral-700 [&_h2]:mb-2 [&_h2]:text-[22px] [&_h2]:text-ink">
        <section>
          <h2>1. Qué compras</h2>
          <p>
            Cada zona es un paquete de sesiones de depilación láser (8 sesiones, salvo que se indique otra cantidad) que se
            realizan en la sucursal que elegiste al comprar. El paquete es personal e intransferible.
          </p>
        </section>
        <section>
          <h2>2. Formas de pago</h2>
          <p>
            El pago se procesa a través de Mercado Pago. Pagas el paquete completo, con meses sin intereses hasta{' '}
            {CATALOGO.msiMaximo} meses en tarjetas participantes
            {CATALOGO.permitirAnticipo
              ? `, o lo apartas con un anticipo de $${anticipo} MXN y pagas el resto en la sucursal antes o durante tu primera sesión`
              : ''}
            . El precio que pagaste en línea se respeta aunque después cambien las tarifas.
          </p>
        </section>
        <section>
          <h2>3. Zona de regalo</h2>
          <p>
            Cuando hay una promoción de regalo vigente, la zona de regalo se entrega con el mismo número de sesiones que el
            paquete comprado, en la misma sucursal. No es canjeable por dinero ni por otra zona y, si se devuelve la compra, el
            regalo se cancela.
          </p>
        </section>
        <section>
          <h2>4. Vigencia y agenda</h2>
          <p>
            El paquete tiene una vigencia de {CATALOGO.vigenciaMeses} meses a partir de la fecha de compra. Tu primera
            sesión se agenda por WhatsApp con tu folio. Para cancelar o cambiar una cita avísanos con al menos 24 horas de
            anticipación; si no te presentas sin avisar, la sesión se cuenta como tomada.
          </p>
        </section>
        <section>
          <h2>5. Valoración y devolución si no eres candidata</h2>
          <p>
            En tu primera visita una especialista revisa tu tipo de piel y vello. Si determina que el tratamiento no es
            adecuado para ti, te devolvemos el 100% de lo que pagaste.
          </p>
        </section>
        <section>
          <h2>6. Cancelación y devolución</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Puedes cancelar tu compra y recibir la devolución completa dentro de los 5 días hábiles siguientes a la compra,
              siempre que no hayas tomado ninguna sesión.
            </li>
            <li>Una vez iniciado el tratamiento, no hay devolución de las sesiones tomadas.</li>
            {CATALOGO.permitirAnticipo && <li>El anticipo se aplica al precio del paquete y sigue las mismas reglas de cancelación.</li>}
            <li>
              Las devoluciones se hacen al mismo medio de pago, a través de Mercado Pago, en un plazo de hasta 10 días
              hábiles desde que se aprueban.
            </li>
          </ul>
          <p className="mt-3">Para solicitar una cancelación escríbenos por WhatsApp con tu folio.</p>
        </section>
        <section>
          <h2>7. Resultados</h2>
          <p>
            La depilación láser logra una reducción del vello, pero no garantiza eliminarlo al 100%. Los resultados varían en
            cada persona y algunos vellos pueden requerir sesiones de mantenimiento, que no están incluidas en el paquete.
          </p>
        </section>
        <section>
          <h2>8. Datos personales</h2>
          <p>
            Los datos que nos das al comprar se tratan conforme a nuestro{' '}
            <Link to="/aviso-de-privacidad" className="font-semibold text-ink underline underline-offset-4">
              aviso de privacidad
            </Link>
            . Cire no recibe ni guarda los datos de tu tarjeta: el pago lo procesa Mercado Pago.
          </p>
        </section>
      </div>
    </PageShell>
  )
}
