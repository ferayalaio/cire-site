/*
 * Lo que rodea a los bloques de una página: nada en el inicio; en las páginas
 * internas, el encabezado de PageShell (migas, título, intro, foto) con el
 * título y la intro editables. Lo usan el sitio público (RenderPagina) y la
 * raíz del editor, así lo que se ve al editar es lo que se publica.
 */
import type { ReactNode } from 'react'
import { PageShell } from '../components/PageShell'
import { ContextoMarco } from './contexto'
import { paginaEditable } from './paginas'

interface Props {
  ruta: string
  titulo?: string
  intro?: string
  children: ReactNode
}

export function MarcoPagina({ ruta, titulo, intro, children }: Props) {
  const encabezado = paginaEditable(ruta)?.encabezado
  if (!encabezado) return <ContextoMarco.Provider value="inicio">{children}</ContextoMarco.Provider>

  // Página con portada propia (HIFU): mismo contenedor que PageShell, sin su encabezado.
  if (encabezado.propio) {
    return (
      <ContextoMarco.Provider value="interna">
        <main className="mx-auto max-w-6xl px-6 pt-[calc(6.5rem+var(--anuncio-h,0px))] sm:px-10 sm:pt-[calc(8.5rem+var(--anuncio-h,0px))]">
          {children}
          <div className="h-20 sm:h-28" aria-hidden="true" />
        </main>
      </ContextoMarco.Provider>
    )
  }

  return (
    <ContextoMarco.Provider value="interna">
      <PageShell
        title={titulo || encabezado.titulo}
        intro={intro ?? encabezado.intro}
        compact={encabezado.compacto}
        breadcrumbs={encabezado.migas}
        media={encabezado.media?.()}
      >
        {/*
         * Cada sección trae `mt-20 sm:mt-28` (así se pueden reordenar). Este
         * margen negativo anula el de la primera para que arranque donde
         * siempre: a la distancia que ya pone PageShell. `flow-root` evita que
         * los márgenes se colapsen entre sí y cambien la cuenta.
         */}
        <div className="-mt-20 flow-root sm:-mt-28">{children}</div>
        <div className="h-20 sm:h-28" aria-hidden="true" />
      </PageShell>
    </ContextoMarco.Provider>
  )
}
