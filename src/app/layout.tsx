import "./globals.css";
import "./fonts.css";
import "./brand.css";
import "./focus.css";
import { FocusMode } from "@/components/focus-mode";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" data-focus-mode="pointer">
      <body>
        <FocusMode />
        {children}
      </body>
    </html>
  );
}
