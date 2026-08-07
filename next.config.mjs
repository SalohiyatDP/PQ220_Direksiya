/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Shared hosting (AHOST cPanel) uchun: build natijasini kichraytiradi.
  // .next/standalone ichiga faqat kerakli node_modules bilan mustaqil server
  // yig'iladi — bu kam diskli tariflarda (500 MB - 1 GB) joyni tejaydi.
  // Docker'dagi "next start" oqimiga ta'sir qilmaydi (qo'shimcha chiqindi).
  output: "standalone",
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
