"use client";

import { useEffect } from "react";

export function HomeEffects() {
  useEffect(() => {
    const controller = new AbortController();
    void import("@/lib/home").then(({ startHome }) => {
      if (!controller.signal.aborted) startHome(controller.signal);
    });
    return () => controller.abort();
  }, []);
  return null;
}
