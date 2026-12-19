import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Amigo Invisible · Sorteo 100% Secreto",
  description:
    "Organiza tu sorteo de Amigo Invisible y envía los resultados automáticamente por correo sin que nadie (ni el organizador) pueda ver a quién le ha tocado quién.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${fraunces.variable} ${jakarta.variable}`}>
      <body className="font-sans antialiased selection:bg-emerald-900 selection:text-amber-50">
        {children}
      </body>
    </html>
  );
}
