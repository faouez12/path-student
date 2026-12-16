export type LandingFieldItem = {
  id: string;
  slug: string;
  name: string;
  description: string;
  isActive: boolean;
  jobCount: number;
};

export type HeroRenderMode = "static" | "desktop-3d" | "gsap-svg";
