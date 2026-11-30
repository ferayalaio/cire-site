/*
 * Estado del borrador del sitio: carga, autoguardado, publicar y recuperar
 * versiones. Lo comparten el editor visual y los paneles de precios.
 *
 * - Cada cambio se guarda solo como borrador después de un momento sin
 *   escribir. El sitio público no cambia hasta Publicar.
 * - Si otra persona guardó mientras tanto, el servidor rechaza el guardado
 *   (409) en lugar de pisarle los cambios.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { api, ErrorApi, type Contenido, type EstadoContenido, type Usuario } from './api'

export type EstadoGuardado = 'guardado' | 'pendiente' | 'guardando' | 'error'
export type Mensaje = { tipo: 'ok' | 'error'; texto: string } | null

const ESPERA_AUTOGUARDADO_MS = 1200

export function useBorrador(usuario: Usuario, alSalir: () => void) {
  const [estado, setEstado] = useState<EstadoContenido | null>(null)
  const [errorCarga, setErrorCarga] = useState<string | null>(null)
  const [borrador, setBorrador] = useState<Contenido>({})
  const [guardado, setGuardado] = useState<EstadoGuardado>('guardado')
  const [mensaje, setMensaje] = useState<Mensaje>(null)
  const [publicando, setPublicando] = useState(false)
  // Cambia al cargar o recuperar una versión: remonta el editor con los valores nuevos.
  const [revision, setRevision] = useState(0)

  const base = useRef<string | null>(null)
  const ultimo = useRef<Contenido>({})
  // Lo último que llegó del servidor: si `ultimo` es distinto, hubo cambios sin recargar.
  const inicial = useRef<Contenido>(ultimo.current)
  const temporizador = useRef<number | undefined>(undefined)
  const enCurso = useRef<Promise<void> | null>(null)

  useEffect(() => {
    /*
     * `vigente` descarta la respuesta de una carga que ya no aplica (React en
     * modo estricto monta dos veces; una respuesta lenta no debe pisar lo que
     * la persona ya editó). Y si ya hubo cambios, no se recarga encima.
     */
    let vigente = true
    api
      .contenido()
      .then((e) => {
        if (!vigente || ultimo.current !== inicial.current) return
        base.current = e.id
        ultimo.current = e.contenido
        inicial.current = e.contenido
        setEstado(e)
        setBorrador(e.contenido)
        setRevision((r) => r + 1)
      })
      .catch((e) => {
        if (!vigente) return
        if (e instanceof ErrorApi && e.status === 401) alSalir()
        else setErrorCarga(e instanceof Error ? e.message : 'No se pudo cargar el contenido.')
      })
    return () => {
      vigente = false
    }
  }, [alSalir])

  const guardarAhora = useCallback(async (): Promise<boolean> => {
    window.clearTimeout(temporizador.current)
    if (enCurso.current) await enCurso.current
    const contenido = ultimo.current
    let ok = true
    enCurso.current = (async () => {
      setGuardado('guardando')
      try {
        const r = await api.guardar(contenido, base.current)
        base.current = r.id
        setEstado((e) => (e ? { ...e, id: r.id, guardadoEn: r.guardadoEn, guardadoPor: usuario.usuario, pendiente: true } : e))
        setGuardado(ultimo.current === contenido ? 'guardado' : 'pendiente')
      } catch (e) {
        ok = false
        setGuardado('error')
        if (e instanceof ErrorApi && e.status === 401) alSalir()
        setMensaje({
          tipo: 'error',
          texto:
            e instanceof ErrorApi && e.status === 409
              ? 'Otra persona guardó cambios mientras editabas. Recarga la página para ver la versión más reciente (tus últimos cambios no se guardaron).'
              : e instanceof Error
                ? e.message
                : 'No se pudo guardar.',
        })
      }
    })()
    await enCurso.current
    enCurso.current = null
    return ok
  }, [alSalir, usuario.usuario])

  const cambiar = useCallback(
    (clave: string, valor: unknown) => {
      const nuevo = { ...ultimo.current, [clave]: valor }
      ultimo.current = nuevo
      setBorrador(nuevo)
      setGuardado('pendiente')
      window.clearTimeout(temporizador.current)
      temporizador.current = window.setTimeout(guardarAhora, ESPERA_AUTOGUARDADO_MS)
    },
    [guardarAhora],
  )

  useEffect(() => {
    const avisar = (e: BeforeUnloadEvent) => {
      if (guardado === 'pendiente' || guardado === 'guardando') e.preventDefault()
    }
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [guardado])

  async function publicar() {
    if (!confirm('¿Publicar los cambios? El sitio se actualiza en 1 a 2 minutos.')) return
    setPublicando(true)
    setMensaje(null)
    try {
      if (guardado !== 'guardado' && !(await guardarAhora())) return
      const r = await api.publicar(base.current)
      setEstado((e) => (e ? { ...e, publicadoEn: r.publicadoEn, publicadoPor: usuario.usuario, pendiente: false } : e))
      setMensaje(
        r.deploy === 'ok'
          ? { tipo: 'ok', texto: 'Publicado. El sitio se actualiza en 1 a 2 minutos; después recarga la página del sitio para ver los cambios.' }
          : r.deploy === 'sin-hook'
            ? { tipo: 'ok', texto: 'Guardado como publicado. En este entorno de prueba no se actualiza el sitio en línea.' }
            : { tipo: 'error', texto: 'Se guardó la versión, pero no se pudo actualizar el sitio. Vuelve a intentar en un momento.' },
      )
    } catch (e) {
      setMensaje({ tipo: 'error', texto: e instanceof Error ? e.message : 'No se pudo publicar.' })
    } finally {
      setPublicando(false)
    }
  }

  async function restaurar(id: string) {
    await guardarAhora()
    const r = await api.restaurar(id)
    base.current = r.id
    ultimo.current = r.contenido
    setBorrador(r.contenido)
    setEstado((e) => (e ? { ...e, id: r.id, guardadoEn: r.guardadoEn, pendiente: true } : e))
    setGuardado('guardado')
    setRevision((n) => n + 1)
    setMensaje({ tipo: 'ok', texto: 'Versión recuperada como borrador. Revísala y dale Publicar cuando esté lista.' })
  }

  async function salir() {
    if (guardado !== 'guardado') await guardarAhora()
    await api.logout().catch(() => {})
    alSalir()
  }

  const hayPendiente = Boolean(estado?.pendiente) || guardado !== 'guardado'

  return {
    estado,
    errorCarga,
    borrador,
    guardado,
    mensaje,
    setMensaje,
    publicando,
    revision,
    hayPendiente,
    cambiar,
    publicar,
    restaurar,
    salir,
  }
}

export type Borrador = ReturnType<typeof useBorrador>
