
import "./globals.css";

export const metadata = {
  title: "KT Recruiting Profiles",
  description: "Nation's top specialists – KT Recruiting",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
