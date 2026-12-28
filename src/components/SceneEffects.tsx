"use client";

import { useEffect } from "react";

/** Active les modèles 3D et les vidéos d’une page projet, ainsi que le menu du téléphone. */
export function SceneEffects() {
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void Promise.all([import("@/lib/home/models"), import("@/lib/home/page")]).then(([models, page]) => {
      if (signal.aborted) return;
      page.menu(signal);
      models.crealab(signal);
      models.helicopter(signal);
    });
    return () => controller.abort();
  }, []);
  return null;
}
