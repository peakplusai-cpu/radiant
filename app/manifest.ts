import type { MetadataRoute } from "next";
import { dynamicWithoutDatabase } from "@/lib/render";
import { BRAND_THEME_COLOR } from "@/lib/site";
import { getCatalogStore } from "@/lib/store";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  await dynamicWithoutDatabase();
  const { settings } = await getCatalogStore();
  const name = settings.shopName || "Radiant";
  return {
    name,
    short_name: name,
    description: settings.tagline || `${name} 精選商品`,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: BRAND_THEME_COLOR,
    lang: "zh-Hant",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
  };
}
