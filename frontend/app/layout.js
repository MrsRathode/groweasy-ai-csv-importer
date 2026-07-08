import "./globals.css";

export const metadata = {
  title: "GrowEasy — CSV → CRM Importer",
  description: "Upload any CSV. AI maps it into GrowEasy CRM format.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
