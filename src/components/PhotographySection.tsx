import React from 'react';
import { Link } from 'react-router-dom';
import { MIS_FOTOS, MIS_VIAJES } from '../data/mis_viajes';
import { getOptimizedImageUrl } from '../utils/image';

export const PhotographySection = () => {
  const allGalleries = React.useMemo(() => {
    const tripGalleries = MIS_VIAJES.filter(v => (v.galeriaCount !== undefined && v.galeriaCount > 0) || (v.galeria && v.galeria.length > 0)).map(v => ({
      id: v.id, 
      url: v.urlImagen || v.url || '', 
      titulo: v.titulo, 
      ubicacion: v.ubicacion, 
      fotosCount: v.galeriaCount || (v.galeria ? v.galeria.length : 0),
      fecha: v.fecha,
      categoria: v.categoria,
      esViaje: true // Flag para identificar que es un viaje con crónica
    }));
    const photoGalleries = MIS_FOTOS.map(f => ({
      id: f.id,
      url: f.url || '',
      titulo: f.titulo,
      ubicacion: f.ubicacion,
      fotosCount: f.fotosCount || (f.galeriaTematica ? f.galeriaTematica.length : 0),
      fecha: f.fecha,
      esViaje: false
    }));
    return [...photoGalleries, ...tripGalleries];
  }, []);

  return (
    <section id="galeria" className="py-24 px-6 bg-[#050505] min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <p className="text-gold text-[10px] uppercase tracking-[0.4em] mb-4">Archivo visual</p>
          <h2 className="font-serif text-4xl md:text-6xl text-white mb-6">Quietud contemplativa</h2>
          <div className="w-24 h-[1px] bg-gold mx-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {allGalleries.map((photo) => (
            <div 
              key={photo.id}
              className="reveal-on-scroll"
            >
              <Link
                to={`/viaje/${photo.id}`}
                className="block relative group cursor-pointer overflow-hidden rounded-sm bg-neutral-950 aspect-[4/3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <img 
                  src={getOptimizedImageUrl(photo.url, { width: 600, height: 450, crop: 'fill' })} 
                  alt={photo.titulo} 
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  width={600}
                  height={450}
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-focus-visible:grayscale-0 group-hover:scale-105 transition-all duration-700 ease-out" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-6">
                  <p className="text-gold text-[10px] uppercase tracking-widest mb-1 font-medium">{photo.ubicacion}</p>
                  <h4 className="font-serif text-xl md:text-2xl text-white mb-3 tracking-tight">{photo.titulo}</h4>
                  
                  <div className="flex items-center justify-between text-white/80 text-xs font-light pt-3 border-t border-white/15">
                    <span className="text-[11px] tracking-wider text-white/80">
                      {photo.fecha || ''}
                      {photo.fotosCount ? ` · ${photo.fotosCount} fotos` : ''}
                    </span>
                    <span className="text-gold text-[11px] uppercase tracking-wider font-medium flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Ver galería →
                    </span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
