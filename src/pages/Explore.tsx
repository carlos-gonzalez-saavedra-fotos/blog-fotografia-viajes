import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence, PanInfo } from 'motion/react';
import { Helmet } from 'react-helmet-async';
import { VIAJES_COMPLETOS, FOTOS_COMPLETAS } from '../data/viajesCompleto';
import { Search } from 'lucide-react';
import { Lightbox } from '../components/ui/Lightbox';
import { Footer } from '../components/Footer';
import { getOptimizedImageUrl } from '../utils/image';

interface PhotoItem {
  url: string;
  caption: string;
  alt?: string;
  tags: string[];
  ubicacion: string;
  location?: string;
  titulo: string;
  tripId?: string;
  useTitleAsHeader?: boolean;
}

export const Explore = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number | null>(null);
  const [isPortrait, setIsPortrait] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const allPhotos = useMemo(() => {
    const photos: PhotoItem[] = [];
    const seenUrls = new Set<string>();

    VIAJES_COMPLETOS.forEach(viaje => {
      if (viaje.galeria) {
        viaje.galeria.forEach(item => {
          const url = typeof item === 'string' ? item : item.url;
          if (seenUrls.has(url)) return;
          seenUrls.add(url);
          
          const caption = typeof item === 'string' ? '' : item.caption || '';
          const alt = typeof item === 'string' ? undefined : item.alt;
          const tags = typeof item === 'string' ? [] : item.tags || [];
          const itemLocation = typeof item === 'string' ? undefined : item.location;
          photos.push({ 
            url, 
            caption, 
            alt,
            tags, 
            ubicacion: itemLocation || viaje.ubicacion, 
            location: itemLocation || viaje.ubicacion,
            titulo: viaje.titulo, 
            tripId: viaje.id 
          });
        });
      }
    });

    FOTOS_COMPLETAS.forEach(foto => {
      if (foto.galeriaTematica) {
        foto.galeriaTematica.forEach(item => {
          const url = typeof item === 'string' ? item : item.url;
          if (seenUrls.has(url)) return;
          seenUrls.add(url);

          const caption = typeof item === 'string' ? '' : item.caption || '';
          const alt = typeof item === 'string' ? undefined : item.alt;
          const tags = typeof item === 'string' ? [] : item.tags || [];
          const itemLocation = typeof item === 'string' ? undefined : item.location;
          photos.push({ 
            url, 
            caption, 
            alt,
            tags, 
            ubicacion: itemLocation || foto.ubicacion, 
            location: itemLocation || foto.ubicacion,
            titulo: foto.titulo,
            tripId: foto.id,
            useTitleAsHeader: !itemLocation 
          });
        });
      }
    });
    return photos;
  }, []);

  const tagCloud = useMemo(() => {
    const counts: Record<string, number> = {};
    const originalNames: Record<string, string> = {}; // Para mantener la capitalización más frecuente

    allPhotos.forEach(photo => {
      photo.tags.forEach(tag => {
        const lowerTag = tag.toLowerCase().trim();
        if (!lowerTag) return;
        counts[lowerTag] = (counts[lowerTag] || 0) + 1;
        // Guardamos el nombre original para mostrarlo (preferimos el que tenga mayúsculas si existe)
        if (!originalNames[lowerTag] || (tag !== lowerTag && tag[0] === tag[0].toUpperCase())) {
          originalNames[lowerTag] = tag;
        }
      });
    });

    const sortedTags = Object.entries(counts)
      .map(([lowerName, count]) => ({ 
        name: originalNames[lowerName], 
        count 
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 60) // Aumentamos a 60 para que sea más rica
      .sort((a, b) => a.name.localeCompare(b.name)); // Orden alfabético para la nube

    const maxCount = Math.max(...sortedTags.map(t => t.count), 1);
    const minCount = Math.min(...sortedTags.map(t => t.count), 1);

    return sortedTags.map(tag => ({ 
      ...tag, 
      size: maxCount === minCount ? 1 : 0.8 + ((tag.count - minCount) / (maxCount - minCount)) * 1.5 
    }));
  }, [allPhotos]);

  const filteredPhotos = useMemo(() => {
    if (!searchQuery && !selectedTag) return [];
    let results = allPhotos;
    if (selectedTag) {
      const lowerSelected = selectedTag.toLowerCase();
      results = results.filter(p => p.tags.some(t => t.toLowerCase() === lowerSelected));
    }
    if (searchQuery) {
      const term = searchQuery.toLowerCase();
      results = results.filter(f => 
        f.caption.toLowerCase().includes(term) || 
        f.tags.some(t => t.toLowerCase().includes(term)) || 
        f.ubicacion.toLowerCase().includes(term)
      );
    }
    return results;
  }, [allPhotos, selectedTag, searchQuery]);

  // Scroll suave a los resultados cuando hay búsqueda o tag seleccionado
  useEffect(() => {
    if (!searchQuery && !selectedTag) return;

    // Usamos un pequeño delay para la búsqueda para no interrumpir la escritura,
    // pero instantáneo para la selección de etiquetas.
    const delay = searchQuery ? 400 : 0;
    
    const timer = setTimeout(() => {
      if (resultsRef.current && filteredPhotos.length > 0) {
        resultsRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }, delay);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedTag, filteredPhotos.length]);

  const navigateLightbox = (direction: number) => {
    if (selectedPhotoIndex === null) return;
    setSelectedPhotoIndex((selectedPhotoIndex + direction + filteredPhotos.length) % filteredPhotos.length);
  };

  const handlePanEnd = (_e: any, info: PanInfo) => {
    if (info.offset.x < -50) navigateLightbox(1);
    else if (info.offset.x > 50) navigateLightbox(-1);
  };

  useEffect(() => {
    document.body.style.overflow = selectedPhotoIndex !== null ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [selectedPhotoIndex]);

  return (
    <div className="min-h-screen bg-black text-white pt-32 pb-20 px-6 font-light">
      <Helmet htmlAttributes={{ lang: 'es' }}>
        <title>Explorar Archivo Visual | Carlos González Saavedra</title>
        <meta httpEquiv="content-language" content="es" />
        <meta property="og:locale" content="es_ES" />
        <meta property="og:type" content="website" />
        <meta name="description" content="Explora el archivo visual completo de fotografías y crónicas de viajes de Carlos González Saavedra. Búsqueda por temas, lugares y etiquetas." />
        <meta name="robots" content="index, follow, max-image-preview:large" />
        <link rel="canonical" href="https://carlos-gonzalez-saavedra.vercel.app/explorar" />
        <meta property="og:title" content="Explorar Archivo Visual | Carlos González Saavedra" />
        <meta property="og:description" content="Explora el archivo visual completo de fotografías y crónicas de viajes de Carlos González Saavedra." />
        <meta property="og:url" content="https://carlos-gonzalez-saavedra.vercel.app/explorar" />
        <meta property="og:image" content="https://res.cloudinary.com/tsruit2h/image/upload/f_auto,q_auto,w_800,h_800,c_fill/v1789064350/cgs_portfolio/Carlos_Gonzalez_Saavedra.webp" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Explorar Archivo Visual | Carlos González Saavedra" />
        <meta name="twitter:description" content="Explora el archivo visual completo de fotografías y crónicas de viajes de Carlos González Saavedra." />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: 'Explorar Archivo Visual | Carlos González Saavedra',
          description: 'Archivo visual de fotografías de viaje, arquitectura, naturaleza y crónicas por temas y lugares.',
          url: 'https://carlos-gonzalez-saavedra.vercel.app/explorar',
          inLanguage: 'es',
          author: { '@type': 'Person', name: 'Carlos González Saavedra' }
        })}</script>
      </Helmet>

      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-gold text-[10px] uppercase tracking-[0.4em] mb-4">Archivo Visual</p>
          <h1 className="font-serif text-4xl md:text-6xl mb-6">Explorar</h1>
          <div className="w-24 h-[1px] bg-gold mx-auto" />
        </div>

        <div className="max-w-2xl mx-auto mb-16">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/60" size={20} aria-hidden="true" />
            <input 
              type="text"
              aria-label="Buscar fotografías por lugar o etiqueta"
              placeholder="Busca por lugar, etiqueta..."
              value={searchQuery}
              onChange={(e) => { setSearchQuery(e.target.value); setSelectedTag(null); }}
              className="w-full bg-white/5 border border-white/15 rounded-full py-4 pl-12 pr-6 text-white placeholder:text-white/55 focus:outline-none focus:border-gold focus-visible:ring-2 focus-visible:ring-gold"
            />
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-x-6 gap-y-4 mb-20">
          {tagCloud.map(tag => (
            <button
              key={tag.name}
              type="button"
              onClick={() => { setSelectedTag(selectedTag === tag.name ? null : tag.name); setSearchQuery(''); }}
              aria-pressed={selectedTag === tag.name}
              className={`transition-all hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold rounded-sm px-1 ${selectedTag === tag.name ? 'text-gold scale-110' : 'text-white/65'}`}
              style={{ fontSize: `${tag.size}rem` }}>
              {tag.name}
            </button>
          ))}
        </div>

        <div ref={resultsRef} className="columns-2 md:columns-4 lg:columns-5 gap-4">
          {filteredPhotos.map((photo, index) => (
            <figure key={photo.url} className="m-0 mb-4 break-inside-avoid">
              <button
                type="button"
                onClick={() => setSelectedPhotoIndex(index)}
                aria-label={`Ampliar fotografía: ${photo.alt || photo.caption || photo.titulo}`}
                className="block w-full text-left cursor-zoom-in group transition-transform duration-300 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <div className="bg-white/5 overflow-hidden mb-2">
                  <img 
                    src={getOptimizedImageUrl(photo.url, { width: 600, crop: 'limit' })} 
                    alt={photo.alt || photo.caption || photo.titulo} 
                    width={600}
                    loading="lazy" 
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto block object-contain grayscale group-hover:grayscale-0 group-focus-visible:grayscale-0 transition-all duration-700" 
                  />
                </div>
                <figcaption className="text-white/75 text-[11px] italic line-clamp-2 leading-relaxed">{photo.caption}</figcaption>
              </button>
            </figure>
          ))}
        </div>
      </div>

      {/* Lightbox Unificado */}
      <Lightbox 
        isOpen={selectedPhotoIndex !== null}
        onClose={() => setSelectedPhotoIndex(null)}
        currentIndex={selectedPhotoIndex || 0}
        onIndexChange={(index) => setSelectedPhotoIndex(index)}
        photos={filteredPhotos.map(p => ({
          url: p.url,
          caption: p.caption,
          alt: p.alt,
          ubicacion: p.ubicacion,
          location: p.location || p.ubicacion,
          titulo: p.titulo,
          tripId: p.tripId,
          useTitleAsHeader: p.useTitleAsHeader
        }))}
      />
      <Footer />
    </div>
  );
};
