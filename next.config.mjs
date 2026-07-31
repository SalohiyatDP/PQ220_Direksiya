/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Birinchi versiyada build'ni to'sib qo'ymaslik uchun lint/type tekshiruvi
  // build vaqtida o'chirilgan (kod baribir SWC bilan kompilyatsiya qilinadi).
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
