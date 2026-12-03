import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "CPSET — Centre for Privacy and Security in Emerging Technologies",
  description:
    "A Centre of Excellence at Chandigarh University advancing research, education and collaboration in privacy, cybersecurity and emerging technologies.",
  keywords: [
    "CPSET",
    "cybersecurity",
    "Chandigarh University",
    "privacy engineering",
    "emerging technologies",
    "AI security",
    "cloud security",
    "IoT security",
    "quantum computing",
    "blockchain security",
    "Centre of Excellence",
  ],
  openGraph: {
    title: "CPSET — Centre for Privacy and Security in Emerging Technologies",
    description:
      "Advancing research, education and collaboration in privacy, cybersecurity and emerging technologies — Chandigarh University.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body style={{ backgroundColor: "#000000" }}>
        {children}
      </body>
    </html>
  );
}
