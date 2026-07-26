import type { Metadata } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", weight: ["500", "600", "700"] });
const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["400", "500"] });

export const metadata: Metadata = {
  title: "IWAY LMS | Learn. Build. Innovate. Grow.",
  description:
    "IWAY LMS is a premium technology learning platform offering live-led courses, internships, and corporate training. Developed by Aiventra AI.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Applies the saved theme before paint, avoiding a light->dark flash on load. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem('iway_theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}`,
          }}
        />
      </head>
      <body className={`${display.variable} ${body.variable} ${mono.variable} font-body bg-paper text-ink antialiased transition-colors dark:bg-dark-bg dark:text-white`}>
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
