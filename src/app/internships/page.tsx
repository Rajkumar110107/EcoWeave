import type { Metadata } from "next";
import { PageFrame } from "@/components/page-frame";
import { InternshipsPageContent } from "@/components/pages/internships-page-content";

export const metadata: Metadata = {
  title: "Internship Programmes — EcoWeave Technologies",
  description:
    "Explore EcoWeave Technologies internship domains including Artificial Intelligence, Machine Learning, Data Science, IoT, Web Development, Robotics, Cybersecurity, Biotechnology, and Emerging Technologies.",
};

export default function InternshipsPage() {
  return (
    <PageFrame>
      <InternshipsPageContent />
    </PageFrame>
  );
}
