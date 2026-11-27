import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coy Assignment",
  description:
    "Next.js App Router project with separated frontend and backend folders",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
