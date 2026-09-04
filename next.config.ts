import type { NextConfig } from "next";

// Forzar zona horaria de Guatemala en todo el proceso Node.
// Esto hace que new Date() y setHours() operen en hora local de Guatemala,
// que es la zona horaria de la Universidad.
process.env.TZ = "America/Guatemala";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
};

export default nextConfig;
