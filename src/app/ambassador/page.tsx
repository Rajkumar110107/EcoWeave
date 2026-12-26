import type { Metadata } from "next";
import { PageFrame } from "@/components/page-frame";
import { AmbassadorPageContent } from "@/components/pages/ambassador-page-content";

export const metadata: Metadata = {
  title: "Student Ambassador Programme — EcoWeave Technologies",
  description:
    "Join the EcoWeave Technologies Student Ambassador Programme to foster campus learning communities, peer mentorship, and collaborative technology events.",
};

export default function AmbassadorPage() {
  return (
    <PageFrame>
      <AmbassadorPageContent />
    </PageFrame>
  );
}
