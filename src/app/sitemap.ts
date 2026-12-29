import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  // Sem URL confirmado em produção, não gerar endereços fictícios.
  return profile.seo.siteUrl ? [{ url: profile.seo.siteUrl }] : [];
}
