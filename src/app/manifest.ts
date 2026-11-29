import type { MetadataRoute } from "next";

// Lets Samjho be installed on a phone's home screen ("Add to Home screen").
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Samjho · સમજો",
    short_name: "Samjho",
    description: "Understand banking and stay safer from scams, by voice, in Gujarati.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F7F5EF",
    theme_color: "#10243A",
    lang: "gu",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
