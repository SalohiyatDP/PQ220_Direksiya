import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yer uchastkalari hisobi | Namangan direksiyasi",
  description:
    "PQ-220-son qaror asosida biriktirilgan yer uchastkalarini hisobga olish tizimi",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="uz">
      <body>{children}</body>
    </html>
  );
}
