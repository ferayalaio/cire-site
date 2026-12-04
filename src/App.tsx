import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import { AvisoPrivacidad } from './pages/AvisoPrivacidad'
import { Blog } from './pages/Blog'
import { CuantasSesionesLaser } from './pages/blog/CuantasSesionesLaser'
import { Cera } from './pages/Cera'
import { CompraConfirmada } from './pages/CompraConfirmada'
import { Comprar } from './pages/Comprar'
import { Hifu } from './pages/Hifu'
import { Home } from './pages/Home'
import { Laser } from './pages/Laser'
import { LaserBikini } from './pages/LaserBikini'
import { LaserCuerpoCompleto } from './pages/LaserCuerpoCompleto'
import { LaserZonas } from './pages/LaserZonas'
import { OtrosServicios } from './pages/OtrosServicios'
import { OtrosServiciosCireSculpt } from './pages/OtrosServiciosCireSculpt'
import { OtrosServiciosMoldeoCorporal } from './pages/OtrosServiciosMoldeoCorporal'
import { OtrosServiciosPostOperatorio } from './pages/OtrosServiciosPostOperatorio'
import { PaginaNueva } from './pages/PaginaNueva'
import { PaqueteRedirect } from './pages/PaqueteRedirect'
import { Sucursal } from './pages/Sucursal'
import { Terminos } from './pages/Terminos'
import { TiendaColeccion } from './pages/TiendaColeccion'
import { TiendaProducto } from './pages/TiendaProducto'

/*
 * El árbol de rutas va separado del router para poder montarlo con dos routers
 * distintos: BrowserRouter en el navegador (App, abajo) y StaticRouter en el
 * prerender (entry-server.tsx).
 */
export function AppRoutes() {
  return (
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />

          {/* Núcleo del negocio: tres páginas propias de láser. */}
          <Route path="laser">
            <Route index element={<Laser />} />
            <Route path="zonas" element={<LaserZonas />} />
            <Route path="bikini" element={<LaserBikini />} />
            <Route path="cuerpo-completo" element={<LaserCuerpoCompleto />} />
          </Route>

          <Route path="cera" element={<Cera />} />
          <Route path="hifu" element={<Hifu />} />

          {/* Mismo patrón que /laser: un hub que enlaza a un catálogo propio por ruta. */}
          <Route path="otros-servicios">
            <Route index element={<OtrosServicios />} />
            <Route path="moldeo-corporal" element={<OtrosServiciosMoldeoCorporal />} />
            <Route path="cire-sculpt-anticelulitico" element={<OtrosServiciosCireSculpt />} />
            <Route path="post-operatorio" element={<OtrosServiciosPostOperatorio />} />
          </Route>

          <Route path="ubicaciones">
            {/* El listado vive en el home (bloque #ubicaciones); esta ruta ya
                no tiene página propia. */}
            <Route index element={<Navigate to="/#ubicaciones" replace />} />
            {/* Una sola ruta paramétrica cubre las cinco sucursales; el slug se
                valida dentro del componente. */}
            <Route path=":slug" element={<Sucursal />} />
          </Route>

          <Route path="blog">
            <Route index element={<Blog />} />
            <Route path="cuantas-sesiones-depilacion-laser" element={<CuantasSesionesLaser />} />
          </Route>

          <Route path="aviso-de-privacidad" element={<AvisoPrivacidad />} />
          <Route path="terminos-y-condiciones" element={<Terminos />} />

          {/* Tienda en línea (dic/26). */}
          <Route path="tienda">
            <Route index element={<TiendaColeccion />} />
            <Route path=":slug" element={<TiendaProducto />} />
          </Route>
          <Route path="comprar">
            <Route index element={<Comprar />} />
            <Route path="confirmacion" element={<CompraConfirmada />} />
          </Route>

          {/*
            Redirects de la estructura anterior (/paquetes, /paquetes/:slug,
            /ubicacion). No son visitas orgánicas todavía —el sitio no está
            publicado— pero si alguien probó la versión previa o guardó un link
            de esa etapa, no tiene sentido devolverle un 404.
          */}
          <Route path="paquetes">
            <Route index element={<Navigate to="/laser" replace />} />
            <Route path=":slug" element={<PaqueteRedirect />} />
          </Route>
          <Route path="ubicacion" element={<Navigate to="/#ubicaciones" replace />} />

          {/* Páginas creadas desde el editor (/admin); si no hay ninguna con esa ruta, 404. */}
          <Route path="*" element={<PaginaNueva />} />
        </Route>
      </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default App
