export const siteConfig = {
  name: "PDF Hub",
  tagline: "All your PDF tools in one hub.",
  description:
    "Fast PDF tools for real work. Upload, fix, convert, and ship—without switching tabs.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  links: {
    twitter: "https://twitter.com",
    github: "https://github.com",
    support: "mailto:support@example.com",
  },
} as const;
