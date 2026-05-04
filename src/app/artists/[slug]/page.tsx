import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getArtistBySlug, getAllArtistSlugs } from "@/lib/odoo/artists";

interface Props {
  params: Promise<{ slug: string }>;
}

// Genera rutas estáticas en build para todos los artistas activos
export async function generateStaticParams() {
  const slugs = await getAllArtistSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const artist = await getArtistBySlug(slug);
  if (!artist) return { title: "Artista no encontrado" };

  return {
    title: artist.displayName,
    description: artist.bio,
    openGraph: {
      title: `${artist.displayName} | Forbidden Voices`,
      description: artist.bio,
      images: artist.bannerUrl ? [artist.bannerUrl] : [],
    },
  };
}

export default async function ArtistPage({ params }: Props) {
  const { slug } = await params;
  const artist = await getArtistBySlug(slug);

  if (!artist) notFound();

  return (
    // CSS variables por artista — permiten theming único sin clases hardcodeadas
    <div
      style={
        {
          "--artist-primary": artist.primaryColor,
          "--artist-accent": artist.accentColor,
        } as React.CSSProperties
      }
      className="min-h-screen bg-black text-platinum"
    >
      {/* Hero */}
      <section className="relative h-[70vh] flex items-end p-12 overflow-hidden">
        {artist.bannerUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40"
            style={{ backgroundImage: `url(${artist.bannerUrl})` }}
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top, var(--artist-primary, #000) 0%, transparent 60%)`,
          }}
        />
        <div className="relative z-10">
          <p className="font-mono text-xs tracking-widest mb-2" style={{ color: "var(--artist-accent, #E5E4E2)" }}>
            FORBIDDEN VOICES / ARTISTA
          </p>
          <h1 className="text-7xl font-bold tracking-tighter">{artist.displayName}</h1>
          <p className="mt-2 font-mono text-platinum/60 text-sm">{artist.genre.join(" · ")}</p>
        </div>
      </section>

      {/* Bio */}
      <section className="max-w-3xl mx-auto px-12 py-16">
        <p className="text-platinum/70 leading-relaxed text-lg">{artist.bio}</p>
      </section>

      {/* Discografía — placeholder hasta integración completa */}
      <section className="px-12 py-8 border-t border-platinum/10">
        <h2 className="font-mono text-xs tracking-widest mb-8" style={{ color: "var(--artist-accent, #E5E4E2)" }}>
          DISCOGRAFÍA
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {artist.albums.map((album) => (
            <div key={album.id} className="group cursor-pointer">
              <div
                className="aspect-square bg-white/5 border border-white/10 group-hover:border-[var(--artist-accent)] transition-colors mb-3"
                style={album.coverUrl ? { backgroundImage: `url(${album.coverUrl})`, backgroundSize: "cover" } : {}}
              />
              <p className="font-mono text-sm text-platinum">{album.title}</p>
              <p className="font-mono text-xs text-platinum/40">{album.releaseDate}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Merch — placeholder */}
      {artist.products.length > 0 && (
        <section className="px-12 py-8 border-t border-platinum/10">
          <h2 className="font-mono text-xs tracking-widest mb-8" style={{ color: "var(--artist-accent, #E5E4E2)" }}>
            MERCH
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {artist.products.map((product) => (
              <div key={product.id} className="group cursor-pointer">
                <div className="aspect-square bg-white/5 border border-white/10 group-hover:border-[var(--artist-accent)] transition-colors mb-3" />
                <p className="font-mono text-sm text-platinum">{product.name}</p>
                <p className="font-mono text-xs text-platinum/40">
                  {product.currency} {product.price.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Barra inferior con gradiente del artista */}
      <div
        className="h-1 w-full mt-16"
        style={{ background: `linear-gradient(90deg, var(--artist-primary), var(--artist-accent))` }}
      />
    </div>
  );
}
