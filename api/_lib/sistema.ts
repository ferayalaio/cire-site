/*
 * Copia de cada registro del bono al sistema de Cire (cire-sistema, Supabase):
 * tabla leads_bono, que se ve en Clientas → Lead magnet. Se llama a la función
 * `lead-bono`, que solo sabe escribir en esa tabla.
 *
 * Variables (Vercel, Production y Preview):
 *   SISTEMA_LEADS_URL  https://<proyecto>.supabase.co/functions/v1/lead-bono
 *   SISTEMA_LEADS_KEY  mismo valor que el secreto LEADS_KEY de la función.
 *
 * Nunca rompe el registro: si el sistema no responde, el bono igual se manda
 * (la lista de Resend es la que manda) y solo queda el aviso en el log.
 */
type Aviso =
  | { accion: 'registro'; correo: string; nombre: string; codigo: string; vence: string; origen: string }
  | { accion: 'baja'; correo: string }

export async function avisarSistema(datos: Aviso): Promise<void> {
  const url = process.env.SISTEMA_LEADS_URL
  const clave = process.env.SISTEMA_LEADS_KEY
  if (!url || !clave) return
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-key': clave },
      body: JSON.stringify(datos),
      signal: AbortSignal.timeout(4_000),
    })
    if (!res.ok) console.error('[bono] sistema', res.status, (await res.text()).slice(0, 200))
  } catch (e) {
    console.error('[bono] sistema', e)
  }
}
