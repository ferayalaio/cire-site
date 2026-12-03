import { useState } from 'react'
import { PageHeading } from '../components/PageShell'
import { WhatsAppCTA } from '../components/WhatsAppCTA'
import { ProductoCard } from '../components/tienda/ProductoCard'
import { CuponPromo } from '../components/ZonasGrid'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { CATALOGO, GRUPOS, useTiendaVisible } from '../lib/tienda'
import type { GrupoTienda } from '../lib/tienda'

/*
 * /tienda (dic/26): el catálogo, como una colección de Shopify. Filtros por
 * parte del cuerpo y una rejilla de zonas con "Agregar al carrito".
 */
export function TiendaColeccion() {
  useDocumentMeta({
    title: 'Tienda: depilación láser por zona',
    description: 'Compra en línea tu paquete de depilación láser por zona, con una zona de regalo.',
    noindex: !CATALOGO.activa,
  })
  const visible = useTiendaVisible()
  const [grupo, setGrupo] = useState<GrupoTienda | null>(null)
  const productos = grupo ? CATALOGO.productos.filter((p) => p.grupo === grupo) : CATALOGO.productos

  if (!visible) {
    return (
      <main className="mx-auto max-w-3xl px-6 pt-[calc(8rem+var(--anuncio-h,0px))] pb-24 sm:px-10">
        <PageHeading>Muy pronto podrás comprar en línea</PageHeading>
        <p className="mt-5 text-[17px] text-neutral-700">Mientras tanto, escríbenos y te ayudamos a elegir tu paquete.</p>
        <WhatsAppCTA className="mt-8" context={{ sku: 'tienda-pronto', nombre: 'los paquetes por zona', categoria: 'laser', placement: 'seccion', articulo: 'los' }} />
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-6xl px-6 pt-[calc(6.5rem+var(--anuncio-h,0px))] pb-24 sm:px-10 sm:pt-[calc(8.5rem+var(--anuncio-h,0px))]">
      <PageHeading>Tienda</PageHeading>
      <p className="mt-4 max-w-[60ch] text-[17px] text-neutral-700">
        Paquetes de 8 sesiones de láser diodo por zona. Compra en línea y agenda tu primera sesión por WhatsApp.
      </p>
      {CATALOGO.regalo.activo && <CuponPromo nombre={CATALOGO.regalo.titulo} hasta="en línea" className="mt-6" />}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-linea py-3">
        <div role="group" aria-label="Filtrar por zona" className="flex flex-wrap gap-2">
          {[{ slug: null, nombre: 'Todas' }, ...GRUPOS].map((g) => {
            const activo = grupo === g.slug
            return (
              <button
                key={g.nombre}
                type="button"
                aria-pressed={activo}
                onClick={() => setGrupo(g.slug as GrupoTienda | null)}
                className={`min-h-10 rounded-btn px-4 text-[14px] font-semibold transition-colors ${
                  activo ? 'bg-ink text-white' : 'border border-linea bg-white text-ink hover:border-ink/40'
                }`}
              >
                {g.nombre}
              </button>
            )
          })}
        </div>
        <p className="text-[14px] text-neutral-600" aria-live="polite">
          {productos.length} {productos.length === 1 ? 'zona' : 'zonas'}
        </p>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
        {productos.map((p) => (
          <ProductoCard key={p.slug} p={p} />
        ))}
      </ul>
    </main>
  )
}
