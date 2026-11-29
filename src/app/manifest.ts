import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${profile.name} Portfolio`,
    short_name: profile.initials,
    description: profile.seoDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#080B12",
    theme_color: "#080B12",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
