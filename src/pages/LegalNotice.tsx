import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Helmet } from 'react-helmet-async';
import { Footer } from '../components/Footer';

export const LegalNotice = () => {
  const { pathname, key } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, key]);

  return (
    <div className="min-h-screen bg-black text-white pt-32 flex flex-col justify-between">
      <Helmet htmlAttributes={{ lang: 'es' }}>
        <title>Aviso Legal y Privacidad | Carlos González Saavedra</title>
        <meta httpEquiv="content-language" content="es" />
        <meta property="og:locale" content="es_ES" />
        <meta property="og:type" content="website" />
        <meta name="description" content="Aviso legal, política de privacidad y uso de analítica del sitio web de Carlos González Saavedra. Información sobre propiedad intelectual y tratamiento técnico de datos." />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://carlos-gonzalez-saavedra.vercel.app/aviso-legal" />
        <meta property="og:title" content="Aviso Legal y Privacidad | Carlos González Saavedra" />
        <meta property="og:description" content="Aviso legal, política de privacidad y uso de analítica del sitio web de Carlos González Saavedra." />
        <meta property="og:url" content="https://carlos-gonzalez-saavedra.vercel.app/aviso-legal" />
      </Helmet>

      <main className="px-6 pb-24">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="font-serif text-4xl md:text-5xl mb-12 tracking-tight">Aviso Legal y Privacidad</h1>
            
            <div className="space-y-12 text-white/80 leading-relaxed font-light">
              <section>
                <h2 className="text-white font-serif text-xl mb-4 uppercase tracking-widest">1. Propiedad Intelectual</h2>
                <p>
                  Todo el contenido de este sitio web, incluyendo textos, fotografías, gráficos, logotipos e iconos, es propiedad exclusiva de <strong>Carlos González Saavedra</strong>, a menos que se indique lo contrario. Queda prohibida la reproducción, distribución, comunicación pública o transformación de cualquier contenido de esta web sin la autorización expresa y por escrito del autor.
                </p>
              </section>

              <section>
                <h2 className="text-white font-serif text-xl mb-4 uppercase tracking-widest">2. Uso de las Imágenes</h2>
                <p>
                  Las fotografías presentadas en este portafolio son el resultado de un trabajo creativo personal. El uso no autorizado de las mismas en otros sitios web, redes sociales o medios impresos constituye una infracción de los derechos de autor. Si desea utilizar alguna imagen para fines educativos o de difusión cultural, por favor contacte directamente con el autor para obtener el permiso correspondiente.
                </p>
              </section>

              <section>
                <h2 className="text-white font-serif text-xl mb-4 uppercase tracking-widest">3. Responsabilidad</h2>
                <p>
                  El autor no se hace responsable de los errores u omisiones en los contenidos de este sitio web, ni de los daños que pudieran derivarse de la utilización de la información aquí contenida. Los enlaces a sitios externos se proporcionan únicamente para conveniencia del usuario y no implican aprobación del contenido de dichos sitios.
                </p>
              </section>

              <section>
                <h2 className="text-white font-serif text-xl mb-4 uppercase tracking-widest">4. Protección de Datos y Analítica</h2>
                <p className="mb-4">
                  Este sitio web es un portafolio personal sin finalidad comercial, sin formularios de registro y sin perfiles de usuario. El autor no solicita ni recopila datos identificativos directos de los visitantes (como nombre o correo electrónico), salvo los que alguien decida enviar voluntariamente a través de los canales sociales enlazados.
                </p>
                <p>
                  Con el único propósito de obtener estadísticas agregadas de lectura y funcionamiento (como páginas visitadas, país o región aproximada, navegador y tipo de dispositivo), esta web utiliza <strong>Google Analytics 4 (GA4)</strong>, un servicio de analítica web prestado por Google LLC que puede emplear cookies o identificadores técnicos de sesión. Puede restringir, bloquear o eliminar estas cookies en cualquier momento desde la configuración de su navegador o mediante los complementos oficiales de inhabilitación de Google Analytics.
                </p>
              </section>

              <section>
                <h2 className="text-white font-serif text-xl mb-4 uppercase tracking-widest">5. Servicios Técnicos de Terceros</h2>
                <p>
                  Para ofrecer una carga segura y estable de las crónicas y fotografías, el sitio se apoya en proveedores técnicos de infraestructura como <strong>Vercel</strong> (alojamiento web y registros técnicos de red), <strong>Cloudinary</strong> (entrega optimizada de imágenes) y <strong>Google Fonts</strong> (tipografías). Estos servicios pueden procesar datos técnicos estrictamente necesarios para la transmisión del contenido (como la dirección IP y cabeceras del navegador).
                </p>
              </section>

              <div className="pt-12 border-t border-white/10 text-xs uppercase tracking-[0.3em] text-white/60">
                © 2026 Carlos González Saavedra — Todos los derechos reservados.
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
