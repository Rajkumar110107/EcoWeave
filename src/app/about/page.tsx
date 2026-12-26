import type { Metadata } from "next";
import { PageFrame } from "@/components/page-frame";
import { AboutPageContent } from "@/components/pages/about-page-content";

export const metadata: Metadata = {
  title: "About Us — EcoWeave Technologies",
  description:
    "Learn about EcoWeave Technologies, our mission, vision, core values, educational approach, and focus on collaborative innovation.",
};

export default function AboutPage() {
  return (
    <PageFrame>
      <AboutPageContent />
    </PageFrame>
  );
}
