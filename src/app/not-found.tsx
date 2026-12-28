import { SiteHeader } from "@/components/SiteHeader";
import { assetPath } from "@/lib/assetPath";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="band dark">
        <div className="in lost">
          <h1>Cette page n’existe pas</h1>
          <p>Elle a peut-être changé d’adresse. Vous retrouverez tous les projets depuis l’accueil.</p>
          <div className="acts">
            <a className="btn" href={assetPath("/")}>
              Retour à l’accueil
            </a>
            <a href={assetPath("/#projets")}>Mes projets</a>
          </div>
        </div>
      </main>
    </>
  );
}
