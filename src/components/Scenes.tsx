import { Pic } from "./Pic";
import { translator, type Lang } from "@/lib/i18n";
import { rigHome, rigLimits, type RigAxis } from "@/lib/rigConfig";

const QUARTER = "(max-width: 800px) 45vw, 30vw";

/** Les modèles 3D sont animés par src/lib/home/models.ts. `detail` ajoute les vues des pages projet. */
type SceneProps = { lang?: Lang; detail?: boolean };

export function CrealabScene({ lang = "fr", detail }: SceneProps) {
  const t = translator(lang);
  const axes: Array<[RigAxis, string, string]> = [
    ["rail", t("Rail", "Rail"), " cm"],
    ["principal", t("Bras", "Arm"), "°"],
    ["profil", t("Inclinaison", "Tilt"), "°"],
    ["face", t("Rotation", "Pan"), "°"],
  ];
  return (
    <>
      <div
        id="rig"
        className="scene"
        data-detail={detail}
        data-ready={t("Faites-le tourner, ou réglez les axes", "Rotate it, or adjust the axes")}
        data-loading={t("Chargement de la démo…", "Loading the demo…")}
        data-room={t("Pointez l’interface au mur : il fait le geste, le rail obéit", "Point at the interface on the wall: he makes the gesture, the rail obeys")}
        data-failed={t("Le modèle 3D n’a pas pu se charger.", "The 3D model could not be loaded.")}
      >
        <p>{t("Chargement du modèle 3D…", "Loading the 3D model…")}</p>
      </div>
      <div className="seg" role="group" aria-label={t("Vue du modèle", "Model view")}>
        <button type="button" data-v="home" aria-pressed="true">
          {t("Assemblé", "Assembled")}
        </button>
        <button type="button" data-v="projector" aria-pressed="false">
          {t("Avec le projecteur", "With the projector")}
        </button>
        <button type="button" data-v="exploded" aria-pressed="false">
          {t("Éclaté", "Exploded")}
        </button>
        <button type="button" data-v="reducer" aria-pressed="false">
          {t("Réducteur", "Gearbox")}
        </button>
        <button type="button" data-v="room" aria-pressed="false">
          {t("Démo dans l’atelier", "Demo in the workshop")}
        </button>
      </div>
      <div className="seg places" id="places" role="group" aria-label={t("Où projeter", "Where to project")} hidden>
        <span>{t("Projeter", "Project")}</span>
        <button type="button" data-p="wall" aria-pressed="true">
          {t("Au mur", "On the wall")}
        </button>
        <button type="button" data-p="cut" aria-pressed="false">
          {t("Un patron à découper", "A cutting pattern")}
        </button>
        <button type="button" data-p="circuit" aria-pressed="false">
          {t("Un schéma électrique", "A circuit diagram")}
        </button>
      </div>
      <div className="ctl" id="ctl">
        {axes.map(([id, label, unit]) => (
          <label key={id}>
            <span>
              {label}
              <output>
                {rigHome[id]}
                {unit}
              </output>
            </span>
            <input type="range" name={id} min={rigLimits[id].min} max={rigLimits[id].max} defaultValue={rigHome[id]} data-unit={unit} />
          </label>
        ))}
      </div>
    </>
  );
}

export function HelicopterScene({ lang = "fr", detail }: SceneProps) {
  const t = translator(lang);
  return (
    <>
      <div
        id="heli"
        className="scene"
        data-ready={t("Faites-le tourner", "Rotate it")}
        data-failed={t("Le modèle 3D n’a pas pu se charger.", "The 3D model could not be loaded.")}
      >
        <p>{t("Chargement de l’hélicoptère…", "Loading the helicopter…")}</p>
      </div>
      <div className="seg" role="group" aria-label={t("Vue de l’hélicoptère", "Helicopter view")}>
        <button type="button" data-h="all" aria-pressed="true">
          {t("Notre version", "Our version")}
        </button>
        {detail && (
          <button type="button" data-h="origins" aria-pressed="false">
            {t("Ce qui vient des modèles", "What came from the references")}
          </button>
        )}
        <button type="button" data-h="mine" aria-pressed="false">
          {t("Ce que j’ai dessiné", "What I designed")}
        </button>
        <button type="button" data-h="exploded" aria-pressed="false">
          {t("Éclaté", "Exploded")}
        </button>
      </div>
    </>
  );
}

export function Inspirations({ lang = "fr" }: { lang?: Lang }) {
  const t = translator(lang);
  return (
    <div className="insp">
      <figure>
        <Pic name="inspiration-racer" alt={t("Le Racer d’Airbus au sol, avec ses ailes et ses deux hélices latérales", "The Airbus Racer on the ground, with its wings and two side propellers")} sizes={QUARTER} />
        <figcaption>
          <b>Racer, Airbus</b>
          {t("Les ailes et les hélices latérales", "The wings and side propellers")}
          <small>
            <a href="https://commons.wikimedia.org/wiki/File:Airbus_RACER_at_ILA_Berlin_2026.jpg">Photo Vanessa.Meow, CC0</a>
          </small>
        </figcaption>
      </figure>
      <figure>
        <Pic name="inspiration-tigre" alt={t("Un Tigre au sol, avec ses deux places l’une derrière l’autre", "A Tiger on the ground, with its two seats one behind the other")} sizes={QUARTER} />
        <figcaption>
          <b>{t("Tigre, Airbus", "Tiger, Airbus")}</b>
          {t("Les deux places l’une derrière l’autre", "Two seats, one behind the other")}
          <small>
            <a href="https://commons.wikimedia.org/wiki/File:Eurocopter_EC_665_Tiger_HAP_2019-06-15_Andre_Gerwing_Collection_ID_007649.jpg">
              Photo André Gerwing, CC BY-SA 4.0, {t("recadrée", "cropped")}
            </a>
          </small>
        </figcaption>
      </figure>
      <figure>
        <Pic name="inspiration-raider" alt={t("L’arrière du S-97 Raider, avec son hélice propulsive", "The rear of the S-97 Raider, with its pusher propeller")} sizes={QUARTER} />
        <figcaption>
          <b>{t("S-97 Raider et Raider X, Sikorsky", "S-97 Raider and Raider X, Sikorsky")}</b>
          {t("La vitesse grâce à une hélice propulsive", "Speed from a pusher propeller")}
          <small>
            <a href="https://commons.wikimedia.org/wiki/File:Sikorsky_S-97_Raider_LSideRear_MacDill_AirFest_5Oct2011_(14513003109).jpg">
              Photo Valder137, CC BY 2.0, {t("recadrée", "cropped")}
            </a>
          </small>
        </figcaption>
      </figure>
    </div>
  );
}
