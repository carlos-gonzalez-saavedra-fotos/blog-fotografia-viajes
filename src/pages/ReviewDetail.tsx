import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { VIAJES_COMPLETOS, FOTOS_COMPLETAS, getViajeCompletoById } from '../data/viajesCompleto';
import { MapPin, ArrowLeft, ArrowRight, Search, BookOpen } from 'lucide-react';
import { useEffect, useState, useRef, useMemo, lazy, Suspense } from 'react';
import { getOptimizedImageUrl } from '../utils/image';
import { buildReviewSeoData, getRelatedChronicles } from '../utils/seo';
import { Footer } from '../components/Footer';

const Lightbox = lazy(() => import('../components/ui/Lightbox').then(m => ({ default: m.Lightbox })));

export const ReviewDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Buscar en viajes y en fotos completas (galerías temáticas)
  const viaje = getViajeCompletoById(id) as any;
  
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const galleryRef = useRef<HTMLDivElement>(null);

  // Normalizar la galería (puede ser .galeria o .galeriaTematica)
  const fotosGaleria = viaje?.galeria || viaje?.galeriaTematica || [];
  // Una galería es temática si tiene el campo galeriaTematica OR si su ID empieza por "Gale"
  const esTematica = !!viaje?.galeriaTematica || viaje?.id?.startsWith('Gale');

  const relatedChronicles = useMemo(() => {
    if (!viaje) return [];
    const allItems = [...VIAJES_COMPLETOS, ...FOTOS_COMPLETAS];
    return getRelatedChronicles(viaje, allItems, 3);
  }, [viaje]);

  // Normalización automática de URL canónica en el cliente (evita duplicidad por mayúsculas/minúsculas)
  useEffect(() => {
    if (viaje && id && id !== viaje.id) {
      navigate(`/viaje/${viaje.id}${location.hash || ''}`, { replace: true });
    }
  }, [id, viaje, navigate, location.hash]);

  useEffect(() => {
    setSelectedIndex(null);
  }, [location]);

  // Lógica de scroll original reforzada
  useEffect(() => {
    if (window.location.hash === '#galeria') {
      setTimeout(() => {
        scrollToGallery();
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [id, location.pathname, location.key]);

  const scrollToGallery = () => {
    galleryRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    document.body.style.overflow = selectedIndex !== null ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [selectedIndex]);

  if (!viaje) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col justify-center items-center px-6 text-center">
        <Helmet>
          <title>Crónica no encontrada | Carlos González Saavedra</title>
          <meta name="robots" content="noindex" />
        </Helmet>
        <div className="w-16 h-16 rounded-full border border-gold/30 flex items-center justify-center mb-6 text-gold">
          <BookOpen className="w-8 h-8 stroke-thin" aria-hidden="true" />
        </div>
        <p className="text-xs uppercase tracking-[0.3em] text-gold mb-3">Destino no disponible</p>
        <h1 className="font-serif text-3xl md:text-5xl text-white mb-4">Crónica no encontrada</h1>
        <p className="text-white/75 text-sm md:text-base max-w-md mb-8 font-light leading-relaxed">
          La crónica o galería solicitada no está disponible o la dirección no es correcta.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/explorar"
            className="px-6 py-3 border border-gold text-gold text-xs uppercase tracking-[0.2em] hover:bg-gold hover:text-black transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            Explorar Crónicas
          </Link>
          <Link
            to="/"
            className="px-6 py-3 border border-white/20 text-white/85 text-xs uppercase tracking-[0.2em] hover:border-white hover:text-white transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            Volver a Portada
          </Link>
        </div>
      </div>
    );
  }

  const seo = buildReviewSeoData(viaje);

  return (
    <div className="min-h-screen bg-black text-white font-light">
      <Helmet htmlAttributes={{ lang: 'es' }}>
        <title>{seo.fullTitle}</title>
        <meta httpEquiv="content-language" content="es" />
        <meta property="og:locale" content="es_ES" />
        <meta property="og:type" content="article" />
        <meta property="og:site_name" content="Carlos González Saavedra | Fotografía & Relatos de Viaje" />
        <meta name="description" content={seo.description} />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        <link rel="canonical" href={seo.canonicalUrl} />
        <meta property="og:title" content={seo.fullTitle} />
        <meta property="og:description" content={seo.description} />
        <meta property="og:url" content={seo.canonicalUrl} />
        <meta property="og:image" content={seo.heroImage} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={seo.canonicalUrl} />
        <meta name="twitter:title" content={seo.fullTitle} />
        <meta name="twitter:description" content={seo.description} />
        <meta name="twitter:image" content={seo.heroImage} />
        <script type="application/ld+json">{JSON.stringify(seo.jsonLd)}</script>
        <link 
          rel="preload" 
          as="image" 
          href={getOptimizedImageUrl(viaje.urlImagen || viaje.url, { width: 1920, crop: 'limit' })} 
          {...({ fetchPriority: "high" } as any)}
        />
      </Helmet>
      
      {/* Header / Hero */}
      <div className="relative h-[70vh] w-full overflow-hidden">
        <img 
          src={getOptimizedImageUrl(viaje.urlImagen || viaje.url, { width: 1920, crop: 'limit' })} 
          alt={`${viaje.titulo} — ${viaje.ubicacion}`}
          referrerPolicy="no-referrer"
          width={1920}
          height={1080}
          decoding="async"
          {...({ fetchPriority: "high" } as any)}
          className="w-full h-full object-cover opacity-60 grayscale will-change-transform transform scale-100 transition-transform duration-1000 ease-out" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          <div className="flex items-center gap-2 text-gold text-[10px] uppercase tracking-[0.4em] mb-6 animate-fade-in">
            <MapPin size={14} strokeWidth={1.5} aria-hidden="true" /> {viaje.ubicacion}
          </div>
          <h1 className="font-serif text-5xl md:text-8xl lg:text-9xl mb-8 tracking-tighter animate-fade-in">{viaje.titulo}</h1>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-6 py-24">
        <Link 
          to={esTematica ? "/#galeria" : "/#viajes"} 
          className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/70 hover:text-gold transition-colors mb-12 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-sm py-1"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" aria-hidden="true" /> 
          Volver a {esTematica ? "Galería" : "Viajes"}
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-16">
          <aside className="md:col-span-1 space-y-12">
            <div className="space-y-4">
              <p className="text-[10px] uppercase tracking-[0.3em] text-gold">Fecha</p>
              <p className="text-sm text-white/80 tracking-wider">{viaje.fecha || 'Próximamente'}</p>
            </div>
            {viaje.categoria && (
              <div className="space-y-4">
                <p className="text-[10px] uppercase tracking-[0.3em] text-gold">Categoría</p>
                <p className="text-sm text-white/80 tracking-wider">{viaje.categoria}</p>
              </div>
            )}
            {viaje.equipo && (
              <div className="space-y-4">
                <p className="text-[10px] uppercase tracking-[0.3em] text-gold">Equipo</p>
                <p className="text-sm text-white/80 tracking-wider">{viaje.equipo}</p>
              </div>
            )}
            {fotosGaleria.length > 0 && (
              <button 
                type="button"
                onClick={scrollToGallery} 
                className="w-full py-4 border border-white/15 text-[10px] uppercase tracking-[0.3em] text-white/90 hover:border-gold hover:text-gold transition-all duration-500 flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <span>Ver Galería</span>
                <span className="text-white/60">({fotosGaleria.length})</span>
              </button>
            )}
          </aside>

          <article className="md:col-span-3 space-y-16">
            {viaje.resumen && (!viaje.reseña || !viaje.reseña.startsWith(viaje.resumen.slice(0, 30))) && (
              <div className="border-l-2 border-gold/60 pl-6 py-2">
                <p className="font-serif italic text-xl md:text-2xl text-gold/95 leading-relaxed font-normal">
                  "{viaje.resumen}"
                </p>
              </div>
            )}

            {viaje.reseña && (
              <div className="prose prose-invert prose-lg max-w-none">
                {viaje.reseña.split('\n').filter((p: string) => p.trim() !== '').map((p: any, i: number) => (
                  <p key={i} className="text-white/85 leading-relaxed font-light mb-8 text-lg md:text-xl selection:bg-gold/30">{p}</p>
                ))}
              </div>
            )}

            {/* CONTENEDOR DE LA GALERÍA CON ORIENTACIÓN ORIGINAL */}
            {fotosGaleria.length > 0 && (
              <div ref={galleryRef} id="galeria" className="pt-16 border-t border-white/10">
                <div className="flex items-center justify-between gap-4 mb-8 pb-4">
                  <div>
                    <p className="text-gold text-[10px] uppercase tracking-[0.3em] mb-1">Fotografías incluidas</p>
                    <h2 className="font-serif text-2xl text-white">Colección ({fotosGaleria.length})</h2>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setSelectedIndex(0)}
                    className="text-[10px] uppercase tracking-[0.3em] text-gold hover:text-white transition-colors flex items-center gap-2 border border-gold/40 hover:border-gold px-4 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <span>Pantalla completa</span>
                    <span className="text-xs" aria-hidden="true">→</span>
                  </button>
                </div>

                <div className="columns-2 md:columns-3 gap-3">
                  {fotosGaleria.map((item: any, i: number) => {
                    const itemUrl = typeof item === 'string' ? item : item.url;
                    const itemCaption = typeof item === 'string' ? '' : item.caption;
                    const itemAlt = typeof item === 'string' ? '' : item.alt;
                    const itemLocation = typeof item === 'string' ? viaje.ubicacion : (item.location || viaje.ubicacion);
                    const computedAlt = itemAlt || itemCaption || `${viaje.titulo}${itemLocation ? ` — ${itemLocation}` : ''}`;
                    return (
                      <figure 
                        key={i} 
                        className="m-0 mb-3 break-inside-avoid bg-neutral-950"
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedIndex(i)}
                          aria-label={`Ampliar fotografía: ${computedAlt}`}
                          className="block w-full text-left relative cursor-zoom-in overflow-hidden group bg-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                        >
                          <img 
                            src={getOptimizedImageUrl(itemUrl, { width: 720, crop: 'limit' })} 
                            alt={computedAlt}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            width={720}
                            className="w-full h-auto block object-contain grayscale group-hover:grayscale-0 group-focus-visible:grayscale-0 transition-all duration-700 group-hover:scale-[1.03]" 
                          />
                          
                          <figcaption className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-all duration-300 flex flex-col justify-end p-4">
                            {itemLocation && (
                              <p className="text-[10px] text-gold uppercase tracking-wider mb-1 line-clamp-1 flex items-center gap-1 font-medium">
                                <MapPin size={10} className="shrink-0" aria-hidden="true" />
                                <span className="truncate">{itemLocation}</span>
                              </p>
                            )}
                            {itemCaption && (
                              <p className="text-xs text-white/95 font-light line-clamp-2 mb-2">{itemCaption}</p>
                            )}
                            <div className="flex items-center gap-1.5 text-gold text-[10px] uppercase tracking-wider">
                              <Search className="w-3.5 h-3.5 stroke-thin" aria-hidden="true" />
                              <span>Ampliar</span>
                            </div>
                          </figcaption>
                        </button>
                      </figure>
                    );
                  })}
                </div>
              </div>
            )}
          </article>
        </div>

        {/* Bloque discreto de Otras crónicas */}
        {relatedChronicles.length > 0 && (
          <section aria-labelledby="otras-cronicas-heading" className="mt-24 pt-16 border-t border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-gold text-[10px] uppercase tracking-[0.35em] mb-2">Seguir recorriendo</p>
                <h2 id="otras-cronicas-heading" className="font-serif text-2xl md:text-3xl text-white">
                  Otras crónicas
                </h2>
              </div>
              <Link
                to="/explorar"
                className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-white/70 hover:text-gold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-sm py-1"
              >
                <span>Explorar archivo</span>
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedChronicles.map((item: any) => {
                const thumbSrc = getOptimizedImageUrl(item.urlImagen || item.url, {
                  width: 480,
                  height: 300,
                  crop: 'fill',
                });
                return (
                  <Link
                    key={item.id}
                    to={`/viaje/${item.id}`}
                    className="group block border border-white/10 hover:border-gold/40 bg-white/[0.02] transition-all duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-neutral-950">
                      <img
                        src={thumbSrc}
                        alt={`${item.titulo} — ${item.ubicacion}`}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        width={480}
                        height={300}
                        className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                      />
                    </div>
                    <div className="p-5 space-y-2">
                      <p className="text-[10px] uppercase tracking-[0.2em] text-gold truncate">
                        {item.ubicacion}
                      </p>
                      <h3 className="font-serif text-lg text-white group-hover:text-gold transition-colors line-clamp-2">
                        {item.titulo}
                      </h3>
                      {(item.fecha || item.categoria) && (
                        <p className="text-xs text-white/65 tracking-wide">
                          {[item.fecha, item.categoria].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <Footer />

      {/* Lightbox Unificado (Diferido bajo demanda) */}
      {selectedIndex !== null && (
        <Suspense fallback={null}>
          <Lightbox 
            isOpen={true}
            onClose={() => setSelectedIndex(null)}
            currentIndex={selectedIndex}
            onIndexChange={(index) => setSelectedIndex(index)}
            photos={fotosGaleria.map((item: any) => ({
              url: typeof item === 'string' ? item : item.url,
              caption: typeof item === 'string' ? undefined : item.caption,
              alt: typeof item === 'string' ? undefined : item.alt,
              titulo: viaje.titulo,
              ubicacion: typeof item === 'string' ? viaje.ubicacion : (item.location || viaje.ubicacion),
              location: typeof item === 'string' ? viaje.ubicacion : (item.location || viaje.ubicacion),
              tripId: viaje.id
            }))}
          />
        </Suspense>
      )}
    </div>
  );
};

export default ReviewDetail;
