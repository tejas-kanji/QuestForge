import type { Metadata } from "next";
import { Chakra_Petch, Share_Tech_Mono } from "next/font/google";
import "../styles/globals.css";

const chakra = Chakra_Petch({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-chakra",
});

const sharetech = Share_Tech_Mono({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-sharetech",
});

export const metadata: Metadata = {
  title: "QuestForge",
  description: "A quest log for your day.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="neon"
      className={`${chakra.variable} ${sharetech.variable} h-full antialiased`}
    >
      <body className="bg-grid min-h-full flex flex-col">{children}</body>
    </html>
  );
}
