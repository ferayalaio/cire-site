/*
 * Editor de Cire (/admin): login y, adentro, el estudio (editor visual sobre
 * el sitio). Ver Estudio.tsx.
 */
import { useCallback, useEffect, useState } from 'react'
import { api, type Usuario } from './api'
import { Estudio } from './Estudio'
import { Login } from './Login'

export function App() {
  const [usuario, setUsuario] = useState<Usuario | null | 'cargando'>('cargando')

  useEffect(() => {
    api
      .sesion()
      .then((r) => setUsuario(r.usuario))
      .catch(() => setUsuario(null))
  }, [])

  const alSalir = useCallback(() => setUsuario(null), [])

  if (usuario === 'cargando') return <div className="grid min-h-dvh place-items-center bg-hueso text-ink/60">Cargando…</div>
  if (!usuario) return <Login alEntrar={setUsuario} />
  return <Estudio usuario={usuario} alSalir={alSalir} />
}
