import "./globals.css";
import "./fonts.css";
import "./brand.css";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="vi"><body>{children}</body></html>;
}
