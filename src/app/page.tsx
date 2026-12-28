import type { Metadata } from "next";
import { Home } from "@/components/home/Home";

export const metadata: Metadata = {
  alternates: { canonical: "/", languages: { fr: "/", en: "/en" } },
};

export default function FrenchHome() {
  return <Home lang="fr" />;
}
