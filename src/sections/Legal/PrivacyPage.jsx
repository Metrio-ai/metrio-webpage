import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../../components/Layout'
import { METRIO_EMAIL } from '../../constants/contact'
import {
  PRIVACY_DESCRIPTION,
  PRIVACY_TITLE,
  PRIVACY_UPDATED_ISO,
  PRIVACY_URL
} from '../../data/privacySeo'
import { DEFAULT_TITLE, DEFAULT_DESCRIPTION } from '../../data/seo'
import './PrivacyPage.css'

const UPDATED = '6 de diciembre de 2026'

function setAttr (selector, attr, value) {
  const el = document.querySelector(selector)
  if (!el) return null
  const prev = el.getAttribute(attr)
  el.setAttribute(attr, value)
  return { el, attr, prev }
}

function PrivacyPage () {
  useEffect(() => {
    document.title = PRIVACY_TITLE
    const metaDesc = document.querySelector('meta[name="description"]')
    const prevDesc = metaDesc?.getAttribute('content') ?? null
    if (metaDesc) metaDesc.setAttribute('content', PRIVACY_DESCRIPTION)
    const touched = [
      setAttr('meta[property="og:title"]', 'content', PRIVACY_TITLE),
      setAttr('meta[property="og:description"]', 'content', PRIVACY_DESCRIPTION),
      setAttr('meta[property="og:url"]', 'content', PRIVACY_URL),
      setAttr('meta[name="twitter:title"]', 'content', PRIVACY_TITLE),
      setAttr('meta[name="twitter:description"]', 'content', PRIVACY_DESCRIPTION),
      setAttr('link[rel="alternate"][hreflang="es"]', 'href', PRIVACY_URL)
    ].filter(Boolean)
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = 'privacy-jsonld'
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': PRIVACY_URL,
      url: PRIVACY_URL,
      name: 'Política de privacidad',
      description: PRIVACY_DESCRIPTION,
      inLanguage: 'es-ES',
      dateModified: PRIVACY_UPDATED_ISO,
      isPartOf: { '@type': 'WebSite', name: 'Metrio Consulting', url: 'https://metrio.es/' },
      publisher: { '@type': 'Organization', name: 'Metrio Consulting', url: 'https://metrio.es/' }
    })
    document.head.appendChild(script)
    return () => {
      document.title = DEFAULT_TITLE
      if (metaDesc) metaDesc.setAttribute('content', prevDesc ?? DEFAULT_DESCRIPTION)
      for (const item of touched) {
        if (item.prev == null) item.el.removeAttribute(item.attr)
        else item.el.setAttribute(item.attr, item.prev)
      }
      document.getElementById('privacy-jsonld')?.remove()
    }
  }, [])

  return (
    <Layout className="privacyPage">
      <main className="privacyMain" id="main-content">
        <header className="privacyHero">
          <div className="privacyHeroInner">
            <p className="privacyHeroLabel">Legal</p>
            <h1 className="privacyHeroTitle">Política de privacidad</h1>
            <p className="privacyHeroLead">
              Esta página explica qué datos personales trata Metrio Consulting cuando usas metrio.es,
              con qué finalidad y cómo puedes ejercer tus derechos.
            </p>
            <p className="privacyUpdated">Última actualización: {UPDATED}</p>
          </div>
        </header>

        <article className="privacyArticle">
          <section>
            <h2>1. Quién es el responsable</h2>
            <p>
              El responsable del tratamiento de los datos recogidos a través de este sitio es
              Metrio Consulting, consultora tecnológica con base en Valencia (España), titular de
              metrio.es.
            </p>
            <p>
              Para cualquier cuestión sobre privacidad, y para solicitar la razón social, el NIF y
              el domicilio social, escribe a{' '}
              <a href={`mailto:${METRIO_EMAIL}`}>{METRIO_EMAIL}</a>.
            </p>
          </section>

          <section>
            <h2>2. Qué datos tratamos y para qué</h2>
            <p>En la web pública solo tratamos los datos que nos facilitas o los estrictamente técnicos para que el sitio funcione.</p>

            <h3>Formulario de contacto</h3>
            <p>
              Si escribes desde <Link to="/contact">Contacto</Link>, recogemos nombre, email,
              empresa, asunto y mensaje. Los usamos para responderte y, si encaja, preparar una
              primera conversación comercial. La base es tu solicitud y los pasos previos a un
              posible contrato. El envío pasa por FormSubmit, que lo entrega en nuestro buzón{' '}
              <a href={`mailto:${METRIO_EMAIL}`}>{METRIO_EMAIL}</a>.
            </p>

            <h3>Candidaturas</h3>
            <p>
              Si te presentas en <Link to="/trabaja-con-nosotros">Trabaja con nosotros</Link>,
              recogemos nombre, email, el puesto, tu mensaje y, si los indicas, teléfono y perfil
              de LinkedIn. Los usamos solo para valorar esa candidatura. La base es tu solicitud
              de participar en el proceso de selección.
            </p>

            <h3>Reserva de llamada</h3>
            <p>
              El calendario de la web lo presta Cal.com. Los datos que introduces ahí (por ejemplo
              nombre, email y el motivo de la reunión) los trata Cal.com y nos los facilita para
              celebrar la llamada. La base es tu solicitud de cita.
            </p>

            <h3>Datos técnicos</h3>
            <p>
              El alojamiento de metrio.es puede registrar la dirección IP, la fecha y la página
              solicitada para prestar el sitio y protegerlo frente a abusos. No usamos esos
              registros para hacer perfiles publicitarios.
            </p>
            <p>
              El tema claro u oscuro se guarda en tu navegador (localStorage) y no se envía a
              Metrio. Una marca técnica de sesión puede usarse un momento para recuperar la página
              si falla una actualización; no identifica quién eres.
            </p>
          </section>

          <section>
            <h2>3. Qué no hacemos</h2>
            <p>
              metrio.es no instala cookies de analítica ni de publicidad. No vendemos datos
              personales. No tomamos decisiones automatizadas que produzcan efectos jurídicos
              sobre ti. No dirigimos el sitio a menores.
            </p>
            <p>
              Los datos de un proyecto de cliente (accesos, documentos, información de su empresa)
              se rigen por el contrato firmado con ese cliente, no por esta política de la web.
            </p>
          </section>

          <section>
            <h2>4. Durante cuánto tiempo</h2>
            <ul>
              <li>Consultas comerciales: mientras dure la conversación y, si no hay encargo, como máximo 24 meses desde el último mensaje.</li>
              <li>Candidaturas no seleccionadas: durante el proceso y, como máximo, 12 meses después, para tenerte en cuenta en un puesto similar. Puedes pedir el borrado antes.</li>
              <li>Citas: el tiempo necesario para realizar la llamada y su seguimiento, con el mismo límite que las consultas si no hay encargo.</li>
              <li>Si la relación pasa a ser contractual, conservamos la documentación durante los plazos legales de obligaciones mercantiles y fiscales.</li>
            </ul>
          </section>

          <section>
            <h2>5. Quién más puede ver los datos</h2>
            <p>Solo quienes necesitan los datos para la finalidad indicada:</p>
            <ul>
              <li>El equipo de Metrio que atiende la consulta, la candidatura o el proyecto.</li>
              <li>
                FormSubmit (<a href="https://formsubmit.co" rel="noopener noreferrer">formsubmit.co</a>),
                que transmite los formularios a nuestro correo.
              </li>
              <li>
                Cal.com (<a href="https://cal.com/privacy" rel="noopener noreferrer">su política</a>),
                cuando reservas una llamada.
              </li>
              <li>
                El proveedor del buzón hola@metrio.es y el proveedor que aloja la web.
              </li>
              <li>
                Google, al cargar los iconos de la interfaz desde fonts.googleapis.com
                (<a href="https://policies.google.com/privacy" rel="noopener noreferrer">política de Google</a>).
              </li>
            </ul>
            <p>
              Algunos de estos proveedores pueden estar fuera del Espacio Económico Europeo.
              En ese caso el tratamiento se apoya en las garantías que cada uno publica, como
              las cláusulas contractuales tipo.
            </p>
          </section>

          <section>
            <h2>6. Tus derechos</h2>
            <p>
              Puedes solicitar acceso, rectificación, supresión, oposición, limitación del
              tratamiento y portabilidad, y retirar el consentimiento cuando el tratamiento se
              base en él. Escríbenos a{' '}
              <a href={`mailto:${METRIO_EMAIL}`}>{METRIO_EMAIL}</a> e indica el derecho que
              quieres ejercer. Responderemos en el plazo legal.
            </p>
            <p>
              También puedes reclamar ante la Agencia Española de Protección de Datos
              (<a href="https://www.aepd.es" rel="noopener noreferrer">aepd.es</a>).
            </p>
          </section>

          <section>
            <h2>7. Cambios</h2>
            <p>
              Si cambia la forma en que tratamos los datos de la web, actualizaremos esta página
              y la fecha de arriba. La versión vigente es la publicada en{' '}
              <Link to="/privacidad">metrio.es/privacidad</Link>.
            </p>
          </section>
        </article>
      </main>
    </Layout>
  )
}

export default PrivacyPage
