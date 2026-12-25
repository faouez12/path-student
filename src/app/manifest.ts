import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Skill Bridge — Virtual 3D Campus",
    short_name: "Skill Bridge",
    description: "Real jobs, roadmaps, and live 3D virtual campus.",
    start_url: "/en/rooms",
    display: "standalone",
    orientation: "landscape",
    background_color: "#111315",
    theme_color: "#111315",
    icons: [
      {
        src: "/icon.png",
        sizes: "256x256",
        type: "image/png",
      },
    ],
  };
}
