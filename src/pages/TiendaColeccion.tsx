import { useState } from 'react'
import { PageHeading } from '../components/PageShell'
import { WhatsAppCTA } from '../components/WhatsAppCTA'
import { ProductoCard } from '../components/tienda/ProductoCard'
import { GRIS } from '../components/tienda/estilo'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { CATALOGO, GRUPOS, useTiendaVisible } from '../lib/tienda'
import type { GrupoTienda } from '../lib/tienda'

/*
 * /tienda (dic/26): el catálogo, como una colección de Shopify (tema Dawn):
 * título, barra de "Filtrar" y "Ordenar por" con el conteo, y la rejilla.
 */

type Orden = 'destacados' | 'precio-asc' | 'precio-desc'

const SELECT =
  'h-10 cursor-pointer appearance-none rounded-[4px] border border-transparent bg-transparent pr-7 pl-1 text-[15px] text-[#121212] underline-offset-[3px] hover:underline focus:border-[#121212]'

function Flecha() {
  return (
    <svg viewBox="0 0 10 6" className="pointer-events-none absolute top-1/2 right-1.5 h-[6px] w-[10px] -translate-y-1/2" aria-hidden="true">
      <path d="m1 1 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  )
}

export function TiendaColeccion() {
  useDocumentMeta({
    title: 'Tienda: depilación láser por zona',
    description: 'Compra en línea tu paquete de depilación láser por zona, con una zona de regalo.',
    noindex: !CATALOGO.activa,
  })
  const visible = useTiendaVisible()
  const [grupo, setGrupo] = useState<GrupoTienda | ''>('')
  const [orden, setOrden] = useState<Orden>('destacados')

  const filtrados = grupo ? CATALOGO.productos.filter((p) => p.grupo === grupo) : CATALOGO.productos
  const productos =
    orden === 'destacados' ? filtrados : [...filtrados].sort((a, b) => (orden === 'precio-asc' ? a.precio - b.precio : b.precio - a.precio))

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
    <main className="shop bg-white">
      <div className="mx-auto max-w-[1200px] px-5 pt-[calc(6.5rem+var(--anuncio-h,0px))] pb-24 sm:px-12 sm:pt-[calc(8rem+var(--anuncio-h,0px))]">
        <h1 className="text-[32px] font-normal sm:text-[40px]">Depilación láser por zona</h1>
        <p className={`mt-3 max-w-[60ch] text-[15px] leading-relaxed ${GRIS}`}>
          Paquetes de 8 sesiones con láser diodo. {CATALOGO.regalo.activo && `${CATALOGO.regalo.titulo}.`}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-[15px]">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <label className="flex items-center gap-2">
              <span className={GRIS}>Filtrar:</span>
              <span className="relative">
                <select className={SELECT} value={grupo} onChange={(e) => setGrupo(e.target.value as GrupoTienda | '')}>
                  <option value="">Todas las zonas</option>
                  {GRUPOS.map((g) => (
                    <option key={g.slug} value={g.slug}>
                      {g.nombre}
                    </option>
                  ))}
                </select>
                <Flecha />
              </span>
            </label>
            <label className="flex items-center gap-2">
              <span className={GRIS}>Ordenar por:</span>
              <span className="relative">
                <select className={SELECT} value={orden} onChange={(e) => setOrden(e.target.value as Orden)}>
                  <option value="destacados">Destacados</option>
                  <option value="precio-asc">Precio, menor a mayor</option>
                  <option value="precio-desc">Precio, mayor a menor</option>
                </select>
                <Flecha />
              </span>
            </label>
          </div>
          <p className={GRIS} aria-live="polite">
            {productos.length} {productos.length === 1 ? 'producto' : 'productos'}
          </p>
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-4 lg:grid-cols-4">
          {productos.map((p) => (
            <ProductoCard key={p.slug} p={p} />
          ))}
        </ul>
      </div>
    </main>
  )
}
