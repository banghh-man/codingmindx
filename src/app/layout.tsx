import "./globals.css";
import "./auth.css";
import "./fonts.css";
import "./brand.css";
import "./focus.css";
import { FocusMode } from "@/components/focus-mode";

import PageTransition from "@/components/page-transition";
export const metadata = {
  title: "Coding MindX",
  icons: { icon: "/brand/coding-space.svg?v=2" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" data-scroll-behavior="smooth" data-focus-mode="pointer">
      <body>
        <FocusMode />
        <PageTransition />
        {children}
      </body>
    </html>
  );
}
