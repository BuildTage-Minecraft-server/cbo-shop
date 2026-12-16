import { Golos_Text, Oswald } from "next/font/google";
import type { ReactNode } from "react";
import { HashScroll } from "@/shared/ui/HashScroll";
import { Footer } from "@/widgets/footer";
import { Header } from "@/widgets/header";
import "../styles/globals.css";

const golos = Golos_Text({
  subsets: ["latin", "cyrillic"],
  variable: "--font-golos",
  display: "swap",
});

const oswald = Oswald({
  subsets: ["latin", "cyrillic"],
  variable: "--font-oswald",
  display: "swap",
});

export function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" className={`${golos.variable} ${oswald.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <HashScroll />
      </body>
    </html>
  );
}