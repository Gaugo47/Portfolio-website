export type RigAxis = "rail" | "principal" | "profil" | "face";
export type RigPose = Record<RigAxis, number>;
export type RigView = "home" | "exploded" | "reducer";

/** Rail en centimètres, rotations en degrés, comme dans l'interface du projet. */
export const rigLimits: Record<RigAxis, { min: number; max: number }> = {
  rail: { min: 0, max: 200 },
  principal: { min: -90, max: 90 },
  profil: { min: -20, max: 90 },
  face: { min: -60, max: 60 },
};
export const rigHome: RigPose = { rail: 100, principal: 0, profil: 60, face: 0 };
