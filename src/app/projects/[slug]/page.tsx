import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clip } from "@/components/Clip";
import { Contact } from "@/components/home/Contact";
import { Pic } from "@/components/Pic";
import { SceneEffects } from "@/components/SceneEffects";
import { CrealabScene, HelicopterScene, Inspirations } from "@/components/Scenes";
import { SiteHeader } from "@/components/SiteHeader";
import { getProjectDetail, projectDetails, type ProjectDetail } from "@/data/projectDetails";
import { projects } from "@/data/projects";
import { assetPath } from "@/lib/assetPath";

type ProjectPageProps = { params: Promise<{ slug: string }> };
type Media = NonNullable<ProjectDetail["gallery"]>[number];

const HALF = "(max-width: 560px) 100vw, 45vw";
const euros = (value: number) => `${value.toLocaleString("fr-FR")} €`;

export function generateStaticParams() {
  return projectDetails.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = getProjectDetail((await params).slug);
  if (!project) return { title: "Projet introuvable" };
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${project.slug}` },
  };
}

function Gallery({ items }: { items: Media[] }) {
  return (
    <div className="gal">
      {items.map((item) => (
        <figure key={item.src}>
          <div className="shotframe">
            {item.type === "video" ? (
              <Clip name={item.src} poster={item.poster} label={item.alt} controls />
            ) : (
              <Pic name={item.src} alt={item.alt} sizes={HALF} />
            )}
          </div>
          <figcaption>
            <b>{item.caption}</b>
            {item.description}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

function Bars({ items }: { items: Array<{ label: string; value: number; text: string }> }) {
  const max = Math.max(...items.map((item) => item.value));
  return (
    <div className="bars">
      {items.map((item, index) => (
        <div key={item.label} className={index ? undefined : "old"}>
          <span>{item.label}</span>
          <b>{item.text}</b>
          <i style={{ "--part": `${(item.value / max) * 100}%` } as React.CSSProperties} />
        </div>
      ))}
    </div>
  );
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProjectDetail(slug);
  if (!project) notFound();

  const { costReduction: cost, engineeringMetrics: metrics, versionOne, support, video, scene } = project;
  const shown = new Set([...(versionOne?.media ?? []), ...(metrics?.media ?? [])].map((item) => item.src));
  const gallery = project.gallery?.filter((item) => !shown.has(item.src) && item.src !== project.heroImage) ?? [];
  const sections = project.sections.filter((section) => section.title !== versionOne?.label);

  const list = projects.filter((item) => !item.slug.startsWith("#"));
  const at = list.findIndex((item) => item.slug === slug);
  const around = at < 0 ? [] : [list[(at + list.length - 1) % list.length], list[(at + 1) % list.length]];

  return (
    <>
      <SiteHeader />
      <main className="pj band">
        <div className="in">
          <section className="intro">
            <div>
              <a className="back" href={assetPath("/#projets")}>
                Tous mes projets
              </a>
              <h1>{project.title}</h1>
              <p className="lead">{project.summary}</p>
            </div>
            <dl>
              <div>
                <dt>Mon rôle</dt>
                <dd>{project.role}</dd>
              </div>
              <div>
                <dt>Outils</dt>
                <dd>{project.stack.join(", ")}</dd>
              </div>
            </dl>
          </section>

          {project.heroImage && scene !== "helicoptere" && (
            <div className="shotbox">
              <Pic name={project.heroImage} alt={project.imageAlt ?? project.title} sizes="(max-width: 1240px) 90vw, 1240px" priority />
            </div>
          )}

          {scene === "helicoptere" && (
            <section>
              <Inspirations />
              <HelicopterScene detail />
              <p className="mute">Le modèle vient directement de notre assemblage SolidWorks.</p>
            </section>
          )}
          {scene === "crealab" && (
            <section>
              <h2>Pilotez les quatre axes</h2>
              <p>
                C’est la version 2, tirée de notre assemblage SolidWorks. Les curseurs reprennent ceux de l’interface du projet, et le
                mécanisme qui entraîne l’axe se colore.
              </p>
              <CrealabScene detail />
            </section>
          )}

          <section className="txts">
            {sections.map((section) => (
              <article key={section.title}>
                <h3>{section.title}</h3>
                <p>{section.body}</p>
              </article>
            ))}
          </section>

          {video && (
            <section className="film">
              <Clip name={video.src} poster={video.poster} label={video.caption} controls />
              <div>
                <h3>{video.caption}</h3>
                <p>{video.description}</p>
              </div>
            </section>
          )}

          {versionOne && (
            <section>
              <h2>{versionOne.title}</h2>
              <p>{versionOne.body}</p>
              <Gallery items={versionOne.media} />
            </section>
          )}

          {metrics && (
            <section>
              <h2>{metrics.title}</h2>
              <Bars
                items={[
                  { label: `${metrics.weight.label}, ${metrics.weight.beforeLabel.toLowerCase()}`, value: metrics.weight.beforeKg, text: metrics.weight.beforeValue },
                  { label: `${metrics.weight.label}, ${metrics.weight.afterLabel.toLowerCase()}`, value: metrics.weight.afterKg, text: metrics.weight.afterValue },
                ]}
              />
              <div className="nums" style={{ display: "grid" }}>
                {[metrics.centerOfGravity, metrics.cost].map((item) => (
                  <div key={item.label}>
                    <b>{item.value}</b>
                    <p>
                      {item.label}. {item.detail}
                    </p>
                  </div>
                ))}
                <div>
                  <b>{metrics.drivetrain.items.map((item) => item.ratio).join(" et ")}</b>
                  <p>
                    {metrics.drivetrain.label}.{" "}
                    {metrics.drivetrain.items.map((item) => `${item.motor} : ${item.detail.charAt(0).toLowerCase()}${item.detail.slice(1)}`).join(" ")}
                  </p>
                </div>
              </div>
              {metrics.media && <Gallery items={metrics.media} />}
            </section>
          )}

          {cost && (
            <section>
              <h2>{cost.title}</h2>
              <p>
                {cost.note} {cost.saving.label} : {euros(cost.saving.value)}. {cost.saving.detail}
              </p>
              <Bars
                items={[cost.baseline, cost.optimized].map((item) => ({
                  label: `${item.label}, ${euros(item.unitCost)} l’unité`,
                  value: item.totalCost,
                  text: euros(item.totalCost),
                }))}
              />
            </section>
          )}

          {support && (
            <section className="ift">
              <Pic name={support.logo} alt={support.logoAlt} sizes="96px" />
              <div>
                <h3>{support.title}</h3>
                <p>{support.body}</p>
              </div>
            </section>
          )}

          {gallery.length > 0 && (
            <section>
              <h2>En images</h2>
              <Gallery items={gallery} />
            </section>
          )}

          <section className="learn">
            <h2>Ce que ce projet m’a appris</h2>
            <ul>
              {project.learnings.map((learning) => (
                <li key={learning}>{learning}</li>
              ))}
            </ul>
          </section>

          {around.length > 0 && (
            <nav className="after" aria-label="Autres projets">
              {around.map((item, index) => (
                <a key={item.slug} href={assetPath(`/projects/${item.slug}`)}>
                  <span className="mute">{index ? "Projet suivant" : "Projet précédent"}</span>
                  <b>{item.fr[0]}</b>
                </a>
              ))}
            </nav>
          )}
        </div>
      </main>
      <Contact />
      <SceneEffects />
    </>
  );
}
