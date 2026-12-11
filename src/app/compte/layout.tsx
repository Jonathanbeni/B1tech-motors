import type { Metadata } from "next";

// L'espace client n'a rien à faire sur Google
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function CompteLayout({ children }: LayoutProps<"/compte">) {
  return children;
}
