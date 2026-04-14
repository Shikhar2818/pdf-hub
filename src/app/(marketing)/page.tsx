import type { Metadata } from "next";
import { CategoriesGrid } from "@/features/home/categories-grid";
import { FaqSection } from "@/features/home/faq-section";
import { HeroSection } from "@/features/home/hero-section";
import { HowItWorks } from "@/features/home/how-it-works";
import { PremiumTeaser } from "@/features/home/premium-teaser";
import { SecuritySection } from "@/features/home/security-section";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <CategoriesGrid />
      <HowItWorks />
      <SecuritySection />
      <PremiumTeaser />
      <FaqSection />
    </>
  );
}
