/*
 * Campo de foto o video para el panel del editor: miniatura, "Cambiar"
 * (abre la biblioteca, donde también se sube) y "Volver a la original".
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { urlFoto } from '../../bloques/Foto'
import { api, type Medio } from '../api'

const esVideo = (url: string) => /\.(mp4|webm|mov)(\?|$)/i.test(url)

export function CampoMedio({
  valor,
  alCambiar,
  original,
  tipo = 'imagen',
}: {
  valor: string
  alCambiar: (v: string) => void
  original?: string
  tipo?: 'imagen' | 'video'
}) {
  const [abierto, setAbierto] = useState(false)
  const url = valor ? urlFoto(valor) : ''
  // Ruta del manifiesto cuya foto todavía no se sube al repo: en el sitio sale "Imagen pendiente".
  const pendiente = Boolean(url) && !/^(https?:)?\//.test(url)

  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-hidden rounded-lg border border-black/10 bg-neutral-100" style={{ aspectRatio: '16 / 10' }}>
        {!url || pendiente ? (
          <div className="grid h-full place-items-center px-3 text-center text-[13px] text-neutral-500">
            {pendiente ? 'Foto pendiente: elige una para que se vea en el sitio' : `Sin ${tipo === 'video' ? 'video' : 'foto'}`}
          </div>
        ) : esVideo(url) ? (
          <video src={url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
        ) : (
          <img src={url} alt="" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setAbierto(true)}
          className="rounded-md bg-ink px-3 py-1.5 text-[13px] font-semibold text-white hover:bg-ink-soft"
        >
          Cambiar {tipo === 'video' ? 'video' : 'foto'}
        </button>
        {original !== undefined && valor !== original && (
          <button
            type="button"
            onClick={() => alCambiar(original)}
            className="rounded-md border border-black/15 px-3 py-1.5 text-[13px] font-semibold text-neutral-700 hover:bg-neutral-50"
          >
            Volver a la original
          </button>
        )}
        {tipo === 'video' && valor && (
          <button
            type="button"
            onClick={() => alCambiar('')}
            className="rounded-md border border-black/15 px-3 py-1.5 text-[13px] font-semibold text-neutral-700 hover:bg-neutral-50"
          >
            Quitar
          </button>
        )}
      </div>
      {abierto &&
        createPortal(
          <Biblioteca
            tipo={tipo}
            alCerrar={() => setAbierto(false)}
            alElegir={(u) => {
              alCambiar(u)
              setAbierto(false)
            }}
          />,
          document.body,
        )}
    </div>
  )
}

export function Biblioteca({ tipo, alElegir, alCerrar }: { tipo: 'imagen' | 'video'; alElegir: (url: string) => void; alCerrar: () => void }) {
  const [medios, setMedios] = useState<Medio[] | null>(null)
  const [subiendo, setSubiendo] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [youtube, setYoutube] = useState('')
  const input = useRef<HTMLInputElement>(null)

  const cargar = useCallback(() => {
    api
      .medios()
      .then((r) => setMedios(r.medios.filter((m) => (tipo === 'video' ? esVideo(m.url) : !esVideo(m.url)))))
      .catch((e: Error) => setError(e.message))
  }, [tipo])
  useEffect(cargar, [cargar])

  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && alCerrar()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [alCerrar])

  async function subir(archivos: FileList | null) {
    const archivo = archivos?.[0]
    if (!archivo) return
    setError(null)
    setSubiendo(0)
    try {
      const r = await api.subir(archivo, setSubiendo)
      alElegir(r.url)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo subir.')
    } finally {
      setSubiendo(null)
    }
  }

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/40 p-4" onMouseDown={(e) => e.target === e.currentTarget && alCerrar()}>
      <div role="dialog" aria-modal="true" aria-label="Biblioteca" className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <header className="flex items-center gap-3 border-b border-black/10 px-5 py-4">
          <h2 className="flex-1 text-[18px] font-semibold text-ink">{tipo === 'video' ? 'Elige un video' : 'Elige una foto'}</h2>
          <button type="button" onClick={alCerrar} className="rounded-md px-2 py-1 text-[20px] leading-none text-neutral-500 hover:bg-neutral-100" aria-label="Cerrar">
            ×
          </button>
        </header>

        <div className="flex flex-col gap-4 overflow-y-auto p-5">
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              subir(e.dataTransfer.files)
            }}
            className="flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed border-black/15 px-6 py-7 text-center hover:border-magenta/60"
          >
            <span className="text-[15px] font-semibold text-ink">
              {subiendo !== null ? `Subiendo… ${Math.round(subiendo)}%` : `Sube ${tipo === 'video' ? 'un video nuevo (MP4)' : 'una foto nueva'}`}
            </span>
            <span className="text-[13px] text-neutral-500">Arrástrala aquí o toca para elegirla de tu computadora o celular.</span>
            <input
              ref={input}
              type="file"
              accept={tipo === 'video' ? 'video/mp4,video/webm,video/quicktime' : 'image/*'}
              className="sr-only"
              disabled={subiendo !== null}
              onChange={(e) => subir(e.target.files)}
            />
          </label>

          {tipo === 'video' && (
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                if (youtube.trim()) alElegir(youtube.trim())
              }}
            >
              <input
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
                placeholder="O pega un enlace de YouTube"
                className="flex-1 rounded-lg border border-black/15 px-3 py-2 text-[14px]"
              />
              <button type="submit" className="rounded-lg bg-ink px-4 text-[14px] font-semibold text-white">
                Usar
              </button>
            </form>
          )}

          {error && <p className="rounded-lg bg-blush-50 px-3 py-2 text-[14px] text-blush-900">{error}</p>}

          {medios === null ? (
            <p className="text-[14px] text-neutral-500">Cargando biblioteca…</p>
          ) : medios.length === 0 ? (
            <p className="text-[14px] text-neutral-500">Todavía no hay {tipo === 'video' ? 'videos' : 'fotos'} en la biblioteca.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {medios.map((m) => (
                <li key={m.url}>
                  <button
                    type="button"
                    onClick={() => alElegir(m.url)}
                    className="group block w-full overflow-hidden rounded-lg border border-black/10 text-left focus-visible:outline-2 focus-visible:outline-magenta"
                  >
                    <div className="aspect-square bg-neutral-100">
                      {esVideo(m.url) ? (
                        <video src={m.url} muted playsInline preload="metadata" className="h-full w-full object-cover" />
                      ) : (
                        <img src={m.url} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
                      )}
                    </div>
                    <p className="truncate px-2 py-1.5 text-[12px] text-neutral-600">{m.nombre}</p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
