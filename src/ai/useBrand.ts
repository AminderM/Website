import { useEffect, useState } from 'react';
import { ai } from './client';

export interface Brand {
  name: string;
  logoSlate: string | null;
  logoLight: string | null;
}

/** Shown when the brand request fails or has not answered yet. */
export const FALLBACK_BRAND: Brand = { name: 'AI assistant', logoSlate: null, logoLight: null };

/** Only image data from the API is used as a logo; anything else is ignored. */
const imageData = (v: unknown): string | null =>
  typeof v === 'string' && /^data:image\/(png|jpeg|webp|gif|svg\+xml);/i.test(v) ? v : null;

/** The assistant's name and logos, from GET /api/ai/brand (signed-in pages only). Never typed into code. */
export const useBrand = (): Brand => {
  const [brand, setBrand] = useState<Brand>(FALLBACK_BRAND);
  useEffect(() => {
    let live = true;
    ai.brand()
      .then(b => {
        if (!live) return;
        const name = typeof b?.name === 'string' && b.name.trim() ? b.name.trim() : FALLBACK_BRAND.name;
        setBrand({ name, logoSlate: imageData(b?.logo_slate), logoLight: imageData(b?.logo_light) });
      })
      .catch(() => { if (live) setBrand(FALLBACK_BRAND); });
    return () => { live = false; };
  }, []);
  return brand;
};
