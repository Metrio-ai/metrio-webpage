#!/usr/bin/env node
/**
 * Genera dist/<ruta>/index.html para cada ruta de la SPA.
 * Así GitHub Pages, Cloudflare Pages, etc. responden HTTP 200 (indexable por Google).
 */
import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'
import { blogPosts } from '../src/data/blogPosts.js'
import { FAQ_TOPICS } from '../src/data/faqPages.js'
import { getAllLocationRoutes } from '../src/data/locationPages.js'
import {
  PRIVACY_DESCRIPTION,
  PRIVACY_H1,
  PRIVACY_LEAD,
  PRIVACY_PATH,
  PRIVACY_TITLE,
  PRIVACY_UPDATED_ISO,
  PRIVACY_URL
} from '../src/data/privacySeo.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const distDir = join(__dirname, '../dist')
const indexPath = join(distDir, 'index.html')

const STATIC_ROUTES = [
  '/sobre-nosotros',
  '/services',
  '/formacion-empresas',
  '/clientes',
  '/blog',
  '/contact',
  '/privacidad',
  '/trabaja-con-nosotros',
  '/faq',
  '/casos-exito'
]

function collectRoutes () {
  const paths = new Set(STATIC_ROUTES)

  for (const topic of FAQ_TOPICS) {
    paths.add(`/faq/${topic.slug}`)
  }

  for (const post of blogPosts) {
    paths.add(`/blog/${post.slug}`)
  }

  for (const route of getAllLocationRoutes()) {
    paths.add(route.path)
  }

  return [...paths].sort()
}

function escapeText (value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

function escapeAttr (value) {
  return escapeText(value).replaceAll('"', '&quot;')
}

function mustReplace (html, pattern, replacement, label) {
  const next = html.replace(pattern, replacement)
  if (next === html) {
    throw new Error(`fallback ${PRIVACY_PATH}: no encuentro ${label}`)
  }
  return next
}

/** Solo /privacidad: el resto de rutas conserva el HTML de la home. */
export function applyRouteHead (html, routePath) {
  if (routePath !== PRIVACY_PATH) return html
  const title = escapeText(PRIVACY_TITLE)
  const description = escapeAttr(PRIVACY_DESCRIPTION)
  let out = html
  out = mustReplace(out, /<title>[\s\S]*?<\/title>/, `<title>${title}</title>`, 'title')
  out = mustReplace(
    out,
    /(<meta\b[^>]*\bname="description"[^>]*\bcontent=")[^"]*(")/,
    `$1${description}$2`,
    'description'
  )
  out = mustReplace(
    out,
    /(<link\b[^>]*\brel="canonical"[^>]*\bhref=")[^"]*(")/,
    `$1${PRIVACY_URL}$2`,
    'canonical'
  )
  out = mustReplace(
    out,
    /(<link\b[^>]*\bhreflang="es"[^>]*\bhref=")[^"]*(")/,
    `$1${PRIVACY_URL}$2`,
    'hreflang'
  )
  out = mustReplace(
    out,
    /(<meta\b[^>]*\bproperty="og:title"[^>]*\bcontent=")[^"]*(")/,
    `$1${escapeAttr(PRIVACY_TITLE)}$2`,
    'og:title'
  )
  out = mustReplace(
    out,
    /(<meta\b[^>]*\bproperty="og:description"[^>]*\bcontent=")[^"]*(")/,
    `$1${description}$2`,
    'og:description'
  )
  out = mustReplace(
    out,
    /(<meta\b[^>]*\bproperty="og:url"[^>]*\bcontent=")[^"]*(")/,
    `$1${PRIVACY_URL}$2`,
    'og:url'
  )
  out = mustReplace(
    out,
    /(<meta\b[^>]*\bname="twitter:title"[^>]*\bcontent=")[^"]*(")/,
    `$1${escapeAttr(PRIVACY_TITLE)}$2`,
    'twitter:title'
  )
  out = mustReplace(
    out,
    /(<meta\b[^>]*\bname="twitter:description"[^>]*\bcontent=")[^"]*(")/,
    `$1${description}$2`,
    'twitter:description'
  )
  out = mustReplace(
    out,
    /(<h1 id="hero-static-heading" class="heroDisplay">)[\s\S]*?(<\/h1>)/,
    `$1${escapeText(PRIVACY_H1)}$2`,
    'h1'
  )
  out = mustReplace(
    out,
    /(<p class="heroSubtext">)[\s\S]*?(<\/p>)/,
    `$1${escapeText(PRIVACY_LEAD)}$2`,
    'lead'
  )
  const noscript = `<noscript>
    <h1>${escapeText(PRIVACY_H1)}</h1>
    <p>${escapeText(PRIVACY_LEAD)}</p>
    <p>Responsable: Metrio Consulting, consultora tecnológica en Valencia (España), titular de metrio.es. La razón social, el NIF y el domicilio se solicitan en hola@metrio.es.</p>
    <p>En el formulario de contacto se tratan nombre, email, empresa, asunto y mensaje. En una candidatura, nombre, email, puesto y mensaje, y si se indican, teléfono y LinkedIn. La reserva de llamada la presta Cal.com. El alojamiento puede registrar IP, fecha y página para prestar el sitio. No se instalan cookies de analítica ni de publicidad.</p>
    <p>Los derechos se ejercen en hola@metrio.es. También cabe reclamación ante la Agencia Española de Protección de Datos (aepd.es).</p>
    <p>Última actualización: ${PRIVACY_UPDATED_ISO}.</p>
    <nav>
      <a href="${PRIVACY_URL}">Política de privacidad</a> |
      <a href="https://metrio.es/contact">Contacto</a> |
      <a href="https://metrio.es/">Inicio</a>
    </nav>
  </noscript>`
  out = mustReplace(
    out,
    /<noscript>\s*<h1>Metrio Consulting[\s\S]*?<\/noscript>/,
    noscript,
    'noscript'
  )
  if (!out.includes(PRIVACY_URL) || out.includes('<link rel="canonical" href="https://metrio.es/"')) {
    throw new Error(`fallback ${PRIVACY_PATH}: el canonical de la home sigue en el HTML`)
  }
  return out
}

function main () {
  const indexHtml = readFileSync(indexPath, 'utf8')

  function writeFallback (routePath) {
    const relative = routePath.replace(/^\//, '')
    const targetDir = join(distDir, relative)
    mkdirSync(targetDir, { recursive: true })
    writeFileSync(join(targetDir, 'index.html'), applyRouteHead(indexHtml, routePath))
  }

  const routes = collectRoutes()
  for (const route of routes) {
    writeFallback(route)
  }

  console.log(`SPA fallbacks: ${routes.length} rutas con index.html (HTTP 200)`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main()
}
