import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { AppRoutes } from './App'
import { BLOG_POSTS } from './data/blog'
import { SUCURSALES } from './data/sucursales'
import { todasLasPaginas, esPaginaNueva } from './bloques/paginas'
import { getSsrHead, resetSsrHead, type SsrHead } from './lib/ssr-head'
import { TIENDA } from './data/tienda'
import { catalogoTienda } from './lib/tienda'
export { catalogoTienda }

/*
 * Punto de entrada del prerender (ver scripts/prerender.mjs). No llega nunca
 * al navegador: Vite lo compila aparte con `--ssr`.
 *
 * Devuelve el HTML del <div id="root"> y lo que los hooks de SEO juntaron para
 * el <head> de esa ruta.
 */
export function render(url: string): { html: string; head: SsrHead } {
  resetSsrHead()

  const html = renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <AppRoutes />
      </StaticRouter>
    </StrictMode>,
  )

  return { html, head: getSsrHead() }
}

/*
 * Rutas que se prerenderizan y que entran al sitemap. Las de sucursal salen de
 * SUCURSALES, así una sucursal nueva entra sola. Si se agrega una página nueva
 * en App.tsx, va también acá — si no, queda sin HTML propio y fuera del sitemap.
 */
export const ROUTES: string[] = [
  '/',
  '/laser',
  '/laser/zonas',
  '/laser/bikini',
  '/laser/cuerpo-completo',
  '/cera',
  '/hifu',
  '/otros-servicios',
  '/otros-servicios/moldeo-corporal',
  '/otros-servicios/cire-sculpt-anticelulitico',
  '/otros-servicios/post-operatorio',
  ...SUCURSALES.map((sucursal) => `/ubicaciones/${sucursal.slug}`),
  '/blog',
  ...BLOG_POSTS.map((post) => `/blog/${post.slug}`),
  '/aviso-de-privacidad',
  // Páginas creadas desde el editor (/admin) y publicadas.
  ...todasLasPaginas()
    .map((p) => p.ruta)
    .filter(esPaginaNueva),
]

/*
 * Rutas de la tienda: se prerenderizan (para que respondan 200 y no caigan en
 * el 404) pero van con noindex y fuera del sitemap. Los términos entran al
 * sitemap solo cuando la tienda está activa.
 */
export const ROUTES_PRIVADAS: string[] = [
  '/comprar',
  '/comprar/confirmacion',
  ...(TIENDA.activa ? [] : ['/tienda', '/terminos-y-condiciones']),
]
// Con la tienda encendida, sus páginas de producto entran al sitemap (con la
// tienda apagada redirigen a /tienda, así que no se prerenderizan).
if (TIENDA.activa) {
  ROUTES.push('/tienda', '/terminos-y-condiciones')
  ROUTES.push(...catalogoTienda().productos.map((p) => `/tienda/${p.slug}`))
}

/* Ruta inexistente a propósito: su render es el 404.html. */
export const NOT_FOUND_ROUTE = '/__404__'
