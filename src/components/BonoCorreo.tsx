import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Link, useLocation } from 'react-router-dom'
import { BONO, RUTAS_SIN_BONO, montoBono } from '../data/bono'
import { trackLead } from '../lib/analytics'
import { bonoPendiente, marcarBonoMostrado, marcarBonoRegistrado } from '../lib/bono'

/*
 * Cuadrito del bono por correo (lead magnet, dic/26).
 *
 * Aparece a los 6 segundos o al llegar a la mitad de la página, lo que pase
 * primero. NO es un intersticial: no tapa la página, no oscurece el fondo y
 * no le quita el foco a lo que la persona está leyendo. En el celular es una
 * tarjeta compacta abajo (título y un botón) que se abre al tocarla; Google
 * penaliza en móvil las ventanas que cubren el contenido, y casi todo el
 * tráfico de Meta Ads llega en el celular. En escritorio sale ya con el
 * formulario, en la esquina inferior izquierda (la derecha es del botón de
 * WhatsApp).
 *
 * El código NO se muestra en pantalla: llega solo por correo. Así el bono
 * vale un correo real, que es el punto de pedirlo.
 */

const RETRASO_MS = 6000

type Estado = 'formulario' | 'enviando' | 'listo'

function rutaPermitida(pathname: string): boolean {
  return !RUTAS_SIN_BONO.some((r) => pathname === r || pathname.startsWith(`${r}/`))
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function BonoCorreo() {
  const { pathname } = useLocation()
  const reducir = useReducedMotion()
  const [visible, setVisible] = useState(false)
  const [abierto, setAbierto] = useState(false)
  const [estado, setEstado] = useState<Estado>('formulario')
  const [errorMsg, setErrorMsg] = useState('')
  const [nombre, setNombre] = useState('')
  const [correo, setCorreo] = useState('')
  const disparado = useRef(false)
  const rutaRef = useRef(pathname)
  const id = useId()

  useEffect(() => {
    rutaRef.current = pathname
  }, [pathname])

  // Disparo: lo que pase primero entre el tiempo y la mitad de la página.
  useEffect(() => {
    if (!bonoPendiente()) return
    const mostrar = () => {
      if (disparado.current || !rutaPermitida(rutaRef.current)) return
      disparado.current = true
      marcarBonoMostrado()
      // En escritorio sale abierto; en el celular, compacto.
      setAbierto(window.matchMedia('(min-width: 640px)').matches)
      setVisible(true)
    }
    const timer = window.setTimeout(mostrar, RETRASO_MS)
    const alScroll = () => {
      const recorrido = document.documentElement.scrollHeight - window.innerHeight
      if (recorrido > 0 && window.scrollY / recorrido >= 0.5) mostrar()
    }
    window.addEventListener('scroll', alScroll, { passive: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('scroll', alScroll)
    }
  }, [])

  // Si navega a una página donde no va (comprar, legales), se esconde.
  const enPantalla = visible && rutaPermitida(pathname)

  useEffect(() => {
    if (!enPantalla) return
    const alTeclado = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVisible(false)
    }
    window.addEventListener('keydown', alTeclado)
    return () => window.removeEventListener('keydown', alTeclado)
  }, [enPantalla])

  /*
   * El logo animado del hero (HeroScroll, z-60) va por encima de todo para
   * pasar sobre la nav, y se transparentaba sobre el formulario. Mientras el
   * cuadrito está abierto se oculta donde se encimarían (index.css,
   * `.bono-abierto .hero-logo`).
   */
  useEffect(() => {
    if (!(enPantalla && abierto)) return
    const raiz = document.documentElement
    raiz.classList.add('bono-abierto')
    return () => raiz.classList.remove('bono-abierto')
  }, [enPantalla, abierto])

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const datos = new FormData(e.currentTarget)
    setErrorMsg('')
    setEstado('enviando')
    try {
      const res = await fetch('/api/bono/registro', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          nombre: nombre.trim(),
          correo: correo.trim(),
          acepta: datos.get('acepta') === 'on',
          empresa: datos.get('empresa') ?? '',
          origen: pathname,
        }),
      })
      const cuerpo = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) throw new Error(cuerpo.error || 'No pudimos mandar tu bono. Intenta de nuevo en un momento.')
      // El Lead se cuenta con el registro guardado, no con el clic.
      trackLead({ nombre: 'Bono por correo', categoria: 'general', sku: 'bono-correo' })
      marcarBonoRegistrado()
      setEstado('listo')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'No pudimos mandar tu bono. Intenta de nuevo en un momento.')
      setEstado('formulario')
    }
  }

  const titulo = `Un bono de ${montoBono()} para tu primer paquete`
  const primerNombre = nombre.trim().split(/\s+/)[0]

  return (
    <AnimatePresence>
      {enPantalla && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-labelledby={`${id}-titulo`}
          initial={reducir ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] } }}
          exit={reducir ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: 16, transition: { duration: 0.16 } }}
          /*
           * z-[52]: encima del botón flotante de WhatsApp (z-40) y del nav
           * (z-50), debajo del cintillo (z-53) y del menú móvil (z-55).
           */
          className="fixed inset-x-3 bottom-3 z-[52] rounded-card bg-white text-ciruela shadow-[0_18px_40px_-16px_rgba(43,27,30,0.45)] ring-1 ring-linea sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[400px]"
        >
          <button
            type="button"
            onClick={() => setVisible(false)}
            aria-label="Cerrar"
            className="absolute right-1.5 top-1.5 flex h-11 w-11 items-center justify-center rounded-btn text-ciruela/60 transition-colors hover:bg-rosa-satin hover:text-ciruela"
          >
            <CloseIcon />
          </button>

          {estado === 'listo' ? (
            <div className="p-5 sm:p-7" aria-live="polite">
              <h2 id={`${id}-titulo`} className="pr-10 font-display text-[1.5rem] font-medium leading-tight">
                Listo{primerNombre ? `, ${primerNombre}` : ''}.
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-neutral-700">
                Te mandamos tu bono a <span className="font-semibold text-ciruela">{correo.trim()}</span>. Si no lo
                ves en unos minutos, revisa las carpetas de Promociones o Spam.
              </p>
              <button
                type="button"
                onClick={() => setVisible(false)}
                className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-btn bg-ciruela px-6 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-blush-900 sm:w-auto"
              >
                Seguir viendo
              </button>
            </div>
          ) : !abierto ? (
            // Celular, primer vistazo: solo el gancho y un botón.
            <div className="flex items-center gap-3 p-4 pr-12">
              <div className="min-w-0 flex-1">
                <h2 id={`${id}-titulo`} className="font-display text-[1.125rem] font-medium leading-snug">
                  {titulo}
                </h2>
                <p className="mt-0.5 text-[13px] text-neutral-600">Te lo mandamos por correo.</p>
              </div>
              <button
                type="button"
                onClick={() => setAbierto(true)}
                className="inline-flex h-11 shrink-0 items-center rounded-btn bg-ciruela px-4 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-blush-900"
              >
                Lo quiero
              </button>
            </div>
          ) : (
            <form onSubmit={enviar} className="p-5 sm:p-7">
              <h2 id={`${id}-titulo`} className="pr-10 font-display text-[1.375rem] font-medium leading-tight sm:text-[1.5rem]">
                {titulo}
              </h2>
              <p className="mt-2 text-[15px] leading-relaxed text-neutral-700">
                Déjanos tu correo y te lo mandamos al instante. Vale {BONO.vigenciaDias} días {BONO.aplica}.
              </p>

              <div className="mt-4 space-y-3">
                <div>
                  <label htmlFor={`${id}-nombre`} className="block text-[14px] font-semibold">
                    Nombre
                  </label>
                  <input
                    id={`${id}-nombre`}
                    name="nombre"
                    type="text"
                    required
                    maxLength={80}
                    autoComplete="given-name"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    className="mt-1 h-12 w-full rounded-btn border border-linea bg-white px-4 text-[16px] text-ciruela outline-none transition-colors focus:border-magenta"
                  />
                </div>
                <div>
                  <label htmlFor={`${id}-correo`} className="block text-[14px] font-semibold">
                    Correo
                  </label>
                  <input
                    id={`${id}-correo`}
                    name="correo"
                    type="email"
                    required
                    maxLength={120}
                    autoComplete="email"
                    inputMode="email"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    className="mt-1 h-12 w-full rounded-btn border border-linea bg-white px-4 text-[16px] text-ciruela outline-none transition-colors focus:border-magenta"
                  />
                </div>

                {/* Campo trampa: invisible para personas, los bots lo llenan. */}
                <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
                  <label>
                    Empresa
                    <input name="empresa" type="text" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>

                <label className="flex items-start gap-3 py-1 text-[14px] leading-snug text-neutral-700">
                  <input
                    name="acepta"
                    type="checkbox"
                    required
                    className="mt-0.5 h-5 w-5 shrink-0 accent-[#4b1839]"
                  />
                  <span>
                    Acepto recibir promociones por correo. Consulta el{' '}
                    <Link to="/aviso-de-privacidad" className="font-semibold text-ciruela underline underline-offset-4">
                      aviso de privacidad
                    </Link>
                    .
                  </span>
                </label>
              </div>

              {errorMsg && (
                <p role="alert" className="mt-3 text-[14px] font-semibold text-blush-600">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={estado === 'enviando'}
                className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-btn bg-ciruela px-6 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-blush-900 disabled:opacity-70"
              >
                {estado === 'enviando' ? 'Enviando…' : 'Enviarme mi bono'}
              </button>

              <p className="mt-3 text-[12.5px] leading-snug text-neutral-500">{BONO.condiciones}</p>
            </form>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
