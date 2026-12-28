/**
 * Télécharge un fichier 3D. Une copie compressée (.gz) existe à côté de chaque modèle :
 * GitHub Pages ne compresse pas ces fichiers lui-même, et elle pèse deux fois moins lourd.
 */
export async function loadModel(url: string): Promise<ArrayBuffer> {
  if ("DecompressionStream" in window) {
    const packed = await fetch(`${url}.gz`);
    if (packed.ok) {
      const data = await packed.arrayBuffer();
      const [a, b] = new Uint8Array(data, 0, 2);
      // Certains serveurs décompressent le fichier en route.
      if (a !== 0x1f || b !== 0x8b) return data;
      return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
    }
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} : ${response.status}`);
  return response.arrayBuffer();
}

/** Netteté du rendu 3D, limitée sur téléphone pour garder l’animation fluide. */
export const pixelRatio = () => Math.min(window.devicePixelRatio || 1, window.innerWidth < 800 ? 1.75 : 2);
