import type { Metadata } from "next";
import { Home } from "@/components/home/Home";

export const metadata: Metadata = {
  title: { absolute: "Gauthier Defoy, robotics" },
  description:
    "Portfolio of Gauthier Defoy, robotics engineering student at ESILV: robots, mechanics, electronics and software. Looking for an internship from 12 April to 31 August 2027.",
  alternates: { canonical: "/en", languages: { fr: "/", en: "/en" } },
};

export default function EnglishHome() {
  return <Home lang="en" />;
}
