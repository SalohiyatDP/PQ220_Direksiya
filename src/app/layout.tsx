import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { getLocale, getServerTheme } from "@/lib/server-i18n";

export const metadata: Metadata = {
  title: "Yer uchastkalari hisobi | Namangan direksiyasi",
  description:
    "PQ-220-son qaror asosida biriktirilgan yer uchastkalarini hisobga olish tizimi",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  const theme = await getServerTheme();
  const lang = locale === "ru" ? "ru" : locale === "en" ? "en" : "uz";

  return (
    <html
      lang={lang}
      className={theme === "dark" ? "dark" : ""}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||t==='light'){document.documentElement.classList.toggle('dark',t==='dark');}}catch(e){}})();`,
          }}
        />
      </head>
      <body>
        <Providers initialLocale={locale} initialTheme={theme}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
