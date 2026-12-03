/*
 * Cuándo se muestra el cuadrito del bono por correo (data/bono.ts).
 *
 * - Se ve si `BONO.activo` está en true, o si este navegador entró con
 *   `?bono=1` (vista previa del equipo, mismo patrón que `?tienda=1`).
 *   `?bono=0` apaga la vista previa.
 * - Sale UNA vez: al mostrarse se guarda la fecha y no vuelve en 30 días,
 *   la cierren o no. Quien ya se registró no lo vuelve a ver nunca.
 * - En la vista previa, cada `?bono=1` borra esa memoria para que el equipo
 *   pueda verlo las veces que quiera.
 *
 * Todo vive en localStorage (y no en sessionStorage): la regla de los 30
 * días es del dispositivo, no de la visita. En el prerender nada de esto
 * corre y el HTML público nunca trae el cuadrito.
 */
import { BONO } from '../data/bono'

const CLAVE_VISTA = 'cire_bono_vista'
const CLAVE_MOSTRADO = 'cire_bono_mostrado'
const CLAVE_REGISTRADO = 'cire_bono_registrado'
const DIAS_SIN_REPETIR = 30

export function bonoEncendido(): boolean {
  if (BONO.activo) return true
  if (typeof window === 'undefined') return false
  try {
    const q = new URLSearchParams(window.location.search).get('bono')
    if (q === '1') {
      localStorage.setItem(CLAVE_VISTA, '1')
      localStorage.removeItem(CLAVE_MOSTRADO)
      localStorage.removeItem(CLAVE_REGISTRADO)
    }
    if (q === '0') localStorage.removeItem(CLAVE_VISTA)
    return localStorage.getItem(CLAVE_VISTA) === '1'
  } catch {
    return false
  }
}

/** ¿Toca mostrarlo en este dispositivo? */
export function bonoPendiente(): boolean {
  try {
    if (localStorage.getItem(CLAVE_REGISTRADO)) return false
    const mostrado = Number(localStorage.getItem(CLAVE_MOSTRADO) ?? 0)
    return Date.now() - mostrado > DIAS_SIN_REPETIR * 86_400_000
  } catch {
    // Sin localStorage (Safari privado) no hay cómo recordar el cierre: mejor
    // no mostrarlo que mostrarlo en cada página.
    return false
  }
}

export function marcarBonoMostrado(): void {
  try {
    localStorage.setItem(CLAVE_MOSTRADO, String(Date.now()))
  } catch {
    /* ver bonoPendiente */
  }
}

export function marcarBonoRegistrado(): void {
  try {
    localStorage.setItem(CLAVE_REGISTRADO, String(Date.now()))
  } catch {
    /* ver bonoPendiente */
  }
}
