import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async headers() {
    return [
      {
        // Logo de la firma de los correos. Vercel sirve public/ con max-age=0 y cada recarga de la
        // vista previa del panel lo volvía a pedir. Un día de caché: si se cambia el logo, tarda
        // como mucho eso en verse en los navegadores.
        source: "/logo-email.png",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  images: {
    // Solo los hosts que se usan con next/image: fotos de los autores de las reseñas de Google
    // (solo con Places API, ahora desactivada; las reseñas copiadas a mano no llevan foto).
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
    ],
  },
};

export default nextConfig;
