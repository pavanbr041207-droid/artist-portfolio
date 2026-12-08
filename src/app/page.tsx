import type { Metadata } from "next";
import AboutTeaser from "@/components/AboutTeaser";
import ContactNote from "@/components/ContactNote";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Works from "@/components/Works";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// DESIGN PREVIEW. All text and artwork are labelled placeholders. No artist content has been supplied or approved.
// The frame (header, footer, skip link) comes from SiteShell in layout.tsx.
export default function Home() {
  return (
    <>
      <Hero />
      <Works />
      <AboutTeaser />
      <Services />
      <ContactNote />
    </>
  );
}
