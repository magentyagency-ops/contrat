import type { Metadata } from "next";
import "./globals.css";

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Nira - Signature de Contrat en Ligne",
  description: "Importez vos documents Word (.docx), générez un lien sécurisé et faites signer vos contrats à vos clients avec une piste d'audit cryptographique unique.",
  authors: [{ name: "Nira Team" }],
  keywords: ["signature", "contrat", "word", "docx", "pdf", "securise", "audit", "electronique"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body>
        {children}
      </body>
    </html>
  );
}
