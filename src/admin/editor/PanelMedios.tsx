/*
 * Pestaña "Fotos y videos" del editor: toda la multimedia que usa la página
 * abierta (la recolecta el lienzo al pintarse, ver src/content/medios.tsx),
 * con su miniatura, "Cambiar" y "Volver a la original".
 *
 * Complementa los campos de foto de cada bloque: acá aparecen también las que
 * están dentro de secciones con precios, la cuadrícula de zonas, el logo, los
 * videos de sesión, etc.
 */
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { urlFoto } from '../../bloques/Foto'
import type { MedioUsado } from '../../content/medios'
import { Biblioteca } from './CampoMedio'

const esVideo = (url: string) => /\.(mp4|webm|mov)(\?|$)/i.test(url)

/** Nombre legible a partir de la ruta: "zonas/axilas.jpg" → "Zonas · axilas". */
function nombreDe(m: MedioUsado): string {
  if (m.descripcion) return m.descripcion
  const limpio = m.clave.replace(/^\//, '').replace(/\.[a-z0-9]+$/i, '')
  const partes = limpio.split('/')
  const archivo = (partes.pop() ?? '').replace(/[-_]/g, ' ')
  const carpeta = partes.pop()
  return carpeta ? `${carpeta.charAt(0).toUpperCase()}${carpeta.slice(1)} · ${archivo}` : archivo
}

function Miniatura({ url, tipo }: { url: string | undefined; tipo: 'imagen' | 'video' }) {
  if (!url || !/^(https?:)?\//.test(url)) {
    return <div className="grid h-full place-items-center px-1 text-center text-[11px] leading-tight text-neutral-500">Pendiente</div>
  }
  if (tipo === 'video' || esVideo(url)) return <video src={url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
  return <img src={url} alt="" loading="lazy" className="h-full w-full object-cover" />
}

export function PanelMedios({
  usados,
  reemplazos,
  alCambiar,
}: {
  usados: MedioUsado[]
  reemplazos: Record<string, string>
  alCambiar: (clave: string, url: string | null) => void
}) {
  const [eligiendo, setEligiendo] = useState<MedioUsado | null>(null)
  const [filtro, setFiltro] = useState<'todo' | 'imagen' | 'video'>('todo')

  const lista = usados.filter((m) => filtro === 'todo' || m.tipo === filtro)

  return (
    <div className="flex flex-col gap-3 p-3">
      <p className="px-1 text-[13px] leading-snug text-neutral-600">
        Todas las fotos y videos de esta página. Toca uno para cambiarlo; el cambio se ve en la página al momento.
      </p>
      <div className="flex gap-1 rounded-lg bg-neutral-100 p-1 text-[12.5px] font-semibold">
        {(
          [
            ['todo', 'Todo'],
            ['imagen', 'Fotos'],
            ['video', 'Videos'],
          ] as const
        ).map(([v, t]) => (
          <button
            key={v}
            type="button"
            onClick={() => setFiltro(v)}
            className={`flex-1 rounded-md py-1.5 ${filtro === v ? 'bg-white text-ink shadow-sm' : 'text-neutral-600'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {lista.length === 0 ? (
        <p className="px-1 py-6 text-center text-[13px] text-neutral-500">Cargando la página…</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {lista.map((m) => {
            const reemplazo = reemplazos[m.clave]
            const url = reemplazo ?? (m.tipo === 'video' ? m.clave : urlFoto(m.clave))
            return (
              <li key={m.clave} className="flex items-center gap-3 rounded-lg border border-black/10 bg-white p-2">
                <button
                  type="button"
                  onClick={() => setEligiendo(m)}
                  className="size-14 shrink-0 overflow-hidden rounded-md bg-neutral-100"
                  aria-label={`Cambiar ${nombreDe(m)}`}
                >
                  <Miniatura url={url} tipo={m.tipo} />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-ink" title={nombreDe(m)}>
                    {nombreDe(m)}
                  </p>
                  <p className="text-[12px] text-neutral-500">
                    {m.tipo === 'video' ? 'Video' : 'Foto'}
                    {reemplazo ? ' · cambiada' : ''}
                  </p>
                  <div className="mt-1 flex gap-3 text-[12.5px] font-semibold">
                    <button type="button" className="text-magenta hover:underline" onClick={() => setEligiendo(m)}>
                      Cambiar
                    </button>
                    {reemplazo && (
                      <button type="button" className="text-neutral-600 hover:underline" onClick={() => alCambiar(m.clave, null)}>
                        Volver a la original
                      </button>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {eligiendo &&
        createPortal(
          <Biblioteca
            tipo={eligiendo.tipo}
            alCerrar={() => setEligiendo(null)}
            alElegir={(url) => {
              alCambiar(eligiendo.clave, url)
              setEligiendo(null)
            }}
          />,
          document.body,
        )}
    </div>
  )
}
